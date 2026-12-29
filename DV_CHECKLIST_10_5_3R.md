# DV_CHECKLIST_10_5_3R — 模組化原始碼拆分（數值不改）

承接 10-5-3 守穩基準（10-3 核心數值、CRC32 三條、不新增 F21+、#itemBar 直排、
R/T 零交集、Y 鍵、防卡頓、402×874 觸控鍵盤預設顯示且無底部水平捲軸、
框內零疊字、紅色商店視窗、B 槽不壓暗）。

## 一、拆分結構（仿 10-3 output_1227_0217）

- [x] `index.html` 骨架＋`main.js` 入口；根目錄四 core 與 index 同層：
      `data_core.js`／`engine_core.js`／`gameplay_core.js`／`ui_core.js`。
- [x] `css/` 六檔 base|hud|controls|modals|vn|fixes，依單檔 style 區段標記拆分、
      載入順序不變；尾端權威 style 併入 fixes.css 末尾保 cascade；
      CSS `url('./assets/…')`→`url('../assets/…')`（實跑抓到 css/assets 404 後修正）。
- [x] `data/`：index 統一 re-export＋chars/skills/items/shops/enemies/bosses/npcs/floors
      分類轉出；`data/story/` main_f1_5|bonds|side 轉出、main_f6_10/main_f11_20 實作。
- [x] `engine/` iso|render|audio|save、`gameplay/` combat|ai|quests|economy|gm、
      `ui/` hud|menu|shop_ui|vn_ui|touch_ui 分類轉出（export * from core）。
- [x] import/export 依跨段引用自動還原（頂層宣告全 export）；
      SIDE_QUESTS/CHARACTER_STORIES 經 data_core re-export；
      分類轉出僅現存符號（RESIDENT_NPCS/SHOP_STOCK 已不存在，不轉出）。
- [x] 循環相依守衛：成就系統在 data_core 段形成 data↔engine/gameplay/ui 循環，
      main.js engine 優先 import，求值順序 story→gameplay→ui→data→engine→main，
      檔頭註解標明勿調換順序。
- [x] 託管 shim（__saoConfirm/觸控守衛/返回 LINK 二次確認/統計面板切換）併入 main.js。
- [x] `bun build main.js` 重新打包成功（8 modules），分類轉出檔逐一打包成功，
      import/export 解析無誤。
- [x] zip 英文內部路徑 `sao-10-5-3r/`＋UTF-8 旗標，含 assets 132 張 webp；
      解壓後再跑 1+1 驗證 zip 本體可玩（見報告）。

## 二、1+1 真玩家模組版可玩實跑（桌面 1280×800＋手機 402×874 觸控）

- [x] 雙端 boot：`window.__game` 就緒、版號/badge/title 皆 10-5-3R，
      css 六檔＋main/engine/gameplay/ui/data/index/data_core/story 兩檔共 14 請求全 200。
- [x] BS 進場→LINK START→建角→城鎮 F1（Lv1、Col 450、HP 150/150），移動有位移。
- [x] NPC 對話（希爾薇）：A 槽 bust_sylvi_idle、B 槽 bust_novice 皆 naturalWidth 512、
      opacity 1、brightness(1) 不壓暗，名稱僅框外膠囊。
- [x] 攻略組情報官（squad）對話 A 槽 bust_f1_info 512px 載入不空白（GitHub 截圖對照）。
- [x] 點「開啟商店」跳出獨立紅色商店視窗（shopWindowOpen105=true），關閉回對話；
      買初級回復藥水 Col 450→350、持有 3→4。
- [x] 野外戰鬥擊殺 3 隻（EXP 0→60）、迷宮擊殺 1 隻、領主房進入並命中
      狗頭人領主．伊爾方 HP 3300→3246；主線 gmCompleteQuest 推進結算
      （抽象口徑同 20+10 報告）；鍛造嘗試有結算（ok:true、本次失敗不降級、扣 150 Col）。
- [x] 成就註冊表 100 項 unique、本輪解鎖 3；版本面板顯示 10-5-3R。
- [x] CRC32 三條：向量 `123456789→cbf43926`、匯出/解析往返一致、
      竄改 level 後解析拒收。
- [x] 雙端無水平捲軸（scrollWidth=innerWidth）、pageerror/console error 0、
      requestfailed/4xx 0。截圖見 sao-10-5-3r/test1053r/。

## 三、守穩

- [x] 數值/存檔 key/道具 ID/9 角名冊不改；原本 10-5-3 託管單檔不動（版號維持 10-5-3），模組版另放 sao-10-5-3r/，玩法程式碼同源逐段對應。
- [ ] 真機手勢（iPhone 實機）仍 P1 未測；模組版需靜態伺服器，file:// 會被 module CORS 擋。
