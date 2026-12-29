import assert from 'node:assert/strict';
import { browse } from './browser.mjs';
const { p, b, errors } = await browse();
try {
  const counts = await p.evaluate(async () => {
    const output = { zh: 0, en: 0 };
    const audio = new AudioContext();
    const list = JSON.parse(document.getElementById('curriculum').textContent);
    const registry = { zh: window.zhituDefinitions.zh().models, en: window.zhituDefinitions.en().models };
    const receive = window.zhituAsset;
    try {
      for (const { key, code, sound } of list.filter((d) => d.sound)) {
        const m = registry[code][key];
        const meta = (m.dialog || m.readingSet).voice;
        const clips = await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          window.zhituAsset = (name, data) => {
            script.remove();
            name === `${code}/${key}.voice` ? resolve(data) : reject(Error(name));
          };
          script.src = `assets/curriculum/${code}/${key}.voice.js`;
          script.onerror = () => reject(Error(key));
          document.body.append(script);
        });
        if (clips.length !== sound || m.artRows.length !== sound) throw Error(key);
        for (const [i, src] of clips.entries()) {
          const raw = Uint8Array.from(atob(src.split(',')[1]), (c) => c.charCodeAt(0));
          const data = await audio.decodeAudioData(raw.buffer);
          if (
            data.duration <= 0.15 ||
            Math.abs(data.duration - meta[i].ms / 1000) > 0.35 ||
            !data.getChannelData(0).some((n) => Math.abs(n) > 0.001)
          )
            throw Error(key + '/' + i + ' ' + data.duration + ' ' + meta[i].ms);
          output[code]++;
        }
      }
    } finally {
      window.zhituAsset = receive;
      await audio.close();
    }
    return output;
  });
  assert.deepEqual(counts, { zh: 189, en: 300 });
  assert.deepEqual(errors, []);
  console.log('朗读条数、解码、波形和时长检查通过', counts);
} finally {
  await b.close();
}
