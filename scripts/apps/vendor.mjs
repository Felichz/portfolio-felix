// Builds each product for a subpath of this site and copies it into public/apps/<id>/, with the
// portfolio bridge inlined at the top of each of its pages. The build is committed next to its tape, so
// the preview, the seed state it boots into and the app that reads that state always match.
//
// Usage: node scripts/apps/vendor.mjs [id]   (each app's repo must be checked out next to this one)
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');

export const APPS = {
  lifeui: {
    // Not the app: LifeUI's coach needs a language model of the visitor's own, so its preview is its
    // product film, played on the bridge's clock like KnowGraph's (scripts/tapes/make-video-tape.mjs).
    static: resolve(here, 'lifeui-video'),
  },
  katarch: {
    // github.com/Felichz/katarch: the video course (its videos stream from R2).
    repo: resolve(root, '../katarch'),
    build: (out) => ['npx', ['astro', 'build', '--base', '/apps/katarch/', '--outDir', out]],
    // Its links and posters point at the site root (/curso/..., the brand at /, old routes redirect
    // to /): here they live under /apps/katarch/. In an island's props the quotes are &quot;. The site's
    // root only sends to the course (a 302 in its _redirects, which this site doesn't apply), so here the
    // brand and the old routes go straight to the course.
    rewrite: [
      [/(["'`(=]|\\"|&quot;)\/curso\//g, '$1/apps/katarch/curso/'],
      [/href="\/"/g, 'href="/apps/katarch/curso/"'],
      [/location\.replace\('\/'\)/g, "location.replace('/apps/katarch/curso/')"],
      [/url=\/"/g, 'url=/apps/katarch/curso/"'],
      // Astro's redirect pages wait 2 seconds on an unstyled "Redirecting from" link: they leave at once,
      // on the app's background.
      [/content="2;url=/g, 'content="0;url='],
      [
        /<body>\s*<a href="([^"]+)">Redirecting from [\s\S]*?<\/a><\/body>/g,
        `<style>html{background:#0b0e13}@media (prefers-color-scheme: light){html{background:#f6f5f1}}</style><body><script>location.replace('$1')</script><noscript><a href="$1">KatArch</a></noscript></body>`,
      ],
    ],
  },
  knowgraph: {
    // Not the app: KnowGraph needs the visitor's own LLM and ships as a desktop download, so its
    // preview is its product video. A page in this repo plays it on the bridge's clock, under a tape
    // that carries the same video as a clip (scripts/tapes/make-video-tape.mjs).
    static: resolve(here, 'knowgraph-video'),
  },
  playsync: {
    // A worktree of github.com/Felichz/PlaySync on the portfolio-embed branch: no service worker in
    // this build, and the video starts muted in a frame. There's no server here: playsync-room.js
    // stands in for one room, played from the tape (public/tapes/playsync.json, app.socket).
    repo: resolve(root, '../rave2-embed'),
    env: { PLAYSYNC_EMBED: '1' },
    build: (out) => ['npx', ['vite', 'build', '--base', '/apps/playsync/', '--outDir', out, '--emptyOutDir']],
    inject: ['playsync-room.js'],
  },
  bondiuy: {
    // github.com/Felichz/bondi-uy: the Flutter web build in demo mode, which needs no server (five
    // trips recorded from the OTP planner ship in assets/demo). The checkout is the sibling repo.
    repo: resolve(root, '../bondi-uy'),
    build: (out) => [
      'flutter',
      ['build', 'web', '--release', '--pwa-strategy=none', '--base-href', '/apps/bondiuy/', '--dart-define=BONDI_MODO=demo', '--output', out],
    ],
    // The engine loads CanvasKit from gstatic.com, so the local copies (24 MB) are never fetched. The
    // product film (film/, 19 MB) is for the README; here it plays from src/assets/motion.
    drop: ['canvaskit', 'film'],
  },
  lolimpact: {
    // github.com/Felichz/LoL-Impact: the Svelte frontend. Its API answers come with the tape
    // (public/tapes/lolimpact.net.json), recorded against a local backend.
    repo: resolve(root, '../LoLImpact/frontend'),
    build: (out) => ['npx', ['vite', 'build', '--base', '/apps/lolimpact/', '--outDir', out, '--emptyOutDir']],
  },
};

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));

