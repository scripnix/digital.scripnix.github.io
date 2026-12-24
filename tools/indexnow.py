"""Sends changed pages to IndexNow. Run by .github/workflows/indexnow.yml.

A page counts as changed when its index.html changed since the previous push. With no previous push to
compare with, such as a manual run, every page in sitemap.xml is sent.
"""
import json
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ENDPOINT = 'https://api.indexnow.org/indexnow'
BUILD_WAIT_SECONDS = 600


def git(*args):
    return subprocess.run(['git', *args], capture_output=True, text=True)


def find_key():
    """The key file is <key>.txt in the root folder, and holds the key itself."""
    for file in pathlib.Path('.').glob('*.txt'):
        if re.fullmatch(r'[A-Za-z0-9-]{8,128}', file.stem) and file.read_text().strip() == file.stem:
            return file.stem
    sys.exit('No IndexNow key file found in the root folder.')


def sitemap_pages():
    """Maps each page's file to its URL, for example services/ai-solutions/index.html."""
    urls = re.findall(r'<loc>\s*(.*?)\s*</loc>', pathlib.Path('sitemap.xml').read_text())
    if not urls:
        sys.exit('No pages found in sitemap.xml.')
    return {urllib.parse.urlsplit(url).path.lstrip('/') + 'index.html': url for url in urls}


def changed_urls(pages, before, sha):
    if not before or git('cat-file', '-e', before + '^{commit}').returncode:
        return list(pages.values())
    diff = git('diff', '--name-status', '--no-renames', before, sha)
    if diff.returncode:
        sys.exit(diff.stderr)
    home = urllib.parse.urljoin(next(iter(pages.values())), '/')
    urls = []
    for line in diff.stdout.splitlines():
        status, file = line.split('\t', 1)
        if file in pages:
            urls.append(pages[file])
        elif status == 'D' and re.fullmatch(r'(.+/)?index\.html', file):
            urls.append(home + file.removesuffix('index.html'))  # a removed page, so it drops out of search
    return urls


def wait_until_live(sha):
    """Waits for GitHub Pages to publish this commit, or a newer one that includes it."""
    request = urllib.request.Request(
        f"{os.environ['GITHUB_API_URL']}/repos/{os.environ['GITHUB_REPOSITORY']}/pages/builds/latest",
        headers={'Authorization': f"Bearer {os.environ['GITHUB_TOKEN']}", 'Accept': 'application/vnd.github+json'})
    deadline = time.monotonic() + BUILD_WAIT_SECONDS
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                build = json.load(response)
            # merge-base gives 0 when the built commit includes ours, 1 when it is older, 128 when it is newer than this checkout.
            includes_ours = build['commit'] == sha or git('merge-base', '--is-ancestor', sha, build['commit']).returncode != 1
            if includes_ours and build['status'] == 'built':
                return
            if includes_ours and build['status'] == 'errored':
                sys.exit('GitHub Pages could not publish this push, so nothing was sent.')
        except urllib.error.URLError as error:
            print('Could not read the publishing status, trying again:', error)
        time.sleep(15)
    sys.exit('The site was not published in time, so nothing was sent. Use "Run workflow" to try again.')


def submit(key, urls):
    body = json.dumps({'host': urllib.parse.urlsplit(urls[0]).netloc, 'key': key, 'urlList': urls}).encode()
    request = urllib.request.Request(ENDPOINT, data=body, headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            print(f'IndexNow accepted {len(urls)} page(s), status {response.status}:', *urls, sep='\n')
    except urllib.error.HTTPError as error:
        sys.exit(f'IndexNow refused the pages, status {error.code}: {error.read().decode(errors="replace")}')


if __name__ == '__main__':
    commit = os.environ['GITHUB_SHA']
    changed = changed_urls(sitemap_pages(), os.environ.get('BEFORE'), commit)
    if changed:
        wait_until_live(commit)
        submit(find_key(), changed)
    else:
        print('No pages changed, so there is nothing to send.')
