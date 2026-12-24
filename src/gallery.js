import { scenes } from './catalog.js';
import { icon } from './icons.js';
import { preview } from './preview.js';

const tabs = {
  all: ['grid', '教具库'],
  recent: ['recent', '最近使用'],
  hearts: ['heart', '我的收藏'],
  mine: ['folder', '我的课件'],
};
const subjects = { 全部: 'grid', 数学: 'math', 物理: 'atom', 生物: 'leaf', 地理: 'globe' };
const covers = {
  earth: '改变地轴倾角，比较昼夜长短',
  cube: '折叠六个面，找出相对面',
  swing: '改变摆长，比较振动周期',
  dna: '分离双链，观察碱基配对',
  terrain: '俯视山体，辨别陡坡与缓坡',
  cone: '倾斜截平面，观察曲线变化',
  throw: '调节发射角，比较水平射程',
  cell: '拆分细胞，辨认内部结构',
};
const front = ['earth', 'section', 'flower', 'lever', 'moon', 'cube', 'spring', 'dna'];
const featured = [
  ...front.map((id) => scenes.find((d) => d.id === id)),
  ...scenes.filter((d) => !front.includes(d.id)),
];
const recentVersion = scenes
  .map((d) => d.introduced)
  .filter(Boolean)
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  .at(-1);
const empty = {
  recent: '打开过的教具会出现在这里，可继续上次的演示。',
  hearts: '点击教具右上角的爱心，把常用模板收藏到这里。',
  mine: '在工作台调好参数后，点「保存」即可在这里找到课件。',
};
const byId = (id) => scenes.find((d) => d.id === id);
export function shelf({ app, media, read, store, toast, encode, getSaves, open }) {
  const $ = (q) => app.querySelector(q);
  const home = document.createElement('section');
  home.className = 'gallery';
  home.setAttribute('aria-label', '教具库首页');
  const nav = document.createElement('nav');
  nav.className = 'collections glass';
  nav.setAttribute('aria-label', '教具分类');
  nav.innerHTML = Object.entries(tabs)
    .map(([key, [ic, name]]) => `<button data-group="${key}">${icon(ic)}${name}</button>`)
    .join('');
  $('header').insertBefore(nav, $('.actions'));
  home.innerHTML = `<div class="shelf-inner">
 <div class="shelf-tools">
   <div class="subjects" role="group" aria-label="按学科筛选">${Object.entries(subjects)
     .map(
       ([label, ic]) =>
         `<button data-subject="${label}">${icon(ic)}${label === '全部' ? '全部学科' : label}</button>`,
     )
     .join('')}</div>
   <div class="finders"><label class="grades glass">${icon('grade')}<select aria-label="按学段筛选"><option value="">全部学段</option><option>小学</option><option>初中</option><option>高中</option></select>${icon('arrow')}</label>
    <label class="finder glass">${icon('search')}<input type="search" aria-label="搜索全部教具或知识点" placeholder="搜索教具或知识点" autocomplete="off"><kbd>/</kbd></label>
   </div>
 </div>
 <div class="results-bar"><div class="scope"><div class="result-count" role="status" aria-live="polite"></div><button class="new-only" data-default hidden></button></div><div class="discover"><button data-act="samples" class="new-only">${icon('book')}四科示范课</button><button class="new-only" data-new aria-pressed="false">${icon('spark')}近期新增 <b></b></button></div>
    <div class="course-tools" hidden><button class="glass" data-act="backup" title="下载所有已保存课件的 JSON 备份">${icon('save')}备份课件</button><button class="glass" data-act="restore" title="导入 JSON 备份或单课 HTML">${icon('folder')}导入课件</button><input hidden id="course-file" type="file" accept=".json,.htm,.html"></div></div>
 <div class="cards"></div>
 </div>`;
  app.insertBefore(home, $('main'));
  const query = $('.finder input'),
    grade = $('.grades select'),
    cards = $('.cards');
  const pref = read('subject', '全部');
  let preferred = Object.hasOwn(subjects, pref) ? pref : '全部';
  let newOnly = false,
    page = 'all',
    subject = preferred,
    position = 0,
    runner,
    timer,
    hover,
    failed = false;
  const list = (k) => {
    const v = read(k, []);
    return Array.isArray(v) ? v : [];
  };
  let favorites = new Set(list('favorites').filter(byId)),
    recent = list('recent').filter((v) => v && byId(v.id));
  function remember(v) {
    recent = [v, ...recent.filter((u) => u.id !== v.id)].slice(0, scenes.length);
    store('recent', recent);
  }
  function stop() {
    clearTimeout(timer);
    hover = null;
    runner?.stop();
  }
  function animate(tile) {
    if (failed || hover === tile || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stop();
    hover = tile;
    timer = setTimeout(async () => {
      try {
        runner ??= preview(media);
        const d = byId(tile.dataset.tile);
        if (d.id === 'earth' || d.globe) await runner.globe;
        if (hover === tile && tile.isConnected && app.classList.contains('browsing'))
          runner.show(d, tile.querySelector('.art'));
      } catch {
        failed = true;
        stop();
      }
    }, 145);
  }
  function render() {
    stop();
    const term = query.value.trim().toLowerCase().split(/\s+/);
    const isMine = page === 'mine';
    const pool = isMine
      ? getSaves().map((v, i) => ({ ...v, index: i }))
      : page === 'recent'
        ? recent
        : page === 'hearts'
          ? Array.from(favorites, byId)
          : featured;
    const matching = pool.filter((v) => {
      const d = byId(v.id);
      if (!d) return false;
      const info = [
        v.name,
        ...(v.plan || []).map((p) => p.prompt),
        d.title,
        d.subject,
        d.level,
        d.hint,
        d.question,
        d.cover || covers[d.id],
        ...d.controls.map((c) => c[0]),
        ...d.layers,
        ...d.sets.map((k) => k[0]),
      ]
        .join(' ')
        .toLowerCase();
      return (
        (subject === '全部' || subject === d.subject) &&
        (!grade.value || grade.value === d.level) &&
        term.every((t) => info.includes(t))
      );
    });
    $('.course-tools').hidden = !isMine;
    $('[data-act=backup]').disabled = !getSaves().length;
    const fresh = matching.filter((v) => byId(v.id).introduced === recentVersion);
    const filtered = newOnly ? fresh : matching;
    $('.discover').hidden = page !== 'all';
    const pin = $('[data-default]');
    pin.hidden = page !== 'all' || subject === '全部';
    pin.setAttribute('aria-pressed', preferred === subject);
    pin.textContent = preferred === subject ? '取消默认' : '设为默认';
    pin.title = `${subject} · ${pin.textContent}`;
    $('[data-new] b').textContent = fresh.length;
    $('[data-new]').setAttribute('aria-pressed', newOnly);
    nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.group === page));
    home
      .querySelectorAll('[data-subject]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.subject === subject));
    cards.innerHTML = filtered
      .map((v) => {
        const d = byId(v.id),
          fav = favorites.has(d.id),
          name = encode(isMine ? v.name : d.title);
        return `<article class="tile glass" data-tile="${d.id}" data-field="${d.subject}">
        <button class="choose" data-open="${d.id}" ${isMine ? `data-record="${v.index}"` : ''} aria-label="打开${name}">
        <span class="badge"><i></i>${d.subject}<em>·</em>${d.level}</span>
        <span class="art"><img draggable="false" alt="" src="${media.thumbs[d.id] || ''}"></span>
        <span class="caption"><b title="${name}">${name}</b><small>${isMine ? d.title + (v.plan?.length ? ' · ' + v.plan.length + ' 步' : '') : d.cover || covers[d.id]}</small></span><span class="launch">${icon('forward')}</span>
        </button>
        ${isMine ? `<button class="mark" data-del="${v.index}" aria-label="移除${name}" title="移除课件">${icon('trash')}</button>` : `<button class="mark" data-heart="${d.id}" aria-pressed="${fav}" aria-label="收藏${name}" title="${fav ? '取消收藏' : '收藏模板'}">${icon('heart')}</button>`}
      </article>`;
      })
      .join('');
    if (!filtered.length) {
      const none = !pool.length;
      cards.innerHTML = `<div class="nothing">${icon(none ? tabs[page][0] : 'search')}<h2>${none ? ['', '还没有使用记录', '还没有收藏', '还没有保存的课件'][Object.keys(tabs).indexOf(page)] : '没有匹配的教具'}</h2><p>${none ? empty[page] : '试试其他关键词，或清除学科和学段筛选。'}</p><button class="primary" data-clear="${none ? 'all' : page}">${none ? '浏览教具库' : '清除筛选'}</button></div>`;
    }
    $('.result-count').textContent =
      `${page === 'all' ? (newOnly ? '近期新增' : '共') + ' ' + filtered.length + ' 个教具' : tabs[page][1] + ' · ' + filtered.length + ' 个'}`;
  }
  function reset(key) {
    page = key;
    newOnly = false;
    subject = '全部';
    grade.value = '';
    query.value = '';
    query.placeholder = key === 'mine' ? '搜索课件或知识点' : '搜索教具或知识点';
    home.scrollTop = 0;
    render();
  }
  nav.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) reset(b.dataset.group);
  };
  query.oninput = grade.onchange = () => {
    home.scrollTop = 0;
    render();
  };
  cards.addEventListener('pointerover', (e) => {
    const tile = e.target.closest('.tile');
    if (tile && e.pointerType === 'mouse') animate(tile);
  });
  cards.addEventListener('pointerout', (e) => {
    const tile = e.target.closest('.tile');
    if (tile && !tile.contains(e.relatedTarget)) stop();
  });
  home.addEventListener('scroll', stop, { passive: true });
  home.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.open) {
      const record =
        page === 'mine'
          ? getSaves()[Number(d.record)]
          : page === 'recent'
            ? recent.find((v) => v.id === d.open)
            : null;
      open(d.open, record);
      return;
    }
    if ('default' in d) {
      const next = preferred === subject ? '全部' : subject;
      if (!store('subject', next)) {
        toast('当前浏览器无法保存偏好');
        return;
      }
      preferred = next;
      render();
      toast(preferred === '全部' ? '已取消默认学科' : `下次打开将显示${subject}教具`);
      return;
    }
    if ('new' in d) {
      newOnly = !newOnly;
      home.scrollTop = 0;
      render();
      return;
    }
    if (d.subject) {
      subject = d.subject;
      home.scrollTop = 0;
      render();
    }
    if ('clear' in d) reset(d.clear);
    if (d.heart) {
      const fav = !favorites.has(d.heart);
      if (fav) favorites.add(d.heart);
      else favorites.delete(d.heart);
      if (!store('favorites', [...favorites])) toast('收藏仅本次打开有效');
      if (page === 'hearts') render();
      else {
        b.setAttribute('aria-pressed', fav);
        b.title = fav ? '取消收藏' : '收藏模板';
      }
    }
  };
  return {
    remember,
    render,
    showMine: () => reset('mine'),
    last: (id) => recent.find((v) => v.id === id),
    show() {
      app.classList.add('browsing');
      render();
      home.scrollTop = position;
    },
    hide() {
      if (app.classList.contains('browsing')) position = home.scrollTop;
      stop();
      app.classList.remove('browsing');
      cards.replaceChildren();
    },
    search() {
      query.focus();
      query.select();
    },
  };
}
