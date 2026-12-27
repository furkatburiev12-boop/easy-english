"""Fail the candidate build if a native arm64 library is not 16 KiB ELF aligned."""
import subprocess,sys,tempfile,zipfile
from pathlib import Path
p=Path(sys.argv[1])
with zipfile.ZipFile(p) as z,tempfile.TemporaryDirectory() as d:
    libs=[name for name in z.namelist() if '/lib/arm64-v8a/' in '/'+name and name.endswith('.so')]
    assert libs, 'No arm64 native libraries'
    assert any('libvosk.so' in n for n in libs), 'Offline recognition native engine missing'
    bad=[]
    for name in libs:
        so=Path(d)/Path(name).name
        so.write_bytes(z.read(name))
        out=subprocess.check_output(['readelf','-lW',str(so)],text=True)
        loads=[line.split() for line in out.splitlines() if line.strip().startswith('LOAD ')]
        assert loads,name
        aligned=all(int(x[-1],16)>=16384 and (int(x[1],16)-int(x[2],16))%16384==0 for x in loads)
        print(name, '16K aligned' if aligned else 'NOT aligned')
        if not aligned:bad.append(name)
    if bad:raise SystemExit('16 KB compatibility failure: '+', '.join(bad))
