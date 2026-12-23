import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const files = readdirSync('dist', { recursive: true })
  .filter((f) => f.endsWith('.html') || (f.endsWith('.txt') && !f.includes('SHA256')))
  .sort();
const sums = files.map(
  (f) =>
    `${createHash('sha256')
      .update(readFileSync('dist/' + f))
      .digest('hex')}  ${f.replaceAll('\\', '/')}`,
);
writeFileSync('dist/SHA256.txt', sums.join('\n') + '\n');
