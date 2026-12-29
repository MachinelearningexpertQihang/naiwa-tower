#!/bin/bash
# 收集用到的字，裁三套字体。改了文案要重跑
cd "$(dirname "$0")/.."; T=$(mktemp); mkdir -p fonts; cat index.html cases.js core.js game.js verdict.js net.js snd.js follow.js bili.js > $T
python3 -c "print(''.join(map(chr,range(32,127))))" >> $T
N=/usr/share/fonts/opentype/noto
for q in "NotoSansCJK-Black.ttc JM" "NotoSerifCJK-Black.ttc JS" "NotoSansCJK-Bold.ttc JB"; do set -- $q; pyftsubset $N/$1 --font-number=2 --text-file=$T --flavor=woff --layout-features='' --output-file=fonts/$2.woff; done
printf "@font-face{font-family:'JM';src:url(fonts/JM.woff);font-weight:900}@font-face{font-family:'JS';src:url(fonts/JS.woff);font-weight:900}@font-face{font-family:'JB';src:url(fonts/JB.woff);font-weight:700}" > fonts.css; ls -la fonts
