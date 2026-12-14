#!/usr/bin/env node
// Copies the third-party files we serve from node_modules into public/.
// Run via `npm run copy-all`.

import { cpSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const chessboard = join(root, 'node_modules', 'cm-chessboard');

function copyTree(from, to, extensions) {
  cpSync(join(chessboard, from), join(root, to), {
    recursive: true,
    filter: (src) => statSync(src).isDirectory() || extensions.some((ext) => src.endsWith(ext)),
  });
}

const targets = {
  assets: () => copyTree('assets', 'public/3rdparty-assets/cm-chessboard', ['.css', '.css.map', '.svg']),
  js: () => copyTree('src', 'public/scripts/3rdparty', ['.js']),
};

const requested = process.argv.slice(2);
for (const name of requested.length ? requested : Object.keys(targets)) {
  if (!targets[name]) {
    console.error(`Unknown target "${name}". Expected one of: ${Object.keys(targets).join(', ')}`);
    process.exit(1);
  }
  targets[name]();
}
