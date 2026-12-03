# 奶蛙之塔 6.0 宣传片

- `naiwa-tower-6.0-trailer.mp4`：30 秒横屏，1920×1080，30 帧，配乐是游戏里的塔顶曲
- `trailer-cover.jpg`：封面帧
- `source/trailer.html`：宣传片的画面，每一帧都由 `renderAt(t)` 按时间画出来
- `source/render.js`：逐帧截图的脚本（需要 Playwright；素材放在同一个文件夹下的 web/ 里）

做法参考了 mg-styles-15 的思路：网页逐帧渲染 + ffmpeg 合成。素材全部来自游戏本身。

# 奶蛙推币机 宣传片

- `naiwa-pusher-trailer.mp4`：25 秒横屏，1920×1080，30 帧，电影预告片式快剪，没有台词
- `naiwa-pusher-trailer-cover.jpg`：封面帧（片名）
- `source/pusher/cine.cjs`：用真游戏逐帧录画面（游戏地址带宣传片模式，镜头、事件、字幕都按时间表走）
- `source/pusher/audio.cjs`：配乐和音效离线渲染：录画面时记下的游戏音效原样重放，再叠一条 128 拍的配乐

段落：一枚硬币（黑暗里落下的金币）→ 一台机器（通电、灯一盏盏亮起）→ 投币、成片掉落、奶马冲撞、功夫奶蛙一掌、特殊币下雨 → 一次心跳（老虎机「就差一个」）→ 大奖：金奶蛙升起、币雨倾泻 → 片名「奶蛙推币机 · 推到停不下来」
