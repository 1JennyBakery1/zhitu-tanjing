// Each registered scene has a single serializable value vector. This includes hidden positions,
// such as the nine columns in the projection model and revealed lines in a reading exercise.
export const dataById = new Map();
const names = { variant: '朗读模式', line: '当前句', open: '已揭示' };
export function paramLabel(model, field) {
  if (model.id === 'lever') return (['l', 'a'].includes(field.key) ? '左侧' : '右侧') + field.label;
  return names[field.key] && model.artRows ? names[field.key] : field.label;
}
export function choices(d, i, values, show = true) {
  const field = d.model.params[i];
  if (d.key !== 'cellMap' || field.key !== 'focus') return field.options;
  const animal = values[0] === 1;
  return field.options
    .slice(0, animal ? 7 : 10)
    .map(([id]) => [id, show ? field.options[animal && id >= 4 ? id + 3 : id][1] : '结构 ' + (id + 1)]);
}
export function descriptionOf(d, values, i) {
  const [label, , , , , unit] = d.controls[i];
  const v = values[i];
  const option = d.model && choices(d, i, values)?.find(([n]) => n === v);
  if (d.sound && i === 0) return d.sets[v][0];
  if (d.sound && i === 1) return `第 ${v + 1} 句`;
  return label + ' ' + (option?.[1] ?? `${v}${unit}`);
}
export function parameters(d, values) {
  return Object.fromEntries(d.model.params.map(({ key }, i) => [key, values[i]]));
}
export function updatedValues(d, values, patch) {
  const params = parameters(d, values);
  // Animal cells do not have the three plant-only structures between cytoplasm and ER.
  if (
    d.key === 'cellMap' &&
    patch.type != null &&
    patch.type !== params.type &&
    patch.focus == null &&
    params.focus >= 4
  )
    patch = { ...patch, focus: params.type ? params.focus + 3 : params.focus >= 7 ? params.focus - 3 : 0 };
  for (const q of d.model.params) {
    const next = patch[q.key];
    if (!Number.isFinite(next)) continue;
    if (q.options) {
      if (q.options.some(([n]) => n === next)) params[q.key] = next;
    } else {
      const snapped = q.min + Math.round((next - q.min) / q.step) * q.step;
      params[q.key] = Number(Math.max(q.min, Math.min(q.max, snapped)).toFixed(6));
    }
  }
  if (d.key === 'cellMap' && params.type && params.focus > 6) params.focus = 0;
  if (d.model.gallery) d.sync(d.key, params, patch);
  return d.model.params.map((q) => params[q.key]);
}
export function lessonReadings(d, values, t) {
  return d.model
    .read(parameters(d, values), t)
    .map(([name, value, unit]) => [String(name), String(value) + (unit ? ' ' + unit : '')]);
}
export function duration(d, values) {
  return d.model?.duration ? Math.max(0, Number(d.model.duration(parameters(d, values))) || 0) : 0;
}
export function curriculum(items, definitions = globalThis.zhituDefinitions) {
  if (!items) {
    const index = globalThis.document?.getElementById('curriculum');
    if (!index) return [];
    items = JSON.parse(index.textContent);
  }
  const groups = new Map();
  return items.map((row) => {
    const { id, code, key } = row;
    if (!groups.has(code)) groups.set(code, definitions[code]());
    const { models, sync } = groups.get(code),
      model = models[key];
    const presets = model.presets.map(([name, p]) => [name, model.params.map((q) => p[q.key])]);
    const controls = model.params.map((q, i) => {
      const options = q.options?.map(([v]) => v);
      return [
        paramLabel(model, q),
        options ? Math.min(...options) : q.min,
        options ? Math.max(...options) : q.max,
        q.step || 1,
        presets[0][1][i],
        q.unit || '',
      ];
    });
    const [question, choices, answer, why] = model.quiz;
    const quizzes = [{ question, choices, answer, why }];
    if (model.extraQuiz) quizzes.push(model.extraQuiz);
    const sets = presets.map(([name], i) => [name, i]);
    const d = {
      ...row,
      model,
      sync,
      presets,
      controls,
      sets,
      quizzes,
      introduced: '0.6.0',
      plate: [
        'cellMap',
        'waterCell',
        'leafCarbon',
        'lightBalance',
        'rainSlope',
        'snowLine',
        'waterBalance',
        'contour',
        'profile',
      ].includes(key),
      layers: row.sound
        ? ['突出关键词', code === 'en' ? '显示中文译文' : '显示批注', '显示操作提示']
        : [model.toggle || '显示标注', '显示读数', '显示操作提示'],
      hint: model.hint || model.tags,
      question: model.question,
      answer: model.conclusion || why,
      note: model.formula || model.conclusion,
      demo: row.sound ? '逐句朗读' : model.duration ? '实验进度' : '轮播预设',
      span: 6.4,
      view: model.gallery?.view || model.readingSet?.view || [0.35, 0.24, 1],
      steps: model.steps.map((prompt, i) => [prompt, presets[Math.min(i, presets.length - 1)][1]]),
    };
    dataById.set(id, d);
    return d;
  });
}
