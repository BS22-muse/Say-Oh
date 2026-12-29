# DV_CHECKLIST_10_5_17（DV特別看：離屏名牌／左短血條／首領房右王條／藥水直排）

日期：2026-12-29｜headless Chromium（非真機）｜手機402×874＋桌面1280×800。程式驅動 window.__game 量測，模組版與 bundle+assets 版各跑一輪、結果一致（下表模組版數字，bundle 輪同值）。截圖 /tmp/dv1017_mobile.png、/tmp/dv1017_desktop.png（DV暫存，離開首領房後城鎮畫面）。

## 根因（先查現行 code 再改）

1. 離屏名牌：`engine_core.js drawLabel` 將名牌中心 `cx = clamp(cx, w/2+6, W-w/2-6)`，怪物/NPC 本體離屏仍把名字 clamp 到左右邊緣顯示（截圖右邊緣「狂暴野豬」）；`queueTopLabel1044`（迷宮入口/出口提示）同樣 clamp。
2. 血條太長：隊長 `#hpBarWrap` 寬 `min(280px,52vw)`；搭檔為 canvas 條 `fillRect(16,164,min(220,W-32),12)`＋SW 文字，手機 402 寬時橫跨大半螢幕（截圖「幸 4250/4250」）。
3. 首領：小地圖 `#miniMap` 全場景常駐（`drawMiniMap` 無場景門）；王血條為 canvas 置中單條（寬至 520px）＋文字「xN 條血」，多段 HP 沒有逐條呈現。
4. 藥水水平：`css/fixes.css` 10-5-11 手機權威層把 `#itemBar` 改 `flex-direction:row` 橫排膠囊（截圖藥水/解毒並排），矮橫屏另有橫排例外。

## 實作（最小 diff：engine_core/ui_core/main/index/css-fixes/data_core 版號文案）

1. 離屏名牌：新增 `labelOnScreen1017(cx,cy)` 門——本體中心距左右邊緣 >32px、或名牌 cy < -8 / cy > H-8（上下離屏）直接不畫（`drawLabel`＋`queueTopLabel1044`＋`drawTopLabels1044` 同門）；僅部分入鏡（中心距邊緣 ≤32px）才顯示並 clamp 進畫面不裁字。城鎮防疊 alpha（10-5-10 TOWN 非最近名牌穿菱形區降 0.15）邏輯原樣保留。繪製/略過紀錄 `S._labelsDrawn1017/_labelsSkipped1017` 每幀重置供 DV 量測。
2. 左短血條：隊長條縮為短條（桌面 168px、手機 148px，原 280px/52vw），搭檔改 DOM `#partnerBar1017` 同寬直排在隊長條正下方（左上 HUD 卡內，名稱＋HP數值＋SW READY/冷卻/力竭標籤、綠條力竭灰），移除 canvas 搭檔條；無搭檔只顯示隊長。取捨說明：隊長條沿用既有 `#hpBarWrap`（不另建重複大條），搭檔列入同一左卡直排，收合態（手機預設）頭像/名稱/EXP/副資訊隱藏但隊長＋搭檔兩條皆保留；主選單入口頭像鈕、搖桿、聊天鈕皆未遮（幾何見下）。
3. 首領房：`body.bossRoom1017`（scene==="BOSS"）CSS 隱藏 `#miniMap`＋`drawMiniMap` 早退＋名牌避讓 rect 置 null，離開自動恢復；王血條改右側 DOM `#bossBars1017`，依 `BOSS_CONFIG hpBars` 有幾條放幾條（F1–4 三條、F5–9 四條、F10–19 五條、F20 四條），每單位一組標名稱＋xN條＋HP數值（雙子 F9 兩單位各四條、雙子復活倒數保留），上段先耗（段填充 = clamp(rem-(n-1-i),0,1)），移除 canvas 置中單條。位置右上（小地圖原位），不遮菱形/藥水。
4. 藥水直排：fixes.css 10-5-17 權威層覆蓋 10-5-11 橫排與矮橫屏橫排，`#itemBar` 全端 `flex-direction:column`；手機藥水/解毒直排緊湊膠囊（水晶/兔肉手機不常駐承舊制，桌面四格直排），點擊 handler 未改。

## 驗證結果（雙端）

### 1. 離屏名牌
|案例|手機402×874|桌面1280×800|
|---|---|---|
|左外 (-120,H/2)|不顯示（skipped）|不顯示|
|右外 (W+120,H/2)「狂暴野豬」|不顯示|不顯示|
|上外 (W/2,-80)|不顯示|不顯示|
|下外 (W/2,H+80)|不顯示|不顯示|
|畫面中央|顯示|顯示|
|邊緣半入鏡 (W+10,H/2)|顯示（clamp 進畫面）|顯示|
|真怪物移至畫面右外（世界座標 +30,-30）draw|名牌 drawn=[]、skipped 含該怪名|同左|
|真怪物移回玩家旁 draw|名牌 drawn 含該怪名|同左|

