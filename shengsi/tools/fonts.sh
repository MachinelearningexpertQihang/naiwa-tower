#!/bin/bash
# 从所有 js 里收集用到的字，裁三套字体：特粗黑体 yzb（标题、按钮）、粗黑体 yzs（正文）、宋体 yzm（海图）。改了文案要重跑
cd "$(dirname "$0")/.."; T=$(mktemp); cat index.html $(grep -o "src/[a-z0-9_]*.js" index.html) > $T
f(){ N=$(fc-list | grep -i "$1" | head -1 | cut -d: -f1); pyftsubset "$N" --font-number=2 --text-file=$T --flavor=woff --layout-features='' --output-file=assets/font/$2.woff; }
f NotoSansCJK-Black yzb; f NotoSansCJK-Bold yzs; f NotoSerifCJK-Black yzm; ls -la assets/font/yz*
