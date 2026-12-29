"""Read-only public checks, no credentials, no purchases or submissions."""
import concurrent.futures
import sys
import time
import urllib.request
from urllib.parse import urlparse

BASE = "https://akexplained.com"
CHECKS = {
    "/": 'id="siteSearch"',
    "/exams/net/": '/exams/net/syllabus/',
    "/exams/net/english-pyqs/": "net-pyq-card",
    "/login/": 'id="loginForm"',
    "/pass/": 'id="passUnits"',
    "/quizzes/mcq/american-colonial/set-1/": "data-cbt",
    "/assets/cbt.js": "cbtBegin",
    "/assets/pyq-progress.js": "Retake Test",
}


def check(item):
    path, marker = item
    try:
        request = urllib.request.Request(BASE + path, headers={"User-Agent": "AKExplained-Health/1.0"})
        with urllib.request.urlopen(request, timeout=12) as response:
            if response.status != 200 or urlparse(response.url).hostname != 'akexplained.com':
                return path, 'unexpected destination or status'
            if marker.encode() not in response.read(2000000):
                return path, 'missing page content'
        return path, None
    except Exception as exc:
        return path, str(getattr(exc, 'code', type(exc).__name__))


def run(checker=check, pause=time.sleep):
    pending = CHECKS.copy()
    for attempt in range(3):
        with concurrent.futures.ThreadPoolExecutor(4) as pool:
            failures = {k: v for k, v in pool.map(checker, pending.items()) if v}
        if not failures:
            print('All public checks passed')
            return 0
        pending = {path: CHECKS[path] for path in failures}
        if attempt < 2:
            pause(10)
    for path, reason in failures.items():
        print(f'::error title=Site check failed::{path} failed three checks ({reason})')
    return 1


if __name__ == '__main__':
    sys.exit(run())
