"""Check built internal HTML references and Cloudflare redirect destinations.
Run only on a built local site; no network requests or production mutations.
"""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import re, json

ROOT = Path("_site").resolve()
BASE = "https://akexplained.com"
HOSTS = {"akexplained.com", "www.akexplained.com"}
assert (ROOT / "index.html").is_file(), "Build the site first"

class Links(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
    def handle_starttag(self, tag, attrs):
        for k,v in attrs:
            if v and k in ("href", "src", "action", "poster"):
                self.links.append(v)

redirects = []
for line in (ROOT / "_redirects").read_text().splitlines():
    line = line.strip()
    if not line or line.startswith("#"):
        continue
    parts = line.split()
    if len(parts) < 2:
        continue
    source, dest = parts[:2]
    if not source.startswith("/"):
        continue
    regex = re.escape(source).replace(r"\*", "(.*)")
    # Named path placeholders are supported by Cloudflare redirects.
    regex = re.sub(r":([a-zA-Z_][a-zA-Z0-9_]*)", r"(?P<\1>[^/]+)", regex)
    redirects.append((re.compile("^"+regex+"$"), dest))

def local_file(path):
    target = (ROOT / path.lstrip("/")).resolve()
    if not target.is_relative_to(ROOT):
        return False
    return target.is_file() or (target / "index.html").is_file() or (
        not target.suffix and target.with_suffix(".html").is_file()
    )

def resolves(url, seen=None):
    s = urlsplit(url)
    if s.scheme not in ("http","https") or s.hostname not in HOSTS:
        return True
    p = unquote(s.path or "/")
    if local_file(p):
        return True
    seen = set() if seen is None else seen
    if p in seen:
        return False
    seen.add(p)
    for pattern,dest in redirects:
        m = pattern.fullmatch(p)
        if m:
            replacement = dest
            if ":splat" in replacement and m.groups():
                replacement = replacement.replace(":splat",m.group(1))
            for k,v in m.groupdict().items():
                replacement = replacement.replace(":"+k,v)
            return resolves(urljoin(BASE, replacement),seen)
    return False

checked, failures, pages, paths = 0, Counter(), 0, set()
for file in ROOT.rglob("*.html"):
    pages += 1
    p = file.relative_to(ROOT).as_posix()
    url = BASE + "/" + (p[:-len("index.html")] if p.endswith("index.html") else p)
    parser = Links()
    parser.feed(file.read_text(encoding="utf-8"))
    for raw in parser.links:
        raw = raw.strip()
        if not raw or raw.startswith("#"):
            continue
        try:
            full = urljoin(url,raw)
            s = urlsplit(full)
        except ValueError:
            failures[(p,raw)] += 1
            continue
        if s.scheme not in ("http","https") or s.hostname not in HOSTS:
            continue
        checked += 1
        paths.add(s.path)
        if not resolves(full):
            failures[(p,s.path)] += 1
print("PHASE10_INTERNAL_LINK_REPORT",json.dumps({"pages":pages,"references":checked,
    "distinct_paths":len(paths),"failures":len(failures),"examples":[{"page":p,"path":v,"count":n}
    for (p,v),n in failures.most_common(40)]}))
assert checked > 0 and not failures, "Internal link failures: inspect report"
print("PHASE10_INTERNAL_LINKS_OK")
