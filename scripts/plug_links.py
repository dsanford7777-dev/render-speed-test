"""Link tracking for sponsor plugs (Daniel, Dec 17 2026; replaces the Dec 11 ?ref= tags).

  YouTube description and comments  https://axonlearningco.com/yt  (Axon Learning AND Healthcare Ready)
                                    https://fourpinesdigital.com/yt (Four Pines Digital)
  Facebook, Instagram, everywhere   the normal link, no tag: https://axonlearningco.com (Healthcare Ready keeps its
                                    /healthcareready page), https://fourpinesdigital.com
The /yt pages exist only so YouTube clicks can be counted separately. The video itself says and shows the plain
address. Used by youtube_manage.py (tag_links) and socials.py."""
import re

SITES = r"(?:axonlearningco|fourpinesdigital)\.com"
# a bare link: no query string or fragment after it
BARE = re.compile(r"https?://(?:www\.)?" + SITES + r"(?:/[A-Za-z0-9_\-./]*)?(?![A-Za-z0-9_\-/?#])")
# any link to the sites, with an optional ?ref= tag (older tagged links)
ANY = re.compile(r"https?://(?:www\.)?(" + SITES + r"(?:/[A-Za-z0-9_\-./]*?)?)/?(?:\?ref=\w+)?(?=[\s.,;:!)\]]|$)")


def _split_tail(u):
    tail = ""
    while u and u[-1] in ".,;:!":  # sentence punctuation after the link
        tail, u = u[-1] + tail, u[:-1]
    return u, tail


def tag(text, ref):
    """ref "yt": every link to the sites becomes the /yt page (axonlearningco.com/yt, fourpinesdigital.com/yt).
    Any other ref ("fb", "ig"): the normal link, with no tag and no /yt. Running it twice changes nothing."""
    def sub(m):
        u, tail = _split_tail(m.group(0))
        host = re.match(r"https?://(?:www\.)?(" + SITES + ")", u).group(1)
        path = u[u.index(host) + len(host):].split("?")[0].rstrip("/")
        if ref == "yt":
            return f"https://{host}/yt{tail}"
        if path == "/yt":
            path = ""
        return f"https://{host}{path}{tail}"
    return ANY2.sub(sub, text)


# any link to the sites, with an optional query (?ref=..) and trailing punctuation left to _split_tail
ANY2 = re.compile(r"https?://(?:www\.)?" + SITES + r"(?:/[A-Za-z0-9_\-./]*)?(?:\?ref=\w+)?")


def plain(text):
    """Instagram captions: the normal address without https:// or any tag (captions aren't clickable)."""
    text = tag(text, "plain")
    return ANY.sub(lambda m: m.group(1).rstrip("/"), text)


def has_link(text):
    return bool(re.search(SITES, text))


def strip_sponsors(text):
    """(text without the paragraphs that link to a sponsor's site, [those paragraphs]). Daniel, Dec 21 2026: sponsors out."""
    paras = re.split(r"\n[ \t]*\n", text)
    gone = [p for p in paras if has_link(p)]
    return ("\n\n".join(p for p in paras if not has_link(p)) if gone else text), gone
