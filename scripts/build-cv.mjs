// Prints the CV pages (/cv/ in English, /es/cv/ in Spanish) to PDF with headless Chrome.
//   node scripts/build-cv.mjs                                  -> public/Christian-Suarez-CV.pdf and -ES.pdf (committed)
//   node scripts/build-cv.mjs --out-en <a.pdf> --out-es <b.pdf> -> other paths (used for the private copies)
// It builds the site into a temporary folder first, so dist/ is never touched by a private build.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const known = new Set(['--out-en', '--out-es']);
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i += 2) {
  if (!known.has(args[i]) || !args[i + 1]) {
    console.error(`Unknown or incomplete argument: ${args[i]}. Use --out-en <file> --out-es <file>.`);
    process.exit(2);
  }
}

function arg(name, fallback) {
  const i = args.indexOf(name);
  return resolve(i > -1 ? args[i + 1] : fallback);
}

const targets = [
  { page: join('cv', 'index.html'), out: arg('--out-en', 'public/Christian-Suarez-CV.pdf') },
  { page: join('es', 'cv', 'index.html'), out: arg('--out-es', 'public/Christian-Suarez-CV-ES.pdf') },
];

// Guard: a CV with private contact data must never land in public/ (it would be published).
const publicDir = resolve('public') + sep;
if (process.env.CV_PRIVATE_CONTACT && targets.some((t) => t.out.startsWith(publicDir))) {
  console.error('Refusing: CV_PRIVATE_CONTACT is set and an output is inside public/. Give --out-en and --out-es.');
  process.exit(2);
}

const chrome = process.env.CHROME_BIN ?? 'google-chrome';
// Same filesystem as the project: Astro moves files with rename(). Ignored by git; removed at the end.
const tmp = mkdtempSync(join(process.cwd(), '.cv-build-'));

try {
  execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', tmp, '--silent'], { stdio: 'inherit' });
  for (const t of targets) {
    execFileSync(chrome, [
      '--headless=new', '--disable-gpu', '--no-pdf-header-footer',
      `--print-to-pdf=${t.out}`, pathToFileURL(join(tmp, t.page)).href,
    ], { stdio: 'ignore' });
    console.log(`CV written: ${t.out}`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
