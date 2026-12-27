"""Edit or delete videos that are already uploaded.

Reads manage.json: a list of actions, run in order:
  {"channel": "shorts"|"ai", "videoId": "...", "action": "replace_text", "find": "...", "replace": "..."}
      replaces text in the description (fails if `find` isn't there); everything else is resent unchanged
  {"channel": ..., "videoId": "...", "action": "delete", "title": "<exact current title>"}
      deletes the video, only if its current title matches exactly (guards against a wrong id)
  {"channel": ..., "videoId": "...", "action": "publish", "title": "<exact current title>"}
      makes a private or scheduled video public now (drops publishAt), only if its title matches exactly
  {"channel": ..., "videoId": "...", "action": "private", "title": "<exact current title>"}
      makes a video private now (public or scheduled), only if its title matches exactly
  {"channel": ..., "videoId": "...", "action": "schedule", "title": "<exact current title>", "publishAt": "2026-12-06T10:00:00-06:00"}
      moves a private (scheduled) video to a new publish time, only if its title matches exactly
  {"channel": ..., "videoId": "...", "action": "thumbnail", "title": "<exact current title>", "file": "thumbs/covers/<Name>.jpg"}
      sets the custom thumbnail (for a Short: its cover on the channel page), only if its title matches exactly;
      a public video is refused unless the entry also has "allowPublic": true
  {"channel": ..., "videoId": "...", "action": "paid_promotion", "title": "<exact current title>", "value": true}
      ticks (or with false, clears) YouTube's "Includes paid promotion" box, only if its title matches exactly
      (Daniel, Dec 10 2026: tick it on every video with a sponsor spot or one of his brands in it)
  {"channel": ..., "videoId": "...", "action": "list_comments"}
      prints every top-level comment on the video (author, replies, whether the channel has replied, first words);
      "full": true prints the comment ids, the whole text and every reply under each comment
  {"channel": ..., "videoId": "...", "action": "reply", "author": "@handle", "contains": "<words from the comment>", "text": "..."}
      replies as the channel to the one top-level comment by that author containing those words. Refused when
      the video is not the channel's own, when no comment or more than one matches, or when the channel has
      already replied to it (so a second run posts nothing twice). Add "dryRun": true to see the match only.
      "commentId" (as list_unanswered prints it) can replace "contains". "again": true allows one more reply
      under a comment the channel already answered, unless a reply of the channel's there already has the
      text's link (or, with no link, the same text).
  {"channel": ..., "action": "tag_links", "ref": "yt", "dryRun": true}
      link tracking (Daniel, Dec 11 2026): switches the links to Daniel's sites in descriptions to the /yt pages
      (scripts/plug_links.py), on every upload or only "videoIds"; public videos only with "includePublic": true
  {"channel": ..., "action": "strip_sponsors", "dryRun": true}
      takes the sponsor paragraph (the one with a link to a sponsor's site) out of descriptions, on every upload,
      public ones too, or only "videoIds" (Daniel, Dec 21 2026: sponsors out). Prints each removed paragraph.
  {"channel": ..., "action": "list_unanswered"}
      no videoId: goes through every public video on the channel and prints, in full, each top-level comment
      the channel has not replied to (comment id, time, likes, author, text); "sinceHours": 24 limits it to recent ones.
  {"channel": ..., "action": "stats"}  (optional "videoIds": [...])
      read-only: every public upload (or the listed ones) with publish time, length, views, likes and comments, newest
      first. Data API numbers only (no watch time or subscribers: those need the Analytics API). Costs ~1 quota unit per 50.
  {"channel": ..., "action": "list_pending"}
      read-only: every upload that is not public yet, with its privacy status and publishAt.
      "followUps": true also prints each comment the channel did reply under where the newest reply is a viewer's
      (the comment, the channel's last reply and every reply after it), so a viewer answering us is not missed.
      Hearts can't be given through the API: do those in Studio.
Credentials: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_SHORTS / YT_REFRESH_EXPLAINED (never printed).
"""
import json
import os
import sys

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from googleapiclient.http import MediaFileUpload

import plug_links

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


_threads, _mine = {}, {}


def my_channel(yt, ch):
    if ch not in _mine:
        _mine[ch] = yt.channels().list(part="id", mine=True).execute()["items"][0]["id"]
    return _mine[ch]


