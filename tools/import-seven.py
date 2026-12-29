"""Import the three original 4.0 archives into the local source tree, without running their build scripts."""
from base64 import b64decode
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
import argparse
import json
import re

# Checksums published in AI-jiaoju/downloads/SHA256SUMS.txt for v4.0.0.
DIGESTS = {
    'Subjects': '0a494a90c5e93fa3553e582ff1271f909a942a3468c9a31d1ab46527f595b9c1',
    'Illustrations': '786353518f046054ef60fcae830c8297a141d720f6ca4a28c772b896f6b57182',
    'Source-Blender': 'ec6c3dc357034bfce617447897b38fa87839dfabdfb19bdfab291d29692b3c44',
}
ROOT = Path(__file__).resolve().parents[1] / 'src' / 'seven'


def verify(path, expected):
    digest = sha256()
    with path.open('rb') as f:
        while block := f.read(1024 * 1024):
            digest.update(block)
    if digest.hexdigest() != expected:
        raise ValueError(f'{path.name} 与作者公布的文件校验值不符')


def write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content if isinstance(content, bytes) else content.encode('utf-8'))


def embedded(data, key):
    marker = f'<script type="application/json" id="{key}">'.encode()
    start = data.index(marker) + len(marker)
    return json.loads(data[start:data.index(b'</script>', start)])


def split_lesson(folder, html):
    # Preserve script order and attributes. The classroom exporter also reads these nodes.
    script = re.compile(rb'(<script\b[^>]*>)(.*?)(</script>)', re.S)
    index = 0
    def extract(match):
        nonlocal index
        tag, body, end = match.groups()
        if not body or b'id="initial"' in tag:
            return match[0]
        index += 1
        name = re.search(rb'(?:data-model|id)="([\w -]+)"', tag)
        label = name[1].decode().replace(' ', '-') if name else 'common'
        section = 'models' if b'data-model=' in tag else 'runtime'
        ext = 'json' if b'application/json' in tag else 'js'
        part = f'{section}/{index:03d}-{label}.{ext}'
        write(folder / part, body)
        return tag + f'<!--zhitu:{part}-->'.encode() + end
    layout = script.sub(extract, html)
    if index < 5 or b'<!--zhitu:runtime/' not in layout:
        raise ValueError(f'未找到课堂源码 {folder}')
    write(folder / 'layout.html', layout)


def collect(archives):
    with ZipFile(archives['Source-Blender']) as z:
        z.extractall(ROOT)
    with ZipFile(archives['Illustrations']) as z:
        index = next(n for n in z.namelist() if n.endswith('/插图检索.html'))
        images = {(x['k'], x['id']): x for x in embedded(z.read(index), 'library')['items']}
        for n in z.namelist():
            if not n.endswith('/'):
                write(ROOT / 'illustrations' / n.split('/', 1)[1], z.read(n))
    with ZipFile(archives['Subjects']) as z:
        for n in z.namelist():
            if n.count('/') == 1 and not n.endswith('/'):
                write(ROOT / n.split('/', 1)[1], z.read(n))
            if not n.endswith('/教具目录.html'):
                continue
            (code, subject), = embedded(z.read(n), 'catalog').items()
            folder = ROOT / 'subjects' / code
            split_lesson(folder, z.read(n.rsplit('/', 1)[0] + '/index.html'))
            for model in subject['models']:
                key = model['id']
                image = images.pop((code, key))
                if image['title'] != model['name'] or image['subject'] != subject['subject']:
                    raise ValueError(f'课堂与插图不对应 {code}/{key}')
                model.update(png=image['png'], blend=image['src'], scene=image['stage'])
                data = model.pop('art').removeprefix('data:image/webp;base64,')
                write(folder / 'thumbs' / (key + '.webp'), b64decode(data, validate=True))
            write(folder / 'catalog.json', json.dumps(subject, ensure_ascii=False, indent=2) + '\n')
            print(code, subject['subject'], len(subject['models']), flush=True)
    if images:
        raise ValueError('有未匹配的插图')
    write(ROOT / 'README.md', '''# 知途课堂 · 七科教材源码

来自赛博老爸（@cyberdaddyleo）的 [AI-jiaoju 4.0](https://github.com/cyberdaddyleo/AI-jiaoju/releases/tag/v4.0.0)。保留 [原许可](LICENSE) 和 [第三方声明](THIRD_PARTY_NOTICES.txt)，限个人自用和非商业教学，未经另行授权请勿公开分发或商用。

- `subjects` 下的 `zh / math / en / phy / chem / bio / geo` 分别对应语文、数学、英语、物理、化学、生物和地理。每科的 `catalog.json` 定义可搜索课题、学段、分组、插图与模型位置，`thumbs` 存放卡片预览。
- 每科 `models` 里是教具脚本，`runtime` 包含共用逻辑、练习、课堂编辑器与三维数据。`layout.html` 仅记录上游原始结构。知途课堂的 `tools/seven.mjs` 从中提取学科数据和计算逻辑。日常修改后在项目根目录执行 `npm run build:dev` 更新原首页，执行 `npm run build` 同步重建离线文件。
- `illustrations` 内含 550 张原始透明 PNG。`source` 保留全部上游开发工程、音频、模型、场景索引和构建说明。知途工作台直接使用其中的场景与交互代码。修改建模工程后请按 `source/说明.md` 重新生成分科资料。
- `tools/import-seven.py` 只用于首次导入。重建时直接编译当前源码，避免覆盖已做的课程修改。
''')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path, help='存放上游三个原版 ZIP 的文件夹')
    opts = parser.parse_args()
    archives = {k: opts.directory / f'AI-jiaoju-4.0-{k}.zip' for k in DIGESTS}
    for k, path in archives.items():
        verify(path, DIGESTS[k])
    if ROOT.exists() and any(ROOT.iterdir()):
        parser.error('src/seven 已有文件。为避免覆盖修改，重新导入前请先另存现有源码。')
    collect(archives)
