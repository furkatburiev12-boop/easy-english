from pathlib import Path
import base64,hashlib,json,re,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==304 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
i=s.index('<defs>\n<linearGradient id="wing285"')
j=s.index('</defs>',i)+7
defs=s[i:j]
i=s.index('<g id="plane285"')
j=s.index('</g>',i)+4
plane=s[i:j]
# Reuse the approved 3D plane from startup. The header logo is transparent and frameless.
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="77 18 167 156">'+defs+'<path fill="url(#star302)" d="M102 22Q104 33 115 35Q104 37 102 48Q100 37 89 35Q100 33 102 22Z"/>'+plane+'</svg>'
asset=base64.b64encode(svg.encode()).decode()
pat=r'header b\.brand277::before\{[^}]*\}'
rules=re.findall(pat,s)
assert len(rules)==1 and 'data:image/png;base64,' in rules[0]
old=rules[0]
new='''header b.brand277::before{
 content:""!important;
 border:0!important;
 outline:none;
 border-radius:0;
 box-shadow:none!important;
 background:transparent url("data:image/svg+xml;base64,'''+asset+'''") center/contain no-repeat!important;
 filter:drop-shadow(0 2px 2px #19083d99);
}'''
s=s.replace(old,new,1)
assert s.count('Easy English 30.4')==3
s=s.replace('Easy English 30.4','Easy English 30.6')
assert s.replace(new,old,1).replace('Easy English 30.6','Easy English 30.4').encode()==raw
b=s.encode()
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(b)
m.update(revision=306,sha256=hashlib.sha256(b).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
print('Header icon only: transparent 3D airplane and sparkle, no box; remaining app byte-verified.')
