# SAO-RPG ARCHITECTURE（10-2-6）
原生 ES Module、靜態伺服器執行、無打包器。assets 88 webp 路徑不變。
## 結構與職責
- index.html：骨架、viewport鎖縮放、搖桿/按鈕、BS進場；載入 css 五檔與 main.js
- main.js：入口、touchGuards924、主迴圈
- css/base|hud|controls|modals|vn.css：由原 style.css 413 條規則依選擇器分類拆分（base113/hud91/controls79/modals50/vn80）
- data/index.js：統一 re-export（export * from '../data_core.js'）；data_core.js（根目錄，與 index.html 同層）：原 data.js 全部配置，story 匯入改 './data/story/main_f6_10.js'／'./data/story/main_f11_20.js'；chars/skills/items/shops/enemies/bosses/npcs/floors.js：分類轉出介面（from '../data_core.js'）；data/story/main_f1_5/bonds/side.js：分類轉出（from '../../data_core.js'）；data/story/main_f6_10.js、main_f11_20.js：原 data_f6_10/data_f11_20
- engine_core.js（根目錄）：原 engine.js（投影/碰撞/渲染/音效/存檔），import './data/index.js'／'./gameplay_core.js'／'./ui_core.js'；engine/iso|render|audio|save.js：轉出介面（export * from '../engine_core.js'）
- gameplay_core.js（根目錄）：原 gameplay.js（戰鬥/AI/任務/經濟/GM，rand 50 沿用），import './data/index.js'／'./engine_core.js'／'./ui_core.js'；gameplay/combat|ai|quests|economy|gm.js：轉出介面（export * from '../gameplay_core.js'）
- ui_core.js（根目錄）：原 ui.js，import './data/index.js'／'./engine_core.js'／'./gameplay_core.js'；ui/hud|menu|shop_ui|vn_ui|touch_ui.js：轉出介面（export * from '../ui_core.js'）
## 相依
main→./data/index.js,./engine_core.js,./gameplay_core.js,./ui_core.js；engine↔gameplay↔ui 循環相依保留於 core（未硬拆，避免行為改變，列後續遷移）；分類模組→core。
## 遷移對照
data.js→data_core.js（10-2-4 由 data/core.js 搬根目錄）；engine/core.js→engine_core.js；gameplay/core.js→gameplay_core.js；ui/core.js→ui_core.js；data_f6_10→data/story/main_f6_10；data_f11_20→data/story/main_f11_20；style.css→css/五檔。
## 誠實註記
本輪完成目錄/介面層拆分與 CSS 實拆；邏輯實作仍集中四個根目錄 *_core.js，分類檔為轉出介面，尚未逐函式搬移（循環相依風險）。不新增 DV/GM，window.__game 沿用。

## 10-2-2 回歸修復
css/fixes.css 最後載入，恢復原 style.css 中 #onboard.beam/beamZoom、VN對話框/金三角、#itemBar、#chatLog、#panel 原始cascade順序（82條規則）。返回LINK流程 returnToLinkStart 重置狀態後 showLinkStart。版號全數 10-2-2。DV清單見 DV_CHECKLIST_10_1_1.md（50條）。

## 10-2-2
雙人六槽強化（EQUIP_SLOTS）、顏色分級 RARITY_TIERS（白5/藍8/紫12/金15上限）、樓層掉率 floorRarityWeights/rollRarity、forgeUpgradeSlot（成功率/降級/保護石）、dismantleSafe（穿戴中12槽不誤拆）、ensureEquipSlots 存檔遷移補齊。裝備製作未做。

## 10-2-2 補完（鍛造雙人六槽 UI 接進畫面，版號維持 10-2-2）
- openForge upgrade 分頁：隊長/搭檔切換（無搭檔 disabled 註明未上陣）、六槽選擇器（主武器/副手/盾牌/頭盔/胸甲/護手/手套/靴子/護腿）、顏色徽章（rarityOfItem＋RARITY_TIERS 色）、選中槽詳情（等級/成功率/Col/材料持有/缺料缺Col明確提示不扣/保護石勾選持有0 disabled/滿級空槽 disabled）、結果訊息 window._forgeMsg、強化後面板即時更新；拆解分頁維持只拆背包。ACCESSORY 不在六槽、鍛造面板不顯示（裝備系統本身未改）；OFFHAND/HELM/GLOVES/BOOTS 無對應物品，空槽顯示（無裝備）不可強化，不捏造物品。
- 資料對齊：隊長裝備 S.player.equip、搭檔 charStates[partnerId].equip（forgeEquipOf）；強化等級統一 S.player.upgrades[itemId]（與 weaponUpgradeLv/playerAtk 同存法，隊長主武器強化即時反映攻擊）；ensureEquipSlots 只補 equip 六槽 null 並清除舊版誤塞的 upgrades 槽名鍵、不污染 upgrades；舊三槽存檔遷移保留武器等級與 ACCESSORY。
- 上限對齊：WEAPON 用 weaponMaxUpgradeLv（一般+10/聖潔細劍+15/闡釋者+20，不被顏色上限蓋掉，DV-1357）；非武器槽用 RARITY_TIERS.maxUpgrade（白5/藍8/紫12/金15）。
- forgeUpgradeSlot 觸發 questOnUpgrade/tutorialOnUpgrade（比照 tryUpgrade）；dismantleSafe 穿戴判定涵蓋隊長 equip＋搭檔 charStates equip 全部槽（含 ACCESSORY）。
- CSS：css/fixes.css 末尾新增 forge 面板樣式（最後載入、不動 cascade）；手機直向兩欄/橫向三欄、面板 max-height 內捲動不與底部頻道/輪盤重疊（真機手勢仍 P1）。

