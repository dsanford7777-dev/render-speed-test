"""Post a channel's YouTube video to its Facebook Page and Instagram account, with our own Meta keys.

Same Meta flow as DreadLore (horror-shorts-pipeline), on a newer Graph API version. Two commands:

  python scripts/socials.py schedule upload.json video.mp4 upload-result.json
      Run by upload.yml right after the YouTube upload. Schedules the Facebook post for the
      video's publishAt (Facebook publishes it itself, on time) and queues the Instagram post in
      pending-socials.json, because Instagram's API cannot schedule.

  python scripts/socials.py post-due
      Run by socials.yml. Posts every queued entry whose publishAt has passed and whose YouTube
      video is public, then removes it from the queue. Entries for deleted videos are dropped.

Keys come from GitHub secrets, one set per channel, and are never printed:
  META_PAGE_TOKEN_<BRAND>   Page access token (never-expiring) with pages_manage_posts,
                            pages_read_engagement, pages_show_list, instagram_basic,
                            instagram_content_publish
  META_PAGE_ID_<BRAND>      the Facebook Page ID
  META_IG_USER_ID_<BRAND>   optional; looked up from the Page's linked Instagram account if empty
  META_APP_ID               not needed by this script (kept for DreadLore)
BRAND is PARADOX for channel "shorts" (Paradox Town) and AI for channel "ai" (AIRunsEverything).
A channel with no token or Page ID is skipped with a note, never an error.

upload.json fields read here (all optional):
  "socials": false            do not post this video to Facebook or Instagram
  "socialCaption": "..."      caption for both; default = title (without #shorts) + first
                              paragraph of the description + the YouTube handle. A sponsor paragraph is
                              dropped (no sponsors: Daniel, Dec 21 2026) (scripts/plug_links.py)
  "aiLabel": false            do not mark the posts as AI-made (default: marked, like
                              containsSyntheticMedia on YouTube)
"""
import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime, timezone

import requests

import plug_links

GRAPH = "https://graph.facebook.com/v26.0"
PENDING = "pending-socials.json"
REPO = os.environ.get("GITHUB_REPOSITORY", "dsanford7777-dev/render-speed-test")

BRANDS = {
    "shorts": {"key": "PARADOX", "name": "Paradox Town", "handle": "@ParadoxTownhq"},
    "ai": {"key": "AI", "name": "AI Runs Everything", "handle": "@AIRunsEverything"},
}
REEL_MAX_SECONDS = 90  # Facebook Page Reels: 3 to 90 s. Longer videos go up as a Page video.


def say(line: str) -> None:
    print(line)
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write(line + "\n")


class MetaError(Exception):
    pass


def check(resp: requests.Response, what: str) -> dict:
    try:
        body = resp.json()
    except ValueError:
        body = {}
    if resp.status_code >= 400 or (isinstance(body, dict) and body.get("error")):
        err = body.get("error", {}) if isinstance(body, dict) else {}
        msg = err.get("message") or resp.text[:300]
        raise MetaError(f"{what}: HTTP {resp.status_code} {msg}")
    return body


def keys(channel: str):
    brand = BRANDS.get(channel)
    if not brand:
        return None
    token = os.environ.get(f"META_PAGE_TOKEN_{brand['key']}", "").strip()
    page = os.environ.get(f"META_PAGE_ID_{brand['key']}", "").strip()
    if not token or not page:
        return None
    ig = os.environ.get(f"META_IG_USER_ID_{brand['key']}", "").strip()
    return {"token": token, "page": page, "ig": ig, **brand}


def ig_user_id(k: dict) -> str:
    if k["ig"]:
        return k["ig"]
    body = check(requests.get(f"{GRAPH}/{k['page']}", params={
        "fields": "instagram_business_account", "access_token": k["token"]}, timeout=60), "look up Instagram account")
    ig = (body.get("instagram_business_account") or {}).get("id")
    if not ig:
        raise MetaError(f"the {k['name']} Facebook Page has no linked Instagram professional account")
    return ig


def caption_for(cfg: dict, channel: str) -> str:
    if cfg.get("socialCaption"):
        return cfg["socialCaption"].strip()
    title = re.sub(r"\s*#shorts\b", "", cfg.get("title", ""), flags=re.I).strip()
    first = (cfg.get("description", "").strip().split("\n\n") or [""])[0].strip()
    parts = [title]
    if first and first != title:
        parts.append(first)
    parts.append(f"More on YouTube: {BRANDS[channel]['handle']}")
    return "\n\n".join(parts)[:2200]


