python3 - <<'PY'
import re, subprocess
from pathlib import Path
p=Path('android-build/app/src/main/assets/index.html')
s=p.read_text().replace('Easy English 20.1','Easy English 20.2')
p.write_text(s)
for i, script in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S)):
    f=Path('/tmp/easy-script-'+str(i)+'.js')
    f.write_text(script)
    subprocess.run(['node','--check',str(f)],check=True)
PY
sed -i 's/versionCode 201/versionCode 202/; s/versionName "20.1"/versionName "20.2"/' android-build/app/build.gradle
