// The public page can use an exact, independently built personal copy. Never parse an imported
// HTML document into the DOM. The executable regions are pinned separately and checked at every
// start. Compressed models and voice data are read as JSON only, one asset at a time.
import approved from './approved-library.json';

const database = 'zhitu-ketang.library',
  key = 'personal';
const root = document.getElementById('root');
const cache = (globalThis.zhituLibrary = { size: approved.size, active: false, install, remove });
const invalid = () =>
  new Error(`教材校验未通过，请使用未改动的「知途课堂 v${approved.version}.html」七科完整文件。`);

function access(method, value) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(database, 1);
    open.onupgradeneeded = () => open.result.createObjectStore('books');
    open.onerror = () => reject(open.error);
    open.onblocked = () => reject(new Error('请关闭其他窗口后重试。'));
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction('books', method === 'get' ? 'readonly' : 'readwrite');
        const store = tx.objectStore('books');
        const request = method === 'put' ? store.put(value, key) : store[method](key);
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error || new Error('浏览器未能写入教材。'));
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}
async function verified(blob, wanted) {
  if (!globalThis.crypto?.subtle)
    throw Error('当前浏览器无法校验教材，请使用 HTTPS 网站或直接打开离线文件。');
  const bytes = await blob.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('');
  if (hex !== wanted) throw invalid();
  return bytes;
}
async function install(file) {
  if (file.size !== approved.size) throw invalid();
  const bytes = await verified(file, approved.sha256);
  try {
    await access('put', new Blob([bytes]));
  } catch {
    throw Error('保存失败，请允许网站保存本机数据并检查剩余空间。也可直接打开七科离线文件。');
  }
  location.reload();
}
async function remove() {
  await access('delete');
  location.reload();
}
function readBlock(text, id) {
  const tag = ` id="${id}">`;
  const at = text.indexOf(tag),
    end = text.indexOf('</script>', at + tag.length);
  if (at === -1 || end === -1) throw invalid();
  return text.slice(at + tag.length, end);
}
function addBlock(id, text, type = 'text/javascript') {
  const node = document.createElement('script');
  node.type = type;
  node.id = id;
  node.textContent = text;
  document.body.append(node);
}
async function activate(file) {
  if (!(file instanceof Blob) || file.size !== approved.size) throw invalid();
  root.innerHTML = '<div role="status" style="padding:2rem;text-align:center">正在载入本机教材…</div>';
  const [headEnd, headHash] = approved.header,
    [tailAt, tailHash] = approved.footer;
  const read = async (blob, hash) => new TextDecoder().decode(await verified(blob, hash));
  const [head, tail] = await Promise.all([
    read(file.slice(0, headEnd), headHash),
    read(file.slice(tailAt), tailHash),
  ]);
  const ranges = JSON.parse(readBlock(tail, 'resource-index'));
  const bundle = readBlock(tail, 'bundle');
  const subjects = ['zh', 'math', 'en', 'phy', 'chem', 'bio', 'geo'].map((code) => 'definitions-' + code);
  const blocks = Object.fromEntries(
    ['media', 'credits', 'curriculum', ...subjects].map((id) => [id, readBlock(head, id)]),
  );
  cache.asset = async (name) => {
    if (!Object.hasOwn(ranges, name)) throw invalid();
    const [start, size, hash] = ranges[name];
    return JSON.parse(await read(file.slice(start, start + size), hash));
  };
  document.getElementById('media').textContent = blocks.media;
  document.getElementById('credits').textContent = blocks.credits;
  addBlock('curriculum', blocks.curriculum, 'application/json');
  for (const id of subjects) addBlock(id, blocks[id]);
  cache.active = true;
  return bundle;
}
async function start() {
  const embedded = document.getElementById('embedded');
  let code = embedded.textContent;
  embedded.remove();
  // Restricted profiles may disable IndexedDB. The built-in lessons never require it.
  const stored = await access('get').catch(() => null);
  if (stored) {
    try {
      code = await activate(stored);
    } catch {
      cache.warning = '已保留课件和收藏。请在「我的课件 → 导入课件」重新选择匹配本版的完整教材。';
    }
  }
  addBlock('bundle', code);
}
start();
