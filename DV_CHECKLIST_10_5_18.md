# DV_CHECKLIST_10_5_18（DV特別看：裝備三欄 左隊長半身／中2×6／右搭檔半身）

日期：2026-12-29｜headless Chromium（非真機）｜手機402×874＋桌面1280×800。程式驅動 window.__game 量測，模組版與 bundle+assets 版各跑一輪、幾何同值、errors 皆 []（下表模組版數字，bundle 輪同值）。截圖 /tmp/dv1018_module_mobile.png、/tmp/dv1018_module_desktop.png（DV暫存，隊長原創新手＋搭檔結衣開裝備畫面，已人工檢視三欄成形）。

## 董事長指令與槽位對應（先查現行 code 再改）

- 指令（2026-12-29 17:20，附參考圖）：「10-5-18 開啟裝備時要顯示：左邊隊長半身圖、中間裝備2*6、右邊搭檔半身圖」。
- 現行槽位：每人 7 槽（`EQUIP_SLOTS2`：主武器/副手/頭盔/胸甲/護手/靴子/飾品），雙人共 14 槽，不是 12。對應方式：中間 2×6＝2 欄（左欄隊長、右欄搭檔）×6 列（`EQUIP_SLOTS` 六主槽：WEAPON/OFFHAND/HELM/ARMOR/GLOVES/BOOTS）共 12 格；飾品 ACCESSORY 為既有第 7 槽，列於 2×6 正下方同兩欄（隊長飾品/搭檔飾品），不丟功能、不改數值/存檔結構。空槽顯示「（無）」、無搭檔格顯示「（無搭檔）」且 disabled。

## 實作（最小 diff：ui_core openEquip＋css/fixes.css 權威層＋版號文案）

1. `ui_core.js`：新增 `equipBustHtml1018(who)`（半身圖走既有 `charPortrait105` bust 映射，失敗退小圖、再失敗隱藏不破圖；含「👑 隊長/⚔️ 搭檔」標示＋名稱；無搭檔輸出空位佔位「（無搭檔）/單人出戰」）。`openEquip` 改三欄 `.equip3col1018`（左隊長半身／中 `.equipMid1018` 欄標＋`.equipGrid2x6_1018` 12 格＋飾品列／右搭檔半身），候選換裝/互換/卸下邏輯與 handler 原樣保留，內容改 `.equipScroll1018` 內捲、底欄 `.equipFoot1018`（道具背包/關閉）固定面板底部。Switch 後重開裝備即依新 leaderId/partnerId 重繪左右圖。
2. `css/fixes.css` 10-5-18 權威層：裝備面板桌面寬 `min(880px,100vw-24)`、三欄 `176px 1fr 176px`；手機左右半身縮窄 60px、中間 2×6 為主（格 108.5px 寬）；半身框 aspect-ratio 4/5、圖 `opacity:1!important;filter:brightness(1)!important`，結衣 scale1.24／幸・莉茲貝特 scale1.16（承 10-5-15 留白補償，origin 底部、框 overflow hidden）。維持 10-5-16 白樣式（底 rgba(246,247,249,.96)、深灰字 #2f343d、圓角 12px）與長寬鎖（max-width≤100vw-24、max-height 扣 safe-area/--bottom-padding、內部捲動、底欄完整露出）。
3. 版號全同步 10-5-18：title「刀劍神域 10-5-18」、徽章 10-5-18、menuVer 10-5-18、VERSION_INFO version/build/label=10-5-18、summary/highlights 已加本版（歷史保留）、模組/css/main ?v=10-5-18（?v=10-5-17 殘留 0，程式碼舊版號僅歷史敘述）。

## 驗證結果（雙端，隊長原創新手＋搭檔結衣）