def duration(path: str) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def prepare(src: str) -> str:
    """Meta's specs: AAC 48 kHz stereo, moov atom first. Our renders are 44.1 kHz mono, so the
    audio is re-encoded; the picture is copied untouched."""
    out = os.path.splitext(src)[0] + "-meta.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-c:v", "copy", "-c:a", "aac", "-ar", "48000",
                    "-ac", "2", "-b:a", "128k", "-movflags", "+faststart", out], check=True)
    return out


def release_url(entry: dict) -> str:
    return f"https://github.com/{REPO}/releases/download/{entry['release']}/{entry['asset']}"


# ---------- Facebook ----------

def facebook_reel(k: dict, video: str, caption: str, when: int | None, ai: bool) -> str:
    start = check(requests.post(f"{GRAPH}/{k['page']}/video_reels", json={
        "upload_phase": "start", "access_token": k["token"]}, timeout=60), "Facebook Reel start")
    vid, upload_url = start["video_id"], start["upload_url"]
    size = os.path.getsize(video)
    with open(video, "rb") as f:
        check(requests.post(upload_url, headers={"Authorization": f"OAuth {k['token']}", "offset": "0",
                                                 "file_size": str(size)}, data=f, timeout=900), "Facebook Reel upload")
    finish = {"upload_phase": "finish", "video_id": vid, "description": caption,
              "is_ai_generated": "true" if ai else "false", "access_token": k["token"]}
    if when:
        finish.update(video_state="SCHEDULED", scheduled_publish_time=str(when))
    else:
        finish["video_state"] = "PUBLISHED"
    check(requests.post(f"{GRAPH}/{k['page']}/video_reels", params=finish, timeout=120), "Facebook Reel finish")
    for _ in range(40):
        st = check(requests.get(f"{GRAPH}/{vid}", params={"fields": "status", "access_token": k["token"]},
                                timeout=60), "Facebook Reel status").get("status", {})
        if st.get("video_status") in ("error", "upload_failed", "expired"):
            raise MetaError(f"Facebook Reel {vid} failed: {json.dumps(st)[:400]}")
        pub = (st.get("publishing_phase") or {}).get("publish_status")
        if pub in ("scheduled", "published") or st.get("video_status") == "ready":
            return vid
        time.sleep(15)
    return vid  # still processing; Facebook finishes it on its own


def facebook_video(k: dict, video: str, entry: dict, caption: str, title: str, when: int | None) -> str:
    """Videos over 90 s can't be Page Reels, so they go up as a Page video. Facebook fetches the
    file from the public release URL; if it refuses, the file is sent directly."""
    data = {"description": caption, "title": title[:255], "access_token": k["token"]}
    if when:
        data.update(published="false", scheduled_publish_time=str(when))
    try:
        body = check(requests.post(f"{GRAPH}/{k['page']}/videos", data={**data, "file_url": release_url(entry)},
                                   timeout=300), "Facebook video (file_url)")
    except MetaError as e:
        print(f"{e}; sending the file instead")
        with open(video, "rb") as f:
            body = check(requests.post(f"https://graph-video.facebook.com/v26.0/{k['page']}/videos", data=data,
                                       files={"source": (os.path.basename(video), f, "video/mp4")}, timeout=1800),
                         "Facebook video (upload)")
    return body["id"]


def post_facebook(k: dict, video: str, entry: dict, when: int | None) -> str:
    entry = {**entry, "caption": plug_links.strip_sponsors(entry["caption"])[0]}  # no sponsors (Daniel, Dec 21 2026)
    secs = duration(video)
    if secs <= REEL_MAX_SECONDS:
        vid = facebook_reel(k, video, entry["caption"], when, entry.get("ai", True))
        kind = "Reel"
    else:
        title = re.sub(r"\s*#shorts\b", "", entry.get("title", ""), flags=re.I).strip()
        vid = facebook_video(k, video, entry, entry["caption"], title, when)
        kind = "video (over 90 s, so not a Reel; AI label must be set by hand)"
    return f"Facebook {kind} {vid}"


# ---------- Instagram ----------