## 10-2-2 修復2/3/5
四槽裝備 SLOT_ITEMS_1022 補齊；rarityOfItem 依價格/名稱分級（妖刀金）；死亡面板900ms延遲加 S.player.dead 守衛不覆寫。

## 10-2-2 修2/3/5（實跑檢測問題）
- 修2 四槽裝備可穿：SLOT_ITEMS_1022（守護者盾牌/鐵製頭盔/皮革護手/旅人靴子，含 def/hpBonus/str）併入 ITEM_CONFIG，武具交易所 F1 上架；雙人裝備面板顯示六槽＋飾品；getComputedStats 計入四槽屬性、equipPower 通用計算。
- 修3 妖刀金色：rarityOfItem 對妖刀．櫻吹雪/妖刀．雷光判 gold（傳說），rarityTierOf 同步 legend 金框。
- 修5 死亡面板不覆寫：showPanel 遞增 S._panelSeq；finalizeDeath 900ms 後若已有其他面板開啟則延後等待其關閉才顯示死亡面板；死亡期間可關閉非死亡面板（_deathPanelShown 守門）。

## 10-2-3 體感平衡
- 分材強化：RARITY_TIERS.matId/matCount（白=野豬獠牙x2/藍=精鋼礦x2/紫=秘銀結晶x2/金=傳說核心x1），forgeTierFor(id,nextLv) 覆寫材料、成功率/Col 沿用 upgradeTier（rand 50）；forgeMatDropsForFloor(f) F1–F20 材料掉落不中斷（金核心 F16+）；拆解依稀有度返材。
- 12 槽獨立：upgrades 鍵改 `who:slot:itemId`（getUpgradeLv/setUpgradeLv），舊存檔 legacy itemId 鍵讀取時種子遷移、之後各自獨立；存檔驗證允許新鍵。
- 固定藥水：POTION_TIERS_1023 初+200/50Col、中+800/400(F6)、高+2500/1500(F11)、特+8000/5000(F16)，usePotion(forceId?) 快捷欄依缺血自動選階、滿血不浪費、搭檔力竭復活 50% 不變、CD 8s。
- 搭檔 HP：partnerMaxHp ×2.5。復活水晶價格/規則不變。
- 版號：VERSION_INFO version/build/label 統一 10-2-3，openVersion 結構化（摘要/重點/可收合歷史、內捲動 touch-action pan-y）。
- 驗證：DV-1371～1400 30 條真引擎斷言全 PASS；20 桌面＋10 手機（402×874 觸控）六欄統計見 REPORT_30_PLAYERS_10_2_3.md 與頁面「📊 30人實跑統計」；手機直立 chatLog 縮寬避 itemBar、底部安全區 padding。

