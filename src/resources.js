// Classic data scripts also work when index.html is opened directly from disk (file:).
// Only the compressed mesh or speech requested by the current scene is read.
const pending = new Map();
function request(url, key) {
  if (pending.has(key)) return pending.get(key).promise;
  let resolve, reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  const script = document.createElement('script');
  const finish = (data) => {
    if (!pending.delete(key)) return;
    script.remove();
    if (data) resolve(data);
    else reject(new Error('未能加载本地资料 ' + key));
  };
  pending.set(key, { promise, finish });
  script.onerror = script.onload = () => finish(null);
  script.src = url;
  document.body.append(script);
  return promise;
}
globalThis.zhituAsset = (key, data) => pending.get(key)?.finish(data);
export function resources(def, media) {
  const entries = Object.create(null);
  const jobs = new Map();
  async function asset(file) {
    if (!/^[\w-]+\.(glb|voice)$/.test(file)) throw new Error('未知资源类型');
    if (media.data) {
      if (!Object.hasOwn(media.data, file)) throw new Error('单课缺少资源 ' + file);
      return media.data[file];
    }
    if (!jobs.has(file)) {
      const key = def.code + '/' + file;
      const inline = document.getElementById('asset-' + key);
      const data = inline
        ? Promise.resolve(JSON.parse(inline.textContent))
        : globalThis.zhituLibrary?.active
          ? globalThis.zhituLibrary.asset(key)
          : request('assets/curriculum/' + key + '.js', key);
      jobs.set(
        file,
        data.then((value) => (entries[file] = value)),
      );
    }
    return jobs.get(file);
  }
  const voices = () => asset(def.key + '.voice');
  return {
    asset,
    voices,
    async collect() {
      if (def.sound) await voices();
      await Promise.all(jobs.values());
      return media.data || entries;
    },
  };
}
