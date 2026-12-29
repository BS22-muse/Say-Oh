# DV_CHECKLIST_10_6（DV特別看：系統開關主角團圖 開=半身/小圖圖檔、關=程式繪製）

日期：2026-12-29｜headless Chromium（非真機）｜桌面1280×800＋手機402×874。程式驅動 window.__game 量測，模組版與 bundle+assets 版各跑一輪（下表模組版數字，bundle 輪開關兩態同值）。截圖 /tmp/dv106_{desktop,mobile}_{vn_on,vn_off,squad_off,equip_off,equip_on,reload_off}.png、/tmp/dv106_mobile_map_{off,on}.png、/tmp/dv106_bundle_{desktop,mobile}_off.png（DV暫存，已人工檢視：關閉態程序圖職業色/武器形/首字可辨識、NPC圖不變）。

## 董事長指令與範圍

- 指令（2026-12-29 18:49）：「10-6 幫我做一顆按鈕在系統，開了就用現在的主角團半身圖跟小圖，關了就用程式畫的，一樣DV20+10幫忙注意一下」。
- 範圍（主角團9人：原創新手/黑衣劍士/閃光細劍使/莉茲貝特/幸/艾基爾型/克萊因型/西莉卡型/結衣，含 RED_SAMURAI/BEAST_TAMER 別名）：對話 VN A/B 槽半身（主角出現於 A 槽時亦同）、guide/dlgPortrait 半身、編隊卡小圖、裝備三欄左右半身、HUD 小頭像、地圖隊長/搭檔 sprite、羈絆 NPC 主角小圖。**不變**：NPC 半身/小圖、怪物、領主、地標、道具圖、背景圖（DV 已驗 A 槽情報官 bust_f1_info 與編隊 npcHead 關閉態照常顯示）。

## 實作（最小 diff）

1. 系統選單新增按鈕 `#menuHeroArt106`（data-menu=heroArt106，效能/音效旁）：開啟顯示「🖼️ 主角團圖：開啟（半身／小圖）」、關閉顯示「🎨 主角團圖：關閉（程式繪製）」，aria-pressed 同步；點擊即時切換不關選單（同音效鈕行為）。
2. 狀態在 engine_core `HERO_ART_106`，偏好獨立 localStorage key `sao_hero_art_106`（"1"/"0"，預設開啟；同效能設定前例，不動存檔本體/CRC32/存檔key）。關閉態開頁 SpriteAssets 不預載主角 char/bust（NPC bust 照常），切回開啟 `loadHeroArt106()` 補載 canvas sprite。
3. 關閉態 DOM 程序 SVG（ui_core `heroProcHtml106`）：CHAR_STYLE 職業色披風/身體＋髮色/長髮＋武器形（劍/細劍/斧/太刀）＋名稱首字徽記，9 人逐一產出驗證，opacity1/brightness(1)。已開啟面板就地換圖（`data-hero-slot106` 槽位：VN B 槽/裝備框/編隊卡/dlgPortrait，名稱膠囊保留），HUD 每幀同步，切換不用重整、不丟面板狀態。
4. 關閉態地圖 canvas：`drawHero` 跳過 sprite 分支走既有 CHAR_STYLE 幾何角色繪製（重用既有 fallback，非新繪法）；羈絆 NPC `npcSpriteFor` 回 charProc106，`drawNpcProp` 以同幾何角色＋名牌繪製。
5. 版號全同步 10-6：title「刀劍神域 10-6」、徽章 10-6、menuVer 10-6、VERSION_INFO version/build/label=10-6、summary/highlights 加本版（歷史保留）、模組/css/main ?v=10-6（?v=10-5-18 殘留 0）、r20 統計面板加 10-6 節。

## 驗證結果（雙端，隊長原創新手＋搭檔結衣，系統按鈕實點切換）

