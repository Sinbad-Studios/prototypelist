#!/usr/bin/env python3
"""Move a game out of public/games/<slug> into its own repo, Sinbad-Studios/ss-<slug>,
served by GitHub Pages at https://sinbad-studios.github.io/ss-<slug>/.

For each slug:
  1. Clone this repo (main) into the work dir and keep only public/games/<slug>/ with its
     history, moved to the repo root (git filter-repo). Vanguard Duel and FuseBox keep their
     tests/ too.
  2. Prepare it for Pages in one commit: shim and splash tags point at the playtest site,
     the CSP that next.config.ts used to send becomes a <meta> tag, the client builds'
     embedded shim posts across origins, .nojekyll, a short README.
  3. Create the public repo, push main, turn on Pages and wait for the site to answer.

Then add the slug to lib/pages-games.json and deploy the playtest site.

Usage (from the repo root):
  python3 scripts/split/extract-game.py --platform https://play.example.com petdefense tidepop
  python3 scripts/split/extract-game.py --platform ... --dry-run petdefense   # steps 1-2 only
Requires git-filter-repo and an authenticated gh. Repos that already exist are skipped.
"""
import argparse, json, re, shutil, subprocess, sys, time, urllib.request
from pathlib import Path

ORG = 'Sinbad-Studios'
PAGES_HOST = 'https://sinbad-studios.github.io'
ROOT = Path(__file__).resolve().parents[2]

# Builds supplied by the client, with their own minified copy of the shim.
CLIENT_BUILDS = {'critter-defense', 'crownwood-campaign', 'supermarket-tycoon'}
# Games whose tests live in tests/<slug>*.test.ts and move with them.
WITH_TESTS = {'vanguardduel', 'fusebox'}


def sandboxed_slugs() -> set[str]:
    """Games next.config.ts serves with the strict CSP sandbox."""
    games = json.loads((ROOT / 'lib/new01-test-games.json').read_text())
    return {g['slug'] for g in games} | CLIENT_BUILDS


def csp_meta(platform: str) -> str:
    # Same directives as next.config.ts, minus frame-ancestors and sandbox (not allowed in
    # <meta>), plus the playtest site for the shim, splash script and logo.
    p = platform
    policy = '; '.join([
        "default-src 'self' data: blob:",
        f"script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: {p}",
        "style-src 'self' 'unsafe-inline'",
        "connect-src 'self' data: blob:",
        f"img-src 'self' data: blob: {p}",
        "font-src 'self' data: blob:",
        "media-src 'self' data: blob:",
        "worker-src 'self' blob:",
        "object-src 'none'",
        "frame-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
    ])
    return f'<meta http-equiv="Content-Security-Policy" content="{policy}">'


def run(*cmd, cwd=None, check=True, capture=False):
    r = subprocess.run(cmd, cwd=cwd, text=True, capture_output=capture)
    if check and r.returncode != 0:
        sys.exit(f'failed: {" ".join(cmd)}\n{r.stderr if capture else ""}')
    return r


def insert_after_head(html: str, tag: str) -> str:
    m = re.search(r'<head\b[^>]*>', html, re.I)
    if not m:
        raise ValueError('no <head>')
    return html[:m.end()] + tag + html[m.end():]


def patch_client_shim(html: str, platform: str) -> str:
    """The client builds' embedded shim posts to its own origin and redirects to a root path."""
    post_old = 'label:s??null},location.origin)'
    redirect_old = 'new URL("/play/"+encodeURIComponent(n),location.origin)'
    for old in (post_old, redirect_old):
        if html.count(old) != 1:
            raise ValueError(f'client shim changed; expected one {old!r}')
    html = html.replace(post_old, 'label:s??null},"*")')
    return html.replace(redirect_old, f'new URL("/play/"+encodeURIComponent(n),"{platform}")')


def prepare(repo: Path, slug: str, platform: str, title: str) -> list[str]:
    notes = []
    shim_tag = f'<script src="{platform}/playtest/shim.js" data-game="{slug}"></script>'
    for page in repo.rglob('*.html'):
        if '.git' in page.parts or 'node_modules' in page.parts:
            continue
        html = before = page.read_text(encoding='utf-8')
        html = re.sub(r'''(src|href)=(["'])/(playtest|brand)/''', rf'\1=\2{platform}/\3/', html)
        if page == repo / 'index.html':
            if slug in CLIENT_BUILDS:
                html = patch_client_shim(html, platform)
                # Before the embedded shim, so its window.Playtest (with the godmode guard) wins;
                # the shared one adds the input pings for idle tracking.
                html = insert_after_head(html, shim_tag)
                notes.append('client shim patched, shared shim added')
            if slug in sandboxed_slugs():
                html = insert_after_head(html, csp_meta(platform))
                notes.append('CSP meta added')
        if html != before:
            page.write_text(html, encoding='utf-8')
            notes.append(f'rewrote {page.relative_to(repo)}')

    if slug in WITH_TESTS:
        for test in (repo / 'tests').glob('*.ts'):
            test.write_text(test.read_text().replace(f'../public/games/{slug}/', '../'))
        alias = "\n    alias: { three: new URL('./vendor/three.module.min.js', import.meta.url).pathname },"
        (repo / 'vitest.config.mts').write_text(
            "import { defineConfig } from 'vitest/config';\n\n"
            "export default defineConfig({\n  test: {\n    environment: 'node',\n"
            "    include: ['tests/**/*.test.ts'],"
            + (alias if slug == 'vanguardduel' else '') + "\n  },\n});\n")
        (repo / 'package.json').write_text(json.dumps({
            'name': f'ss-{slug}', 'private': True, 'type': 'module',
            'scripts': {'test': 'vitest run'}, 'devDependencies': {'vitest': '^5.1.2'},
        }, indent=2) + '\n')
        (repo / '.gitignore').write_text('node_modules/\n')
        notes.append('tests kept with package.json and vitest config')

    (repo / '.nojekyll').write_text('')
    readme = repo / 'README.md'
    if not readme.exists():
        readme.write_text(
            f'# {title}\n\n'
            f'Play it on the playtest site at `/play/{slug}`. This repo is published by GitHub Pages at '
            f'{PAGES_HOST}/ss-{slug}/ and runs inside the playtest site\'s frame; opened directly, it '
            'redirects there.\n\n'
            'Pushing to `main` publishes the game (GitHub Pages, a minute or two).\n\n'
            'The playtest shim (`<script src=".../playtest/shim.js" data-game="'
            f'{slug}">`) must stay in `<head>`: it reports level progress with '
            '`window.Playtest?.progress(level, label)` and tells the playtest site when the player is active.\n')
    return notes