def replies_of(yt, parent):
    """Every reply under one top-level comment (author, channel id, text), oldest first."""
    out, rp = [], None
    while True:
        rr = yt.comments().list(part="snippet", parentId=parent, maxResults=100, textFormat="plainText", pageToken=rp).execute()
        out += [{"id": r["id"], "author": r["snippet"].get("authorDisplayName", ""), "authorId": r["snippet"].get("authorChannelId", {}).get("value"),
                 "at": r["snippet"].get("publishedAt", ""), "text": r["snippet"].get("textDisplay", "")} for r in rr.get("items", [])]
        rp = rr.get("nextPageToken")
        if not rp:
            break
    return sorted(out, key=lambda r: r["at"])


def threads(yt, vid):
    """Every top-level comment on the video, with the ids of the channels that replied to it."""
    if vid in _threads:
        return _threads[vid]
    out, page = [], None
    while True:
        res = yt.commentThreads().list(part="snippet,replies", videoId=vid, maxResults=100, order="time",
                                       textFormat="plainText", pageToken=page).execute()
        for t in res.get("items", []):
            top = t["snippet"]["topLevelComment"]
            repliers = [r["snippet"].get("authorChannelId", {}).get("value") for r in t.get("replies", {}).get("comments", [])]
            n = t["snippet"].get("totalReplyCount", 0)
            if n > len(repliers):  # the thread only carries a few replies: fetch them all
                repliers, rp = [], None
                while True:
                    rr = yt.comments().list(part="snippet", parentId=top["id"], maxResults=100, pageToken=rp).execute()
                    repliers += [r["snippet"].get("authorChannelId", {}).get("value") for r in rr.get("items", [])]
                    rp = rr.get("nextPageToken")
                    if not rp:
                        break
            out.append({"id": top["id"], "author": top["snippet"].get("authorDisplayName", ""),
                        "authorId": top["snippet"].get("authorChannelId", {}).get("value"),
                        "at": top["snippet"].get("publishedAt", ""), "likes": top["snippet"].get("likeCount", 0),
                        "text": top["snippet"].get("textDisplay", ""), "replies": n, "repliers": repliers})
        page = res.get("nextPageToken")
        if not page:
            break
    _threads[vid] = out
    return out


def tag_links(yt, ch, it):
    """{"channel": "ai", "action": "tag_links", "ref": "yt", "dryRun": true}: goes through every upload (or only
    "videoIds") and switches the links to Daniel's sites in its description to the /yt pages (link tracking, Daniel, Dec 17 2026).
    Public videos are only touched with "includePublic": true. Prints each change; "dryRun" changes nothing."""
    ref = it.get("ref", "yt")
    ids = it.get("videoIds")
    if not ids:
        me = my_channel(yt, ch)
        ups = yt.channels().list(part="contentDetails", id=me).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
        ids, page = [], None
        while True:
            res = yt.playlistItems().list(part="contentDetails", playlistId=ups, maxResults=50, pageToken=page).execute()
            ids += [x["contentDetails"]["videoId"] for x in res.get("items", [])]
            page = res.get("nextPageToken")
            if not page:
                break
    vids = []
    for i in range(0, len(ids), 50):
        vids += yt.videos().list(part="snippet,status", id=",".join(ids[i:i + 50])).execute().get("items", [])
    n = 0
    for v in vids:
        sn, st = v["snippet"], v["status"]
        desc = sn.get("description", "")
        new = plug_links.tag(desc, ref)
        if new == desc:
            continue
        where = f"{st.get('privacyStatus')}, publish at {st.get('publishAt', 'none')}"
        if st.get("privacyStatus") == "public" and not it.get("includePublic"):
            say(f"- {v['id']} ({sn['title']}; {where}): has untagged links, SKIPPED (public)")
            continue
        olds = [l for l in desc.splitlines() if "axonlearningco" in l or "fourpinesdigital" in l]
        news = [l for l in new.splitlines() if "axonlearningco" in l or "fourpinesdigital" in l]
        say(f"- {v['id']} ({sn['title']}; {where}):" + (" would change" if it.get("dryRun") else " changed"))
        for a, b in zip(olds, news):
            if a != b:
                say(f"    {a.strip()}  ->  {b.strip()}")
        if not it.get("dryRun"):
            snippet = {k: sn[k] for k in SNIPPET_KEYS if k in sn}
            snippet["description"] = new
            yt.videos().update(part="snippet", body={"id": v["id"], "snippet": snippet}).execute()
        n += 1
    say(f"tag_links ({ch}, ref={ref}): {len(vids)} videos read, {n} {'to change' if it.get('dryRun') else 'changed'}")


