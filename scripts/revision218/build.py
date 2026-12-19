#!/usr/bin/env python3
"""Build revision 218 from the verified revision 217 lesson release."""
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

base, out = map(Path, sys.argv[1:3])
manifest = json.loads((base / "lessons.json").read_text())
original = (base / "lessons.html").read_bytes()
if manifest["revision"] != 217:
    raise SystemExit(f"Expected revision 217, found {manifest['revision']}; refusing to overwrite another revision")
assert hashlib.sha256(original).hexdigest() == manifest["sha256"], "Base content checksum mismatch"
source = original.decode("utf-8")
assert "Easy English 21.7" in source, "Unexpected base version"
assert source.count("const ready206=") == 1, "Vocabulary readiness marker not unique"
assert source.count("const ex206=") == 1, "Vocabulary dictionary marker not unique"
assert "const data=" in source and "const units=" in source
maps = re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=', source, re.S)
assert maps and hashlib.sha256((maps[1] + maps[2]).encode()).hexdigest() == manifest["audio"], "Audio fingerprint mismatch"
pairs = json.loads((Path(__file__).parent / "c1-examples.json").read_text())
assert len(pairs) == 45
assert all(len(p) == 2 and all(len(x) == 3 and all(isinstance(t, str) and t.strip() for t in x) for x in p) for p in pairs.values())
assert all(all(w in x[0].lower() for x in p) and p[0][0] != p[1][0] for w, p in pairs.items())
data = source[source.index("const data="):source.index("const units=")]
dictionaries = source[source.index("const ex206="):source.index("const ready206=")]
addition = "\n{const valid218=x=>Array.isArray(x)&&x.length===3&&x.every(y=>typeof y==='string'&&y.trim());for(const [w,p] of Object.entries(" + json.dumps(pairs, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ")){if(!valid218(ex206[w]))ex206[w]=p[0];if(!valid218(second207[w]))second207[w]=p[1]}}\n"
audit = r"""
const levels=[0,12,32,52,72,92];
const words=(start,end)=>data.slice(start,end).flatMap(u=>u[1].split(';').map(x=>x.split('|')[0].toLowerCase()));
const valid=x=>Array.isArray(x)&&x.length===3&&x.every(y=>typeof y==='string'&&y.trim());
const ready=w=>valid(ex206[w])&&valid(second207[w]);
const counts=()=>levels.slice(0,-1).map((start,i)=>{const ws=words(start,levels[i+1]);return [ws.length,ws.filter(ready).length]});
const before=counts();
const missing=[...new Set(words(72,92).filter(w=>!ready(w)))].sort();
if(JSON.stringify(missing)!==JSON.stringify(Object.keys(pairs218).sort()))throw new Error('C1 missing entries do not match the supplied examples');
const prior=Object.fromEntries(Object.keys(ex206).filter(w=>ready(w)).map(w=>[w,JSON.stringify([ex206[w],second207[w]])]));
"""
finish = r"""
const after=counts();
if(after[0][0]!==326||after[0][1]!==326||after[1][0]!==273||after[1][1]!==273||after[2][0]!==217||after[2][1]!==217||after[3][0]!==210||after[3][1]!==210||after[4][0]!==231||after[4][1]!==231)throw new Error('A1 through C1 incomplete: '+JSON.stringify(after));
for(const [w,p] of Object.entries(prior))if(JSON.stringify([ex206[w],second207[w]])!==p)throw new Error('Existing example changed: '+w);
if(after.some(([n,c],i)=>n!==before[i][0]||c<before[i][1]))throw new Error('Vocabulary regression');
console.log(JSON.stringify({before,after,added:missing.length}));
"""
updated = source.replace("const ready206=", addition + "const ready206=", 1).replace("Easy English 21.7", "Easy English 21.8")
assert len(updated.encode()) < 4_000_000, "Update exceeds Android size limit"
with tempfile.TemporaryDirectory() as tmp:
    f = Path(tmp) / "audit.js"
    f.write_text(data + "\n" + dictionaries + "\nconst pairs218=" + json.dumps(pairs, ensure_ascii=False) + ";\n" + audit + addition + finish)
    subprocess.run(["node", str(f)], check=True)
    for i, script in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>", updated, re.S)):
        f = Path(tmp) / f"script-{i}.js"
        f.write_text(script)
        subprocess.run(["node", "--check", str(f)], check=True)
out.mkdir(parents=True, exist_ok=True)
payload = updated.encode()
(out / "lessons.html").write_bytes(payload)
manifest.update(revision=218, sha256=hashlib.sha256(payload).hexdigest())
(out / "lessons.json").write_text(json.dumps(manifest, separators=(",", ":")))
print(f"Revision 218 ready: {len(payload):,} bytes; audio unchanged")
