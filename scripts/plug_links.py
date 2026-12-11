"""Link tracking for sponsor plugs (Daniel, Dec 11 2026): every written link to Daniel's sites names its platform.

  YouTube description and comments  https://axonlearningco.com/?ref=yt
  Facebook post                     https://axonlearningco.com/?ref=fb
  Instagram                         captions aren't clickable: the caption shows the plain address
                                    (axonlearningco.com); the bio link is https://axonlearningco.com/?ref=ig
The video itself says and shows the plain address. Used by youtube_manage.py (tag_links) and socials.py."""
import re

SITES = r"(?:axonlearningco|fourpinesdigital)\.com"
# a bare link: no query string or fragment after it
BARE = re.compile(r"https?://(?:www\.)?" + SITES + r"(?:/[A-Za-z0-9_\-./]*)?(?![A-Za-z0-9_\-/?#])")
# any link to the sites, with an optional ?ref= tag
ANY = re.compile(r"https?://(?:www\.)?(" + SITES + r"(?:/[A-Za-z0-9_\-./]*?)?)/?(?:\?ref=\w+)?(?=[\s.,;:!)\]]|$)")


def _split_tail(u):
    tail = ""
    while u and u[-1] in ".,;:!":  # sentence punctuation after the link
        tail, u = u[-1] + tail, u[:-1]
    return u, tail


def tag(text, ref):
    """Tags every bare link to the sites with ?ref=<ref> and switches an existing ?ref= to <ref>.
    https://axonlearningco.com -> https://axonlearningco.com/?ref=yt; .../healthcareready -> .../healthcareready?ref=yt.
    Running it twice changes nothing."""
    text = re.sub(r"(https?://(?:www\.)?" + SITES + r"[^\s?#]*\?ref=)\w+", lambda m: m.group(1) + ref, text)

    def sub(m):
        u, tail = _split_tail(m.group(0))
        base = u if u.count("/") > 2 else u + "/"
        return f"{base}?ref={ref}{tail}"
    return BARE.sub(sub, text)


def plain(text):
    """Instagram captions: https://axonlearningco.com/healthcareready?ref=yt -> axonlearningco.com/healthcareready"""
    return ANY.sub(lambda m: m.group(1).rstrip("/"), text)


def has_link(text):
    return bool(re.search(SITES, text))