## 10-2-4 四 core 搬根目錄
- 來源：階段十-2-4/DE/output_1227_0012。data/core.js→data_core.js、engine/core.js→engine_core.js、gameplay/core.js→gameplay_core.js、ui/core.js→ui_core.js，皆與 index.html 同層，方便 GitHub 只覆蓋常改檔。
- 相對路徑：main.js→./engine_core.js／./gameplay_core.js／./ui_core.js（data 仍 ./data/index.js）；四 core 互 import 改 ./ *_core.js 與 ./data/index.js；data/* 分類檔→../data_core.js、data/index.js→../data_core.js、data/story/* 分類檔→../../data_core.js；engine|gameplay|ui/* 分類檔→../*_core.js；data_core.js 內 story 匯入須為 ./data/story/main_f6_10.js／./data/story/main_f11_20.js（不可寫 ./story/）。
- Muse 空間為單檔 bundle：四 core 以 data_core／engine_core／gameplay_core／ui_core 同名區段併入 index.html，區段標記對應根目錄檔名；10-2-3 平衡（分材/固定藥水 50/400/1500/5000/搭檔 HP 2.5x/12 槽獨立）與存檔 key 全保留，不回退。
- 版號：VERSION_INFO version/build/label、標題、verBadge、menuVer 統一 10-2-4；更新日誌新增 10-2-4 與 10-2-3 歷史條目。

## 10-2-5 藥水新階梯／稀有度三來源分表／紫裝掉落池
- 藥水：POTION_HP_SMALL/MID/LARGE/ELIXIR 固定回血 200/1200/2500/4000 HP、價 100/3,000/5,000/10,000 Col（解鎖 F1/F6/F11/F16 不變）；特級改名頂級；itemDesc 同步，無 800/8000 殘留。
- 稀有度：rarityWeightsFor(floor,source)（別名 floorRarityWeights）野外基準 F1 70/22/6/2→F20 25/27/28/20 線性插值；dungeon 白-6 藍紫金各+2；boss 白-12 各+4；clamp>=0 後正規化 100%。rollRarity(floor,source,rng)。
- 掉落池：DROP_F{f}_{WHITE|BLUE|PURPLE|GOLD}_{7部位} 共 560 件於載入時生成進 ITEM_CONFIG，rarity 欄位優先於價格推導（rarityOfItem/rarityOf/rarityTierOf 統一）；killMonster 野外 10%/迷宮 15%/菁英 40% 掉裝（equipmentDropChance/rollEquipmentDrop），rollBossDrops 保底加擲 1 件 boss 來源稀有度裝並合併同 id。
- 去重：F11–F20 首領 sGear 改 DROP_F{f}_PURPLE_ACCESSORY；F15/F18 招牌改水晶之心/管理員徽章（原材料）；任務撞車金裝 8 件改對應樓層紫裝。
- R/T 技能鈕：#combat ult right:95→88px、bottom:145→148px，桌面/手機框框交集 0。
- 驗證：30 條任務型 DV 雙端 30/30、rand50 50/50、30 人真引擎全破 23/30（見 DV_CHECKLIST_10_2_5.md、REPORT_30_PLAYERS_10_2_5.md）。

## 10-2-6 結構派（來源：階段十-2-6/DE/output_1227_0143）
- BALANCE_1026 平衡層（rarityOfItem 後）：miracle{hpRatio:0.25,perBattle:1}、extraGuarantees 分段、colMultipliers F11–F20 斜率；beginBattle/endBattle/miracleBattleState 管理單場上限（領主房整場一場、野外/迷宮仇恨戰鬥、脫戰 3 秒/切場景/回城/死亡重置），player.miracleBattleUsed/floorDeaths/_earlySupportGranted 存讀相容（舊存檔預設值）。
- 首領：rollBossDrops F6–F10 保底降階（downgradeGuaranteedItem/capGuaranteedRarityItem→同部位紫裝、招牌改機率、uniqueGuaranteedItem 同名轉部位）；額外三件 bossExtraGuaranteeCount（F1–10=0、F11–13=1、F14–16=2、F17–20=3，順序 S裝/稀有度裝/最後一擊裝，killMonster lastAttack 同步開放數）；bossDropText 同步說明。
- 任務：grantQuestRewardItem 已持有轉拆解素材；主線/支線 rewardItem 與同層首領同 ID 撞車 0；F9 聖潔細劍領主擊殺單一來源；紀念飾品改紫裝。
- 拆解：salvageYieldFor 多項回收，重複/低裝等金裝→傳說核心＋MAT_REFORGE_EMBRYO（重鑄胚子，undroppable、售價 0，鍛造保護可代保護石）；salvageEquip 鍛造拆解頁同步顯示。
- 經濟：colMultiplierFor/scaledCol/questRewardCol/sellPriceFor 統一縮放（怪物/首領/任務/出售/寶箱），顯示金額與入帳一致；F1–F10 倍率 1。
- F2 支援：F1–F2 未組隊領主傷害 ×0.72、F2 領主 HP ×0.85、同層死亡 2 次回城補初級藥水 x5。
- 驗證：30 DV 雙端 30/30、rand50 50/50、30 人真引擎全破 23/30（見 DV_CHECKLIST_10_2_6.md、REPORT_30_PLAYERS_10_2_6.md）。

## 10-3 成就與收尾（補跑驗收）
- 奇蹟復活水晶 20% HP（單場 1 次）；#itemBar 刪無條件橫排裸規則，雙端直排 0 重疊；成就 100 項（ACH_DEFS_103＋事件鉤子＋achievements/titles/achStats/bossMaxHit 存檔遷移，#100 防遞迴，獎勵防通膨）；F10 首領最大單擊逐層 bossMaxHit 只升不降；秘銀任務獎勵命名跨層差異化。
- 驗證（補跑）：30 DV 雙端各 30/30、rand50 50/50（seed=20261228）、30 人真引擎全破 27/30（桌面 19/20、手機 8/10）、成就全體平均 65.3/100／全破組 69.3/100、#100 達成 0/30；樓層表含各層破關時成就解鎖個數（平均／範圍）（見 DV_CHECKLIST_10_3.md、REPORT_30_PLAYERS_10_3.md 與遊戲內統計面板）。

## 10-3-2～10-3-5 守穩補丁（版號 10-3-5）
- 存檔（engine/save 對應區段）：buildSaveData 統一持久化（含 achievements/titles/achStats/bossMaxHit/charStates，syncCharState 後寫入）；信封 v:2 新增 savedAt/tabId（ck 仍只算 player，舊版相容）；saveConflictCheck 寫入前比對雙槽＋storage 事件，衝突暫停自動儲存（noteSaveConflict），選單讀取同步／儲存二次確認覆蓋；exportSaveData/parseSaveBackup/importSaveData JSON 備份（ck 校驗、舊信封/裸 player 相容、失敗還原）；load 淨化五欄位＋裝備 7 槽＋支線正規化；Lv999 clamp（gainExp/save/peekSave/load）。
- 委託（gameplay/quests＋成就區段）：questSets1033 集合判定（主線樓層/已知支線/阿爾戈樓層）、questStateOf 狀態正規化、採集/巡邏明確 ID 集合（巡邏保留 SMILING|REMNANT）；ensureSideState 正規化；城鎮 NPC 固定錯開＋全域避讓（間距 ≥1.15）、駐守 resident 回歸。
- 版面/時區（css fixes 末尾＋成就區段）：#itemBar 雙端直排鎖定（矮橫屏橫排唯一例外）、R/T 幾何鎖定交集 0；#095 achNightClearAt 裝置當地時間 00:00–05:59、記錄 nightClearTz/Hour。
- 驗收：雙端 DV30/30、rand50 50/50、亂序專攻 100/100、30 人回歸 21/30（見 DV_CHECKLIST_10_3_5.md、REPORT_30_PLAYERS_10_3_5.md）。存檔 key、道具 ID、藥水階梯、三來源稀有度、奇蹟 20%/1 次不變，不新增 F21+。

## 10-3-6 CRC32 存檔校驗＋手機 UI 分層（版號 10-3-6）
- 存檔校驗（engine/save 區段）：canonicalSaveString（遞迴鍵排序）＋固定 salt `sao-rpg-save:crc32:v2:`，crc32Hex（IEEE、UTF-8）輸出 8 碼十六進位；saveCrc32(player) 僅涵蓋 player payload（exportedAt/savedAt/tabId 不入算）。exportSaveData 信封 crc/ck 同值；parseSaveBackup 先驗結構（kind/v/player 型別/CRC 格式）與 CRC，竄改拒絕；舊信封 {v:2,player,ck 數字}／{player}／裸 player 相容，meta.legacy/warning 標示「舊格式/無 CRC 校驗」，匯入預覽顯示校驗狀態；importSaveData 失敗還原快照。本機信封 save() 同步寫 crc，load/peekSave 有 crc 必驗、無 crc 舊檔相容。__game 暴露 saveCrc32/canonicalSaveString/crc32Hex 供 DV。
- 手機分層（css 權威層末尾）：z-index 畫布 0 < HUD 10–19（touch/miniMap/combat/itemBar/hud/quest/chat/verBadge）< 抽屜 30（saoMenu/guide）< 面板 Modal 40（overlay/panel，box-sizing＋dvh 邊界）< 全屏警告 50 < 啟動 60 < 統計 65–71 < 確認 80（logoutConfirm inline 置中收回）< Toast 90（confirmToast pointer-events:none、錨頂部）；verBadge 手機錨右上；locWatermark 手機單行。#itemBar 直排、R/T 零交集不變。
- 驗收：雙端 DV36/36、rand50 50/50×2、3 條匯入測試、402×874 bounding-box 斷言、30 人回歸 21/30（見 DV_CHECKLIST_10_3_6.md、REPORT_30_PLAYERS_10_3_6.md）。玩法數值未改。

## 10-4 技能冷卻對比／不可穿越物件／華麗隨機迷宮入口／怪物群聚
- 技能冷卻：updateTouchCd 對 sonic/skill2/ult/switch 可用加 .cdReady104（亮黃外框+光暈脈衝）/冷卻加 .cdCooling104（灰遮罩+grayscale+conic進度+中央.cdSec104秒數），CSS 權威層在 index.html style 末尾，幾何不變。
- 野外佈局 genFieldLayout104(floor)：每次 enterScene FIELD 重擲。入口隨機合法位置（距出生>=24、避 reserved 回城陣/石柱/地標/劇情NPC、F4 橋面取樣 _sampleFieldPoint104/_fieldWater104），8 據點（篝火3/遺跡3/壞馬車2）+巨石5/巨樹5 共 18 阻擋物（FIELD_OBSTACLE_104 半徑表），_fieldLayoutConnected104 BFS 連通驗證不過整組重擲（90 次保底佈局）。S.map 新增 obstacles/camps/labEntrance104/fieldLayout104；sceneZoneAt 入口前庭與路標方向跟隨入口。
- 碰撞：walkable 新增 obstacles+入口本體 r0.65；moveEntity 統一推擠（石柱/阻擋物/地標/入口），玩家/怪物/搭檔共用；怪物追擊被擋側移繞行（原領主專屬推廣全怪）、巡邏目標 walkable 重擲。A*/自動尋路經 walkable 自動避障。
- 刷怪 spawnFieldMonsters：8 據點 x3 群聚（總數 24/pool 輪替組成不變，m.campId/campKind 標記，home=據點周邊，aggro/leash 不變）。
- 繪製：drawObstacle104（巨石/巨樹/遺跡/壞馬車/篝火）、drawDungeonEntrance 放大華麗化（符文圈/雙柱符文/三角楣水晶/光柱/雙火盆/粒子）；小地圖阻擋物灰點/據點橘點/入口紫光脈衝圈；距離提示同步入口 prop。
- 驗收：雙端（1280x800/402x874）DV 40/40+40/40、CRC32 三條、HUD 零交集、pageerror 0，見 DV_CHECKLIST_10_4.md。42x42/#itemBar 直排/R-T 零交集/F1-F20 數值不變。

