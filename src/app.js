import { structures } from './direct.js';
import { sampleCourse, sampleIds } from './samples.js';
import { arrange } from './arrange.js';
import { backupType, decodeCourses, exampleFrame, maxBytes } from './course.js';
import { shelf } from './gallery.js';
import { lessons } from './lessons.js';
import { scenes, stats, latitude } from './catalog.js';
import { viewport } from './view.js';
import { icon } from './icons.js';
const title = '知途探境 · 3D 互动',
  media = JSON.parse(document.getElementById('media').textContent),
  initial = JSON.parse(document.getElementById('lesson').textContent);
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  narrow = () => matchMedia('(max-width:1050px)').matches;
const key = 'zhitu3d.v1.';
const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(key + k)) ?? d;
  } catch {
    return d;
  }
};
const store = (k, v) => {
  try {
    localStorage.setItem(key + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
const btn = (act, ic, desc, text = '', cls = '') =>
  `<button type="button" class="${cls}" aria-label="${desc}" title="${desc}" data-act="${act}">${icon(ic)}${text ? `<span>${text}</span>` : ''}</button>`;
const act = (n) => $(`[data-act="${n}"]`);
const encode = (str) =>
  String(str).replace(
    /[&<>"']/g,
    (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s],
  );
const defFor = (id) => scenes.find((d) => d.id === id) || scenes[0];
const systemTheme = matchMedia('(prefers-color-scheme:dark)');
const previous = read('night', null);
let themePref = initial
  ? initial.dark
    ? 'dark'
    : 'light'
  : read('theme', previous == null ? 'system' : previous ? 'dark' : 'light');
let gallery,
  current = defFor(initial?.id),
  s,
  view,
  subject = '全部',
  savedOnly = false,
  saves = initial ? [] : read('saves', []),
  drafts = {},
  mode = false,
  focus = !!initial,
  tab = '';
if (!Array.isArray(saves)) saves = [];
const past = [],
  future = [];
let editKey = null;
const app = $('#root');
app.innerHTML = `<div class="aurora" aria-hidden="true"><div></div><div></div><div></div></div>
<header><div class="name">${btn('shelf', 'back', '返回教具库', '', 'editor')}<div class="brand"><img src="${media.apple}" alt=""></div><h1>知途探境 <span>· 3D 互动</span></h1><small>v${VERSION}</small></div>
<section class="actions"><div class="appearance glass" role="group" aria-label="主题模式">${[
  ['sun', 'light', '浅色模式'],
  ['moon', 'dark', '暗黑模式'],
  ['system', 'system', '跟随系统'],
]
  .map(
    ([ic, style, name]) =>
      `<button data-theme-choice="${style}" title="${name}" aria-label="${name}">${icon(ic)}</button>`,
  )
  .join(
    '',
  )}</div>${btn('help', 'help', '使用说明')}${btn('theme', 'moon', '切换暗黑模式')}<div class="history-buttons editor glass">${btn('undo', 'undo', '撤销 (Ctrl+Z)')}${btn('redo', 'redo', '重做 (Ctrl+Shift+Z)')}</div>${btn('save', 'save', '保存到我的课件', '保存', 'editor')}${btn('png', 'picture', '导出高清透明 PNG 图片', 'PNG', 'editor')}${btn('export', 'export', '导出离线 HTML', '导出 HTML', 'editor')}${btn('present', 'present', '课堂演示', '课堂演示', 'primary')}${btn('fullscreen', 'max', '全屏切换', '', 'projector')}</section></header>
<main><aside class="library glass" aria-label="教具库">
<div class="section-head"><h2>${icon('book')}教具库</h2>${btn('library', 'menu', '收起教具库')}</div>
<div class="seg"><button data-tab="all" aria-pressed="true">示例模板</button><button data-tab="mine" aria-pressed="false">我的课件</button></div>
<label class="search">${icon('search')}<input type="search" autocomplete="off" placeholder="搜索教具或知识点" aria-label="搜索教具或知识点"></label>
<div class="filter">${['全部', '数学', '物理', '生物', '地理'].map((d) => `<button data-sub="${d}" aria-pressed="${d === '全部'}">${d}</button>`).join('')}</div>
<div id="list"></div><footer class="inventory"></footer></aside>
<section class="work"><div class="headline"><div class="mobtools">${btn('openlib', 'menu', '展开教具库', '', 'glass')}${btn('opentune', 'tune', '展开参数面板', '', 'glass')}</div><div class="heading"><div class="kicker"></div><h2></h2><button class="question" data-act="answer"></button><div class="stepbar" hidden><button data-act="prevStep" aria-label="上一步">${icon('arrow')}</button><button data-act="steps" class="step-count" aria-label="查看步骤目录"><strong></strong></button><button data-act="nextStep" aria-label="下一步">${icon('arrow')}</button><button data-act="endStep" aria-label="结束分步演示">${icon('close')}</button></div></div></div>
<div class="stage"><div class="labels"></div></div>
<div class="lower"><div class="readings glass" aria-live="off"></div><div class="controls glass">${btn('play', 'play', '播放演示', '', 'play')}<div class="speed"><select aria-label="演示速度">${[0.25, 0.5, 1, 1.5, 2, 3].map((x) => `<option value="${x}">${x}×</option>`).join('')}</select></div>${btn('restart', 'reset', '从头演示')}<i></i>${btn('out', 'minus', '缩小')}${btn('in', 'plus', '放大')}${btn('home', 'home', '复位视角')}${btn('views', 'eye', '切换视角')}${btn('spin', 'spin', '自动旋转视角')}<i></i>${btn('fullscreen2', 'max', '全屏切换')}</div>
<div class="tip">${icon('hand')}拖动旋转　·　双击聚焦　·　滚轮缩放　·　空格播放</div></div>
</section>
<aside class="inspector glass" aria-label="参数面板"><div class="section-head"><h2>${icon('tune')}参数调节</h2>${btn('params', 'reset', '恢复默认设置', '重置', 'subtle')}${btn('closetune', 'panel', '收起参数面板')}</div>
<button class="arrange-entry editor" data-act="arrange">${icon('layers')}编排步骤<span></span>${icon('arrow')}</button>
<div class="scroll"><div class="presets"></div><div class="sliders"></div><div class="divider"></div><h3>${icon('layers')}显示选项</h3><div class="layers"></div><button class="freeze" data-act="freeze"></button>
<div class="teacher"><button hidden data-act="mySteps">${icon('play')}我的步骤${icon('arrow')}</button><button data-act="guide">${icon('spark')}分步示例${icon('arrow')}</button><button data-act="notes">${icon('book')}模型说明${icon('arrow')}</button></div></div>
</aside></main>
<dialog id="dialog" class="glass"><div class="section-head"><h2></h2>${btn('close', 'close', '关闭')}</div><div id="content"></div></dialog><div class="toast" role="status"></div>`;
const compact = matchMedia('(max-width:648px)');
function placeHistory() {
  const anchor = act(compact.matches ? 'params' : 'save');
  anchor.before($('.history-buttons'));
}
placeHistory();
compact.addEventListener('change', placeHistory);
function syncLayout() {
  app.classList.toggle('focus', focus);
  app.classList.toggle('portable', !!initial);
  app.classList.toggle('showleft', tab === 'left');
  app.classList.toggle('showright', tab === 'right');
  const display = initial ? (tab === 'right' ? '收起参数' : '调整参数') : focus ? '退出演示' : '课堂演示';
  act('present').innerHTML = icon(initial ? 'tune' : focus ? 'back' : 'present') + `<span>${display}</span>`;
  act('present').title = display;
  act('present').setAttribute('aria-label', display);
}
function theme() {
  mode = themePref === 'system' ? systemTheme.matches : themePref === 'dark';
  all('[data-theme-choice]').forEach((el) =>
    el.setAttribute('aria-pressed', el.dataset.themeChoice === themePref),
  );
  document.documentElement.dataset.theme = mode ? 'dark' : 'light';
  const b = act('theme');
  b.innerHTML = icon(mode ? 'sun' : 'moon');
  b.title = mode ? '切换浅色模式' : '切换暗黑模式';
  b.setAttribute('aria-label', b.title);
  b.setAttribute('aria-pressed', mode);
  if (s) {
    s.dark = mode;
    view?.refresh();
  }
}
function setTheme(value) {
  themePref = value;
  theme();
  if (!initial) {
    store('theme', value);
    store('night', mode);
  }
}
systemTheme.addEventListener('change', () => {
  if (themePref === 'system') theme();
});
theme();
syncLayout();
let timeout;
function toast(text) {
  $('.toast').textContent = text;
  $('.toast').classList.add('visible');
  clearTimeout(timeout);
  timeout = setTimeout(() => $('.toast').classList.remove('visible'), 2150);
}
function renderLibrary() {
  if (initial || !s) return;
  const query = $('.search input').value.trim().toLowerCase().split(/\s+/);
  const records = (savedOnly ? saves.map((v, i) => ({ ...v, pos: i })) : scenes).filter((v) => {
    const d = defFor(v.id);
    return (
      (subject === '全部' || subject === d.subject) &&
      query.every((term) =>
        [d.title, d.subject, d.hint, d.level, v.name, d.cover, ...d.controls.map((c) => c[0]), ...d.layers]
          .join(' ')
          .toLowerCase()
          .includes(term),
      )
    );
  });
  $('#list').innerHTML =
    records
      .map((v) => {
        const d = defFor(v.id),
          active = savedOnly ? s.saved === v.uid : d.id === current.id;
        return `<div class="item${active ? ' chosen' : ''}"><button type="button" class="entry" ${savedOnly ? `data-saved="${v.pos}"` : `data-id="${d.id}"`} aria-pressed="${active}"><span class="thumb ${d.id}">${media.thumbs[d.id] ? `<img alt="" src="${media.thumbs[d.id]}">` : icon('home')}</span><span class="meta"><b>${encode(v.name || d.title)}</b><small>${d.subject} <em>·</em> ${savedOnly ? d.title : d.level}</small></span>${active && !savedOnly ? icon('ok') : ''}</button>${savedOnly ? `<button data-del="${v.pos}" aria-label="移除 ${encode(v.name)}">${icon('trash')}</button>` : ''}</div>`;
      })
      .join('') ||
    `<p class="empty">${savedOnly && !saves.length ? '调好参数后，点顶部的「保存」即可保存这节课。' : '没有找到匹配的教具'}</p>`;
  $('.inventory').innerHTML =
    `<span>${records.length} 个${savedOnly ? '教具' : '模板'}</span><span>${savedOnly ? '本机保存' : '离线可用'}</span>`;
  all('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.tab === 'mine') === savedOnly));
  all('[data-sub]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.sub === subject));
}
function format(i, v) {
  if (current.id === 'earth' && i === 2) return latitude(v);
  return Number(v.toFixed(3)) + current.controls[i][5];
}
function inputUI() {
  current.controls.forEach((cfg, i) => {
    const v = s.values[i],
      el = $('#r' + i);
    el.value = v;
    el.style.setProperty('--val', (100 * (v - cfg[1])) / (cfg[2] - cfg[1]) + '%');
    const direct = $('#v' + i);
    if (document.activeElement !== direct) direct.value = Number(v.toFixed(3));
    if (current.id === 'earth' && i === 2) {
      $('#latitude').textContent = v === 0 ? '赤道' : v < 0 ? '南纬' : '北纬';
      if (document.activeElement !== direct) direct.value = Math.abs(v);
    }
    el.setAttribute('aria-valuetext', format(i, v));
  });
  all('[data-preset]').forEach((b) =>
    b.setAttribute('aria-pressed', Number(b.dataset.preset) === s.values[0]),
  );
}
function checkpoint(index, custom = s.custom) {
  const points = custom ? s.plan : lessons[current.id];
  if (!points[index]) return;
  remember();
  const frame = custom ? points[index].frame : exampleFrame(current.id, index, s.rate);
  load(current.id, { ...frame, plan: s.plan, uid: s.saved, step: index, custom });
}
function stepUI() {
  const step = s.step,
    active = Number.isInteger(step),
    guide = s.custom ? s.plan : lessons[current.id];
  $('.stepbar').hidden = !active;
  $('.kicker').hidden = active;
  act('mySteps').hidden = !s.plan.length;
  act('arrange').querySelector('span').textContent = s.plan.length ? `${s.plan.length} 步` : '记录当前画面';
  const question = active ? (s.custom ? guide[step].prompt : guide[step][0]) : current.question;
  $('.question span').textContent = question;
  $('.question').title = question;
  $('.question').classList.toggle('with-hint', s.custom && !!guide[step].hint);
  if (active) {
    $('.stepbar strong').textContent = `${step + 1} / ${guide.length}`;
    act('prevStep').disabled = step === 0;
    act('nextStep').disabled = step === guide.length - 1;
  }
}
function panel() {
  const d = current;
  $('.heading h2').textContent = d.title;
  $('.kicker').textContent = d.subject + '  ·  ' + d.level;
  $('.question').innerHTML = `<span>${d.question}</span>${icon('arrow')}`;
  $('.presets').innerHTML = d.sets
    .map(([label, v]) => `<button data-preset="${v}">${label}</button>`)
    .join('');
  $('.sliders').innerHTML = d.controls
    .map(
      ([name, min, max, step, , unit], i) =>
        `<div class="slider"><span><label for="r${i}"><b>${name}</b></label><label class="number-box" title="范围 ${min} 到 ${max}${d.id === 'earth' && i === 2 ? '，南纬输入负数' : ''}">${d.id === 'earth' && i === 2 ? '<small id="latitude"></small>' : ''}<input type="number" id="v${i}" min="${min}" max="${max}" step="${step}" data-number="${i}" aria-label="${name}数值"><small>${unit}</small></label></span><input type="range" min="${min}" max="${max}" step="${step}" id="r${i}" data-range="${i}" aria-label="${name}"></div>`,
    )
    .join('');
  $('.layers').innerHTML = d.layers
    .map(
      (name, i) =>
        `<label>${name}<input type="checkbox" role="switch" data-layer="${i}" ${s.layers[i] ? 'checked' : ''}></label>`,
    )
    .join('');
  $('.speed select').value = s.rate;
  stepUI();
  freezeUI();
  $('.stage').dataset.model = d.id;
  $('.stage canvas')?.setAttribute('aria-label', d.title + '，拖动旋转、滚轮缩放');
  $('.scroll').scrollTop = 0;
  inputUI();
  playUI();
  spinUI();
  historyUI();
  readings(true);
}
function playUI() {
  const b = act('play');
  b.innerHTML = icon(s.playing ? 'pause' : 'play');
  b.title = s.playing ? '暂停' : '播放 · ' + current.demo;
  b.setAttribute('aria-label', b.title);
  b.setAttribute('aria-pressed', s.playing);
}
let lastStats = 0;
function freezeUI() {
  let b = act('freeze');
  b.innerHTML = icon(s.frozen ? 'close' : 'layers') + (s.frozen ? '清除对照' : '保留读数对照');
  b.setAttribute('aria-pressed', !!s.frozen);
  $('.readings').classList.toggle('comparing', !!s.frozen);
}
function readings(force = false) {
  const now = performance.now();
  if (!force && now - lastStats < 75) return;
  lastStats = now;
  if (s.playing && current.id === 'cube') inputUI();
  const values = stats(current.id, s.values, s.time);
  if (force)
    $('.readings').innerHTML = values
      .map(
        ([name, val], i) =>
          `<div><small>${name}</small><strong>${val}</strong>${s.frozen ? `<span class="prior">原 ${encode(s.frozen[i][1])}</span>` : ``}</div>`,
      )
      .join('');
  else
    values.forEach((it, i) => {
      let el = $('.readings').children[i]?.querySelector('strong');
      if (el && el.textContent !== it[1]) el.textContent = it[1];
    });
}
function spinUI() {
  act('spin').setAttribute('aria-pressed', !!s.spin);
  act('spin').title = s.spin ? '停止自动旋转' : '自动旋转视角';
}
function historyUI() {
  act('undo').disabled = !past.length;
  act('redo').disabled = !future.length;
}
function remember(id = null) {
  if (!s || (id !== null && id === editKey)) return;
  past.push({ ...snapshot(), uid: s.saved });
  if (past.length > 60) past.shift();
  future.length = 0;
  editKey = id;
  historyUI();
}
function travel(from, to) {
  if (!from.length) return;
  to.push({ ...snapshot(), uid: s.saved });
  editKey = null;
  const drawer = tab,
    scroll = $('.scroll').scrollTop;
  load(current.id, from.pop());
  tab = drawer;
  syncLayout();
  $('.scroll').scrollTop = scroll;
}
function snapshot() {
  return {
    version: VERSION,
    plan: s.plan,
    custom: s.custom,
    step: s.step,
    frozen: s.frozen,
    id: current.id,
    values: [...s.values],
    layers: [...s.layers],
    time: s.time,
    rate: s.rate,
    playing: s.playing,
    spin: !!s.spin,
    dark: mode,
    ...view?.pose(),
  };
}
function load(id, restore) {
  current = defFor(id);
  editKey = null;
  s = {
    values: current.controls.map((c) => c[4]),
    layers: [true, true, true],
    time: 0,
    rate: 1,
    playing: false,
    plan: [],
    custom: false,
    ...restore,
    dark: mode,
  };
  s.values = [...s.values];
  s.layers = [...s.layers];
  s.saved = restore?.uid;
  tab = '';
  syncLayout();
  panel();
  renderLibrary();
  $('#list .chosen')?.scrollIntoView({ block: 'nearest' });
  view?.load(current, s);
  document.title = (initial ? current.title + ' · ' : '') + title;
}
function keep() {
  if (!s || initial || app.classList.contains('browsing')) return;
  const state = { ...snapshot(), uid: s.saved };
  drafts[current.id] = state;
  gallery.remember(state);
}
function startView() {
  if (view || $('.fallback')) return;
  try {
    view = viewport(
      $('.stage'),
      media,
      () => readings(),
      () => remember(),
      {
        edit(index, value, key) {
          const [, lo, hi] = current.controls[index];
          change(index, Math.min(hi, Math.max(lo, value)), key);
        },
        describe(name) {
          modal(
            name,
            `<h3>${current.title}</h3><p>${structures[name]}</p><button class="primary" data-act="close">继续观察</button>`,
          );
        },
        force(index) {
          modal(
            current.controls[index][0],
            `<p>每个钩码对应 1 N。选择拉力，观察两侧力矩的变化。</p><div class="forces">${[1, 2, 3, 4, 5, 6].map((v) => `<button aria-pressed="${s.values[index] === v}" data-force="${v}">${v} N</button>`).join('')}</div>`,
          );
          all('[data-force]').forEach(
            (button) =>
              (button.onclick = () => {
                change(index, Number(button.dataset.force));
                dialog.close();
              }),
          );
        },
      },
    );
  } catch (e) {
    $('.stage').innerHTML =
      '<div class="fallback glass">当前浏览器无法开启 WebGL 2。<br>请在 Chrome 或 Edge 中开启图形加速后重试。</div>';
    act('png').disabled = true;
    act('spin').disabled = true;
  }
}
function select(id, rec, route = true) {
  const fromShelf = app.classList.contains('browsing') || !s;
  keep();
  gallery.hide();
  startView();
  past.length = 0;
  future.length = 0;
  if (fromShelf) {
    savedOnly = !!rec?.uid && saves.some((v) => v.uid === rec.uid);
    subject = '全部';
    $('.search input').value = '';
  }
  load(id, rec || drafts[id]);
  if (route && location.hash !== '#' + id) history.pushState({ id }, '', '#' + id);
  keep();
}
function libraryHome(route = true) {
  keep();
  focus = false;
  tab = '';
  syncLayout();
  gallery.show();
  if (route && location.hash) history.pushState(null, '', location.href.split('#')[0]);
}
function route() {
  const id = location.hash.slice(1);
  if (id.startsWith('sample-') && sampleIds.includes(id.slice(7))) {
    const sample = id.slice(7);
    select(sample, sampleCourse(sample), false);
    // Subsequent refreshes resume edits instead of reloading the stock lesson.
    history.replaceState({ id: sample }, '', '#' + sample);
  } else if (scenes.some((d) => d.id === id)) select(id, drafts[id] || gallery.last(id), false);
  else libraryHome(false);
}
function change(i, value, key = null) {
  if (s.values[i] === value && !(current.id === 'cube' && i === 0 && s.playing)) return;
  remember(key);
  s.values[i] = value;
  if (current.id === 'cube' && i === 0) {
    s.playing = false;
    s.time = 0;
    playUI();
  }
  if (['swing', 'throw', 'spring', 'lungs', 'moon', 'lever'].includes(current.id)) s.time = 0;
  inputUI();
  readings(true);
  view?.refresh();
}
function play() {
  if (current.id === 'cube' && !s.playing) {
    const phase = (Math.acos(1 - s.values[0] / 45) * 10) / (2 * Math.PI);
    s.time = s.time % 10 > 5 ? 10 - phase : phase;
  }
  s.playing = !s.playing;
  playUI();
  if (current.id === 'cube') {
    inputUI();
    readings(true);
  }
  view?.paint();
}
const dialog = $('#dialog');
function modal(head, body) {
  $('#dialog h2').textContent = head;
  $('#content').innerHTML = body;
  if (!dialog.open) dialog.showModal();
}
function saveDialog() {
  modal(
    '保存到我的课件',
    `<form id="savename"><label>课件名称<input autofocus required maxlength="42" value="${current.title} · ${saves.length + 1}" autocomplete="off"></label><p>在本机浏览器中另存当前画面${s.plan.length ? `和 ${s.plan.length} 个自编步骤` : ''}。换电脑上课请导出 HTML。</p><button class="primary">保存课件</button></form>`,
  );
  $('#savename').onsubmit = (e) => {
    e.preventDefault();
    const name = $('#savename input').value.trim();
    if (!name) return;
    let v = { ...snapshot(), name, uid: nextUid() };
    if (!store('saves', [v, ...saves])) {
      toast('当前浏览器无法保存，请导出 HTML');
      dialog.close();
      return;
    }
    saves.unshift(v);
    s.saved = v.uid;
    savedOnly = true;
    subject = '全部';
    $('.search input').value = '';
    dialog.close();
    renderLibrary();
    toast('已保存到「我的课件」');
  };
}
function saveFile(blob, name) {
  const a = document.createElement('a');
  a.download = name;
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function image() {
  if (!view) return;
  const name = current.title;
  act('png').disabled = true;
  try {
    const data = await view.png();
    saveFile(data, `知途探境-${name}.png`);
    toast('已生成高清透明 PNG 图片');
  } catch {
    toast('图片生成失败，请重试或检查图形加速设置');
  } finally {
    act('png').disabled = false;
  }
}
function download(whole = false) {
  const snapshotData = whole
      ? { ...snapshot(), ...s.plan[0].frame, step: 0, custom: true }
      : { ...snapshot(), plan: [], custom: false, step: s.custom ? undefined : s.step },
    assets = {
      apple: media.apple,
      thumbs: {},
      earth: current.id === 'earth' || current.globe ? media.earth : null,
    };
  const head = document.head.cloneNode(true);
  head.querySelector('title').textContent = current.title + ' · ' + title;
  const json = (name, data) =>
    `<script type="application/json" id="${name}">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;
  const doc =
    '<!doctype html><html lang="zh-CN">' +
    head.outerHTML +
    '<body><div id="root"></div>' +
    json('media', assets) +
    json('lesson', snapshotData) +
    $('#credits').outerHTML +
    $('#bundle').outerHTML +
    '</body></html>';
  saveFile(
    new Blob([doc], { type: 'text/html;charset=UTF-8' }),
    `知途探境-${current.title}${whole ? '-整课' : ''}-v${VERSION}.html`,
  );
  toast('已生成可离线打开的互动课件');
}
function openDrawer(side) {
  if (narrow() || focus) {
    tab = tab === side ? '' : side;
    syncLayout();
  } else app.classList.toggle(side === 'left' ? 'noLeft' : 'noRight');
}
function present() {
  if (initial) return openDrawer('right');
  focus = !focus;
  tab = '';
  syncLayout();
}
async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast('可使用浏览器全屏快捷键 F11');
  }
}
function nextUid() {
  return saves.reduce((uid, v) => (Number.isSafeInteger(v.uid) ? Math.max(uid, v.uid + 1) : uid), Date.now());
}
async function importFile(file) {
  if (!file) return;
  try {
    if (file.size > maxBytes) throw Error('文件超过 12 MB，请选择本应用的课件备份或单课 HTML。');
    const { additions, skipped } = decodeCourses(await file.text(), file.name, saves);
    if (!additions.length) {
      modal('没有新课件', `<p>已跳过 ${skipped} 份重复课件。本机内容保持不变。</p>`);
      return;
    }
    modal(
      '导入课件',
      `<p>将新增 ${additions.length} 份课件，跳过 ${skipped} 份重复内容。已保存的同名课件会保留。</p>
   <ul class="import-list">${additions
     .slice(0, 20)
     .map(
       (v) =>
         `<li>${encode(v.name)}<small>${defFor(v.id).title}${v.plan.length ? ` · ${v.plan.length} 步` : ''}</small></li>`,
     )
     .join('')}${additions.length > 20 ? `<li>另有 ${additions.length - 20} 份课件</li>` : ''}</ul>
   <div class="plan-buttons"><button data-act="close">取消</button><button id="confirm-import" class="primary">确认导入</button></div>`,
    );
    $('#confirm-import').onclick = () => {
      const first = nextUid();
      const next = [...additions.map((v, i) => ({ ...v, uid: first + i, version: VERSION })), ...saves];
      if (!store('saves', next))
        return modal('无法保存', `<p>请检查浏览器是否允许本地存储以及剩余空间。本机课件没有改动。</p>`);
      saves = next;
      dialog.close();
      gallery.showMine();
      renderLibrary();
      toast(`已导入 ${additions.length} 份课件`);
    };
  } catch (e) {
    modal(
      '无法导入',
      `<p>${e instanceof SyntaxError ? '文件内容无效，请选择完整的课件备份或单课 HTML。' : encode(e.message)}</p>`,
    );
  }
}
const actions = {
  samples() {
    modal(
      '四科示范课',
      `<div class="lesson-list sample-list">${sampleIds
        .map((id) => {
          const d = defFor(id);
          return `<button data-sample="${id}"><img alt="" src="${media.thumbs[id]}"><span><small>${d.subject} · ${d.level} · 4 步</small>${d.title}</span>${icon('arrow')}</button>`;
        })
        .join(
          '',
        )}</div><p>选一节开始试讲，点击问题展开提示。用「编排步骤」改写示范课，保存到「我的课件」。</p>`,
    );
  },
  backup() {
    if (!saves.length) return;
    const backup = { type: backupType, schema: 1, version: VERSION, courses: saves };
    saveFile(
      new Blob([JSON.stringify(backup)], { type: 'application/json' }),
      `知途探境-课件备份-${new Date().toLocaleDateString('sv-SE')}.json`,
    );
    toast(`已备份全部 ${saves.length} 份已保存课件`);
  },
  restore() {
    const input = $('#course-file');
    input.value = '';
    input.onchange = () => importFile(input.files[0]);
    input.click();
  },
  arrange() {
    arrange({
      def: current,
      plan: s.plan,
      active: s.custom ? s.step : undefined,
      current: snapshot(),
      encode,
      modal,
      dialog,
      commit(plan, selected) {
        const added = plan.length === s.plan.length + 1;
        remember();
        s.plan = plan;
        s.custom = Number.isInteger(selected);
        s.step = selected;
        stepUI();
        keep();
        if (added) toast(`已记录第 ${plan.length} 步，可调节模型后继续添加`);
      },
      preview: (i) => checkpoint(i, true),
      exportAll: () => download(true),
      save: saveDialog,
    });
  },
  steps() {
    if (s.custom) actions.mySteps();
    else actions.guide();
  },
  mySteps() {
    modal(
      '我的步骤 · ' + current.title,
      `<div class="lesson-list custom-list">${s.plan.map((item, i) => `<button data-my-step="${i}" aria-current="${s.custom && s.step === i ? 'step' : 'false'}"><b>${i + 1}</b><span>${encode(item.prompt)}</span>${icon('arrow')}</button>`).join('')}</div><p>选择一步继续演示，点画面上方的问题查看提示。</p>`,
    );
  },
  shelf: libraryHome,
  png: image,
  undo: () => travel(past, future),
  redo: () => travel(future, past),
  spin() {
    remember();
    s.spin = !s.spin;
    spinUI();
    view?.paint();
  },
  guide() {
    modal(
      '分步示例 · ' + current.title,
      `<div class="lesson-list">${lessons[current.id].map(([q], i) => `<button data-step="${i}"><b>${i + 1}</b><span>${q}</span>${icon('arrow')}</button>`).join('')}</div><p>选一步开始。示例会载入预设参数，用标题下方的箭头或键盘方向键切换步骤。</p>`,
    );
  },
  prevStep() {
    checkpoint(s.step - 1);
  },
  nextStep() {
    checkpoint(s.step + 1);
  },
  endStep() {
    remember();
    s.step = undefined;
    s.custom = false;
    stepUI();
  },
  freeze() {
    remember();
    s.frozen = s.frozen ? null : stats(current.id, s.values, s.time);
    freezeUI();
    readings(true);
    toast(s.frozen ? '已保留原读数，调节参数即可对照' : '已清除对照');
  },
  theme() {
    setTheme(mode ? 'light' : 'dark');
  },
  export() {
    if (!s.plan.length) return download();
    modal(
      '导出离线 HTML',
      `<p>整课将从第 1 步开始，包含全部 ${s.plan.length} 个步骤和提示。只导出当前画面时，不会带上自编的问题和提示。</p><div class="plan-buttons"><button data-single>仅当前画面</button><button data-whole class="primary">导出整课</button></div>`,
    );
    $('[data-single]').onclick = () => {
      dialog.close();
      download();
    };
    $('[data-whole]').onclick = () => {
      dialog.close();
      download(true);
    };
  },
  save: saveDialog,
  present,
  fullscreen: full,
  fullscreen2: full,
  library: () => openDrawer('left'),
  openlib: () => openDrawer('left'),
  closetune: () => openDrawer('right'),
  opentune: () => openDrawer('right'),
  play,
  restart() {
    remember();
    s.time = 0;
    if (current.id === 'cube') {
      s.values[0] = 0;
      inputUI();
    }
    view?.paint();
    readings(true);
  },
  in: () => {
    remember();
    view?.zoom(1.18);
  },
  out: () => {
    remember();
    view?.zoom(1 / 1.18);
  },
  home: () => {
    remember();
    s.spin = false;
    spinUI();
    view?.view();
  },
  params() {
    remember();
    if (initial) {
      load(current.id, initial);
      tab = 'right';
      syncLayout();
    } else {
      const oldTab = tab;
      load(current.id, { plan: s.plan, uid: s.saved });
      tab = oldTab;
      syncLayout();
    }
    toast(initial ? '已还原导出时的状态' : '已恢复模板默认设置');
  },
  close: () => dialog.close(),
  views() {
    modal(
      '观察视角',
      '<div class="angles">' +
        ['默认', '正视', '俯视', '侧视'].map((v, i) => `<button data-view="${i}">${v}</button>`).join('') +
        '</div>',
    );
  },
  answer() {
    if (s.custom) {
      const { prompt, hint } = s.plan[s.step];
      modal(
        `第 ${s.step + 1} 步 · ${current.title}`,
        `<h3 class="prompt-full">${encode(prompt)}</h3>${hint ? `<details class="hint"><summary>展开提示</summary><p>${encode(hint)}</p></details>` : ''}<button data-act="mySteps" class="guide-link">${icon('layers')}查看全部步骤</button>`,
      );
      return;
    }
    modal(
      '课堂探究',
      `<h3>${current.question}</h3><p>调节「${current.controls[0][0]}」，比较不同设置下的变化。</p><button class="guide-link" data-step="0">${icon('spark')}从第一步开始演示</button><details><summary>查看参考答案</summary><p>${current.answer}</p></details>`,
    );
  },
  notes() {
    modal(current.title, `<h3>模型说明</h3><p>${current.note}</p><h3>播放内容</h3><p>${current.demo}</p>`);
  },
  help() {
    modal(
      title,
      `<p>v${VERSION}　·　离线互动教具</p>${initial ? '' : '<h3>备课</h3><p>点「四科示范课」试讲可改编的四步课件，点「近期新增」查看新教具，也可以按学科、学段或关键词查找。选中学科后点「设为默认」，下次打开优先显示该学科。爱心收藏模板，「最近使用」可继续上次的状态。点参数数字可直接输入，南纬请用负数。Ctrl+Z 撤销，Ctrl+Shift+Z 重做。「PNG」导出当前模型的透明图片，不含文字标注。首页显示器图标可跟随系统切换主题。</p><h3>自编课件</h3><p>点「编排步骤」，记录画面或沿用三步示例。每个教具可编排 24 步。「保存」会保留一份本机副本。「导出整课」会把全部步骤和提示写入一个离线 HTML。回到首页「我的课件」，可备份全部已保存课件，或导入 JSON 和单课 HTML。备份不含收藏和最近使用记录。</p>'}<h3>课堂操作</h3><p>拖动模型旋转，滚轮或双指缩放。带手形按钮的教具可以切换操作方式。试试上下拖动球的截面、拖动右钩码或点地球选位置。生物教具可点标注查看结构卡片。双击模型聚焦，再次双击还原。单击立方体恢复视角，眼睛切换正视、俯视和侧视。空格播放或暂停，Esc 退出演示或关闭浮层。</p><p>点「分步示例」或「我的步骤」开始讲授，用左右方向键切换步骤，点步数跳转。点击模型上方的问题可以查看提示和参考答案。点击「保留读数对照」，再拖动滑块比较前后数值。${initial ? '点击「调整参数」可在这份课件中继续操作。' : '选择「导出 HTML」会保存当前教具的参数、视角、主题和播放进度。只复制这一份文件就能在支持 WebGL 2 的浏览器中继续演示。'}</p><details><summary>来源与许可</summary><pre>${encode($('#credits').textContent)}</pre></details>`,
    );
  },
};
app.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) {
    if (e.target === dialog) dialog.close();
    if (tab === 'left' && e.target.closest('.stage')) {
      tab = '';
      syncLayout();
    }
    return;
  }
  const d = b.dataset;
  if (d.themeChoice) setTheme(d.themeChoice);
  else if (d.act) {
    actions[d.act]?.();
    if (e.detail > 0) b.blur();
  } else if (d.sample) {
    dialog.close();
    select(d.sample, sampleCourse(d.sample));
  } else if (d.sub) {
    subject = d.sub;
    renderLibrary();
  } else if (d.tab) {
    savedOnly = d.tab === 'mine';
    subject = '全部';
    $('.search input').value = '';
    renderLibrary();
  } else if (d.step != null) {
    dialog.close();
    checkpoint(+d.step, false);
  } else if (d.myStep != null) {
    dialog.close();
    checkpoint(+d.myStep, true);
  } else if (d.id) select(d.id);
  else if (d.saved != null) {
    let v = saves[+d.saved];
    select(v.id, v);
  } else if (d.del != null) {
    let i = +d.del;
    modal(
      '移除课件',
      `<p>从本机移除「${encode(saves[i].name)}」？已导出的课件会保留。</p><button class="danger" id="confirm">确认移除</button>`,
    );
    $('#confirm').onclick = () => {
      let arr = saves.filter((_, j) => j !== i);
      if (store('saves', arr)) saves = arr;
      else toast('移除失败');
      renderLibrary();
      if (app.classList.contains('browsing')) gallery.render();
      dialog.close();
    };
  } else if (d.preset != null) change(0, +d.preset);
  else if (d.view != null) {
    remember();
    s.spin = false;
    spinUI();
    view?.view([current.view, [0, 0, 1], [0, 1, 0.0001], [1, 0, 0]][+d.view]);
    dialog.close();
  }
});
app.addEventListener('input', (e) => {
  let el = e.target;
  if (el.matches('.search input')) renderLibrary();
  if (el.dataset.range != null) change(+el.dataset.range, el.valueAsNumber, el);
  if (el.dataset.number != null && el.validity.valid && Number.isFinite(el.valueAsNumber))
    change(+el.dataset.number, el.valueAsNumber, el);
  if (el.dataset.layer != null) {
    remember();
    s.layers[+el.dataset.layer] = el.checked;
    view?.refresh();
  }
});
app.addEventListener('change', (e) => {
  if (e.target.dataset.range != null) editKey = null;
});
app.addEventListener('focusin', (e) => {
  const el = e.target;
  if (el.dataset.number == null) return;
  if (current.id === 'earth' && el.dataset.number === '2') el.value = s.values[2];
  el.select();
});
app.addEventListener('focusout', (e) => {
  const el = e.target;
  if (el.dataset.number == null || !el.isConnected) return;
  const index = +el.dataset.number,
    n = el.valueAsNumber;
  if (Number.isFinite(n)) {
    const slider = $('#r' + index);
    slider.value = n;
    const valid = slider.valueAsNumber;
    if (valid !== n) toast(`已按可用范围和步长调整为 ${format(index, valid)}`);
    change(index, valid, el);
  }
  el.value = current.id === 'earth' && index === 2 ? Math.abs(s.values[index]) : s.values[index];
  editKey = null;
});
$('.speed select').onchange = (e) => {
  remember();
  s.rate = Number(e.target.value);
};
window.addEventListener('keydown', (e) => {
  if (dialog.open || e.repeat || e.isComposing) return;
  if (e.target.dataset.number != null && ['Escape', 'Enter'].includes(e.key)) {
    e.preventDefault();
    e.target.blur();
    return;
  }
  if (e.target.closest('input:not([type=range]):not([type=checkbox]),textarea,select')) return;
  if (app.classList.contains('browsing')) {
    if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      gallery.search();
    }
    return;
  }
  if ((e.metaKey || e.ctrlKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    (e.shiftKey || e.key.toLowerCase() === 'y' ? actions.redo : actions.undo)();
    return;
  }
  if (e.target.closest('input')) return;
  if (Number.isInteger(s.step) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    checkpoint(s.step + (e.key === 'ArrowLeft' ? -1 : 1));
    return;
  }
  if (e.code === 'Space' && (!e.target.closest('button') || e.target.matches('[data-act=play]'))) {
    e.preventDefault();
    play();
  }
  if (e.key === 'Escape') {
    if (tab) {
      tab = '';
      syncLayout();
    } else if (focus && !initial) present();
  }
});
if (initial) {
  startView();
  load(current.id, initial);
} else {
  gallery = shelf({ app, media, read, store, toast, encode, getSaves: () => saves, open: select });
  route();
  window.addEventListener('popstate', route);
  window.addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) keep();
  });
}
