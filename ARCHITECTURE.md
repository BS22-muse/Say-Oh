# SAO-RPG ARCHITECTURE（10-3）
原生 ES Module、靜態伺服器執行、無打包器。assets 88 webp 路徑不變。
## 結構與職責
- index.html：骨架、viewport鎖縮放、搖桿/按鈕、BS進場；載入 css 五檔與 main.js
- main.js：入口、touchGuards924、主迴圈
- css/base|hud|controls|modals|vn.css：由原 style.css 413 條規則依選擇器分類拆分（base113/hud91/controls79/modals50/vn80）
- data/index.js：統一 re-export；data/core.js：原 data.js 全部配置；chars/skills/items/shops/enemies/bosses/npcs/floors.js：分類轉出介面；data/story/main_f6_10.js、main_f11_20.js：原 data_f6_10/data_f11_20；main_f1_5/bonds/side.js：分類轉出
- engine/core.js：原 engine.js（投影/碰撞/渲染/音效/存檔）；iso/render/audio/save.js：轉出介面
- gameplay/core.js：原 gameplay.js（戰鬥/AI/任務/經濟/GM，rand 50 沿用）；combat/ai/quests/economy/gm.js：轉出介面
- ui/core.js：原 ui.js；hud/menu/shop_ui/vn_ui/touch_ui.js：轉出介面
## 相依
main→data/index,engine/core,gameplay/core,ui/core；engine↔gameplay↔ui 循環相依保留於 core（未硬拆，避免行為改變，列後續遷移）；分類模組→core。
## 遷移對照
data.js→data/core.js；data_f6_10→data/story/main_f6_10；data_f11_20→data/story/main_f11_20；engine/gameplay/ui.js→各 core.js；style.css→css/五檔。
## 誠實註記
本輪完成目錄/介面層拆分與 CSS 實拆；邏輯實作仍集中 core.js，分類檔為轉出介面，尚未逐函式搬移（循環相依風險）。不新增 DV/GM，window.__game 沿用。

## 10-3 回歸修復
css/fixes.css 最後載入，恢復原 style.css 中 #onboard.beam/beamZoom、VN對話框/金三角、#itemBar、#chatLog、#panel 原始cascade順序（82條規則）。返回LINK流程 returnToLinkStart 重置狀態後 showLinkStart。版號全數 10-3。DV清單見 DV_CHECKLIST_10_1_1.md（50條）。

## 10-3
雙人六槽強化（EQUIP_SLOTS）、顏色分級 RARITY_TIERS（白5/藍8/紫12/金15上限）、樓層掉率 floorRarityWeights/rollRarity、forgeUpgradeSlot（成功率/降級/保護石）、dismantleSafe（穿戴中12槽不誤拆）、ensureEquipSlots 存檔遷移補齊。裝備製作未做。

## 10-3 補完（鍛造雙人六槽 UI 接進畫面，版號維持 10-3）
- openForge upgrade 分頁：隊長/搭檔切換（無搭檔 disabled 註明未上陣）、六槽選擇器（主武器/副手/盾牌/頭盔/胸甲/護手/手套/靴子/護腿）、顏色徽章（rarityOfItem＋RARITY_TIERS 色）、選中槽詳情（等級/成功率/Col/材料持有/缺料缺Col明確提示不扣/保護石勾選持有0 disabled/滿級空槽 disabled）、結果訊息 window._forgeMsg、強化後面板即時更新；拆解分頁維持只拆背包。ACCESSORY 不在六槽、鍛造面板不顯示（裝備系統本身未改）；OFFHAND/HELM/GLOVES/BOOTS 無對應物品，空槽顯示（無裝備）不可強化，不捏造物品。
- 資料對齊：隊長裝備 S.player.equip、搭檔 charStates[partnerId].equip（forgeEquipOf）；強化等級統一 S.player.upgrades[itemId]（與 weaponUpgradeLv/playerAtk 同存法，隊長主武器強化即時反映攻擊）；ensureEquipSlots 只補 equip 六槽 null 並清除舊版誤塞的 upgrades 槽名鍵、不污染 upgrades；舊三槽存檔遷移保留武器等級與 ACCESSORY。
- 上限對齊：WEAPON 用 weaponMaxUpgradeLv（一般+10/聖潔細劍+15/闡釋者+20，不被顏色上限蓋掉，DV-1357）；非武器槽用 RARITY_TIERS.maxUpgrade（白5/藍8/紫12/金15）。
- forgeUpgradeSlot 觸發 questOnUpgrade/tutorialOnUpgrade（比照 tryUpgrade）；dismantleSafe 穿戴判定涵蓋隊長 equip＋搭檔 charStates equip 全部槽（含 ACCESSORY）。
- CSS：css/fixes.css 末尾新增 forge 面板樣式（最後載入、不動 cascade）；手機直向兩欄/橫向三欄、面板 max-height 內捲動不與底部頻道/輪盤重疊（真機手勢仍 P1）。

## 10-3 修復2/3/5
四槽裝備 SLOT_ITEMS_1022 補齊；rarityOfItem 依價格/名稱分級（妖刀金）；死亡面板900ms延遲加 S.player.dead 守衛不覆寫。

## 10-3 修2/3/5（實跑檢測問題）
- 修2 四槽裝備可穿：SLOT_ITEMS_1022（守護者盾牌/鐵製頭盔/皮革護手/旅人靴子，含 def/hpBonus/str）併入 ITEM_CONFIG，武具交易所 F1 上架；雙人裝備面板顯示六槽＋飾品；getComputedStats 計入四槽屬性、equipPower 通用計算。
- 修3 妖刀金色：rarityOfItem 對妖刀．櫻吹雪/妖刀．雷光判 gold（傳說），rarityTierOf 同步 legend 金框。
- 修5 死亡面板不覆寫：showPanel 遞增 S._panelSeq；finalizeDeath 900ms 後若已有其他面板開啟則延後等待其關閉才顯示死亡面板；死亡期間可關閉非死亡面板（_deathPanelShown 守門）。

## 10-3
分材強化、固定藥水階梯、搭檔HP2.5x、更新日誌結構化、DV1371-1400。

## 10-3
四core搬根目錄 data_core/engine_core/gameplay_core/ui_core，相對路徑已改。

## 10-3
藥水200/1200/2500/4000價100/3000/5000/10000；稀有度野外/迷宮-6/首領-12；R/T重疊修。

## 10-3
奇蹟25%單場1次、首領保底降階、任務去重、拆解回收、額外3件F11-20、金幣斜率壓低。

## 10-3
奇蹟20%、itemBar橫排修、成就100、防通膨。

## 10-3 成就系統與奇蹟 20%
- data_core.js：ACHIEVEMENTS 100 條註冊表、MIRACLE_REVIVE{hpRatio:0.20,perBattleLimit:1}、MITHRIL_SERIES_103。
- gameplay_core.js：成就引擎 achEnsure/achMetricValue/achCheck（防重入）/achBump/achFlag 與各事件鉤子；onPlayerDeath 套用 20%＋單場上限。
- engine_core.js：save/load achievements/titles/achStats 欄位與舊存檔遷移。
- ui_core.js：openAchievements 面板；index.html 選單「🏆 成就」。
