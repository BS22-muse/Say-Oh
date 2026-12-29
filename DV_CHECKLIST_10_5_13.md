# DV_CHECKLIST_10_5_13（DV特別看：大地圖跟隨）

日期：2026-12-29｜headless Chromium（非真機）｜手機402×874＋桌面1280×800。程式驅動 window.__game（joyVec實走/座標傳送/enterScene換場），截圖 /tmp/dv1013_mobile.png、/tmp/dv1013_desktop.png（DV暫存）。

## 根因（影片＋原始碼＋舊版對照實測）
- 影片（4.35s、720×1566）：10-5-12 城鎮，角色移動但主畫面大地圖靜止、上半畫面大片深綠空底；右上小地圖玩家白點有移動。判定：不是小地圖、不是大地圖面板，是**主畫面相機不跟隨**。
- 原始碼：相機 lerp（S.cam += (-ps-S.cam)*0.08）寫在 engine_core.js draw() 的 _renderBgBase107() 底圖重建函式內。offscreenBgCache 預設全開（PERF107 flags 與三種效能預設皆 true）：快取命中不重建→lerp 不執行；快取 key 以 S.cam 量化128px→cam 凍結 key 永不失效；即使 miss，_renderBgBase107 在量化 cam 下執行、lerp 結果被 finally 還原（S.cam.x=_camX107）丟棄。三者使 S.cam 自進場凍結，實體用凍結 cam 繪製→角色在靜止大地圖上走、走出畫面。
- 舊版10-5-12對照實測（402×874）：cam 凍結 (48,-536)，玩家傳送 (4,24) 後螢幕座標 (-391,349) 已出畫面，快取 hits 持續增加、miss 不再增加。

## 修復（最小diff，engine_core.js draw()）
- 相機更新移出底圖快取：draw() 每幀先算焦點（玩家或 guide camFocus）目標 cam，位移≤360px 以 0.08 lerp 平滑跟隨，>360px（傳送/換場/換樓層/進場）直接 snap 重定位不長距離平移。
- _renderBgBase107 只繪底圖、不再改相機；底圖快取128px量化＋128px邊距 blit 不變，邊界不露白、不抖動（快取 hits 持續、miss 僅換場/跨量化格）。
- 小地圖、HUD菱形蜂巢（10-5-12）、搖桿雙通道、效能開關/偏好key、自動存檔不動。

## 大地圖跟隨實測數字
|情境|手機402×874|桌面1280×800|
|---|---|---|
|進場TOWN (14,22)|cam→(256,-576)，玩家螢幕(201,437)=畫面中心|cam→(256,-576)，玩家螢幕(640,400)=中心|
|FIELD joyVec實走1.5s|(3,3)→(7.45,3.0)，camX 0→-218.2，玩家螢幕x 201→201.3 穩中心|(3,3)→(7.21,3.0)，camX 0→-209.3，玩家螢幕x 640→641.3|
|FIELD座標位移+8格|camX→-473.9，玩家螢幕(201.6,437)|camX→-460.6，玩家螢幕(646,400)|
|TOWN傳送 (4,24) snap|cam(640,-448)，玩家螢幕(201,437)中心|同左，玩家螢幕(640,400)|
|換場FIELD (3,3)|cam(0,-96)，玩家螢幕(201,437)|cam(0,-96)，玩家螢幕(640,400)|
|換樓層TOWN F5|cam(256,-576)，玩家螢幕中心|同左中心|
|邊界角落 (1,1)|cam(0,-32)，玩家螢幕(201,437)，無露白異常|cam(0,-32)，玩家螢幕(640,400)|
|底圖快取|bgCache=true，hits 344/miss 9（miss僅換場跨格）|hits 296/miss 9|

## 版號/溢位/pageerror/CRC/存檔
- 版號全同步10-5-13：title「刀劍神域 10-5-13」、徽章10-5-13、menuVer10-5-13（順修10-5-12殘留10-5-11）、VERSION_INFO version/build/label=10-5-13、summary/highlights/changelog已加本版、模組/css/main ?v=10-5-13（殘留 ?v=10-5-12 為0）。
- 水平溢位：手機 scrollWidth-innerWidth=0；桌面0。
- pageerror/console error：手機/桌面皆0（CDP Runtime.exceptionThrown/Log error/console error 收集為空）。
- CRC32三條：向量123456789→cbf43926；exportSaveData（version 10-5-13）→parseSaveBackup往返 ok；竄改player.col後拒收。10-5-12版號信封 parse ok，舊存檔不壞。
- 守門：模組化不回退單檔、不新增F21+、不改10-3數值/冷卻/倍率/BOSS_CONFIG、16招式池凍結、搭檔莉茲貝特/幸/結衣＋F6艾基爾型保留、鍵位Y/R/T/Q不改、A/B槽opacity/brightness不動、未新增每幀shadowBlur、效能開關/自動存檔檔位/偏好key不改。
- 30人（20桌面+10手機）真引擎已跑：全破30/30、exception0，見REPORT_30_PLAYERS_10_5_13.md（harness重建、非真人實玩，口徑不可直接判定數值變化）。
- 未宣稱：真機體感/safe-area實機值、董事長端實點待回報、GitHub任何動作（未做，每件須董事長同意）、Bs Company匯入（未指示未做）、左邊空間artifact更新（本子代理artifact工具僅restore/share/unshare、無edit/inspect，待父層以既有bundle+assets方式更新dao-jian-shen-yu-v2並回填widget_id）。