|項目|手機402×874|桌面1280×800|
|---|---|---|
|面板 #panel|x12 y112.2 **378×649.7** right390 bottom761.8|x200 y54.5 **880×690.9** right1080 bottom745.4|
|左隊長半身欄|x23 y228.3 **60×113.3**（👑隊長/原創新手，bust_novice 512×640）|x219 y165.5 **176×270.2**|
|中間欄 .equipMid1018|x89 y228.3 **222×457.5** right311|x407 y165.5 **464×495.9** right871|
|2×6 格陣 .equipGrid2x6_1018|x89 y248.3 **222×358.5**，**12 格齊全**（leader/partner × WEAPON/OFFHAND/HELM/ARMOR/GLOVES/BOOTS），單格 108.5 寬（首列高73.5、餘52）|x407 y190.5 **464×381.9**，12 格齊全，單格 228.5 寬|
|飾品列（第7槽）|2 格 leader:ACCESSORY/partner:ACCESSORY，2×6 下方同兩欄|同左|
|右搭檔半身欄|x317 y228.3 **60×113.3**（⚔️搭檔/結衣，bust_yui 640×768）|x883 y165.5 **176×270.2**|
|結衣/幸/莉茲貝特圖|opacity 1、filter brightness(1)、transform scale 結衣1.24／幸1.16／莉茲貝特1.16（natural 640×768）|同左|
|底部背包/關閉|背包 x23 y706.8 174×44、關閉 x205 y706.8 174×44 right379 bottom750.8，完整露出可點（點關閉 overlay display none）|背包 417×46、關閉 x644 y682.4 417×46 bottom728.4|
|白樣式|panelBg rgba(246,247,249,0.96)、color rgb(47,52,61)=#2f343d|同左|
|水平溢位|docOverflow 0、bodyOverflow 0、panel scrollWidth=clientWidth=376|0／0／878=878|

### 功能/狀態案例（雙端同結果）
|案例|結果|
|---|---|
|無搭檔（partnerId=null）|右欄空位佔位「⚔️搭檔/（無搭檔）/單人出戰」同尺寸不破版（手機60×113.3、桌面176×292.9 含編隊提示），搭檔 6 格＋飾品格顯示「（無搭檔）」disabled，溢位0|
|點隊長主武器格|候選區標題「隊長・主武器可替換裝備」、候選 1 件（精鋼長劍 WPN_STEEL_SWORD）|
|點候選換裝|equip.WEAPON 訓練用鐵劍 WPN_TRAINING_SWORD → 精鋼長劍，成功|
|卸下|卸下鈕存在，點後 equip.WEAPON=null（回背包），成功|
|點搭檔飾品格|候選區標題「搭檔・飾品可替換裝備」，第7槽可點|
|Switch（FIELD，NOVICE/結衣）|trySwitch=true，leader/partner 互換為 結衣/原創新手；重開裝備左欄👑隊長/結衣（bust_yui scale1.24）、右欄⚔️搭檔/原創新手（bust_novice），左右圖正確更新、幾何不變|
|搭檔換幸/莉茲貝特|右欄名稱與圖正確（bust_sachi/bust_lisbeth，scale1.16，opacity1/brightness(1)）|

## 版號/溢位/pageerror/CRC/存檔/守門

- 水平溢位：雙端全案例 0。pageerror/console error：模組+bundle 雙端皆 0（errors []）。
- CRC32 三條：向量 123456789→cbf43926；exportSaveData（version 10-5-18）→parseSaveBackup 往返 ok；竄改 player.col 後拒收。舊信封 {v:2,player} parse ok、version 改標 10-5-17 的匯出檔 parse ok（10-5-17 舊存檔不壞）；存檔 key/格式不改。
- 守門：與 10-5-17 全檔比對，扣除 ?v= 版號字串後實質差異僅 css/fixes.css 權威層、ui_core.js（equipBustHtml1018/openEquip 三欄＋export）、index.html（版號/r20 本版節）、data_core.js 版號文案；其餘 29 檔僅 ?v=10-5-17→10-5-18。模組化不回退單檔、不新增 F21+、不改 10-3 數值/冷卻/倍率/BOSS_CONFIG、16 招式池凍結、搭檔莉茲貝特/幸/結衣+F6 艾基爾型保留、鍵位未改、菱形 HUD 蜂巢貼合/搖桿/相機跟隨/編隊離開/對話放大/全視窗白樣式與長寬鎖/離屏名牌/左短血條/首領房右王條/藥水直排未動、shadowBlur 計數 54=54 未新增。
- bundle 證明：css 六檔內嵌（../assets 改 ./assets 承既有打包法）＋bun build main.js IIFE（?v= 剝除後打包）產 sao-10-5-18_bundle.html（1,157,576 字元，css 130,625/js 968,350），bundle+assets 同法全測（12 格/左右半身幾何與模組版同值、Switch 更新、溢位0、CRC 向量、errors []，雙端一致）。
- 30 人（20 桌面+10 手機）真引擎已跑，見 REPORT_30_PLAYERS_10_5_18.md（非真人實玩，harness 口徑見報告；每人結尾開裝備 12 格/左右半身 2 欄/溢位0）。
- 未宣稱：真機體感、董事長端實點待回報、GitHub 任何動作（未做，每件須董事長同意）、Bs Company 匯入（未指示未做）、左邊空間 artifact 更新（見交付回報 widget_id 或卡點；未驗證前不宣稱已更新）。
