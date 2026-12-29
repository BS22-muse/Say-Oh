# DV_CHECKLIST_10_5_10

日期：2026-12-29｜headless Chromium（Playwright headless shell，非真機）｜手機402×874＋桌面1280×800。CDP真滑鼠事件點按鈕中心。

## 單一右下錨點（402×874 FIELD實測，中心點/旋轉後bbox）
- 容器 #combat：x184 y532 212×330，right6 bottom12（`bottom:calc(12px + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)))`、`right:calc(6px + env(safe-area-inset-right,0px))`），transform none。五顆＋E全在容器內固定px偏移，無各顆百分比/vw推算（舊疾跑/閃避 `right:calc(100vw-146px)` 已移除）。

|鈕|中心|bbox|備註|
|---|---|---|---|
|普攻 atk|(339,797)|110×110|最大菱形，完整露出，bbox底距視窗底22px（10-5-9為16px且無safe-area）|
|技能1 sonic|(252,806)|74×74|最下層|
|技能2 skill2|(238,738)|74×74|間距68|
|奧義 ult|(252,670)|74×74|間距68|
|Switch switch|(238,602)|74×74|最上層，間距68，無上飄|
|互動 interact|(329,663)|65×65|菱形左上留白，近距才浮現，與五顆/itemBar bbox交集0|
|疾跑 sprint|(126,740)|48×48|搖桿右側緊湊圓鈕（border-radius 50%），非菱形|
|閃避 dodge|(126,796)|48×48|搖桿右側緊湊圓鈕，非菱形|

- 順序驗證：最大普攻＋由下而上技能1 cy806 → 技能2 cy738 → 奧義 cy670 → Switch cy602。#combat內僅 interact/sonic/skill2/ult/switch/atk 六顆；疾跑/閃避在 #joySide1010（x102 y716 48×104，搖桿x14 y736 84×84右側，兩容器交集0，與菱形群交集0）。左下搖桿旁無黃菱形（副鍵青色圓鈕、cdReady青光非黃光）。
- 內外層回正：外框 transform matrix(0.7071,0.7071,-0.7071,0.7071)＝rotate45，.diaInner109 matrix(0.7071,-0.7071,0.7071,0.7071)＝rotate-45，冷卻秒數同回正；截圖文字水平、不裁字。手機快捷鍵字樣（Space/Shift/F/E）display none，桌機Shift字樣block保留。
- 相鄰菱形bbox角落交集360px²為旋轉bbox幾何（同10-5-9相對位置），菱形本體不重疊、點擊中心全正確觸發（見下）。

## 點擊觸發（CDP真滑鼠點中心）
- FIELD：普攻 atkCd入冷卻（實測0.05~0.11，冷卻短已 tick）、技能1 skill1Cd 2.25、技能2 skill2Cd 5.70、奧義 ultCd 11.75、Switch 成功互換 leader NOVICE→FLASH_RAPIER（switchCd 9.72）；疾跑 sprintCd 2.75、閃避 dodgeCd 0.65（搖桿旁圓鈕）。
- BOSS房：普攻點擊 atkCd 0.13 入冷卻，scene BOSS。

## 城鎮（TOWN）防疊
- 走近「道具商．希爾薇」（7,5）：最近距 shopItem dist1.25，名牌alpha1全亮，E鍵 ready＋opacity1。
- 走近「武具商．巴爾特」（15,5）：最近距 shopEquip dist1.25，名牌alpha1全亮，E鍵 ready＋opacity1，截圖名牌不壓菱形群。
- 非最近名牌降透明實測：玩家在(2,2)掃描，武具商．巴爾特/鍛造師．克勞德/第1層中央傳送門/攻略組情報官・情報代理/轉移門管理員等穿右下菱形區（右224×下352）名牌alpha=0.15，最近距希爾薇不降。E鍵僅近距（.ready）浮現、遠距opacity0不可點（承10-5-9）。

## 溢位/pageerror/CRC/存檔
- 水平溢位：手機 scrollWidth=402=innerWidth，水平捲軸0px；桌面1280 scrollWidth=1280無溢位，徽章10-5-10、普攻transform none（桌機版面不變）、joySide x148 y661。
- pageerror/exception：手機/桌面皆0，console error空。
- CRC32三條：向量123456789→cbf43926；exportSaveData（version 10-5-10）→parseSaveBackup往返ok；竄改col後拒收（CRC32校驗失敗）。
- 舊存檔：10-5-9版號信封parse ok不壞檔；save(true)→load() ok。存檔key/CRC32鹽值未改。
- 效能：菱形/副鍵發光走CSS box-shadow，未新增canvas shadowBlur（名牌降透明只改globalAlpha）。
- 守穩：不回退單檔（模組化維持）、不新增F21+、10-3核心數值/冷卻/倍率、16種招式池、搭檔莉茲貝特/幸/結衣與F6艾基爾型、現行鍵位（技能1=Y/技能2=R/奧義=T/Switch=Q）皆未改；版號同步10-5-10（title/徽章/menuVer/VERSION_INFO/?v=）。
- 未宣稱：真機體感/safe-area實機值（headless safe-area=0，公式已接env）、GitHub動作與Tag（本次不做，命名待董事長決定）、Bs Company匯入（未指示）、董事長實點待回報。30人（20+10）已跑：全破30/30（桌面20/20、手機10/10），平均Lv75.7、結餘1,928,274 Col、成就平均39.4、exception 0，見 REPORT_30_PLAYERS_10_5_10.md（harness口徑同10-5-9，非真人實玩）。