def strip_sponsors(yt, ch, it):
    """See the header. Only the description changes; a description with nothing to remove is not sent."""
    ids = it.get("videoIds")
    if not ids:
        me = my_channel(yt, ch)
        ups = yt.channels().list(part="contentDetails", id=me).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
        ids, page = [], None
        while True:
            res = yt.playlistItems().list(part="contentDetails", playlistId=ups, maxResults=50, pageToken=page).execute()
            ids += [x["contentDetails"]["videoId"] for x in res.get("items", [])]
            page = res.get("nextPageToken")
            if not page:
                break
    vids = []
    for i in range(0, len(ids), 50):
        vids += yt.videos().list(part="snippet,status", id=",".join(ids[i:i + 50])).execute().get("items", [])
    n, failed = 0, False
    for v in vids:
        sn, st = v["snippet"], v["status"]
        new, gone = plug_links.strip_sponsors(sn.get("description", ""))
        if not gone:
            continue
        say(f"- {v['id']} ({sn['title']}; {st.get('privacyStatus')}, publish at {st.get('publishAt', 'none')}): "
            + ("would remove" if it.get("dryRun") else "removing"))
        for g in gone:
            say(f"    {g!r}")
        if not it.get("dryRun"):
            snippet = {k: sn[k] for k in SNIPPET_KEYS if k in sn}
            snippet["description"] = new
            try:
                yt.videos().update(part="snippet", body={"id": v["id"], "snippet": snippet}).execute()
            except HttpError as e:
                say(f"    NOT changed: {e.resp.status} {e._get_reason()}"); failed = True; continue
        n += 1
    say(f"strip_sponsors ({ch}): {len(vids)} videos read, {n} {'to change' if it.get('dryRun') else 'changed'}")
    return failed