|項目|開啟態|關閉態（按系統鈕即時）|切回開啟|
|---|---|---|---|
|VN A槽（情報官NPC）|bust_f1_info.webp natural512、opacity1|同左不變（NPC不在範圍）|同左|
|VN B槽（隊長+搭檔）|bust_novice 512＋bust_yui 640、程序圖0|圖檔0、程序圖2（NOVICE/YUI，桌面250×300／手機113×136，opacity1、filter brightness(1)）|—（裝備態驗證恢復）|
|HUD小頭像|img有、程序圖無|程序圖有、img無|img恢復|
|編隊卡（9人）|小圖9（char_*×6＋bust_lisbeth/sachi/yui）、程序圖0|程序圖9（9人全）、主角img0、npcHead情報官圖照常|同開啟態|
|裝備三欄|左右半身圖2、程序圖0、2×6格12、欄寬桌面176/手機60|程序圖2（NOVICE/YUI）、半身圖檔0、格12、欄寬同左|半身圖2恢復、程序圖0（面板開啟中即時）|
|地圖canvas|drawHero回sprite rect（w68）、羈絆source=char|drawHero走幾何分支（回undefined）、羈絆source=charProc106|rect恢復、source=char|
|guide半身 dialoguePortraitHtml|主角img|主角程序圖（無img）、NPC仍img|—|
|按鈕/localStorage|「🖼️…開啟」、ls未寫（預設開）|「🎨…關閉（程式繪製）」、ls="0"|「🖼️…開啟」、ls="1"|
|水平溢位|0|0|0|

### 重整偏好保留（關閉態重整，雙端同）
- heroOn=false、按鈕文案關閉態、ls="0"、HUD程序圖有；主角圖資源請求0（performance resource 無 bust_kirito/asuna/novice/silica/lisbeth/yui/sachi/klein 與 char_black/rapier/samurai/tamer/agil/novice；favicon char_black 亦未出現在資源清單）、SpriteAssets char:NOVICE/bust:kirito 未載入（status null）、NPC bust:f1Info=ready。溢位0、errors []。

## 版號/溢位/pageerror/CRC/存檔/守門

- 水平溢位雙端全案例0。pageerror/console error：模組+bundle雙端皆0（errors []）。
- CRC32三條：向量123456789→cbf43926；exportSaveData（version 10-6）→parseSaveBackup ok=true；竄改player.col後ok=false拒收（CRC32校驗失敗）。version改標10-5-18的匯出檔parse ok=true（舊存檔不壞）；存檔key sao_stage2_save_v1/格式不改。
- 守門：與10-5-18比對，實質差異僅 engine_core（開關狀態/預載過濾/drawHero與羈絆NPC門）、ui_core（程序SVG/槽位就地換圖/選單鈕/HUD/編隊/裝備/VN/dlg門）、css/fixes.css權威層、index.html（版號/系統鈕/r20節）、data_core版號文案、main.js匯出；其餘檔僅?v=版號。模組化不回退單檔、不新增F21+、不改10-3數值/冷卻/倍率/BOSS_CONFIG、16招式池凍結、搭檔莉茲貝特/幸/結衣+F6艾基爾型保留、鍵位未改、shadowBlur計數53=53未新增（grep行數口徑）、近版功能（菱形蜂巢/搖桿/相機跟隨/編隊離開/對話放大/白樣式長寬鎖/離屏名牌/左短血條/首領房右王條/藥水直排/裝備三欄）未動。
- bundle證明：css六檔內嵌（../assets改./assets）＋bun build main.js IIFE（?v=剝除）產 sao-10-6_bundle.html（1,169,119字元，css131,532/js978,346），bundle+assets雙端實測：徽章10-6、裝備開啟圖2/程序0→關閉圖0/程序2（NOVICE/YUI）、溢位0、errors []。
- 30人（20桌面+10手機）真引擎已跑，見 REPORT_30_PLAYERS_10_6.md（非真人實玩，harness口徑見報告；每人結尾裝備兩態切換全過）。
- 未宣稱：真機體感、董事長端實點待回報、GitHub任何動作（未做，每件須董事長同意）、Bs Company匯入（未指示未做）、左邊空間artifact更新（見交付回報widget_id或卡點；未驗證前不宣稱已更新）。
