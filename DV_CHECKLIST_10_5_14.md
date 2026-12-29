# DV_CHECKLIST_10_5_14（DV特別看：手機編隊面板離開按鈕遮住）

日期：2026-12-29｜headless Chromium（非真機）｜手機402×874＋桌面1280×800。程式驅動 window.__game openSquad（全9角解鎖、組隊開放，複刻董事長截圖多卡情境），截圖 /tmp/dv1014_mobile.png、/tmp/dv1014_desktop.png（DV暫存）。

## 根因
- 董事長截圖：小隊編制面板近滿版高、角色卡高（圖＋多行＋設為隊長/搭檔兩顆大按鈕上下疊），底部「單人出戰」只露一半、「離開」被手機底部系統列/Muse底欄遮住，要求縮短。
- 原始碼：#panel max-height:calc(100dvh - 24px) 且整體 overflow:auto 置中，單人出戰/離開是捲動內容尾端兩顆全寬按鈕；面板底緣貼近視窗底，底欄一覆蓋就遮住離開，且要捲到底才點得到。

## 修復（ui_core.js openSquad 包裝＋css/fixes.css 權威層，僅編隊面板）
- 結構：內容包 .squadWrap1014 > .squadScroll1014（內捲）＋ .squadFoot1014（單人出戰/離開並排固定面板內底部，44px，不隨卡片捲走）。
- 手機≤560px直立：面板錨頂，高度 calc(100dvh - safe-area-inset-top - max(safe-area-inset-bottom, --bottom-padding) - 88px)，預留底部系統列/Muse底欄；寬 calc(100vw - 16px)。
- 卡片緊湊：情報官頭像56→36px、角色頭像56→40px、字級/間距縮小、設為隊長/搭檔改並排半寬36px（原上下疊44px×2）；首卡高179→138px、捲動總高1308→1103px。
- 桌面：面板高 min(740px, 100dvh-32px)，同享固定底部列，卡片原尺寸不變。

## 幾何實測（headless，safe-area=0）
|項目|手機402×874|桌面1280×800|
|---|---|---|
|面板|x8 y8 w386 h786 bottom794|x380 y30 w520 h740 bottom770|
|單人出戰|x21 y739 w176 h44 bottom783|x399 y713 w237 h44 bottom757|
|離開|x205 y739 w176 h44 bottom783|x644 y713 w237 h44 bottom757|
|離開距視窗底|91px|43px|
|elementFromPoint中心命中|單人/離開皆命中本體（未被遮）|皆命中本體|
|內容捲動|clientH707/scrollH1103 可捲，捲到底（scrollTop396）離開位置不變 bottom783|clientH651/scrollH1662 可捲，捲到底離開不變|
|模擬底欄--bottom-padding:64px|面板h722、離開bottom719、距底155px|—|
|模擬底欄--bottom-padding:34px|面板h752、離開bottom749、距底125px|—|

## 點擊實測
- 設為搭檔：BLACK_SWORDSMAN→LISBETH 成功（雙端）；設為隊長：NOVICE→FLASH_RAPIER 成功（雙端）；9卡、隊長鈕9、搭檔鈕9。
- 單人出戰：partnerId→null，面板保持開啟、離開仍 bottom783（手機）；離開：overlay display none、paused=false，面板關閉（雙端）。

## 版號/溢位/pageerror/CRC/存檔
- 版號全同步10-5-14：title「刀劍神域 10-5-14」、徽章10-5-14、menuVer10-5-14、VERSION_INFO version/build/label=10-5-14、summary/highlights/changelog已加本版（歷史保留）、模組/css/main ?v=10-5-14（?v=10-5-13殘留0，共換60處）。
- 水平溢位：手機 scrollWidth-innerWidth=0；桌面0。pageerror/console error：雙端皆0。
- CRC32三條：向量123456789→cbf43926；exportSaveData（version 10-5-14）→parseSaveBackup往返 ok；竄改player.col後拒收。10-5-13版號信封 parse ok，舊存檔不壞。
- 守門：模組化不回退單檔、不新增F21+、不改10-3數值/冷卻/倍率/BOSS_CONFIG、16招式池凍結、搭檔莉茲貝特/幸/結衣＋F6艾基爾型保留、鍵位不改、菱形HUD/搖桿/相機跟隨（10-5-12/13）未動、未新增每幀shadowBlur、存檔key/格式不改。
- 30人（20桌面+10手機）真引擎已跑：全破30/30、exception0，見REPORT_30_PLAYERS_10_5_14.md（非真人實玩，harness口徑見報告）。
- 未宣稱：真機體感/safe-area實機值、董事長端實點待回報、GitHub任何動作（未做，每件須董事長同意）、Bs Company匯入（未指示未做）、左邊空間artifact更新（本子代理artifact工具僅restore/share/unshare、無edit/inspect，待父層以既有bundle+assets方式更新dao-jian-shen-yu-v2並回填widget_id）。