def main():
    failed = False
    for it in json.load(open("manage.json", encoding="utf-8")):
        ch, vid, act = it["channel"], it.get("videoId"), it["action"]
        yt = client(ch)
        if act == "stats":
            ids = it.get("videoIds")
            if not ids:
                me = my_channel(yt, ch)
                ups = yt.channels().list(part="contentDetails", id=me).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
                ids, page = [], None
                while True:
                    res = yt.playlistItems().list(part="contentDetails", playlistId=ups, maxResults=50, pageToken=page).execute()
                    ids += [x["contentDetails"]["videoId"] for x in res.get("items", [])]
                    page = res.get("nextPageToken")
                    if not page:
                        break
            vids = []
            for i in range(0, len(ids), 50):
                vids += yt.videos().list(part="snippet,status,statistics,contentDetails", id=",".join(ids[i:i + 50])).execute().get("items", [])
            vids = [v for v in vids if it.get("videoIds") or v["status"].get("privacyStatus") == "public"]
            vids.sort(key=lambda v: v["snippet"].get("publishedAt", ""), reverse=True)
            say(f"stats ({ch}): {len(vids)} videos")
            say("| id | published (UTC) | length | views | likes | comments | title |")
            say("|---|---|---|---|---|---|---|")
            for v in vids:
                sn, stt = v["snippet"], v.get("statistics", {})
                say(f"| {v['id']} | {sn.get('publishedAt', '')[:16]} | {v['contentDetails'].get('duration', '')} | {stt.get('viewCount', '?')} | {stt.get('likeCount', '?')} | {stt.get('commentCount', '?')} | {sn['title'][:70]} |")
            continue
        if act == "list_pending":
            # read-only: every upload that is not public yet (private/unlisted, with its publishAt if scheduled)
            me = my_channel(yt, ch)
            ups = yt.channels().list(part="contentDetails", id=me).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
            ids, page = [], None
            while True:
                res = yt.playlistItems().list(part="contentDetails", playlistId=ups, maxResults=50, pageToken=page).execute()
                ids += [x["contentDetails"]["videoId"] for x in res.get("items", [])]
                page = res.get("nextPageToken")
                if not page:
                    break
            vids = []
            for i in range(0, len(ids), 50):
                vids += yt.videos().list(part="snippet,status", id=",".join(ids[i:i + 50])).execute().get("items", [])
            pend = [v for v in vids if v["status"].get("privacyStatus") != "public"]
            pend.sort(key=lambda v: v["status"].get("publishAt") or "~")
            say(f"list_pending ({ch}): {len(vids)} uploads, {len(pend)} not public")
            for v in pend:
                st = v["status"]
                say(f"- {v['id']} | {st.get('privacyStatus')} | publishAt {st.get('publishAt', '-')} | uploaded {v['snippet']['publishedAt']} | {v['snippet']['title']}")
            continue
        if act == "list_unanswered":
            me = my_channel(yt, ch)
            ups = yt.channels().list(part="contentDetails", id=me).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
            ids, page = [], None
            while True:
                res = yt.playlistItems().list(part="contentDetails", playlistId=ups, maxResults=50, pageToken=page).execute()
                ids += [x["contentDetails"]["videoId"] for x in res.get("items", [])]
                page = res.get("nextPageToken")
                if not page:
                    break
            vids = []
            for i in range(0, len(ids), 50):
                vids += yt.videos().list(part="snippet,status,statistics", id=",".join(ids[i:i + 50])).execute().get("items", [])
            cutoff = None
            if it.get("sinceHours"):
                from datetime import datetime, timedelta, timezone
                cutoff = (datetime.now(timezone.utc) - timedelta(hours=it["sinceHours"])).strftime("%Y-%m-%dT%H:%M:%SZ")
            for v in vids:
                if v["status"].get("privacyStatus") != "public":
                    continue
                try:
                    ts = threads(yt, v["id"])
                except HttpError as e:
                    say(f"- {v['id']}: comments not readable: {e.resp.status} {e._get_reason()}"); continue
                open_ = [t for t in ts if me not in t["repliers"] and t["authorId"] != me and (not cutoff or t["at"] >= cutoff)]
                say(f"- {v['id']} ({v['snippet']['title']}): {len(ts)} top-level comments, {len(open_)} without a reply from the channel")
                for t in open_:
                    say(f"  - {t['id']} | {t['at']} | likes {t['likes']} | replies {t['replies']} | {t['author']} | {' '.join(t['text'].split())}")
                if not it.get("followUps"):
                    continue
                for t in ts:
                    if me not in t["repliers"] or all(r == me for r in t["repliers"]):
                        continue
                    rs = replies_of(yt, t["id"])
                    last = max((i for i, r in enumerate(rs) if r["authorId"] == me), default=-1)
                    after = [r for r in rs[last + 1:] if r["authorId"] != me]
                    if last < 0 or not after or (cutoff and after[-1]["at"] < cutoff):
                        continue
                    say(f"  - FOLLOW-UP under {t['id']} | {t['author']} | {' '.join(t['text'].split())}")
                    say(f"      > CHANNEL | {rs[last]['at']} | {' '.join(rs[last]['text'].split())}")
                    for r in after:
                        say(f"      > {r['id']} | {r['at']} | {r['author']} | {' '.join(r['text'].split())}")
            continue
        if act == "tag_links":
            tag_links(yt, ch, it)
            continue
        if act == "strip_sponsors":
            failed = strip_sponsors(yt, ch, it) or failed
            continue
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
        elif act == "private":
            # takes a video private now (Daniel, Dec 22 2026: hide the public Dream episode until its fixed copy is up)
            if sn["title"] != it.get("title"):
                say(f"- {vid}: NOT made private, title is {sn['title']!r}, manage.json says {it.get('title')!r}"); failed = True; continue
            cur = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
            st = {k: cur[k] for k in ("license", "embeddable", "publicStatsViewable", "selfDeclaredMadeForKids", "containsSyntheticMedia") if k in cur}
            if "selfDeclaredMadeForKids" not in st:
                st["selfDeclaredMadeForKids"] = cur.get("madeForKids", False)
            st["privacyStatus"] = "private"
            yt.videos().update(part="status", body={"id": vid, "status": st}).execute()
            now = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
            say(f"- {vid} ({ch}): privacy was {cur.get('privacyStatus')}, now {now.get('privacyStatus')}")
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
        elif act == "paid_promotion":
            if sn["title"] != it.get("title"):
                say(f"- {vid}: paid promotion NOT changed, title is {sn['title']!r}, manage.json says {it.get('title')!r}"); failed = True; continue
            val = bool(it.get("value", True))
            try:
                res = yt.videos().update(part="paidProductPlacementDetails", body={"id": vid, "paidProductPlacementDetails": {"hasPaidProductPlacement": val}}).execute()
            except HttpError as e:
                say(f"- {vid}: paid promotion NOT changed: {e.resp.status} {e._get_reason()} (do it in Studio)"); failed = True; continue
            # the update's own answer: a list call right after it can still show the old value (Dec 10 test)
            got = res.get("paidProductPlacementDetails", {})
            say(f"- {vid} ({ch}): paid promotion now {got.get('hasPaidProductPlacement')} ({sn['title']})")
        elif act == "list_comments":
            me = my_channel(yt, ch)
            ts = threads(yt, vid)
            say(f"- {vid} ({ch}): {len(ts)} top-level comments ({sn['title']})")
            for t in ts:
                mark = "replied" if me in t["repliers"] else "-"
                if it.get("full"):  # ids, whole text and every reply under each comment
                    say(f"  - {t['id']} | {t['at']} | likes {t['likes']} | {mark} | {t['author']} | {' '.join(t['text'].split())}")
                    for r in (replies_of(yt, t["id"]) if t["replies"] else []):
                        say(f"      > {'CHANNEL' if r['authorId'] == me else r['author']} | {' '.join(r['text'].split())}")
                    continue
                say(f"  - {t['author']} | replies {t['replies']} | {mark} | {' '.join(t['text'].split())[:70]}")
        elif act == "reply":
            me = my_channel(yt, ch)
            if sn.get("channelId") != me:
                say(f"- {vid}: NOT replied, the video is not on the {ch} channel"); failed = True; continue
            who, words = it["author"].lower(), " ".join(it.get("contains", "").lower().split())
            hits = [t for t in threads(yt, vid)
                    if t["author"].lower() == who and words in " ".join(t["text"].lower().split())
                    and it.get("commentId") in (None, t["id"])]
            if len(hits) != 1 or not (words or it.get("commentId")):
                say(f"- {vid}: NOT replied to {it['author']}, {len(hits)} comments match {it.get('contains') or it.get('commentId')!r}"); failed = True; continue
            t = hits[0]
            if me in t["repliers"]:
                link = next((w for w in it["text"].split() if w.startswith("http")), it["text"])
                if not it.get("again"):
                    say(f"- {vid}: NOT replied to {it['author']}, the channel already replied to that comment"); continue
                if any(r["authorId"] == me and link in r["text"] for r in replies_of(yt, t["id"])):
                    say(f"- {vid}: NOT replied to {it['author']}, the channel's replies there already have {link!r}"); continue
            if it.get("dryRun"):
                say(f"- {vid}: would reply to {t['author']} ({' '.join(t['text'].split())[:60]!r}) with {it['text']!r}"); continue
            try:
                yt.comments().insert(part="snippet", body={"snippet": {"parentId": t["id"], "textOriginal": it["text"]}}).execute()
            except HttpError as e:
                say(f"- {vid}: reply to {it['author']} FAILED: {e.resp.status} {e._get_reason()}"); failed = True; continue
            t["repliers"].append(me)
            say(f"- {vid} ({ch}): replied to {t['author']} ({' '.join(t['text'].split())[:60]!r}) with {it['text']!r}")
        elif act == "delete_comment":
            # Deletes one duplicate comment of our own: exact id and text, no replies under it, and an
            # identical comment by the channel must stay on the video.
            me = my_channel(yt, ch)
            ts = threads(yt, vid)
            mine = [t for t in ts if t["authorId"] == me and t["text"].strip() == it["text"].strip()]
            hit = [t for t in mine if t["id"] == it["commentId"]]
            keep = [t["id"] for t in mine if t["id"] != it["commentId"]]
            if sn.get("channelId") != me or len(hit) != 1 or hit[0]["replies"] or not keep:
                say(f"- {vid}: comment {it['commentId']} NOT deleted (found {len(hit)}, identical others {len(keep)})"); failed = True; continue
            yt.comments().delete(id=it["commentId"]).execute()
            say(f"- {vid} ({ch}): deleted duplicate comment {it['commentId']}, kept {', '.join(keep)}")
        else:
            say(f"- unknown action {act!r}"); failed = True
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
