# DV_CHECKLIST_10_5_4 — GitHub Pages bust 半身空白修復

基：10-5-3R 模組版（sao-10-5-3r）。版號 10-5-4。數值/存檔 key/CRC32/9 角名冊不改。

## 根因
使用者 GitHub Pages 截圖：情報官對話 A 槽只剩名稱膠囊（立繪框消失）、B 槽退純文字框，
console 僅 favicon 404；空間版正常。判定 fallback 鏈跑完：bust 載入失敗時 inline
onerror 與 vnImgSweep1051 的 error 監聽同事件雙觸發 vnImgFallback105，第一觸發切
小圖、第二觸發直接隱藏立繪框，小圖 fallback 沒機會顯示。Pages 慢速/快取舊 404/
新舊檔混版時 bust 首載失敗即整槽空白；空間同源快取正常故不重現。

## 修復
- [x] vnImgFallback105 同 src 防重入＋分段重試：bust 原圖 → bust `?v=10-5-4&r=1`
      cache-bust → 小圖 → 小圖 cache-bust → 才隱藏（A 框消失/B 退純文字）
- [x] vnImgSweep1051 移除 error 監聽（雙觸發源），改 load 監聽＋400/2500ms 延遲複查，
      渲染同幀不判死 complete+naturalWidth=0
- [x] vnFigureHtml105 / dialoguePortraitHtml 補 data-bust-src，Guide 立繪同分段重試
- [x] SpriteAssets 預載失敗 cache-bust 重試一次
- [x] CSS 權威層 .vnBustImg105,.vnSmallImg105,.dlgPortrait{opacity:1!important}
- [x] 模組版 css 六檔/main.js/全部 import 加 ?v=10-5-4，防 Pages 快取混版
- [x] 補 favicon（assets/chars/char_black.webp）消 404
- [x] 版號：title/verBadge/menuVer/VERSION_INFO/changelog/highlights/統計面板 10-5-4

## 1+1 真玩家驗證（模組版，子路徑 /Say-Oh/ 模擬 GitHub Pages）
注入：assets/busts/*.webp 無 query 一律 404（模擬快取舊 404），cache-bust 重試放行。
- [x] 桌面 1280x800：TAP TO START → 情報官對話 A bust_f1_info / B bust_novice+bust_asuna
      皆 stage=1 cache-bust 重試成功 naturalWidth=512 opacity=1，gone=0、非純文字、
      無水平捲軸、pageerror=0
- [x] 手機 402x874：同上 PASS，scrollW=402
- [x] 希爾薇對話 A/B 半身同規則顯示（雙端）
- [x] CRC32 saveCrc32=aa9865eb（雙端一致）；成就註冊表 100/unique/has100、奇蹟 0.2
- 註：對話以城鎮按 E 相同入口 openFunctionalNpc 開啟，搭檔設 FLASH_RAPIER 重現雙人 B 槽；
  LINK START 後建角流程未在本輪重跑（與 bust 修復無關，10-5-3R 已驗）。

## 打包
- sao-10-5-4/ 英文路徑 zip（your_files/sao-10-5-4_*.zip），含模組原始碼＋assets＋文件。
- GitHub 上傳由使用者決定（未代為 push）；上傳後 Pages 建議 Ctrl+F5 一次清舊快取。
