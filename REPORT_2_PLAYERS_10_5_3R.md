# SAO-RPG 10-5-3R 1+1 真玩家模組版可玩實跑報告

日期：2026-12-29（CST）｜版本：10-5-3R（模組化拆分，數值不改）｜
桌面 1280×800 ×1、手機 402×874（iPhone 17 Pro 直立規格，觸控模擬）×1。

## 方法（真引擎、非真人）

- Chromium（headless）載入模組化原始碼版（ES Module：main.js＋四 core＋
  data/index＋story 兩檔＋css 六檔），驅動真實 UI 流程（BS 進場點擊、
  LINK START、建角表單、NPC 對話按鈕、商店按鈕）與 `window.__game`
  真引擎 API（enterScene/hitMonster/damagePlayer/usePotion/buyItem/
  forgeUpgradeSlot/gmCompleteQuest/save/exportSaveData/parseSaveBackup）。
  戰鬥、掉落、經驗、金幣、商店、鍛造、成就、CRC32 結算皆引擎本體。
- 抽象化（承 20+10 報告口徑）：移動以鍵盤/觸控＋座標位移驗證；戰鬥壓縮命中
  = playerAtk×3、受擊以 damagePlayer 定額；主線以 gmCompleteQuest 結算一次；
  領主房進入命中後撤退，未打完整場領主戰。本輪目的為驗證模組版可玩與
  拆分無回歸，非全破統計；數值未改，10-5-3 的 20+10 全破 21/30 結論沿用。
- zip 本體驗證：打包後解壓至新目錄，以同一腳本再跑桌面＋手機各一輪。

## 結果（雙端各 20 項全 PASS）

| 項目 | 桌面 1280×800 | 手機 402×874 |
|---|---|---|
| boot 版號/badge/title | 10-5-3R | 10-5-3R |
| css/js 請求 | 14/14 200 | 14/14 200 |
| 建角→城鎮 F1 | Lv1 Col450 HP150/150 | Lv1 Col450 HP150/150 |
| NPC 對話 A/B 半身 | 512px、opacity 1、不壓暗 | 512px、opacity 1、不壓暗 |
| 攻略組情報官對話 A 槽 | bust_f1_info 512px 載入不空白 | 同左 |
| 商店紅窗 | 開啟/關閉正常 | 開啟/關閉正常 |
| 買藥水 | Col 450→350、持有 3→4 | Col 450→350、持有 3→4 |
| 野外擊殺 | 3 隻、EXP 0→60 | 3 隻、EXP 0→60 |
| 迷宮擊殺 | 1 隻 | 1 隻 |
| 領主房命中 | 伊爾方 HP 3300→3246 | 伊爾方 HP 3300→3246 |
| 主線推進結算 | Col→969（推進後） | Col→973（推進後） |
| 鍛造嘗試 | ok:true、失敗不降級、扣 150 Col | 同左 |
| 成就 | 註冊表 100 unique、解鎖 3 | 同左 |
| CRC32 三條 | 向量/往返/竄改拒收全過 | 全過 |
| 水平捲軸 | 無 | 無（402=402） |
| pageerror/console/requestfailed | 0/0/0 | 0/0/0 |

- 實跑中抓到並修正 1 項拆分回歸：CSS 內 `url('./assets/ui/bg_linkstart.webp')`
  在 css/ 下解析為 css/assets/ 404，改 `url('../assets/…')` 後雙端請求全 200。
- 截圖：sao-10-5-3r/test1053r/（桌面對話/野外/領主、手機城鎮/對話/商店紅窗）。
- 未測：iPhone 真機手勢（P1）、完整 20 層全破（沿用 10-5-3 統計）、
  file:// 直接開啟（ES Module CORS 限制，需靜態伺服器）。
