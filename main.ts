// The Salt Bells of Vellum Key (v2) — make.fun entry packager (Node 22, stdlib only).
// Copies the static zero-network browser mystery under game/ and its four real browser
// renders under screenshots/ into /output (or MAKEFUN_OUTPUT_DIR locally), then writes
// deterministic /output/dossier.json via the kit's unchanged vendor/makefun-game.ts.
//
// Play locally:
//   node serve.ts  -> open http://localhost:8080
// Package locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageEntryArtifacts(srcRoot: string, dstRoot: string): void {
  mkdirSync(dstRoot, { recursive: true });
  cpSync(join(srcRoot, 'game'), join(dstRoot, 'game'), { recursive: true });
  const shotsTarget = join(dstRoot, 'screenshots');
  mkdirSync(shotsTarget, { recursive: true });
  const shotsSource = join(srcRoot, 'screenshots');
  if (existsSync(shotsSource)) {
    cpSync(shotsSource, shotsTarget, { recursive: true });
  }
}

function collectRefusals(dir: string, caps: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');
  const isDir = (p: string): boolean => {
    try {
      return lstatSync(p).isDirectory();
    } catch {
      return false;
    }
  };
  const readDirSafe = (p: string, label: string) => {
    try {
      return readdirSync(p, { withFileTypes: true });
    } catch {
      issues.push(`dossier: ${label} cannot be read`);
      return [];
    }
  };

  const gameDir = join(dir, 'game');
  const maxEntries = caps.game_max_files ?? Infinity;
  const maxBytes = caps.game_max_bytes ?? Infinity;
  const maxPathBytes = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  if (!isDir(gameDir)) {
    issues.push('dossier: game/ is missing or not a directory');
  } else {
    let entryCount = 0;
    let totalBytes = 0;
    let indexBytes: number | null = null;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const current = rel === '' ? gameDir : join(gameDir, rel);
      for (const entry of readDirSafe(current, rel === '' ? 'game/' : `game/${rel}/`)) {
        const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
        const pathBytes = Buffer.byteLength(relPath);
        if (pathBytes > maxPathBytes) {
          issues.push(`dossier cap: game/${relPath} path is ${fmt(pathBytes)} bytes (max ${fmt(maxPathBytes)})`);
        }
        entryCount++;
        const st = lstatSync(join(gameDir, relPath));
        if (st.isDirectory()) {
          if (relPath === 'index.html') issues.push('dossier: game/index.html must be a file');
          stack.push(relPath);
        } else if (st.isFile()) {
          totalBytes += st.size;
          if (relPath === 'index.html') indexBytes = st.size;
        } else {
          issues.push(`dossier: game/${relPath} is not a regular file or directory`);
        }
      }
    }
    if (entryCount > maxEntries) {
      issues.push(`dossier cap: game/ has ${fmt(entryCount)} entries (max ${fmt(maxEntries)})`);
    }
    if (totalBytes > maxBytes) {
      issues.push(`dossier cap: game/ totals ${fmt(totalBytes)} bytes (max ${fmt(maxBytes)})`);
    }
    if (indexBytes === null) {
      issues.push('dossier: game/index.html is missing');
    } else if (indexBytes > INDEX_HTML_MAX_BYTES) {
      issues.push(`dossier cap: game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    issues.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const names = readDirSafe(shotsDir, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (names.length === 0) issues.push('dossier: screenshots/ contains no images');
    if (names.length > maxShots) issues.push(`dossier cap: screenshots/ has ${fmt(names.length)} files (max ${fmt(maxShots)})`);
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      const full = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        issues.push(`dossier: invalid screenshot filename screenshots/${name}`);
      }
      const bytes = lstatSync(full).size;
      if (bytes > maxShotBytes) {
        issues.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(full, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isPng = head.equals(pngSig);
      const isJpg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpg) {
        issues.push(`dossier: screenshots/${name} is neither PNG nor JPEG`);
      }
    }
  }
  return issues;
}

stageEntryArtifacts(repoRoot, outputDir);

try {
  const dossierBytes = buildDossier(outputDir, GATE_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const reasons = collectRefusals(outputDir, GATE_CAPS);
  const summary = reasons.length > 0
    ? `main.ts: buildDossier refused entry:\n  ${reasons.join('\n  ')}\n(${err.message})`
    : `main.ts: buildDossier failed: ${err.message}`;
  console.error(summary);
  process.exitCode = 1;
}
