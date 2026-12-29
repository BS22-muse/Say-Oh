# DV_CHECKLIST_10_5_9

日期：2026-12-29｜headless Chromium（非真機）｜手機402×874＋桌面1280×800。

## 手機菱形群（FIELD實測座標，中心點/外框bbox）
|鈕|中心|bbox|備註|
|---|---|---|---|
|普攻 atk|(339,803)|110×110|最大菱形，右下拇指落點|
|技能1 sonic|(252,812)|74×74|最下層，音速衝擊|
|技能2 skill2|(238,744)|74×74|中下層，水平四方斬|
|奧義 ult|(252,676)|74×74|中上層，勇氣連斬|
|Switch switch|(238,608)|74×74|最上層，搭檔換手|
|互動 interact|(349,695)|65×65|近距才浮現|
|閃避 dodge|(118,754)|62×62|搖桿（14,736,84寬）右上緣|
|疾跑 sprint|(118,686)|62×62|閃避上方|

- 由下而上順序驗證：技能1 cy812 → 技能2 cy744 → 奧義 cy676 → Switch cy608，普攻bbox最大。外框 transform rotate(45deg)（matrix 0.7071），.diaInner109 與冷卻秒數 rotate(-45deg) 回正，截圖確認文字水平、不裁字；手機快捷鍵字樣（Space/Shift/F/E）隱藏。
- 點擊觸發（CDP真滑鼠事件點中心）：FIELD 普攻/技能1/技能2/奧義點擊後冷卻皆>0（atkCd/skill1Cd/skill2Cd/ultCd 實測入冷卻）；Switch 點擊成功互換 leader NOVICE→FLASH_RAPIER（banner「SWITCH! 控制權互換」）；BOSS 房普攻點擊入冷卻。
- 互動鍵：TOWN 遠距 opacity 0 不可點、移近傳送門後 ready+opacity 1；FIELD 近迷宮入口時浮現。
- 右側消耗品：手機只顯示藥水/解毒，水晶/兔肉 display:none（背包仍可用）；桌面四格全顯示、普攻 transform none（桌機版面不變）。
- 水平溢位：手機 scrollWidth=402=innerWidth，底部水平捲軸0；桌面1280無溢位。
- pageerror/exception：手機/桌面皆0。
- CRC32三條：向量123456789→cbf43926；exportSaveData（version 10-5-9）→parseSaveBackup往返ok；竄改col後拒收（CRC32校驗失敗）。
- 效能：菱形發光走CSS box-shadow，未新增canvas shadowBlur；效能開關/自動存檔檔位/偏好key未改（承10-5-8）。
- 守穩：10-3核心數值/冷卻/倍率、16種招式池、搭檔莉茲貝特/幸/結衣與F6艾基爾型、存檔key/CRC32皆未改；版號同步10-5-9（title/徽章/menuVer/VERSION_INFO/?v=）。
- 未宣稱：真機拇指體感/手勢、GitHub main收錄與tag（每個GitHub動作須董事長同意，尚未執行；命名建議v10.5.9-stable）、Bs Company匯入（未指示）。