## 10-4-1 雙端遮擋半透明／庫倫諾夫河橋城鎮
- 遮擋半透明 occlusionAlpha1041(d)：OCCLUSION_1041 表（kind→[螢幕半寬, 最大深度差]），等角深度差 (d.x+d.y)-(player.x+player.y) 在 (0.12, maxDepth) 且螢幕水平偏移 < 半寬時目標 alpha 0.45、否則 1，每幀 0.5 趨近（d._occA1041/_occluding1041）。套用 drawObstacle104（巨石/巨樹/遺跡/壞馬車/篝火）與 drawDecor（建築/krumlovHouse/攤位/工坊/熔爐/路燈三型/金柱/arch1041/櫻花樹/精靈樹/冰晶/鳥居），內部既有 globalAlpha 改乘遮擋係數。純繪製，walkable/moveEntity 碰撞不變。
- 河橋城鎮：TOWN_RIVER_1041{halfWidth:0.95, bridges:[主石橋 x15.8 half1.05, 西木橋 x5.8 half0.8]}，townRiverCenterY1041(x)=9.7+sin((x-2)/24*2π-0.4)，townBridgeAt1041/townRiverAt1041 幾何判定；walkable/isWall 擋河（橋面除外），sceneZoneAt 分 townRiver1041/townBridge1041，drawTownRiver1041 在地板上、物件下畫河岸/水面波光/橋面欄杆橋燈，drawMiniMap 河道藍帶+橋面+橘屋點（任務黃光上層）。
- 建築：townDecor 新增 krumlovHouse 11 棟（上方 4+北岸 5+南岸 2，palette/gable 輪替，drawDecor 彩色山牆/橘瓦/花箱窗/拱門，F11-15 屋頂積雪）與 arch1041 橋頭拱門；SCENE_CONFIG.town buildings 縮為南岸 2 棟、flowerbeds 避河移位，齒輪地板/冰晶避河移位。S.map.townSolids1041 統一城鎮碰撞（townSolidRadius1041 半徑表+拱門雙柱），walkable 判定+moveEntity 推擠，_autoObstacle 納 krumlovHouse，NPC 避讓加 walkable 檢查，搭檔跨岸橋面路點（updatePartner）。
- 驗收：雙端（1280x800/402x874）真遊玩家各一名城鎮→野外→迷宮實跑 DV 46/46+46/46、CRC32 三條、HUD 零交集、pageerror 0，見 DV_CHECKLIST_10_4_1.md。42x42/#itemBar 直排/R-T 零交集/F1-F20 數值不變。