def ig_container(k: dict, ig: str, video: str, entry: dict) -> str:
    base = {"media_type": "REELS", "caption": plug_links.strip_sponsors(entry["caption"])[0], "share_to_feed": "true", "access_token": k["token"]}
    if entry.get("ai", True):
        base["is_ai_generated"] = "true"

    def create(extra: dict) -> dict:
        try:
            return check(requests.post(f"{GRAPH}/{ig}/media", data={**base, **extra}, timeout=120), "Instagram container")
        except MetaError as e:
            if "is_ai_generated" in base and "is_ai_generated" in str(e):
                base.pop("is_ai_generated")
                say("- **Instagram refused the AI label field; posted without it. Add the AI label in the app.**")
                return check(requests.post(f"{GRAPH}/{ig}/media", data={**base, **extra}, timeout=120),
                             "Instagram container")
            raise

    try:  # upload the file itself (no public host needed)
        cid = create({"upload_type": "resumable"})["id"]
        with open(video, "rb") as f:
            check(requests.post(f"https://rupload.facebook.com/ig-api-upload/v26.0/{cid}", headers={
                "Authorization": f"OAuth {k['token']}", "offset": "0", "file_size": str(os.path.getsize(video))},
                data=f, timeout=900), "Instagram upload")
    except MetaError as e:  # fall back to DreadLore's way: Instagram fetches a public URL
        print(f"{e}; using the public release URL instead")
        cid = create({"video_url": release_url(entry)})["id"]
    return cid


def post_instagram(k: dict, video: str, entry: dict) -> str:
    ig = ig_user_id(k)
    cid = ig_container(k, ig, video, entry)
    for _ in range(40):
        st = check(requests.get(f"{GRAPH}/{cid}", params={"fields": "status_code,status", "access_token": k["token"]},
                                timeout=60), "Instagram status")
        if st.get("status_code") == "FINISHED":
            break
        if st.get("status_code") in ("ERROR", "EXPIRED"):
            raise MetaError(f"Instagram processing failed: {st.get('status')}")
        time.sleep(15)
    else:
        raise MetaError("Instagram still processing after 10 minutes; will retry next run")
    media = check(requests.post(f"{GRAPH}/{ig}/media_publish", data={"creation_id": cid, "access_token": k["token"]},
                                timeout=120), "Instagram publish")
    return f"Instagram Reel {media['id']}"


# ---------- commands ----------

def load_pending() -> list:
    return json.load(open(PENDING, encoding="utf-8")) if os.path.exists(PENDING) else []


def save_pending(items: list) -> None:
    with open(PENDING, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2, ensure_ascii=False)
        f.write("\n")


def cmd_schedule(cfg_path: str, video: str, result_path: str) -> None:
    cfg = json.load(open(cfg_path, encoding="utf-8"))
    res = json.load(open(result_path, encoding="utf-8"))
    channel = cfg.get("channel")
    say("## Facebook and Instagram")
    if cfg.get("socials") is False:
        say("- Skipped: upload.json has \"socials\": false"); return
    if channel not in BRANDS:
        say(f"- Skipped: no social accounts set up for channel {channel}"); return
    publish_at = res.get("publishAt")
    if not publish_at:
        say("- Skipped: the video has no publishAt (it stays private), so nothing is posted"); return
    entry = {"channel": channel, "videoId": res["videoId"], "release": cfg["release"],
             "asset": cfg.get("asset") or cfg["release"].split("-")[0] + ".mp4", "publishAt": publish_at,
             "title": cfg.get("title", ""), "caption": caption_for(cfg, channel), "ai": cfg.get("aiLabel", True) is not False,
             "platforms": ["instagram"]}
    if DISABLED:
        # The daily Composio posters find each new video through this queue (Jan 1 2027: turning the
        # whole script off on Dec 29 also stopped the queueing, so Liberty Bell and Monument were missed).
        # Queue only; nothing is sent to Meta from here.
        entry["platforms"] = ["facebook", "instagram"]
        save_pending(load_pending() + [entry])
        say(f"- Queued in {PENDING} for the daily Composio poster (socials.py itself posts nothing)")
        return
    k = keys(channel)
    if not k:
        entry["platforms"] = ["facebook", "instagram"]
        save_pending(load_pending() + [entry])
        say(f"- {BRANDS[channel]['name']} has no Meta keys saved yet (META_PAGE_TOKEN_{BRANDS[channel]['key']}, "
            f"META_PAGE_ID_{BRANDS[channel]['key']}). Queued for both; it posts once the keys exist.")
        return
    when = int(datetime.fromisoformat(publish_at.replace("Z", "+00:00")).timestamp())
    if when - time.time() < 11 * 60:
        entry["platforms"] = ["facebook", "instagram"]
        say("- publishAt is under 11 minutes away, too soon for Facebook's scheduler; both are queued instead")
    else:
        try:
            meta_video = prepare(video)
            say(f"- {post_facebook(k, meta_video, entry, when)} scheduled for {publish_at}")
        except (MetaError, requests.RequestException, subprocess.CalledProcessError) as e:
            entry["platforms"] = ["facebook", "instagram"]
            say(f"- **Facebook scheduling failed:** {e}. Queued to post at publish time instead.")
    save_pending(load_pending() + [entry])
    say(f"- Instagram queued for {publish_at} (Instagram's API can't schedule; socials.yml posts it)")


