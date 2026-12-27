"""Upload one rendered video to YouTube, private, with an optional scheduled publish time.

Reads upload.json (see PRODUCTION.md, "Uploading"). Credentials come from environment
variables set from GitHub secrets, and are never printed:
  YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN

Usage: python scripts/youtube_upload.py upload.json video.mp4 [thumbnail.jpg]
"""
import json
import os
import sys
import time
from datetime import datetime, timezone

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from googleapiclient.http import MediaFileUpload

import plug_links

# Token scopes: youtube.upload (upload, thumbnail) + youtube.force-ssl (comments, status checks).


def summary(line: str) -> None:
    print(line)
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write(line + "\n")


def fail(msg: str) -> None:
    summary(f"- **Failed:** {msg}")
    sys.exit(1)


def main() -> None:
    cfg_path, video = sys.argv[1], sys.argv[2]
    thumb = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] else None
    cfg = json.load(open(cfg_path, encoding="utf-8"))

    for key in ("title", "description"):
        if not cfg.get(key):
            fail(f"upload.json needs \"{key}\"")
    # Daniel, Dec 17 2026: every video and Short gets one comment from the channel that sparks conversation
    # (usually a question for viewers). Refuse the upload rather than let one go out without it.
    if not str(cfg.get("comment", "")).strip():
        fail("upload.json needs \"comment\": one channel comment that sparks conversation, e.g. a question for viewers")
    # no sponsors (Daniel, Dec 21 2026): a sponsor paragraph left in an older upload.json is dropped
    cfg["description"], gone = plug_links.strip_sponsors(cfg["description"])
    for g in gone:
        summary(f"- Sponsor paragraph left out of the description: {g!r}")
    if len(cfg["title"]) > 100:
        fail(f"title is {len(cfg['title'])} characters; YouTube allows 100")
    if len(cfg["description"].encode("utf-8")) > 5000:
        fail("description is over 5,000 bytes")
    if any(c in cfg["title"] + cfg["description"] for c in "<>"):
        fail("YouTube rejects < and > in titles and descriptions")

    publish_at = cfg.get("publishAt")
    if publish_at:
        when = datetime.fromisoformat(publish_at.replace("Z", "+00:00"))
        if when.tzinfo is None:
            fail("publishAt needs a time zone, e.g. 2026-11-14T22:00:00Z or 2026-11-14T16:00:00-06:00")
        if when <= datetime.now(timezone.utc):
            fail(f"publishAt {publish_at} is in the past; YouTube would publish at once")
        publish_at = when.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")

    creds = Credentials(
        token=None,
        refresh_token=os.environ["YT_REFRESH_TOKEN"],
        client_id=os.environ["YT_CLIENT_ID"],
        client_secret=os.environ["YT_CLIENT_SECRET"],
        token_uri="https://oauth2.googleapis.com/token",
    )
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)

    # Which channel this token belongs to. The upload scope can't read channel details,
    # so this comes from the upload response (snippet.channelId / channelTitle).
    status = {
        "privacyStatus": "private",
        "selfDeclaredMadeForKids": bool(cfg.get("madeForKids", False)),
        "embeddable": True,
        "license": "youtube",
    }
    if publish_at:
        status["publishAt"] = publish_at
    # Paradox Town videos are AI-made: YouTube's "Altered content" is Yes unless upload.json says false.
    status["containsSyntheticMedia"] = bool(cfg.get("containsSyntheticMedia", True))

    body = {
        "snippet": {
            "title": cfg["title"],
            "description": cfg["description"],
            "tags": cfg.get("tags", []),
            "categoryId": str(cfg.get("categoryId", "27")),  # 27 = Education
            "defaultLanguage": cfg.get("language", "en"),
            "defaultAudioLanguage": cfg.get("language", "en"),
        },
        "status": status,
    }

    media = MediaFileUpload(video, mimetype="video/mp4", chunksize=16 * 1024 * 1024, resumable=True)
    request = yt.videos().insert(part="snippet,status", body=body, media_body=media, notifySubscribers=True)

    response, retries = None, 0
    while response is None:
        try:
            progress, response = request.next_chunk()
            if progress:
                print(f"uploaded {int(progress.progress() * 100)}%")
        except HttpError as e:
            if e.resp.status in (500, 502, 503, 504) and retries < 6:
                retries += 1
                time.sleep(2 ** retries)
                continue
            fail(f"YouTube refused the upload: {e.resp.status} {e._get_reason()}")

    vid = response["id"]
    snip = response.get("snippet", {})
    st = response.get("status", {})
    expect = cfg.get("channelId")
    summary("## YouTube upload")
    summary(f"- Video: https://youtu.be/{vid} (Studio: https://studio.youtube.com/video/{vid}/edit)")
    summary(f"- Channel: {snip.get('channelTitle', '?')} (`{snip.get('channelId', '?')}`)")
    summary(f"- Privacy: {st.get('privacyStatus')}; publish at: {st.get('publishAt', 'not scheduled')}")
    summary(f"- Upload status: {st.get('uploadStatus')}")

    # "paidPromotion": true = YouTube's "Includes paid promotion" box (videos.paidProductPlacementDetails). Daniel, Dec 10
    # 2026: tick it on every video with a sponsor spot or one of his brands in it. Set after the upload, so a refusal
    # never costs the upload itself: the summary then says to tick it in Studio.
    if cfg.get("paidPromotion"):
        try:
            # judge by the update's own answer: a list call right after it can still show the old value (Dec 10 test)
            got = yt.videos().update(part="paidProductPlacementDetails", body={"id": vid, "paidProductPlacementDetails": {"hasPaidProductPlacement": True}}).execute().get("paidProductPlacementDetails", {})
            summary(f"- Paid promotion: {'ticked' if got.get('hasPaidProductPlacement') else '**NOT ticked (tick it in Studio)**'}")
        except HttpError as e:
            summary(f"- **Paid promotion NOT ticked:** {e.resp.status} {e._get_reason()} (tick it in Studio)")
    if thumb:
        # Wait for YouTube to finish processing first. Dec 12-13 2026: 29 re-uploads set their cover right after the
        # upload; YouTube answered OK every time but dropped all 29 (the Shorts tab showed plain frames), so the cover
        # is now set only once processingStatus is "succeeded" (YouTube's own rule for Shorts thumbnails).
        proc, waited = None, 0
        while waited <= 20 * 60:
            try:
                items = yt.videos().list(part="processingDetails", id=vid).execute().get("items", [])
                proc = items[0].get("processingDetails", {}).get("processingStatus") if items else None
            except HttpError as e:
                proc = f"unreadable ({e.resp.status})"
            if proc in ("succeeded", "failed", "terminated"):
                break
            time.sleep(20)
            waited += 20
        if proc != "succeeded":
            print(f"::warning::Cover NOT set on {vid}: processing is {proc!r} after {waited} s")
            summary(f"- **Cover NOT set:** processing is {proc!r} after {waited} s. Set it later with manage.json "
                    f'`{{"channel": "{cfg["channel"]}", "videoId": "{vid}", "action": "thumbnail", "title": ..., "file": ...}}`')
        else:
            try:
                yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(thumb)).execute()
                summary(f"- Thumbnail set from `{os.path.basename(thumb)}` after processing finished ({waited} s)")
            except HttpError as e:
                print(f"::warning::Cover NOT set on {vid}: {e.resp.status} {e._get_reason()}")
                summary(f"- **Thumbnail not set:** {e.resp.status} {e._get_reason()} (set it with manage.json or in Studio)")

    with open("upload-result.json", "w", encoding="utf-8") as f:
        json.dump({"videoId": vid, "channelId": snip.get("channelId"), "channelTitle": snip.get("channelTitle"),
                   "privacy": st.get("privacyStatus"), "publishAt": st.get("publishAt")}, f, indent=2)

    if expect and snip.get("channelId") != expect:
        fail(f"uploaded to channel {snip.get('channelId')}, but upload.json expected {expect}. "
             f"Delete https://studio.youtube.com/video/{vid}/edit and check the channel's token.")

    # YouTube refuses comments on private videos, so the comment waits in pending-comments.json
    # and comment.yml posts it once the video is public.
    if cfg.get("comment"):
        pending = json.load(open("pending-comments.json", encoding="utf-8")) if os.path.exists("pending-comments.json") else []
        pending.append({"channel": cfg["channel"], "videoId": vid, "release": cfg.get("release"),
                        "publishAt": st.get("publishAt"), "comment": cfg["comment"]})
        with open("pending-comments.json", "w", encoding="utf-8") as f:
            json.dump(pending, f, indent=2, ensure_ascii=False)
        summary("- Comment queued; it posts within about an hour of the video going public")


if __name__ == "__main__":
    main()
