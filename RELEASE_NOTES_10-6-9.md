# SAO-RPG 10-6-9 Release Notes

承 10-6-8，模組化架構不回退單檔（左邊空間 bundle 另產，新圖以 data URI 內嵌 bundle，舊 assets 同層）。

## 本版（董事長指令，2026-12-30 01:18，附 NPC 3×3 綠幕半身合圖與裁切接線指令）

> 10-6-9／支線 NPC 3×3 綠幕半身圖裁切與接線：(1,1) 黑貓團遺物管理人、(1,2) 圈內事件調查員、(1,3) 解放紀念碑管理人、(2,1) 雪原採藥人、(2,2) 花丘採藥人、(2,3) 櫻花城釣客、(3,1) 湖畔釣魚翁、(3,2) 狩獵祭主辦人、(3,3) 記憶之丘便當攤。綠幕 Chroma Key＋1–2px 羽化／溢色抑制，重點檢查放大鏡透鏡、植栽籃葉片與髮絲邊緣；釣竿／帽沿安全邊距、置中頭部留空隙、下緣對齊對話框基準；先出 9 格去背預覽圖核對，再接進城鎮與野外支線對話槽。

- **裁切去背（綠幕分流，不套黑底遮罩）**：來源 1024×682 綠幕（#00FF00 純綠）3×3 行列切分；Chroma Key（綠色優勢 d=G-max(R,B)，d≤80 不透明、d≥200 透明、線性羽化）＋despill（綠色超出上限 40，邊緣／鏡片防螢光綠、本體綠葉保留）＋alpha 高斯羽化；只保留最大連通元件（清鄰格殘影：雪原採藥人左上格邊界有上一列調查員衣角跨界約 5px，已遮罩清除）。放大鏡透鏡保留半透明不挖空，植栽籃葉片／髮絲無綠邊（亮綠殘留量化 0）。
- **輸出尺寸**：半身統一 **768×768** 透明 PNG（母檔）＋同名 WebP runtime（quality 90），人物置中、寬上限 720、頭部留空隙、下緣對齊畫布底（對話框基準）；釣竿／帽沿／羽毛完整不切。檔名：`bust_npc_blackcat_keeper`、`bust_npc_circle_investigator`、`bust_npc_monument_guardian`、`bust_npc_snow_herbalist`、`bust_npc_flower_herbalist`、`bust_npc_sakura_angler`、`bust_npc_lake_angler`、`bust_npc_hunt_host`、`bust_npc_bento_stall`（`assets/busts/`）。
- **接線**：`ASSET_CONFIG.BUSTS` 新增 9 鍵（npcBlackcatKeeper／npcCircleInvestigator／npcMonumentGuardian／npcSnowHerbalist／npcFlowerHerbalist／npcSakuraAngler／npcLakeAngler／npcHuntHost／npcBentoStall，預載照常、非主角團鍵不受主角團圖開關影響）；`DIALOGUE_PORTRAITS` 的 sideBlackCat／sideDetective／sideLiberation／sideSnowHerbalist／sideHerbalist／sideFisher10／sideFisher／sideRabbitFest／sideBento 加 `bust` 欄，A 槽對話半身取代 192 小圖置中，192 小圖 `src` 保留載入失敗 fallback。商業都市巡邏隊長 sideRemnant 維持備用半身 `bust_f1_scout_alt`（本版未供專屬圖）。
- **預覽拼圖**：`assets/preview_10_6_9_contact_sheet.png`（棋盤底 9 格＋檔名），人工核對無張冠李戴、無缺角、無綠邊。
- **bundle**：內嵌 10-6-8 的 19 張＋本版 9 張 runtime WebP data URI（怪物走 `window.__SAO_ASSET_DATA_1069` map），舊 assets 同層 `./assets`。

## 數值

- 不改 10-3 核心數值、冷卻／倍率、BOSS_CONFIG；16 招式池凍結；鍵位、菱形蜂巢、搖桿、相機、白樣式長寬鎖、血條名字、名牌間距、小地圖三段、快捷列設定、主角團圖預設程式繪圖不改；不新增 F21+、不新增 shadowBlur（指派數 40 與 10-6-8 相同）。
- 巡邏隊長專屬半身、共用圖拆分（微笑棺木刺客／皇家近衛／F9 雙子第二張）本版未供圖、維持既有 fallback／共用。

## 成就 / 存檔

- CRC32 三條校驗不變（向量 cbf43926、往返、竄改拒收），存檔 key 不改。

## 驗證

- DV：1280×800 與 402×874、模組版＋bundle 各一輪、真實座標點擊 LINK START／進入世界，溢位 0、pageerror／console 0、CRC32 三條，詳 DV_CHECKLIST_10_6_9.md。
- 20 桌面＋10 手機真引擎，詳 REPORT_30_PLAYERS_10_6_9.md（非真人實玩）。
- 未宣稱：GitHub 任何動作未做（DV／REPORT 不上 GitHub，binary 圖 connector 推不了）；Bs Company 未匯入；左邊空間未發布（待父層以 bundle 更新，bundle 已內嵌 10-6-8 的 19 張＋本版 9 張 runtime WebP，舊 assets 同層）；真機體感／FPS 未量（headless 數字僅供對照）。