### 2. 左短血條幾何
|項目|手機402×874|桌面1280×800|
|---|---|---|
|隊長條 #hpBarWrap|x21 y19 **148×16** right169|x87 y42 **168×16** right255|
|搭檔列 #partnerBar1017|x21 y39 **148×24.8**（條 148×11）right169|x87 y62 **168×24.8**（條 168×11）right255|
|搭檔標籤|幸 575/575 · SW READY|同左|
|單人模式|搭檔列 display:none hidden，只剩隊長條|同左|
|Switch 後|隊長 DV・幸 Lv1、搭檔標籤「原創新手 375/375 · SW 10s」，兩條幾何不變|同左|
|HUD 卡|180×58.8（x12 y12，不遮搖桿/聊天/選單入口）|262×112.8（x12 y12）|

### 3. 首領房（F19 青眼惡魔 The Gleam Eyes＋F9 雙子）
|項目|手機402×874|桌面1280×800|
|---|---|---|
|進 BOSS 房小地圖|display:none（0×0）|display:none|
|F19 王條|右側 x224 y36 **168×86.3** right392，**5 段**全 100%，標籤「青眼惡魔（The Gleam Eyes） x5條 252000/252000」|x1072 y36 196×91.3 right1268，5 段全 100%|
|打到 80% HP|填充 [0,100,100,100,100]%，x4條（整段打掉）|同左|
|打到 70% HP|填充 [0,50,100,100,100]%，x4條|同左|
|F9 雙子|兩單位各 **4 段**：艾爾 y36–110.3、諾亞 y120.3–194.6，各標名 x4條 33600/33600，小地圖 none|兩單位各 4 段 y36–114.3／124.3–202.6|
|離開回城鎮|小地圖恢復 block 84×84（x306 y36），王條 hidden|小地圖恢復 120×120（x1148 y36），王條 hidden|

王條底緣手機 F9 194.6／桌面 202.6，藥水直排頂緣手機 532、菱形群在右下，不重疊。

### 4. 藥水直排＋點擊
|項目|手機402×874|桌面1280×800|
|---|---|---|
|#itemBar 方向|column，x306.6 y532 85.4×74 right392 bottom606|column，x1206 y275 54×240|
|按鈕幾何|藥水 (306.6,532) 85.4×34、解毒 (306.6,572) 85.4×34，上下排列同 x、不貼邊（right392<402）|藥水/解毒/水晶/兔肉四格同 x1206、y275/337/399/461 直排|
|點藥水|HP 1→201、計數 x8→x7|同左（HP 1→201、x8→x7）|
|點解毒|中毒 5→0、計數 x2→x1|同左|

## 版號/溢位/pageerror/CRC/存檔/守門

- 版號全同步 10-5-17：title「刀劍神域 10-5-17」、徽章 10-5-17、menuVer 10-5-17、VERSION_INFO version/build/label=10-5-17、summary/highlights 已加本版（歷史保留）、模組/css/main ?v=10-5-17（?v=10-5-16 殘留 0，程式碼舊版號僅歷史敘述）。
- 水平溢位：雙端 docOverflow 全 0。pageerror/console error：雙端皆 0（errors []，模組+bundle 各一輪）。
- CRC32 三條：向量 123456789→cbf43926；exportSaveData（version 10-5-17）→parseSaveBackup 往返 ok；竄改 player.col 後拒收。舊信封 {v:2,player} parse ok，舊存檔不壞；存檔 key/格式不改。
- 守門：與 10-5-16 全檔比對，扣除版號字串後實質差異僅 css/fixes.css 權威層、engine_core.js（名牌門/移除 canvas 搭檔與王條）、ui_core.js（搭檔/王條 DOM 更新、小地圖早退）、index.html（搭檔列/王條容器/r20 本版節）、main.js（__game 暴露 drawLabel/updatePatch6UI/syncPartner）、data_core.js 版號文案；模組化不回退單檔、不新增 F21+、不改 10-3 數值/冷卻/倍率/BOSS_CONFIG、16 招式池凍結、搭檔莉茲貝特/幸/結衣+F6 艾基爾型保留、鍵位 Y/R/T/Q 不改、菱形 HUD 蜂巢貼合/搖桿/相機跟隨/編隊離開/對話放大/全視窗白樣式與長寬鎖未動、shadowBlur 計數 53=53 未新增。
- bundle 證明：css 六檔內嵌＋bun build main.js IIFE（承既有打包法，?v= 剝除後打包）產 sao-10-5-17_bundle.html（1,151,224 字元，css 126,512/js 966,579），bundle+assets 同法全測（名牌四向離屏不顯示/中央顯示、隊長條手機148/桌面168、藥水 column、F19 五段、F9 雙單位、溢位0、CRC 向量、errors []，雙端與模組版一致）。
- 30 人（20 桌面+10 手機）真引擎已跑，見 REPORT_30_PLAYERS_10_5_17.md（非真人實玩，harness 口徑見報告）。
- 未宣稱：真機體感、董事長端實點待回報、GitHub 任何動作（未做，每件須董事長同意）、Bs Company 匯入（未指示未做）、左邊空間 artifact 更新（待父層以既有 bundle+assets 方式更新 dao-jian-shen-yu-v2 並回填 widget_id；本子代理未宣稱已更新）。