## 10-4-2 城鎮全庫倫諾夫化／河道動線／疾跑閃避冷卻／GM 面板避讓
- 城鎮建築：SCENE_CONFIG.town.stalls 三座木攤位改 kind=krumlovHouse（道具店/武具店/石造鍛造工坊，drawDecor 山牆屋補標籤），buildings 右下灰屋移除、西側建築改山牆屋，townDecor 不再產生 stall/workshop/building/lakeHouse；打鐵熔爐加橘瓦石棚。townSolids1041 碰撞與遮擋半透明不變，全部不可穿越。
- 河道動線：TOWN_RIVER_1041.bridges 新增東木橋 (23.8)，三橋（西木橋/主石橋/東木橋）串聯；walkable/isWall、小地圖、搭檔橋面路點、A* 皆以 bridges 清單通用處理，河與建築不可穿越、橋面可通行。
- NPC 分區：storySpots.story 移西側廣場 (8.5,19.5)，支線/羈絆/閃光細劍使偏移西/中分區，阿爾戈移 (22.5,13.8)；右下僅傳送門/轉移門管理員/出城光柱，避讓間距與 walkable 檢查保留。
- 冷卻視覺：updateTouchCd 亮黃集合加入 sprint/dodge，疾跑 Shift/閃避 F 可用亮黃、冷卻灰遮罩＋秒數與技能列一致。
- GM 面板：權威層 CSS #dv 桌機小地圖左側並排（right:144px）、手機直立小地圖下方（top≈130px）、矮橫屏小地圖左側，雙端零交集不溢位、限高內捲。
- 守穩：42×42 野外、CRC32、#itemBar 直排、R/T 零交集、F1–F20 數值不變。驗收見 DV_CHECKLIST_10_4_2.md。

