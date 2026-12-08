"""Edit or delete videos that are already uploaded.

Reads manage.json: a list of actions, run in order:
  {"channel": "shorts"|"ai", "videoId": "...", "action": "replace_text", "find": "...", "replace": "..."}
      replaces text in the description (fails if `find` isn't there); everything else is resent unchanged
  {"channel": ..., "videoId": "...", "action": "delete", "title": "<exact current title>"}
      deletes the video, only if its current title matches exactly (guards against a wrong id)
  {"channel": ..., "videoId": "...", "action": "publish", "title": "<exact current title>"}
      makes a private or scheduled video public now (drops publishAt), only if its title matches exactly
  {"channel": ..., "videoId": "...", "action": "schedule", "title": "<exact current title>", "publishAt": "2026-12-06T10:00:00-06:00"}
      moves a private (scheduled) video to a new publish time, only if its title matches exactly
  {"channel": ..., "videoId": "...", "action": "thumbnail", "title": "<exact current title>", "file": "thumbs/covers/<Name>.jpg"}
      sets the custom thumbnail (for a Short: its cover on the channel page), only if its title matches exactly;
      a public video is refused unless the entry also has "allowPublic": true
Credentials: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_SHORTS / YT_REFRESH_EXPLAINED (never printed).
"""
import json
import os
import sys

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from googleapiclient.http import MediaFileUpload

# "ai" = AIRunsEverything (the channel that was Paradox Town Explained until Dec 3, 2026; same token).
# "explained" is kept only so entries queued before the rename still resolve.
TOKENS = {"shorts": "YT_REFRESH_SHORTS", "ai": "YT_REFRESH_EXPLAINED", "explained": "YT_REFRESH_EXPLAINED"}
SNIPPET_KEYS = ("title", "description", "tags", "categoryId", "defaultLanguage", "defaultAudioLanguage")


def say(line):
    print(line)
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write(line + "\n")


def client(channel):
    creds = Credentials(token=None, refresh_token=os.environ[TOKENS[channel]],
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"],
                        token_uri="https://oauth2.googleapis.com/token")
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def main():
    failed = False
    for it in json.load(open("manage.json", encoding="utf-8")):
        ch, vid, act = it["channel"], it["videoId"], it["action"]
        yt = client(ch)
        found = yt.videos().list(part="snippet", id=vid).execute().get("items", [])
        if not found:
            say(f"- {vid} ({ch}): not found"); failed = True; continue
        sn = found[0]["snippet"]
        if act == "delete":
            if sn["title"] != it.get("title"):
                say(f"- {vid}: NOT deleted, title is {sn['title']!r}, manage.json says {it.get('title')!r}"); failed = True; continue
            yt.videos().delete(id=vid).execute()
            say(f"- {vid} ({ch}): deleted ({sn['title']})")
        elif act == "replace_text":
            if it["find"] not in sn.get("description", ""):
                say(f"- {vid}: {it['find']!r} not in the description, nothing changed"); failed = True; continue
            snippet = {k: sn[k] for k in SNIPPET_KEYS if k in sn}
            snippet["description"] = sn["description"].replace(it["find"], it["replace"])
            yt.videos().update(part="snippet", body={"id": vid, "snippet": snippet}).execute()
            say(f"- {vid} ({ch}): description now has {it['replace']!r} instead of {it['find']!r}")
        elif act == "publish":
            if sn["title"] != it.get("title"):
                say(f"- {vid}: NOT published, title is {sn['title']!r}, manage.json says {it.get('title')!r}"); failed = True; continue
            cur = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
            st = {k: cur[k] for k in ("license", "embeddable", "publicStatsViewable", "selfDeclaredMadeForKids", "containsSyntheticMedia") if k in cur}
            if "selfDeclaredMadeForKids" not in st:
                st["selfDeclaredMadeForKids"] = cur.get("madeForKids", False)
            st["privacyStatus"] = "public"
            st["publishAt"] = None  # an explicit null clears a schedule; leaving it out keeps the video private until then
            yt.videos().update(part="status", body={"id": vid, "status": st}).execute()
            now = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
            say(f"- {vid} ({ch}): privacy now {now.get('privacyStatus')}, publish at {now.get('publishAt', 'none')}")
        elif act == "schedule":
            # move a private (scheduled) video to a new publish time; never touches a public video
            # (the read-back right after the update can still show the old time: run it again to see the new one)
            if sn["title"] != it.get("title"):
                say(f"- {vid}: NOT rescheduled, title is {sn['title']!r}, manage.json says {it.get('title')!r}"); failed = True; continue
            cur = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
            if cur.get("privacyStatus") != "private":
                say(f"- {vid}: NOT rescheduled, it is {cur.get('privacyStatus')}"); failed = True; continue
            st = {k: cur[k] for k in ("license", "embeddable", "publicStatsViewable", "selfDeclaredMadeForKids", "containsSyntheticMedia") if k in cur}
            if "selfDeclaredMadeForKids" not in st:
                st["selfDeclaredMadeForKids"] = cur.get("madeForKids", False)
            st["privacyStatus"] = "private"
            st["publishAt"] = it["publishAt"]
            yt.videos().update(part="status", body={"id": vid, "status": st}).execute()
            now = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
            say(f"- {vid} ({ch}): privacy {now.get('privacyStatus')}, was due {cur.get('publishAt', 'none')}, now publishes at {now.get('publishAt', 'none')}")
        elif act == "thumbnail":
            if sn["title"] != it.get("title"):
                say(f"- {vid}: thumbnail NOT set, title is {sn['title']!r}, manage.json says {it.get('title')!r}"); failed = True; continue
            if not os.path.isfile(it["file"]):
                say(f"- {vid}: thumbnail NOT set, no file {it['file']}"); failed = True; continue
            cur = yt.videos().list(part="status,processingDetails", id=vid).execute()["items"][0]
            privacy = cur["status"].get("privacyStatus")
            if privacy == "public" and not it.get("allowPublic"):
                say(f"- {vid}: thumbnail NOT set, the video is public and the entry has no allowPublic"); failed = True; continue
            # YouTube's rule for Shorts: set the thumbnail only once processing has succeeded
            proc = cur.get("processingDetails", {}).get("processingStatus")
            if proc != "succeeded":
                say(f"- {vid}: thumbnail NOT set, processing is {proc!r}"); failed = True; continue
            try:
                res = yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(it["file"])).execute()
            except HttpError as e:
                say(f"- {vid}: thumbnail NOT set: {e.resp.status} {e._get_reason()}"); failed = True; continue
            sizes = sorted((v.get("width", 0), v.get("height", 0)) for v in res.get("items", [{}])[0].values() if isinstance(v, dict))
            say(f"- {vid} ({ch}, {privacy}): thumbnail set from {it['file']} ({sn['title']}); YouTube returned sizes {sizes}")
        else:
            say(f"- unknown action {act!r}"); failed = True
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
