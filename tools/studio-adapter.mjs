// Resolve optional studio functions from a verified local AI-jiaoju v4 source tree.
// No separate WebGL renderer, page events, animation loop or network calls are installed.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

let studio, orbit;
function section(start, stop) {
  studio ??= readFileSync('src/seven/source/work/studio/src/engine.js', 'utf8').replaceAll('\r\n', '\n');
  const at = studio.indexOf(start),
    end = studio.indexOf(stop, at + start.length);
  assert(at >= 0 && end > at, `教材场景接口不兼容 ${start} → ${stop}`);
  return studio.slice(at, end).trim() + '\n';
}

export function supportsOrbit(code, model) {
  orbit ??= runInNewContext(
    section('const spatial =', 'let current=').replace('export const canOrbit', 'const canOrbit') +
      ';canOrbit',
    Object.create(null),
    { timeout: 1000 },
  );
  return !!orbit(code, model);
}

function substitute(text, find, value) {
  assert(text.includes(find), `无法适配教材场景接口 ${find}`);
  return text.replaceAll(find, value);
}

export function adaptStudio(template) {
  // Reuse the active canvas and size against the actual card or stage, including hidden previews.
  const geometry = [
    section('function disposeGraph(', 'export function clear3('),
    section('const lever=', 'if(lead)box.'),
    section('const hem=', 'area.prepend('),
    section('const center=new T.Vector3()', 'function refresh('),
    section('function positionLabels(', 'function frame(now)'),
  ].join('\n');
  const fitting = section('function findFit(', 'let focusPrevious=');
  const pointing =
    section('let swipe=', 'function rotate(on)') + section('function keys(e)', 'const dispose=');
  const patch = (block, changes) => changes.reduce((text, [from, to]) => substitute(text, from, to), block);
  const blocks = {
    geometry: patch(geometry, [
      ['spatial.chem.has(mod.id)', 'rotatable'],
      ['&&!forceCard', ''],
      ['scene.add(root,', 'scene.add('],
      ['forceCard', 'card'],
      ['if(live)queueMicrotask', 'if(!card&&live)queueMicrotask'],
      ['const w=area.clientWidth,h=area.clientHeight', 'const w=extent.clientWidth,h=extent.clientHeight'],
    ]),
    fitting: patch(fitting, [
      ['distance=Math.max(size*2.6,1)', 'distance=Math.max(size*2.6,12);def.view=api.view||[.35,.24,1]'],
      ['lowest=Math.abs(bx.min.y)', ''],
    ]),
    // Keyboard navigation of a lesson and playback belong to the main application.
    pointing: patch(pointing, [
      ['||paused', ''],
      ["(e.key==='Enter'||e.key===' ')", "e.key==='Enter'"],
      ['if(!rotatable)return', 'if(!rotatable||Number.isInteger(state.step))return'],
    ]),
  };
  for (const [key, source] of Object.entries(blocks))
    template = substitute(template, `// @studio ${key}`, source);
  return template;
}