## 10-4-4
UI 重疊/入口判定/雙端輸入/LINK START/分頁與存檔一致（單檔 bundle 權威層 CSS＋最小 JS diff）：#locWatermark top:calc(20%+40px) 避開 canvas 橫幅帶、橫幅置中膠囊先繪、labelBandAlpha1044 名牌帶內淡出、queueTopLabel1044/drawTopLabels1044 入口/出口標籤與靠近提示頂層；interact/nearInteractable 對 lab/field 2.6 格 360 度免 LOS；pointer:fine 隱藏 #touch/#combat（showTouch1044 切換/guideOn1044 導覽暫顯）、手機右欄 itemBar 44px/combat scale .80；body.linkGate1044＋revealHud1044 防閃 Lv1 HUD；frame 背景暫停（visibilitychange/blur、focus/visible 重置 dt）；syncSaoMenuLocks 四者（save/load/exportSave/importSave）同一鎖定。驗收見 DV_CHECKLIST_10_4_4.md（雙端 45/45、CRC32 三條、HUD 零交集、pageerror 0）。

## 10-5 接圖與對話視窗改版
- 素材：`assets/mobs/mob_*.webp` 新增 D 區 17 怪 192×192、`assets/npcs/npc_side_*.webp` 新增 A 區 10 支線 NPC 192×192、`assets/busts/bust_{sylvi_idle,sylvi_wink,kirito,asuna}.webp` 半身 512×640；來源拼圖連通元件拆檔＋黑底 flood 去背（保留深色描邊/黑衣），桐人亞絲娜以暗縫 seam 拆分。
- 接線：`ASSET_CONFIG.MOBS`（17 怪 id→mob_*）、`ASSET_CONFIG.NPCS`（支線 kind→npc_side_*，含 sideHerbalist 花丘採藥人）、`ASSET_CONFIG.BUSTS`；`SpriteAssets.entries/getBust` 預載半身；`drawMonsterArt`/`npcSpriteFor` 不變介面，通用模板僅載入失敗備援；`NPC_TEMPLATE_1046.sideHerbalist` 補登記。
- 對話：VN A 槽左 NPC 半身（`DIALOGUE_PORTRAITS.*.bust`，希爾薇成交 `sylviWink105` 切 wink）、B 槽右隊長/雙人半身（`charPortrait105/partnerPortrait105/vnSpeaker105` 發言者提亮）；hub/dispatch 按鈕移下方。缺圖 fallback：A 專屬→小圖置中（max 78%）→名稱徽章、B 搭檔缺圖收合單人/雙缺純文字保留按鈕、5/6（640×768）aspect-ratio 容器鎖定、img onerror 鏈禁破圖（`vnImgFallback105`）。
- 商店：`#shopWindow105` 獨立紅色視窗 z-index 45；`showPanel` 偵測商店 HTML 且對話 VN 開啟中時改渲染紅窗（不覆蓋 A/B 立繪），`bindShopButtons` 作用域限紅窗、離開只關紅窗回對話；非對話情境維持原面板。開啟商店標籤（道具/武具）同步，鍛造/編隊/傳送/情報維持原流程。
- 守穩：不新增 F21+、核心數值/存檔 key/CRC32/#itemBar 直排/Y 鍵不變；驗收見 DV_CHECKLIST_10_5.md。

