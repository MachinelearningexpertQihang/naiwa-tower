#!/bin/bash
# 只裁用到的字。改了文案要重跑
cd "$(dirname "$0")/.."; T=$(mktemp); cat index.html glyph.js num.js game.js view.js net.js bili.js follow.js > $T; echo '0123456789.,+-×%/⁰¹²³⁴⁵⁶⁷⁸⁹？★' >> $T
for p in Black:yzb Bold:yzs; do pyftsubset /usr/share/fonts/opentype/noto/NotoSansCJK-${p%%:*}.ttc --font-number=2 --text-file=$T --flavor=woff --layout-features='' --output-file=${p##*:}.woff; done; ls -la *.woff
