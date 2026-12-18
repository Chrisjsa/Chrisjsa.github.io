// Prints the CV page to a PDF with headless Chrome.
//   node scripts/build-cv.mjs                 -> public/Christian-Suarez-CV.pdf (public copy, committed)
//   node scripts/build-cv.mjs --out <file.pdf> -> any other path (used for the private copy)
// It builds the site into a temporary folder first, so dist/ and the repository are never touched by a private build.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const outIdx = process.argv.indexOf('--out');
const out = resolve(outIdx > -1 ? process.argv[outIdx + 1] : 'public/Christian-Suarez-CV.pdf');
const chrome = process.env.CHROME_BIN ?? 'google-chrome';
// Same filesystem as the project: Astro moves files with rename(). Ignored by git; removed at the end.
const tmp = mkdtempSync(join(process.cwd(), '.cv-build-'));

try {
  execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', tmp, '--silent'], { stdio: 'inherit' });
  execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--no-pdf-header-footer',
    `--print-to-pdf=${out}`, pathToFileURL(join(tmp, 'cv', 'index.html')).href,
  ], { stdio: 'ignore' });
  console.log(`CV written: ${out}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
