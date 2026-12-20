#!/usr/bin/env python3
"""Generate IPA transcriptions for all new C1 entries using eSpeak NG."""
import json,re,subprocess,sys
from pathlib import Path
here=Path(__file__).parent
words=[line.split("|")[1] for i in range(72,92) for line in (here/f"topic{i}.txt").read_text().splitlines() if line.strip()]
assert len(words)==len({w.lower() for w in words})==1569
result={}
for w in words:
    value=subprocess.check_output(["espeak-ng","-q","--ipa","-v","en-gb",w],text=True).strip()
    value=re.sub(r"\s+"," ",value.replace("_","").replace("\u200d","").replace("\u200c","")).strip()
    assert 1<len(value)<250 and not any(ch.isdigit() for ch in value),(w,value)
    result[w.lower()]=value
out=Path(sys.argv[1]);out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(json.dumps(result,ensure_ascii=False,separators=(",",":")))
print(f"Generated {len(result)} IPA transcriptions.")
