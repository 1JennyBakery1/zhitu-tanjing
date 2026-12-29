import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const files = readdirSync('dist', { recursive: true })
  .filter((f) => f === `知途课堂 v${version}.html` || f === '教师使用指南.txt' || /[\\/].*\.html$/.test(f))
  .sort();
const sums = files.map(
  (f) =>
    `${createHash('sha256')
      .update(readFileSync('dist/' + f))
      .digest('hex')}  ${f.replaceAll('\\', '/')}`,
);
writeFileSync('dist/SHA256.txt', sums.join('\n') + '\n');
