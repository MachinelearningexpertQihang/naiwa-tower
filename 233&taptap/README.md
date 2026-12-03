# 233 & TapTap 安装包（五个游戏）

| 游戏 | 233乐园 | TapTap |
|---|---|---|
| 奶蛙之塔 | tower-233-v6.3.2.zip | tower-taptap-v6.3.1.zip |
| 奶蛙牌 | pai-233-v2.7.3.zip | pai-taptap-v2.7.2.zip |
| 数字门 · 奶蛙军团 | gates-233-v1.3.1.zip | gates-taptap-v1.3.0.zip |
| 抓奶蛙 | zhua-233-v2026.12.03.zip | zhua-taptap-v12.2.0.zip |
| 奶蛙推币机 | pusher-233-v1.2.1.zip | pusher-taptap-v1.2.0.zip |

**233 包**：四个老游戏是完整版买断（派对币）+ 看激励视频复活 + 「赞助支持我们」；推币机是看激励视频补奶蛙币（每次 20 枚，每天 10 次）+ 「赞助支持我们」。没有任何 B站 痕迹。

**TapTap 包**：不收钱，靠激励视频广告。
- 老游戏：倒下时看广告复活；推币机：看广告补奶蛙币
- TapTap 云存档：整份进度自动上云，换手机能找回
- TapTap 排行榜：沿用 B站 版的榜号，在 TapTap 后台建好榜后，把编号填进 `p233/tapsdk/lb.json`
- 广告位编号填进 `p233/tapsdk/ads.json`
- 没填编号时：广告复活退回成每关免费一次，排行榜显示「暂未开放」

打包脚本：`p233/mk233.py`、`p233/mktap.py`（源码同步在 naiwa-gates/tools/233）。