const only = process.argv.slice(2).find((a) => !a.startsWith('--'));

// With --bridge, the built apps stay as they are and only get the current bridge and stand-ins (and
// the bridge's hash), in place of the ones they have: for a change to those, without rebuilding every
// app from its repo.
if (process.argv.includes('--bridge')) {
  const sha = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
  for (const [id, app] of Object.entries(APPS)) {
    if (only && only !== id) continue;
    // The portfolio's scripts in the page, in order: the bridge, then the stand-ins.
    const scripts = ['bridge.js', ...(app.inject ?? [])].map((f) => readFileSync(resolve(here, f), 'utf8'));
    const tag = `<script data-app="${id}">`;
    for (const file of walk(resolve(root, 'public/apps', id))) {
      if (extname(file) !== '.html') continue;
      let text = readFileSync(file, 'utf8');
      let start = text.indexOf(tag);
      if (start < 0) continue;
      let oldHash, hash;
      for (const script of scripts) {
        if (start < 0) break;
        const end = text.indexOf('</script>', start);
        const old = text.slice(start + tag.length, end);
        // Each keeps the line endings the build has (a checkout's own would show as a change).
        const next = script.replace(/\r?\n/g, old.includes('\r\n') ? '\r\n' : '\n');
        if (oldHash === undefined) [oldHash, hash] = [sha(old), sha(next)];
        text = text.slice(0, start) + tag + next + text.slice(end);
        start = text.indexOf(tag, start + tag.length + next.length);
      }
      writeFileSync(file, text.replace(oldHash, hash));
    }
    console.log(`bridge updated in public/apps/${id}/`);
  }
  process.exit(0);
}

for (const [id, app] of Object.entries(APPS)) {
  if (only && only !== id) continue;
  const out = resolve(root, 'public/apps', id);
  if (app.static) {
    // A page kept in this repo: copied as it is.
    console.log(`copying ${id} from ${app.static}`);
    rmSync(out, { recursive: true, force: true });
    cpSync(app.static, out, { recursive: true });
  } else {
    const [cmd, args] = app.build(out);
    console.log(`building ${id} from ${app.repo}`);
    execFileSync(cmd, args, { cwd: app.repo, stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, ...app.env } });
    for (const dir of app.drop ?? []) rmSync(resolve(out, dir), { recursive: true, force: true });
  }

  const bridge = readFileSync(resolve(here, 'bridge.js'), 'utf8');
  // App-specific stand-ins (a room server, for PlaySync) go right after it, before the app's code.
  const extra = (app.inject ?? []).map((f) => `\n    <script data-app="${id}">${readFileSync(resolve(here, f), 'utf8')}</script>`).join('');
  for (const file of walk(out)) {
    const ext = extname(file);
    if (ext !== '.html' && ext !== '.js') continue;
    let text = readFileSync(file, 'utf8');
    const before = text;
    for (const [from, to] of app.rewrite ?? []) text = text.replace(from, to);
    if (ext === '.html') {
      text = text.replace(/<head>/, `<head>\n    <script data-app="${id}">${bridge}</script>${extra}`);
      // An app with a Content-Security-Policy allows the bridge by its hash, like its own inline scripts.
      const hash = `'sha256-${createHash('sha256').update(bridge).digest('base64')}'`;
      text = text.replace(/(http-equiv="Content-Security-Policy"\s+content="[^"]*script-src [^;"]*)/, `$1 ${hash}`);
    }
    if (text !== before) writeFileSync(file, text);
  }

  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: app.repo ?? root, encoding: 'utf8' }).trim();
  writeFileSync(resolve(out, 'vendored.json'), JSON.stringify({ id, commit, built: new Date().toISOString() }, null, 2) + '\n');
  console.log(`vendored ${id} @ ${commit.slice(0, 7)} -> public/apps/${id}/`);
}
