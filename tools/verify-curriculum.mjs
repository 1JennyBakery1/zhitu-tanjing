import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const editable = existsSync('src/seven/subjects');
const tests = ['check-seven', 'check-gestures', 'check-voice', 'check-diagram', 'check-portable'];
if (editable) tests.push('course-data', 'check-workbench', 'check-previews');
for (const name of tests) {
  console.log('验证', name);
  execFileSync(process.execPath, [`tools/${name}.mjs`], { stdio: 'inherit' });
}
