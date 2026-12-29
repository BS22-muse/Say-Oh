# DV_CHECKLIST_10_6_1（DV特別看：主角團圖預設程式繪圖、切開啟透明圖、重整保留）

日期：2026-12-29｜headless Chromium（非真機）｜桌面1280×800＋手機402×874。程式驅動 window.__game 量測，模組版與 bundle+assets 版各跑一輪（下表模組版數字，bundle 輪同值）。截圖 /tmp/dv1061_{desktop,mobile}_equip_default_off.png（已人工檢視：預設關閉裝備三欄左右程序圖職業色/武器形/首字可辨識、徽章10-6-1、HUD程序小頭像）、/tmp/dv1061_bundle_{desktop,mobile}.png（DV暫存）。

## 董事長指令與範圍

- 指令（2026-12-29）：SAO-RPG 10-6-1，把10-6系統「主角團圖」開關預設改為看到程式的繪圖，不是附的透明圖；預設關閉（程式繪製），開啟才用主角團半身圖跟小圖。
- 範圍同10-6（主角團9人含 RED_SAMURAI/BEAST_TAMER 別名）：對話 VN A/B 槽半身、guide/dlgPortrait 半身、編隊卡小圖、裝備三欄左右半身、HUD 小頭像、地圖隊長/搭檔 sprite、羈絆 NPC 主角小圖。**不變**：NPC 半身/小圖、怪物、領主、地標、道具圖、背景圖（DV 已驗對話 NPC 阿爾戈 bust_f1_argo 與編隊 npcHead 預設關閉態照常顯示）。

## 實作與遷移處理（DV註明）

1. 複製 sao-10-6（205份）為獨立 sao-10-6-1 再改，舊版不動；版號全同步10-6-1（title「刀劍神域 10-6-1」、徽章10-6-1、menuVer 10-6-1、VERSION_INFO version/build/label=10-6-1、summary/highlights加本版歷史保留、模組/css/main與cache-bust ?v=10-6-1、r20統計面板加10-6-1節、系統按鈕初始文案/aria-pressed改關閉態防閃圖）。函式/變數識別字沿用106後綴（heroArtEnabled106等）最小diff。
2. **已存偏好遷移（關鍵決策）**：偏好改用新 localStorage key `sao_hero_art_1061`，舊 key `sao_hero_art_106` **不讀不刪**。理由：董事長要「預設看到程式繪圖」，傾向實點立刻看到——若只改無偏好預設，10-6已存開啟（"1"）者仍看到透明圖，不符指令；新key使新使用者與10-6已存開啟者首次進10-6-1一律預設關閉=程式繪圖，一次性重置。之後使用者切換寫入新key（"1"/"0"）、即時生效、重整保留，不會每次重置。舊key不刪，回退10-6仍保留其原偏好。存檔本體/CRC32/存檔key不動。
3. 預設判定：`HERO_ART_106.enabled` 初始 false，僅新key==="1" 才開啟；預設關閉態開頁不預載主角 char/bust（沿用10-6門），切開啟 `loadHeroArt106()` 補載。開關按鈕/即時就地換圖/程序SVG/canvas幾何繪製皆沿用10-6未改。

## 驗證結果（雙端同值，隊長原創新手＋搭檔結衣，系統按鈕實點切換）

|項目|預設（新使用者/無偏好）|舊key遷移（sao_hero_art_106="1"）|切開啟（實點按鈕）|重整保留|
|---|---|---|---|---|
|heroArtEnabled106| false | false（舊key仍"1"、新key未寫） | true（新key="1"） | 開啟重整true／再切關閉重整false（新key="0"） |
|按鈕文案/aria|「🎨 主角團圖：關閉（程式繪製）」/false |同左|「🖼️ 主角團圖：開啟（半身／小圖）」/true|依新key同步|
|徽章/title/menuVer|10-6-1／刀劍神域 10-6-1／10-6-1|同左|同左|同左|
|主角圖資源請求|0（無bust_kirito/asuna/novice/silica/lisbeth/yui/sachi/klein與char_black/rapier/samurai/tamer/agil/novice；NPC bust照常載入）|0|切開啟補載、裝備半身圖顯示|關閉重整請求0|
|裝備三欄|程序圖2（NOVICE/YUI）、半身圖檔0、2×6格12、欄寬桌面176/手機60|—|半身圖2、程序圖0（面板開啟中即時）、格12|—|
|編隊卡（9人）|程序圖9（9人全）、主角img0、npcHead圖照常（allImg=1）|—|小圖9、程序圖0|—|
|HUD小頭像|程序圖有、img無|—|img有、程序圖無|—|
|對話半身 dialoguePortraitHtml|主角結衣程序圖（無img）、NPC阿爾戈img bust_f1_argo照常|—|主角img有、程序圖無|—|
|地圖canvas|drawHero走幾何分支（回undefined）、羈絆bond_YUI source=charProc106|—|drawHero回sprite rect（w81）、羈絆source=char|—|
|程序圖9人|heroProcHtml106 9/9產出含data-hero-proc|—|—|—|
|水平溢位|0|0|0|0|

## 版號/溢位/pageerror/CRC/存檔/守門

- 水平溢位雙端全案例0。pageerror/console error：模組+bundle雙端皆0（errors []）。
- CRC32三條：向量123456789→cbf43926；exportSaveData（version 10-6-1）→parseSaveBackup ok=true；竄改player.col後ok=false拒收（CRC32校驗失敗）。version改標10-6與10-5-18的匯出檔parse皆ok=true（舊存檔不壞）；存檔key sao_stage2_save_v1/格式不改。
- 守門：與10-6比對，實質差異僅 engine_core（新偏好key+預設false+遷移註解）、index.html（版號/按鈕初始態/r20節）、data_core版號文案、ui_core/engine_core cache-bust ?v=；其餘檔僅?v=版號。模組化不回退單檔、不新增F21+（MAX_FLOOR=20）、不改10-3數值/冷卻/倍率/BOSS_CONFIG、16招式池凍結、鍵位/菱形/搖桿/相機/白樣式未動、shadowBlur計數51=51未新增（grep行數口徑）、存檔與CRC32不改。
- bundle證明：css六檔內嵌（../assets改./assets）＋bun build main.js IIFE（?v=剝除）產 sao-10-6-1_bundle.html（1,170,275字元，css131,531/js978,936），bundle+assets雙端實測（預置舊key="1"）：徽章10-6-1、預設hero=false按鈕關閉態、裝備程序圖2/圖0→切開啟圖2/程序0（ls新key="1"）、溢位0、errors []。
- 30人（20桌面+10手機）真引擎已跑，見 REPORT_30_PLAYERS_10_6_1.md（非真人實玩，harness口徑見報告；每人開局預設關閉+結尾裝備兩態全過）。
- 未宣稱：真機體感、董事長端實點待回報、GitHub任何動作（未做，每件須董事長同意）、Bs Company匯入（未指示未做）、左邊空間artifact更新（見交付回報；本agent artifact工具僅restore/share/unshare、無edit，bundle已備待父層更新，未驗證前不宣稱已更新）。
