import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// The original four-subject build can still be verified without local teaching assets.
if (existsSync('src/seven/subjects')) {
  for (const name of [
    'course-data',
    'check-seven',
    'check-workbench',
    'check-gestures',
    'check-voice',
    'check-diagram',
    'check-previews',
    'check-portable',
  ]) {
    console.log('验证', name);
    execFileSync(process.execPath, [`tools/${name}.mjs`], { stdio: 'inherit' });
  }
} else {
  console.log('当前构建没有本机教材，仅验证原有教具。');
}
