"""Back up the editable application locally or package a clean, original-only build."""
import argparse
from hashlib import sha256
from json import loads
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED

project = Path(__file__).resolve().parents[1]
dist = project / 'dist'
version = loads((project / 'package.json').read_text('utf8'))['version']
stem = '知途课堂 v' + version
private = project / 'src' / 'seven'
compiled = project / 'assets' / 'curriculum'


def has_teaching_material(html):
    # Export code contains a template for writing the curriculum node, even on the clean page.
    # Only check real definitions, compiled resources and private attribution, not template strings.
    return any(marker in html for marker in (
        b'<script id="definitions-', b'"projectFiles":true', b'id="resource-index"',
        b'<script type="application/json" id="curriculum">[{',
        '个人自用与非商业教学许可 1.0'.encode('utf8'),
    ))


def sources():
    for name in ('README.md', 'RELEASING.md', 'CHANGELOG.md', '.gitignore', '.gitattributes',
                 'package.json', 'package-lock.json', 'index.html'):
        yield project / name
    for name in ('tools', 'assets', 'src', 'docs'):
        for f in sorted((project / name).rglob('*')):
            if f.is_file() and '__pycache__' not in f.parts and f.suffix not in {'.tmp', '.log', '.pyc'}:
                yield f
    yield dist / '教师使用指南.txt'


def check_personal(archive):
    paths = [n.removeprefix(stem + '/') for n in archive.namelist()]
    assert len(set(paths)) == len(paths)
    assert not any(p.startswith(('七科课堂/', 'checks/', 'archive/', 'node_modules/', '.git/')) for p in paths)
    assert {'index.html', 'src/seven/LICENSE', 'src/seven/THIRD_PARTY_NOTICES.txt', 'src/course-scene.js',
            'src/curriculum.js', 'tools/seven.mjs', 'dist/教师使用指南.txt'}.issubset(paths)
    for folder, ext, count in [('src/seven/source/', '.blend', 46), ('src/seven/source/', '.mp3', 489),
                               ('src/seven/illustrations/透明插图/', '.png', 550), ('src/seven/subjects/', '.webp', 550),
                               ('assets/curriculum/', '.voice.js', 100), ('assets/curriculum/', '.glb.js', 408)]:
        actual = sum(p.startswith(folder) and p.endswith(ext) for p in paths)
        assert actual == count, (folder, ext, actual, count)
    index = archive.read(stem + '/index.html')
    assert b'id="curriculum"' in index and b'"projectFiles":true' in index
    assert index.count(b'<script id="definitions-') == 7
    assert index == (project / 'index.html').read_bytes()


def package(name, root, files, personal=False):
    target = project / (stem + '-' + name + '.zip')
    temp = target.with_suffix('.zip.tmp')
    with ZipFile(temp, 'w', ZIP_DEFLATED, compresslevel=2 if personal else 8) as archive:
        for f in files:
            rel = f.relative_to(root).as_posix()
            if not personal and (f.is_relative_to(private) or f.is_relative_to(compiled)):
                raise ValueError('本机教学资料只能与完整自用项目一起备份')
            method = ZIP_STORED if personal and f.suffix.lower() in {'.mp3', '.png', '.webp', '.jpg'} else ZIP_DEFLATED
            archive.write(f, stem + '/' + rel, compress_type=method)
    print('校验备份文件', target.name, flush=True)
    with ZipFile(temp) as archive:
        bad = archive.testzip()
        if bad:
            raise ValueError('文件损坏 ' + bad)
        names = archive.namelist()
        if personal:
            check_personal(archive)
        elif name == '教师包':
            count = int(subprocess.check_output(['node', '--input-type=module', '-e',
                "import { scenes } from './src/catalog.js'; console.log(scenes.length)"], cwd=project))
            assert sum(n.endswith('.html') for n in names) == 1 + count
    temp.replace(target)
    print(target.name, len(names), target.stat().st_size, flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--local-seven', action='store_true', help='明确要求生成完整自用项目备份')
    args = parser.parse_args()
    index = (project / 'index.html').read_bytes()
    integrated = has_teaching_material(index)
    if args.local_seven or integrated or private.exists() or compiled.exists():
        if not integrated or not compiled.is_dir() or not (private / 'LICENSE').is_file():
            parser.error('本机教学资料不完整，请检查 src/seven 并运行 npm run build')
        package('完整项目（自用）', project, sources(), True)
    else:
        listed = set()
        for line in (dist / 'SHA256.txt').read_text('utf8').splitlines():
            checksum, file = line.split('  ', 1)
            path = dist / file
            assert path.is_file() and path.resolve().is_relative_to(dist.resolve())
            listed.add(path)
            assert sha256(path.read_bytes()).hexdigest() == checksum
            if path.suffix == '.html' and has_teaching_material(path.read_bytes()):
                parser.error('请清除旧的本机版构建产物并重新验证')
        assert (dist / (stem + '.html')).read_bytes() == index
        listed.add(dist / 'SHA256.txt')
        package('教师包', dist, sorted(listed))
        package('源码快照', project, sources())
