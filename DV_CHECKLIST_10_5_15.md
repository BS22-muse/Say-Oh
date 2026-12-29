# DV_CHECKLIST_10_5_15（DV特別看：結衣/幸對話圖放大＋主選單白色形式）

日期：2026-12-29｜headless Chromium（非真機）｜手機402×874＋桌面1280×800。程式驅動 window.__game openNpcHub('squad')（隊長幸＋搭檔結衣，複刻董事長截圖2；另測隊長結衣＋搭檔莉茲貝特）與 toggleSaoMenu，截圖 /tmp/dv1015_mobile_dialogue.png、/tmp/dv1015_mobile_menu.png、/tmp/dv1015_desktop_menu.png（DV暫存）；改版前基準截圖 /tmp/dv1015base_mobile_dialogue.png。

## 根因（結衣/幸圖小）
- bust 圖本身留白為主因，CSS 尺寸為次因：結衣 bust_yui 640×768、人物 alpha 內容 bbox (191,134)-(449,750)，僅佔寬 258/640=40%、高 616/768=80%；幸 bust_sachi 內容 (150,99)-(490,750) 佔寬 53%、高 85%；莉茲貝特 bust_lisbeth 佔寬 61%、高 85%。主講者情報官 bust_f1_info 512×640 內容 (25,16)-(492,640) 佔寬 91%、高 98%。
- 三人同用 .vnBustBox105（aspect 5/6、object-fit:contain），留白直接吃掉視覺份量；B 槽雙人框又小於 A 槽（手機 112×134.4 vs 122×146.3px）。
- 改版前手機實測人物內容尺寸：情報官 106.8×142.7px、幸 59.5×113.9px（高為情報官 80%）、結衣 45.2×107.8px（76%）。

## 修復（ui_core.js 標記＋css/fixes.css 權威層，不改圖檔）
- 不裁圖檔：同圖亦作地圖 sprite（ASSET_CONFIG.CHARS SACHI/LISBETH/YUI），裁圖會連帶改地圖角色大小；改對話框內留白補償。
- vnFigureHtml105/dialoguePortraitHtml 依 bust 檔名標 data-bust1015="yui|sachi|lisbeth"；fixes.css 權威層結衣 transform:scale(1.24) origin 50% 92%、幸/莉茲貝特 scale(1.16) origin 50% 94%（origin 貼底部不裁頭頂，截圖驗頭頂完整）；框 overflow:hidden，放大不溢位、不遮台詞（.vnBottom 位置不變）與按鈕。A/B 槽與單張 dlgPortrait 一致化，其他角色不動。

## 對話圖實測（人物內容 px，img 渲染矩形×alpha 內容佔比，含 transform）
|角色|手機402×874 框|手機內容|桌面1280×800 框|桌面內容|
|---|---|---|---|---|
|攻略組情報官（主講者）|122×146.3|106.8×142.7|167.8×201.3|146.9×196.3|
|幸（隊長）|112×134.4|69.0×132.2（高=主講者93%，改版前113.9）|160.1×192.1|98.7×188.9（96%）|
|結衣（搭檔）|112×134.4|56.0×133.7（高=主講者94%，改版前107.8）|160.1×192.1|80.0×191.1（97%）|
- 寬度仍窄於情報官屬人物本身纖細（內容寬佔比低），高度已與主講者相近；隊長結衣＋搭檔莉茲貝特組合框尺寸同上（112×134.4 手機），natural 640×768 載入正常。
- 對話面板手機 x12 w378、.vnBottom y549.4 h174.6（與改版前相同），任務/開啟商店/離開按鈕位置不變；水平溢位 0（對話/選單/結束三時點皆 0，雙端）。

## 主選單白形式實測
- #saoMenu computed：background rgba(246,247,249,0.93)（白半透明）、color rgb(58,63,71) 深灰、border 1px rgba(130,140,155,0.55)、radius 12px、backdrop blur；母項按鈕 bg rgba(255,255,255,0.85) 字 rgb(47,52,61)，子項透明底字 rgb(69,75,86)，細分隔線 border-bottom rgba(150,160,175,0.45)；箭頭 rgb(138,147,163)、版號 rgb(124,133,148)、紅點 rgb(255,59,48) 不變。hover #e9edf3、active #d9e2ee、focus-visible 橘框 #f0a53c（CSS 權威層，白底可辨）。
- 幾何：手機選單 x12 y168 w232 h346；桌面 x12 y172 w248 h366。五母項（角色/物品/冒險與成就/系統/帳號）逐一點擊皆可展開/收合（aria-expanded 切換、子項可見數 2/2/2/8/2），素質配點 (C) 點擊開面板且選單關閉（overlay flex、panel 有內容）。
- 範圍：僅 #saoMenu 樹（含子選單 children 同白形式）；#panel 子面板（素質/編隊/物品等內容）不連帶、維持深藍，截圖驗可讀。功能/鍵位不改。

## 版號/溢位/pageerror/CRC/存檔
- 版號全同步 10-5-15：title「刀劍神域 10-5-15」、徽章 10-5-15、menuVer 10-5-15、VERSION_INFO version/build/label=10-5-15、summary/highlights/changelog 已加本版（歷史保留）、模組/css/main ?v=10-5-15（?v=10-5-14 殘留 0，共換 60 處/32 檔）。程式碼中 10-5-14 僅剩歷史敘述（summary 承接句、highlights/changelog 舊條目、fixes.css 10-5-14 區塊註解、index.html 承接註解）與歷史 DV/REPORT 檔名。
- 水平溢位：手機/桌面皆 0。pageerror/console error：雙端皆 0（errors []）。
- CRC32 三條：向量 123456789→cbf43926；exportSaveData（version 10-5-15）→parseSaveBackup 往返 ok；竄改 player.col 後拒收。10-5-14 版號信封 parse ok，舊存檔不壞。
- 守門：與 10-5-14 全檔比對，扣除版號字串後實質差異僅 4 檔（css/fixes.css 權威層、ui_core.js data-bust1015 標記、data_core.js/index.html 版號文案），其餘僅 ?v= 版號；模組化不回退單檔、不新增 F21+、不改 10-3 數值/冷卻/倍率/BOSS_CONFIG、16 招式池凍結、搭檔莉茲貝特/幸/結衣＋F6 艾基爾型保留、鍵位不改、菱形 HUD/搖桿/相機跟隨/編隊面板（10-5-12/13/14）未動、shadowBlur 計數 51=51 未新增、存檔 key/格式不改。
- bundle 證明：/tmp/bundle_sao.py（css 六檔內嵌＋bun build main.js IIFE，承既有打包法）產 /tmp/sao1015_bundle.html（1,127,916 bytes，css 107,312/js 963,017），含 data-bust1015 與白選單 CSS；bundle＋assets 以靜態伺服器跑同一 DV harness，雙端徽章 10-5-15、errors []。
- 30 人（20 桌面+10 手機）真引擎已跑：全破 30/30、exception 0，見 REPORT_30_PLAYERS_10_5_15.md（非真人實玩，harness 口徑見報告）。
- 未宣稱：真機體感、董事長端實點待回報、GitHub 任何動作（未做，每件須董事長同意）、Bs Company 匯入（未指示未做）、左邊空間 artifact 更新（本子代理 artifact 工具僅 restore/share/unshare、無 edit/inspect，待父層以既有 bundle+assets 方式更新 dao-jian-shen-yu-v2 並回填 widget_id）。