def youtube_status(channel: str, video_id: str):
    """'public', 'private', 'unlisted', or None if the video is gone. Unknown if no YouTube keys."""
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    tok = {"shorts": "YT_REFRESH_SHORTS", "ai": "YT_REFRESH_EXPLAINED"}[channel]
    if not os.environ.get(tok):
        return "unknown"
    creds = Credentials(token=None, refresh_token=os.environ[tok], client_id=os.environ["YT_CLIENT_ID"],
                        client_secret=os.environ["YT_CLIENT_SECRET"], token_uri="https://oauth2.googleapis.com/token")
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    items = yt.videos().list(part="status", id=video_id).execute().get("items", [])
    return items[0]["status"]["privacyStatus"] if items else None


def download(entry: dict) -> str:
    path = f"social-{entry['videoId']}.mp4"
    if not os.path.exists(path):
        subprocess.run(["gh", "release", "download", entry["release"], "--repo", REPO, "-p", entry["asset"], "-O", path],
                       check=True)
    return path


def cmd_post_due() -> None:
    pending = load_pending()
    if not pending:
        print("nothing queued"); return
    say("## Facebook and Instagram")
    now = datetime.now(timezone.utc)
    keep, failed = [], False
    for e in pending:
        when = datetime.fromisoformat(e["publishAt"].replace("Z", "+00:00"))
        if when > now:
            print(f"{e['videoId']}: not due until {e['publishAt']}"); keep.append(e); continue
        k = keys(e["channel"])
        if not k:
            print(f"{e['videoId']}: no Meta keys for {e['channel']} yet"); keep.append(e); continue
        status = youtube_status(e["channel"], e["videoId"])
        if status is None:
            say(f"- {e['videoId']}: YouTube video no longer exists; social posts dropped"); continue
        if status not in ("public", "unknown"):
            print(f"{e['videoId']}: YouTube says {status}; waiting"); keep.append(e); continue
        left = []
        try:
            video = prepare(download(e))
        except subprocess.CalledProcessError as err:
            say(f"- **{e['videoId']}: could not get the video:** {err}"); keep.append(e); failed = True; continue
        for platform in e["platforms"]:
            try:
                done = post_facebook(k, video, e, None) if platform == "facebook" else post_instagram(k, video, e)
                say(f"- {k['name']}: {done} posted (YouTube https://youtu.be/{e['videoId']})")
            except (MetaError, requests.RequestException) as err:
                say(f"- **{k['name']} {platform} failed for {e['videoId']}:** {err}")
                left.append(platform); failed = True
        if left:
            keep.append({**e, "platforms": left})
    save_pending(keep)
    if failed:
        sys.exit(1)


# Turned off Dec 29 2026 (Daniel): Paradox Town and AI Runs Everything posts go to Facebook and
# Instagram through the daily Composio posters instead. "schedule" still adds each new upload to
# pending-socials.json, because those posters find the day's video there; "post-due" stays off. This script never posted (no Meta keys),
# and with keys it would have posted every queued video a second time. Set SOCIALS_ENABLED=1 to
# use it again, after clearing anything the daily posters already posted.
DISABLED = os.environ.get("SOCIALS_ENABLED") != "1"


if __name__ == "__main__":
    if DISABLED and sys.argv[1:2] != ["schedule"]:
        say("## Facebook and Instagram\n- Skipped: socials.py is turned off; the daily Composio posters handle Facebook and Instagram")
        sys.exit(0)
    if len(sys.argv) >= 5 and sys.argv[1] == "schedule":
        cmd_schedule(sys.argv[2], sys.argv[3], sys.argv[4])
    elif len(sys.argv) == 2 and sys.argv[1] == "post-due":
        cmd_post_due()
    else:
        sys.exit(__doc__)
