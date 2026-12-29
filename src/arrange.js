import { descriptionOf } from './curriculum.js';
import { icon } from './icons.js';
import { lessons } from './lessons.js';
import { frameOf, exampleFrame, maxSteps } from './course.js';

export function arrange({
  def,
  plan,
  active,
  current,
  encode,
  modal,
  dialog,
  commit,
  preview,
  exportAll,
  save,
}) {
  const find = (selector) => dialog.querySelector(selector);
  const click = (selector, handler) => {
    const el = find(selector);
    if (el) el.onclick = handler;
  };
  const close = () => dialog.close();
  const frame = frameOf(current);
  function apply(list, selected) {
    plan = list;
    active = selected;
    commit(plan, active);
  }
  function list(focus) {
    const empty = !plan.length;
    modal(
      '编排步骤 · ' + def.title,
      `<section class="sequence">
   <div class="plan-info"><span>${icon('layers')}${plan.length} / ${maxSteps} 步</span><span>每步保留参数、视角和播放状态</span></div>
   ${
     empty
       ? `<div class="plan-empty">${icon('spark')}<b>从当前画面开始</b><p>记录第一个问题，回到工作台调节模型，再记录下一步。也可以从现有的分步示例改起。</p></div>`
       : `<div class="plan-list">${plan
           .map(
             (p, i) => `<article class="plan-row ${i === active ? 'selected' : ''}">
     <button data-recall="${i}" title="查看这一步"><b>${i + 1}</b><span><strong>${encode(p.prompt)}</strong><small>${encode(descriptionOf(def, p.frame.values, 0))}　·　${p.frame.playing ? '播放' : '静止'}${p.hint ? '　·　含提示' : ''}</small></span></button>
     <div class="row-tools"><button data-up="${i}" aria-label="上移第 ${i + 1} 步" ${!i ? 'disabled' : ''}>${icon('arrow')}</button><button data-down="${i}" aria-label="下移第 ${i + 1} 步" ${i === plan.length - 1 ? 'disabled' : ''}>${icon('arrow')}</button><button data-edit="${i}">编辑</button></div>
    </article>`,
           )
           .join('')}</div>`
   }
   <div class="plan-buttons"><button data-record-step ${plan.length >= maxSteps ? 'disabled' : ''}>${icon('plus')}记录当前画面</button>${empty ? `<button data-copy>${icon('spark')}沿用示例</button>` : `<button data-rehearse>${icon('play')}从头试讲</button>`}</div>
   ${empty ? '' : `<p class="plan-tip">点步骤可回到对应画面。导出的整课包含每步提示，学生也可以展开查看。</p><div class="plan-buttons"><button data-save-plan>${icon('save')}保存课件</button><button class="primary" data-export-plan>${icon('export')}导出整课</button></div>`}
   </section>`,
    );
    click('[data-record-step]', () => edit());
    click('[data-copy]', () => {
      apply(
        lessons[def.id].map(([prompt], i) => ({ prompt, hint: '', frame: exampleFrame(def.id, i) })),
        undefined,
      );
      list(0);
    });
    click('[data-rehearse]', () => {
      close();
      preview(0);
    });
    click('[data-save-plan]', save);
    click('[data-export-plan]', () => {
      close();
      exportAll();
    });
    const shift = (i, j) => {
      const reordered = [...plan];
      [reordered[i], reordered[j]] = [reordered[j], reordered[i]];
      apply(reordered, active === i ? j : active === j ? i : active);
      list(j);
    };
    plan.forEach((p, i) => {
      click(`[data-recall="${i}"]`, () => {
        close();
        preview(i);
      });
      click(`[data-up="${i}"]`, () => shift(i, i - 1));
      click(`[data-down="${i}"]`, () => shift(i, i + 1));
      click(`[data-edit="${i}"]`, () => edit(i));
    });
    if (focus != null) find(`[data-recall="${focus}"]`)?.scrollIntoView({ block: 'nearest' });
  }
  function edit(i) {
    const entry = plan[i],
      adding = !entry;
    modal(
      adding ? `记录第 ${plan.length + 1} 步` : `编辑第 ${i + 1} 步`,
      `<form class="sequence step-form">
 <label>课堂问题或步骤名称<input required maxlength="${def.model ? 300 : 56}" id="prompt" value="${encode(entry?.prompt || '')}" placeholder="例如，摆长减半，周期会减半吗？"></label>
 <label>展开提示后显示的内容（选填）<textarea id="hint" rows="3" maxlength="400" placeholder="写下观察方法或参考答案">${encode(entry?.hint || '')}</textarea></label>
 <div class="step-facts">${icon('eye')}<span>当前画面　${encode(
   def.controls
     .map((_, j) =>
       def.model?.params[j].hidden && !(def.sound && j < 2) ? '' : descriptionOf(def, frame.values, j),
     )
     .filter(Boolean)
     .join(' · '),
 )}</span></div>
 ${adding ? '' : `<label class="replace"><input type="checkbox" id="replace">用当前画面替换原画面</label>`}
 <div class="plan-buttons"><button type="button" data-cancel>返回</button><button type="submit" class="primary">${adding ? '记录并继续' : '保存修改'}</button></div>
 ${adding ? '' : '<button type="button" class="drop-step" data-remove>删除这一步</button>'}</form>`,
    );
    find('#prompt').focus();
    click('[data-cancel]', () => list(i));
    click('[data-remove]', () => {
      modal(
        '删除步骤',
        `<p>删除第 ${i + 1} 步「${encode(entry.prompt)}」？已保存的其他课件不受影响。</p><div class="plan-buttons"><button data-back>取消</button><button class="danger" data-delete>确认删除</button></div>`,
      );
      click('[data-back]', () => edit(i));
      click('[data-delete]', () => {
        apply(
          plan.filter((_, j) => j !== i),
          active === i ? undefined : active > i ? active - 1 : active,
        );
        list();
      });
    });
    find('form').onsubmit = (e) => {
      e.preventDefault();
      const prompt = find('#prompt').value.trim();
      if (!prompt) {
        find('#prompt').focus();
        return;
      }
      const item = {
        prompt,
        hint: find('#hint').value.trim(),
        frame: adding || find('#replace').checked ? frame : entry.frame,
      };
      if (adding) {
        apply([...plan, item], plan.length);
        close();
      } else {
        apply(
          plan.map((p, j) => (i === j ? item : p)),
          active,
        );
        list(i);
      }
    };
  }
  list(active);
}