## 10-5-3R 模組化原始碼拆分（R = refactor，數值不改）
- 來源：10-5-3 託管單檔 index.html（bundle 區段標記 data/story/main_f6_10、main_f11_20、data_core、ui_core、gameplay_core、engine_core、main）。依標記逐段拆回模組化原始碼，仿 10-3 output_1227_0217 結構；原本 10-5-3 託管單檔不動，模組版另放 sao-10-5-3r/ 資料夾、版號 10-5-3R。
- 結構：`index.html` 骨架（viewport 鎖縮放、HUD/搖桿/BS 進場 DOM、統計面板存檔，故較 10-3 的 10.2KB 大）＋`main.js` 入口；根目錄四 core 與 index.html 同層：`data_core.js`／`engine_core.js`／`gameplay_core.js`／`ui_core.js`；`css/base|hud|controls|modals|vn|fixes.css` 六檔依單檔 style 區段標記拆分、載入順序不變，託管尾端權威 style（統計面板＋10-4~10-5-3 權威層）併入 `fixes.css` 末尾保 cascade，CSS 內 `url('./assets/…')` 改 `url('../assets/…')`（css/ 相對路徑上移一層）；`data/index.js` 統一 re-export（`export * from '../data_core.js'`），`data/chars|skills|items|shops|enemies|bosses|npcs|floors.js` 分類轉出，`data/story/main_f1_5|bonds|side.js` 分類轉出、`main_f6_10.js`／`main_f11_20.js` 實作；`engine/iso|render|audio|save.js`、`gameplay/combat|ai|quests|economy|gm.js`、`ui/hud|menu|shop_ui|vn_ui|touch_ui.js` 介面轉出（`export * from '../*_core.js'`，循環相依未硬拆，同 10-3 誠實註記）。
- import/export 還原：以跨段識別字引用自動生成（字串/註解/屬性存取/物件鍵排除），每段頂層宣告全數 export；`SIDE_QUESTS`／`CHARACTER_STORIES` 由 data_core 自 story 匯入再 re-export，ui/gameplay/main 經 `data/index.js` 取得（同 10-3）。分類轉出僅列現存符號（10-3 的 `RESIDENT_NPCS`／`SHOP_STOCK` 已不存在，不再轉出）。
- 循環相依與載入順序守衛：成就系統（achEnsure/achCheck/openAchievements 等）位於 data_core 段，引用 engine 的 `S`、ui 的 `showPanel/closePanel/logMsg/upgradeTier`、gameplay 的 `addItem/maxHp` 等，形成 data↔engine/gameplay/ui 循環。`main.js` 以 engine 優先 import（engine→gameplay→ui→data/index），求值順序 story→gameplay→ui→data→engine→main，確保 engine 頂層讀 `CONFIG/ASSET_CONFIG/SCENE_CONFIG` 前 data_core 已求值；main.js 檔頭註解標明勿任意調換 import 順序。
- 託管 shim 併入 main.js：`__saoConfirm` 雙擊確認、觸控守衛（touchend stopPropagation）、返回 LINK 二次確認、統計面板切換，行為與託管單檔一致；模組版以原生 ES Module 執行、需靜態伺服器（file:// 直接開會被 module CORS 擋，屬瀏覽器限制）。
- 打包：zip 英文內部路徑 `sao-10-5-3r/`（含 `assets/` 132 張 webp 圖檔、ARCHITECTURE.md、DV 清單與 1+1 報告），UTF-8 檔名旗標，Windows 可正常解壓。
- 守穩：數值/存檔 key/道具 ID/CRC32/9 角名冊/42x42/#itemBar 直排/R-T 零交集/Y 鍵全數不改；驗收見 DV_CHECKLIST_10_5_3R.md，1+1 真玩家模組版實跑見 REPORT_2_PLAYERS_10_5_3R.md。

## 10-5-4 GitHub Pages bust 空白修復
- vnImgFallback105（ui_core.js）：同 src 防重入＋分段 cache-bust 重試
  （bust→bust?v=10-5-4→小圖→小圖 cache-bust→隱藏）；vnImgSweep1051 移除
  error 監聽（與 inline onerror 雙觸發為根因）、延遲 400/2500ms 複查。
- SpriteAssets（engine_core.js）預載失敗 cache-bust 重試一次。
- css/fixes.css 權威層 opacity:1!important；index.html css/main.js 與全部
  import 加 ?v=10-5-4 防 Pages 快取混版；favicon 補 assets/chars/char_black.webp。
- 驗收 DV_CHECKLIST_10_5_4.md、1+1 報告 REPORT_2_PLAYERS_10_5_4.md。

## 10-5-5 搭檔三槽替換
- F3 HEAVY_AXE→LISBETH 莉茲貝特（bust_lisbeth.webp）、F4 DARK_ELF_KNIGHT→SACHI 幸（bust_sachi.webp）、F17 PALADIN→YUI 結衣（bust_yui.webp）；F6 AGIL_AXE 重裝巨斧使．艾基爾型保留。
- 承襲 10-5-4 模組邊界：data_core 名冊/資產/解鎖/羈絆映射、ui_core CHAR_BUST_105 B 槽、engine_core 存檔遷移；三槽 baseSvda/baseHp/growth/ult/switch 倍率與 10-3 核心數值不變。
- PARTNER_REPLACEMENT_1055 / migratePartnerIds1055：load 先驗 checksum/CRC32 原檔，再遷移 unlockedChars/deadChars/leaderId/partnerId/charStates/bondStories/storyLines/upgrades who 前綴；新存檔寫新 ID 並重算 CRC。

