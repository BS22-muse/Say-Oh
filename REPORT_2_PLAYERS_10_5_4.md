# REPORT_2_PLAYERS_10_5_4 — 1+1 真玩家實跑

環境：模組版 sao-10-5-4 以子路徑 /Say-Oh/ 供檔（模擬 GitHub Pages 專案站），
route 注入 assets/busts/*.webp 無 query 一律 404（模擬 Pages 快取舊 404/部署未完成），
cache-bust query 放行。雙端各注入 23 次 bust 404。

## 桌面玩家 1280x800 — PASS
- 版號徽章 10-5-4，TAP TO START 進場，城鎮 F1。
- 情報官對話（搭檔亞絲娜雙人 B 槽）：A bust_f1_info、B bust_novice＋bust_asuna
  首載 404 → stage=1 `?v=10-5-4&r=1` 重試成功，naturalWidth=512、opacity=1、
  vnFigureGone=0、非純文字 fallback、scrollW=1280 無水平捲軸、pageerror=0。
- 希爾薇對話：A bust_sylvi_idle＋B 雙半身同樣重試成功顯示。
- CRC32 aa9865eb；成就註冊表 100 項 unique、#100 存在、奇蹟比例 0.2。

## 手機玩家 402x874（觸控）— PASS
- 同桌面流程：情報官/希爾薇 A/B 半身皆 cache-bust 重試後 512px 顯示，
  gone=0、scrollW=402 無水平捲軸、pageerror=0、CRC32 一致。

## 誠實註記
- 對話開啟用與城鎮按 E 相同入口 openFunctionalNpc；搭檔以狀態設 FLASH_RAPIER
  重現使用者截圖的雙人 B 槽。LINK START 後建角/戰鬥流程本輪未重跑（10-5-3R 已驗，
  本輪只動 bust fallback/CSS 快取/版號）。
- GitHub Pages 實站未驗（上傳需使用者同意）；子路徑＋404 注入為等效模擬。