def wait_for(url: str, minutes: int = 10) -> bool:
    deadline = time.time() + minutes * 60
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                if r.status == 200:
                    return True
        except Exception:
            pass
        time.sleep(15)
    return False


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('slugs', nargs='+')
    ap.add_argument('--platform', required=True, help='public playtest site origin, e.g. https://play.example.com')
    ap.add_argument('--work', default=str(ROOT.parent / 'ss-games'), help='where the game repos are built')
    ap.add_argument('--dry-run', action='store_true', help='build and commit locally; no GitHub changes')
    a = ap.parse_args()
    platform = a.platform.rstrip('/')
    if not re.fullmatch(r'https://[a-z0-9.-]+(:\d+)?', platform):
        sys.exit('--platform must be an https origin like https://play.example.com')
    titles = {}
    for f in ('lib/new01-test-games.json', 'lib/arkforge-games.json'):
        titles.update({g['slug']: g['title'] for g in json.loads((ROOT / f).read_text())})
    titles.update(dict(re.findall(r'"slug": "([^"]+)",\s*"title": "([^"]+)"', (ROOT / 'lib/games.ts').read_text())))

    work = Path(a.work)
    work.mkdir(parents=True, exist_ok=True)
    for slug in a.slugs:
        name = f'ss-{slug}'
        if not (ROOT / 'public/games' / slug).is_dir():
            print(f'{slug}: no public/games/{slug}, skipped'); continue
        if not a.dry_run and run('gh', 'repo', 'view', f'{ORG}/{name}', check=False, capture=True).returncode == 0:
            print(f'{slug}: {ORG}/{name} exists, skipped'); continue

        repo = work / name
        shutil.rmtree(repo, ignore_errors=True)
        print(f'{slug}: cloning and filtering history…', flush=True)
        run('git', 'clone', '-q', '--no-local', '--single-branch', '--branch', 'main', str(ROOT), str(repo))
        keep = ['--path', f'public/games/{slug}/', '--path-rename', f'public/games/{slug}/:']
        if slug in WITH_TESTS:
            keep += ['--path-glob', f'tests/{slug}*.test.ts']
        run('git', 'filter-repo', '--force', '--quiet', *keep, cwd=repo)

        notes = prepare(repo, slug, platform, titles.get(slug, slug))
        run('git', 'add', '-A', cwd=repo)
        run('git', 'commit', '-q', '-m', 'Prepare for GitHub Pages hosting\n\n'
            f'Moved out of Sinbad-Studios/prototypelist public/games/{slug}. The playtest shim and\n'
            f'brand assets load from {platform}.\n\n'
            'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>', cwd=repo)
        commits = run('git', 'rev-list', '--count', 'HEAD', cwd=repo, capture=True).stdout.strip()
        print(f'{slug}: {commits} commits; ' + '; '.join(notes))
        if a.dry_run:
            continue

        run('gh', 'repo', 'create', f'{ORG}/{name}', '--public',
            '--description', f'{titles.get(slug, slug)}: playtest build, served by GitHub Pages')
        run('git', 'remote', 'add', 'origin', f'https://github.com/{ORG}/{name}.git', cwd=repo)
        # HTTPS with gh's credentials (an SSH key may belong to another account); big builds
        # need a larger buffer or GitHub answers HTTP 400.
        run('git', 'config', 'http.postBuffer', '524288000', cwd=repo)
        run('git', 'push', '-q', '-u', 'origin', 'main', cwd=repo)
        run('gh', 'api', '-X', 'POST', f'repos/{ORG}/{name}/pages',
            '-f', 'source[branch]=main', '-f', 'source[path]=/', capture=True)
        url = f'{PAGES_HOST}/{name}/index.html'
        print(f'{slug}: waiting for {url}', flush=True)
        print(f'{slug}: ' + ('live' if wait_for(url) else 'NOT live after 10 minutes, check the repo\'s Pages settings'))


if __name__ == '__main__':
    main()
