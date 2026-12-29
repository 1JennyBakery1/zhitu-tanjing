import { icon } from './icons.js';
// Narration, line selection and masks all use the ordinary workbench values. No extra lesson state store.
export function reading({ d, s, files, refresh, playUI, encode, remember, toast }) {
  const pane = document.querySelector('.reading'),
    list = document.querySelector('.text-lines');
  const rows = d.model.artRows,
    en = !!d.model.dialog,
    voices = (d.model.dialog || d.model.readingSet).voice;
  let player = new Audio(),
    serial = 0,
    repeat = false,
    sequence = false,
    ended = false,
    gap = false;
  player.preload = 'auto';
  const masked = (i) => !!(s.values[0] && (!en || i % 2 === s.values[0] - 1) && !(s.values[2] & (1 << i)));
  const own = (i) => en && s.values[0] && i % 2 === s.values[0] - 1;
  function phrase(i) {
    const hidden = masked(i);
    if (hidden && (en || s.values[0] === 2)) return en ? 'Your turn · · ·' : '想一想这句怎么读';
    return rows[i][0]
      .split('|')
      .map((v, k) => {
        if (k % 2 && hidden) return '〇'.repeat(v.length);
        return k % 2 && s.layers[0] ? `<em>${encode(v)}</em>` : encode(v);
      })
      .join('');
  }
  pane.innerHTML = `<button data-previous-line aria-label="上一句">${icon('arrow')}</button><button class="now-line" title="点按重听当前句"></button><button data-next-line aria-label="下一句">${icon('arrow')}</button>`;
  list.innerHTML = `<div class="listen-tools"><button data-listen>${icon('play')}听全文</button><button data-loop aria-pressed="false">单句循环</button><button data-reveal>显示原句</button></div><div class="verse-list">${rows.map((_, i) => `<button data-line="${i}"><small>${i + 1}</small><span></span></button>`).join('')}</div>`;
  const button = (key) => list.querySelector(`[data-${key}]`);
  function sync() {
    const i = s.values[1],
      [, tag, note] = rows[i];
    pane.querySelector('.now-line').innerHTML =
      `<small>${en ? encode(tag) : encode(d.model.readingSet.by)}　${i + 1} / ${rows.length}</small><strong>${phrase(i)}</strong>${s.layers[1] && !masked(i) ? `<span>${encode(en ? note : [tag, note].filter(Boolean).join(' · '))}</span>` : ''}`;
    pane.querySelector('[data-previous-line]').disabled = i === 0;
    pane.querySelector('[data-next-line]').disabled = i === rows.length - 1;
    for (const [j, b] of list.querySelectorAll('[data-line]').entries()) {
      b.querySelector('span').innerHTML = phrase(j);
      b.setAttribute('aria-pressed', i === j);
    }
    button('reveal').hidden = !s.values[0] || !!(en && !own(i));
    button('reveal').textContent = masked(i) ? '显示原句' : '遮住原句';
    button('listen').innerHTML = icon(s.playing ? 'pause' : 'play') + (s.playing ? '暂停' : '听全文');
    button('loop').setAttribute('aria-pressed', repeat);
    pane.classList.toggle('speaking', s.playing);
  }
  function pause(reset = false) {
    serial++;
    player.pause();
    player.onended = player.onerror = null;
    s.playing = false;
    gap = false;
    if (reset) s.time = 0;
    playUI();
    sync();
  }
  async function start(i, all, offset = 0) {
    const tag = ++serial;
    player.pause();
    player.onended = player.onerror = null;
    sequence = all;
    ended = false;
    s.playing = true;
    s.time = offset;
    s.values[1] = i;
    gap = !!(all && own(i));
    playUI();
    refresh();
    const fail = () => {
      if (tag === serial) {
        pause(true);
        toast('朗读未能播放，请点播放重试');
      }
    };
    try {
      const clips = await files.voices();
      if (tag !== serial) return;
      player.src = clips[i];
      player.muted = gap;
      player.playbackRate = s.rate;
      player.currentTime = offset;
      player.onended = () => {
        if (tag !== serial) return;
        if (repeat) start(i, false);
        else if (all && i < rows.length - 1) start(i + 1, true);
        else {
          ended = true;
          pause(true);
        }
      };
      player.onerror = fail;
      await player.play();
    } catch {
      fail();
    }
  }
  function cue(i) {
    if (!Number.isInteger(i) || !rows[i]) return;
    remember();
    start(i, false);
  }
  function toggle() {
    if (s.playing) pause();
    else start(ended ? 0 : s.values[1], ended || !s.time || sequence, s.time);
  }
  function reveal() {
    remember();
    s.values[2] ^= 1 << s.values[1];
    refresh();
  }
  pane.querySelector('[data-previous-line]').onclick = () => cue(s.values[1] - 1);
  pane.querySelector('[data-next-line]').onclick = () => cue(s.values[1] + 1);
  pane.querySelector('.now-line').onclick = () => {
    if (masked(s.values[1])) reveal();
    else cue(s.values[1]);
  };
  for (const b of list.querySelectorAll('[data-line]')) b.onclick = () => cue(+b.dataset.line);
  button('listen').onclick = () => (s.playing ? pause() : start(0, true));
  button('loop').onclick = () => {
    repeat = !repeat;
    sync();
  };
  button('reveal').onclick = reveal;
  const main = pane.closest('main');
  main.reader = {
    cue,
    playhead: () => (s.playing && !gap && !player.paused ? [s.values[1], player.currentTime] : null),
  };
  // Browser autoplay policies differ on file: URLs. Always wait for a gesture on reopening a lesson.
  s.playing = false;
  sync();
  return {
    toggle,
    sync,
    cue,
    pause,
    rate: () => {
      player.playbackRate = s.rate;
    },
    clock: () => {
      if (!player.paused) s.time = Math.min(player.currentTime, voices[s.values[1]].ms / 1000);
    },
    dispose() {
      serial++;
      player.pause();
      player.onended = player.onerror = null;
      player.removeAttribute('src');
      player.load();
      delete main.reader;
      pane.replaceChildren();
      list.replaceChildren();
    },
  };
}
