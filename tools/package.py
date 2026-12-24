from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
from json import loads
import subprocess
count=int(subprocess.check_output(['node','--input-type=module','-e',"import { scenes } from './src/catalog.js'; console.log(scenes.length)"]))
p=Path.cwd();d=p/'dist';ver=loads((p/'package.json').read_text('utf8'))['version'];stem='知途探境 · 3D 互动 v'+ver
for line in (d/'SHA256.txt').read_text('utf8').splitlines():
 checksum,f=line.split('  ',1);assert sha256((d/f).read_bytes()).hexdigest()==checksum
assert (d/(stem+'.html')).read_bytes()==(p/'index.html').read_bytes()
for name,folder,files in [('教师包',d,[f for f in d.rglob('*') if f.is_file()]),('源码快照',p,[f for f in p.iterdir() if f.is_file() and f.suffix!='.zip']+[f for x in ['tools','assets','src','docs'] for f in (p/x).rglob('*') if f.is_file()]+[d/'教师使用指南.txt'])]:
 path=p/(stem+'-'+name+'.zip')
 with ZipFile(path,'w',ZIP_DEFLATED,compresslevel=8) as z:
  for f in files: z.write(f,(stem+'/'+str(f.relative_to(folder))).replace('\\','/'))
 with ZipFile(path) as z:
  assert z.testzip() is None
  if name=='教师包': assert len([n for n in z.namelist() if n.endswith('.html')])==1+count
  print(path.name, len(files), path.stat().st_size)
