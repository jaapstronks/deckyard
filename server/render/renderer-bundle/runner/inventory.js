import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import path from 'node:path';
import { sha256Hex } from '../manifest.js';

/** Content inventory including modes. Refuse symlinks and special files. */
export function inventory(root) {
  const entries = [];
  function walk(dir, prefix) {
    for (const name of readdirSync(dir).sort()) {
      const relative = prefix ? `${prefix}/${name}` : name;
      const absolute = path.join(dir, name);
      const s = lstatSync(absolute);
      if (s.isDirectory()) {
        entries.push({ path: relative, mode: s.mode & 0o777, directory: true });
        walk(absolute, relative);
      } else if (s.isFile() && s.nlink === 1)
        entries.push({
          path: relative,
          mode: s.mode & 0o777,
          sha256: sha256Hex(readFileSync(absolute)),
        });
      else throw new Error('runner inventory alias or special file');
    }
  }
  walk(root, '');
  return entries;
}