## 10-5-7 自動存檔＋draw 分段量測/效能開關
- 自動存檔：main.js `initAutoSave107` 每 60000ms 呼叫 `autoSave107`（防重入鎖 `autoSave107State.running`，onboarding/LINK 閘門/背景分頁跳過該輪），沿用 `save(true)` 同一信封，CRC32/存檔格式不改；右上角 `#autoSaveBadge107`（css/fixes.css 末尾）fixed overlay、`pointer-events:none`、版號徽章左側不擠壓 HUD，先顯示等一幀才同步序列化、完成 600ms 後自動收合。
- draw 分段量測：engine_core `PERF107`（samples 上限 600/段，`stats()` 平均/P95/max，`reset()` 清空）；分段 bg=底圖/地標（地磚底圖層＋動畫 detail/河道/罩色＋地標/props drawable）、decor=裝飾/天氣/陰影（decor/障礙/陷阱/掉落＋霧/照明/天氣/預警/浮字/VFX/橫幅/小地圖，drawable 建構排序亦計入）、entities=怪物/搭檔/玩家、save=`save()` 序列化（buildSaveData+JSON+CRC+setItem）、draw=總時。drawable 以 `seg` 標籤在原 Y-sort 順序中逐一計時，不改繪製順序。
- 效能開關 `setPerfFlag107(name,val)`（切換即失效快取）：`offscreenBgCache` 底圖層（邊緣填色＋地磚底圖，不含動畫 detail/河道，地標維持 Y-sort 遮擋半透明）離屏快取，相機 128px 量化＋256px 邊距 blit，移動不逐幀重建；`disableSoftShadowInDraw` 以 ctx `shadowBlur` setter 守衛強制 0（主/離屏 ctx 皆安裝）＋跳過櫻花雨/天氣粒子/迷宮照明重型疊層（霧效保留）。A/B 實測全開最佳，預設全開（視覺取捨：無柔和陰影/天氣粒子，可切回 baseline 對照），數據見 DV_CHECKLIST_10_5_7.md。
- 版號 10-5-7 全處同步（`?v=`/VERSION_INFO/標題/徽章/選單），回寫 10-5-6 未同步缺口（標題/徽章/選單仍 10-5-5、highlights/changelog 缺 10-5-5/10-5-6 條目）。

## 10-5-11 手機 HUD 菱形收斂與殘留清理
- css/fixes.css 末尾權威層（≤560px 直立）：#combat 容器 212×330→190×270，輔助菱形 52px（0.67 倍普攻 78px）緊湊斜向交錯（垂直間距 54），菱形群限制右下 1/4 象限、最上層 Switch bbox 頂約 y613（402×874），不蓋畫面中央/中段建築；普攻錨右下避 safe-area。
- 殘留清理：#touch 舊按鈕列手機 display none、搖桿底改不透明深底；engine_core.js stripKeyHint1011 手機直立名牌剝（E）/(E)/按 E 桌機鍵位字樣（drawLabel/queueTopLabel1044/出城標籤，城鎮防疊查核仍用原名）。
- #itemBar 手機改藥水/解毒緊湊單行膠囊徽章（row、nowrap、34px 高），水晶/兔肉不常駐。
- 數值/冷卻/倍率/CRC32/招式池 16 種/搭檔/桌機版面不改；版號同步 10-5-11（title/徽章/menuVer/VERSION_INFO/?v=）。

## 10-6-8 美術素材裁切與接線
- 半身：黑底合圖邊界連通去背拆 `assets/busts/bust_agil.{png,webp}`（艾基爾型）＋`bust_silica.{png,webp}`（西莉卡更新），640×768 沿用 5:6 容器；`ASSET_CONFIG.BUSTS.agil`／`DIALOGUE_PORTRAITS.AGIL_AXE.bust`／`CHAR_BUST_105.AGIL_AXE`／`HERO_BUST_KEYS_106.agil` 接線。
- 全身小圖：綠幕 Chroma Key＋羽化／溢色抑制（含封閉綠幕洞）拆 `assets/chars/sprite_{lisbeth,sachi,yui}.{png,webp}` 與 F4–F10 14 怪 `assets/mobs/mob_*.{png,webp}`；PNG 384×384 母檔、WebP 256×256 runtime、底線 y=380/384 統一；`ASSET_CONFIG.CHARS/MOBS`＋`MOB_ART_1068` scale 表（drawMonsterArt 與 SpriteAssets.entries 共用），Canvas 退 fallback。
- 預覽拼圖 `assets/preview_10_6_8_contact_sheet.png`；bundle 內嵌本版 19 張 runtime WebP（data URI，怪物走 `window.__SAO_ASSET_DATA_1068` map），舊 assets 同層 `./assets`。
- 版號同步 10-6-8（`?v=` 48 處／VERSION_INFO／標題／徽章／menuVer）；數值／冷卻／倍率／BOSS_CONFIG／16 招式／鍵位／CRC32／存檔 key 不改，shadowBlur 未新增。

## 10-6-9 支線 NPC 半身圖裁切與接線
- 半身：3×3 綠幕合圖 Chroma Key＋羽化／溢色抑制（放大鏡鏡片半透明、葉片髮絲防綠邊、最大連通元件清鄰格殘影）拆 9 位支線 NPC `assets/busts/bust_npc_*.{png,webp}`，768×768 置中下緣對齊；`ASSET_CONFIG.BUSTS` npc* 9 鍵＋`DIALOGUE_PORTRAITS` side* `bust` 接線，192 小圖保留 fallback，巡邏隊長維持備用半身。
- 預覽拼圖 `assets/preview_10_6_9_contact_sheet.png`；bundle 內嵌 10-6-8 的 19 張＋本版 9 張 runtime WebP（data URI，怪物走 `window.__SAO_ASSET_DATA_1069` map），舊 assets 同層 `./assets`。
- 版號同步 10-6-9（`?v=` 48 處／VERSION_INFO／標題／徽章／menuVer）；數值／冷卻／倍率／BOSS_CONFIG／16 招式／鍵位／CRC32／存檔 key 不改，shadowBlur 未新增。
