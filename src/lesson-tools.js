import { zones } from './seven/source/work/studio/src/plate-zones.js';
import { icon } from './icons.js';

// Keep answer selection and feedback in the same dialog as the existing examples.
export function practice(d, modal, dialog, escape) {
  const questions = d.quizzes,
    answers = new Map();
  function show(i) {
    const item = questions[i],
      selected = answers.get(i),
      done = selected != null;
    const feedback = done
      ? `<div class="quiz-feedback" role="status"><b>${selected === item.answer ? '回答正确' : '再想一想，正确答案是 ' + String.fromCharCode(65 + item.answer)}</b><p>${escape(item.why)}</p></div>`
      : '';
    modal(
      '随堂练习 · ' + d.title,
      `<section class="quiz"><small>第 ${i + 1} / ${questions.length} 题</small><h3>${escape(item.question)}</h3>
      ${item.choices.map((text, j) => `<button data-choice="${j}" ${done ? 'disabled' : ''} class="${done && j === item.answer ? 'right' : selected === j ? 'wrong' : ''}"><b>${String.fromCharCode(65 + j)}</b><span>${escape(text)}</span></button>`).join('')}
      ${feedback}<div class="plan-buttons"><button data-back-quiz ${!i && !done ? 'disabled' : ''}>${done ? '重新作答' : '上一题'}</button><button data-next-quiz class="primary" ${!done ? 'disabled' : ''}>${i === questions.length - 1 ? '查看结果' : '下一题'}</button></div></section>`,
    );
    for (const b of dialog.querySelectorAll('[data-choice]'))
      b.onclick = () => {
        answers.set(i, +b.dataset.choice);
        show(i);
      };
    dialog.querySelector('[data-back-quiz]').onclick = () => {
      if (done) {
        answers.delete(i);
        show(i);
      } else show(i - 1);
    };
    dialog.querySelector('[data-next-quiz]').onclick = () => {
      if (i + 1 < questions.length) return show(i + 1);
      const score = questions.filter((v, k) => v.answer === answers.get(k)).length;
      modal(
        '随堂练习 · ' + d.title,
        `<h3>共 ${questions.length} 题，答对 ${score} 题</h3><div class="lesson-list">${questions.map((v, j) => `<button data-review="${j}"><b>${j + 1}</b><span>${v.answer === answers.get(j) ? '答对' : '再练'}　${escape(v.question)}</span>${icon('arrow')}</button>`).join('')}</div><div class="plan-buttons"><button data-again>再练一次</button><button data-act="close" class="primary">返回演示</button></div>`,
      );
      dialog.querySelector('[data-again]').onclick = () => {
        answers.clear();
        show(0);
      };
      for (const b of dialog.querySelectorAll('[data-review]')) b.onclick = () => show(+b.dataset.review);
    };
  }
  show(0);
}

export function lessonNotes(d, modal, escape, local, plate, dialog, patch) {
  const m = d.model,
    file = (path) => path.split('/').map(encodeURIComponent).join('/');
  const link = (path, name, ic) => `<a download href="src/seven/${file(path)}">${icon(ic)}${name}</a>`;
  const image = local
    ? `<img alt="${escape(d.title)}" class="lesson-figure" src="src/seven/illustrations/${file(d.png)}">
       <div class="lesson-files"><button type="button" data-original>${icon('picture')}查看透明原图</button>${link('source/' + d.blend, 'Blender 工程', 'layers')}</div>
       <p>在工程中选择场景「${escape(d.scene)}」。</p>`
    : '';
  const diagram =
    d.plate && plate
      ? `<section class="diagram"><h3>${escape(plate.name)}</h3>
  <div class="diagram-art"><img alt="${escape(plate.name)}示意图" src="${plate.src}">${plate.pts.map(([x, y, title], i) => `<button type="button" data-point="${i}" style="left:${x}%;top:${y}%" aria-label="${escape(title)}" aria-pressed="false">${i + 1}</button>`).join('')}</div>
  <p role="status">${escape(plate.prompt)}</p><button data-locate hidden>在模型中定位</button></section>`
      : '';
  modal(
    '教学资料 · ' + d.title,
    `<section class="lesson-notes"><h3>${escape(m.formula || d.group)}</h3><p>${escape(d.answer)}</p>${diagram}<h3>教学引导</h3><ol>${m.steps.map((text) => `<li>${escape(text)}</li>`).join('')}</ol>${m.artRows ? `<h3>${escape(m.readingSet?.title || m.dialog.en)}</h3>${m.artRows.map(([line, who, note]) => `<p><b>${escape(line.replaceAll('|', ''))}</b><br>${escape(who)}　${escape(note)}</p>`).join('')}` : ''}${image}
  <small>教具与资料来自赛博老爸 @cyberdaddyleo 的 AI-jiaoju 4.0，限个人自用与非商业教学。完整许可见「使用说明」。</small></section>`,
  );

  if (local) {
    const enlarge = dialog.querySelector('[data-original]'),
      illustration = dialog.querySelector('.lesson-figure');
    // file:// image links can replace the entire workspace instead of starting a download.
    // Keep the original full-resolution PNG visible inside the lesson on every browser.
    enlarge.onclick = illustration.onclick = () => {
      const notes = dialog.querySelector('.lesson-notes');
      notes.hidden = true;
      const viewer = document.createElement('section');
      viewer.className = 'original-figure';
      const save =
        location.protocol === 'file:'
          ? '<span>右键或长按图片即可保存透明 PNG 原图。</span>'
          : link('illustrations/' + d.png, '保存透明 PNG', 'picture');
      viewer.innerHTML = `<div class="lesson-files"><button type="button" data-back-to-notes>${icon('back')}返回资料</button>${save}</div>`;
      viewer.append(illustration.cloneNode());
      notes.after(viewer);
      const back = viewer.querySelector('button');
      back.onclick = () => {
        viewer.remove();
        notes.hidden = false;
        enlarge.focus();
      };
      back.focus();
    };
  }
  if (!diagram) return;
  const buttons = [...dialog.querySelectorAll('[data-point]')],
    highlight = zones(d.code, dialog.querySelector('.diagram-art'), buttons),
    locate = dialog.querySelector('[data-locate]');
  for (const [index, button] of buttons.entries())
    button.onclick = () => {
      highlight(index);
      for (const b of buttons) b.setAttribute('aria-pressed', b === button);
      const [, , label, detail] = plate.pts[index];
      dialog.querySelector('.diagram p').textContent = label + '　' + detail;
      if (d.key === 'cellMap' || d.key === 'waterCell') {
        locate.hidden = false;
        locate.onclick = () => {
          dialog.close();
          patch({ type: 0, focus: [0, 6, 5, 2, 4, 7, 1, 3][index] });
        };
      }
    };
}
