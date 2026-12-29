# DV_CHECKLIST_10_5_11

日期：2026-12-29｜headless Chromium（非真機）｜手機402×874＋桌面1280×800。CDP真滑鼠事件點按鈕中心。

## 菱形收斂右下1/4象限（402×874 FIELD實測，中心點/旋轉後bbox）
- 容器 #combat：x206 y592 190×270（10-5-10為212×330），right6 bottom12＋safe-area，transform none。輔助菱形52px＝0.67倍普攻78px，垂直間距54（前版68），緊湊斜向交錯。

|鈕|中心|bbox|備註|
|---|---|---|---|
|普攻 atk|(343,803)|110×110|最大菱形，完整露出，bbox底距視窗底16px（safe-area公式另加）|
|技能1 sonic|(266,812)|74×74|最下層|
|技能2 skill2|(252,758)|74×74|間距54|
|奧義 ult|(266,704)|74×74|間距54|
|Switch switch|(252,650)|74×74|最上層，bbox頂y613，不拉到中段建築/畫面中央（中央y437）|
|互動 interact|(343,699)|65×65|菱形左上留白，近距才浮現，與五顆/itemBar bbox交集0|

- 順序驗證：最大普攻＋由下而上技能1 cy812 → 技能2 cy758 → 奧義 cy704 → Switch cy650，全在右下1/4象限（x>201、y>437）。截圖（TOWN）確認中央傳送門/建築不被菱形蓋住、文字水平不裁字、冷卻秒數直立（外框rotate45、.diaInner109 rotate-45）。
- 點擊觸發（CDP真滑鼠點中心）：普攻 atkCd入冷卻、技能1 skill1Cd2.25、技能2 skill2Cd5.75、奧義 ultCd11.75、Switch成功互換 leader NOVICE→FLASH_RAPIER（switchCd9.73）。

## 殘留清理與消耗品徽章
- #touch舊按鈕列手機display none實測；搖桿（x14 y736 84×84）底改不透明深底；engine stripKeyHint1011手機直立名牌剝（E）/(E)/按E（drawLabel/queueTopLabel1044/出城標籤，城鎮防疊查核用原名），截圖名牌無E)邊角、搖桿底層無透出。
- #itemBar手機單行徽章：x215 y572 177×34，flex row、nowrap，藥水x3/解毒x0各85×34膠囊不換行不貼邊（右距10），水晶/兔肉display none；與Switch bbox頂613間隙7px。
- TOWN走近道具商．希爾薇 dist1.2，E鍵ready＋opacity1；遠距opacity0（承10-5-10）。

## 溢位/pageerror/CRC/存檔
- 水平溢位：手機scrollWidth=402=innerWidth，水平捲軸0px；桌面1280無溢位、徽章10-5-11、普攻transform none、itemBar桌機column（桌機版面不變）。
- pageerror/exception：手機/桌面皆0，console error空。
- CRC32三條：向量123456789→cbf43926；exportSaveData（version 10-5-11）→parseSaveBackup往返ok；竄改col後拒收。10-5-10版號信封parse ok不壞檔。
- 效能：發光走CSS box-shadow，未新增canvas shadowBlur；名牌剝字只改字串。
- 守穩：不回退單檔（模組化維持）、不新增F21+、10-3核心數值/冷卻/倍率、16種招式池、搭檔莉茲貝特/幸/結衣與F6艾基爾型、現行鍵位皆未改；版號同步10-5-11（title/徽章/menuVer/VERSION_INFO/?v=）。
- 未宣稱：真機拇指體感/safe-area實機值（headless safe-area=0，公式已接env）、GitHub main收錄與Tag（未做任何GitHub動作，每件須董事長同意；命名v10.5.11或v10.5.11-stable待決定）、Bs Company匯入（未指示）、董事長端實點待回報。30人（20+10）已跑：全破30/30，見 REPORT_30_PLAYERS_10_5_11.md（harness依前版方法重建，非真人實玩）。
