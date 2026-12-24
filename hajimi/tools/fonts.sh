#!/bin/bash
# 收集用到的字，裁一套特粗黑体。改了文案要重跑
cd "$(dirname "$0")/.."; T=$(mktemp); cat index.html $(ls *.js | grep -v "three\|hits\|sfx\|vox\|follow") 2>/dev/null | grep -v '^window.__' > $T; sed -i 's/[A-Za-z0-9+\/=]\{400,\}//g' $T
python3 -c "print(''.join(map(chr,range(32,127))))" >> $T
pyftsubset /usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc --font-number=2 --text-file=$T --flavor=woff --layout-features='' --output-file=assets/hjm.woff; ls -la assets
