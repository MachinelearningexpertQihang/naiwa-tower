#!/bin/bash
# 百度截首帧工具用的浏览器入口。和 Playwright 一样的启动参数，环境自带的外壳会把沙箱重新打开，网页照样关在沙箱里
exec /opt/pw-browsers/chromium --no-sandbox --use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist "$@"
