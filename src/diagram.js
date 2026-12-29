import { parameters, duration } from './curriculum.js';

// In rooms with graphics acceleration disabled, use the same controls, lesson state,
// readings, narration, and exercises with the available diagram or cover illustration.
export function diagramView(el, media, events) {
  const figure = document.createElement('figure');
  figure.className = 'class-diagram';
  const art = document.createElement('div'),
    note = document.createElement('figcaption');
  figure.append(art, note);
  el.prepend(figure);
  let def, state, svg, loop, last;
  function illustration() {
    svg = null;
    const src = def.thumb || media.thumbs[def.id];
    if (src) {
      const img = new Image();
      img.alt = def.title;
      img.src = src;
      art.replaceChildren(img);
    } else art.textContent = def.note || def.title;
    note.textContent = '静态插图 · 开启 WebGL 2 后可操作三维模型';
  }
  function draw() {
    if (!svg) return;
    const m = def.model,
      p = parameters(def, state.values),
      visible = state.layers[0];
    try {
      svg.innerHTML = m.draw(p, state.time, visible);
      if (m.initUpdate) m.update(svg, p, state.time, visible);
    } catch (error) {
      console.warn('未能绘制参数示意图', def.id, error);
      illustration();
    }
  }
  function paint() {
    cancelAnimationFrame(loop);
    if (!state.playing) return;
    last = performance.now();
    function tick(now) {
      if (!state.playing) return;
      loop = requestAnimationFrame(tick);
      if (document.hidden || el.closest('.browsing') || document.querySelector('dialog[open] .sequence')) {
        last = now;
        return;
      }
      if (now - last < 40) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!def.sound) {
        state.time += dt * state.rate;
        if (def.model.duration) {
          const end = duration(def, state.values);
          if (state.time >= end) {
            state.time = end;
            events.stopPlay();
          }
          draw();
        } else events.advance();
      }
      events.readings();
    }
    loop = requestAnimationFrame(tick);
  }
  return {
    diagram: true,
    load(d, s) {
      def = d;
      state = s;
      svg = null;
      if (!d.model) s.playing = false;
      if (d.model && (!d.model.gallery || d.key === 'acidCurve') && !d.sound) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 760 380');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', def.title + '示意图');
        art.replaceChildren(svg);
        note.textContent = '参数示意图 · 开启 WebGL 2 后可操作三维模型';
        draw();
      } else illustration();
      el.dataset.ready = 'diagram';
      paint();
    },
    pose() {
      return { camera: state.camera, target: state.target, zoom: state.zoom, isolated: state.isolated };
    },
    refresh() {
      draw();
      paint();
    },
    paint,
    dismiss: () => false,
  };
}
