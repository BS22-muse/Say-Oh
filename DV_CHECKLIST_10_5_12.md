# DV_CHECKLIST_10_5_12（DV特別看）

日期：2026-12-29｜headless Chromium（非真機，safe-area=0、公式已接env）｜手機402×874＋桌面1280×800。CDP真滑鼠點按鈕中心、CDP touch拖搖桿。

## 菱形蜂巢貼合幾何（402×874 FIELD實測，中心點/旋轉後bbox）
- 容器 #combat：x206 y592 190×270，right6 bottom12＋safe-area，transform none。普攻76px、輔助52px＝0.68倍普攻，圓角7px。
- 邊距量測法：旋轉45°菱形以法向軸(1,1)/(1,-1)投影，邊距=max軸投影中心距-(邊長和/2)，0=邊對邊相接、負=重疊。

|鈕|中心|bbox|備註|
|---|---|---|---|
|普攻 atk|(343,803)|108×108|最大菱形右下錨定，bbox右緣397、底857，完整露出|
|技能1 sonic|(275,826)|74×74|左下，bbox底863|
|技能2 skill2|(238,789)|74×74|左上，bbox左緣201.2|
|奧義 ult|(275,752)|74×74|中上|
|Switch switch|(312,715)|74×74|右上，bbox頂678.2，不蓋中央（中央y437）|
|互動 interact|(355,680)|65×65|Switch右側留白，近距才浮現|

- **相鄰邊距（幾何證據）**：技能1-技能2 **0.33px**、技能2-奧義 **0.33px**、奧義-Switch **0.33px**、技能1-普攻 **0.35px**（皆0–2px邊對邊貼合、交錯鑲嵌如蜂巢）；Switch-互動 6.15px不重疊。對照10-5-11：輔助鏈邊距約-3.9px（角部重疊靠堆疊遮蓋、圓角12px視覺呈間隙）。
- 順序：最大普攻右下＋由下而上技能1 cy826 → 技能2 cy789 → 奧義 cy752 → Switch cy715；全群bbox x201–397/y678–863，限制右下1/4象限（x>201、y>437），中央不被蓋。截圖確認文字水平不裁字（外框rotate45、.diaInner109 rotate-45）、手機隱藏桌機鍵位（普攻small display none、輔助鍵無鍵位字樣）。
- 藥水/解毒單行徽章維持：x215 y572 177×34 row nowrap；疾跑/閃避維持搖桿右側膠囊。

## 左下搖桿蘑菇頭修復（根因＋修復＋驗證）
- 根因排查（10-5-11 headless）：TOWN/FIELD/BOSS搖桿中心elementsFromPoint為joyKnob（knob攔截事件、knob touch-action:auto、knob margin-12px使蘑菇頭中心偏離搖桿中心11px）；事件僅綁joy本體pointermove/up且依賴setPointerCapture，真機Safari/iframe捕捉失敗或瀏覽器手勢接管pointercancel後拖動即失效（headless Chrome捕捉成功故可動、未重現真機失效，屬真機通道脆弱點）。另查：#combat pointer-events:none、joySide/itemBar/chatFab/kbdFab皆不覆蓋搖桿（402×874幾何零交集）；splash未退場時z60全屏覆蓋（正常流程點擊退場）。
- 修復：knob pointer-events:none＋touch-action:none權威層（joy同）、knob margin歸零置中（中心誤差≤1px）、pointer＋touch雙通道、move/up綁window追蹤、lostpointercapture/blur回中、死區4px、knob位置依實際尺寸動態計算。
- CDP touch拖動驗證（FIELD）：拖前角色(3,3)→拖動中(0.70,0.61)座標有變、joyVec(0.89,-0.45)；放開joyVec(0,0)、joyId null、knob回中21px/21px、角色停止（放開後600ms座標不變）。桌面鍵盤D移動不壞（[3, 3]→[4.78,1.22]）。

## 五鍵點擊/TOWN E/溢位/pageerror/CRC/存檔
- FIELD五鍵CDP點中心：普攻atkCd入冷卻、技能1 skill1Cd2.23、技能2 skill2Cd5.73、奧義ultCd11.7、Switch互換leader NOVICE→FLASH_RAPIER（switchCd9.73）。
- BOSS五鍵CDP點中心：普攻/技能1（2.23）/技能2（5.73）/奧義（14.8）入冷卻、Switch互換 FLASH_RAPIER→NOVICE（switchCd9.73）。
- TOWN E近距：走近prop dist1.2，interact ready＋opacity1＋pointer-events auto；遠距ready false、opacity0。
- 水平溢位：手機scrollWidth=402=innerWidth溢位0px；桌面1280×800溢位0、徽章10-5-12、普攻transform none、itemBar桌機column（桌機版面不變）。
- pageerror/exception：手機/桌面皆0，console error空。
- CRC32三條：向量123456789→cbf43926；exportSaveData（version 10-5-12）→parseSaveBackup往返ok；竄改col後拒收。10-5-11版號信封parse ok舊存檔不壞。
- 效能：發光走CSS box-shadow，未新增canvas shadowBlur；搖桿雙通道為事件層、無每幀成本。
- 守門：模組化不回退單檔、不新增F21+、不改10-3數值/冷卻/倍率、16招式池凍結、搭檔莉茲貝特/幸/結衣＋F6艾基爾型保留、現行鍵位不改、效能開關/自動存檔不改；版號全同步10-5-12（title/徽章/VERSION_INFO/?v=）。
- 30人（20桌面+10手機）真引擎已跑：全破30/30，見REPORT_30_PLAYERS_10_5_12.md（harness重建、非真人實玩）。
- 未宣稱：真機拇指體感/safe-area實機值（headless safe-area=0）、董事長端實點待回報、GitHub任何動作（未做，每件須董事長同意）、Bs Company匯入（未指示未做）、左邊空間artifact更新（子代理工具集無artifact.edit，待父層以既有bundle方式更新並回填widget_id）。
