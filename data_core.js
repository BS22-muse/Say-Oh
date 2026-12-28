// 10-5-4（承接 10-5-3R）
// data_core.js — 集中配置（根目錄，與 index.html 同層）：版本/樓層/怪物領主/角色/武器道具/商店 NPC/成就與平衡層（由 10-5-3 託管單檔 bundle data_core 區段拆出，數值不改）。
// story 匯入 ./data/story/main_f6_10.js、./data/story/main_f11_20.js；成就函式引用 S/showPanel 等形成循環相依，載入順序見 main.js 守衛註解。

import { MAIN_QUESTS_F6_10 } from './data/story/main_f6_10.js?v=10-5-4';
import { ARGO_MATERIALS_F11_20, BOSSES_F11_20, BOSS_DROPS_F11_20, CHARACTER_STORIES, FLOOR_CONFIG_F11_20, FLOOR_THEMES_F11_20, ITEMS_F11_20, MAIN_QUESTS_F11_20, MONSTERS_F11_20, SIDE_QUESTS } from './data/story/main_f11_20.js?v=10-5-4';
import { S } from './engine_core.js?v=10-5-4';
import { closePanel, logMsg, showPanel, upgradeTier } from './ui_core.js?v=10-5-4';
import { addItem, equipPower, forgeMaxLv, maxHp } from './gameplay_core.js?v=10-5-4';

var CONFIG = {
  TILE_W: 64,
  TILE_H: 32,
  MAX_FLOOR: 20,
  PLAYABLE_FLOOR: 20,
  FLOOR_RULES: { 1: "SAFE", 2: "SAFE", 3: "SAFE", 4: "SAFE", 5: "SAFE", 6: "SAFE", 7: "SAFE", 8: "SAFE", 9: "SAFE", 10: "SAFE", 11: "SAFE", 12: "SAFE", 13: "SAFE", 14: "SAFE", 15: "DROP_EQUIP", 16: "DROP_EQUIP", 17: "DROP_EQUIP", 18: "PERMADEATH", 19: "PERMADEATH", 20: "PERMADEATH" },
  SAVE_KEY: "sao_stage2_save_v1",
  DEATH_KEY: "sao_stage2_death_v1",
  ASSETS: { player: "", slime: "" }
};
var VERSION_INFO = { version: "10-5-4", build: "10-5-4", label: "10-5-4", summary: "10-5-4：修 GitHub Pages bust 半身空白（情報官等 A/B 槽空白、空間版正常）。根因：bust 圖載入失敗時 inline onerror 與 vnImgSweep1051 的 error 監聽同事件雙觸發 vnImgFallback105，第一觸發切小圖、第二觸發直接隱藏立繪框（A 槽框消失、B 槽雙缺退純文字），小圖 fallback 根本沒機會顯示；GitHub Pages 慢速/快取到舊 404/新舊檔混版時 bust 首載失敗即整槽空白，空間同源快取正常故不重現。修復：fallback 同 src 防重入＋分段重試（bust 原圖→bust 加 ?v=10-5-4 cache-bust 重試→小圖→小圖 cache-bust→才隱藏）、sweep 不在渲染同幀判死 complete+naturalWidth=0 改 400/2500ms 延遲複查、SpriteAssets 預載失敗 cache-bust 重試一次、CSS 權威層 opacity:1!important 防舊 css 混版、模組版 css/main.js/import 全加 ?v=10-5-4 版號 query 防 Pages 快取混版、補 favicon 消 404。數值/存檔key/CRC32/9角名冊不改，1+1 真玩家（桌面1280x800＋手機402x874，模組版子路徑 /Say-Oh/ 模擬 Pages＋注入 bust 首載 404）驗證，驗收 DV_CHECKLIST_10_5_4.md。承接 10-5-3R：託管單檔拆回模組化原始碼（css/base|hud|controls|modals|vn|fixes六檔、data/engine/gameplay/ui分類轉出、根目錄data_core/engine_core/gameplay_core/ui_core與main.js、index.html骨架，仿10-3 output結構），打包zip英文內部路徑sao-10-5-3r/；託管版維持單檔bundle可玩，模組版需靜態伺服器（ES Module）；數值/存檔key/道具ID/CRC32全數不改，1+1真玩家（桌面1280x800＋手機402x874觸控）模組版可玩實跑驗證。承接10-5-3：修復NPC對話B槽暗色（移除非焦點壓暗遮罩/brightness/opacity，A/B槽皆100%亮度，焦點僅金色外框光暈）；4人拼圖拆bust_lisbeth莉茲貝特/bust_yui結衣/bust_sachi幸/bust_klein克萊因512x640去背接線（克萊因對話/B槽取代共用char_samurai），ASSET_CONFIG與B區搭檔映射註冊。承接10-5-2：對話立繪框內零疊字零殘影（移除框內名稱保底層、名稱僅框外下方膠囊、overflow:hidden、無水平捲軸）；兩張拼圖拆9張半身512x640去背接線——巴爾特/克勞德/茅場/情報官/阿爾戈/轉移門A槽各自半身、備用巡邏接巡邏隊長、B槽新手/西莉卡（保留小龍）半身。承接10-5-1：修復對話半身圖空白（圖預設可見＋渲染後掃描補顯/fallback＋名稱徽章保底，希爾薇idle/wink、桐人/亞絲娜A/B槽禁整塊留黑）、消除對話框底部水平捲軸（overflow-x:hidden＋按鈕兩欄換行縮放，402×874四鈕完整）、觸控鍵盤預設顯示（icon手動切換、對話/商店開啟暫時收合防擋、關閉恢復）。承接10-5：接圖與對話視窗改版——D區17怪（湖心水蛇/假情報斥候/詛咒骷髏衛隊/紅名公會埋伏者/水晶魔像/禁療毒師/神聖槍騎士/數據崩壞亡靈/地獄獵犬/湖畔巨蟹/伏擊重裝兵/劇毒擬態怪/高危食人魔花/冰原幼龍/系統除錯衛兵/惡魔守衛/骸骨獵殺者）拆圖去背192x192接線，F11-F20通用色球模板退場；A區10支線NPC專屬小圖192x192（花丘採藥人優先解除通用模板）；半身立繪512x640（希爾薇idle/wink、桐人、亞絲娜）進對話A槽左NPC（希爾薇成交切wink）/B槽右隊長或雙人發言者提亮；獨立紅色商店視窗點開啟商店跳出（z-index45分層、不擠立繪、關閉回對話）；半身缺圖fallback硬規則（A槽專屬→小圖置中→名稱徽章禁破圖、B槽搭檔缺圖收合單人/雙缺退純文字保留商店按鈕、640x768比例容器鎖定、小圖不無上限放大）。守穩：不新增F21+、10-3核心數值、CRC32三條、#itemBar直排、R/T零交集、Y鍵、防卡頓。承接10-4-7：皇家近衛劍士補圖消淡紫橢圓占位（mob_knight＋金羽飾白盾金十字徽記）、灰藍直條排查重繪（drawPillar 無牆磚圖改群系石柱：柱礎/凹槽柱身/柱頭/斷柱/雪苔頂）、紅框AOE疊加收斂（填色alpha .45→.20、重疊去重 .10、同時預警逾6只留淡框、描邊收斂）、群聚名牌血條防疊（群聚普通怪只留最近/菁英/首領/蓄力名牌，血條錯位階梯）、三大主城要素對齊野外擺飾（F1-10河橋城堡主樓+哨塔+旗幟山牆屋、F11-15懸崖港灣岩壁+帆船+碼頭+高腳屋、F16-20極地雪原半合掌村陡峭覆雪三角茅草屋頂+千木+冰柱）；守穩42x42/CRC32/Y鍵/E不誤放R，核心數值不變。承接10-4-6R：砍除 10-4-6 的 123 視覺補強（不加描邊陰影重繪/遠景剪影/微動態，禁止逐幀 CanvasGradient/shadowBlur）保流暢度；保留缺圖 NPC 精簡模板補圖不留色球、名牌高對比依群系切換、1–7 修補（E 不 fallback 放 R＋防連發、傳送門 2.9 格 360°、迷宮拉亮 F11 不死黑、邊緣低成本純色填色、領主門 TypeError 守門 pageerror=0、橫幅不裁右端名牌避小地圖、F16 刺客補圖）與右下技能鍵 K 改 Y。承接：" + "F1–F20 四大群系重繪＋鍵盤控制器快捷切換：野外與城鎮依 F1–F5 草原與起始溪谷（翠綠草地、巨樹/巨石/遺跡/壞馬車；藍綠河道、木橋、橘瓦粉彩山牆連排屋）、F6–F10 秋楓與荒原峽谷（枯黃楓紅地貌、赭紅巨岩、枯木、破貨車；深紅磚牆、暗橘斜瓦、石拱橋、微黃街景）、F11–F15 幽暗森林與沼澤遺跡（深苔地、古木樹根、發光蕈岩、青苔石碑、沉沒車架；碧綠暗河、青苔石橋、灰綠石牆、暖黃燈籠）、F16–F20 霜雪高地與白石要塞（雪地凍土、冰晶巨石、覆雪松樹、白石斷柱、結霜雪橇；覆雪斜瓦、結霜河道、白石橋、冷藍街燈）重繪，迷宮入口外框隨群系微調，共用碰撞網格、遮擋半透明與河橋骨架，河道與建築不可穿越、橋面可通行，NPC 不進右下角，怪物群聚與三色跳字不變。左下聊天框圖示正下方新增鍵盤圖示按鈕，點一下切換顯示/隱藏虛擬搖桿與觸控按鈕（桌機預設隱藏、手機預設顯示、記住偏好），移除系統選單觸控開關依賴，與聊天紅點、左側任務鈕、底部安全區零交集。名牌同幀避讓往上錯開不互相壓字。承接 10-4-4：UI 重疊／入口判定／雙端輸入／LINK START／分頁與存檔一致：進城/進迷宮時 FLOOR 水印移至通知橫幅帶下方安全區、橫幅改置中膠囊且搭檔列與領主血條繪於其上，NPC 名牌在橫幅/水印顯示期間於該帶淡出避讓，迷宮入口/出口標籤改頂層膠囊不被門框或橫幅蓋住。迷宮入口與出口 E 互動放寬至 2.6 格、360 度觸發（門前/門上/門後皆可、不要求視線），3.4 格內顯示「按 E 進入迷宮／按 E 返回野外」靠近提示，出口標示統一按 E（與閃避 F 不衝突）。桌面（pointer:fine）預設隱藏虛擬搖桿與觸控輪盤不佔四角，系統選單「觸控按鈕」可切換、觸控按下自動顯示、導覽期間暫顯；手機直立右側欄收斂（#itemBar 44px 直排、戰鬥輪盤 scale .80），R/T 零交集不變。LINK START 轉場加 HUD 閘門：讀取存檔並決定繼續攻略前隱藏遊戲 HUD，狀態確定並刷新後才揭示，不再先閃 Lv1 初始數值。雙分頁防背景扣血：頁面隱藏或視窗失焦時暫停戰鬥模擬、怪物 AI 與傷害結算並清除輸入，切回前景重置 dt 不補算。存檔一致：儲存/讀取/匯出/匯入套用完全相同的鎖定條件（僅城鎮安全區且未死亡）、選單視覺鎖定字樣與提示文案。維持 42x42 野外尺寸與流暢度、CRC32 校驗、#itemBar 直排、R/T 與 HUD 零交集、F1–F20 核心數值不變。承接 10-4-3：受擊跳字＋三色傷害/回血區分：玩家被怪物命中時在頭上跳出鮮紅 -HP 數字（搭檔受擊、地刺、中毒持續傷害聚合跳字一併補齊），城鎮/野外/迷宮/領主同一套。玩家輸出普攻亮白、技能金黃、暴擊亮金加大字加粗描邊；怪物傷害鮮紅，與輸出色系明顯不同；回血翠綠（藥水、全回復、畢娜的祝福、切換/奧義回血、持續回復聚合），與傷害色系區隔。共用浮字上限全域 24 筆、單一角色/怪物 6 筆，低優先舊字先淘汰、同體錯位輪替，連擊與圍毆不爆量堆疊。維持 42x42 野外尺寸與流暢度、CRC32 校驗、#itemBar 直排、R/T 與 HUD 零交集、F1–F20 核心數值不變。承接 10-4-2 城鎮全庫倫諾夫化／河道動線／疾跑閃避冷卻／GM 面板避讓：城鎮殘留的木製攤位（道具攤位、武具攤位、鍛造工坊）與右下角灰屋全數移除，道具店、武具店與石造鍛造工坊改為一致的彩色山牆、橘瓦歐式建築，打鐵熔爐加橘瓦石棚，全部維持不可穿越；河道新增東木橋，與主石橋、西木橋共三橋串聯南北兩岸，河與建築不可穿越、橋面可通行。劇情、支線與羈絆 NPC 移至西側廣場分區，阿爾戈移至中東南岸，右下角僅保留傳送門、轉移門管理員與出城光柱，標籤不再重疊。疾跑（Shift）與閃避（F）同步技能列狀態：可用時亮黃外框＋發光，冷卻中灰色遮罩＋進度＋秒數。桌機 DV 驗證面板（GM）移至右上小地圖左側並排、手機移至小地圖下方，雙端與小地圖零交集、不溢位。維持 42x42 野外尺寸與流暢度、CRC32 校驗、#itemBar 直排、R/T 零交集與 F1–F20 數值不變。承接 10-4-1 雙端遮擋半透明／庫倫諾夫河橋城鎮：玩家走到野外巨石、巨樹、遺跡、壞馬車、篝火或城鎮建築、彩色山牆屋、攤位、路燈、橋頭拱門後方被遮擋時，物件自動平滑變為約 0.45 半透明、離開遮擋區恢復不透明，桌機與手機同一套；碰撞體積維持不可穿越，不因半透明誤放行。城鎮改為庫倫諾夫（Cesky Krumlov）風格：蜿蜒河道橫貫城鎮上方（不可穿越），主石橋與西木橋兩座小橋串聯南北兩岸，河岸與上方一排彩色山牆、橘瓦歐式建築填補留白（不可穿越），橋頭設拱門；商店與鍛造在北岸、廣場與傳送門在南岸，NPC 互動空間保留，任務自動尋路會經橋跨河，小地圖顯示河道藍帶與橋面、任務 NPC 黃光不變。維持 42x42 野外與流暢度、CRC32 存檔校驗、#itemBar 直排、R/T 與 HUD 零交集、F1-F20 核心數值不變。承接 10-4 技能冷卻對比／不可穿越物件／華麗隨機迷宮入口／怪物群聚：技能可用時亮黃外框＋發光、冷卻中灰色遮罩＋conic 進度＋中央秒數，桌機/手機同一套清楚區分。野外新增巨石、巨樹、遺跡、壞馬車與篝火共 18 個不可穿越物件，納入 walkable 與 moveEntity 推擠碰撞（玩家、怪物、搭檔皆不可穿越），怪物被擋會側移繞行、巡邏目標避開障礙。迷宮入口改為每次進入野外隨機挑選合法位置（距出生點至少 24 格，避開出生點、回城陣、石柱、地標、劇情 NPC 與阻擋物；第 4 層水都只落在橋面），生成後以連通性驗證確保走得到、不卡死；入口模型放大並加入地面符文圈、雙柱符文、三角楣水晶、光柱、雙紫火盆與浮游粒子，小地圖紫光脈衝圈、路標方向與左上距離提示同步更新。怪物改以篝火、遺跡、壞馬車 8 個據點為中心群聚刷新（每據點 3 隻、共 24 隻，總數與組成不變），仇恨與脫戰緩衝不變。維持 42×42 野外、#itemBar 直排、R/T 與 HUD 零交集、CRC32 存檔校驗與 F1–F20 核心數值不變。承接 10-3-8R（基於 10-3-7 最小增量回正（不含 10-3-8～10-3-10 的野外擴容/渲染裁剪/AI 節流/座標遷移）：左上頭像卡 HP 條內縮不穿框、裁切尖角，點擊卡片上收僅留血條、再點展開，手機直立（402×874）預設上收；頭像鈕仍開系統選單且不觸發收合，上收後不遮擋左側「<」任務鈕。小地圖可接「!」／可回報「★」任務 NPC 黃光閃爍＋字形標記，與一般點位區分，小地圖維持右上安全區、與版號徽章及距離提示零交集。CRC32 校驗、#itemBar 直排、R/T 零交集、HUD 零交集與 10-3-5 數值常數不變；手機城鎮→野外→迷宮打怪流暢度與雙端 DV、CRC32 三條測試結果見系統選單統計面板。承接 10-3-7：手機介面收斂與雙平台定位：任務欄雙平台預設收合為左側「<」箭頭鈕、點擊展開任務追蹤卡（展開卡片點擊自動尋路不變、導覽自動展開），不遮擋角色卡與小地圖；對話窗預設收合為單一💬圖示鈕（左下搖桿上方安全區、未讀紅點），點擊展開頻道面板，Enter 自動展開、齒輪 3/6/9 行與城鎮放大右側全高保留；小地圖雙平台固定貼齊右上角安全區、與版號徽章上下錯開不互蓋，#itemBar 維持直排不切邊；手機直立搖桿與戰鬥輪盤抬高留出底部安全區、左下「專攻全破＋30人統計」懸浮鈕移除改入系統選單、右下互動/技能/普攻群靠緊且 R/T 零交集。402×874 折疊/展開雙態 getBoundingClientRect 零交集、無水平溢位，雙端 DV 與 CRC32 往返全過（見系統選單統計面板）。承接 10-3-6 CRC32 存檔校驗與手機 UI 分層鎖定：匯出信封（kind sao-rpg-save）以 canonical 序列化（鍵排序）＋固定 salt 計算 32-bit CRC，8 碼十六進位寫入 crc 與 ck，僅涵蓋 player payload（exportedAt/savedAt/tabId 不入算）；匯入先驗 JSON 結構與 CRC32，竄改任一欄位未重算即拒絕、原檔不動、失敗還原快照；舊信封 {v:2,player,ck} 與裸 player 維持相容，匯入預覽標示「舊格式/無 CRC 校驗」；本機存檔信封同步寫入 crc、讀檔有 crc 必驗。手機 402×874 互蓋排查：z-index 分層畫布(0)<HUD(10-19)<抽屜選單(30)<面板 Modal(40)<確認(80)<Toast(90)，確認 toast 改 pointer-events:none 不擋底層、版本徽章降回 HUD 層不再壓面板/HUD、#panel 補 box-sizing 與 dvh 邊界（原 92vw+padding 溢出視窗）、置中僅保留故事/VN/確認 Modal 等刻意置中者並鎖邊界。承接 10-3-5 守穩補丁 10-3-2～10-3-4 與驗收 10-3-5：存檔守穩（achievements/titles/achStats/bossMaxHit/charStates 持久化與讀檔淨化、Lv999 clamp 全面一致含 LINK 顯示、系統選單新增 JSON 匯出/匯入備份，匯入先預覽確認、校驗碼不符拒絕、失敗還原原檔，可跨端搬移）；委託防呆（主線/支線/阿爾戈改集合判定，未知 ID 與舊格式不灌水，採集/巡邏以明確 ID 集合計數、巡邏保留 SMILING|REMNANT 並納入阿爾戈討伐樓層，NPC 座標固定錯開＋全域避讓、解鎖後駐守回歸）；跨端與版面（存檔信封新增 savedAt/tabId，雙分頁同存檔衝突時暫停自動儲存並提示、讀取同步或二次確認覆蓋，#095 深夜攻略改裝置當地時間 00:00–05:59 並記錄時區，#itemBar 雙端直排與 R/T 零交集幾何鎖定）。驗收：雙端 DV 30/30＋rand50 50/50、亂序支線專攻 100/100 可達、存讀往返與雙分頁衝突實測、30 人真引擎回歸全破 21/30（桌面 14/20、手機 7/10）、成就平均 47.6（全破組 62.4）。不新增 F21+、藥水階梯與三來源稀有度公式不變、奇蹟 20% HP／單場 1 次不變，存檔 key 與道具 ID 相容，舊存檔可直接讀。承接 10-3-1：成就專攻全破與 30 人統計更新：專攻玩家（/seed 20261228）成就 100/100、冒險全破（主線240章/支線10/羈絆7/故事線18/劇情25/紀念章20/阿爾戈20），修復成就阻斷（#030 寶箱目標改 20、#096 新增 /seed 指令、#087 存讀往返、成就資料入存檔、巡邏委託補微笑棺木、讀檔等級 clamp 99→999、charStates 初始化、支線 NPC 座標錯開、劇情 NPC 駐守）；30 人隨機真跑全破 21/30（桌面14/20、手機7/10）、成就全體平均 60.5/全破組 76.0。選單重組與對話框放大：頭像選單改五組——角色（素質配點／小隊編制）、物品（道具背包／雙人裝備）、冒險與成就（冒險手冊／成就）、系統（儲存／讀取／音效／版本資訊）、帳號（修改代號／返回 LINK）；回城鎮後點下方對話框（或右上 ⤢）放大貼齊右邊、上下全滿，點標題或 ✕ 縮回，離開城鎮自動縮回不擋戰鬥；齒輪設定新增顯示行數 3／6／9 行（預設 6 行，放大時全高顯示、縮回後套用行數）。玩法、數值、存檔 key 不變。承接 10-3：成就與收尾：奇蹟復活水晶由 25% 下修至 20% HP（單場上限 1 次不變）；刪除 #itemBar 無條件橫排裸規則，藥水列桌機/手機維持右側直排；導入完整 100 項成就系統（探索/狩獵/經濟/鍛造/協作/委託/裝備/生存/挑戰＋#100 成就非凡，獎勵以稱號/徽章/少量分材/重鑄胚子為主不發大量 Col）；F10 首領最大單擊改逐層最大值追蹤（只升不降、存檔保留，成就面板可查）；秘銀系列任務獎勵命名跨層差異化。存檔 key 與既有道具 ID 不變，舊存檔自動遷移新增 achievements/titles。承接 10-2-6：F6–F10 首領保底金裝降為同部位紫裝（招牌本體改機率掉落），任務獎勵與首領同 ID／同槽撞車去重，重複或低裝等金裝拆解回收傳說核心＋重鑄胚子；首領額外三件於 F11–F20 分段開放（F1–F10 不掉、F11–13 一類、F14–16 兩類、F17–20 三類）；F11–F20 怪物／首領／任務／出售金幣斜率壓低；F1–F2 單人領主支援，改善手機劇情黨卡 F2。藥水階梯與三來源稀有度表維持 10-2-5，存檔 key 與既有道具 ID 不變。", highlights: ["10-5-4 修復：GitHub Pages bust半身空白（fallback雙觸發隱藏立繪框根治＋分段cache-bust重試＋sweep延遲複查＋模組版?v=10-5-4防快取混版＋favicon），情報官等A/B槽不再空白，1+1真玩家子路徑注入404實跑", "10-5-3R 模組化拆分：單檔bundle依區段標記拆回css六檔＋data/engine/gameplay/ui＋四core＋main.js（仿10-3 output），zip英文路徑sao-10-5-3r/，數值不改，1+1真玩家模組版可玩實跑", "10-5-3 修復：B槽不再壓暗（A/B皆100%亮度，焦點僅外框光暈）；莉茲貝特/結衣/幸/克萊因4張半身512x640去背接線，克萊因取代共用char_samurai對話圖", "10-5-2 修復：A/B槽框內零疊字零殘影（名稱移框外下方膠囊、缺圖只留膠囊禁破圖）、9張新半身接線（巴爾特/克勞德/茅場/情報官/阿爾戈/轉移門/備用巡邏/新手/西莉卡保留小龍）", "10-5-1 修復：對話A/B半身圖不再空白（預設可見＋掃描補顯/fallback＋名稱保底）、底部水平捲軸消除（四鈕兩欄完整內縮）、觸控鍵盤預設顯示（icon切換、對話/商店暫收合關閉恢復）", "10-5 接圖：D區17怪 mob_*＋A區10支線NPC npc_side_* 全數192x192去背接線（花丘採藥人不再走通用模板），F11-F20怪物消通用色球", "10-5 對話視窗：A槽左NPC半身（希爾薇idle、成交切wink）、B槽右隊長/雙人半身（桐人/亞絲娜）發言者提亮非發言者降亮，640x768比例容器鎖定", "10-5 商店：點開啟商店跳出獨立紅色商店視窗（z45分層不擠立繪，關閉回對話）；缺圖fallback A槽專屬→小圖置中→名稱徽章、B槽收合單人/雙缺純文字保留按鈕", "10-4-6R NPC 補圖：巡邏隊長/湖畔釣魚翁/狩獵祭主辦人/艾基爾型等缺圖 NPC 改專屬模板繪製（盔甲長槍盾/釣竿斗笠/祭典頭巾/角色立繪），禁止無臉色球；名牌改高對比深色 Pill＋亮字描邊，依群系（雪地/暗地）切換並避讓右上小地圖", "10-4-6R 穩定度：E 無目標不再 fallback 放 R 且長按防連發、傳送門互動半徑 1.6→2.9 格 360°、迷宮底色拉亮＋玩家暖光＋領主門導引光柱、邊緣純色填色收斂露底（砍123保流暢）、領主門面板空值守門 pageerror=0、長橫幅自適應縮字截斷、F16 微笑棺木刺客補 sprite＋紅領巾笑臉徽記", "10-4-6R 技能鍵：右下劍技一由 K 改 Y（按鈕標籤/KeyY 監聽/提示文案同步，亮黃可用、灰色冷卻與防連發不變，R/T 零交集）", "10-4-5 四大群系：F1-5 草原溪谷/F6-10 秋楓荒原/F11-15 幽暗沼澤/F16-20 霜雪要塞，野外與城鎮依群系重繪（碰撞/遮擋/河橋骨架不變）", "10-4-5 城鎮群系：粉彩山牆橘瓦＋木橋→深紅磚暗橘瓦＋石拱橋→灰綠石牆暖黃燈籠＋青苔石橋→白石覆雪瓦＋結霜河白石橋", "10-4-5 野外群系：楓紅枯木/赭紅巨岩、古木樹根/發光蕈岩/青苔石碑/沉沒車架、覆雪松/冰晶巨石/白石斷柱/結霜雪橇，入口外框隨群系", "10-4-5 鍵盤鈕：聊天鈕正下方鍵盤圖示切換搖桿/觸控鈕（桌機預設隱藏、手機預設顯示、記住偏好），移除選單觸控開關", "10-4-5 名牌避讓：同幀名牌矩形重疊往上錯開，NPC 標籤不互相壓字", "10-4-4 分層避讓：FLOOR 水印移橫幅帶下方、橫幅置中膠囊、名牌帶內淡出、入口/出口標籤頂層膠囊", "10-4-4 入口判定：迷宮入口/出口 E 放寬 2.6 格 360 度觸發＋3.4 格靠近提示（按 E 進入/返回野外）", "10-4-4 雙端輸入：桌面 pointer:fine 隱藏搖桿/觸控輪盤（選單可切換、觸控自動顯示）；手機右欄收斂 itemBar 44px/combat .80", "10-4-4 LINK START：HUD 閘門於讀檔決定前隱藏、刷新後揭示，不閃 Lv1", "10-4-4 背景暫停：visibilitychange/blur 停模擬與傷害、回前景重置 dt，背景分頁不扣血", "10-4-4 存檔一致：儲存/讀取/匯出/匯入同一鎖定條件、視覺鎖定與提示文案", "10-4-3 受擊跳字：玩家被怪物命中頭上鮮紅 -HP（搭檔受擊/地刺/中毒聚合補齊），城鎮/野外/迷宮一致", "10-4-3 三色區分：輸出普攻亮白/技能金黃/暴擊亮金大字描邊、受擊鮮紅 #ff2e1f、回血翠綠 #2ee66b", "10-4-3 浮字上限：全域 24、單體 6，低優先舊字先淘汰＋同體錯位，連擊/圍毆不爆量", "10-4-2 全庫倫諾夫化：道具/武具/鍛造木攤位與右下灰屋移除，改彩色山牆橘瓦屋＋石造熔爐橘瓦棚（不可穿越）", "10-4-2 河道動線：新增東木橋，三橋（西木橋/主石橋/東木橋）串聯兩岸，河與建築不可穿越、橋面可通行", "10-4-2 NPC 分區：劇情/支線/羈絆 NPC 移西側廣場、阿爾戈移中東南岸，右下僅留傳送門/管理員/出口", "10-4-2 疾跑/閃避冷卻：Shift 與 F 可用亮黃、冷卻灰色遮罩＋秒數，與技能列一致", "10-4-2 GM 面板避讓：桌機小地圖左側並排、手機小地圖下方，雙端零交集不溢位", "10-4-1 遮擋半透明：走到巨石/巨樹/遺跡/壞馬車或城鎮建築/攤位/路燈/拱門後方，物件自動變 0.45 半透明、離開恢復（雙端同一套，碰撞不變）", "10-4-1 庫倫諾夫河橋城鎮：蜿蜒河道不可穿越、主石橋＋西木橋過河、河岸彩色山牆橘瓦屋 11 棟、橋頭拱門", "10-4-1 城鎮導航：商店/鍛造在北岸、廣場在南岸，自動尋路經橋跨河，搭檔跟隨走橋面路點，小地圖河道藍帶＋任務黃光保留", "10-4 技能冷卻對比：可用＝亮黃外框＋發光脈衝，冷卻中＝灰色遮罩＋進度＋中央秒數（Y/R/T/Q 技能鈕，雙端同一套）", "10-4 不可穿越物件：野外巨石x5/巨樹x5/遺跡x3/壞馬車x2/篝火x3，玩家/怪物/搭檔皆不可穿越，刷怪與入口自動避讓", "10-4 隨機華麗迷宮入口：每次進野外隨機合法位置（連通驗證不卡死），放大入口＋符文圈/光柱/雙火盆，小地圖紫光圈與距離提示同步", "10-4 怪物群聚：篝火/遺跡/壞馬車 8 據點各 3 隻群聚刷新（共 24 隻不變），仇恨/脫戰緩衝不變", "10-3-8R 最小增量回正：頭像卡 HP 內縮不穿框、點卡上收僅留血條（手機直立預設上收、頭像鈕開選單不收合）；小地圖任務 NPC「!」/「★」黃光閃爍；不含地圖擴容/裁剪/AI 節流，CRC32 與數值常數不變", "10-3-7 介面收斂：任務欄預設收合左側「<」鈕、對話窗預設收合💬鈕（未讀紅點），點擊展開；小地圖貼右上安全區與版號錯開、itemBar 直排不切邊；手機搖桿/輪盤抬高留安全區、統計改入系統選單、R/T 零交集", "10-3-6 CRC32 存檔校驗：匯出 crc/ck 8 碼十六進位（canonical＋salt、僅 player）、匯入竄改拒收還原、舊格式預覽標示無 CRC；手機 UI z-index 分層鎖定、toast 不擋操作、面板不溢出", "10-3-5 驗收：雙端 DV 30/30＋rand50 50/50；30 人真引擎回歸全破 21/30（桌面 14/20、手機 7/10），成就平均 47.6/全破組 62.4；亂序支線專攻 100/100 可達（詳見系統選單統計面板）", "10-3-2 存檔守穩：系統選單「⬇️ 匯出存檔備份／⬆️ 匯入存檔備份」JSON 跨端搬移（匯入預覽確認、ck 校驗、失敗還原）；achievements/titles/achStats/bossMaxHit/charStates 讀檔淨化；Lv999 clamp（升級/存檔/LINK 顯示/讀檔一致）", "10-3-3 委託防呆：支線狀態集合判定（未知 ID、舊 done/accepted 格式、亂序完成不灌水）；採集 7 條/巡邏（微笑棺木殘黨＋雜燴兔祭＋阿爾戈樓層）明確集合計數；NPC 座標錯開＋避讓、駐守 NPC 解鎖後不消失", "10-3-4 跨端衝突保護：其他分頁寫入較新存檔時本分頁暫停自動儲存並提示，選單讀取同步或儲存二次確認覆蓋，不再靜默互蓋；#095 以裝置當地時間 00:00–05:59 判定並記錄時區；#itemBar 雙端直排、R/T 零交集鎖定", "10-3-1 成就專攻全破：100/100＋冒險全破，修復 #030/#087/#096 等成就阻斷與讀檔砍等級 bug（詳見系統選單統計面板）","10-3-1 30人真跑：全破21/30、成就全體60.5/全破組76.0、#100 0/30（專攻已證明可全破）","10-3-1 選單重組：角色（素質配點／小隊編制）・物品（道具背包／雙人裝備）・冒險與成就（冒險手冊／成就）・系統（儲存／讀取／音效／版本資訊）・帳號（修改代號／返回 LINK）","10-3-1 對話框：城鎮點下方對話框放大到右邊上下全滿，點標題／✕ 縮回、離城自動縮回；齒輪可選顯示 3／6／9 行（預設 6）","10-3 成就系統：100 項成就（#001–#100）上線，選單「冒險與成就 → 🏆 成就」查看進度/稱號/獎勵；#100 成就非凡需解鎖前 99 項，防遞迴檢查不含自身","奇蹟復活水晶：20% HP 自動復活，單場戰鬥上限 1 次（領主房整場／野外迷宮仇恨戰鬥結束後重置）；一般水晶滿血與高級水晶事後復活不變", "首領保底降階：F6–F10 首通保底不再直給金裝，招牌／S裝／最後一擊裝改同部位紫裝，招牌本體保留原機率；額外三件（S裝／稀有度裝／最後一擊裝）F1–F10 不掉落、F11–13 只開放 S裝、F14–16 開放 S裝＋稀有度裝、F17–20 三類全開（未開放類別不擲機率）", "任務去重＋拆解回收：主線／支線獎勵避開同層首領同 ID 與同槽紫裝，F9 聖潔細劍只由領主擊殺給予；已持有裝備獎勵自動轉拆解素材，重複／低裝等金裝拆解得傳說核心＋重鑄胚子（胚子可代保護石防降級）", "後期金幣斜率：F11–F20 怪物 Col ×0.62→0.40、首領 ×0.52→0.34、任務 ×0.55→0.38、出售 ×0.60→0.42（F1–F10 不變）", "手機劇情黨 F2 支援：F1–F2 未組隊時領主傷害 ×0.72，F2 領主 HP ×0.85；藥水固定回血新階梯：初級 +200（100 Col，F1）／中級 +1200（3,000 Col，F6）／高級 +2500（5,000 Col，F11）／頂級 +4000（10,000 Col，F16），移除舊 800／8000 回復，快捷欄自動選階不變", "裝備稀有度三來源分表：野外 F1 白70/藍22/紫6/金2 → F20 白25/藍27/紫28/金20 線性插值；迷宮白-6%、藍紫金各+2%；首領白-12%、各+4%（clamp 後正規化 100%）", "新增樓層裝備掉落池（F1–F20 × 白藍紫金 × 7 部位）：野外 10%／迷宮 15%／菁英 40% 掉裝、首領保底加擲 1 件稀有度裝備；稀有度改由裝備欄位判定，F8–F20 紫裝不再歸零", "F15／F18 首領招牌掉落由材料改為裝備（水晶之心／管理員徽章），F11–F20 首領 S 裝改紫裝不再與招牌重複；任務獎勵撞車金裝（湖心珍珠／反陷阱偵測鏡／反劇毒聖徽／靈魂之花胸針／守護護符／解放者紋章）改送對應樓層紫裝", "R 水平四方斬／T 勇氣連斬技能鈕 2×1px 重疊修復（T 鈕左移上移），桌面與手機框框交集歸零"], changelog: [{"build": "10-4-5", "note": "四大群系重繪＋鍵盤控制器切換：BIOME_1045 四群系表（grass/autumn/swamp/snow）套用 FLOOR_THEMES 地面/背景/牆/迷宮色（群內樓層明暗微調，name/landmark/weather/iceSlide 保留），sceneZoneAt 野外起點/前哨/草地、水都水域、迷宮地板改群系色，draw 加群系氛圍罩色與地面細節（草葉/落楓/苔光/雪閃）；TOWN_THEMES 重繪四群系（plaza/base/road/walls/roofs/glass/flower/river/bank/bridge/lamp 全欄位），drawTownRiver 河色/橋材依群系（僅 F1-5 木橋、其餘石橋且標籤改石橋），krumlovHouse 牆瓦玻璃花箱依群系＋屋頂落楓/青苔/覆雪，lamp/lantern/crystalLamp/flowerbed/sakuraTree（楓紅）/goldPillar（白石柱）依群系，townDecor 秋楓落葉花圃、沼澤發光蕈岩 glowShroom（碰撞/遮擋登記）；drawObstacle104 巨石/巨樹（楓紅枯枝、古木樹根垂苔、覆雪松三層錐）/遺跡（青苔/雪頂）/壞馬車（沉沒傾斜水窪、結霜雪橇滑橇）/篝火依群系，drawDungeonEntrance 石色/符文/水晶/火盆外框隨群系。鍵盤鈕 #kbdFab 於聊天鈕正下方（聊天鈕上移 56px、鍵盤鈕接原位，雙端與紅點/任務鈕/安全區/搖桿零交集），toggleTouchUi1045 切換 showTouch1044/hideTouch1045、桌機預設隱藏手機預設顯示、localStorage sao_touch_ui_1045 記偏好、觸控自動顯示不覆蓋隱藏偏好，系統選單觸控開關移除。drawLabel 同幀矩形避讓往上錯開。承接 10-4-4 七項（分層避讓/入口 360 度 E/雙端輸入/LINK START 防閃/出口按 E/背景防扣血/存檔鎖定一致），維持 42x42/CRC32/#itemBar 直排/R-T 與 HUD 零交集/F1-F20 數值不變，驗收見統計面板與 DV_CHECKLIST_10_4_5.md"}, {"build": "10-4-4", "note": "UI 重疊/入口判定/雙端輸入/LINK START/分頁與存檔一致：(1) #locWatermark top 改 calc(20%+40px) 落在 canvas 通知橫幅帶 [20%H-40,20%H+24] 下方，橫幅改置中膠囊（寬依文字、超寬自動縮字）並移至搭檔列/領主血條之前繪製，labelBandAlpha1044 使橫幅/水印期間帶內名牌（drawLabel/drawEntity/drawNpcProp）淡出 0.25，入口/出口標籤 queueTopLabel1044 頂層膠囊於橫幅後繪製；(2) interact/nearInteractable 對 lab/field 放寬 2.6 格、360 度且免 LOS，3.4 格內頂層提示「按 E 進入迷宮/返回野外」，出口標籤維持「撤退石階（按 E 返回野外）」；(3) @media(hover:hover)+(pointer:fine) 隱藏 #touch/#combat（body.showTouch1044 選單切換、touch pointerdown 自動顯示、guideOn1044 導覽暫顯），手機直立 #itemBar 44px/gap3/right10、#combat scale .80/right6，R/T 零交集不變；(4) body.linkGate1044 首屏即隱藏 HUD，showLinkStart 加閘門，create/continue 於 enterScene 後 revealHud1044（先 updatePatch6UI 以存檔值刷新再揭示）；(5) 出口按 E 見 (2)；(6) frame 以 document.hidden/S._bgPaused1044 停模擬（dt=0），visibilitychange/blur 暫停並清 keys/joyVec、focus/visible 重置 S.last；(7) syncSaoMenuLocks 納入 exportSave/importSave，四者同條件（scene!=TOWN||dead）同視覺鎖定與 🔒 文案，匯入 change 亦守門。維持 42x42/CRC32/#itemBar 直排/R-T 與 HUD 零交集/F1-F20 數值不變，驗收見統計面板與 DV_CHECKLIST_10_4_4.md"}, {"build": "10-4-3", "note": "三色跳字 FLOATER_1043：floater(e,text,color,kind) typed 化（kind out/skill/crit/hurt/heal/misc，舊呼叫以顏色推斷 hurt/heal 並覆寫為鮮紅 #ff2e1f/翠綠 #2ee66b）；outFloater1043 普攻亮白 #ffffff 15px、技能金黃 #ffd76a 16px、暴擊亮金 #ffd21f 21px 併入「暴擊 -N」不再另堆暴擊字，hitMonster/hitDummy/灼燒聚合（每1秒金黃）共用；hurtFloater1043 鮮紅 18px 用於 damagePlayer（怪物命中玩家頭上 -HP）、damagePartner（原無跳字補齊）、搭檔接觸持續傷害每0.6秒聚合、地刺、中毒每0.8秒聚合；healFloater1043 翠綠 16px 用於藥水（實際回復量）、FULL HEAL、畢娜的祝福、切換/奧義回血、持續回復每0.8秒聚合、搭檔藥水復活。共用上限全域24/單體6，floaterEvict1043 淘汰最低優先最舊（crit>hurt>heal>skill/out>misc），同體 slot 錯位輪替避免完全重疊，繪製加深色描邊＋尾段0.35秒淡出，雙端同一 canvas 路徑（城鎮/野外/迷宮/領主一致，城鎮無怪不觸發受擊）。維持42x42/CRC32/#itemBar直排/R-T與HUD零交集/F1-F20數值不變，驗收見統計面板與 DV_CHECKLIST_10_4_3.md"}, {"build": "10-4-2", "note": "城鎮全庫倫諾夫化：SCENE_CONFIG.town.stalls 三座木攤位（道具/武具/鍛造）改 kind=krumlovHouse 彩色山牆橘瓦屋（標籤改道具店/武具店/石造鍛造工坊、drawDecor 山牆屋補標籤繪製），buildings 右下灰屋 (25.8,20) 移除、西側建築亦改山牆屋，townDecor 不再產生 stall/workshop/building/lakeHouse（全樓層一致），打鐵熔爐加橘瓦石棚；townSolids1041 碰撞半徑不變、全部不可穿越，遮擋半透明保留。河道動線：TOWN_RIVER_1041.bridges 新增東木橋 (x23.8, half0.8)，與西木橋 (5.8)、主石橋 (15.8) 三橋串聯，walkable/isWall 河道阻擋、橋面放行、小地圖藍帶/橋面、搭檔跨岸橋面路點與 A* 自動尋路皆以 bridges 清單通用處理。NPC 分區：storySpots.story 由右下 (23.5,22.5) 移至西側廣場 (8.5,19.5)，支線偏移改西/中分區、羈絆與閃光細劍使偏移同步調整，阿爾戈（含 F1 代理）由 (23.5,12.5) 移至中東南岸 (22.5,13.8)；右下僅留傳送門 (16,17.5)、轉移門管理員 (20,16.5) 與出城光柱 (16,26.5)，NPC 避讓間距 >=1.15 與 walkable 檢查保留。疾跑/閃避冷卻：updateTouchCd 的 cdReady104 亮黃集合加入 sprint/dodge（原僅 K/R/T/Q），可用亮黃外框＋黃底發光、冷卻中灰色遮罩＋conic 進度＋秒數與技能列一致，dataset.cdState 同步。GM 面板避讓：權威層 CSS 將 #dv 桌機定位於小地圖左側並排（right:144px、top 與小地圖齊平、max-height 內捲）、手機直立定位於小地圖下方（top:130px），雙端與小地圖/版號徽章零交集、不溢位。維持 42x42 野外、CRC32、#itemBar 直排、R/T 零交集、F1-F20 數值不變，驗收見統計面板與 DV_CHECKLIST_10_4_2.md"}, {"build": "10-4-1", "note": "遮擋半透明 occlusionAlpha1041：以等角深度差（物件 x+y 大於玩家）＋螢幕水平重疊判定玩家在物件後方，目標 alpha 0.45 平滑趨近、離開恢復 1，套用於野外巨石/巨樹/遺跡/壞馬車/篝火（drawObstacle104）與城鎮建築/庫倫諾夫屋/攤位/工坊/熔爐/路燈/拱門/櫻花樹/冰晶（drawDecor），內部既有 alpha 改乘遮擋係數；碰撞 walkable/moveEntity 不變，半透明不放行。庫倫諾夫河橋城鎮：townRiverCenterY1041 蜿蜒河道（中心線 9.7+sin、半寬 0.95）橫貫城鎮，walkable/isWall 擋河、主石橋（x15.8）與西木橋（x5.8）橋面可通行，drawTownRiver1041 河岸/水面波光/橋面欄杆，sceneZoneAt 河道與橋面分區，小地圖河道藍帶＋橋面＋橘屋點（任務黃光在其上層保留）；彩色山牆橘瓦屋 krumlovHouse 11 棟（上方 4＋北岸 5＋南岸 2，三種山牆造型輪替）與橋頭拱門 arch1041（雙柱碰撞、中央可通行），城鎮物件統一 townSolids1041 碰撞（建築/攤位/路燈/拱門柱不可穿越），花圃/齒輪/冰晶避河移位，NPC 避讓加 walkable 檢查，自動尋路 A* 經橋、搭檔跨岸走橋面路點；維持 42x42/CRC32/#itemBar 直排/R-T 與 HUD 零交集/F1-F20 數值，驗收見統計面板與 DV_CHECKLIST_10_4_1.md"}, {"build": "10-4", "note": "技能冷卻視覺：updateTouchCd 對 sonic/skill2/ult/switch 可用加 .cdReady104（亮黃2.5px外框+黃光暈脈衝+黃底）/冷卻加 .cdCooling104（灰框+grayscale灰遮罩+conic進度+中央.cdSec104秒數，>=10顯示整數），dataset.cdState 供DV斷言，幾何不變R/T零交集；野外佈局 genFieldLayout104 每次進FIELD重擲：入口隨機(距出生>=24、避reserved回城陣/石柱/地標/劇情NPC、F4橋面取樣)、8據點(篝火3/遺跡3/壞馬車2，間距>=8、距出生>=9、距入口>=5)+巨石5/巨樹5共18阻擋物、BFS連通驗證(出生可達入口/各據點)不過整組重擲(90次保底佈局)；碰撞 walkable 新增 obstacles+入口本體r0.65、moveEntity 統一推擠(石柱/阻擋物/地標/入口)，玩家/怪物/搭檔皆不可穿越，怪物追擊被擋側移繞行、巡邏目標walkable重擲；入口 drawDungeonEntrance 放大華麗化(符文圈/石階/雙柱符文/三角楣水晶/光柱/雙紫火盆/粒子)，小地圖阻擋物灰點/據點橘點/入口紫光脈衝圈，路標方向與距離提示同步隨機入口，sceneZoneAt入口前庭跟隨入口；刷怪 spawnFieldMonsters 改8據點x3群聚(總數24/組成pool輪替不變，home=據點周邊，aggro/leash不變)；維持42x42/#itemBar直排/HUD零交集/CRC32/F1-F20數值，驗收見統計面板與 DV_CHECKLIST_10_4.md"}, {"build": "10-3-8R", "note": "基於10-3-7最小增量回正，排除10-3-8~10-3-10地圖擴容/裁剪/AI節流/座標遷移：#hudTL.hudCollapsed點卡上收僅留血條(手機直立max-width560 portrait預設上收、頭像鈕pointerdown開選單不觸發收合、導覽頭像步驟自動展開)、#hpBarWrap max-width:100%+overflow:hidden內縮不穿框尖角裁切保留；drawMiniMap對questMark !/★任務NPC黃光閃爍圈+字形(鍛造圈保留)、小地圖右上安全區與版號/距離提示零交集；CRC32/#itemBar直排/R-T零交集/HUD零交集/10-3-5數值常數不變，雙端DV與CRC32三條及手機城鎮→野外→迷宮幀時見統計面板"}, {"build": "10-3-7", "note": "手機介面收斂與雙平台定位：#questToggle 左緣「<」預設收合/點擊展開任務卡（卡片自動尋路、導覽自動展開不變）；#chatFab 💬預設收合/點擊展開頻道（未讀紅點、Enter 自動展開、齒輪行數與城鎮 dockedRight 保留、swExpand 同步）；#miniMap 雙平台右上安全區（版號徽章上方錯開）、#itemBar 直排 right:12 不切邊；手機直立 joy bottom54+安全區、combat 整體上抬 bottom46+安全區靠緊、R/T 幾何不變交集0；#r20btn 左下懸浮移除改系統選單「專攻全破＋30人統計」；402x874 折疊/展開雙態 rect 零交集+無水平溢位、雙端 DV 與 CRC32 往返見統計面板；不新增F21+、藥水/稀有度/奇蹟/CRC32 不變、存檔key相容"}, {"build": "10-3-6", "note": "CRC32 存檔校驗：canonicalSaveString(遞迴鍵排序)+固定salt、CRC32 IEEE 8碼十六進位寫入匯出信封crc/ck(僅player payload，exportedAt/savedAt/tabId不入算)、匯入先驗結構與CRC、竄改拒收且原檔不動/失敗還原、舊信封{v:2,player,ck數字}與裸player相容並於預覽標示舊格式/無CRC校驗、本機信封同步crc讀檔必驗；手機402x874互蓋排查與z-index分層(畫布0<HUD10-19<抽屜30<Modal40<確認80<Toast90)、confirmToast pointer-events:none、verBadge降HUD層、#panel/storyCenter/vnStage box-sizing+dvh邊界、locWatermark/guideBox寬度鎖定、itemBar直排與R/T零交集不變；不新增F21+、藥水/稀有度/奇蹟不變、存檔key相容"}, {"build": "10-3-5", "note": "驗收：雙端(1280x800/402x874)DV30/30、rand50 50/50(隨機支線狀態/樓層/存讀匯入往返不變量)、亂序支線專攻(支線真流程亂序10/10+分段統計達標)成就100/100可達、存讀往返五欄位保留、雙分頁衝突實測(storage事件+寫入前比對)、#095三時區(Asia/Taipei/America/New_York/UTC)同一時刻判定、30人真引擎回歸(10個性x2桌面+1手機，種子2026122900+序號x7919)全破21/30、成就平均47.6/全破組62.4、F8-F20紫裝與F10 bossMaxHit連續性見統計面板、速通B單案排查見統計面板；玩法數值存檔key不變"}, {"build": "10-3-4", "note": "跨端與版面：存檔信封新增savedAt/tabId(ck仍只算player、舊版相容)，寫入前比對雙槽+storage事件，衝突暫停自動儲存並提示、選單讀取同步/儲存二次確認覆蓋；#095深夜攻略改裝置當地時間00:00-05:59、記錄nightClearTz/Hour、achNightClearAt可測邊界；#itemBar雙端直排權威鎖定(矮橫屏橫排唯一例外)、R(skill2)/T(ult)幾何鎖定交集恆0"}, {"build": "10-3-3", "note": "委託防呆：questSets1033集合判定(主線樓層1-20/已知支線ID/阿爾戈樓層，狀態正規化available/active/ready/done、舊done/accepted相容，未知ID不計)，採集集合7條、巡邏集合保留SMILING|REMNANT(SIDE_SMILING_REMNANT)+雜燴兔祭+阿爾戈討伐樓層，不再以支線完成總數灌水；ensureSideState/讀檔正規化；同層支線NPC固定錯開座標+城鎮prop全域避讓(間距>=1.15)，駐守NPC(F4黑精靈/F8西莉卡/F17聖騎士)解鎖後不消失回歸"}, {"build": "10-3-2", "note": "存檔守穩：buildSaveData統一持久化achievements/titles/achStats/bossMaxHit/charStates(syncCharState後寫入)，讀檔淨化(成就progress夾目標、achStats型別/樓層集合、bossMaxHit只留1-20、charStates只留名冊+槽位驗證+已解鎖補齊、裝備7槽驗證)；Lv999 clamp(gainExp上限/存檔/peekSave LINK顯示/讀檔)；JSON匯出/匯入備份(kind sao-rpg-save、ck校驗、舊信封與裸player相容、匯入預覽確認、失敗還原原存檔)；存檔key與道具ID不變"}, { build: "10-3-1", note: "選單五組重組（角色:素質配點/小隊編制；物品:道具背包/雙人裝備；冒險與成就:冒險手冊/成就；系統:儲存/讀取/音效/版本資訊；帳號:修改代號/返回LINK，data-menu/data-parent綁定不變、存檔鎖定邏輯不變）；對話框城鎮點擊放大右側全高（dockedRight 100dvh、點標題/✕縮回、離開城鎮自動縮回、拖曳捲動不誤觸）；齒輪新增顯示行數3/6/9（預設6、data-rows高度計算、放大時全高）；成就專攻真跑全破100/100+冒險全破，修復成就阻斷（#030寶箱25→20、#096 /seed指令、#087存讀往返、achievements/titles/achStats/bossMaxHit入存檔、巡邏regex補SMILING|REMNANT、讀檔level clamp99→999、unlockChar初始化charStates、同層支線NPC座標錯開、劇情NPC解鎖後駐守）；30人隨機真跑（20桌面10手機）全破21/30、成就60.5/76.0，統計面板更新；存檔key不變" }, { build: "10-3", note: "奇蹟25%→20%HP（單場1次/重置規則不變）；刪 hud/fixes 兩處 #itemBar 無條件 row 裸規則，權威樣式單一控制直排（矮橫屏 media 內橫排保留）；成就100註冊表+事件鉤子（enterScene/killMonster/sellItem/forgeUpgradeSlot/salvageEquip/trySwitch/usePotion/任務結算/存檔遷移）+achievements/titles 存檔遷移，獎勵防通膨不發大量Col；F10首領最大單擊逐層追蹤修正（damagePlayer 記錄、只升不降）；秘銀盔/手套/靴任務獎勵跨層命名差異化；rand50/金三角/touchGuards924/viewport鎖縮放保留；雙端30DV/rand50與30人真引擎補跑完成（全破27/30、成就全體平均65.3/100、樓層表含各層破關成就解鎖數，見30人實跑統計）" }, { build: "10-2-6", note: "結構派：奇蹟25%HP單場1次；F6-F10首領保底降紫、招牌改機率；任務rewardItem去重（F9聖潔細劍單一來源、F11/F13/F14/F16/F20避同ID）；重複/低裝等金裝拆解傳說核心+重鑄胚子；額外三件F1-F10=0/F11-13=1/F14-16=2/F17-20=3（未開放類別不掉）；F11-F20金幣斜率壓低；F1-F2單人領主支援；30 DV＋30人真引擎驗收見統計面板" }, { build: "10-2-5", note: "藥水 200/1200/2500/4000 HP、價 100/3000/5000/10000 Col；稀有度野外基準/迷宮-6白+2各/首領-12白+4各＋樓層裝備掉落池（野外10%/迷宮15%/菁英40%/首領保底1件），紫裝穿戴歸零修復；R/T 技能鈕重疊消除；任務獎勵去重改紫裝、F15/F18 首領掉裝補齊；30 DV＋20桌面10手機真引擎重跑，統計見系統選單「專攻全破＋30人統計」" }, { build: "10-2-4", note: "四 core 搬根目錄與 index.html 同層：data_core.js／engine_core.js／gameplay_core.js／ui_core.js，相對路徑修正（main→./*_core.js、分類檔→../*_core.js、data/story→../../data_core.js、data_core→./data/story/*.js）；玩法、數值、存檔 key 不變，真引擎 DV 驗證進場/創角/戰鬥/鍛造/存讀" }, { build: "10-2-3", note: "體感平衡：白/藍/紫/金稀有度分材強化、F1–F20 材料不斷供、雙人 12 槽獨立；固定回復藥水 200/800/2500/8000 HP 階梯價 50/400/1500/5000 Col；搭檔 HP 2.5 倍；更新日誌結構化；30 人真引擎重跑全破 21/30" }, 
  { build: "10-2-2", note: "9-1：P0任務目標嚴格比對（targetType/targetId/floorId，傳送門僅為跨樓層中繼點、禁止當NPC目標/附近誤判，附近提示與尋路終點以NPC座標為準，[!]/交付/任務框同步刷新）＋F6起城鎮傳送門標籤隨樓層更新（第N層中央傳送門）；劇情導入STORY_SCRIPTS結構化腳本22節點（主線8事件封弊者/月夜黑貓/西莉卡/圈內事件/莉茲貝特/二刀流/結衣/希茲克利夫＋駐守NPC4＋夥伴個人線7＋支線3，分支選項/flag・樓層・夥伴條件/readFlags防重播存檔、三區VN相容、ID唯一檢查、舊存檔相容，短台詞原創改寫不複製長文）；170章/數值/存檔key不變，延續地圖x3/18格休眠/水都walkable=false/迷霧禁尋路/傳送警告優先" },
  { build: "Build 7-0", note: "8-7-1：經驗曲線x5（升級需求100xLv→500xLv，HUD經驗條/數字同步，升級雙人滿血不變）；地圖面積x3（城鎮16x16→28x28、野外24x24→42x42、迷宮37x37→64x64房間9→16），怪物x3（野外8→24、迷宮總數8→24含寶藏守衛，雜燴兔仍全圖1隻），18格外怪物休眠（領主/兔除外）；任務目標怪小地圖#FFD700閃爍+波紋（主線/情報委託/支線，打滿熄滅）；任務追蹤面板點擊A*自動尋路（繞建築攤位石柱、停NPC旁、導引怪物密集區、跨場景停出城光柱/中央傳送門、WASD/方向鍵/搖桿中斷、迷宮迷霧禁用）；城鎮主題每5層切換（F1-5冷灰大理石紅磚暖黃路燈、F6-10木紋黃銅齒輪櫻花紅燈籠F10櫻花飄落、F11-15雪石冰藍水晶燈湖畔木屋、F16-20白金大理石深紅地毯金色立柱）＋駐守NPC（阿爾戈F2起、F1情報官代理、黑精靈F4、馴獸使F8、聖騎士F17，未解鎖才出現）；傳送門雙分頁[城鎮]/[野外]僅已解鎖樓層，F15-17掉裝警告、F18-20永久陣亡紅色警告確認才傳，出城光柱同警告；170章/存檔key不變，舊存檔座標clamp進新地圖" },
  { build: "Build 6-7", note: "8-7：BS Company 工作室品牌啟動畫面（Splash Screen）雙段開場——開啟先顯示團隊咖啡廳插畫 bg_bs_company.webp（1280x720 WebP、94100 bytes（q80達164560超標降q42保95KB內）、contain＋深暖棕底#1e1610，直立/橫擺人物與招牌不切，文件相對路徑＋preload），底部 TAP TO START 呼吸光效引導；點擊/觸控/Enter/Space 解鎖 AudioContext＋系統提示音，0.6秒淡出接軌浮游城 LINK START，防重複觸發、登出回 LINK 不重播；170章/數值/玩法/存檔key不變，舊存檔相容" },
  { build: "Build 6-6", note: "8-6：修F20領主戰畫面錯誤（平板GitHub版canvas bitmap與CSS顯示尺寸不一致被拉伸，血條/貼圖/扇形異常放大重疊；resize改以innerWidth/innerHeight同步bitmap與CSS像素、draw每幀自癒尺寸、orientation/visualViewport監聽；搭檔血條與領主血條改上下堆疊不重疊、寬度clamp畫面內、領主名明確字級）；艾基爾頭像改烘焙暖銅色專屬圖char_agil.webp（不再共用char_axe＋CSS filter，編隊/對話/HUD/地圖一致），編隊頭像改eager載入＋onload隱藏fallback＋失敗自動重試；170章/數值/玩法/存檔key不變，舊存檔相容" },
  { build: "Build 6-5", note: "8-5：兩位斧頭男色調/標籤區分（不新增圖檔，HEAVY_AXE 重裝巨斧使維持 char_axe 原色＋「\uD83E\uDE93 野外傭兵」徽章＋F3野外邀請副標；AGIL_AXE 重裝巨斧使．艾基爾型共用 char_axe 套暖銅深色濾鏡 sepia/saturate/hue-rotate/brightness，編隊卡頭像、對話/VN立繪、HUD頭像、地圖角色繪製四處一致＋「\uD83C\uDFEA 艾基爾型・商人」徽章＋F6主線加入副標；標籤/來源寫入 CHARACTER_ROSTER badge/origin、濾鏡寫入 ASSET_CONFIG.CHARS.AGIL_AXE.tint 與 DIALOGUE_PORTRAITS.AGIL_AXE.filter 可維護；修對話別名「艾基爾」誤指 HEAVY_AXE 改指 AGIL_AXE 且優先於「重裝巨斧」；幾何 fallback 艾基爾深膚光頭寬身區分；170章/數值/玩法/存檔key不變，舊存檔相容" },
  { build: "Build 6-4", note: "8-4：200玩家人格DV851~1050全破關壓力測試（20原型x10變體，Node/jsdom驅動真實邏輯模擬170章/羈絆7線/支線/阿爾戈20層/雜燴兔/20領主/死亡三段/商店背包/存讀檔/邊界，非真人實機）修復：讀檔白名單截斷11~20層進度（bossCleared/chestOpened/mazeSeeds/argoUnlockedFloors/mainQuests驗證只到10層、bondStories/sideQuests/endingSeen/starburst16/elucidatorPlus20被未知欄位刪除、逐暗者+20讀檔被夾回+10、cleared只認10層）全改1~20層保留；鍛造階梯缺16~20級致逐暗者+15→+16例外崩潰，新增16~20階梯（35%/1500Col/秘銀x4/不降級）與upgradeTier防呆；阿爾戈委託第4層無菁英怪、第19層菁英地獄獵犬僅野外不在迷宮致免費委託永遠無法完成，沼澤巨蛙標記菁英、地獄獵犬改野外+迷宮雙區；170章/數值/玩法/存檔key不變，舊存檔相容" },
  { build: "Build 6-3", note: "8-3：編隊卡片頭像修復（CHARACTER_ROSTER 9位與ASSET_CONFIG.CHARS逐一對應，AGIL_AXE共用char_axe、KLEIN_KATANA共用char_samurai、SILICA_TAMER共用char_tamer，卡片左側圓角頭像框不依賴預載完成、onerror幾何首字fallback絕不留白）；地上掉落美化（移除白色倒T光柱，地面radialGradient擴散光圈＋漂浮寶石/道具小圖示，裝備金光、材料電光藍、消耗品暖黃，靠近加速閃爍並提示E拾取且E可實際拾取、磁吸自動拾取不變，粒子每掉落上限8）；冒險手冊移至頭像樹狀選單最外層與4母項並列；阿爾戈全身圖更新（上傳白底圖>240去背getbbox腳底對齊128x128透明WebP q82覆蓋npc_argo.webp，城鎮scale恢復1.0鞋底對齊影子，對話左側同圖立繪高約180px，修復argo英文名/立繪消失，標題中文「情報販子．阿爾戈」）；170章/數值/舊存檔相容" },
  { build: "Build 6-2", note: "8-2：聖騎士團長char_paladin（128x128）＋11~20層領主boss_f11~boss_f20（220x220）白底合輯連通元件裁切去背WebP q82腳底對齊，綁定ASSET_CONFIG.CHARS.PALADIN/BOSSES 11~20與對話立繪/編隊頭像，載入失敗幾何fallback保留；背包與裝備拆分（\uD83C\uDF92道具背包純檢視＋消耗品使用，點裝備只顯示說明與隊長/搭檔戰力比較不穿戴；⚔️雙人裝備隊長3格＋搭檔3格，點格列背包可替換裝備⬆/✨共鳴標示、卸下與雙人互換，共用背包不複製不遺失，G鍵與選單入口，B鍵開背包）；頭像二層樹狀折疊選單（\uD83D\uDC64角色/\uD83C\uDF92物品/\uD83D\uDCBE系統/⚙️其他手風琴同時只展開一類，未分配點數紅點母項與子項可見）；城鎮阿爾戈地圖繪製scale 0.65（對話立繪不變）；170章/數值/舊存檔相容" },
  { build: "Build 6-0", note: "8-1：修第2層迷宮阿絲娜擋首領大門（站位避開門口）、迷宮樓梯改需E互動傳送；三分頁冒險手冊（主線170章/人物羈絆/支線）；11~20層完整開放50章主線Q11_1~Q20_5＋怪物/領主/掉率/阿爾戈情報鏈延伸；20層懲罰重構1~14零懲罰/15~17掉裝/18~20永久陣亡；7夥伴羈絆線CHARACTER_STORIES（指定隊長3幕+永久加成、非指定10句閒聊）；新夥伴聖騎士團長PALADIN（17層解鎖，幾何fallback）；青眼惡魔星爆氣流斬16連、逐暗者強化+20、希茲克利夫4條HP終局+解放者稱號煙火櫻花雨；支線釣魚王傳說/靈魂之花採集；舊存檔相容" },
  { build: "Build 5-6", note: "7-10：阿爾戈情報委託鏈（每層2~3階段：奇數層野外5+素材2+迷宮菁英1、偶數層野外5+迷宮菁英1，完成免費解鎖領主弱點/狂暴/精準掉率，未解鎖顯示？？？，300Col付費捷徑保留，阿爾戈第1層城鎮即出現，GM全破全解鎖）；升級與回城雙人100%回滿+解異常+解力竭（綠色治療光效+治療音）；商店兩段購買（點選高亮+詳情框+確認購買，錢不足灰鎖、防連點）；背包更強裝備亮綠⬆；6組專屬共鳴SIGNATURE_GEAR（逐暗者/聖潔細劍/雙手巨斧/精靈秘劍/妖刀．雷光/守護護符，新增5道具）與金色專屬徽章；領主掉率專屬65~75%/稀有材料85%/S級裝備35%（首通保底、重打擲機率，情報窗與傳送門預覽列精準%）；道具/商店重複審計無重複；120章/Q0/SWITCH/存檔相容（新增argoQuests/argoUnlockedFloors舊存檔預設）" },
  { build: "Build 5-5", note: "7-9：JS模組平鋪至根目錄（main/data/data_f6_10/engine/gameplay/ui與index.html、style.css同層，import全改同層./，assets/圖片路徑不變，方便GitHub覆蓋更新）；修復LINK START登入畫面全黑（遮罩調亮0.18/0.48、底色改深藍，浮游城背景清晰可見）；120章/Q0/SWITCH/數值/存檔相容" },
  { build: "Build 5-4", note: "7-8：道具圖示補齊8張（攻擊藥水/雜燴兔肉/精鋼礦/秘銀結晶/保護石/一般復活水晶/高級復活水晶/聖潔細劍，白底合輯去背連通元件裁切64x64透明WebP q82，奇跡復活水晶共用一般復活水晶圖示）掛載ITEM_ICONS，背包/商店/鐵匠鋪自動顯示、快捷欄4兔肉補圖示；LINK START開局背景換浮游城風景圖（1280x720 WebP，80KB內）＋深藍放射遮罩，beam過場動畫不變；120章/Q0/SWITCH/數值/存檔相容" },
  { build: "Build 5-2", note: "7-7：閃光細劍使移回第2層迷宮中繼房解鎖（清怪對話＋討伐2層領主）、領主等級門檻 reqLevel=floor*4-2（F8 Lv30，GM無敵可繞）、雙階級復活水晶（一般10000死亡當下彈窗滿血復活/高級200000城鎮編隊事後復活，奇跡水晶自動50%保留優先）＋7層以上出城警告、馴龍使互動距離2.2格與迷宮寶箱持久修復、第4層水域不可行走（橋/岸通行、Switch不入水）、迷宮地板#1B1F28牆壁#6E7A94白高光；120章/Q0/SWITCH/舊存檔相容" },
  { build: "Build 4-10", note: "7-6：5張合輯圖自動去背網格裁切26張新貼圖（mobs11/props3/items12，WebP q82，腳底/底部對齊與居中圖示）掛載ASSET_CONFIG，怪物/寶箱/死亡墓碑底部中央對齊左移flipX失敗幾何fallback，背包/商店/藥水欄優先webp圖示無圖SVG頂替；黑衣劍士與開局茅場統一三區視覺小說對話（黑衣左char_black右任務/聊天/離開、站位移至6.5,10.5避光柱文字；茅場左npc_admin暗紅框右下一步/跳過教學講完接Q0_1）；狀態3金色按鈕CSS特異性修復金色漸層底；120章/Q0/SWITCH/數值/存檔相容" },
  { build: "Build 4-9", note: "7-5：三區視覺小說互動版面（左上 NPC 大立繪桌面190px＋發光名牌、右上動態區三狀態、下方長條台詞框，開啟鎖定底層移動點擊；狀態1功能NPC右側[\uD83D\uDCDC任務]金框[!]＋[\uD83C\uDFEA進入商店/鍛造/編隊/傳送]直達功能、狀態2劇情聊天右側主控隊長立繪面對面說話方全亮放大另一側調暗＋下一步推進、狀態3派發/結算右側金色[✨接取任務]/[\uD83C\uDF81完成並領獎]＋台詞框切任務委託單名稱/目標/獎勵）；手機直立立繪128px左右不重疊、台詞框92vw位於頻道bottom:54px上方≥15px、橫擺立繪100px台詞框85px內捲按鈕完整可點；Q0/主線強制立繪、SWITCH主控立繪、冒險日誌不衝突，120章/數值/存檔相容" },
  { build: "Build 4-8", note: "7-4：真雙人控制權互換 SWITCH（Q 冷卻10秒互換座標與控制權，頭像/血條/名稱/武器/K-R-T技能組即時同步，雙方1.2秒無敵＋連攜Buff，硬直期間禁止切換防取消作弊，AI搭檔普攻40%不搶仇恨、自動閃紅圈、倒地僅力竭鎖Q可藥水/回城復活不掉裝不刪角，死亡懲罰只針對當下主控且裝備欄各自獨立）；任務未完成每次互動強制NPC立繪提示對話並無縫開商店/背包/鍛造、Q0破產保底；Story Modal絕對正中央定位（手機橫擺不溢出）；商店/鐵匠/編隊頂部NPC圓形頭像＋問候；出城藍球改電光藍傳送光柱（雙層魔法陣＋漸層光柱＋粒子上限，Y-Sorting，連點E防抖）；14項反向驗證逐條修復；120章/Q0/數值/存檔相容" },
  { build: "Build 4-7", note: "7-3：茅場（npc_admin）與阿爾戈（npc_argo）立繪去背輕量化（高160px透明WebP，單張<15KB）；視覺小說風格對話立繪視窗（Story Modal/新手導覽對話框上方居中140px立繪＋發光名牌，ADMIN暗紅警告框、ARGO與夥伴/商人/領主共用既有貼圖，載入失敗不破版；城鎮阿爾戈NPC同步立繪貼圖）；茅場3句死亡宣告＋Q0_1~Q0_4動手做新手實戰鏈（贈200Col買藥水→巴爾特贈布衣精鋼劍穿戴→克勞德贈獠牙x2與150Col強化+1→情報官報到接Q1_1，目標NPC金光＋小地圖紅點，右上跳過教學自動發全套獎勵）；獎勵冪等、舊存檔不重跑教學、120章/數值/存檔key不變" },
  { build: "Build 4-10", note: "7-2 第二批：第 6~10 層主線擴充為每層 12 章共 60 章（Q6_1~Q10_12，新增 data_f6_10.js 並以 mergeStoryChapters 自動合併進主配置表，第 1~10 層 120 章完整；F6 機關城微笑棺木艾基爾入隊/F7 鬥技場克萊因入隊/F8 雪原西莉卡入隊/F9 雙子聖劍聖潔細劍+15/F10 櫻花終戰英雄稱號；每章 introDialogue/completeDialogue 2~4 句；收集型擊殺指定怪必掉任務材料不軟鎖）；冒險日誌第 1~10 層全 120 章可瀏覽；舊存檔 6~10 層進度遷移 _v4 不回退、獎勵冪等、夥伴已解鎖不收回；手機版面/數值/存檔 key 不變" },
  { build: "Build 4-5", note: "7-1 第一批：手機直立安全區修復（底部操作區整體上抬避開 iPhone Safari 工具列：搖桿 left:14px/bottom:54px/直徑80px、頻道框 bottom:54px/高64px/字體11px 置於搖桿與輪盤之間、戰鬥輪盤主普攻 right:14px/bottom:54px 環繞鈕等比上移；小地圖縮小上移 top:12px/right:12px/86x86px 不擋 NPC；藥水欄 36x36px/間距4px/right:12px/bottom:295px 夾於小地圖與 E 互動之間；左上狀態與任務欄 max-width:58vw/字體11px；桌面與橫擺版面不變）；第 1~5 層主線擴充為每層 12 章共 60 章長篇故事（Q1_1~Q5_12，每章 introDialogue/completeDialogue 2~4 句對白，F1 封弊者/F2 鍛造詐欺/F3 精靈戰爭/F4 水都運河/F5 遺跡幽靈雙刀流；收集型任務擊殺指定怪必掉任務材料不軟鎖）；頭像選單新增冒險日誌（第 1~10 層分頁回顧劇情，6~10 層待第二批 data_f6_10.js 合併）；舊存檔主線進度遷移不回退、獎勵冪等、夥伴已解鎖不收回" },
  { build: "Build 4-3", note: "手機直立＋橫擺雙向防重疊排版（直立 @media max-width:768px portrait：頻道框底部中央 bottom:10px/高68px/字體11px、藥水欄38x38間隔4px上提 bottom:270px 與 E 互動留安全空隙、搖桿 left:12px/bottom:12px/直徑82px、任務追蹤 max-width:60vw；橫擺 @media max-height:520px landscape：藥水欄改橫排 flex-direction:row bottom:14px/right:275px/38x38、戰鬥輪盤 scale(0.85) origin bottom right、搖桿76px、小地圖85x85px、頻道框置於搖桿與藥水橫排之間 bottom:10px/高54px）；電腦版（寬>1024px且高>600px）版面、遊戲邏輯與按鈕功能不變；舊存檔相容" },
  { build: "Build 4-2", note: "手機直向響應式排版修復（@media max-width:768px：頻道框移至底部搖桿與輪盤之間 bottom:10px/高68px/字體11px、藥水欄40x40間隔4px上提 bottom:275px 與 E 互動留安全空隙、搖桿貼齊左下 left:14px/bottom:14px/直徑86px、任務追蹤 max-width:62vw）；電腦寬螢幕版面、遊戲邏輯與按鈕功能不變；舊存檔相容" },
  { build: "Build 4-1", note: "移除重複幾何武器（主角與 AI 搭檔外部 .webp 角色貼圖載入成功時，隱藏靜止/移動狀態的程式幾何武器模型，消除手邊白色矩形方塊；攻擊瞬間保留半透明發光劍氣光弧與強化光暈 +4 藍光/+7 金光/+10 紅蓮光，搭檔攻擊同步光弧；貼圖未載入/失敗退回幾何造型時武器照常顯示不裸手）；舊存檔相容" },
  { build: "Build 4-0 (Release)", note: "最終封版：Web Audio API 純程式碼合成音效系統 SoundSynth（零外部音檔，AudioContext 振盪器＋濾波白噪音即時合成；LINK START 點擊初始化喚醒；8 種專屬音效：選單點擊/揮劍風切/劍技蓄力爆發/命中打擊含暴擊金屬音/閃避疾跑破風/Switch 雙音階/升級主線三連音/Boss 警報蜂鳴；連發節流防爆音、音訊不可用靜默容錯；頭像選單新增系統音效開啟/靜音切換並以獨立 localStorage key 記憶）；十層內容與畫面全完成，舊存檔相容" },
  { build: "Build 3-9", note: "城鎮 NPC 貼圖與裝備圖示化（5 位常駐 NPC 96x96 透明 WebP：道具商/武具商/鍛造師/情報官/轉移門管理員，白底合輯圖去背裁切、鞋底貼底、總容量 <40KB；非阻塞預載、失敗退回幾何、底部中心錨點；黑衣劍士與第 3/4/6/8 層劇情救援 NPC 共用 chars 角色貼圖；移除城鎮上方舊中央轉移門（E）浮動標籤消除文字重疊；背包與商店 SVG 向量圖示＋稀有度光框四級：普通灰白/精良電光藍/稀有紫光/傳說金黃發光）；舊存檔相容" },
  { build: "Build 3-8", note: "角色與領主精靈貼圖載入及自動錨點校正（ASSET_CONFIG.CHARS 7 名 128x128＋BOSSES 10 位 220x220 透明 WebP，每筆 src/scale/offsetY/flipDefault；PIL 實測 17 張底部透明留白皆 0px 故 offsetY 校正值皆 0；非阻塞背景預載、失敗退回幾何造型；鞋底底部中心錨點＋橢圓影子、左移/瞄準左半自動水平翻轉結合 flipDefault、強化光暈/劍技光弧/受擊閃白/Boss 紅血氣場疊加保留；頭像框與小隊卡片裁切頭像縮圖；DV 面板鞋底紅點基準線開關。角色池 8 位中 AGIL_AXE 未供圖維持幾何，KLEIN_KATANA 對應 RED_SAMURAI、SILICA_TAMER 對應 BEAST_TAMER，第 9 層雙子共用 boss_f9）；舊存檔相容" },
  { build: "Build 3-7", note: "十層地標貼圖自動掛載與 2.5D 貼模渲染（ASSET_CONFIG.LANDMARKS 註冊 lm_f1~lm_f10 透明 WebP、WebP 失敗自動試同名 PNG、雙失敗無縫退回幾何地標；非阻塞背景預載不卡 LINK START；第 1 層地標取代城鎮中央轉移門幾何繪製並保留 E 傳送，第 2~10 層矗立野外景觀核心點＋底座圓形碰撞；圖片底部正中央錨點、顯示寬 140~160px scale 可調、Y-Sorting 深度排序、角色在後方重疊時 0.35 半透明）；舊存檔相容" },
  { build: "Build 3-6", note: "第 4~10 層專屬場景（FLOOR_THEMES 十層主題表：fieldBgColor/tileMainColor/tileSubColor/wallColor/weatherEffect/地標；水都運河水波紋＋大理石窄橋＋浮動貢多拉、遺跡斷柱＋勇氣之旗祭壇、機關之城黃銅格柵＋旋轉金齒輪＋蒸汽管道、鬥技場沙漠競技圈＋武器架＋沙塵、冰雪凍原冰晶柱＋飄雪＋冰面滑行慣性、精靈聖壇金光脈＋黑白雙聖劍石碑、櫻花城朱紅大鳥居＋櫻花樹＋櫻花花瓣雨＋日式木紋拉門迷宮）；純 Canvas 程式化繪製零額外圖片，天氣粒子池上限回收；FIELD 全亮、DUNGEON 戰爭迷霧鐵則不變；舊存檔相容" },
  { build: "Build 3-5", note: "初始城鎮 16x16 座標與間距全面重排（中央轉移門 9,10、路燈移至四角 2,2/14,2/2,14/14,14、管理員 11.5,9.5、商店街希爾薇 4,3/巴爾特 8.5,3/克勞德 13,3.5、情報官 3,7.5、木樁 2.5,11.5 與 4,12.5，標籤零重疊）；視窗剔除 Margin 放寬 +350px 修復上方地板變黑；迷宮戰爭迷霧嚴格遮蔽未探索格所有物件（領主大門/火把/寶箱/地刺/怪物/名稱）；故事型多步驟主線（TALK_TO_NPC、1 層 4 步封弊者故事線、2~10 層前置對話劇情、3~5 句連續對白 Story Modal、[!]/[?]/[★] 跟隨當前步驟、舊存檔遷移不倒退、獎勵冪等）" },
  { build: "Build 3-4", note: "初始城鎮主城景觀（大理石廣場/暖磚商店街/攤位工坊/打鐵熔爐/訓練木樁/路燈花圃，管理員移至 10,6、移除擋鍛造師石柱）；野外三段景觀（回城傳送陣圓台路標/草原點綴/迷宮入口幽紫地窖大門）且城鎮與野外主畫面＋小地圖 100% 全亮、僅迷宮啟用戰爭迷霧；迷宮氛圍（暗灰石磚裂紋/壁掛火把/玄關撤退石階藍光燈柱/地刺陷阱走廊/寶藏室紅毯金邊寶箱 12% 擬態/領主青銅符文雙開大門鬼火火盆）；全檔案第一行版本標頭；舊存檔相容" },
  { build: "Build 3-3", note: "開局節奏優化：茅場晶彥先講 2 句世界觀開場白（紅框對話＋鏡頭定格廣場中央＋全程可跳過）再進 5 位 NPC 導覽；左上角任務追蹤一開局即顯示【主線導引】尋找攻略組情報官、情報官頭頂閃爍金色 [!]，接取後切換正常追蹤；第 1~3 層專屬 2.5D 地板/牆柱輕量化 WebP 貼圖（ASSET_CONFIG 註冊 6 張、非阻塞背景載入＋2.0 秒超時＋失敗無縫退回幾何繪製，地板中心對齊＋1.5px 消接縫、牆柱底座中心對齊＋Y-Sorting＋後方 0.35 半透明），4~10 層維持幾何繪製；舊存檔相容、不重播開場白" },
  { build: "Build 3-2", note: "藥水欄下移避開 GM 面板、城鎮中央大型 2.5D 立體傳送門（管理員移至 10,7）；全員移速 x1.5＋分軸滑動碰撞校準；第 1~10 層完整主線劇情任務系統 MAIN_QUESTS（NPC [!]/[?]/[★] 標記、Story Modal、任務追蹤連動、DV 一鍵完成當前主線）；30 項高危驗證清單逐項抓漏修復" },
  { build: "Build 3-0", note: "聊天頻道輸入框與 GM 密技 iloveMTK（DV 面板預設完全隱藏、一鍵假設全破關/無敵模式/秒殺全場）；茅場晶彥新手導覽（5 核心 NPC 鏡頭平移＋UI 高光＋暗紅死亡宣告）；完整實裝 6~10 層（機關之城/地下鬥技場/冰雪凍原/精靈戰爭雙子 Boss/櫻花城），新增艾基爾型/克萊因型/西莉卡型夥伴、聖潔細劍強化上限 +15、櫻花雨與《前線攻略組英雄》稱號" },
  { build: "Build 2-0", note: "頭像選單擴充（修改角色代號、返回 LINK 啟動畫面）；前十層架構升級：1~2層新手保護、3~6層死亡掉裝、7~10層永久陣亡；補齊第4層水都羅維亞與第5層遺跡都市（新小怪/領主、情報販子阿爾戈、黑精靈騎士基茲梅爾、雙刀流奧義12段），6~10層預留資料接口" },
  { build: "Build 1-3", note: "架構模組化重構（ES6 多檔案：data/engine/gameplay/ui/main）、精算極座標圓弧輪盤、LINK START 2.8秒三段過場、SAO 區域浮水印橫幅；玩法數值與 Build 1-2 完全相同" },
  { build: "Build 1-2", note: "開局 LINK START 登入、創角與新手引導（[8-9]）、編隊卡片化、戰爭迷霧小地圖、離開迷宮回野外入口、城鎮安全區存檔限制、戰鬥輪盤貼邊擴張" },
  { build: "Build 1-1", note: "基礎架構與三層循環：三層階梯死亡規則、城鎮／野外／迷宮／領主房循環、雙人編隊與 Switch、三大商店（[8-7]）與全場景 NPC（[8-8]）" },
  { build: "5-5-11", note: "上方按鈕清空，改點擊頭像展開 SAO 垂直系統選單；新增版本資訊與更新日誌；疾跑鈕左移45px貼底獨立" },
  { build: "5-5-10", note: "11項高危漏洞修復：黃蜂 leash*0.8 橫向盤旋不瞬移回血、疾跑常駐自癒、分步碰撞防穿牆、陣亡即時寫入、頻道上限50則" },
  { build: "5-5-9", note: "新增疾跑（Shift 2倍速）與頻道過濾 Switch Box；實裝 [8-7] 三大商店與 [8-8] 全場景 NPC" },
  { build: "5-5-8", note: "補回左下虛擬搖桿、修復頻道齒輪收合、Space普攻/F閃避；導入 [8-6] 劍技特效 VFX_CONFIG" },
  { build: "5-5-7", note: "戰鬥輪盤精簡、互動鈕移位、頻道齒輪收合、事件橫幅統一上方20%" },
  { build: "5-5-6", note: "MMORPG 介面重構：頭像HUD與任務追蹤、右側消耗品直排、世界/系統頻道、雙層戰鬥輪盤" },
  { build: "5-5-5", note: "手機扇形戰鬥輪盤、系統公告移至上方、雜燴兔引導箭頭" },
  { build: "5-5-4", note: "三層階梯死亡規則（安全/掉裝/永久離隊）與階段五系統骨架" }
] };
var CAPE_COLORS = { deepBlue: { name: "深藍披風", hex: "#1d3f8e" }, crimson: { name: "赤紅披風", hex: "#a51f2d" }, emerald: { name: "翠綠披風", hex: "#177245" } };
var ONBOARDING_FLOW = { beamMs: 2800, defaultName: "無名攻略者", maxNameLen: 12, capeColors: Object.keys(CAPE_COLORS), initial: { charId: "NOVICE", weaponId: "WPN_TRAINING_SWORD", col: 100, potions: 3 } };
var FLOOR_CONFIG = {
  1: { floor: 1, name: "起始之層", town: "起始之鎮", field: "起始草原", rule: "SAFE", playable: true },
  2: { floor: 2, name: "草原之層", town: "烏爾巴斯", field: "西部草原", rule: "SAFE", playable: true },
  3: { floor: 3, name: "迷霧之層", town: "茲穆弗特", field: "迷霧森林", rule: "SAFE", playable: true },
  4: { floor: 4, name: "水都羅維亞．貢多拉運河", town: "水都羅維亞", field: "貢多拉運河", rule: "SAFE", playable: true },
  5: { floor: 5, name: "遺跡都市．夜間幽靈突襲", town: "遺跡都市", field: "遺跡荒原", rule: "SAFE", playable: true },
  6: { floor: 6, name: "機關之城", town: "機關之城", field: "齒輪迴廊", rule: "SAFE", playable: true },
  7: { floor: 7, name: "地下鬥技場", town: "鬥技士之鎮", field: "沙漠鬥技場", rule: "SAFE", playable: true },
  8: { floor: 8, name: "冰雪凍原", town: "雪原驛站鎮", field: "冰雪凍原", rule: "SAFE", playable: true },
  9: { floor: 9, name: "精靈戰爭", town: "精靈前哨營地", field: "腐化精靈之森", rule: "SAFE", playable: true },
  10: { floor: 10, name: "和風古都櫻花城", town: "櫻花城", field: "櫻花古道", rule: "SAFE", playable: true }
};
var MONSTER_CONFIG = {
  SLIME: { id: "SLIME", name: "疾風史萊姆", floor: 1, zone: "FIELD", color: "#5fd35f", svda: { str: 4, vit: 6, dex: 3, agi: 4 }, stats: { maxHp: 60, moveSpeed: 1.8, exp: 15, colMin: 10, colMax: 20 }, aiRanges: { aggroRadius: 3.5, roamRadius: 2.5, leashRadius: 8 }, skills: [{ id: "SLIME_POUNCE", name: "黏液飛撲", triggerRange: 1.2, telegraphType: "CIRCLE", telegraphRadius: 1.1, windupTime: 0.8, dmgMultiplier: 1, cooldown: 2 }], lootTable: [{ itemId: "SLIME_GEL", chance: 0.7, min: 1, max: 2 }, { itemId: "POTION_HP_SMALL", chance: 0.1, min: 1, max: 1 }] },
  BOAR: { id: "BOAR", name: "狂暴野豬", floor: 1, zone: "FIELD", color: "#b07a4a", svda: { str: 9, vit: 10, dex: 5, agi: 7 }, stats: { maxHp: 110, moveSpeed: 2.4, exp: 30, colMin: 25, colMax: 40 }, aiRanges: { aggroRadius: 4.5, roamRadius: 3.5, leashRadius: 10 }, skills: [{ id: "SAVAGE_CHARGE", name: "野蠻衝鋒", triggerRange: 4, telegraphType: "LINE", telegraphLength: 4.5, telegraphWidth: 1, windupTime: 0.9, dmgMultiplier: 1.3, cooldown: 3.5, effect: "CHARGE" }], lootTable: [{ itemId: "BOAR_TUSK", chance: 0.6, min: 1, max: 1 }, { itemId: "ARMOR_BOAR_LEATHER", chance: 0.12, min: 1, max: 1 }] },
  SENTINEL: { id: "SENTINEL", name: "廢墟哨兵", floor: 1, zone: "DUNGEON", isElite: true, color: "#9aa7bd", svda: { str: 12, vit: 16, dex: 8, agi: 5 }, stats: { maxHp: 200, moveSpeed: 1.6, exp: 65, colMin: 60, colMax: 90 }, aiRanges: { aggroRadius: 4, roamRadius: 1, leashRadius: 8 }, passive: { frontBlockReduction: 0.7 }, skills: [{ id: "SHIELD_BASH", name: "盾擊震盪", triggerRange: 1.5, telegraphType: "CONE", telegraphRadius: 1.8, telegraphAngle: 90, windupTime: 0.85, dmgMultiplier: 1.2, cooldown: 2.8, effect: "STUN" }], lootTable: [{ itemId: "ORE_IRON", chance: 0.8, min: 1, max: 2 }, { itemId: "ACC_POWER_RING_1", chance: 0.15, min: 1, max: 1 }] },
  WASP: { id: "WASP", name: "劇毒黃蜂", floor: 2, zone: "FIELD", color: "#e8c832", svda: { str: 14, vit: 12, dex: 16, agi: 15 }, stats: { maxHp: 180, moveSpeed: 3, exp: 80, colMin: 70, colMax: 100 }, aiRanges: { aggroRadius: 6, roamRadius: 4.5, leashRadius: 12, preferredCombatDist: 4.5 }, skills: [{ id: "POISON_STING", name: "劇毒針刺", triggerRange: 5, telegraphType: "LINE", telegraphLength: 5.5, telegraphWidth: 0.5, windupTime: 0.7, dmgMultiplier: 1.1, cooldown: 2.5, effect: "POISON" }], lootTable: [{ itemId: "VENOM_SAC", chance: 0.65, min: 1, max: 2 }, { itemId: "ACC_WIND_BOOTS", chance: 0.15, min: 1, max: 1 }] },
  LIZARDMAN: { id: "LIZARDMAN", name: "重裝蜥蜴人", floor: 2, zone: "BOTH", color: "#4a9e6a", svda: { str: 20, vit: 22, dex: 14, agi: 12 }, stats: { maxHp: 320, moveSpeed: 2.2, exp: 120, colMin: 110, colMax: 150 }, aiRanges: { aggroRadius: 4.5, roamRadius: 3, leashRadius: 10 }, skills: [{ id: "DOUBLE_SLASH", name: "雙重爪擊", triggerRange: 1.6, telegraphType: "CONE", telegraphRadius: 2, telegraphAngle: 110, windupTime: 0.75, dmgMultiplier: 1.6, cooldown: 3, postRecoveryStun: 0.8 }], lootTable: [{ itemId: "ORE_STEEL", chance: 0.5, min: 1, max: 2 }, { itemId: "WPN_KNIGHT_RAPIER", chance: 0.05, min: 1, max: 1 }, { itemId: "WPN_HEAVY_BATTLEAXE", chance: 0.05, min: 1, max: 1 }] },
  GOLEM: { id: "GOLEM", name: "迷宮魔像", floor: 2, zone: "DUNGEON", isElite: true, color: "#7a6a55", svda: { str: 26, vit: 32, dex: 8, agi: 6 }, stats: { maxHp: 550, moveSpeed: 1.4, exp: 220, colMin: 200, colMax: 280 }, aiRanges: { aggroRadius: 4, roamRadius: 1.5, leashRadius: 8 }, skills: [{ id: "EARTH_STOMP", name: "大地重踏", triggerRange: 2.8, telegraphType: "CIRCLE", telegraphRadius: 3, windupTime: 1.1, dmgMultiplier: 1.6, cooldown: 4, effect: "STUN" }], lootTable: [{ itemId: "ORE_STEEL", chance: 1, min: 2, max: 2 }, { itemId: "PROTECT_STONE", chance: 0.2, min: 1, max: 1 }] },
  ASSASSIN: { id: "ASSASSIN", name: "暗影刺客", floor: 3, zone: "FIELD", color: "#4a3a6e", svda: { str: 30, vit: 20, dex: 28, agi: 32 }, stats: { maxHp: 420, moveSpeed: 3.5, exp: 280, colMin: 250, colMax: 350 }, aiRanges: { aggroRadius: 5.5, roamRadius: 4, leashRadius: 12 }, skills: [{ id: "SHADOW_BACKSTAB", name: "瞬步背刺", triggerRange: 4.5, telegraphType: "CONE", telegraphRadius: 1.6, telegraphAngle: 80, windupTime: 0.65, dmgMultiplier: 1.5, cooldown: 3.8, effect: "TELEPORT_BEHIND" }], lootTable: [{ itemId: "ORE_MITHRIL", chance: 0.5, min: 1, max: 2 }, { itemId: "ACC_SHADOW_EMBLEM", chance: 0.08, min: 1, max: 1 }] },
  FALLEN_KNIGHT: { id: "FALLEN_KNIGHT", name: "墮落騎士", floor: 3, zone: "DUNGEON", isElite: true, color: "#2c2c3c", svda: { str: 35, vit: 35, dex: 25, agi: 22 }, stats: { maxHp: 750, moveSpeed: 2.6, exp: 450, colMin: 400, colMax: 550 }, aiRanges: { aggroRadius: 5, roamRadius: 2, leashRadius: 9 }, skills: [{ id: "DARK_SONIC_LEAP", name: "暗黑音速衝擊", triggerRange: 4.5, telegraphType: "LINE", telegraphLength: 5, telegraphWidth: 1.2, windupTime: 0.6, dmgMultiplier: 1.7, cooldown: 4.2, effect: "CHARGE", postRecoveryStun: 0.7 }], lootTable: [{ itemId: "ORE_MITHRIL", chance: 1, min: 2, max: 2 }, { itemId: "WPN_DARK_REPULSER_PROTO", chance: 0.06, min: 1, max: 1 }] },
  MERMAN: { id: "MERMAN", name: "水棲魚人", floor: 4, zone: "FIELD", color: "#2e9ec9", svda: { str: 38, vit: 30, dex: 26, agi: 30 }, stats: { maxHp: 560, moveSpeed: 3.2, exp: 380, colMin: 320, colMax: 450 }, aiRanges: { aggroRadius: 5.5, roamRadius: 4, leashRadius: 12 }, skills: [{ id: "SURF_THRUST", name: "衝浪突刺", triggerRange: 5, telegraphType: "LINE", telegraphLength: 6, telegraphWidth: 1, windupTime: 0.65, dmgMultiplier: 1.4, cooldown: 3.2, effect: "CHARGE", postRecoveryStun: 0.5 }], lootTable: [{ itemId: "MAT_MERMAN_SCALE", chance: 0.7, min: 1, max: 2 }, { itemId: "ORE_MITHRIL", chance: 0.35, min: 1, max: 1 }] },
  SWAMP_FROG: { id: "SWAMP_FROG", name: "沼澤巨蛙", floor: 4, zone: "BOTH", isElite: true, color: "#5a8e3a", svda: { str: 34, vit: 42, dex: 18, agi: 14 }, stats: { maxHp: 680, moveSpeed: 2, exp: 420, colMin: 350, colMax: 480 }, aiRanges: { aggroRadius: 5, roamRadius: 3, leashRadius: 10 }, skills: [{ id: "TONGUE_PULL", name: "長舌拉近", triggerRange: 4.5, telegraphType: "LINE", telegraphLength: 5, telegraphWidth: 0.8, windupTime: 0.7, dmgMultiplier: 0.7, cooldown: 4, effect: "PULL" }], lootTable: [{ itemId: "MAT_FROG_SKIN", chance: 0.65, min: 1, max: 1 }, { itemId: "ORE_MITHRIL", chance: 0.3, min: 1, max: 1 }] },
  GARGOYLE: { id: "GARGOYLE", name: "遺跡石像鬼", floor: 5, zone: "BOTH", isElite: true, color: "#7a7a8e", svda: { str: 46, vit: 52, dex: 20, agi: 18 }, stats: { maxHp: 880, moveSpeed: 2.2, exp: 560, colMin: 480, colMax: 650 }, aiRanges: { aggroRadius: 5, roamRadius: 2.5, leashRadius: 10 }, skills: [{ id: "STONE_SLAM", name: "石翼重砸", triggerRange: 2.6, telegraphType: "CIRCLE", telegraphRadius: 2.8, windupTime: 0.95, dmgMultiplier: 1.5, cooldown: 3.6, effect: "STUN" }], lootTable: [{ itemId: "ORE_MITHRIL", chance: 0.8, min: 1, max: 2 }, { itemId: "PROTECT_STONE", chance: 0.15, min: 1, max: 1 }] },
  CURSED_GHOST: { id: "CURSED_GHOST", name: "詛咒幽靈", floor: 5, zone: "BOTH", color: "#b8c8e8", svda: { str: 42, vit: 34, dex: 30, agi: 26 }, stats: { maxHp: 720, moveSpeed: 2.8, exp: 600, colMin: 520, colMax: 700 }, aiRanges: { aggroRadius: 5.5, roamRadius: 4, leashRadius: 12 }, passive: { ghostReduction: 0.75 }, skills: [{ id: "CURSE_WAIL", name: "詛咒哀嚎", triggerRange: 3.2, telegraphType: "CIRCLE", telegraphRadius: 3.2, windupTime: 0.85, dmgMultiplier: 1.1, cooldown: 4.5, effect: "POISON" }], lootTable: [{ itemId: "MAT_ECTOPLASM", chance: 0.7, min: 1, max: 2 }, { itemId: "ORE_MITHRIL", chance: 0.4, min: 1, max: 1 }] },
  CLOCKWORK_DOLL: { id: "CLOCKWORK_DOLL", name: "機關自爆人偶", floor: 6, zone: "FIELD", color: "#c9a227", svda: { str: 54, vit: 40, dex: 30, agi: 34 }, stats: { maxHp: 950, moveSpeed: 3.1, exp: 720, colMin: 620, colMax: 820 }, aiRanges: { aggroRadius: 5.5, roamRadius: 3, leashRadius: 11 }, skills: [{ id: "DOLL_SELF_DESTRUCT", name: "機關自爆", triggerRange: 1.7, telegraphType: "CIRCLE", telegraphRadius: 2.2, windupTime: 0.9, dmgMultiplier: 2.2, cooldown: 99, effect: "SELF_DESTRUCT" }], lootTable: [{ itemId: "MAT_GEAR", chance: 0.75, min: 1, max: 2 }, { itemId: "ORE_MITHRIL", chance: 0.4, min: 1, max: 1 }] },
  RED_AMBUSHER: { id: "RED_AMBUSHER", name: "紅名伏擊者", floor: 6, zone: "BOTH", isElite: true, color: "#a51f2d", svda: { str: 58, vit: 48, dex: 44, agi: 46 }, stats: { maxHp: 1150, moveSpeed: 3.6, exp: 820, colMin: 720, colMax: 950 }, aiRanges: { aggroRadius: 6, roamRadius: 3.5, leashRadius: 12 }, skills: [{ id: "AMBUSH_BACKSTAB", name: "紅名背刺", triggerRange: 4.5, telegraphType: "CONE", telegraphRadius: 1.7, telegraphAngle: 80, windupTime: 0.6, dmgMultiplier: 1.6, cooldown: 3.6, effect: "TELEPORT_BEHIND" }], lootTable: [{ itemId: "MAT_GEAR", chance: 0.6, min: 1, max: 2 }, { itemId: "PROTECT_STONE", chance: 0.18, min: 1, max: 1 }] },
  GLADIATOR: { id: "GLADIATOR", name: "鬥技場角鬥士", floor: 7, zone: "BOTH", isElite: true, color: "#b8860b", svda: { str: 66, vit: 62, dex: 36, agi: 30 }, stats: { maxHp: 1500, moveSpeed: 2.9, exp: 980, colMin: 880, colMax: 1150 }, aiRanges: { aggroRadius: 5.5, roamRadius: 2.5, leashRadius: 11 }, skills: [{ id: "GLADIATOR_COMBO", name: "角鬥連斬", triggerRange: 2, telegraphType: "CONE", telegraphRadius: 2.4, telegraphAngle: 120, windupTime: 0.75, dmgMultiplier: 1.6, cooldown: 3.2, effect: "KNOCKBACK" }], lootTable: [{ itemId: "ORE_MITHRIL", chance: 0.8, min: 1, max: 2 }, { itemId: "MAT_SCORPION_TAIL", chance: 0.3, min: 1, max: 1 }] },
  DESERT_SCORPION: { id: "DESERT_SCORPION", name: "沙漠毒蠍", floor: 7, zone: "FIELD", color: "#d4a017", svda: { str: 60, vit: 50, dex: 42, agi: 38 }, stats: { maxHp: 1250, moveSpeed: 3.2, exp: 900, colMin: 800, colMax: 1050 }, aiRanges: { aggroRadius: 5.5, roamRadius: 4, leashRadius: 12 }, skills: [{ id: "SCORPION_STING", name: "劇毒尾刺", triggerRange: 2.6, telegraphType: "LINE", telegraphLength: 3.2, telegraphWidth: 0.8, windupTime: 0.7, dmgMultiplier: 1.2, cooldown: 3.4, effect: "POISON" }], lootTable: [{ itemId: "MAT_SCORPION_TAIL", chance: 0.7, min: 1, max: 2 }, { itemId: "CRYSTAL_ANTIDOTE", chance: 0.25, min: 1, max: 1 }] },
  FROST_WOLF: { id: "FROST_WOLF", name: "冰霜狼群", floor: 8, zone: "FIELD", color: "#a8d8f0", svda: { str: 68, vit: 56, dex: 44, agi: 52 }, stats: { maxHp: 1450, moveSpeed: 3.9, exp: 1100, colMin: 1000, colMax: 1300 }, aiRanges: { aggroRadius: 6.5, roamRadius: 4.5, leashRadius: 13 }, skills: [{ id: "FROST_BITE", name: "寒冰撕咬", triggerRange: 1.8, telegraphType: "CONE", telegraphRadius: 2, telegraphAngle: 90, windupTime: 0.6, dmgMultiplier: 1.3, cooldown: 2.8, effect: "FREEZE" }], lootTable: [{ itemId: "MAT_FROST_FANG", chance: 0.7, min: 1, max: 2 }, { itemId: "ORE_MITHRIL", chance: 0.4, min: 1, max: 1 }] },
  SNOW_TROLL: { id: "SNOW_TROLL", name: "雪原巨魔", floor: 8, zone: "BOTH", isElite: true, color: "#dfeef8", svda: { str: 78, vit: 84, dex: 24, agi: 20 }, stats: { maxHp: 2100, moveSpeed: 2.2, exp: 1250, colMin: 1150, colMax: 1500 }, aiRanges: { aggroRadius: 5, roamRadius: 2.5, leashRadius: 11 }, skills: [{ id: "TROLL_SMASH", name: "巨魔砸地", triggerRange: 2.8, telegraphType: "CIRCLE", telegraphRadius: 3, windupTime: 1, dmgMultiplier: 1.7, cooldown: 4, effect: "STUN" }], lootTable: [{ itemId: "MAT_FROST_FANG", chance: 0.65, min: 1, max: 2 }, { itemId: "PROTECT_STONE", chance: 0.2, min: 1, max: 1 }] },
  CORRUPTED_TREANT: { id: "CORRUPTED_TREANT", name: "腐化樹精", floor: 9, zone: "FIELD", color: "#3a5e2a", svda: { str: 82, vit: 90, dex: 30, agi: 22 }, stats: { maxHp: 2300, moveSpeed: 2.1, exp: 1450, colMin: 1350, colMax: 1750 }, aiRanges: { aggroRadius: 5.5, roamRadius: 2.5, leashRadius: 11 }, skills: [{ id: "TREANT_ROOTS", name: "腐化根鬚纏繞", triggerRange: 3.6, telegraphType: "CIRCLE", telegraphRadius: 3.4, windupTime: 0.95, dmgMultiplier: 1.3, cooldown: 4.2, effect: "PULL" }], lootTable: [{ itemId: "MAT_ELF_ESSENCE", chance: 0.7, min: 1, max: 2 }, { itemId: "ORE_MITHRIL", chance: 0.5, min: 1, max: 2 }] },
  ELF_HEAVY_GUARD: { id: "ELF_HEAVY_GUARD", name: "精靈重裝衛兵", floor: 9, zone: "BOTH", isElite: true, color: "#2e7d5b", svda: { str: 88, vit: 96, dex: 48, agi: 36 }, stats: { maxHp: 2600, moveSpeed: 2.7, exp: 1600, colMin: 1500, colMax: 1950 }, aiRanges: { aggroRadius: 5.5, roamRadius: 2, leashRadius: 11 }, passive: { frontBlockReduction: 0.6 }, skills: [{ id: "ELF_SHIELD_CHARGE", name: "精靈盾牆衝鋒", triggerRange: 5, telegraphType: "LINE", telegraphLength: 6, telegraphWidth: 1.3, windupTime: 0.75, dmgMultiplier: 1.6, cooldown: 3.8, effect: "CHARGE", postRecoveryStun: 0.6 }], lootTable: [{ itemId: "MAT_ELF_ESSENCE", chance: 0.65, min: 1, max: 2 }, { itemId: "PROTECT_STONE", chance: 0.22, min: 1, max: 1 }] },
  YOKAI_SAMURAI: { id: "YOKAI_SAMURAI", name: "妖刀武士", floor: 10, zone: "BOTH", isElite: true, color: "#8e2e5a", svda: { str: 98, vit: 88, dex: 70, agi: 66 }, stats: { maxHp: 3000, moveSpeed: 3.7, exp: 1900, colMin: 1800, colMax: 2400 }, aiRanges: { aggroRadius: 6, roamRadius: 3, leashRadius: 12 }, skills: [{ id: "YOKAI_IAI", name: "妖刀居合", triggerRange: 5.5, telegraphType: "LINE", telegraphLength: 6.5, telegraphWidth: 1.1, windupTime: 0.65, dmgMultiplier: 1.8, cooldown: 3.4, effect: "CHARGE", postRecoveryStun: 0.6 }], lootTable: [{ itemId: "MAT_SAKURA_PETAL", chance: 0.7, min: 1, max: 2 }, { itemId: "ORE_MITHRIL", chance: 0.6, min: 1, max: 2 }] },
  LANTERN_WISP: { id: "LANTERN_WISP", name: "燈籠鬼火", floor: 10, zone: "FIELD", color: "#ff9a3d", svda: { str: 90, vit: 64, dex: 58, agi: 48 }, stats: { maxHp: 2400, moveSpeed: 3.3, exp: 1750, colMin: 1650, colMax: 2150 }, aiRanges: { aggroRadius: 6, roamRadius: 4, leashRadius: 12, preferredCombatDist: 4 }, skills: [{ id: "WISP_FLAME", name: "鬼火灼燒", triggerRange: 5, telegraphType: "CIRCLE", telegraphRadius: 2.8, windupTime: 0.85, dmgMultiplier: 1.3, cooldown: 3.6, effect: "BURN" }], lootTable: [{ itemId: "MAT_SAKURA_PETAL", chance: 0.65, min: 1, max: 2 }, { itemId: "MAT_ELF_ESSENCE", chance: 0.3, min: 1, max: 1 }] }
};
var BOSS_CONFIG = {
  1: {
    id: "BOSS_F1_ILLFANG",
    name: "狗頭人領主．伊爾方",
    title: "第 1 層守護者",
    floor: 1,
    hpBars: 3,
    color: "#8e5a3a",
    svda: { str: 18, vit: 25, dex: 12, agi: 10 },
    stats: { maxHp: 3300, moveSpeed: 2, exp: 300, colReward: 500 },
    normal: { skills: [{ id: "F1_AXE_CLEAVE", name: "巨斧橫掃", triggerRange: 2.5, telegraphType: "CONE", telegraphRadius: 3, telegraphAngle: 140, windupTime: 1, dmgMultiplier: 1.3, cooldown: 3, effect: "KNOCKBACK" }, { id: "F1_SUMMON", name: "領主咆哮", triggerRange: 10, telegraphType: "CIRCLE", telegraphRadius: 2, windupTime: 1.2, dmgMultiplier: 0, cooldown: 15, effect: "SUMMON" }] },
    enrage: { bannerText: "【警告】伊爾方丟棄了斧盾，拔出背後的野太刀！", speedMultiplier: 1.25, skills: [{ id: "F1_IAI_DASH", name: "野太刀．居合突進", triggerRange: 6, telegraphType: "LINE", telegraphLength: 6.5, telegraphWidth: 1.2, windupTime: 0.75, dmgMultiplier: 1.6, cooldown: 2.8, effect: "CHARGE", postRecoveryStun: 0.6 }] },
    lastAttackBonus: { itemId: "ARMOR_COAT_OF_MIDNIGHT", bonusCol: 1000 }
  },
  2: {
    id: "BOSS_F2_ASTERIUS",
    name: "星辰牛頭人．阿斯特里",
    title: "第 2 層守護者",
    floor: 2,
    hpBars: 3,
    color: "#5a4a8e",
    svda: { str: 32, vit: 45, dex: 16, agi: 14 },
    stats: { maxHp: 6600, moveSpeed: 1.8, exp: 800, colReward: 1200 },
    normal: { skills: [{ id: "F2_INNER_SLAM", name: "巨錘內環重擊", triggerRange: 3, telegraphType: "CIRCLE", telegraphRadius: 2.8, windupTime: 0.95, dmgMultiplier: 1.4, cooldown: 3.2, effect: "STUN" }, { id: "F2_OUTER", name: "大地外環震波", triggerRange: 6, telegraphType: "RING", innerSafeRadius: 2.5, outerDangerRadius: 5.5, windupTime: 1.1, dmgMultiplier: 1.5, cooldown: 4.5, effect: "KNOCKBACK" }] },
    enrage: { bannerText: "【警告】阿斯特里全身赤紅，進入狂暴連環衝鋒狀態！", speedMultiplier: 1.35, skills: [{ id: "F2_RAMPAGE", name: "狂暴衝鋒", triggerRange: 7, telegraphType: "LINE", telegraphLength: 7, telegraphWidth: 1.5, windupTime: 0.7, dmgMultiplier: 1.5, cooldown: 5, effect: "CHARGE", postRecoveryStun: 1.2 }] },
    lastAttackBonus: { itemId: "ACC_BERSERKER_CHARM", bonusCol: 2000 }
  },
  3: {
    id: "BOSS_F3_GRIM",
    name: "死神收割者．格里姆",
    title: "第 3 層最終領主",
    floor: 3,
    hpBars: 3,
    color: "#1c1c28",
    svda: { str: 48, vit: 60, dex: 35, agi: 30 },
    stats: { maxHp: 6750, moveSpeed: 2.6, exp: 2000, colReward: 3000 },
    normal: { skills: [{ id: "F3_REAP", name: "死神弧形大收割", triggerRange: 3.5, telegraphType: "CONE", telegraphRadius: 4, telegraphAngle: 180, windupTime: 0.85, dmgMultiplier: 1.5, cooldown: 3 }, { id: "F3_MIASMA", name: "死亡毒霧領域", triggerRange: 6, telegraphType: "CIRCLE", telegraphRadius: 3.2, windupTime: 1, dmgMultiplier: 0.6, cooldown: 6, effect: "POISON" }] },
    enrage: { bannerText: "【最終警告】格里姆準備施放全屏審判！", speedMultiplier: 1.3, skills: [{ id: "F3_CROSS", name: "雙重十字死神斬", triggerRange: 5.5, telegraphType: "LINE", telegraphLength: 7, telegraphWidth: 1.4, windupTime: 0.8, dmgMultiplier: 1.7, cooldown: 3.5 }, { id: "F3_JUDGMENT", name: "全屏．死神審判", triggerRange: 15, telegraphType: "FULL", safeZoneRadius: 2, windupTime: 2.2, dmgMultiplier: 2.2, cooldown: 16 }] },
    lastAttackBonus: { itemId: "ACC_PROOF_OF_BEATER", bonusCol: 5000 }
  },
  4: {
    id: "BOSS_F4_WISGE",
    name: "海馬領主．維斯格",
    title: "第 4 層守護者",
    floor: 4,
    hpBars: 3,
    color: "#1d6e9e",
    svda: { str: 58, vit: 70, dex: 30, agi: 24 },
    stats: { maxHp: 9800, moveSpeed: 2.2, exp: 3200, colReward: 4500 },
    normal: { skills: [{ id: "F4_WATER_PILLAR", name: "地面水柱噴發", triggerRange: 5, telegraphType: "CIRCLE", telegraphRadius: 3, windupTime: 1, dmgMultiplier: 1.4, cooldown: 3.6, effect: "PILLAR" }, { id: "F4_WAVE_PUSH", name: "大範圍海浪推擠", triggerRange: 7, telegraphType: "RING", innerSafeRadius: 2.2, outerDangerRadius: 6, windupTime: 1.1, dmgMultiplier: 1.1, cooldown: 5, effect: "WAVE" }] },
    enrage: { bannerText: "【警告】維斯格掀起怒濤，海浪推擠範圍擴大！", speedMultiplier: 1.3, skills: [{ id: "F4_TIDAL_CHARGE", name: "怒濤衝鋒", triggerRange: 7, telegraphType: "LINE", telegraphLength: 7.5, telegraphWidth: 1.6, windupTime: 0.7, dmgMultiplier: 1.6, cooldown: 3, effect: "CHARGE", postRecoveryStun: 0.8 }, { id: "F4_WAVE_PUSH2", name: "怒濤海浪推擠", triggerRange: 8, telegraphType: "RING", innerSafeRadius: 2, outerDangerRadius: 7, windupTime: 1, dmgMultiplier: 1.3, cooldown: 4.5, effect: "WAVE" }] },
    lastAttackBonus: { itemId: "ACC_SEA_PEARL", bonusCol: 6000 }
  },
  5: {
    id: "BOSS_F5_FOSKURUS",
    name: "虛空巨像．福斯庫魯斯",
    title: "第 5 層守護者",
    floor: 5,
    hpBars: 4,
    color: "#4a3a6e",
    svda: { str: 70, vit: 88, dex: 28, agi: 20 },
    stats: { maxHp: 13500, moveSpeed: 1.9, exp: 5000, colReward: 7000 },
    normal: { skills: [{ id: "F5_ROCKFALL", name: "全場落石召喚", triggerRange: 8, telegraphType: "CIRCLE", telegraphRadius: 4.5, windupTime: 1.3, dmgMultiplier: 1.3, cooldown: 5, effect: "ROCKFALL" }, { id: "F5_QUAKE", name: "雙拳砸地大地震波", triggerRange: 6, telegraphType: "RING", innerSafeRadius: 2.5, outerDangerRadius: 6.5, windupTime: 1.15, dmgMultiplier: 1.5, cooldown: 4.8, effect: "QUAKE" }] },
    enrage: { bannerText: "【警告】福斯庫魯斯核心暴走，落石與地震波加速！", speedMultiplier: 1.25, skills: [{ id: "F5_ROCKFALL2", name: "虛空落石雨", triggerRange: 9, telegraphType: "CIRCLE", telegraphRadius: 5, windupTime: 1.1, dmgMultiplier: 1.5, cooldown: 4, effect: "ROCKFALL" }, { id: "F5_QUAKE2", name: "崩山地震波", triggerRange: 7, telegraphType: "RING", innerSafeRadius: 2.2, outerDangerRadius: 7, windupTime: 1, dmgMultiplier: 1.7, cooldown: 4.2, effect: "QUAKE" }] },
    lastAttackBonus: { itemId: "ACC_VOID_EMBLEM", bonusCol: 9000 }
  },
  6: {
    id: "BOSS_F6_BRAG",
    name: "雙頭魔像．布拉格",
    title: "第 6 層守護者",
    floor: 6,
    hpBars: 4,
    color: "#7a6a8e",
    alternateElements: true,
    svda: { str: 84, vit: 110, dex: 34, agi: 24 },
    stats: { maxHp: 19000, moveSpeed: 2, exp: 6500, colReward: 9000 },
    normal: { skills: [{ id: "F6_ICE_BREATH", name: "冰頭．寒冰吐息", element: "ICE", triggerRange: 4.5, telegraphType: "CONE", telegraphRadius: 4.2, telegraphAngle: 100, windupTime: 1, dmgMultiplier: 1.4, cooldown: 3.4, effect: "FREEZE" }, { id: "F6_FIRE_BREATH", name: "火頭．烈焰吐息", element: "FIRE", triggerRange: 4.5, telegraphType: "CONE", telegraphRadius: 4.2, telegraphAngle: 100, windupTime: 1, dmgMultiplier: 1.5, cooldown: 3.4, effect: "BURN" }] },
    enrage: { bannerText: "【警告】布拉格雙頭同時暴走，冰火吐息加速交替！", speedMultiplier: 1.3, skills: [{ id: "F6_ICE_BREATH2", name: "冰頭．極寒吐息", element: "ICE", triggerRange: 5, telegraphType: "CONE", telegraphRadius: 4.8, telegraphAngle: 120, windupTime: 0.85, dmgMultiplier: 1.6, cooldown: 2.8, effect: "FREEZE" }, { id: "F6_FIRE_BREATH2", name: "火頭．爆炎吐息", element: "FIRE", triggerRange: 5, telegraphType: "CONE", telegraphRadius: 4.8, telegraphAngle: 120, windupTime: 0.85, dmgMultiplier: 1.7, cooldown: 2.8, effect: "BURN" }] },
    lastAttackBonus: { itemId: "ACC_GEAR_CORE", bonusCol: 12000 }
  },
  7: {
    id: "BOSS_F7_NAJA",
    name: "獅子王．納賈",
    title: "第 7 層守護者",
    floor: 7,
    hpBars: 4,
    color: "#c9932e",
    svda: { str: 96, vit: 120, dex: 52, agi: 48 },
    stats: { maxHp: 25000, moveSpeed: 2.7, exp: 8500, colReward: 12000 },
    normal: { skills: [{ id: "F7_CLAW", name: "狂暴爪擊", triggerRange: 2.8, telegraphType: "CONE", telegraphRadius: 3.4, telegraphAngle: 130, windupTime: 0.8, dmgMultiplier: 1.6, cooldown: 3, effect: "KNOCKBACK" }, { id: "F7_ROAR", name: "獅子王咆哮", triggerRange: 5.5, telegraphType: "CIRCLE", telegraphRadius: 5, windupTime: 1.1, dmgMultiplier: 0.7, cooldown: 6, effect: "ROAR" }] },
    enrage: { bannerText: "【警告】納賈鬃毛倒豎，狂暴爪擊連環來襲！", speedMultiplier: 1.4, skills: [{ id: "F7_CLAW2", name: "狂暴連環爪擊", triggerRange: 3, telegraphType: "CONE", telegraphRadius: 3.8, telegraphAngle: 150, windupTime: 0.65, dmgMultiplier: 1.8, cooldown: 2.4, effect: "KNOCKBACK" }, { id: "F7_POUNCE", name: "獅子王飛撲", triggerRange: 7, telegraphType: "LINE", telegraphLength: 7.5, telegraphWidth: 1.6, windupTime: 0.7, dmgMultiplier: 1.7, cooldown: 3.4, effect: "CHARGE", postRecoveryStun: 0.8 }, { id: "F7_ROAR2", name: "震天咆哮", triggerRange: 6, telegraphType: "CIRCLE", telegraphRadius: 5.5, windupTime: 1, dmgMultiplier: 0.9, cooldown: 5, effect: "ROAR" }] },
    lastAttackBonus: { itemId: "ACC_LION_FANG", bonusCol: 16000 }
  },
  8: {
    id: "BOSS_F8_FREYA",
    name: "寒冰女王．芙蕾雅",
    title: "第 8 層守護者",
    floor: 8,
    hpBars: 4,
    color: "#7fd4f2",
    svda: { str: 104, vit: 128, dex: 66, agi: 44 },
    stats: { maxHp: 32000, moveSpeed: 2.4, exp: 11000, colReward: 16000 },
    normal: { skills: [{ id: "F8_FREEZE_FIELD", name: "結冰領域", triggerRange: 5.5, telegraphType: "CIRCLE", telegraphRadius: 4.6, windupTime: 1.05, dmgMultiplier: 1.2, cooldown: 4.4, effect: "FREEZE" }, { id: "F8_HOMING_ICE", name: "追蹤冰錐", triggerRange: 8, telegraphType: "CIRCLE", telegraphRadius: 2.4, windupTime: 0.9, dmgMultiplier: 1.6, cooldown: 3.8, effect: "HOMING_ICE" }] },
    enrage: { bannerText: "【警告】芙蕾雅喚起暴風雪，冰錐追蹤加速！", speedMultiplier: 1.3, skills: [{ id: "F8_FREEZE_FIELD2", name: "絕對零度領域", triggerRange: 6, telegraphType: "CIRCLE", telegraphRadius: 5.2, windupTime: 0.9, dmgMultiplier: 1.5, cooldown: 3.8, effect: "FREEZE" }, { id: "F8_HOMING_ICE2", name: "追蹤冰錐雨", triggerRange: 9, telegraphType: "CIRCLE", telegraphRadius: 2.8, windupTime: 0.75, dmgMultiplier: 1.9, cooldown: 3.2, effect: "HOMING_ICE" }] },
    lastAttackBonus: { itemId: "ACC_FROST_CROWN", bonusCol: 21000 }
  },
  9: {
    id: "BOSS_F9_AEL",
    name: "雙子精靈騎士．艾爾",
    title: "第 9 層守護者（雙子）",
    floor: 9,
    hpBars: 4,
    color: "#2e7d5b",
    twinGroup: "ELF_TWINS",
    svda: { str: 112, vit: 132, dex: 78, agi: 62 },
    stats: { maxHp: 21000, moveSpeed: 3, exp: 7000, colReward: 11000 },
    normal: { skills: [{ id: "F9_AEL_SLASH", name: "精靈劍舞．翠嵐斬", triggerRange: 3, telegraphType: "CONE", telegraphRadius: 3.6, telegraphAngle: 140, windupTime: 0.8, dmgMultiplier: 1.6, cooldown: 3 }, { id: "F9_AEL_DASH", name: "翠風突進", triggerRange: 6, telegraphType: "LINE", telegraphLength: 6.5, telegraphWidth: 1.2, windupTime: 0.7, dmgMultiplier: 1.6, cooldown: 3.6, effect: "CHARGE", postRecoveryStun: 0.6 }] },
    enrage: { bannerText: "【警告】艾爾為諾亞而怒，劍舞加速！", speedMultiplier: 1.4, skills: [{ id: "F9_AEL_SLASH2", name: "精靈劍舞．嵐華連斬", triggerRange: 3.2, telegraphType: "CONE", telegraphRadius: 4, telegraphAngle: 160, windupTime: 0.65, dmgMultiplier: 1.9, cooldown: 2.5 }, { id: "F9_AEL_DASH2", name: "翠風連突", triggerRange: 7, telegraphType: "LINE", telegraphLength: 7, telegraphWidth: 1.3, windupTime: 0.6, dmgMultiplier: 1.8, cooldown: 3, effect: "CHARGE", postRecoveryStun: 0.5 }] },
    twin: {
      id: "BOSS_F9_NOAH",
      name: "雙子精靈騎士．諾亞",
      title: "第 9 層守護者（雙子）",
      floor: 9,
      hpBars: 4,
      color: "#5b8e2e",
      twinGroup: "ELF_TWINS",
      svda: { str: 108, vit: 128, dex: 84, agi: 68 },
      stats: { maxHp: 21000, moveSpeed: 3.1, exp: 7000, colReward: 11000 },
      normal: { skills: [{ id: "F9_NOAH_SLASH", name: "精靈劍舞．月影斬", triggerRange: 3, telegraphType: "CONE", telegraphRadius: 3.6, telegraphAngle: 140, windupTime: 0.8, dmgMultiplier: 1.6, cooldown: 3.1 }, { id: "F9_NOAH_DASH", name: "月影突進", triggerRange: 6, telegraphType: "LINE", telegraphLength: 6.5, telegraphWidth: 1.2, windupTime: 0.7, dmgMultiplier: 1.6, cooldown: 3.7, effect: "CHARGE", postRecoveryStun: 0.6 }] },
      enrage: { bannerText: "【警告】諾亞為艾爾而怒，劍舞加速！", speedMultiplier: 1.4, skills: [{ id: "F9_NOAH_SLASH2", name: "精靈劍舞．月華連斬", triggerRange: 3.2, telegraphType: "CONE", telegraphRadius: 4, telegraphAngle: 160, windupTime: 0.65, dmgMultiplier: 1.9, cooldown: 2.5 }, { id: "F9_NOAH_DASH2", name: "月影連突", triggerRange: 7, telegraphType: "LINE", telegraphLength: 7, telegraphWidth: 1.3, windupTime: 0.6, dmgMultiplier: 1.8, cooldown: 3, effect: "CHARGE", postRecoveryStun: 0.5 }] }
    },
    lastAttackBonus: { itemId: "ACC_ELF_TWIN_BADGE", bonusCol: 28000 }
  },
  10: {
    id: "BOSS_F10_RAIKO",
    name: "妖刀將軍．雷光",
    title: "第 10 層守護者",
    floor: 10,
    hpBars: 5,
    color: "#8e2e5a",
    svda: { str: 124, vit: 150, dex: 92, agi: 80 },
    stats: { maxHp: 48000, moveSpeed: 3.2, exp: 20000, colReward: 30000 },
    normal: { skills: [{ id: "F10_SAKURA_STORM", name: "櫻花劍氣風暴", triggerRange: 6, telegraphType: "RING", innerSafeRadius: 2.4, outerDangerRadius: 6.4, windupTime: 1.1, dmgMultiplier: 1.7, cooldown: 4.6, effect: "KNOCKBACK" }, { id: "F10_IAI", name: "雷光拔刀", triggerRange: 6.5, telegraphType: "LINE", telegraphLength: 7.5, telegraphWidth: 1.2, windupTime: 0.7, dmgMultiplier: 1.9, cooldown: 3.4, effect: "CHARGE", postRecoveryStun: 0.7 }] },
    enrage: { bannerText: "【最終警告】雷光紅血暴走，極速拔刀與櫻花劍氣風暴全開！", speedMultiplier: 1.5, skills: [{ id: "F10_IAI_FAST", name: "紅血．極速拔刀", triggerRange: 7.5, telegraphType: "LINE", telegraphLength: 8.5, telegraphWidth: 1.3, windupTime: 0.5, dmgMultiplier: 2.1, cooldown: 2.4, effect: "CHARGE", postRecoveryStun: 0.5 }, { id: "F10_SAKURA_STORM2", name: "櫻花劍氣大風暴", triggerRange: 7, telegraphType: "RING", innerSafeRadius: 2, outerDangerRadius: 7.2, windupTime: 0.95, dmgMultiplier: 2, cooldown: 4, effect: "KNOCKBACK" }] },
    lastAttackBonus: { itemId: "ACC_SAKURA_CREST", bonusCol: 50000 }
  }
};
var ITEM_CONFIG = {
  WPN_TRAINING_SWORD: { id: "WPN_TRAINING_SWORD", name: "訓練用鐵劍", slot: "WEAPON", atk: 10, price: 0, undroppable: true },
  WPN_STEEL_SWORD: { id: "WPN_STEEL_SWORD", name: "精鋼長劍", slot: "WEAPON", atk: 22, price: 450 },
  WPN_KNIGHT_RAPIER: { id: "WPN_KNIGHT_RAPIER", name: "騎士細劍", slot: "WEAPON", atk: 32, price: 900 },
  WPN_HEAVY_BATTLEAXE: { id: "WPN_HEAVY_BATTLEAXE", name: "重型戰斧", slot: "WEAPON", atk: 36, price: 950 },
  WPN_DARK_REPULSER_PROTO: { id: "WPN_DARK_REPULSER_PROTO", name: "逐暗者原型劍", slot: "WEAPON", atk: 56, price: 3500 },
  ARMOR_CLOTH_TUNIC: { id: "ARMOR_CLOTH_TUNIC", name: "新手布衣", slot: "ARMOR", hpBonus: 30, def: 2, price: 150 },
  ARMOR_BOAR_LEATHER: { id: "ARMOR_BOAR_LEATHER", name: "野豬皮甲", slot: "ARMOR", hpBonus: 70, def: 5, price: 500 },
  ARMOR_COAT_OF_MIDNIGHT: { id: "ARMOR_COAT_OF_MIDNIGHT", name: "午夜大衣", slot: "ARMOR", hpBonus: 140, def: 10, price: 2000 },
  ACC_POWER_RING_1: { id: "ACC_POWER_RING_1", name: "初級力量戒指", slot: "ACCESSORY", str: 4, price: 400 },
  ACC_WIND_BOOTS: { id: "ACC_WIND_BOOTS", name: "疾風靴", slot: "ACCESSORY", price: 750 },
  ACC_BERSERKER_CHARM: { id: "ACC_BERSERKER_CHARM", name: "狂戰士護符", slot: "ACCESSORY", str: 10, price: 1800 },
  ACC_SHADOW_EMBLEM: { id: "ACC_SHADOW_EMBLEM", name: "暗影雙刃徽章", slot: "ACCESSORY", price: 900 },
  ACC_PROOF_OF_BEATER: { id: "ACC_PROOF_OF_BEATER", name: "封弊者之證", slot: "ACCESSORY", str: 15, price: 9999 },
  POTION_HP_SMALL: { id: "POTION_HP_SMALL", name: "初級回復藥水", price: 100, heal: 200 },
  POTION_HP_MID: { id: "POTION_HP_MID", name: "中級回復藥水", price: 3000, heal: 1200 },
  POTION_HP_LARGE: { id: "POTION_HP_LARGE", name: "高級回復藥水", price: 5000, heal: 2500 },
  POTION_HP_ELIXIR: { id: "POTION_HP_ELIXIR", name: "頂級回復藥水", price: 10000, heal: 4000 },
  MAT_LEGEND_CORE: { id: "MAT_LEGEND_CORE", name: "傳說核心", price: 2000 },
  CRYSTAL_TELEPORT: { id: "CRYSTAL_TELEPORT", name: "轉移水晶", price: 150 },
  SLIME_GEL: { id: "SLIME_GEL", name: "史萊姆凝膠", price: 15 },
  BOAR_TUSK: { id: "BOAR_TUSK", name: "野豬獠牙", price: 30 },
  VENOM_SAC: { id: "VENOM_SAC", name: "劇毒囊", price: 45 },
  ORE_IRON: { id: "ORE_IRON", name: "鐵礦石", price: 40 },
  ORE_STEEL: { id: "ORE_STEEL", name: "精鋼礦", price: 120 },
  ORE_MITHRIL: { id: "ORE_MITHRIL", name: "秘銀結晶", price: 350 },
  PROTECT_STONE: { id: "PROTECT_STONE", name: "鍛造保護石", price: 600 },
  CRYSTAL_ANTIDOTE: { id: "CRYSTAL_ANTIDOTE", name: "解毒水晶", price: 80 },
  POTION_ATK_BUFF: { id: "POTION_ATK_BUFF", name: "狂暴力量藥劑", price: 200 },
  REVIVE_CRYSTAL: { id: "REVIVE_CRYSTAL", name: "奇跡復活水晶", price: 5000 },
  REVIVE_CRYSTAL_NORMAL: { id: "REVIVE_CRYSTAL_NORMAL", name: "一般復活水晶", price: 1e4 },
  REVIVE_CRYSTAL_ADVANCED: { id: "REVIVE_CRYSTAL_ADVANCED", name: "高級復活水晶", price: 200000 },
  RAGOUT_RABBIT_MEAT: { id: "RAGOUT_RABBIT_MEAT", name: "S級雜燴兔肉", price: 2000, sellPrice: 2000 },
  MAT_MERMAN_SCALE: { id: "MAT_MERMAN_SCALE", name: "魚人鱗片", price: 180 },
  MAT_FROG_SKIN: { id: "MAT_FROG_SKIN", name: "巨蛙皮", price: 200 },
  MAT_ECTOPLASM: { id: "MAT_ECTOPLASM", name: "幽靈精華", price: 260 },
  ACC_SEA_PEARL: { id: "ACC_SEA_PEARL", name: "海馬明珠", slot: "ACCESSORY", str: 18, price: 4500 },
  ACC_VOID_EMBLEM: { id: "ACC_VOID_EMBLEM", name: "虛空徽記", slot: "ACCESSORY", str: 24, price: 7000 },
  WPN_HOLY_RAPIER: { id: "WPN_HOLY_RAPIER", name: "聖潔細劍", slot: "WEAPON", atk: 88, price: 20000 },
  WPN_YOKAI_KATANA: { id: "WPN_YOKAI_KATANA", name: "妖刀．櫻吹雪", slot: "WEAPON", atk: 96, price: 26000 },
  ARMOR_SAKURA_HAORI: { id: "ARMOR_SAKURA_HAORI", name: "櫻花羽織", slot: "ARMOR", hpBonus: 320, def: 22, price: 15000 },
  MAT_GEAR: { id: "MAT_GEAR", name: "機關齒輪", price: 320 },
  MAT_SCORPION_TAIL: { id: "MAT_SCORPION_TAIL", name: "毒蠍尾針", price: 420 },
  MAT_FROST_FANG: { id: "MAT_FROST_FANG", name: "冰霜狼牙", price: 520 },
  MAT_ELF_ESSENCE: { id: "MAT_ELF_ESSENCE", name: "精靈精華", price: 680 },
  MAT_SAKURA_PETAL: { id: "MAT_SAKURA_PETAL", name: "櫻花花瓣", price: 850 },
  ACC_GEAR_CORE: { id: "ACC_GEAR_CORE", name: "機關核心", slot: "ACCESSORY", str: 30, price: 9000 },
  ACC_LION_FANG: { id: "ACC_LION_FANG", name: "獅子王獠牙", slot: "ACCESSORY", str: 38, price: 12000 },
  ACC_FROST_CROWN: { id: "ACC_FROST_CROWN", name: "寒冰王冠", slot: "ACCESSORY", str: 46, price: 16000 },
  ACC_ELF_TWIN_BADGE: { id: "ACC_ELF_TWIN_BADGE", name: "雙子精靈徽章", slot: "ACCESSORY", str: 56, price: 22000 },
  ACC_SAKURA_CREST: { id: "ACC_SAKURA_CREST", name: "櫻花家紋", slot: "ACCESSORY", str: 70, price: 40000 },
  WPN_ELUCIDATOR: { id: "WPN_ELUCIDATOR", name: "逐暗者", slot: "WEAPON", atk: 72, price: 12000 },
  WPN_ELF_SECRET_SWORD: { id: "WPN_ELF_SECRET_SWORD", name: "精靈秘劍", slot: "WEAPON", atk: 78, price: 16000 },
  WPN_RAIKO_KATANA: { id: "WPN_RAIKO_KATANA", name: "妖刀．雷光", slot: "WEAPON", atk: 92, price: 24000 },
  WPN_TITAN_GREATAXE: { id: "WPN_TITAN_GREATAXE", name: "雙手巨斧", slot: "WEAPON", atk: 84, price: 18000 },
  ACC_PINA_AMULET: { id: "ACC_PINA_AMULET", name: "守護護符", slot: "ACCESSORY", str: 12, price: 9000 }
};
var UPGRADE_CONFIG = { maxLevel: 10, holyMaxLevel: 15, holyWeaponId: "WPN_HOLY_RAPIER", atkPerLevelPct: 0.08, tiers: [{ minLv: 1, maxLv: 3, successRate: 1, colCost: 150, reqMat: "BOAR_TUSK", matCount: 2 }, { minLv: 4, maxLv: 7, successRate: 0.65, colCost: 500, reqMat: "ORE_STEEL", matCount: 2 }, { minLv: 8, maxLv: 10, successRate: 0.5, colCost: 800, reqMat: "ORE_MITHRIL", matCount: 2, noDowngrade: true }, { minLv: 11, maxLv: 15, successRate: 0.4, colCost: 1200, reqMat: "ORE_MITHRIL", matCount: 3, noDowngrade: true }, { minLv: 16, maxLv: 20, successRate: 0.35, colCost: 1500, reqMat: "ORE_MITHRIL", matCount: 4, noDowngrade: true }] };
var VFX_CONFIG = {
  SKILL_VFX: {
    SKILL_SONIC_LEAP: { chargeColor: "#00E5FF", trailColor: "#00B0FF", coreColor: "#FFFFFF", particleCount: 18, hitstopSec: 0.04, shakeIntensity: 6 },
    SKILL_HORIZONTAL_SQUARE: { chargeColor: "#40C4FF", trailColor: "#18FFFF", coreColor: "#FFFFFF", shape: "DIAMOND_4_SLASH", hitstopSec: 0.03, shakeIntensity: 5 },
    SKILL_LINEAR: { chargeColor: "#FF4081", trailColor: "#F50057", coreColor: "#FF80AB", shape: "PIERCE_BEAM", hitstopSec: 0.03, shakeIntensity: 5 },
    SKILL_STAR_SPLASH: { chargeColor: "#FF80AB", trailColor: "#FF1744", coreColor: "#FFFFFF", shape: "MULTI_STAR_THRUST", hitstopSec: 0.02, shakeIntensity: 4 },
    SKILL_WHIRLWIND: { chargeColor: "#FF9100", trailColor: "#FF6D00", coreColor: "#FFD180", shape: "SPIN_RING_360", hitstopSec: 0.03, shakeIntensity: 6 },
    SKILL_EARTH_CLEAVE: { chargeColor: "#FF3D00", trailColor: "#DD2C00", coreColor: "#FFAB00", shape: "GROUND_CRACK_WAVE", hitstopSec: 0.06, shakeIntensity: 12 },
    ULT_STARBURST_STREAM: { chargeColor: "#00E5FF", trailColor: "#2979FF", secondaryTrailColor: "#7C4DFF", coreColor: "#FFFFFF", hitstopSec: 0.05, shakeIntensity: 10 },
    ULT_MOTHERS_ROSARIO: { chargeColor: "#FF4081", trailColor: "#E040FB", coreColor: "#FFFFFF", shape: "ELEVEN_CROSS_STAR", hitstopSec: 0.05, shakeIntensity: 10 },
    ULT_TITAN_SLAM: { chargeColor: "#FFD600", trailColor: "#FF6D00", coreColor: "#FFFFFF", hitstopSec: 0.07, shakeIntensity: 14 }
  },
  SYSTEM_VFX: {
    SWITCH_FLASH: { color: "#00E676", text: "SWITCH!!", duration: 0.6 },
    DODGE_AFTERIMAGE: { color: "rgba(0, 229, 255, 0.4)", count: 3 },
    WEAPON_GLOW_TIERS: { TIER_0: null, TIER_4: "#40C4FF", TIER_7: "#FFAB00", TIER_10: "#FF1744" },
    DEATH_SHATTER: { playerPolygonColor: "#00E5FF", enemyPolygonColor: "#FF5252", fragmentCount: 24 }
  }
};
var VFX_SKILL_OF = { SWORD: ["SKILL_SONIC_LEAP", "SKILL_HORIZONTAL_SQUARE"], RAPIER: ["SKILL_LINEAR", "SKILL_STAR_SPLASH"], AXE: ["SKILL_WHIRLWIND", "SKILL_EARTH_CLEAVE"], KATANA: ["SKILL_SONIC_LEAP", "SKILL_STAR_SPLASH"] };
var VFX_ULT_OF = { NOVICE: "ULT_STARBURST_STREAM", BLACK_SWORDSMAN: "ULT_STARBURST_STREAM", FLASH_RAPIER: "ULT_MOTHERS_ROSARIO", HEAVY_AXE: "ULT_TITAN_SLAM", DARK_ELF_KNIGHT: "ULT_STARBURST_STREAM", AGIL_AXE: "ULT_TITAN_SLAM", KLEIN_KATANA: "ULT_STARBURST_STREAM", SILICA_TAMER: "ULT_MOTHERS_ROSARIO", PALADIN: "ULT_STARBURST_STREAM" };
var MIN_RECOVERY_TIME = 0.15;
var MAX_MOVE_SPEED = 6.3;
var SPEED_MULT = 1.5;
var WEAPON_TYPES = {
  SWORD: {
    name: "單手劍",
    atkCd: 0.38,
    normalCoef: 1,
    range: 1.9,
    angle: Math.PI / 3,
    critBonus: 0,
    knockback: 0.3,
    skill1: { name: "音速衝擊", windup: 0.25, dashTime: 0.2, speed: 14, mult: 3.2, cd: 2.5 },
    skill2: { name: "水平四方斬", hits: 4, mult: 0.9, range: 2.2, angle: Math.PI / 2, cd: 6 }
  },
  RAPIER: {
    name: "細劍",
    atkCd: 0.28,
    normalCoef: 0.7,
    range: 2.3,
    angle: Math.PI / 9,
    critBonus: 0.1,
    knockback: 0.1,
    skill1: { name: "線性突刺", windup: 0.15, dashTime: 0.16, speed: 17, mult: 2.6, cd: 2 },
    skill2: { name: "星屑飛濺", hits: 6, mult: 0.55, range: 2.3, angle: Math.PI / 6, cd: 7 }
  },
  KATANA: {
    name: "太刀",
    atkCd: 0.34,
    normalCoef: 1.05,
    range: 2.1,
    angle: Math.PI / 3.2,
    critBonus: 0.06,
    knockback: 0.25,
    skill1: { name: "火炎太刀斬", windup: 0.2, dashTime: 0.18, speed: 15, mult: 3, cd: 2.4 },
    skill2: { name: "櫻花亂舞斬", hits: 5, mult: 0.8, range: 2.4, angle: Math.PI / 2, cd: 7 }
  },
  AXE: {
    name: "雙手大斧",
    atkCd: 0.55,
    normalCoef: 1.25,
    range: 2.1,
    angle: Math.PI / 2,
    critBonus: 0,
    knockback: 0.8,
    skill1: { name: "旋風斬", windup: 0.3, dashTime: 0.35, speed: 5, mult: 2.2, cd: 3, aoe: true },
    skill2: { name: "大地裂斬", hits: 1, mult: 3, range: 2.8, angle: Math.PI, cd: 8, stun: 0.8 }
  }
};
var WEAPON_TYPE_OF = { WPN_TRAINING_SWORD: "SWORD", WPN_STEEL_SWORD: "SWORD", WPN_DARK_REPULSER_PROTO: "SWORD", WPN_KNIGHT_RAPIER: "RAPIER", WPN_HEAVY_BATTLEAXE: "AXE", WPN_HOLY_RAPIER: "RAPIER", WPN_YOKAI_KATANA: "KATANA", WPN_ELUCIDATOR: "SWORD", WPN_ELF_SECRET_SWORD: "SWORD", WPN_RAIKO_KATANA: "KATANA", WPN_TITAN_GREATAXE: "AXE" };
var LOOT_TABLES = {};
for (const k in MONSTER_CONFIG)
  LOOT_TABLES[k] = MONSTER_CONFIG[k].lootTable || [];
var RABBIT_CFG = { id: "RAGOUT_RABBIT", name: "雜燴兔", color: "#f2f2f2", svda: { str: 1, vit: 1, dex: 20, agi: 30 }, stats: { maxHp: 30, moveSpeed: 3.36, exp: 100, colMin: 0, colMax: 0 }, aiRanges: { aggroRadius: 6, roamRadius: 2, leashRadius: 99 }, skills: [], lootTable: [{ itemId: "RAGOUT_RABBIT_MEAT", chance: 1, min: 1, max: 1 }, { itemId: "ORE_STEEL", chance: 1, min: 2, max: 3 }] };
var CHARACTER_ROSTER = {
  NOVICE: { id: "NOVICE", name: "原創新手", color: "#3d7bd6", preferredWeapon: "SWORD", isImmortal: true, baseSvda: { str: 8, vit: 10, dex: 8, agi: 8 }, baseHp: 150, moveSpeed: 2.8, passive: "不屈意志", passiveDesc: "HP<30%受傷-20%", growthPerLv: { str: 2, vit: 2, dex: 2, agi: 3 }, unlock: "初始角色", ult: { name: "勇氣連斬", cd: 12, hits: 3, mult: 1.1, range: 2.4, angle: Math.PI * 2 / 3, heal: 0.15 }, switchSkill: { name: "救援斜斬", mult: 1.4, buff: "heal" } },
  BLACK_SWORDSMAN: { id: "BLACK_SWORDSMAN", name: "黑衣劍士", color: "#1a1a22", preferredWeapon: "SWORD", baseSvda: { str: 14, vit: 11, dex: 16, agi: 14 }, baseHp: 180, moveSpeed: 3.1, passive: "封弊者反應", passiveDesc: "劍技後搖-15%", growthPerLv: { str: 3, vit: 4, dex: 3, agi: 2 }, unlock: "擊敗第1層領主", ult: { name: "星光連流擊", cd: 16, hits: 8, mult: 0.75, range: 2.6, angle: Math.PI * 110 / 180 }, switchSkill: { name: "魔劍侵襲", mult: 2, buff: "atk" } },
  FLASH_RAPIER: { id: "FLASH_RAPIER", name: "閃光細劍使", color: "#e8e8f2", preferredWeapon: "RAPIER", baseSvda: { str: 12, vit: 10, dex: 15, agi: 18 }, baseHp: 165, moveSpeed: 3.3, passive: "閃光連擊", passiveDesc: "普攻20%追加一刺", growthPerLv: { str: 2, vit: 3, dex: 5, agi: 2 }, unlock: "抵達第2層迷宮", ult: { name: "聖詠六連刺", cd: 15, hits: 6, mult: 0.9, range: 2.8, angle: Math.PI / 6, crit: true }, switchSkill: { name: "閃光穿刺", mult: 1.7, buff: "crit" } },
  HEAVY_AXE: { id: "HEAVY_AXE", name: "重裝巨斧使", badge: "\uD83E\uDE93 野外傭兵", origin: "F3 野外邀請加入", color: "#6a4a2a", preferredWeapon: "AXE", baseSvda: { str: 16, vit: 18, dex: 8, agi: 8 }, baseHp: 260, moveSpeed: 2.7, passive: "鋼鐵之軀", passiveDesc: "霸體+防禦提升", growthPerLv: { str: 4, vit: 5, dex: 1, agi: 1 }, unlock: "抵達第3層野外", ult: { name: "泰坦崩山擊", cd: 16, hits: 1, mult: 3.8, range: 3.8, angle: Math.PI, stun: 2 }, switchSkill: { name: "震地嘲諷", mult: 1.5, buff: "shield" } },
  DARK_ELF_KNIGHT: { id: "DARK_ELF_KNIGHT", name: "黑精靈騎士", color: "#2a2a4a", preferredWeapon: "SWORD", baseSvda: { str: 18, vit: 16, dex: 20, agi: 18 }, baseHp: 230, moveSpeed: 3.2, passive: "暗精靈劍舞", passiveDesc: "Switch進場全屬性+15%（8秒）", growthPerLv: { str: 3, vit: 4, dex: 4, agi: 3 }, unlock: "第4層水都羅維亞劇情對話", ult: { name: "暗黑精靈斬．奧義", cd: 15, hits: 5, mult: 1, range: 2.8, angle: Math.PI * 2 / 3 }, switchSkill: { name: "暗黑精靈斬", mult: 1.9, buff: "allStats" } },
  AGIL_AXE: { id: "AGIL_AXE", name: "重裝巨斧使．艾基爾型", badge: "\uD83C\uDFEA 艾基爾型・商人", origin: "F6 主線加入", color: "#5a3a1e", preferredWeapon: "AXE", baseSvda: { str: 24, vit: 28, dex: 12, agi: 12 }, baseHp: 380, moveSpeed: 2.8, passive: "鐵壁商人", passiveDesc: "霸體+防禦大幅提升", growthPerLv: { str: 4, vit: 6, dex: 2, agi: 2 }, unlock: "擊敗第6層領主雙頭魔像．布拉格", ult: { name: "泰坦崩山擊．改", cd: 16, hits: 1, mult: 4.2, range: 4, angle: Math.PI, stun: 2 }, switchSkill: { name: "震地巨斧", mult: 1.8, buff: "shield" } },
  KLEIN_KATANA: { id: "KLEIN_KATANA", name: "紅髮太刀使．克萊因型", color: "#c23a22", preferredWeapon: "KATANA", baseSvda: { str: 26, vit: 22, dex: 28, agi: 26 }, baseHp: 320, moveSpeed: 3.3, passive: "風林火山", passiveDesc: "Switch火炎太刀斬灼燒周圍敵人", growthPerLv: { str: 4, vit: 4, dex: 4, agi: 3 }, unlock: "擊敗第7層領主獅子王．納賈", ult: { name: "火炎太刀奧義", cd: 15, hits: 6, mult: 1, range: 2.8, angle: Math.PI * 2 / 3 }, switchSkill: { name: "火炎太刀斬", mult: 2.1, buff: "flame" } },
  SILICA_TAMER: { id: "SILICA_TAMER", name: "馴獸使．西莉卡型", color: "#e88ab0", preferredWeapon: "RAPIER", baseSvda: { str: 20, vit: 20, dex: 30, agi: 30 }, baseHp: 290, moveSpeed: 3.4, passive: "小龍的祝福", passiveDesc: "Switch小龍噴火並持續回復隊長HP", growthPerLv: { str: 3, vit: 4, dex: 5, agi: 4 }, unlock: "擊敗第8層領主寒冰女王．芙蕾雅", ult: { name: "小龍吐息連擊", cd: 15, hits: 6, mult: 0.95, range: 2.8, angle: Math.PI / 2 }, switchSkill: { name: "小龍噴火", mult: 1.8, buff: "dragonHeal" } },
  PALADIN: { id: "PALADIN", name: "聖騎士團長", color: "#e8e8f2", preferredWeapon: "SWORD", baseSvda: { str: 34, vit: 40, dex: 30, agi: 24 }, baseHp: 520, moveSpeed: 3, passive: "最強之盾", passiveDesc: "防禦大幅提升、Switch神聖盾反", growthPerLv: { str: 4, vit: 6, dex: 3, agi: 2 }, unlock: "第17層擊敗神聖劍影試煉", ult: { name: "神聖劍．天罰連斬", cd: 16, hits: 8, mult: 1.05, range: 2.8, angle: Math.PI / 4 }, switchSkill: { name: "神聖盾反", mult: 1.9, buff: "shield" } }
};
var SHOP_CONFIG = {
  ITEM_SHOP: {
    shopId: "ITEM_SHOP",
    name: "艾恩葛朗特補給站",
    npc: "道具商．希爾薇",
    itemsForSale: [{ itemId: "POTION_HP_SMALL", unlockFloor: 1 }, { itemId: "POTION_HP_MID", unlockFloor: 6 }, { itemId: "POTION_HP_LARGE", unlockFloor: 11 }, { itemId: "POTION_HP_ELIXIR", unlockFloor: 16 }, { itemId: "CRYSTAL_TELEPORT", unlockFloor: 1 }, { itemId: "CRYSTAL_ANTIDOTE", unlockFloor: 2 }, { itemId: "POTION_ATK_BUFF", unlockFloor: 2 }, { itemId: "REVIVE_CRYSTAL", unlockFloor: 3 }, { itemId: "REVIVE_CRYSTAL_NORMAL", unlockFloor: 6 }, { itemId: "REVIVE_CRYSTAL_ADVANCED", unlockFloor: 7 }],
    alchemyRecipes: [{ outputItemId: "POTION_HP_SMALL", outputCount: 1, reqMat: "SLIME_GEL", reqCount: 3, colCost: 10 }, { outputItemId: "CRYSTAL_ANTIDOTE", outputCount: 1, reqMat: "VENOM_SAC", reqCount: 2, colCost: 20 }]
  },
  EQUIP_SHOP: { shopId: "EQUIP_SHOP", name: "前線武具交易所", npc: "武具商．巴爾特", itemsForSale: [{ itemId: "ARMOR_CLOTH_TUNIC", unlockFloor: 1 }, { itemId: "WPN_STEEL_SWORD", unlockFloor: 1 }, { itemId: "ACC_POWER_RING_1", unlockFloor: 1 }, { itemId: "ACC_WIND_BOOTS", unlockFloor: 2 }, { itemId: "PROTECT_STONE", unlockFloor: 2 }, { itemId: "OFFHAND_SHIELD", unlockFloor: 1 }, { itemId: "HELM_IRON", unlockFloor: 1 }, { itemId: "GLOVES_LEATHER", unlockFloor: 1 }, { itemId: "BOOTS_TRAVEL", unlockFloor: 1 }] },
  BLACKSMITH: {
    shopId: "BLACKSMITH",
    name: "大師鍛造工坊",
    npc: "鍛造師．克勞德",
    features: ["UPGRADE_WEAPON", "SALVAGE_EQUIP"],
    salvageYield: { FLOOR_1_EQUIP: { matId: "BOAR_TUSK", count: 2 }, FLOOR_2_EQUIP: { matId: "ORE_STEEL", count: 2 }, FLOOR_3_EQUIP: { matId: "ORE_MITHRIL", count: 2 }, FLOOR_4_EQUIP: { matId: "ORE_MITHRIL", count: 3 }, FLOOR_5_EQUIP: { matId: "ORE_MITHRIL", count: 4 }, FLOOR_6_EQUIP: { matId: "ORE_MITHRIL", count: 5 }, FLOOR_7_EQUIP: { matId: "ORE_MITHRIL", count: 6 }, FLOOR_8_EQUIP: { matId: "ORE_MITHRIL", count: 7 }, FLOOR_9_EQUIP: { matId: "ORE_MITHRIL", count: 8 }, FLOOR_10_EQUIP: { matId: "ORE_MITHRIL", count: 10 } }
  }
};
var EQUIP_FLOOR = { WPN_STEEL_SWORD: 1, ARMOR_CLOTH_TUNIC: 1, ARMOR_BOAR_LEATHER: 1, ACC_POWER_RING_1: 1, WPN_KNIGHT_RAPIER: 2, WPN_HEAVY_BATTLEAXE: 2, ACC_WIND_BOOTS: 2, WPN_DARK_REPULSER_PROTO: 3, ARMOR_COAT_OF_MIDNIGHT: 3, ACC_BERSERKER_CHARM: 3, ACC_SHADOW_EMBLEM: 3, ACC_PROOF_OF_BEATER: 3, ACC_SEA_PEARL: 4, ACC_VOID_EMBLEM: 5, ACC_GEAR_CORE: 6, ACC_LION_FANG: 7, ACC_FROST_CROWN: 8, ACC_ELF_TWIN_BADGE: 9, WPN_HOLY_RAPIER: 9, ACC_SAKURA_CREST: 10, WPN_YOKAI_KATANA: 10, ARMOR_SAKURA_HAORI: 10, WPN_ELUCIDATOR: 5, WPN_TITAN_GREATAXE: 6, ACC_PINA_AMULET: 8, WPN_ELF_SECRET_SWORD: 9, WPN_RAIKO_KATANA: 10, OFFHAND_SHIELD: 1, HELM_IRON: 1, GLOVES_LEATHER: 1, BOOTS_TRAVEL: 1 };
var SIGNATURE_GEAR = {
  BLACK_SWORDSMAN: { itemId: "WPN_ELUCIDATOR", slot: "WEAPON", name: "二刀流共鳴", desc: "劍技傷害+25%、奧義+2段" },
  FLASH_RAPIER: { itemId: "WPN_HOLY_RAPIER", slot: "WEAPON", name: "閃光流星", desc: "暴擊率+20%、閃避留下傷害光影（附近敵人受30%攻擊傷害）" },
  HEAVY_AXE: { itemId: "WPN_TITAN_GREATAXE", slot: "WEAPON", name: "大地粉碎", desc: "普攻30%機率範圍震波（50%攻擊傷害）、防禦+20%" },
  DARK_ELF_KNIGHT: { itemId: "WPN_ELF_SECRET_SWORD", slot: "WEAPON", name: "暗黑精靈加護", desc: "全屬性+15%（攻擊/防禦/HP上限/暴擊/跑速）" },
  KLEIN_KATANA: { itemId: "WPN_RAIKO_KATANA", slot: "WEAPON", name: "極速居合", desc: "Switch進場首擊必定暴擊2.5倍" },
  SILICA_TAMER: { itemId: "ACC_PINA_AMULET", slot: "ACCESSORY", name: "畢娜的祝福", desc: "Switch治療翻倍、戰鬥中每5秒回復2% HP" }
};
var BOSS_DROPS = {
  1: { signature: { itemId: "ARMOR_COAT_OF_MIDNIGHT", chance: 0.65 }, rareMat: { itemId: "ORE_IRON", chance: 0.85, count: 2 }, sGear: { itemId: "ARMOR_BOAR_LEATHER", chance: 0.35 } },
  2: { signature: { itemId: "ACC_BERSERKER_CHARM", chance: 0.68 }, rareMat: { itemId: "ORE_STEEL", chance: 0.85, count: 2 }, sGear: { itemId: "WPN_KNIGHT_RAPIER", chance: 0.35 } },
  3: { signature: { itemId: "WPN_DARK_REPULSER_PROTO", chance: 0.7 }, rareMat: { itemId: "ORE_MITHRIL", chance: 0.85, count: 2 }, sGear: { itemId: "ACC_SHADOW_EMBLEM", chance: 0.35 } },
  4: { signature: { itemId: "ACC_SEA_PEARL", chance: 0.66 }, rareMat: { itemId: "MAT_MERMAN_SCALE", chance: 0.85, count: 2 }, sGear: { itemId: "WPN_DARK_REPULSER_PROTO", chance: 0.35 } },
  5: { signature: { itemId: "WPN_ELUCIDATOR", chance: 0.72 }, rareMat: { itemId: "MAT_ECTOPLASM", chance: 0.85, count: 2 }, sGear: { itemId: "ACC_VOID_EMBLEM", chance: 0.35 } },
  6: { signature: { itemId: "WPN_TITAN_GREATAXE", chance: 0.7 }, rareMat: { itemId: "MAT_GEAR", chance: 0.85, count: 2 }, sGear: { itemId: "ACC_GEAR_CORE", chance: 0.35 } },
  7: { signature: { itemId: "ACC_LION_FANG", chance: 0.68 }, rareMat: { itemId: "MAT_SCORPION_TAIL", chance: 0.85, count: 2 }, sGear: { itemId: "ARMOR_SAKURA_HAORI", chance: 0.35 } },
  8: { signature: { itemId: "ACC_PINA_AMULET", chance: 0.75 }, rareMat: { itemId: "MAT_FROST_FANG", chance: 0.85, count: 2 }, sGear: { itemId: "ACC_FROST_CROWN", chance: 0.35 } },
  9: { signature: { itemId: "WPN_ELF_SECRET_SWORD", chance: 0.73 }, rareMat: { itemId: "MAT_ELF_ESSENCE", chance: 0.85, count: 2 }, sGear: { itemId: "DROP_F9_PURPLE_WEAPON", chance: 0.35 } },
  10: { signature: { itemId: "WPN_RAIKO_KATANA", chance: 0.65 }, rareMat: { itemId: "MAT_SAKURA_PETAL", chance: 0.85, count: 2 }, sGear: { itemId: "ACC_SAKURA_CREST", chance: 0.35 } }
};
var ARGO_QUEST_CONFIG = {
  price: 300,
  fieldKills: 5,
  collectCount: 2,
  eliteKills: 1,
  materialByFloor: { 1: "BOAR_TUSK", 2: "VENOM_SAC", 3: "ORE_MITHRIL", 4: "MAT_MERMAN_SCALE", 5: "MAT_ECTOPLASM", 6: "MAT_GEAR", 7: "MAT_SCORPION_TAIL", 8: "MAT_FROST_FANG", 9: "MAT_ELF_ESSENCE", 10: "MAT_SAKURA_PETAL" }
};
var NPC_CONFIG = {
  TOWN_NPCS: [
    { id: "NPC_ITEM_MERCHANT", name: "道具商．希爾薇", role: "SHOP_ITEM", kind: "shopItem", gridPos: { x: 7, y: 5 }, indicatorColor: "#00E676", greeting: "歡迎來到補給站！進迷宮前別忘了帶上幾顆「轉移水晶」保命喔。" },
    { id: "NPC_EQUIP_MERCHANT", name: "武具商．巴爾特", role: "SHOP_EQUIP", kind: "shopEquip", gridPos: { x: 15, y: 5 }, indicatorColor: "#29B6F6", greeting: "第 2 層以上死亡可是會噴裝備的，多買幾件備用防具吧！有打到「雜燴兔肉」我出高價收！" },
    { id: "NPC_BLACKSMITH", name: "鍛造師．克勞德", role: "BLACKSMITH", kind: "forge", gridPos: { x: 22.5, y: 6 }, indicatorColor: "#FF9100", greeting: "只要有礦石跟 Col，我就能幫你把武器敲上 +10！聖潔細劍更能敲上 +15。超過 +4 記得帶保護石。" },
    { id: "NPC_SQUAD_OFFICER", name: "攻略組情報官", role: "SQUAD_MENU", kind: "squad", gridPos: { x: 5, y: 13 }, indicatorColor: "#E040FB", greeting: "單打獨鬥在艾恩葛朗特是活不下去的，在這裡編制你的雙人小隊與 Switch 搭檔吧！" },
    { id: "NPC_TELEPORT_GATE", name: "轉移門管理員", role: "FLOOR_TELEPORT", kind: "gate", gridPos: { x: 20, y: 16.5 }, indicatorColor: "#00E5FF", greeting: "請選擇要傳送的樓層。注意：第 3~6 層死亡掉裝、第 7 層起永久陣亡！" },
    { id: "NPC_ARGO", name: "情報販子．阿爾戈", role: "BOSS_INTEL", kind: "argo", gridPos: { x: 22.5, y: 13.8 } /* 10-4-2：阿爾戈移中東南岸，避開東木橋引道與右下 */, indicatorColor: "#FFD76A", greeting: "喲，攻略者。接我的情報委託免費解鎖本層領主情報，或300 Col直接買，童叟無欺。" }
  ],
  EVENT_NPCS: {
    STORY_UNLOCK_RAPIER: { id: "STORY_UNLOCK_RAPIER", name: "受困的閃光細劍使", floor: 2, zone: "DUNGEON_MID_ROOM", triggerOnce: true, dialogue: ["「呼……謝謝你幫忙引開那些蜥蜴人！討伐第 2 層領主之後，我就正式與你組隊。」", "「如果不介意的話，接下來請讓我與你組隊一起攻略吧！」"], rewardAction: { type: "UNLOCK_CHARACTER", charId: "FLASH_RAPIER" } },
    STORY_UNLOCK_AXE: { id: "STORY_UNLOCK_AXE", name: "孤軍奮戰的巨斧戰士", floor: 3, zone: "FIELD_DEEP", triggerOnce: true, dialogue: ["「哈哈！好身手！這層的暗影刺客速度快得要命，差點就交代在這裡了。」", "「前面交給我來扛怪，你儘管在背後輸出吧！」"], rewardAction: { type: "UNLOCK_CHARACTER", charId: "HEAVY_AXE" } },
    STORY_UNLOCK_ELF: { id: "STORY_UNLOCK_ELF", name: "黑精靈騎士", floor: 4, zone: "TOWN", triggerOnce: true, dialogue: ["「我是黑精靈騎士，奉命守護水都羅維亞的運河。」", "「你的劍……值得信任。接下來的攻略，讓我以 Switch 搭檔的身分與你並肩作戰。」"], rewardAction: { type: "UNLOCK_CHARACTER", charId: "DARK_ELF_KNIGHT" } }
  }
};
var CHAR_STYLE = { NOVICE: { cape: "#1d3f8e", body: "#3d7bd6", trim: "#cfe0ff", weapon: "#e8f2ff", kind: "SWORD" }, BLACK_SWORDSMAN: { cape: "#0c0c12", body: "#1a1a22", trim: "#5a6a8a", weapon: "#2a2a3a", kind: "SWORD" }, FLASH_RAPIER: { cape: "#c22e3a", body: "#f2f2f8", trim: "#c22e3a", weapon: "#f4f8ff", kind: "RAPIER" }, HEAVY_AXE: { cape: "#6e4a22", body: "#a8763e", trim: "#e8c98a", weapon: "#d8b078", kind: "AXE" }, DARK_ELF_KNIGHT: { cape: "#1a1a3a", body: "#3a3a6e", trim: "#b8a8ff", weapon: "#c8b8ff", kind: "SWORD" }, AGIL_AXE: { cape: "#4a2e16", body: "#7a5230", trim: "#e8c98a", weapon: "#d8b078", kind: "AXE" }, KLEIN_KATANA: { cape: "#8e1f1f", body: "#c23a22", trim: "#ffd76a", weapon: "#ffb02e", kind: "KATANA" }, SILICA_TAMER: { cape: "#a54a72", body: "#e88ab0", trim: "#fff0f6", weapon: "#ffd8e8", kind: "RAPIER" }, PALADIN: { cape: "#c22e3a", body: "#f2f2f8", trim: "#c9a227", weapon: "#ffe9a8", kind: "SWORD" } };
var MAIN_QUESTS = [{ floor: 1, title: "起始之鎮．封弊者宣言", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", accept: "想在這個死亡遊戲活下去，光靠勇氣是不夠的！先去向武具商巴爾特打聽「封弊者」的流言，再證明你的實力。", acceptLines: ["情報官：「你來得正好。最近城裡流傳著『封弊者』的流言——據說有封測玩家藏著攻略情報。」", "情報官：「武具商巴爾特消息最靈通。先去向他打聽，弄清楚流言的真相。」", "情報官：「記住，在艾恩葛朗特，情報和劍一樣重要。去吧，我等你的回報。」"], complete: "幹得好！那位黑衣劍士在領主房的「封弊者宣言」震住了所有人，他決定與你同行了！", completeLines: ["情報官：「伊爾方討伐成功！你在領主房的表現，攻略組全都看在眼裡。」", "情報官：「那位黑衣劍士撂下『封弊者』的宣言，把仇恨全攬到自己身上……真是個怪人。」", "情報官：「但他決定與你同行了。從今以後，你們就是攻略組的雙劍。」"], steps: [{ id: "Q1_1", title: "死亡遊戲的開端", type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", label: "找攻略組情報官對話", dialogue: ["情報官：「茅場晶彥的宣告之後，起始之鎮到處都是哭聲。登出鍵消失了——這不是遊戲，是生死。」", "情報官：「但總得有人站出來。願意挺身而出的新手，我一個都不會放過。」", "情報官：「先去找鍛造師克勞德，學會劍技的基礎。活下去的第一課，從握劍開始。」"], introDialogue: ["情報官：「茅場晶彥的宣告之後，起始之鎮到處都是哭聲。登出鍵消失了——這不是遊戲，是生死。」", "情報官：「但總得有人站出來。願意挺身而出的新手，我一個都不會放過。」", "情報官：「先去找鍛造師克勞德，學會劍技的基礎。活下去的第一課，從握劍開始。」"], completeDialogue: ["情報官：「很好，眼神變了。記住這份決心，它會帶你走出第 1 層。」", "系統：「主線推進——前往鍛造工坊。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", n: 1, label: "找攻略組情報官對話", scene: "TOWN" }] }, { id: "Q1_2", title: "劍技的基礎", type: "TALK_TO_NPC", npcKind: "forge", npcName: "鍛造師．克勞德", scene: "TOWN", label: "找鍛造師克勞德對話", dialogue: ["克勞德：「劍技是系統輔助的斬擊。擺出起手式，系統會帶你的劍劃出軌跡。」", "克勞德：「但劍技結束後有『後搖硬直』，那一瞬間你動彈不得。高手都死在貪刀上。」", "克勞德：「去草原拿疾風史萊姆練手。揮劍、閃避、收劍——把節奏刻進身體裡。」"], introDialogue: ["克勞德：「劍技是系統輔助的斬擊。擺出起手式，系統會帶你的劍劃出軌跡。」", "克勞德：「但劍技結束後有『後搖硬直』，那一瞬間你動彈不得。高手都死在貪刀上。」", "克勞德：「去草原拿疾風史萊姆練手。揮劍、閃避、收劍——把節奏刻進身體裡。」"], completeDialogue: ["克勞德：「記住：劍技的發光，就是你活下去的訊號。」", "系統：「前往起始草原，擊敗 3 隻疾風史萊姆。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "forge", npcName: "鍛造師．克勞德", n: 1, label: "找鍛造師克勞德對話", scene: "TOWN" }] }, { id: "Q1_3", title: "草原初陣", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 3 隻疾風史萊姆", dialogue: ["旁白：「起始草原的風帶著青草香，疾風史萊姆在遠處彈跳。」", "旁白：「這是你第一次真正拔劍。手在抖，但劍的光芒很穩。」"], introDialogue: ["旁白：「起始草原的風帶著青草香，疾風史萊姆在遠處彈跳。」", "旁白：「這是你第一次真正拔劍。手在抖，但劍的光芒很穩。」"], completeDialogue: ["旁白：「三隻史萊姆化作多邊形碎片消散。你的第一場勝利。」", "系統：「回城找道具商希爾薇，學習補給規則。」"], objectives: [{ type: "kill", id: "SLIME", n: 3, label: "在野外擊敗 3 隻疾風史萊姆" }] }, { id: "Q1_4", title: "補給的重要性", type: "TALK_TO_NPC", npcKind: "shopItem", npcName: "道具商．希爾薇", scene: "TOWN", label: "找道具商希爾薇對話", dialogue: ["希爾薇：「回復藥水是緩慢回血的，不是瞬補！殘血才喝，神仙也救不了你。」", "希爾薇：「轉移水晶是保命符，但 Boss 房裡禁用。進領主房前，先想好退路。」", "希爾薇：「草原上的狂暴野豬衝鋒很兇。去收拾 4 隻，順便證明你學會閃避了。」"], introDialogue: ["希爾薇：「回復藥水是緩慢回血的，不是瞬補！殘血才喝，神仙也救不了你。」", "希爾薇：「轉移水晶是保命符，但 Boss 房裡禁用。進領主房前，先想好退路。」", "希爾薇：「草原上的狂暴野豬衝鋒很兇。去收拾 4 隻，順便證明你學會閃避了。」"], completeDialogue: ["希爾薇：「藥水提前喝、水晶隨身帶。這兩條，刻在腦子裡。」", "系統：「前往野外，擊敗 4 隻狂暴野豬。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "shopItem", npcName: "道具商．希爾薇", n: 1, label: "找道具商希爾薇對話", scene: "TOWN" }] }, { id: "Q1_5", title: "獠牙的威脅", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 4 隻狂暴野豬", dialogue: ["旁白：「狂暴野豬刨著蹄子，鼻孔噴出白氣。」", "旁白：「直線衝鋒不可怕——可怕的是你站在原地。讓牠撞牆，再繞背反擊。」"], introDialogue: ["旁白：「狂暴野豬刨著蹄子，鼻孔噴出白氣。」", "旁白：「直線衝鋒不可怕——可怕的是你站在原地。讓牠撞牆，再繞背反擊。」"], completeDialogue: ["旁白：「野豬群倒下了。閃避的時機，你抓到了。」", "系統：「收集 2 個野豬獠牙，帶回城鎮。」"], objectives: [{ type: "kill", id: "BOAR", n: 4, label: "在野外擊敗 4 隻狂暴野豬" }] }, { id: "Q1_6", title: "第一把鍛造材料", type: "COLLECT_ITEM", npcKind: null, npcName: null, scene: "FIELD", label: "收集 2 個野豬獠牙", dialogue: ["旁白：「野豬獠牙是初級鍛造材料，克勞德的爐子正等著它。」", "旁白：「在這個世界，材料就是命。每一根獠牙都別浪費。」"], introDialogue: ["旁白：「野豬獠牙是初級鍛造材料，克勞德的爐子正等著它。」", "旁白：「在這個世界，材料就是命。每一根獠牙都別浪費。」"], completeDialogue: ["系統：「野豬獠牙收集完成。」", "旁白：「帶著材料回城，武具商巴爾特似乎有話想說。」"], objectives: [{ type: "collect", id: "BOAR_TUSK", n: 2, from: "BOAR", label: "收集 2 個野豬獠牙" }] }, { id: "Q1_7", title: "武具商的忠告", type: "TALK_TO_NPC", npcKind: "shopEquip", npcName: "武具商．巴爾特", scene: "TOWN", label: "找武具商巴爾特對話", dialogue: ["巴爾特：「封弊者？哼，封測玩家獨占練功點的流言，城裡傳得沸沸揚揚。」", "巴爾特：「聽說有個黑衣劍士，封測時就摸清了領主的招式，卻沒告訴任何人。」", "巴爾特：「他就在城鎮裡。想知道真相，自己去問他——別被流言牽著鼻子走。」"], introDialogue: ["巴爾特：「封弊者？哼，封測玩家獨占練功點的流言，城裡傳得沸沸揚揚。」", "巴爾特：「聽說有個黑衣劍士，封測時就摸清了領主的招式，卻沒告訴任何人。」", "巴爾特：「他就在城鎮裡。想知道真相，自己去問他——別被流言牽著鼻子走。」"], completeDialogue: ["巴爾特：「前線不看流言，看實力。記住老子的話。」", "系統：「與城鎮中的黑衣劍士對話。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "shopEquip", npcName: "武具商．巴爾特", n: 1, label: "找武具商巴爾特對話", scene: "TOWN" }] }, { id: "Q1_8", title: "孤高的黑衣劍士", type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", scene: "TOWN", label: "與黑衣劍士對話", dialogue: ["黑衣劍士：「情報官讓你來的吧。封弊者的流言，我聽膩了。」", "黑衣劍士：「攻略組必須團結才能活下去。這句話，我比誰都清楚。」", "黑衣劍士：「迷宮深處的廢墟哨兵守著領主大門。先去探路，我隨後就到。」", "黑衣劍士：「活下來，我們再談以後的事。」"], introDialogue: ["黑衣劍士：「情報官讓你來的吧。封弊者的流言，我聽膩了。」", "黑衣劍士：「攻略組必須團結才能活下去。這句話，我比誰都清楚。」", "黑衣劍士：「迷宮深處的廢墟哨兵守著領主大門。先去探路，我隨後就到。」", "黑衣劍士：「活下來，我們再談以後的事。」"], completeDialogue: ["黑衣劍士：「跟緊我的劍。別死在這種地方。」", "系統：「進入第 1 層迷宮，擊敗迷宮巡邏怪。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", n: 1, label: "與黑衣劍士對話", scene: "TOWN" }] }, { id: "Q1_9", title: "廢墟迷宮潛入", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "在迷宮擊敗 2 隻廢墟哨兵", dialogue: ["旁白：「迷宮的霧吞沒了來路，廢墟哨兵的石眼在黑暗中亮起。」", "旁白：「戰爭迷霧裡，看不見的東西最致命。一步一步來。」"], introDialogue: ["旁白：「迷宮的霧吞沒了來路，廢墟哨兵的石眼在黑暗中亮起。」", "旁白：「戰爭迷霧裡，看不見的東西最致命。一步一步來。」"], completeDialogue: ["旁白：「巡邏的哨兵倒下了，領主大門就在前方。」", "系統：「擊敗鎮守迷宮的菁英廢墟哨兵。」"], objectives: [{ type: "kill", id: "SENTINEL", n: 2, label: "在迷宮擊敗 2 隻廢墟哨兵" }] }, { id: "Q1_10", title: "盾牌重裝兵", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "擊敗菁英廢墟哨兵", dialogue: ["旁白：「菁英廢墟哨兵舉起巨盾，正面攻擊全被彈開。」", "旁白：「繞背！它的轉身比你的劍慢。」"], introDialogue: ["旁白：「菁英廢墟哨兵舉起巨盾，正面攻擊全被彈開。」", "旁白：「繞背！它的轉身比你的劍慢。」"], completeDialogue: ["旁白：「巨盾轟然倒地。領主房的門，開了。」", "系統：「回城找情報官，進行領主戰前作戰會議。」"], objectives: [{ type: "kill", id: "SENTINEL", n: 1, label: "擊敗菁英廢墟哨兵" }] }, { id: "Q1_11", title: "攻略會議誓師", type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", label: "找情報官進行作戰會議", dialogue: ["情報官：「攻略會議結束了。狗頭人領主伊爾方，血量見底會切換野太刀，招式全變。」", "情報官：「切換武器的瞬間是它最大的破綻，也是最危險的時刻。」", "情報官：「黑衣劍士會跟你一起進領主房。把所有人，活著帶回來。」"], introDialogue: ["情報官：「攻略會議結束了。狗頭人領主伊爾方，血量見底會切換野太刀，招式全變。」", "情報官：「切換武器的瞬間是它最大的破綻，也是最危險的時刻。」", "情報官：「黑衣劍士會跟你一起進領主房。把所有人，活著帶回來。」"], completeDialogue: ["情報官：「攻略組，全員拔劍！第 1 層，今日突破！」", "系統：「討伐第 1 層領主 狗頭人領主．伊爾方。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", n: 1, label: "找情報官進行作戰會議", scene: "TOWN" }] }, { id: "Q1_12", title: "封弊者誕生", type: "KILL_BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 1 層領主 狗頭人領主．伊爾方", dialogue: ["旁白：「領主房的大門在身後關上。伊爾方舉起骨斧，發出震耳欲聾的咆哮。」", "黑衣劍士：「跟緊我。它的太刀，我來接。」"], introDialogue: ["旁白：「領主房的大門在身後關上。伊爾方舉起骨斧，發出震耳欲聾的咆哮。」", "黑衣劍士：「跟緊我。它的太刀，我來接。」"], completeDialogue: ["黑衣劍士：「封弊者？隨便你們怎麼叫。情報我全拿走了，仇恨也全歸我。」", "情報官：「他獨自背負了惡名……卻決定與你同行。攻略組的雙劍，誕生了。」", "系統：「黑衣劍士正式加入小隊！第 2 層的傳送門開啟了。」"], objectives: [{ type: "boss", floor: 1, label: "討伐第 1 層領主 狗頭人領主．伊爾方" }] }], rewardCol: 500, rewardChar: "BLACK_SWORDSMAN", rewardNote: "解鎖夥伴 黑衣劍士 與「小隊編制所」", returnKind: "squad", returnName: "攻略組情報官", returnScene: "TOWN", objectives: [{ type: "kill", id: "SLIME", n: 3, label: "在野外擊敗 3 隻疾風史萊姆" }, { type: "kill", id: "BOAR", n: 4, label: "在野外擊敗 4 隻狂暴野豬" }, { type: "collect", id: "BOAR_TUSK", n: 2, label: "收集 2 個野豬獠牙" }, { type: "kill", id: "SENTINEL", n: 2, label: "在迷宮擊敗 2 隻廢墟哨兵" }, { type: "kill", id: "SENTINEL", n: 1, label: "擊敗菁英廢墟哨兵" }, { type: "boss", floor: 1, label: "討伐第 1 層領主 狗頭人領主．伊爾方" }] }, { floor: 2, title: "烏爾巴斯．鍛造欺詐事件", npcKind: "argo", npcName: "情報販子．阿爾戈", scene: "TOWN", accept: "嘿嘿，前線可沒那麼好混！聽說最近有黑心鍛造師騙走玩家的武器，先去找道具商希爾薇聊聊詐騙事件的內幕吧。", acceptLines: ["阿爾戈：「喲，攻略者。第 2 層最近鬧『黑心鍛造師詐騙事件』，好幾個人的武器被掉包了。」", "阿爾戈：「道具商希爾薇那邊有受害者的證詞。先去跟她聊聊，別傻傻把武器交給陌生人。」", "阿爾戈：「情報費這次算你免費——畢竟你還得活著去打巴蘭呢。」"], complete: "身手不錯嘛！以後只要付點情報費，每一層 Boss 的弱點情報我都包了！", completeLines: ["阿爾戈：「巴蘭倒了，詐騙鐵匠的把戲也傳開了。幹得漂亮。」", "阿爾戈：「以後每一層領主的弱點情報，我都給你留一份。」", "阿爾戈：「當然，300 Col，童叟無欺。」"], steps: [{ id: "Q2_1", title: "岩壁之層的異變", type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", label: "找攻略組情報官對話", dialogue: ["情報官：「第 2 層烏爾巴斯，峽谷之城。但前線玩家的武器接連神秘失蹤。」", "情報官：「有人打著『免費強化』的名義，在城裡行騙。」", "情報官：「先去找希爾薇，她那邊有受害者的證詞。」"], introDialogue: ["情報官：「第 2 層烏爾巴斯，峽谷之城。但前線玩家的武器接連神秘失蹤。」", "情報官：「有人打著『免費強化』的名義，在城裡行騙。」", "情報官：「先去找希爾薇，她那邊有受害者的證詞。」"], completeDialogue: ["情報官：「武器就是命。騙走武器的人，跟殺人沒兩樣。」", "系統：「找道具商希爾薇打聽詐騙內幕。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", n: 1, label: "找攻略組情報官對話", scene: "TOWN" }] }, { id: "Q2_2", title: "希爾薇的擔憂", type: "TALK_TO_NPC", npcKind: "shopItem", npcName: "道具商．希爾薇", scene: "TOWN", label: "找道具商希爾薇對話", dialogue: ["希爾薇：「黑心商人說免費強化，收走武器後掉包成廢鐵，受害者哭都沒地方哭。」", "希爾薇：「峽谷裡的劇毒黃蜂也越來越多，解毒水晶先帶好。」", "希爾薇：「去峽谷清一清毒蜂，順便看看有沒有詐騙犯的蹤跡。」"], introDialogue: ["希爾薇：「黑心商人說免費強化，收走武器後掉包成廢鐵，受害者哭都沒地方哭。」", "希爾薇：「峽谷裡的劇毒黃蜂也越來越多，解毒水晶先帶好。」", "希爾薇：「去峽谷清一清毒蜂，順便看看有沒有詐騙犯的蹤跡。」"], completeDialogue: ["希爾薇：「真正的鍛造師只有克勞德。記住這張臉，別認錯人。」", "系統：「在野外擊敗 4 隻劇毒黃蜂。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "shopItem", npcName: "道具商．希爾薇", n: 1, label: "找道具商希爾薇對話", scene: "TOWN" }] }, { id: "Q2_3", title: "峽谷毒蜂群", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 4 隻劇毒黃蜂", dialogue: ["旁白：「劇毒黃蜂的翅膀聲在峽谷裡迴盪，毒針閃著紫光。」", "旁白：「遠程毒針別硬接。中毒了就立刻用解毒水晶。」"], introDialogue: ["旁白：「劇毒黃蜂的翅膀聲在峽谷裡迴盪，毒針閃著紫光。」", "旁白：「遠程毒針別硬接。中毒了就立刻用解毒水晶。」"], completeDialogue: ["旁白：「毒蜂群散去了。峽谷深處，精鋼礦脈閃著冷光。」", "系統：「收集 3 個精鋼礦。」"], objectives: [{ type: "kill", id: "WASP", n: 4, label: "在野外擊敗 4 隻劇毒黃蜂" }] }, { id: "Q2_4", title: "精鋼礦脈調查", type: "COLLECT_ITEM", npcKind: null, npcName: null, scene: "FIELD", label: "收集 3 個精鋼礦", dialogue: ["旁白：「精鋼礦是強化武器的關鍵材料，重裝蜥蜴人守著礦脈。」", "旁白：「採集時別貪。礦石再好，命只有一條。」"], introDialogue: ["旁白：「精鋼礦是強化武器的關鍵材料，重裝蜥蜴人守著礦脈。」", "旁白：「採集時別貪。礦石再好，命只有一條。」"], completeDialogue: ["系統：「精鋼礦收集完成。」", "旁白：「帶著礦石去找克勞德，他似乎查到了詐騙的手法。」"], objectives: [{ type: "collect", id: "ORE_STEEL", n: 3, from: "LIZARDMAN", label: "收集 3 個精鋼礦" }] }, { id: "Q2_5", title: "真假鍛造師", type: "TALK_TO_NPC", npcKind: "forge", npcName: "鍛造師．克勞德", scene: "TOWN", label: "找鍛造師克勞德對話", dialogue: ["克勞德：「查到了。黑心商人利用交易介面的確認延遲，瞬間調包武器。」", "克勞德：「他還僱了重裝蜥蜴人……不，是紅名玩家守在峽谷要道，堵受害者討公道。」", "克勞德：「先突破蜥蜴人的防線。老子的錘子，只為活人敲。」"], introDialogue: ["克勞德：「查到了。黑心商人利用交易介面的確認延遲，瞬間調包武器。」", "克勞德：「他還僱了重裝蜥蜴人……不，是紅名玩家守在峽谷要道，堵受害者討公道。」", "克勞德：「先突破蜥蜴人的防線。老子的錘子，只為活人敲。」"], completeDialogue: ["克勞德：「強化找我，童叟無欺。去吧，替新手們討回公道。」", "系統：「在野外擊敗 4 隻重裝蜥蜴人。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "forge", npcName: "鍛造師．克勞德", n: 1, label: "找鍛造師克勞德對話", scene: "TOWN" }] }, { id: "Q2_6", title: "重裝蜥蜴人防線", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 4 隻重裝蜥蜴人", dialogue: ["旁白：「重裝蜥蜴人排成防線，鱗甲在陽光下泛著鐵光。」", "旁白：「通往迷宮的峽谷要道，必須從這裡突破。」"], introDialogue: ["旁白：「重裝蜥蜴人排成防線，鱗甲在陽光下泛著鐵光。」", "旁白：「通往迷宮的峽谷要道，必須從這裡突破。」"], completeDialogue: ["旁白：「防線崩潰了。城鎮裡，一位情報販子正等著你。」", "系統：「與情報販子阿爾戈對話。」"], objectives: [{ type: "kill", id: "LIZARDMAN", n: 4, label: "在野外擊敗 4 隻重裝蜥蜴人" }] }, { id: "Q2_7", title: "老鼠情報販子", type: "TALK_TO_NPC", npcKind: "argo", npcName: "情報販子．阿爾戈", scene: "TOWN", label: "與情報販子阿爾戈對話", dialogue: ["阿爾戈：「喲，攻略者。黑心公會的線索，想聽嗎？這次算你便宜。」", "阿爾戈：「詐騙首腦躲在野外深處，身邊全是護衛。紅名玩家，不講武德。」", "阿爾戈：「替新手討回裝備，情報費我給你打折。活著回來喔。」"], introDialogue: ["阿爾戈：「喲，攻略者。黑心公會的線索，想聽嗎？這次算你便宜。」", "阿爾戈：「詐騙首腦躲在野外深處，身邊全是護衛。紅名玩家，不講武德。」", "阿爾戈：「替新手討回裝備，情報費我給你打折。活著回來喔。」"], completeDialogue: ["阿爾戈：「情報就是命，記住了。」", "系統：「在野外擊敗詐騙首腦的護衛（重裝蜥蜴人 x3）。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "argo", npcName: "情報販子．阿爾戈", n: 1, label: "與情報販子阿爾戈對話", scene: "TOWN" }] }, { id: "Q2_8", title: "追擊詐騙首腦", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "擊敗 3 隻重裝蜥蜴人（詐騙首腦護衛）", dialogue: ["旁白：「詐騙首腦的護衛圍了上來，刀口上還沾著別人的血。」", "旁白：「被騙走的裝備，就在他們身後的箱子裡。」"], introDialogue: ["旁白：「詐騙首腦的護衛圍了上來，刀口上還沾著別人的血。」", "旁白：「被騙走的裝備，就在他們身後的箱子裡。」"], completeDialogue: ["旁白：「護衛倒下了，箱子裡是新手們被騙走的武器。」", "系統：「深入第 2 層迷宮，擊敗迷宮怪物。」"], objectives: [{ type: "kill", id: "LIZARDMAN", n: 3, label: "擊敗 3 隻重裝蜥蜴人（詐騙首腦護衛）" }] }, { id: "Q2_9", title: "牛頭人迷宮探索", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "在迷宮擊敗 3 隻重裝蜥蜴人", dialogue: ["旁白：「迷宮的石壁上刻著牛頭人的圖騰，空氣裡有鐵鏽味。」", "旁白：「金牛宮的領主就在深處。先清掉巡邏的怪物。」"], introDialogue: ["旁白：「迷宮的石壁上刻著牛頭人的圖騰，空氣裡有鐵鏽味。」", "旁白：「金牛宮的領主就在深處。先清掉巡邏的怪物。」"], completeDialogue: ["旁白：「迷宮深處傳來岩石摩擦的巨響。」", "系統：「擊敗迷宮菁英怪 迷宮魔像。」"], objectives: [{ type: "kill", id: "LIZARDMAN", n: 3, label: "在迷宮擊敗 3 隻重裝蜥蜴人" }] }, { id: "Q2_10", title: "岩石巨人的阻攔", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "擊敗迷宮魔像", dialogue: ["旁白：「迷宮魔像舉起雙拳，超大圓形震波擴散開來。」", "旁白：「用衝刺閃避震波，落地硬直就是你的機會。」"], introDialogue: ["旁白：「迷宮魔像舉起雙拳，超大圓形震波擴散開來。」", "旁白：「用衝刺閃避震波，落地硬直就是你的機會。」"], completeDialogue: ["旁白：「魔像碎成一地石塊。領主大門近在眼前。」", "系統：「找阿爾戈確認領主弱點。」"], objectives: [{ type: "kill", id: "GOLEM", n: 1, label: "擊敗迷宮魔像" }] }, { id: "Q2_11", title: "雙錘領主弱點", type: "TALK_TO_NPC", npcKind: "argo", npcName: "情報販子．阿爾戈", scene: "TOWN", label: "找阿爾戈確認領主弱點", dialogue: ["阿爾戈：「金牛宮領主巴蘭，雙錘砸地分內環與外環，紅圈交替出現。」", "阿爾戈：「站位秘訣：內外環之間的安全帶。看準紅圈，別貪刀。」", "阿爾戈：「300 Col 的情報，這次免費。畢竟你替新手出了氣。」"], introDialogue: ["阿爾戈：「金牛宮領主巴蘭，雙錘砸地分內環與外環，紅圈交替出現。」", "阿爾戈：「站位秘訣：內外環之間的安全帶。看準紅圈，別貪刀。」", "阿爾戈：「300 Col 的情報，這次免費。畢竟你替新手出了氣。」"], completeDialogue: ["阿爾戈：「活著回來，以後每層的情報我都包了。」", "系統：「討伐第 2 層領主 金牛宮領主．巴蘭。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "argo", npcName: "情報販子．阿爾戈", n: 1, label: "找阿爾戈確認領主弱點", scene: "TOWN" }] }, { id: "Q2_12", title: "金牛宮的怒吼", type: "KILL_BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 2 層領主 金牛宮領主．巴蘭", dialogue: ["旁白：「巴蘭的雙錘砸碎地面，內外雙環紅圈同時亮起。」", "阿爾戈：「記住安全帶！別站在紅圈裡發呆！」"], introDialogue: ["旁白：「巴蘭的雙錘砸碎地面，內外雙環紅圈同時亮起。」", "阿爾戈：「記住安全帶！別站在紅圈裡發呆！」"], completeDialogue: ["阿爾戈：「幹得漂亮！詐騙事件也傳開了，再沒人上當。」", "阿爾戈：「我決定常駐城鎮。以後每層領主的弱點情報，300 Col，童叟無欺。」", "系統：「阿爾戈情報服務正式開啟！第 3 層傳送門開啟。」"], objectives: [{ type: "boss", floor: 2, label: "討伐第 2 層領主 金牛宮領主．巴蘭" }] }], rewardCol: 1000, rewardFlag: "argoIntel", rewardNote: "開啟阿爾戈情報功能；迷宮中繼房救援閃光細劍使並討伐領主後她正式入隊", returnKind: "argo", returnName: "情報販子．阿爾戈", returnScene: "TOWN", objectives: [{ type: "kill", id: "WASP", n: 4, label: "在野外擊敗 4 隻劇毒黃蜂" }, { type: "collect", id: "ORE_STEEL", n: 3, label: "收集 3 個精鋼礦" }, { type: "kill", id: "LIZARDMAN", n: 4, label: "在野外擊敗 4 隻重裝蜥蜴人" }, { type: "kill", id: "LIZARDMAN", n: 3, label: "擊敗 3 隻重裝蜥蜴人（詐騙首腦護衛）" }, { type: "kill", id: "LIZARDMAN", n: 3, label: "在迷宮擊敗 3 隻重裝蜥蜴人" }, { type: "kill", id: "GOLEM", n: 1, label: "擊敗迷宮魔像" }, { type: "boss", floor: 2, label: "討伐第 2 層領主 金牛宮領主．巴蘭" }] }, { floor: 3, title: "迷惘森林．精靈戰爭序曲", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", accept: "第 3 層的精靈戰爭出現異變，先找黑衣劍士討論森林迷宮的狀況，再進軍救援受困的細劍使。", acceptLines: ["情報官：「第 3 層迷霧森林傳來急報：精靈戰爭的戰線突然異變，墮落騎士大舉出沒。」", "情報官：「黑衣劍士剛從森林邊緣回來，他掌握第一手情報。先去找他討論。」", "情報官：「還有一名細劍使受困在迷宮裡。拜託了，攻略者。」"], complete: "太好了，森林的詛咒解除了！閃光細劍使決定與你組隊，接下來的前線也請多多指教！", completeLines: ["情報官：「涅里烏斯討伐成功，精靈戰爭的異變也平息了。」", "情報官：「你救下的細劍使說什麼也要跟你組隊——那可是『閃光』啊。」", "情報官：「攻略組的雙劍，現在是三劍了。」"], steps: [{ id: "Q3_1", title: "森林的異常", type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", scene: "TOWN", label: "找黑衣劍士對話", dialogue: ["黑衣劍士：「第 3 層的 NPC 分成森精靈與黑精靈兩派，正在森林裡互相廝殺。」", "黑衣劍士：「精靈戰爭是大型連續任務，但這次的戰線……不對勁。」", "黑衣劍士：「先去聽情報官怎麼說。攻略組裡，有人動了歪腦筋。」"], introDialogue: ["黑衣劍士：「第 3 層的 NPC 分成森精靈與黑精靈兩派，正在森林裡互相廝殺。」", "黑衣劍士：「精靈戰爭是大型連續任務，但這次的戰線……不對勁。」", "黑衣劍士：「先去聽情報官怎麼說。攻略組裡，有人動了歪腦筋。」"], completeDialogue: ["黑衣劍士：「NPC 也是『活著』的。別忘了這一點。」", "系統：「找攻略組情報官對話。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", n: 1, label: "找黑衣劍士對話", scene: "TOWN" }] }, { id: "Q3_2", title: "無差別攻略派", type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", label: "找攻略組情報官對話", dialogue: ["情報官：「部分玩家主張連同精靈 NPC 一起消滅，說經驗值比較高。」", "情報官：「那是捷徑，也是墮落。攻略組不能走那條路。」", "情報官：「森林裡的暗影刺客越來越多，先去清一清，保護精靈的村落。」"], introDialogue: ["情報官：「部分玩家主張連同精靈 NPC 一起消滅，說經驗值比較高。」", "情報官：「那是捷徑，也是墮落。攻略組不能走那條路。」", "情報官：「森林裡的暗影刺客越來越多，先去清一清，保護精靈的村落。」"], completeDialogue: ["情報官：「守護 NPC 的生命，也是攻略的一部分。」", "系統：「在野外擊敗 4 隻暗影刺客。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", n: 1, label: "找攻略組情報官對話", scene: "TOWN" }] }, { id: "Q3_3", title: "暗影中的殺機", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 4 隻暗影刺客", dialogue: ["旁白：「暗影刺客半透明的身影在林間閃爍，背刺快得看不清。」", "旁白：「聽風聲。殺意來臨前，森林會先安靜下來。」"], introDialogue: ["旁白：「暗影刺客半透明的身影在林間閃爍，背刺快得看不清。」", "旁白：「聽風聲。殺意來臨前，森林會先安靜下來。」"], completeDialogue: ["旁白：「刺客退去了。森林深處，傳來少女的求救聲。」", "系統：「進入迷宮，找到受困的閃光細劍使並對話。」"], objectives: [{ type: "kill", id: "ASSASSIN", n: 4, label: "在野外擊敗 4 隻暗影刺客" }] }, { id: "Q3_4", title: "林間的求救聲", type: "TALK_TO_NPC", npcKind: "storyRapier", npcName: "受困的細劍使", scene: "LABYRINTH", label: "與受困的細劍使對話", dialogue: ["細劍使：「呼……謝謝你趕來！墮落騎士把我圍在這裡，藥水快用完了。」", "細劍使：「我的細劍很快，但孤軍奮戰撐不了多久。」", "細劍使：「如果你願意出手相助，我欠你一條命。」"], introDialogue: ["細劍使：「呼……謝謝你趕來！墮落騎士把我圍在這裡，藥水快用完了。」", "細劍使：「我的細劍很快，但孤軍奮戰撐不了多久。」", "細劍使：「如果你願意出手相助，我欠你一條命。」"], completeDialogue: ["細劍使：「好，背靠背。讓他們見識一下，什麼叫閃光。」", "系統：「與細劍使聯手，在野外擊敗 4 隻暗影刺客。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "storyRapier", npcName: "受困的細劍使", n: 1, label: "與受困的細劍使對話", scene: "LABYRINTH" }] }, { id: "Q3_5", title: "並肩突圍", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 4 隻暗影刺客", dialogue: ["旁白：「細劍的連刺如流星般劃破林間的霧。」", "細劍使：「左邊交給我！你的劍，守住右邊！」"], introDialogue: ["旁白：「細劍的連刺如流星般劃破林間的霧。」", "細劍使：「左邊交給我！你的劍，守住右邊！」"], completeDialogue: ["旁白：「包圍圈被撕開了。細劍使收劍入鞘，眼神明亮。」", "系統：「進入迷宮，尋找受傷的黑精靈女騎士。」"], objectives: [{ type: "kill", id: "ASSASSIN", n: 4, label: "在野外擊敗 4 隻暗影刺客" }] }, { id: "Q3_6", title: "黑精靈的秘密", type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈女騎士", scene: "LABYRINTH", label: "與黑精靈女騎士對話", dialogue: ["黑精靈騎士：「人類的劍士……我是黑精靈騎士，奉命守護秘寶。」", "黑精靈騎士：「森精靈奪走了秘寶，還腐化了騎士衛隊。這場戰爭，是陰謀。」", "黑精靈騎士：「收集精靈符文碎片，修復我的封印護符。我便告訴你全部真相。」"], introDialogue: ["黑精靈騎士：「人類的劍士……我是黑精靈騎士，奉命守護秘寶。」", "黑精靈騎士：「森精靈奪走了秘寶，還腐化了騎士衛隊。這場戰爭，是陰謀。」", "黑精靈騎士：「收集精靈符文碎片，修復我的封印護符。我便告訴你全部真相。」"], completeDialogue: ["黑精靈騎士：「精靈的信任，不輕易給人。你是例外。」", "系統：「收集 3 個精靈符文碎片。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈女騎士", n: 1, label: "與黑精靈女騎士對話", scene: "LABYRINTH" }] }, { id: "Q3_7", title: "騎士的委託", type: "COLLECT_ITEM", npcKind: null, npcName: null, scene: "LABYRINTH", label: "收集 3 個精靈符文碎片", dialogue: ["旁白：「符文碎片散落在墮落騎士身上，閃著微弱的精靈之光。」", "旁白：「每一片碎片，都是一段被腐化的誓言。」"], introDialogue: ["旁白：「符文碎片散落在墮落騎士身上，閃著微弱的精靈之光。」", "旁白：「每一片碎片，都是一段被腐化的誓言。」"], completeDialogue: ["系統：「精靈符文碎片收集完成。」", "旁白：「護符修復了，但墮落騎士衛隊封鎖了前路。」"], objectives: [{ type: "collect", id: "MAT_ELF_RUNE", n: 3, from: "FALLEN_KNIGHT", label: "收集 3 個精靈符文碎片" }] }, { id: "Q3_8", title: "墮落騎士衛隊", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "在迷宮擊敗 3 隻墮落騎士", dialogue: ["旁白：「墮落騎士的鎧甲上爬滿藤蔓，眼中只有腐化的紅光。」", "旁白：「他們曾經是精靈的驕傲。讓他們安息吧。」"], introDialogue: ["旁白：「墮落騎士的鎧甲上爬滿藤蔓，眼中只有腐化的紅光。」", "旁白：「他們曾經是精靈的驕傲。讓他們安息吧。」"], completeDialogue: ["旁白：「封鎖線突破了。回中繼點，黑精靈騎士在等你。」", "系統：「與黑精靈女騎士對話。」"], objectives: [{ type: "kill", id: "FALLEN_KNIGHT", n: 3, label: "在迷宮擊敗 3 隻墮落騎士" }] }, { id: "Q3_9", title: "精靈的信任", type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈女騎士", scene: "LABYRINTH", label: "與黑精靈女騎士對話", dialogue: ["黑精靈騎士：「護符的光回來了。你守住了承諾。」", "黑精靈騎士：「這是精靈族的友好憑證。持此憑證，黑精靈永遠是你的盟友。」", "黑精靈騎士：「領主門前有腐化古樹的守衛。小心它的根鬚。」"], introDialogue: ["黑精靈騎士：「護符的光回來了。你守住了承諾。」", "黑精靈騎士：「這是精靈族的友好憑證。持此憑證，黑精靈永遠是你的盟友。」", "黑精靈騎士：「領主門前有腐化古樹的守衛。小心它的根鬚。」"], completeDialogue: ["黑精靈騎士：「以精靈之名，祝福你的劍。」", "系統：「擊敗鎮守領主門前的墮落騎士菁英 x2。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈女騎士", n: 1, label: "與黑精靈女騎士對話", scene: "LABYRINTH" }] }, { id: "Q3_10", title: "腐化古樹前哨", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "擊敗 2 隻墮落騎士菁英", dialogue: ["旁白：「腐化古樹的根鬚纏繞著大門，墮落騎士菁英守在門前。」", "旁白：「樹精的哀歌，從門後傳來。」"], introDialogue: ["旁白：「腐化古樹的根鬚纏繞著大門，墮落騎士菁英守在門前。」", "旁白：「樹精的哀歌，從門後傳來。」"], completeDialogue: ["旁白：「前哨清除。細劍使的訊息傳來，她在等你做戰前約定。」", "系統：「與閃光細劍使進行戰前對話。」"], objectives: [{ type: "kill", id: "FALLEN_KNIGHT", n: 2, label: "擊敗 2 隻墮落騎士菁英" }] }, { id: "Q3_11", title: "細劍使的覺悟", type: "TALK_TO_NPC", npcKind: "storyRapier", npcName: "閃光細劍使", scene: "LABYRINTH", label: "與閃光細劍使對話", dialogue: ["細劍使：「約定好了——守護 NPC 的生命，直到最後。」", "細劍使：「邪惡樹精涅里烏斯的毒霧會擴散，站位別貪。」", "細劍使：「打完這一戰，我想跟你組隊。認真的。」"], introDialogue: ["細劍使：「約定好了——守護 NPC 的生命，直到最後。」", "細劍使：「邪惡樹精涅里烏斯的毒霧會擴散，站位別貪。」", "細劍使：「打完這一戰，我想跟你組隊。認真的。」"], completeDialogue: ["細劍使：「閃光細劍，為你開路！」", "系統：「討伐第 3 層領主 邪惡樹精．涅里烏斯。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "storyRapier", npcName: "閃光細劍使", n: 1, label: "與閃光細劍使對話", scene: "LABYRINTH" }] }, { id: "Q3_12", title: "腐化樹精的哀歌", type: "KILL_BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 3 層領主 邪惡樹精．涅里烏斯", dialogue: ["旁白：「涅里烏斯的枝幹遮天蔽日，腐化的花粉如雪落下。」", "細劍使：「就是現在！跟上我的連刺！」"], introDialogue: ["旁白：「涅里烏斯的枝幹遮天蔽日，腐化的花粉如雪落下。」", "細劍使：「就是現在！跟上我的連刺！」"], completeDialogue: ["情報官：「森林的詛咒解除了！精靈戰爭的異變平息。」", "細劍使：「說好了的——從今天起，我與你組隊。閃光細劍使，參上！」", "系統：「閃光細劍使正式加入小隊！第 4 層傳送門開啟。」"], objectives: [{ type: "boss", floor: 3, label: "討伐第 3 層領主 邪惡樹精．涅里烏斯" }] }], rewardCol: 1500, rewardItem: "REVIVE_CRYSTAL_NORMAL", rewardNote: "精靈戰爭序曲完成：獲得一般復活水晶（閃光細劍使已於第2層迷宮救援解鎖）", returnKind: "squad", returnName: "攻略組情報官", returnScene: "TOWN", objectives: [{ type: "kill", id: "ASSASSIN", n: 4, label: "在野外擊敗 4 隻暗影刺客" }, { type: "kill", id: "ASSASSIN", n: 4, label: "在野外擊敗 4 隻暗影刺客" }, { type: "collect", id: "MAT_ELF_RUNE", n: 3, label: "收集 3 個精靈符文碎片" }, { type: "kill", id: "FALLEN_KNIGHT", n: 3, label: "在迷宮擊敗 3 隻墮落騎士" }, { type: "kill", id: "FALLEN_KNIGHT", n: 2, label: "擊敗 2 隻墮落騎士菁英" }, { type: "boss", floor: 3, label: "討伐第 3 層領主 邪惡樹精．涅里烏斯" }] }, { floor: 4, title: "水都羅維亞．貢多拉水戰", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", accept: "水都羅維亞的運河被水棲魔物破壞，黑精靈騎士正在城裡尋求協助，先去聽聽她的請求。", acceptLines: ["情報官：「第 4 層水都羅維亞，貢多拉運河被水棲魚人佔據，船道全斷了。」", "情報官：「黑精靈騎士基茲梅爾親自來城裡求援。她只信任實力夠格的劍士。」", "情報官：「去聽聽她的請求吧——精靈的誓約，從不輕易許下。」"], complete: "你的劍術毫不遜色於精靈族的戰士，黑精靈騎士決定以 Switch 搭檔的身分與你並肩作戰。", completeLines: ["情報官：「運河恢復通航，貢多拉又能在水都穿梭了。」", "情報官：「基茲梅爾說，你的劍值得她託付後背。」", "情報官：「精靈秘劍技與攻略組的劍，現在站在一起了。」"], steps: [{ id: "Q4_1", title: "被水淹沒的樓層", type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", label: "找攻略組情報官對話", dialogue: ["情報官：「第 4 層整座城市建在運河之上，沒有船，寸步難行。」", "情報官：「水棲魔物佔據了船道，貢多拉全停擺了。」", "情報官：「先去找克勞德，他知道造船需要什麼材料。」"], introDialogue: ["情報官：「第 4 層整座城市建在運河之上，沒有船，寸步難行。」", "情報官：「水棲魔物佔據了船道，貢多拉全停擺了。」", "情報官：「先去找克勞德，他知道造船需要什麼材料。」"], completeDialogue: ["情報官：「水都的命運，交給你了。」", "系統：「找鍛造師克勞德對話。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", n: 1, label: "找攻略組情報官對話", scene: "TOWN" }] }, { id: "Q4_2", title: "造船材料籌備", type: "TALK_TO_NPC", npcKind: "forge", npcName: "鍛造師．克勞德", scene: "TOWN", label: "找鍛造師克勞德對話", dialogue: ["克勞德：「造貢多拉需要古樹浮木，普通木頭一下水就沉。」", "克勞德：「運河岸邊全是水棲魚人，先清出一條路。」", "克勞德：「窄橋上走位受限，別被魚人拖下水。」"], introDialogue: ["克勞德：「造貢多拉需要古樹浮木，普通木頭一下水就沉。」", "克勞德：「運河岸邊全是水棲魚人，先清出一條路。」", "克勞德：「窄橋上走位受限，別被魚人拖下水。」"], completeDialogue: ["克勞德：「浮木帶回來，老子親手給你造船。」", "系統：「在野外擊敗 4 隻水棲魚人。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "forge", npcName: "鍛造師．克勞德", n: 1, label: "找鍛造師克勞德對話", scene: "TOWN" }] }, { id: "Q4_3", title: "運河岸邊激戰", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 4 隻水棲魚人", dialogue: ["旁白：「水棲魚人躍出水面，水花在陽光下閃爍。」", "旁白：「窄橋之上，退無可退。向前，就是生路。」"], introDialogue: ["旁白：「水棲魚人躍出水面，水花在陽光下閃爍。」", "旁白：「窄橋之上，退無可退。向前，就是生路。」"], completeDialogue: ["旁白：「岸邊清淨了。古樹浮木漂在水面上。」", "系統：「收集 3 個古樹浮木。」"], objectives: [{ type: "kill", id: "MERMAN", n: 4, label: "在野外擊敗 4 隻水棲魚人" }] }, { id: "Q4_4", title: "收集浮木材料", type: "COLLECT_ITEM", npcKind: null, npcName: null, scene: "FIELD", label: "收集 3 個古樹浮木", dialogue: ["旁白：「古樹浮木輕得不可思議，沼澤巨蛙守著這片水域。」", "旁白：「小心巨蛙的長舌，被拉進水裡就麻煩了。」"], introDialogue: ["旁白：「古樹浮木輕得不可思議，沼澤巨蛙守著這片水域。」", "旁白：「小心巨蛙的長舌，被拉進水裡就麻煩了。」"], completeDialogue: ["系統：「古樹浮木收集完成，貢多拉小船打造中。」", "旁白：「碼頭上，一位熟悉的身影在等你。」"], objectives: [{ type: "collect", id: "MAT_DRIFTWOOD", n: 3, from: "SWAMP_FROG", label: "收集 3 個古樹浮木" }] }, { id: "Q4_5", title: "水都黑精靈再會", type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈騎士．基茲梅爾", scene: "TOWN", label: "與黑精靈騎士．基茲梅爾對話", dialogue: ["基茲梅爾：「又見面了，攻略者。我是黑精靈騎士基茲梅爾，守護水都運河。」", "基茲梅爾：「森精靈正與水棲魔物勾結，海馬領主維斯格盤踞迷宮深處。」", "基茲梅爾：「沼澤巨蛙封鎖了水道。先擊退牠們，我再與你商量總攻。」"], introDialogue: ["基茲梅爾：「又見面了，攻略者。我是黑精靈騎士基茲梅爾，守護水都運河。」", "基茲梅爾：「森精靈正與水棲魔物勾結，海馬領主維斯格盤踞迷宮深處。」", "基茲梅爾：「沼澤巨蛙封鎖了水道。先擊退牠們，我再與你商量總攻。」"], completeDialogue: ["基茲梅爾：「你的劍，我在第 3 層就認可了。」", "系統：「在野外擊敗 4 隻沼澤巨蛙。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈騎士．基茲梅爾", n: 1, label: "與黑精靈騎士．基茲梅爾對話", scene: "TOWN" }] }, { id: "Q4_6", title: "沼澤巨蛙伏擊", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 4 隻沼澤巨蛙", dialogue: ["旁白：「沼澤巨蛙的長舌破空而來，目標是你的腳踝。」", "旁白：「被拉過去之前，先斬斷它的舌頭——用劍技。」"], introDialogue: ["旁白：「沼澤巨蛙的長舌破空而來，目標是你的腳踝。」", "旁白：「被拉過去之前，先斬斷它的舌頭——用劍技。」"], completeDialogue: ["旁白：「水道通了。水下迷宮的入口，露了出來。」", "系統：「深入迷宮，擊敗 4 隻沼澤巨蛙巡邏隊。」"], objectives: [{ type: "kill", id: "SWAMP_FROG", n: 4, label: "在野外擊敗 4 隻沼澤巨蛙" }] }, { id: "Q4_7", title: "水閘控制室", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "在迷宮擊敗 4 隻沼澤巨蛙", dialogue: ["旁白：「水下迷宮陰冷潮濕，水閘控制室就在深處。」", "旁白：「巡邏的巨蛙在積水裡潛伏，眼睛露出水面。」"], introDialogue: ["旁白：「水下迷宮陰冷潮濕，水閘控制室就在深處。」", "旁白：「巡邏的巨蛙在積水裡潛伏，眼睛露出水面。」"], completeDialogue: ["旁白：「控制室奪回了，但水閘的鑰匙在菁英怪身上。」", "系統：「擊敗迷宮菁英沼澤巨蛙 x2，奪回航道鑰匙。」"], objectives: [{ type: "kill", id: "SWAMP_FROG", n: 4, label: "在迷宮擊敗 4 隻沼澤巨蛙" }] }, { id: "Q4_8", title: "奪回航道鑰匙", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "擊敗 2 隻菁英沼澤巨蛙", dialogue: ["旁白：「菁英巨蛙的體型是普通巨蛙的兩倍，長舌帶著毒液。」", "旁白：「航道鑰匙就掛在它的脖子上。」"], introDialogue: ["旁白：「菁英巨蛙的體型是普通巨蛙的兩倍，長舌帶著毒液。」", "旁白：「航道鑰匙就掛在它的脖子上。」"], completeDialogue: ["系統：「航道鑰匙入手！中心運河的水閘開啟了。」", "旁白：「回碼頭，基茲梅爾的貢多拉已經備好。」"], objectives: [{ type: "kill", id: "SWAMP_FROG", n: 2, label: "擊敗 2 隻菁英沼澤巨蛙" }] }, { id: "Q4_9", title: "運河護航作戰", type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈騎士．基茲梅爾", scene: "TOWN", label: "與基茲梅爾對話", dialogue: ["基茲梅爾：「貢多拉備好了。我們直搗海馬領主的巢穴。」", "基茲梅爾：「領主房前有海馬親衛兵，數量不少。」", "基茲梅爾：「把後背交給我。精靈的誓約，絕不背叛。」"], introDialogue: ["基茲梅爾：「貢多拉備好了。我們直搗海馬領主的巢穴。」", "基茲梅爾：「領主房前有海馬親衛兵，數量不少。」", "基茲梅爾：「把後背交給我。精靈的誓約，絕不背叛。」"], completeDialogue: ["基茲梅爾：「出發。水都的運河，今日奪回。」", "系統：「擊敗 3 隻水棲魚人親衛兵。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈騎士．基茲梅爾", n: 1, label: "與基茲梅爾對話", scene: "TOWN" }] }, { id: "Q4_10", title: "深淵親衛隊", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "擊敗 3 隻水棲魚人親衛兵", dialogue: ["旁白：「海馬親衛兵躍上貢多拉，魚叉閃著寒光。」", "旁白：「船身搖晃，站穩——這是水上的戰場。」"], introDialogue: ["旁白：「海馬親衛兵躍上貢多拉，魚叉閃著寒光。」", "旁白：「船身搖晃，站穩——這是水上的戰場。」"], completeDialogue: ["旁白：「親衛隊退去了。領主房的大門，近在眼前。」", "系統：「戰前與基茲梅爾對話，學習連攜劍技。」"], objectives: [{ type: "kill", id: "MERMAN", n: 3, label: "擊敗 3 隻水棲魚人親衛兵" }] }, { id: "Q4_11", title: "秘劍傳授", type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈騎士．基茲梅爾", scene: "TOWN", label: "與基茲梅爾對話", dialogue: ["基茲梅爾：「聽好，暗黑精靈連攜劍技的要領：Switch 的瞬間，全屬性提升。」", "基茲梅爾：「維斯格的水柱有地面預警，海浪推擠時貼近內環。」", "基茲梅爾：「狂暴衝鋒後有硬直。那一刻，我們一起斬。」"], introDialogue: ["基茲梅爾：「聽好，暗黑精靈連攜劍技的要領：Switch 的瞬間，全屬性提升。」", "基茲梅爾：「維斯格的水柱有地面預警，海浪推擠時貼近內環。」", "基茲梅爾：「狂暴衝鋒後有硬直。那一刻，我們一起斬。」"], completeDialogue: ["基茲梅爾：「以精靈之名——這一劍，為水都而斬！」", "系統：「討伐第 4 層領主 海馬領主．維斯格。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "storyElf", npcName: "黑精靈騎士．基茲梅爾", n: 1, label: "與基茲梅爾對話", scene: "TOWN" }] }, { id: "Q4_12", title: "深海霸主維斯格", type: "KILL_BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 4 層領主 海馬領主．維斯格", dialogue: ["旁白：「維斯格掀起巨浪，水柱在領主房裡沖天而起。」", "基茲梅爾：「Switch！現在！」"], introDialogue: ["旁白：「維斯格掀起巨浪，水柱在領主房裡沖天而起。」", "基茲梅爾：「Switch！現在！」"], completeDialogue: ["情報官：「運河恢復通航，貢多拉又能在水都穿梭了。」", "基茲梅爾：「你的劍值得我託付後背。黑精靈騎士，正式與你並肩作戰。」", "系統：「黑精靈騎士解鎖入隊！第 5 層傳送門開啟。」"], objectives: [{ type: "boss", floor: 4, label: "討伐第 4 層領主 海馬領主．維斯格" }] }], rewardCol: 2200, rewardChar: "DARK_ELF_KNIGHT", rewardNote: "解鎖夥伴 黑精靈騎士（Switch 暗黑精靈斬＋全屬性 +15%）", returnKind: "squad", returnName: "攻略組情報官", returnScene: "TOWN", objectives: [{ type: "kill", id: "MERMAN", n: 4, label: "在野外擊敗 4 隻水棲魚人" }, { type: "collect", id: "MAT_DRIFTWOOD", n: 3, label: "收集 3 個古樹浮木" }, { type: "kill", id: "SWAMP_FROG", n: 4, label: "在野外擊敗 4 隻沼澤巨蛙" }, { type: "kill", id: "SWAMP_FROG", n: 4, label: "在迷宮擊敗 4 隻沼澤巨蛙" }, { type: "kill", id: "SWAMP_FROG", n: 2, label: "擊敗 2 隻菁英沼澤巨蛙" }, { type: "kill", id: "MERMAN", n: 3, label: "擊敗 3 隻水棲魚人親衛兵" }, { type: "boss", floor: 4, label: "討伐第 4 層領主 海馬領主．維斯格" }] }, { floor: 5, title: "遺跡都市．勇氣之旗與雙刀流", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", accept: "遺跡都市的詛咒幽靈只怕發光劍技，黑衣劍士在等你商量奪取「勇氣之旗」的計畫。", acceptLines: ["情報官：「第 5 層遺跡都市，夜間有詛咒幽靈出沒，普通攻擊幾乎無效。」", "情報官：「黑衣劍士盯上了領主守護的『勇氣之旗』，說要在其他公會之前奪下。」", "情報官：「去找他商量計畫吧。這一層的夜晚，不屬於活人。」"], complete: "在生死關頭，黑衣劍士突破了系統限制——「雙刀流」覺醒了！", completeLines: ["情報官：「福斯庫魯斯倒下了，勇氣之旗也奪回來了。」", "情報官：「但更驚人的是——黑衣劍士在絕境中使出了雙刀流。」", "情報官：「那不是系統給的劍技。是他自己突破的。」"], steps: [{ id: "Q5_1", title: "幽暗的遺跡都市", type: "TALK_TO_NPC", npcKind: "argo", npcName: "情報販子．阿爾戈", scene: "TOWN", label: "找阿爾戈對話", dialogue: ["阿爾戈：「第 5 層終年黃昏，遺跡都市裡全是亡靈。」", "阿爾戈：「更麻煩的是，兩大玩家公會為了搶怪，鬧起了內鬨。」", "阿爾戈：「黑衣劍士在等你。幽靈的打法，他最清楚。」"], introDialogue: ["阿爾戈：「第 5 層終年黃昏，遺跡都市裡全是亡靈。」", "阿爾戈：「更麻煩的是，兩大玩家公會為了搶怪，鬧起了內鬨。」", "阿爾戈：「黑衣劍士在等你。幽靈的打法，他最清楚。」"], completeDialogue: ["阿爾戈：「情報費這次打折，畢竟這一層真的危險。」", "系統：「找黑衣劍士對話。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "argo", npcName: "情報販子．阿爾戈", n: 1, label: "找阿爾戈對話", scene: "TOWN" }] }, { id: "Q5_2", title: "亡靈的詛咒", type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", scene: "TOWN", label: "找黑衣劍士對話", dialogue: ["黑衣劍士：「警告你：遺跡裡的幽靈免疫普通物理攻擊。」", "黑衣劍士：「必須用發光的劍技斬擊，普通揮劍只會穿過去。」", "黑衣劍士：「去野外試試。掌握劍技冷卻，就是掌握生死。」"], introDialogue: ["黑衣劍士：「警告你：遺跡裡的幽靈免疫普通物理攻擊。」", "黑衣劍士：「必須用發光的劍技斬擊，普通揮劍只會穿過去。」", "黑衣劍士：「去野外試試。掌握劍技冷卻，就是掌握生死。」"], completeDialogue: ["黑衣劍士：「記住——光，是亡靈唯一的弱點。」", "系統：「在野外擊敗 4 隻詛咒幽靈。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", n: 1, label: "找黑衣劍士對話", scene: "TOWN" }] }, { id: "Q5_3", title: "初試靈體淨化", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 4 隻詛咒幽靈", dialogue: ["旁白：「詛咒幽靈的哀嚎在廢墟間迴盪，普通攻擊穿身而過。」", "旁白：「劍技的光芒亮起時，幽靈發出了真正的慘叫。」"], introDialogue: ["旁白：「詛咒幽靈的哀嚎在廢墟間迴盪，普通攻擊穿身而過。」", "旁白：「劍技的光芒亮起時，幽靈發出了真正的慘叫。」"], completeDialogue: ["旁白：「幽靈消散了。城裡傳來公會衝突的消息。」", "系統：「回城找情報官對話。」"], objectives: [{ type: "kill", id: "CURSED_GHOST", n: 4, label: "在野外擊敗 4 隻詛咒幽靈" }] }, { id: "Q5_4", title: "公會衝突調解", type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", label: "找攻略組情報官對話", dialogue: ["情報官：「兩大公會打算在迷宮寶藏室火拚，搶奪『勇氣之旗』。」", "情報官：「那面旗是攻略組的象徵，絕不能落入惡意公會手裡。」", "情報官：「先突破外圍的遺跡石像鬼防線，再潛入地下墓穴。」"], introDialogue: ["情報官：「兩大公會打算在迷宮寶藏室火拚，搶奪『勇氣之旗』。」", "情報官：「那面旗是攻略組的象徵，絕不能落入惡意公會手裡。」", "情報官：「先突破外圍的遺跡石像鬼防線，再潛入地下墓穴。」"], completeDialogue: ["情報官：「玩家之間的刀，比怪物的爪更可怕。小心。」", "系統：「在野外擊敗 4 隻遺跡石像鬼。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", n: 1, label: "找攻略組情報官對話", scene: "TOWN" }] }, { id: "Q5_5", title: "遺跡石像鬼", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "FIELD", label: "在野外擊敗 4 隻遺跡石像鬼", dialogue: ["旁白：「遺跡石像鬼從斷柱上俯衝而下，石翼帶起狂風。」", "旁白：「外圍防線不破，墓穴就進不去。」"], introDialogue: ["旁白：「遺跡石像鬼從斷柱上俯衝而下，石翼帶起狂風。」", "旁白：「外圍防線不破，墓穴就進不去。」"], completeDialogue: ["旁白：「石像鬼碎了一地。聖光結晶在廢墟中閃爍。」", "系統：「收集 3 個聖光結晶。」"], objectives: [{ type: "kill", id: "GARGOYLE", n: 4, label: "在野外擊敗 4 隻遺跡石像鬼" }] }, { id: "Q5_6", title: "收集聖光結晶", type: "COLLECT_ITEM", npcKind: null, npcName: null, scene: "FIELD", label: "收集 3 個聖光結晶", dialogue: ["旁白：「聖光結晶能強化武器對亡靈的破防效果。」", "旁白：「幽靈守著結晶——用劍技，斬開一條路。」"], introDialogue: ["旁白：「聖光結晶能強化武器對亡靈的破防效果。」", "旁白：「幽靈守著結晶——用劍技，斬開一條路。」"], completeDialogue: ["系統：「聖光結晶收集完成，武器泛起微光。」", "旁白：「地下墓穴的入口，就在前方。」"], objectives: [{ type: "collect", id: "MAT_HOLY_CRYSTAL", n: 3, from: "CURSED_GHOST", label: "收集 3 個聖光結晶" }] }, { id: "Q5_7", title: "潛入地下墓穴", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "在迷宮擊敗 4 隻詛咒幽靈", dialogue: ["旁白：「地下墓穴的走廊昏暗無光，亡靈的低語無處不在。」", "旁白：「寶藏室就在深處，惡意公會也在趕來的路上。」"], introDialogue: ["旁白：「地下墓穴的走廊昏暗無光，亡靈的低語無處不在。」", "旁白：「寶藏室就在深處，惡意公會也在趕來的路上。」"], completeDialogue: ["旁白：「走廊清淨了。寶藏室的大門，虛掩著。」", "系統：「擊敗遺跡石像鬼，取得勇氣之旗。」"], objectives: [{ type: "kill", id: "CURSED_GHOST", n: 4, label: "在迷宮擊敗 4 隻詛咒幽靈" }] }, { id: "Q5_8", title: "搶先奪旗行動", type: "COLLECT_ITEM", npcKind: null, npcName: null, scene: "LABYRINTH", label: "取得勇氣之旗（擊敗守護石像鬼）", dialogue: ["旁白：「寶藏室中央，勇氣之旗靜靜佇立，守護石像鬼睜開了眼睛。」", "旁白：「趕在惡意公會之前——奪旗！」"], introDialogue: ["旁白：「寶藏室中央，勇氣之旗靜靜佇立，守護石像鬼睜開了眼睛。」", "旁白：「趕在惡意公會之前——奪旗！」"], completeDialogue: ["系統：「勇氣之旗入手！攻略組的象徵，守住了。」", "旁白：「身後傳來腳步聲。紅名公會的先鋒，到了。」"], objectives: [{ type: "collect", id: "MAT_COURAGE_FLAG", n: 1, from: "GARGOYLE", label: "取得勇氣之旗（擊敗守護石像鬼）" }] }, { id: "Q5_9", title: "惡意伏擊者", type: "KILL_MONSTER", npcKind: null, npcName: null, scene: "LABYRINTH", label: "擊敗 2 隻遺跡石像鬼（紅名先鋒的魔物）", dialogue: ["旁白：「紅名公會先鋒驅使著石像鬼，堵住了退路。」", "旁白：「想搶旗？先問過我的劍。」"], introDialogue: ["旁白：「紅名公會先鋒驅使著石像鬼，堵住了退路。」", "旁白：「想搶旗？先問過我的劍。」"], completeDialogue: ["旁白：「伏擊者退去了。領主大門後，傳來恐怖的震動。」", "系統：「回城與情報官對話，確認領主情報。」"], objectives: [{ type: "kill", id: "GARGOYLE", n: 2, label: "擊敗 2 隻遺跡石像鬼（紅名先鋒的魔物）" }] }, { id: "Q5_10", title: "巨像的甦醒", type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", label: "找攻略組情報官對話", dialogue: ["情報官：「細劍使傳來訊息：領主大門後的震動越來越強。」", "情報官：「虛空巨像福斯庫魯斯，落石與地震波都是範圍攻擊。」", "情報官：「黑衣劍士的狀態有點奇怪……他說技能欄出現了新東西。」"], introDialogue: ["情報官：「細劍使傳來訊息：領主大門後的震動越來越強。」", "情報官：「虛空巨像福斯庫魯斯，落石與地震波都是範圍攻擊。」", "情報官：「黑衣劍士的狀態有點奇怪……他說技能欄出現了新東西。」"], completeDialogue: ["情報官：「這一戰，可能是攻略組的轉捩點。」", "系統：「戰前與黑衣劍士對話。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "squad", npcName: "攻略組情報官", n: 1, label: "找攻略組情報官對話", scene: "TOWN" }] }, { id: "Q5_11", title: "絕境的覺悟", type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", scene: "TOWN", label: "與黑衣劍士對話", dialogue: ["黑衣劍士：「我的技能欄裡，出現了一個神秘的新技能槽。」", "黑衣劍士：「系統沒有說明。好像……有什麼東西在等我突破。」", "黑衣劍士：「福斯庫魯斯的攻擊範圍很大。跟緊我，別掉隊。」", "黑衣劍士：「這一戰，我會守護所有人。」"], introDialogue: ["黑衣劍士：「我的技能欄裡，出現了一個神秘的新技能槽。」", "黑衣劍士：「系統沒有說明。好像……有什麼東西在等我突破。」", "黑衣劍士：「福斯庫魯斯的攻擊範圍很大。跟緊我，別掉隊。」", "黑衣劍士：「這一戰，我會守護所有人。」"], completeDialogue: ["黑衣劍士：「走吧。絕境之中，才有覺悟。」", "系統：「討伐第 5 層領主 虛空巨像．福斯庫魯斯。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", n: 1, label: "與黑衣劍士對話", scene: "TOWN" }] }, { id: "Q5_12", title: "虛空巨像崩塌", type: "KILL_BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 5 層領主 虛空巨像．福斯庫魯斯", dialogue: ["旁白：「福斯庫魯斯的巨拳砸碎地面，落石如雨。」", "黑衣劍士：「還沒完……我的劍，還能更快！」"], introDialogue: ["旁白：「福斯庫魯斯的巨拳砸碎地面，落石如雨。」", "黑衣劍士：「還沒完……我的劍，還能更快！」"], completeDialogue: ["旁白：「絕境之中，黑衣劍士的左手握住了第二把劍——雙刀流，覺醒！」", "情報官：「12 連斬奧義……那不是系統給的劍技，是他自己突破的！」", "系統：「雙刀流奧義解鎖（T 奧義 12 連斬）！第 6 層傳送門開啟。」"], objectives: [{ type: "boss", floor: 5, label: "討伐第 5 層領主 虛空巨像．福斯庫魯斯" }] }], rewardCol: 3000, rewardFlag: "dualBlades", rewardNote: "解鎖黑衣劍士「雙刀流奧義」（T 奧義 8→12 連斬）", returnKind: "squad", returnName: "攻略組情報官", returnScene: "TOWN", objectives: [{ type: "kill", id: "CURSED_GHOST", n: 4, label: "在野外擊敗 4 隻詛咒幽靈" }, { type: "kill", id: "GARGOYLE", n: 4, label: "在野外擊敗 4 隻遺跡石像鬼" }, { type: "collect", id: "MAT_HOLY_CRYSTAL", n: 3, label: "收集 3 個聖光結晶" }, { type: "kill", id: "CURSED_GHOST", n: 4, label: "在迷宮擊敗 4 隻詛咒幽靈" }, { type: "collect", id: "MAT_COURAGE_FLAG", n: 1, label: "取得勇氣之旗（擊敗守護石像鬼）" }, { type: "kill", id: "GARGOYLE", n: 2, label: "擊敗 2 隻遺跡石像鬼（紅名先鋒的魔物）" }, { type: "boss", floor: 5, label: "討伐第 5 層領主 虛空巨像．福斯庫魯斯" }] }, { floor: 6, title: "機關之城與紅名陷阱", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", accept: "機關之城混進了紅名伏擊者，先向阿爾戈打聽他們的埋伏位置，再進城清剿。", acceptLines: ["情報官：「第 6 層機關之城傳出壞消息：專門襲擊攻略組的紅名玩家混進去了。」", "情報官：「阿爾戈掌握了伏擊者的情報。先去找她，別一頭撞進陷阱。」", "情報官：「還有一位重裝巨斧使在迷宮裡孤軍奮戰，順路支援他。」"], complete: "痛快！紅名陷阱被清剿，重裝巨斧使決定加入隊伍，鐵匠鋪也研究出新的附魔技術。", completeLines: ["情報官：「紅名伏擊者全數清剿，機關之城安全了。」", "情報官：「那位巨斧使說，有你在背後輸出太可靠，決定加入我們。」", "情報官：「攻略組的盾與劍，越來越完整了。」"], steps: [{ id: "Q6_1", title: "紅名伏擊者的情報", type: "TALK_TO_NPC", npcKind: "argo", npcName: "情報販子．阿爾戈", scene: "TOWN", label: "與情報販子．阿爾戈對話", dialogue: ["阿爾戈：「紅名伏擊者？嘿嘿，你問對人了。他們專挑攻略組落單時下手。」", "阿爾戈：「機關之城的齒輪迴廊是他們的獵場，至少有 3 個傢伙埋伏著。」", "阿爾戈：「記住：紅名玩家不會跟你講武德。先下手，別猶豫。」", "阿爾戈：「活著回來，情報費給你打八折。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "argo", npcName: "情報販子．阿爾戈", n: 1, label: "與情報販子．阿爾戈對話", scene: "TOWN" }] }, { id: "Q6_2", title: "清剿伏擊者", type: "COMBAT", npcKind: null, npcName: null, scene: "FIELD", label: "擊敗 3 名紅名伏擊者", dialogue: [], objectives: [{ type: "kill", id: "RED_AMBUSHER", n: 3, label: "擊敗紅名伏擊者" }] }, { id: "Q6_3", title: "第 6 層領主討伐", type: "BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 6 層領主 雙頭魔像．布拉格", dialogue: [], objectives: [{ type: "boss", floor: 6, label: "討伐第 6 層領主 雙頭魔像．布拉格" }] }], rewardCol: 4000, rewardChar: "AGIL_AXE", rewardNote: "解鎖夥伴 重裝巨斧使（艾基爾型）", returnKind: "squad", returnName: "攻略組情報官", returnScene: "TOWN", objectives: [{ type: "kill", id: "RED_AMBUSHER", n: 3, label: "擊敗紅名伏擊者" }, { type: "boss", floor: 6, label: "討伐第 6 層領主 雙頭魔像．布拉格" }] }, { floor: 7, title: "生死賭局的殘酷真相", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", accept: "【最高警戒】第 7 層起永久陣亡。先找武具商巴爾特確認裝備，再進地下鬥技場測試實力。", acceptLines: ["情報官：「【最高警戒】從第 7 層地下鬥技場開始，安全保護協議徹底解除。」", "情報官：「出戰隊長 HP 歸零將會『永久陣亡』。這不是演習。」", "情報官：「先去找巴爾特把裝備確認到最好，再進鬥技場。」"], complete: "不愧是前線主力！鬥技場並肩作戰的紅髮太刀使決定加入隊伍。", completeLines: ["情報官：「獅子王納賈討伐成功。你在永久陣亡的規則下活下來了。」", "情報官：「那位紅髮太刀使說，跟你並肩作戰最痛快，決定入隊。」", "情報官：「從這層開始，每一場勝利都是真的。」"], steps: [{ id: "Q7_1", title: "決戰前的裝備確認", type: "TALK_TO_NPC", npcKind: "shopEquip", npcName: "武具商．巴爾特", scene: "TOWN", label: "與武具商．巴爾特對話", dialogue: ["巴爾特：「第 7 層……永久陣亡。老子賣了這麼久裝備，第一次手抖。」", "巴爾特：「鬥技場的角鬥士不是野怪，是被系統逼瘋的戰士。別留手。」", "巴爾特：「備用防具、藥水、水晶，全部帶滿。錢不夠就先欠著。」", "巴爾特：「活著回來請我喝酒。說好了。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "shopEquip", npcName: "武具商．巴爾特", n: 1, label: "與武具商．巴爾特對話", scene: "TOWN" }] }, { id: "Q7_2", title: "鬥技場試煉", type: "COMBAT", npcKind: null, npcName: null, scene: "FIELD", label: "擊敗 5 名鬥技場角鬥士", dialogue: [], objectives: [{ type: "kill", id: "GLADIATOR", n: 5, label: "擊敗鬥技場角鬥士" }] }, { id: "Q7_3", title: "第 7 層領主討伐", type: "BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 7 層領主 獅子王領主．納賈", dialogue: [], objectives: [{ type: "boss", floor: 7, label: "討伐第 7 層領主 獅子王領主．納賈" }] }], rewardCol: 5000, rewardChar: "KLEIN_KATANA", rewardNote: "解鎖夥伴 紅髮太刀使（克萊因型，Switch 火炎太刀範圍斬）", returnKind: "squad", returnName: "攻略組情報官", returnScene: "TOWN", objectives: [{ type: "kill", id: "GLADIATOR", n: 5, label: "擊敗鬥技場角鬥士" }, { type: "boss", floor: 7, label: "討伐第 7 層領主 獅子王領主．納賈" }] }, { floor: 8, title: "暴風雪中的小龍夥伴", npcKind: "squad", npcName: "攻略組情報官", scene: "TOWN", accept: "冰雪凍原有馴獸使少女與小龍走散，先找道具商希爾薇準備禦寒與解毒物資，再出發救援。", acceptLines: ["情報官：「第 8 層冰雪凍原，暴風雪中傳來求救訊號——馴獸使少女和小龍走散了。」", "情報官：「冰霜狼群正在追她。出發前先找希爾薇備妥物資，凍原不等人。」", "情報官：「冰面很滑，移動時小心慣性。去吧。」"], complete: "太好了，小龍平安無事！馴獸使少女決定與你一起旅行。", completeLines: ["情報官：「寒冰女王芙蕾雅討伐成功，暴風雪停了。」", "情報官：「小龍平安回到少女身邊，她說要跟你一起旅行。」", "情報官：「攻略組又多了一位夥伴，和一隻小龍。」"], steps: [{ id: "Q8_1", title: "凍原物資準備", type: "TALK_TO_NPC", npcKind: "shopItem", npcName: "道具商．希爾薇", scene: "TOWN", label: "與道具商．希爾薇對話", dialogue: ["希爾薇：「去凍原救人？先把禦寒藥水和解毒劑帶滿，那邊的寒氣會侵蝕體力。」", "希爾薇：「冰面地磚很滑，跑太快會煞不住——這是前線玩家用命換來的情報。」", "希爾薇：「聽說那女孩的小龍能噴火回血。救下她，你們會是很棒的搭檔。」", "希爾薇：「快去吧，暴風雪不等人。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "shopItem", npcName: "道具商．希爾薇", n: 1, label: "與道具商．希爾薇對話", scene: "TOWN" }] }, { id: "Q8_2", title: "擊退冰霜狼群", type: "COMBAT", npcKind: null, npcName: null, scene: "FIELD", label: "擊敗 5 隻冰霜狼", dialogue: [], objectives: [{ type: "kill", id: "FROST_WOLF", n: 5, label: "擊敗冰霜狼群" }] }, { id: "Q8_3", title: "第 8 層領主討伐", type: "BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 8 層領主 寒冰女王．芙蕾雅", dialogue: [], objectives: [{ type: "boss", floor: 8, label: "討伐第 8 層領主 寒冰女王．芙蕾雅" }] }], rewardCol: 6500, rewardChar: "SILICA_TAMER", rewardNote: "解鎖夥伴 馴獸使少女（西莉卡型，Switch 小龍噴火持續回血）", returnKind: "squad", returnName: "攻略組情報官", returnScene: "TOWN", objectives: [{ type: "kill", id: "FROST_WOLF", n: 5, label: "擊敗冰霜狼群" }, { type: "boss", floor: 8, label: "討伐第 8 層領主 寒冰女王．芙蕾雅" }] }, { floor: 9, title: "精靈戰爭的最終決斷", npcKind: "questElf9", npcName: "黑精靈騎士", scene: "TOWN", accept: "精靈戰爭的終點到了。雙子精靈騎士擁有互相復活的羈絆，先與黑衣劍士商量戰術。", acceptLines: ["基茲梅爾：「這就是精靈戰爭的終點了，攻略者。」", "基茲梅爾：「守在祭壇前的雙子精靈騎士擁有互相復活的羈絆，必須在 10 秒內先後擊倒。」", "基茲梅爾：「先去與黑衣劍士商量戰術。雙劍的配合，是破局的關鍵。」"], complete: "精靈戰爭畫下句點，祭壇中的聖潔細劍正式認可你為主人。", completeLines: ["基茲梅爾：「雙子騎士倒下了……精靈戰爭，終於結束了。」", "基茲梅爾：「祭壇中的聖劍選擇了你。聖潔細劍，現在是你的了。」", "基茲梅爾：「帶著精靈的祝福，走向最後一層吧。」"], steps: [{ id: "Q9_1", title: "雙子騎士戰術會議", type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", scene: "TOWN", label: "與黑衣劍士對話", dialogue: ["黑衣劍士：「雙子精靈騎士艾爾與諾亞——擊倒一人，另一人會在 10 秒後把他復活。」", "黑衣劍士：「戰術很簡單：把兩人的血量壓到極限，然後同時收尾。」", "黑衣劍士：「我的雙刀流負責一邊，你的劍負責另一邊。別失手。」", "黑衣劍士：「祭壇上那把黑白雙聖劍……這一戰後，就會認主了。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", n: 1, label: "與黑衣劍士對話", scene: "TOWN" }] }, { id: "Q9_2", title: "第 9 層領主討伐", type: "BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 9 層雙子領主 雙子精靈騎士．艾爾與諾亞", dialogue: [], objectives: [{ type: "boss", floor: 9, label: "討伐第 9 層雙子領主 雙子精靈騎士．艾爾與諾亞" }] }], rewardCol: 8000, rewardItem: "DROP_F9_PURPLE_ACCESSORY", rewardNote: "獲得 F9 精煉秘銀徽章；聖潔細劍由 F9 領主擊殺單一來源給予，強化上限開放至 +15", returnKind: "questElf9", returnName: "黑精靈騎士", returnScene: "TOWN", objectives: [{ type: "boss", floor: 9, label: "討伐第 9 層雙子領主 雙子精靈騎士．艾爾與諾亞" }] }, { floor: 10, title: "和風古都．百鬼夜行終戰", npcKind: "squad", npcName: "全體攻略組夥伴", scene: "TOWN", accept: "前方是第 10 層和風古都，妖刀將軍．雷光是前十層最後的高牆。先與黑衣劍士做最後的約定。", acceptLines: ["情報官：「大家都在這裡了！第 10 層和風古都櫻花城，妖刀將軍．雷光守在最後。」", "情報官：「這是前十層攻略的最後一道高牆。全員拔劍，準備總攻擊！」", "情報官：「黑衣劍士在櫻花樹下等你。去做最後的約定吧。」"], complete: "我們做到了！前十層制霸達成！艾恩葛朗特的天空正為你降下櫻花雨！", completeLines: ["情報官：「妖刀將軍．雷光討伐成功——前十層，制霸達成！」", "情報官：「櫻花雨中，所有人都在喊你的名字。」", "情報官：「《前線攻略組英雄》——這個稱號，你當之無愧。」"], steps: [{ id: "Q10_1", title: "櫻花樹下的約定", type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", scene: "TOWN", label: "與黑衣劍士對話", dialogue: ["黑衣劍士：「從第 1 層的封弊者流言，到這裡的櫻花城……我們走了很遠。」", "黑衣劍士：「妖刀將軍雷光的刀，快得像閃電。跟緊我的雙刀。」", "黑衣劍士：「約好了——這一戰，誰都不許死。」", "黑衣劍士：「打完這場，我們一起看櫻花雨。」"], objectives: [{ type: "TALK_TO_NPC", npcKind: "questBlack", npcName: "黑衣劍士", n: 1, label: "與黑衣劍士對話", scene: "TOWN" }] }, { id: "Q10_2", title: "第 10 層領主討伐", type: "BOSS", npcKind: null, npcName: null, scene: "LABYRINTH", label: "討伐第 10 層最終領主 妖刀將軍．雷光", dialogue: [], objectives: [{ type: "boss", floor: 10, label: "討伐第 10 層最終領主 妖刀將軍．雷光" }] }], rewardCol: 20000, rewardFlag: "heroTitle", rewardNote: "櫻花雨特效＋《前線攻略組英雄》稱號＋無限深淵自由挑戰模式", returnKind: "squad", returnName: "全體攻略組夥伴", returnScene: "TOWN", objectives: [{ type: "boss", floor: 10, label: "討伐第 10 層最終領主 妖刀將軍．雷光" }] }];
Object.assign(ITEM_CONFIG, {
  MAT_ELF_RUNE: { id: "MAT_ELF_RUNE", name: "精靈符文碎片", price: 60, sellPrice: 20 },
  MAT_DRIFTWOOD: { id: "MAT_DRIFTWOOD", name: "古樹浮木", price: 80, sellPrice: 25 },
  MAT_HOLY_CRYSTAL: { id: "MAT_HOLY_CRYSTAL", name: "聖光結晶", price: 150, sellPrice: 50 },
  MAT_COURAGE_FLAG: { id: "MAT_COURAGE_FLAG", name: "勇氣之旗", price: 0, undroppable: true },
  MAT_RED_BADGE: { id: "MAT_RED_BADGE", name: "紅名公會徽章碎片", price: 0, undroppable: true },
  MAT_BLUE_FEATHER: { id: "MAT_BLUE_FEATHER", name: "藍色羽翼羽毛", price: 0, undroppable: true },
  MAT_ICE_KEY: { id: "MAT_ICE_KEY", name: "寒冰封印鑰匙", price: 0, undroppable: true },
  MAT_ELF_EMBLEM: { id: "MAT_ELF_EMBLEM", name: "古代精靈徽記", price: 0, undroppable: true }
});
var STORY_LOG_CONFIG = { batch: 3, build: "Build 6-0", chaptersPerFloor: 12, totalChapters: 170, expandedFloors: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], pendingFloors: [], pendingNote: "" };
function mergeStoryChapters(extra) {
  if (!Array.isArray(extra))
    return 0;
  let merged = 0;
  for (const eq of extra) {
    const q = MAIN_QUESTS.find((x) => x.floor === eq.floor);
    if (q && Array.isArray(eq.steps) && eq.steps.length === 12) {
      q.steps = eq.steps;
      if (eq.title)
        q.title = eq.title;
      q.objectives = eq.steps.flatMap((st) => st.objectives.filter((o) => o.type !== "TALK_TO_NPC"));
      merged++;
    }
  }
  return merged;
}
mergeStoryChapters(MAIN_QUESTS_F6_10);
Object.assign(FLOOR_CONFIG, FLOOR_CONFIG_F11_20);
Object.assign(MONSTER_CONFIG, MONSTERS_F11_20);
Object.assign(BOSS_CONFIG, BOSSES_F11_20);
Object.assign(ITEM_CONFIG, ITEMS_F11_20);
Object.assign(BOSS_DROPS, BOSS_DROPS_F11_20);
Object.assign(ARGO_QUEST_CONFIG.materialByFloor, ARGO_MATERIALS_F11_20);
for (const _q of MAIN_QUESTS_F11_20)
  if (!MAIN_QUESTS.find((x) => x.floor === _q.floor))
    MAIN_QUESTS.push(_q);
MAIN_QUESTS.sort((a, b) => a.floor - b.floor);
var CHAT_CONFIG = { maxLen: 80, gmCode: "iloveMTK" };
var KAYABA_GUIDE_STEPS = [
  { kind: "shopItem", title: "道具商．希爾薇", text: "茅場晶彥：「這裡是道具商。回復藥水與轉移水晶，是你在艾恩葛朗特活下去的命脈。」" },
  { kind: "shopEquip", title: "武具商．巴爾特", text: "茅場晶彥：「武具商販售武器與防具。記住，裝備的差距，就是生與死的差距。」" },
  { kind: "forge", title: "鍛造師．克勞德", text: "茅場晶彥：「鍛造師能強化你的武器。聖潔細劍甚至能強化至 +15——前提是你活得到那一天。」" },
  { kind: "squad", title: "攻略組情報官", text: "茅場晶彥：「情報官負責雙人小隊編制。一個人走不遠，找個值得信任的搭檔吧。」" },
  { kind: "gate", title: "轉移門管理員", text: "茅場晶彥：「轉移門通往各樓層野外。攻略領主、開啟上一層——這是離開這個世界的唯一方法。」" },
  { selectors: ["#avatarBtn"], title: "頭像選單", text: "茅場晶彥：「左上角頭像開啟系統選單：素質、背包、編隊、存檔都在這裡（Esc / C 亦可）。」" },
  { selectors: ["#itemBar"], title: "右側消耗品欄", text: "茅場晶彥：「右側直排是消耗品：1 藥水、2 解毒、3 轉移水晶、4 兔肉。戰鬥中別忘了它們。」" },
  { selectors: ["#combat", "#questPanel"], title: "戰鬥輪盤與主線任務", text: "茅場晶彥：「右下輪盤是你的劍：普攻、劍技、Switch、奧義。左側「<」鈕展開任務追蹤、左下💬展開頻道，會指引你下一層領主。祝你好運，攻略者。」" }
];
var ASSET_CONFIG = {
  timeoutMs: 2000,
  seamPx: 1.5,
  floors: {
    1: { floor: "./assets/tiles/tile_f1_floor.webp", wall: "./assets/tiles/wall_f1_pillar.webp", floorW: 128, floorH: 64, wallW: 128, wallH: 160, theme: "起始草原石磚" },
    2: { floor: "./assets/tiles/tile_f2_floor.webp", wall: "./assets/tiles/wall_f2_pillar.webp", floorW: 128, floorH: 64, wallW: 128, wallH: 160, theme: "峽谷岩層" },
    3: { floor: "./assets/tiles/tile_f3_floor.webp", wall: "./assets/tiles/wall_f3_pillar.webp", floorW: 128, floorH: 64, wallW: 128, wallH: 160, theme: "迷霧森林苔石" }
  },
  LANDMARKS: {
    1: "./assets/landmarks/lm_f1.webp",
    2: "./assets/landmarks/lm_f2.webp",
    3: "./assets/landmarks/lm_f3.webp",
    4: "./assets/landmarks/lm_f4.webp",
    5: "./assets/landmarks/lm_f5.webp",
    6: "./assets/landmarks/lm_f6.webp",
    7: "./assets/landmarks/lm_f7.webp",
    8: "./assets/landmarks/lm_f8.webp",
    9: "./assets/landmarks/lm_f9.webp",
    10: "./assets/landmarks/lm_f10.webp"
  },
  CHARS: {
    NOVICE: { src: "./assets/chars/char_novice.webp", scale: 1, offsetY: 0, flipDefault: false },
    BLACK_SWORDSMAN: { src: "./assets/chars/char_black.webp", scale: 1, offsetY: 0, flipDefault: false },
    FLASH_RAPIER: { src: "./assets/chars/char_rapier.webp", scale: 1, offsetY: 0, flipDefault: false },
    DARK_ELF_KNIGHT: { src: "./assets/chars/char_darkelf.webp", scale: 1, offsetY: 0, flipDefault: false },
    HEAVY_AXE: { src: "./assets/chars/char_axe.webp", scale: 1, offsetY: 0, flipDefault: false },
    RED_SAMURAI: { src: "./assets/chars/char_samurai.webp", scale: 1, offsetY: 0, flipDefault: false },
    BEAST_TAMER: { src: "./assets/chars/char_tamer.webp", scale: 1, offsetY: 0, flipDefault: false },
    PALADIN: { src: "./assets/chars/char_paladin.webp", scale: 1, offsetY: 0, flipDefault: false },
    AGIL_AXE: { src: "./assets/chars/char_agil.webp", scale: 1, offsetY: 0, flipDefault: false },
    KLEIN_KATANA: { src: "./assets/chars/char_samurai.webp", scale: 1, offsetY: 0, flipDefault: false, shared: "RED_SAMURAI" },
    SILICA_TAMER: { src: "./assets/chars/char_tamer.webp", scale: 1, offsetY: 0, flipDefault: false, shared: "BEAST_TAMER" }
  },
  NPCS: {
    shopItem: { src: "./assets/npcs/npc_item.webp", scale: 1, offsetY: 0, flipDefault: false, name: "道具商．希爾薇" },
    shopEquip: { src: "./assets/npcs/npc_equip.webp", scale: 1, offsetY: 0, flipDefault: false, name: "武具商．巴爾特" },
    forge: { src: "./assets/npcs/npc_smith.webp", scale: 1, offsetY: 0, flipDefault: false, name: "鍛造師．克勞德" },
    squad: { src: "./assets/npcs/npc_info.webp", scale: 1, offsetY: 0, flipDefault: false, name: "攻略組情報官" },
    gate: { src: "./assets/npcs/npc_gate.webp", scale: 1, offsetY: 0, flipDefault: false, name: "轉移門管理員" },
    argo: { src: "./assets/npcs/npc_argo.webp", scale: 1, offsetY: 0, flipDefault: false, name: "情報販子．阿爾戈" },
    admin: { src: "./assets/npcs/npc_admin.webp", scale: 1, offsetY: 0, flipDefault: false, name: "系統管理員・茅場晶彥" },
    /* 10-5 A區支線NPC專屬小圖192x192（花丘採藥人優先，解除通用模板） */
    sideHerbalist: { src: "./assets/npcs/npc_side_herb_f14.webp", scale: 1, offsetY: 0, flipDefault: false, name: "花丘採藥人" },
    sideBlackCat: { src: "./assets/npcs/npc_side_cat_f3.webp", scale: 1, offsetY: 0, flipDefault: false, name: "黑貓團遺物管理人" },
    sideDetective: { src: "./assets/npcs/npc_side_detective_f5.webp", scale: 1, offsetY: 0, flipDefault: false, name: "圈內事件調查員" },
    sideSnowHerbalist: { src: "./assets/npcs/npc_side_herb_f8.webp", scale: 1, offsetY: 0, flipDefault: false, name: "雪原採藥人" },
    sideFisher10: { src: "./assets/npcs/npc_side_angler_f10.webp", scale: 1, offsetY: 0, flipDefault: false, name: "櫻花城釣客" },
    sideFisher: { src: "./assets/npcs/npc_side_angler_f11.webp", scale: 1, offsetY: 0, flipDefault: false, name: "湖畔釣魚翁" },
    sideRabbitFest: { src: "./assets/npcs/npc_side_festival_f11.webp", scale: 1, offsetY: 0, flipDefault: false, name: "狩獵祭主辦人" },
    sideBento: { src: "./assets/npcs/npc_side_bento_f14.webp", scale: 1, offsetY: 0, flipDefault: false, name: "記憶之丘便當攤" },
    sideRemnant: { src: "./assets/npcs/npc_side_guard_f16.webp", scale: 1, offsetY: 0, flipDefault: false, name: "商業都市巡邏隊長" },
    sideLiberation: { src: "./assets/npcs/npc_side_monument_f20.webp", scale: 1, offsetY: 0, flipDefault: false, name: "解放紀念碑管理人" }
  },
  BUSTS: { /* 10-5 對話半身立繪512x640（640x768比例容器顯示） */
    sylviIdle: { src: "./assets/busts/bust_sylvi_idle.webp", name: "道具商．希爾薇" },
    sylviWink: { src: "./assets/busts/bust_sylvi_wink.webp", name: "道具商．希爾薇" },
    kirito: { src: "./assets/busts/bust_kirito.webp", name: "黑衣劍士" },
    asuna: { src: "./assets/busts/bust_asuna.webp", name: "閃光細劍使" },
    /* 10-5-2 兩張拼圖拆檔去背512x640：A槽NPC半身＋B槽新手/西莉卡＋備用巡邏 */
    f1Equip: { src: "./assets/busts/bust_f1_equip.webp", name: "武具商．巴爾特" },
    f1Smith: { src: "./assets/busts/bust_f1_smith.webp", name: "鍛造師．克勞德" },
    f1Admin: { src: "./assets/busts/bust_f1_admin.webp", name: "系統管理員・茅場晶彥" },
    f1Info: { src: "./assets/busts/bust_f1_info.webp", name: "攻略組情報官" },
    f1Argo: { src: "./assets/busts/bust_f1_argo.webp", name: "情報販子．阿爾戈" },
    f1Gate: { src: "./assets/busts/bust_f1_gate.webp", name: "轉移門管理員" },
    f1ScoutAlt: { src: "./assets/busts/bust_f1_scout_alt.webp", name: "巡邏副官（備用）" },
    novice: { src: "./assets/busts/bust_novice.webp", name: "新手攻略者" },
    silica: { src: "./assets/busts/bust_silica.webp", name: "馴獸使．西莉卡型" },
    /* 10-5-3 4人拼圖拆檔去背512x640：莉茲貝特/結衣/幸/克萊因 */
    lisbeth: { src: "./assets/busts/bust_lisbeth.webp", name: "鍛造師．莉茲貝特" },
    yui: { src: "./assets/busts/bust_yui.webp", name: "結衣" },
    sachi: { src: "./assets/busts/bust_sachi.webp", name: "幸" },
    klein: { src: "./assets/busts/bust_klein.webp", name: "紅髮太刀使．克萊因型" }
  },
  BOSSES: {
    1: { src: "./assets/bosses/boss_f1.webp", scale: 1, offsetY: 0, flipDefault: false },
    2: { src: "./assets/bosses/boss_f2.webp", scale: 1, offsetY: 0, flipDefault: false },
    3: { src: "./assets/bosses/boss_f3.webp", scale: 1, offsetY: 0, flipDefault: false },
    4: { src: "./assets/bosses/boss_f4.webp", scale: 1, offsetY: 0, flipDefault: false },
    5: { src: "./assets/bosses/boss_f5.webp", scale: 1, offsetY: 0, flipDefault: false },
    6: { src: "./assets/bosses/boss_f6.webp", scale: 1, offsetY: 0, flipDefault: false },
    7: { src: "./assets/bosses/boss_f7.webp", scale: 1, offsetY: 0, flipDefault: false },
    8: { src: "./assets/bosses/boss_f8.webp", scale: 1, offsetY: 0, flipDefault: false },
    9: { src: "./assets/bosses/boss_f9.webp", scale: 1, offsetY: 0, flipDefault: false },
    10: { src: "./assets/bosses/boss_f10.webp", scale: 1, offsetY: 0, flipDefault: false },
    11: { src: "./assets/bosses/boss_f11.webp", scale: 1, offsetY: 0, flipDefault: false },
    12: { src: "./assets/bosses/boss_f12.webp", scale: 1, offsetY: 0, flipDefault: false },
    13: { src: "./assets/bosses/boss_f13.webp", scale: 1, offsetY: 0, flipDefault: false },
    14: { src: "./assets/bosses/boss_f14.webp", scale: 1, offsetY: 0, flipDefault: false },
    15: { src: "./assets/bosses/boss_f15.webp", scale: 1, offsetY: 0, flipDefault: false },
    16: { src: "./assets/bosses/boss_f16.webp", scale: 1, offsetY: 0, flipDefault: false },
    17: { src: "./assets/bosses/boss_f17.webp", scale: 1, offsetY: 0, flipDefault: false },
    18: { src: "./assets/bosses/boss_f18.webp", scale: 1, offsetY: 0, flipDefault: false },
    19: { src: "./assets/bosses/boss_f19.webp", scale: 1, offsetY: 0, flipDefault: false },
    20: { src: "./assets/bosses/boss_f20.webp", scale: 1, offsetY: 0, flipDefault: false }
  },
  MOBS: { SLIME: "mob_slime", BOAR: "mob_boar", SENTINEL: "mob_sentinel", WASP: "mob_wasp", LIZARDMAN: "mob_lizard", GOLEM: "mob_golem", ASSASSIN: "mob_assassin", SMILING_ASSASSIN: "mob_assassin", /* 10-4-6 B7：微笑棺木刺客補圖（共用刺客 sprite＋紅領巾笑臉徽記區分） */ FALLEN_KNIGHT: "mob_knight", ROYAL_KNIGHT: "mob_knight", ROYAL_GUARD: "mob_knight" /* 10-4-7：皇家近衛劍士/近衛兵補圖，消淡紫橢圓占位（金羽飾＋白盾金十字區分墮落騎士） */, RAGOUT_RABBIT: "rare_rabbit", MIMIC_CHEST: "rare_mimic", GOLDEN_LIZARD: "rare_lizard", /* 10-5 D區17怪專屬圖192x192，F11-F20通用模板退場（載入失敗才回退） */ LAKE_SERPENT: "mob_lake_serpent", FALSE_SCOUT: "mob_false_scout", CURSED_SKELETON: "mob_cursed_skeleton", RED_AMBUSHER_14: "mob_red_ambusher_14", CRYSTAL_GOLEM: "mob_crystal_golem", POISON_ALCHEMIST: "mob_poison_alchemist", HOLY_LANCER: "mob_holy_lancer", DATA_WRAITH: "mob_data_wraith", HELL_HOUND: "mob_hell_hound", LAKE_CRAB: "mob_lake_crab", AMBUSH_GUARD: "mob_ambush_guard", TOXIC_MIMIC: "mob_toxic_mimic", MANEATER_FLOWER: "mob_maneater_flower", ICE_WYRM: "mob_ice_wyrm", DEBUG_SENTINEL: "mob_debug_sentinel", DEMON_GUARD: "mob_demon_guard", CENTIPEDE_REAPER: "mob_centipede_reaper" },
  PROPS: { chest_closed: "./assets/props/chest_closed.webp", chest_open: "./assets/props/chest_open.webp", death_marker: "./assets/props/death_marker.webp" },
  ITEM_ICONS: { WPN_TRAINING_SWORD: "icon_wpn_training", WPN_STEEL_SWORD: "icon_wpn_steel", WPN_DARK_REPULSER_PROTO: "icon_wpn_dark", WPN_KNIGHT_RAPIER: "icon_wpn_rapier", WPN_HEAVY_BATTLEAXE: "icon_wpn_axe", ARMOR_CLOTH_TUNIC: "icon_armor", ARMOR_BOAR_LEATHER: "icon_armor", ARMOR_COAT_OF_MIDNIGHT: "icon_armor", ARMOR_SAKURA_HAORI: "icon_armor", ACC_POWER_RING_1: "icon_ring", ACC_WIND_BOOTS: "icon_boots", ACC_BERSERKER_CHARM: "icon_charm", POTION_HP_SMALL: "icon_potion_hp", POTION_HP_MID: "icon_potion_hp", POTION_HP_LARGE: "icon_potion_hp", POTION_HP_ELIXIR: "icon_potion_hp", MAT_LEGEND_CORE: "icon_ore_mithril", CRYSTAL_ANTIDOTE: "icon_crystal_anti", CRYSTAL_TELEPORT: "icon_crystal_tp", POTION_ATK_BUFF: "icon_potion_atk", RAGOUT_RABBIT_MEAT: "icon_rabbit_meat", ORE_STEEL: "icon_ore_steel", ORE_MITHRIL: "icon_ore_mithril", PROTECT_STONE: "icon_protect_stone", REVIVE_CRYSTAL_NORMAL: "icon_revive_crystal", REVIVE_CRYSTAL: "icon_revive_crystal", REVIVE_CRYSTAL_ADVANCED: "icon_revive_high", WPN_HOLY_RAPIER: "icon_holy_rapier", WPN_ELUCIDATOR: "icon_wpn_dark", WPN_ELF_SECRET_SWORD: "icon_wpn_steel", WPN_RAIKO_KATANA: "icon_wpn_dark", WPN_TITAN_GREATAXE: "icon_wpn_axe", ACC_PINA_AMULET: "icon_charm" },
  landmarkLayout: {
    1: { scene: "TOWN", x: 16, y: 17.5, width: 160, scale: 1, collisionR: 0.8, name: "城鎮中央轉移門", geometryKind: "portal" },
    2: { scene: "FIELD", x: 21, y: 21, width: 160, scale: 0.925, collisionR: 0.8, name: "峽谷雙斧圖騰柱", geometryKind: "canyonTotem" },
    3: { scene: "FIELD", x: 21, y: 21, width: 160, scale: 0.95, collisionR: 0.85, name: "迷惘森林精靈古樹", geometryKind: "elfTree" },
    4: { scene: "FIELD", x: 14, y: 28, width: 160, scale: 0.9, collisionR: 0.8, name: "水都貢多拉小船", geometryKind: "gondola" },
    5: { scene: "FIELD", x: 21, y: 21, width: 160, scale: 0.9375, collisionR: 0.8, name: "遺跡勇氣之旗祭壇", geometryKind: "flagAltar" },
    6: { scene: "FIELD", x: 21, y: 21, width: 160, scale: 0.9375, collisionR: 0.85, name: "機關蒸汽黃銅齒輪塔", geometryKind: "gearTower" },
    7: { scene: "FIELD", x: 21, y: 21, width: 160, scale: 0.9, collisionR: 0.8, name: "地下鬥技場武器架", geometryKind: "weaponRack" },
    8: { scene: "FIELD", x: 21, y: 16, width: 160, scale: 0.875, collisionR: 0.75, name: "冰雪水晶冰柱", geometryKind: "iceCrystal" },
    9: { scene: "FIELD", x: 21, y: 21, width: 160, scale: 0.9375, collisionR: 0.8, name: "精靈雙聖劍石碑", geometryKind: "twinSwords" },
    10: { scene: "FIELD", x: 9, y: 9, width: 160, scale: 1, collisionR: 0.85, name: "和風朱紅鳥居與櫻花樹", geometryKind: "torii" }
  }
};
var LANDMARK_LAYOUT = ASSET_CONFIG.landmarkLayout;
var KAYABA_OPENING_LINES = [
  "歡迎來到我的世界——浮游城艾恩葛朗特。這不是一場普通的遊戲，而是賭上性命的真實戰場。",
  "登出鍵已經消失。在這個世界死亡，你在現實中的大腦也將被燒毀——這是唯一的規則，也是絕對的真實。",
  "想活著離開，就攻略這座城的一百層。在你們出發前，先親手學會補給、武裝與鍛造——活下去的第一課，現在開始。"
];
var DIALOGUE_PORTRAITS = {
  ADMIN: { src: "./assets/npcs/npc_admin.webp", bust: "./assets/busts/bust_f1_admin.webp", name: "系統管理員・茅場晶彥", warn: true },
  ARGO: { src: "./assets/npcs/npc_argo.webp", bust: "./assets/busts/bust_f1_argo.webp", name: "情報販子．阿爾戈" },
  shopItem: { src: "./assets/npcs/npc_item.webp", bust: "./assets/busts/bust_sylvi_idle.webp", bustWink: "./assets/busts/bust_sylvi_wink.webp", name: "道具商．希爾薇" },
  shopEquip: { src: "./assets/npcs/npc_equip.webp", bust: "./assets/busts/bust_f1_equip.webp", name: "武具商．巴爾特" },
  forge: { src: "./assets/npcs/npc_smith.webp", bust: "./assets/busts/bust_f1_smith.webp", name: "鍛造師．克勞德" },
  squad: { src: "./assets/npcs/npc_info.webp", bust: "./assets/busts/bust_f1_info.webp", name: "攻略組情報官" },
  gate: { src: "./assets/npcs/npc_gate.webp", bust: "./assets/busts/bust_f1_gate.webp", name: "轉移門管理員" },
  NOVICE: { src: "./assets/chars/char_novice.webp", bust: "./assets/busts/bust_novice.webp", name: "新手攻略者" },
  BLACK_SWORDSMAN: { src: "./assets/chars/char_black.webp", bust: "./assets/busts/bust_kirito.webp", name: "黑衣劍士" },
  FLASH_RAPIER: { src: "./assets/chars/char_rapier.webp", bust: "./assets/busts/bust_asuna.webp", name: "閃光細劍使" },
  DARK_ELF_KNIGHT: { src: "./assets/chars/char_darkelf.webp", name: "黑精靈騎士．基茲梅爾" },
  HEAVY_AXE: { src: "./assets/chars/char_axe.webp", name: "重裝巨斧使" },
  RED_SAMURAI: { src: "./assets/chars/char_samurai.webp", bust: "./assets/busts/bust_klein.webp", name: "紅髮太刀使．克萊因型" }, /* 10-5-3 bust_klein取代共用小圖 */
  BEAST_TAMER: { src: "./assets/chars/char_tamer.webp", bust: "./assets/busts/bust_silica.webp", name: "馴獸使少女" },
  PALADIN: { src: "./assets/chars/char_paladin.webp", name: "聖騎士團長" },
  AGIL_AXE: { src: "./assets/chars/char_agil.webp", name: "重裝巨斧使．艾基爾型" },
  KLEIN_KATANA: { src: "./assets/chars/char_samurai.webp", bust: "./assets/busts/bust_klein.webp", name: "紅髮太刀使．克萊因型" }, /* 10-5-3 */
  /* 10-5-3 NPC劇情角色半身（9角名冊不新增可操作角色，A槽/劇情節點顯示） */
  LISBETH: { src: "./assets/busts/bust_lisbeth.webp", bust: "./assets/busts/bust_lisbeth.webp", name: "鍛造師．莉茲貝特" },
  YUI: { src: "./assets/busts/bust_yui.webp", bust: "./assets/busts/bust_yui.webp", name: "結衣" },
  SACHI: { src: "./assets/busts/bust_sachi.webp", bust: "./assets/busts/bust_sachi.webp", name: "幸" },
  SILICA_TAMER: { src: "./assets/chars/char_tamer.webp", bust: "./assets/busts/bust_silica.webp", name: "馴獸使．西莉卡型" },
  /* 10-5 支線NPC對話小圖（A槽無半身時小圖置中） */
  sideHerbalist: { src: "./assets/npcs/npc_side_herb_f14.webp", name: "花丘採藥人" },
  sideBlackCat: { src: "./assets/npcs/npc_side_cat_f3.webp", name: "黑貓團遺物管理人" },
  sideDetective: { src: "./assets/npcs/npc_side_detective_f5.webp", name: "圈內事件調查員" },
  sideSnowHerbalist: { src: "./assets/npcs/npc_side_herb_f8.webp", name: "雪原採藥人" },
  sideFisher10: { src: "./assets/npcs/npc_side_angler_f10.webp", name: "櫻花城釣客" },
  sideFisher: { src: "./assets/npcs/npc_side_angler_f11.webp", name: "湖畔釣魚翁" },
  sideRabbitFest: { src: "./assets/npcs/npc_side_festival_f11.webp", name: "狩獵祭主辦人" },
  sideBento: { src: "./assets/npcs/npc_side_bento_f14.webp", name: "記憶之丘便當攤" },
  sideRemnant: { src: "./assets/npcs/npc_side_guard_f16.webp", bust: "./assets/busts/bust_f1_scout_alt.webp", name: "商業都市巡邏隊長" },
  sideLiberation: { src: "./assets/npcs/npc_side_monument_f20.webp", name: "解放紀念碑管理人" },
  argo: { src: "./assets/npcs/npc_argo.webp", bust: "./assets/busts/bust_f1_argo.webp", name: "情報販子．阿爾戈" },
  admin: { src: "./assets/npcs/npc_admin.webp", bust: "./assets/busts/bust_f1_admin.webp", name: "系統管理員・茅場晶彥", warn: true },
  /* 10-5-2 備用巡邏半身（不與巴爾特/克勞德同ID；巡邏隊長A槽引用） */
  scoutAlt: { src: "./assets/npcs/npc_side_guard_f16.webp", bust: "./assets/busts/bust_f1_scout_alt.webp", name: "巡邏副官（備用）" }
};
var DIALOGUE_PORTRAIT_ALIASES = [["茅場", "ADMIN"], ["系統管理員", "ADMIN"], ["阿爾戈", "ARGO"], ["希爾薇", "shopItem"], ["巴爾特", "shopEquip"], ["克勞德", "forge"], ["情報官", "squad"], ["轉移門管理員", "gate"], ["黑衣劍士", "BLACK_SWORDSMAN"], ["閃光細劍", "FLASH_RAPIER"], ["亞絲娜", "FLASH_RAPIER"], ["基茲梅爾", "DARK_ELF_KNIGHT"], ["黑精靈", "DARK_ELF_KNIGHT"], ["艾基爾", "AGIL_AXE"], ["重裝巨斧", "HEAVY_AXE"], ["紅髮太刀", "KLEIN_KATANA"], ["克萊因", "KLEIN_KATANA"], ["馴獸使", "BEAST_TAMER"], ["西莉卡", "SILICA_TAMER"], ["聖騎士團長", "PALADIN"], ["花丘採藥人", "sideHerbalist"], ["黑貓團遺物管理人", "sideBlackCat"], ["圈內事件調查員", "sideDetective"], ["雪原採藥人", "sideSnowHerbalist"], ["櫻花城釣客", "sideFisher10"], ["湖畔釣魚翁", "sideFisher"], ["狩獵祭主辦人", "sideRabbitFest"], ["記憶之丘便當攤", "sideBento"], ["商業都市巡邏隊長", "sideRemnant"], ["解放紀念碑管理人", "sideLiberation"], ["莉茲貝特", "LISBETH"], ["結衣", "YUI"], ["幸的徽章", "SACHI"], ["幸的笑容", "SACHI"]]; /* 10-5-3 */
var TUTORIAL_Q0 = {
  steps: [
    { id: "Q0_1", title: "補給的準備", kind: "shopItem", npcName: "道具商．希爾薇", label: "找道具商．希爾薇，親手購買 1 瓶「初級回復藥水」" },
    { id: "Q0_2", title: "武裝的整備", kind: "shopEquip", npcName: "武具商．巴爾特", label: "找武具商．巴爾特領取新手布衣與精鋼長劍，並打開雙人裝備（G）穿戴上去" },
    { id: "Q0_3", title: "鍛造的奧秘", kind: "forge", npcName: "鍛造師．克勞德", label: "找鍛造師．克勞德領取野豬獠牙 x2 與 150 Col，將武器強化至 +1" },
    { id: "Q0_4", title: "踏上攻略之路", kind: "squad", npcName: "攻略組情報官", label: "找攻略組情報官報到，正式接取第 1 層主線 Q1_1" }
  ],
  startCol: 200,
  forgeCol: 150
};
var KAYABA_OPENING_FOCUS = { x: 16, y: 17.5 };
var INITIAL_QUEST_GUIDE = {
  floor: 1,
  npcKind: "squad",
  npcName: "攻略組情報官",
  text: "【主線導引】前往城鎮尋找「攻略組情報官」接取第 1 層任務"
};
var SCENE_CONFIG = {
  fog: { TOWN: false, FIELD: false, LABYRINTH: true, BOSS: false },
  render: { cullMarginPx: 350 },
  town: {
    map: { w: 28, h: 28 },
    spawn: { x: 14, y: 22 },
    portal: { x: 16, y: 17.5 },
    exit: { x: 16, y: 26.5 },
    storySpots: { questBlack: { x: 11.5, y: 18.5 }, story: { x: 8.5, y: 19.5 } } /* 10-4-2：劇情 NPC 由右下移至西側廣場，右下僅留傳送門/管理員/出口 */,
    plaza: { cx: 16, cy: 17.5, r: 6, colors: ["#cfd6e4", "#aeb8cc"] },
    shopStreet: { maxY: 9.5, color: "#8a4a3a", alt: "#7a3f31" },
    training: { maxX: 10.5, minY: 18.5, color: "#5e6e52", alt: "#54654a" },
    base: { color: "#3d4a68", alt: "#36425e" },
    stalls: [ /* 10-4-2：木製攤位全數改庫倫諾夫彩色山牆／橘瓦歐式屋（不可穿越，標籤保留店名） */
      { x: 7, y: 3, kind: "krumlovHouse", label: "道具店", palette: 2, gable: 0 },
      { x: 15, y: 3, kind: "krumlovHouse", label: "武具店", palette: 3, gable: 1 },
      { x: 22.5, y: 3.5, kind: "krumlovHouse", label: "石造鍛造工坊", palette: 5, gable: 2 }
    ],
    buildings: [{ x: 2.2, y: 15.5 }], /* 10-4-2：右下灰屋 (25.8,20) 移除，西側建築改山牆屋（townDecor），右下動線清爽 */
    furnace: { x: 25.5, y: 7, kind: "furnace", label: "打鐵熔爐" },
    dummies: [{ x: 4.5, y: 20 }, { x: 7, y: 22 }, { x: 4.5, y: 24 }],
    lamps: [{ x: 3.5, y: 5.5 }, { x: 24.5, y: 5.5 }, { x: 3.5, y: 24.5 }, { x: 24.5, y: 24.5 }, { x: 11, y: 12.5 }, { x: 21, y: 12.5 }, { x: 11, y: 22.5 }, { x: 21, y: 22.5 }],
    flowerbeds: [{ x: 10.5, y: 12.8 }, { x: 21, y: 11 }, { x: 9.5, y: 16 }, { x: 18.5, y: 24 }, { x: 4.2, y: 12.2 }, { x: 24, y: 15.5 }] /* 10-4-1：花圃避開河道移至南岸 */
  },
  field: {
    map: { w: 42, h: 42 },
    start: { x: 2, y: 2, r: 2.6, color: "#9aa4b8", alt: "#8b95ab" },
    signpost: { x: 3.6, y: 1.6, kind: "signpost", label: "路標：迷宮 →" },
    grassland: { color: "#2e6e3e", alt: "#2a6339" },
    outpost: { x: 38, y: 38, r: 4.2, color: "#5a5a66", alt: "#4e4e5a" },
    labEntrance: { x: 38, y: 38 },
    pillars: [{ x: 14, y: 14 }, { x: 28, y: 26 }, { x: 14, y: 28 }, { x: 28, y: 14 }],
    decorCount: 138
  },
  dungeon: {
    floor: { color: "#33333f", alt: "#2c2c38" },
    torchEvery: 9,
    trap: { periodSec: 3, warnSec: 0.8, spikeSec: 0.5, damagePct: 0.1, slowSec: 1.2, maxTraps: 10 },
    chest: { mimicChance: 0.12, carpetColor: "#6e2230" },
    bossGate: { label: "領主前哨大門（E）" }
  }
};
var TOWN_THEMES = {
  "1-5": { name: "起始溪谷・庫倫諾夫", bg: "#16233f", plaza: ["#c8d4b0", "#b4c298"], shop: "#5e8a4e", shopAlt: "#54804a", base: "#6e9a58", baseAlt: "#649052", road: "#c9b18a", roadAlt: "#bfa87e", training: "#7aa862", trainingAlt: "#6e9c58", lampKind: "lamp", lampColor: "#ffd98a", lanternBody: "#d63a2e", lanternGlow: "#ff5a4e", buildingKind: "building", accent: "#ffd76a", walls: ["#e8a2a2", "#f2d38a", "#a8d8b8", "#9fc8e8", "#d8b8e8", "#f2b880"], roofs: ["#c65a2e", "#d96f32", "#b84e28", "#e07f3a", "#c65a2e", "#d96f32"], glass: "#7ab8d8", flower: "#c22e3a", bed: "#3e5e34", flowerCols: ["#ff8ab0", "#ffd76a", "#c8a8ff", "#ffffff"], river: ["#2a9ab8", "#1b7a9c", "#124e7e"], bank: "#c9b18a", bankAlt: "#bfa87e", sparkle: "#cdf2ff", bridgeWood: "#8a6a44", bridgeWoodAlt: "#6e5238", bridgeStone: "#b3a58e", bridgeStoneAlt: "#8a7a62" },
  "6-10": { name: "秋楓荒原・深紅磚城", bg: "#2a1c14", plaza: ["#d8b888", "#c8a878"], shop: "#a87a4e", shopAlt: "#9a6e44", base: "#b08a54", baseAlt: "#a37e4c", road: "#c8a878", roadAlt: "#ba9a6a", training: "#9a8a4e", trainingAlt: "#8c7e46", lampKind: "lantern", lampColor: "#ffb45e", lanternBody: "#c65a2e", lanternGlow: "#ff9a4e", buildingKind: "building", accent: "#ff9a4e", walls: ["#a8483a", "#b85540", "#9c4034", "#c06048", "#a84c3c", "#b04a38"], roofs: ["#8a3a1e", "#9a4526", "#7c341c", "#a04a28", "#8a3a1e", "#9a4526"], glass: "#f2c98a", flower: "#e87a32", bed: "#7a5a34", flowerCols: ["#e85a2e", "#f2a03a", "#c63a2e", "#ffd76a"], river: ["#5e8a8c", "#4a7478", "#33565e"], bank: "#b89a72", bankAlt: "#a88a64", sparkle: "#ffe0b8", bridgeWood: "#7a5a3a", bridgeWoodAlt: "#5e4632", bridgeStone: "#a89880", bridgeStoneAlt: "#7a6a54" },
  "11-15": { name: "幽暗沼澤・灰綠石城", bg: "#101e1a", plaza: ["#6e7e6a", "#5f7060"], shop: "#4e5e52", shopAlt: "#44544a", base: "#54624e", baseAlt: "#4a5846", road: "#7a8a72", roadAlt: "#6c7c66", training: "#4a5e4a", trainingAlt: "#425442", lampKind: "lantern", lampColor: "#ffd76a", lanternBody: "#f2b84e", lanternGlow: "#ffd76a", buildingKind: "building", accent: "#6effc8", walls: ["#7a8a7c", "#6c7e70", "#84948a", "#74846e", "#7e8c80", "#6a7a72"], roofs: ["#3e4e3e", "#46584a", "#38463c", "#4e5e4c", "#3e4e3e", "#46584a"], glass: "#ffe9a8", flower: "#6effc8", bed: "#2e4234", flowerCols: ["#6effc8", "#a8ffd8", "#ffd76a", "#8ae8b8"], river: ["#1e6e5a", "#175a4a", "#0e4034"], bank: "#5e6e5a", bankAlt: "#52624e", sparkle: "#a8ffd8", bridgeWood: "#5e5244", bridgeWoodAlt: "#4a4238", bridgeStone: "#7a8a7c", bridgeStoneAlt: "#5a6a5e" },
  "16-20": { name: "霜雪高地・白石要塞", bg: "#1c2c42", plaza: ["#e8f0f8", "#d4e2f0"], shop: "#c8d4e2", shopAlt: "#b8c6d8", base: "#d8e4f0", baseAlt: "#c8d6e8", road: "#eef4fa", roadAlt: "#dfeaf4", training: "#c4d4e4", trainingAlt: "#b4c6da", lampKind: "crystalLamp", lampColor: "#bfe8ff", lanternBody: "#bfe8ff", lanternGlow: "#9fe4ff", buildingKind: "building", accent: "#ffd76a", walls: ["#f0ece2", "#e8e2d4", "#f4f0e8", "#ece6da", "#f0ece2", "#e4ded0"], roofs: ["#8aa4bc", "#7c96b0", "#94aec4", "#849eb6", "#8aa4bc", "#7c96b0"], glass: "#ffd98a", flower: "#9fc8e8", bed: "#dfeaf4", flowerCols: ["#ffffff", "#bfe8ff", "#ffd76a", "#d8ecfa"], river: ["#a8cce4", "#8ab4d4", "#6a96bc"], bank: "#e4eef6", bankAlt: "#d2e2f0", sparkle: "#ffffff", bridgeWood: "#9ab0c4", bridgeWoodAlt: "#7a92aa", bridgeStone: "#eef2f6", bridgeStoneAlt: "#b8c6d4" }
};
function townThemeForFloor(floor) {
  const f = +floor || 1;
  return f <= 5 ? TOWN_THEMES["1-5"] : f <= 10 ? TOWN_THEMES["6-10"] : f <= 15 ? TOWN_THEMES["11-15"] : TOWN_THEMES["16-20"];
}
/* ===== 10-4-5 F1-F20 四大群系重繪 =====
   共用同一套碰撞網格/遮擋半透明/河橋骨架，僅依群系換色與裝飾：
   F1-5 草原與起始溪谷、F6-10 秋楓與荒原峽谷、F11-15 幽暗森林與
   沼澤遺跡、F16-20 霜雪高地與白石要塞。樓層名/地標/天氣/冰面滑行
   等既有機制保留，地面/迷宮/障礙物/入口外框依群系重繪。 */
var BIOME_1045 = [
  { key: "grass", name: "草原與起始溪谷", fieldBg: "#10261a", tile: ["#2f7a42", "#2a6e3c"], wall: "#5a6a72", dungeon: ["#4a5a60", "#3e4e54"], accent: "#7bc47f", wash: "rgba(70,180,90,.08)", river: ["#2a9ab8", "#1b7a9c", "#124e7e"], start: ["#9aa4b8", "#8b95ab"], outpost: ["#6e7a72", "#5f6a62"], grass: "#4caf6e", flowerCols: ["#ff8ab0", "#ffd76a", "#c8a8ff", "#ffffff"],
    rock: ["#5d6472", "#6b7280", "#7a8194"], rockMoss: "rgba(90,160,90,.8)", trunk: "#4a3428", canopy: ["#2e6e3e", "#3d8a4e", "#57a85e", "#7bc47f"], ruin: ["#6e6284", "#574e6e", "#7d7296"], ruinGlow: "#8a6eff", cart: ["#6e5238", "#8a6a44", "rgba(216,200,168,.9)"], campStone: "#7a7a86",
    ent: { stone: "#4c4c60", stoneDark: "#3c3c4c", glow: "#a86eff", glow2: "#00E5FF", crystal: "#e2ccff", flame: "#c77dff" } },
  { key: "autumn", name: "秋楓與荒原峽谷", fieldBg: "#2a1a10", tile: ["#a8763a", "#96682f"], wall: "#7a4a34", dungeon: ["#5e4838", "#503c2e"], accent: "#ff9a4e", wash: "rgba(255,140,50,.10)", river: ["#5e8a8c", "#4a7478", "#33565e"], start: ["#b89a72", "#a88a64"], outpost: ["#8a6a52", "#75573f"], grass: "#c8a04e", flowerCols: ["#e85a2e", "#f2a03a", "#c63a2e", "#ffd76a"],
    rock: ["#8a4a34", "#9c5a3c", "#b06a44"], rockMoss: "rgba(216,140,60,.85)", trunk: "#4a2e20", canopy: ["#c65a2e", "#d97a32", "#e89a3a", "#b84a2e"], ruin: ["#8a6a52", "#75573f", "#9c7c60"], ruinGlow: "#ffb45e", cart: ["#5e4632", "#7a5a3a", "rgba(216,184,152,.9)"], campStone: "#8a7a6a",
    ent: { stone: "#5e4a3a", stoneDark: "#4a382c", glow: "#ff8a3a", glow2: "#ffd76a", crystal: "#ffe0b8", flame: "#ff9a4e" } },
  { key: "swamp", name: "幽暗森林與沼澤遺跡", fieldBg: "#0c1a16", tile: ["#2e4a3a", "#263f32"], wall: "#3a5a4a", dungeon: ["#3a5c50", "#2f4e44"], accent: "#6effc8", wash: "rgba(40,200,160,.09)", river: ["#1e6e5a", "#175a4a", "#0e4034"], start: ["#6e7e72", "#5f7064"], outpost: ["#4e5e54", "#3f4e44"], grass: "#3a7a58", flowerCols: ["#6effc8", "#a8ffd8", "#ffd76a", "#8ae8b8"],
    rock: ["#4a5a52", "#55665c", "#62746a"], rockMoss: "rgba(110,255,200,.75)", trunk: "#2e3a30", canopy: ["#1e3a2e", "#26503c", "#2e6248", "#3a7a58"], ruin: ["#4e5e54", "#3f4e44", "#5e7062"], ruinGlow: "#6effc8", cart: ["#4e5240", "#5e6650", "rgba(138,154,124,.9)"], campStone: "#5a6a62",
    ent: { stone: "#3c4c44", stoneDark: "#2e3c34", glow: "#2ee6a8", glow2: "#ffd76a", crystal: "#d8ffe9", flame: "#6effc8" } },
  { key: "snow", name: "霜雪高地與白石要塞", fieldBg: "#16283e", tile: ["#dcecf8", "#c4dcee"], wall: "#8ab0cc", dungeon: ["#465e76", "#3a5066"], accent: "#bfe8ff", wash: "rgba(180,220,255,.10)", river: ["#a8cce4", "#8ab4d4", "#6a96bc"], start: ["#c8d6e8", "#b4c6da"], outpost: ["#d8dde4", "#c2c9d4"], grass: "#a8cce8", flowerCols: ["#ffffff", "#bfe8ff", "#ffd76a", "#d8ecfa"],
    rock: ["#a8c4dc", "#bcd4e8", "#d4e6f4"], rockMoss: "rgba(255,255,255,.9)", trunk: "#3a3a44", canopy: ["#2e4e5a", "#38606e", "#427282", "#5a8a9a"], ruin: ["#d8dde4", "#c2c9d4", "#e8ecf2"], ruinGlow: "#9fe4ff", cart: ["#6a7a8a", "#8496aa", "rgba(238,244,250,.95)"], campStone: "#b8c6d4",
    ent: { stone: "#7a92aa", stoneDark: "#5e768e", glow: "#9fe4ff", glow2: "#ffd76a", crystal: "#ffffff", flame: "#bfe8ff" } }
];
function biomeGroup1045(floor) { const f = +floor || 1; return f <= 5 ? 0 : f <= 10 ? 1 : f <= 15 ? 2 : 3; }
function biomeForFloor1045(floor) { return BIOME_1045[biomeGroup1045(floor)]; }
function shade1045(hex, amt) {
  const n = parseInt(String(hex).slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  return "#" + [c(n >> 16 & 255), c(n >> 8 & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
}
function rgba1045(hex, a) {
  const n = parseInt(String(hex).slice(1), 16);
  return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
}
/* ===== 10-4-1 庫倫諾夫河橋城鎮：蜿蜒河道（不可穿越）＋雙橋串聯兩岸 =====
   河道中心線 y = 9.7 + sin((x-2)/24*2PI - 0.4)，半寬 0.95；北岸為商店街
   （道具/武具/鍛造 NPC 與攤位），南岸為廣場/傳送門/出生點。主石橋 x=15.8、
   西木橋 x=5.8 橋面可通行，其餘河面 walkable/isWall 一律阻擋。 */
var TOWN_RIVER_1041 = { halfWidth: 0.95, bridges: [{ x: 15.8, half: 1.05, kind: "stone", label: "庫倫諾夫主石橋" }, { x: 5.8, half: 0.8, kind: "wood", label: "西木橋" }, { x: 23.8, half: 0.8, kind: "wood", label: "東木橋" }] /* 10-4-2：新增東木橋串聯鍛造北岸與南岸，三橋動線 */ };
function townRiverCenterY1041(x) { return 9.7 + Math.sin((x - 2) / 24 * Math.PI * 2 - 0.4); }
function townBridgeAt1041(x, y) {
  const c = townRiverCenterY1041(x);
  return TOWN_RIVER_1041.bridges.find((b) => Math.abs(x - b.x) <= b.half && Math.abs(y - c) <= 2.35) || null;
}
function townRiverAt1041(x, y) { return Math.abs(y - townRiverCenterY1041(x)) < TOWN_RIVER_1041.halfWidth && !townBridgeAt1041(x, y); }
function townSolidRadius1041(kind) {
  return { stall: 1.05, workshop: 1.05, building: 1.1, lakeHouse: 1.1, krumlovHouse: 1.1, castleKeep1047: 1.15, castleTower1047: 1.0, harborDock1047: 0.7, cliffFace1047: 0.9, furnace: 0.8, lamp: 0.34, lantern: 0.34, crystalLamp: 0.34, goldPillar: 0.5, sakuraTree: 0.55, iceCrystal: 0.5, glowShroom: 0.45 }[kind] || 0;
}
var FLOOR_THEMES = { "1": { name: "起始草原", fieldBgColor: "#12261c", tileMainColor: "#2e6e3e", tileSubColor: "#2a6339", wallColor: "#5a6a8a", dungeonMainColor: "#33333f", dungeonSubColor: "#2c2c38", weatherEffect: "none", weatherLabel: "無", landmark: "grassland", accent: "#7bc47f" }, "2": { name: "西部峽谷", fieldBgColor: "#2a1e14", tileMainColor: "#8a6a44", tileSubColor: "#7a5c38", wallColor: "#6e5238", dungeonMainColor: "#3a322a", dungeonSubColor: "#322a24", weatherEffect: "none", weatherLabel: "無", landmark: "canyon", accent: "#d8a86a" }, "3": { name: "迷霧森林", fieldBgColor: "#10241e", tileMainColor: "#24503e", tileSubColor: "#1e4434", wallColor: "#2e5a44", dungeonMainColor: "#26332c", dungeonSubColor: "#202b25", weatherEffect: "none", weatherLabel: "無", landmark: "forest", accent: "#5ac8a0" }, "4": { name: "水都羅維亞", fieldBgColor: "#0a1e3a", tileMainColor: "#14467e", tileSubColor: "#0f3a6e", wallColor: "#2a5a8a", dungeonMainColor: "#16383e", dungeonSubColor: "#122e34", weatherEffect: "none", weatherLabel: "無", landmark: "gondola", accent: "#4dc3ff", bridgeColor: "#b8bcc6", bridgeAlt: "#a4a8b4" }, "5": { name: "遺跡都市", fieldBgColor: "#1c1626", tileMainColor: "#4a4258", tileSubColor: "#3e3850", wallColor: "#5a506e", dungeonMainColor: "#1e1c26", dungeonSubColor: "#17151f", weatherEffect: "none", weatherLabel: "無", landmark: "flagAltar", accent: "#5a8aff" }, "6": { name: "機關之城", fieldBgColor: "#241a10", tileMainColor: "#6e5a34", tileSubColor: "#4a4238", wallColor: "#8a6a34", dungeonMainColor: "#5e4e2e", dungeonSubColor: "#3e3830", weatherEffect: "none", weatherLabel: "無", landmark: "gear", accent: "#ffd76a" }, "7": { name: "地下鬥技場", fieldBgColor: "#2e2010", tileMainColor: "#c8a05e", tileSubColor: "#b8904e", wallColor: "#7a4a34", dungeonMainColor: "#4e2c22", dungeonSubColor: "#40241c", weatherEffect: "sand", weatherLabel: "沙塵", landmark: "weaponRack", accent: "#e85a3a", maxParticles: 70 }, "8": { name: "冰雪凍原", fieldBgColor: "#16283e", tileMainColor: "#dcecf8", tileSubColor: "#a8cce8", wallColor: "#7ab0d8", dungeonMainColor: "#1e3a56", dungeonSubColor: "#182e46", weatherEffect: "snow", weatherLabel: "飄雪", landmark: "iceCrystal", accent: "#bfe8ff", maxParticles: 90, iceSlide: true }, "9": { name: "精靈戰爭聖壇", fieldBgColor: "#0e2418", tileMainColor: "#1e5a3e", tileSubColor: "#184c34", wallColor: "#3a2a56", dungeonMainColor: "#2a1e3e", dungeonSubColor: "#221834", weatherEffect: "none", weatherLabel: "無", landmark: "twinSwords", accent: "#ffd76a" }, "10": { name: "和風古都櫻花城", fieldBgColor: "#2a1620", tileMainColor: "#8a7a6a", tileSubColor: "#7a6a5c", wallColor: "#6e4a34", dungeonMainColor: "#5e4632", dungeonSubColor: "#4e3a2a", weatherEffect: "sakura", weatherLabel: "櫻花雨", landmark: "torii", accent: "#ffb8d8", maxParticles: 80, carpetColor: "#7a2434" } };
Object.assign(FLOOR_THEMES, FLOOR_THEMES_F11_20);
/* 10-4-5：F1-F20 地面/背景/牆/迷宮色依四大群系重繪，群內以樓層序微調明暗 */
for (let _f1045 = 1; _f1045 <= 20; _f1045++) {
  const _th1045 = FLOOR_THEMES[_f1045], _bp1045 = biomeForFloor1045(_f1045), _v1045 = ((_f1045 - 1) % 5 - 2) * 4;
  if (!_th1045) continue;
  _th1045.fieldBgColor = _bp1045.fieldBg;
  _th1045.tileMainColor = shade1045(_bp1045.tile[0], _v1045);
  _th1045.tileSubColor = shade1045(_bp1045.tile[1], _v1045);
  _th1045.wallColor = _bp1045.wall;
  _th1045.dungeonMainColor = _bp1045.dungeon[0];
  _th1045.dungeonSubColor = _bp1045.dungeon[1];
  _th1045.accent = _bp1045.accent;
  _th1045.biome1045 = _bp1045.key;
}
var STORY_SCRIPTS = [
  { id: "STORY_MAIN_BEATER", cat: "main", title: "封弊者之名", speaker: "BLACK_SWORDSMAN", trigger: { targetType: "npc", targetId: "questBlack", floorId: 1, floorMode: "exact", scene: "TOWN", requireBoss: 1 }, lines: ["黑衣劍士：「第一層領主倒下後，『封弊者』這個稱呼就黏上我了。」", "隊長：「被誤解也要背著走嗎？」", "黑衣劍士：「比起讓攻略組互相猜忌，這樣比較好。」"], choice: { prompt: "如何回應？", options: [{ label: "「我陪你背。」", setFlag: "beater_ally", reply: ["黑衣劍士：「……謝了。別死在我前面。」"] }, { label: "「真相總會被看見。」", setFlag: "beater_truth", reply: ["黑衣劍士：「但願如此。在那之前，先活下去。」"] }] }, setFlags: ["main_beater"] },
  { id: "STORY_MAIN_MOONLIT", cat: "main", title: "月夜黑貓的影子", speaker: "squad", trigger: { targetType: "npc", targetId: "squad", floorId: 3, floorMode: "min", scene: "TOWN", requireBoss: 2, requireFlags: ["main_beater"] }, lines: ["情報官：「聽說有支小公會在陷阱房全滅，只剩一人活著。」", "隊長：「活下來的人，會一直責怪自己吧。」", "情報官：「所以攻略組才更不能輕忽任何一間房。」"], choice: null, setFlags: ["main_moonlit"] },
  { id: "STORY_MAIN_SILICA", cat: "main", title: "西莉卡與小龍", speaker: "BEAST_TAMER", trigger: { targetType: "npc", targetId: "questSilica", floorId: 8, floorMode: "exact", scene: null }, lines: ["馴獸使少女：「小龍受了傷，我不敢一個人穿過雪原。」", "隊長：「跟緊我，我們一起回城鎮。」", "馴獸使少女：「謝謝你……我會努力不拖後腿的！」"], choice: { prompt: "如何安撫她？", options: [{ label: "遞上回復藥水", setFlag: "silica_potion", reply: ["馴獸使少女：「先給小龍喝……它睜開眼睛了！」"] }, { label: "「你已經很勇敢了。」", setFlag: "silica_brave", reply: ["馴獸使少女：「嗯！我、我會加油的！」"] }] }, setFlags: ["main_silica"] },
  { id: "STORY_MAIN_SAFEZONE", cat: "main", title: "圈內事件", speaker: "argo", trigger: { targetType: "npc", targetId: "argo", floorId: 5, floorMode: "min", scene: "TOWN", requireBoss: 4, requireFlags: ["main_moonlit"] }, lines: ["阿爾戈：「圈內本該是絕對安全區，卻有人在鎮上倒下。」", "隊長：「是決鬥系統被鑽了漏洞？」", "阿爾戈：「八成。情報費先欠著，查清楚再說。」"], choice: null, setFlags: ["main_safezone"] },
  { id: "STORY_MAIN_LISBETH", cat: "main", title: "鍛造師莉茲貝特", speaker: "forge", trigger: { targetType: "npc", targetId: "forge", floorId: 6, floorMode: "min", scene: "TOWN", requireFlags: ["main_safezone"] }, lines: ["克勞德：「好劍不是敲出來的，是託付出來的。」", "隊長：「聽說有位鍛造師為了稀有金屬去了龍巢。」", "克勞德：「莉茲貝特那丫頭……手藝和膽子一樣大。」"], choice: { prompt: "委託什麼？", options: [{ label: "保養武器", setFlag: "lisbeth_maintain", reply: ["克勞德：「交給我，敲完跟新的一樣。」"] }, { label: "打聽稀有金屬", setFlag: "lisbeth_metal", reply: ["克勞德：「上層礦脈有貨，命比礦貴，記住。」"] }] }, setFlags: ["main_lisbeth"] },
  { id: "STORY_MAIN_DUAL", cat: "main", title: "二刀流曝光", speaker: "squad", trigger: { targetType: "npc", targetId: "squad", floorId: 10, floorMode: "min", scene: "TOWN", requireBoss: 8, requireFlags: ["main_lisbeth"] }, lines: ["情報官：「領主戰有人同時揮動兩把劍，全場都看呆了。」", "隊長：「隱藏技能……終於藏不住了。」", "情報官：「攻略組的希望，又多了一分。」"], choice: null, setFlags: ["main_dual"] },
  { id: "STORY_MAIN_YUI", cat: "main", title: "結衣的笑容", speaker: "squad", trigger: { targetType: "npc", targetId: "squad", floorId: 11, floorMode: "min", scene: "TOWN", requireBoss: 10, requireFlags: ["main_dual"] }, lines: ["情報官：「下層森林裡，有個失去記憶的小女孩被玩家收留。」", "隊長：「在這種世界，還能守護孩子的笑容嗎？」", "情報官：「能。所以我們更要把這座城攻略完。」"], choice: { prompt: "留下什麼？", options: [{ label: "留一顆糖果", setFlag: "yui_candy", reply: ["情報官：「我會轉交。孩子一定會笑的。」"] }, { label: "留一句話：「等我們回來。」", setFlag: "yui_promise", reply: ["情報官：「約定，我記下了。」"] }] }, setFlags: ["main_yui"] },
  { id: "STORY_MAIN_HEATHCLIFF", cat: "main", title: "希茲克利夫的真面目", speaker: "PALADIN", trigger: { targetType: "npc", targetId: "squad", floorId: 17, floorMode: "min", scene: "TOWN", requireBoss: 16, requireFlags: ["main_yui"] }, lines: ["情報官：「血盟騎士團團長的血條，從來沒有黃過。」", "隊長：「系統保護……難道他就是茅場本人？」", "情報官：「決戰那天，答案會自己站出來。」"], choice: null, setFlags: ["main_heathcliff"] },
  { id: "STORY_RESIDENT_ARGO", cat: "resident", title: "情報販子阿爾戈", speaker: "argo", trigger: { targetType: "npc", targetId: "argo", floorId: 2, floorMode: "min", scene: "TOWN", notProxy: true }, lines: ["阿爾戈：「情報就是命，攻略者。想知道什麼，先付 Col。」", "隊長：「領主弱點，開個價。」", "阿爾戈：「爽快。委託做完，情報免費送你。」"], choice: null, setFlags: ["resident_argo"] },
  { id: "STORY_RESIDENT_DARKELF", cat: "resident", title: "黑精靈騎士基茲梅爾", speaker: "DARK_ELF_KNIGHT", trigger: { targetType: "npc", targetId: "storyElf", floorId: 4, floorMode: "exact", scene: "TOWN" }, lines: ["黑精靈騎士：「人類，你的劍沒有迷惘。」", "隊長：「精靈的戰爭，我願意幫忙。」", "黑精靈騎士：「那麼，跟上我的步伐。」"], choice: null, setFlags: ["resident_darkelf"] },
  { id: "STORY_RESIDENT_TAMER", cat: "resident", title: "馴獸使的約定", speaker: "BEAST_TAMER", trigger: { targetType: "npc", targetId: "questSilica", floorId: 8, floorMode: "exact", scene: "TOWN", requireFlags: ["main_silica"] }, lines: ["馴獸使少女：「小龍說，它喜歡你身上的味道。」", "隊長：「那我們就是夥伴了。」", "馴獸使少女：「嗯！討伐領主後，正式組隊！」"], choice: null, setFlags: ["resident_tamer"] },
  { id: "STORY_RESIDENT_PALADIN", cat: "resident", title: "聖騎士團長的盾", speaker: "PALADIN", trigger: { targetType: "npc", targetId: "questPaladin", floorId: 17, floorMode: "exact", scene: "TOWN" }, lines: ["聖騎士團長：「盾的意義，是守護身後的人。」", "隊長：「把背後交給你了。」", "聖騎士團長：「放心前進，我一步都不會退。」"], choice: null, setFlags: ["resident_paladin"] },
  { id: "STORY_PARTNER_BLACK", cat: "partner", title: "黑衣劍士・夜話", speaker: "BLACK_SWORDSMAN", trigger: { targetType: "npc", targetId: "bond_BLACK_SWORDSMAN", floorId: 5, floorMode: "exact", scene: "TOWN", requirePartner: "BLACK_SWORDSMAN" }, lines: ["黑衣劍士：「睡不著的時候，我就擦劍。」", "隊長：「明天還要攻略，早點休息。」", "黑衣劍士：「嗯。有你在，比較安心。」"], choice: null, setFlags: ["partner_black"] },
  { id: "STORY_PARTNER_RAPIER", cat: "partner", title: "閃光細劍使・清晨", speaker: "FLASH_RAPIER", trigger: { targetType: "npc", targetId: "bond_FLASH_RAPIER", floorId: 3, floorMode: "exact", scene: "TOWN", requirePartner: "FLASH_RAPIER" }, lines: ["閃光細劍使：「清晨的訓練，不許遲到。」", "隊長：「你的速度，我追得上嗎？」", "閃光細劍使：「追不上，就跟緊一點。」"], choice: null, setFlags: ["partner_rapier"] },
  { id: "STORY_PARTNER_DARKELF", cat: "partner", title: "黑精靈騎士・月下", speaker: "DARK_ELF_KNIGHT", trigger: { targetType: "npc", targetId: "bond_DARK_ELF_KNIGHT", floorId: 4, floorMode: "exact", scene: "TOWN", requirePartner: "DARK_ELF_KNIGHT" }, lines: ["黑精靈騎士：「月光下的森林，是精靈的庭院。」", "隊長：「戰爭結束後，帶我看看。」", "黑精靈騎士：「約好了，人類。」"], choice: null, setFlags: ["partner_darkelf"] },
  { id: "STORY_PARTNER_AGIL", cat: "partner", title: "艾基爾型・商人的帳本", speaker: "AGIL_AXE", trigger: { targetType: "npc", targetId: "bond_AGIL_AXE", floorId: 6, floorMode: "exact", scene: "TOWN", requirePartner: "AGIL_AXE" }, lines: ["艾基爾型：「帳本上欠的，都是人情。」", "隊長：「你的店，救過不少新手。」", "艾基爾型：「哈哈，賺錢其次，活著優先。」"], choice: null, setFlags: ["partner_agil"] },
  { id: "STORY_PARTNER_KLEIN", cat: "partner", title: "克萊因型・公會的旗", speaker: "KLEIN_KATANA", trigger: { targetType: "npc", targetId: "bond_KLEIN_KATANA", floorId: 7, floorMode: "exact", scene: "TOWN", requirePartner: "KLEIN_KATANA" }, lines: ["克萊因型：「我的公會，一個都不能少。」", "隊長：「你這個會長，當得很稱職。」", "克萊因型：「那當然！走，喝一杯去！」"], choice: null, setFlags: ["partner_klein"] },
  { id: "STORY_PARTNER_SILICA", cat: "partner", title: "西莉卡型・小龍的午睡", speaker: "SILICA_TAMER", trigger: { targetType: "npc", targetId: "bond_SILICA_TAMER", floorId: 8, floorMode: "exact", scene: "TOWN", requirePartner: "SILICA_TAMER" }, lines: ["西莉卡型：「噓，小龍睡著了。」", "隊長：「雪原的風，今天很溫柔。」", "西莉卡型：「因為有大家在呀。」"], choice: null, setFlags: ["partner_silica"] },
  { id: "STORY_PARTNER_PALADIN", cat: "partner", title: "聖騎士團長・誓言", speaker: "PALADIN", trigger: { targetType: "npc", targetId: "bond_PALADIN", floorId: 17, floorMode: "exact", scene: "TOWN", requirePartner: "PALADIN" }, lines: ["聖騎士團長：「誓言不是說給神聽的。」", "隊長：「是說給並肩的人聽的。」", "聖騎士團長：「正是如此，攻略者。」"], choice: null, setFlags: ["partner_paladin"] },
  { id: "STORY_SIDE_FISHER", cat: "side", title: "釣魚王的傳說", speaker: "squad", trigger: { targetType: "npc", targetId: "sideFisher", floorId: 11, floorMode: "exact", scene: "TOWN" }, lines: ["釣魚翁：「湖裡那條魚，我守了三年。」", "隊長：「需要幫手嗎？」", "釣魚翁：「釣竿給你，耐心自己帶。」"], choice: null, setFlags: ["side_fisher"] },
  { id: "STORY_SIDE_HERBALIST", cat: "side", title: "靈魂之花", speaker: "squad", trigger: { targetType: "npc", targetId: "sideHerbalist", floorId: 14, floorMode: "exact", scene: "TOWN" }, lines: ["採藥人：「靈魂之花，只開在思念最深的地方。」", "隊長：「我去找找看。」", "採藥人：「小心食人花林，孩子。」"], choice: null, setFlags: ["side_herbalist"] },
  { id: "STORY_SIDE_SYLVIE", cat: "side", title: "希爾薇的補給哲學", speaker: "shopItem", trigger: { targetType: "npc", targetId: "shopItem", floorId: 1, floorMode: "min", scene: "TOWN", requireBoss: 1 }, lines: ["希爾薇：「藥水提前喝、水晶隨身帶，老話了。」", "隊長：「第一層領主倒下了，你的補給功不可沒。」", "希爾薇：「少來，活著回來買東西就是報答。」"], choice: { prompt: "買點什麼？", options: [{ label: "補滿藥水", setFlag: "sylvie_potions", reply: ["希爾薇：「好，給你挑最新鮮的。」"] }, { label: "聊聊上層行情", setFlag: "sylvie_market", reply: ["希爾薇：「上層物價漲，Col 省著點花。」"] }] }, setFlags: ["side_sylvie"] }
];
var FLOOR_STORY_THEMES = { 1: "開服封弊者", 2: "整編", 3: "黑貓團開組隊", 4: "水都", 5: "圈內推理", 6: "機關城", 7: "鬥技場", 8: "凍原", 9: "精靈戰爭", 10: "和風古都", 11: "湖畔結衣", 12: "假情報", 13: "毒氣迷宮", 14: "記憶之丘", 15: "水晶龍掉裝", 16: "商業都市", 17: "騎士團克拉帝爾", 18: "異常永久陣亡", 19: "青眼惡魔", 20: "紅玉宮終戰" };
var MEDAL_CONFIG = {};
for (let _f = 1;_f <= 20; _f++) {
  const _rate = Math.round((0.12 + (_f - 1) * (0.08 / 19)) * 100) / 100;
  MEDAL_CONFIG[_f] = { floor: _f, itemId: "MEDAL_F" + _f, name: "第 " + _f + " 層紀念章（" + FLOOR_STORY_THEMES[_f] + "）", rate: _rate, pity: 8, exchangeCol: 2000 * _f };
  ITEM_CONFIG["MEDAL_F" + _f] = { id: "MEDAL_F" + _f, name: MEDAL_CONFIG[_f].name, price: 0, undroppable: true, medalFloor: _f };
}
Object.assign(ITEM_CONFIG, {
  ACC_LISBETH_CHARM: { id: "ACC_LISBETH_CHARM", name: "莉茲貝特的鍛造錘飾", slot: "ACCESSORY", price: 12000, str: 8, hpBonus: 120 },
  ACC_YUI_HAIRPIN: { id: "ACC_YUI_HAIRPIN", name: "結衣的白色髮飾", slot: "ACCESSORY", price: 30000, str: 6, hpBonus: 300 },
  ACC_SACHI_BADGE: { id: "ACC_SACHI_BADGE", name: "幸的黑貓團徽章", slot: "ACCESSORY", price: 8000, str: 5, hpBonus: 150 },
  MAT_BLACKCAT_BELL: { id: "MAT_BLACKCAT_BELL", name: "黑貓鈴鐺", price: 0, undroppable: true }
});
{
  const _q2 = MAIN_QUESTS.find((q) => q.floor === 2);
  if (_q2 && !_q2.rewardItem)
    _q2.rewardItem = "ACC_LISBETH_CHARM";
  const _q11 = MAIN_QUESTS.find((q) => q.floor === 11);
  if (_q11 && !_q11.rewardItem)
    _q11.rewardItem = "ACC_YUI_HAIRPIN";
}
var CHARACTER_STORY_LINES = [
  { id: "LINE_NOVICE_F1", charId: "NOVICE", floor: 1, requireBoss: 1, title: "新手的第一課", lines: ["原創新手：「封弊者宣言那天，我才知道活下去要靠夥伴。」", "隊長：「第一層的教訓，一輩子都忘不了。」", "原創新手：「走吧，下一層還有更多人在等我們。」"] },
  { id: "LINE_BLACK_F1", charId: "BLACK_SWORDSMAN", floor: 1, requireBoss: 1, title: "封弊者的背影", lines: ["黑衣劍士：「仇恨衝我來就好，你們活下去。」", "隊長：「一個人背太重了。」", "黑衣劍士：「……習慣了。但謝謝。」"] },
  { id: "LINE_BLACK_F3", charId: "BLACK_SWORDSMAN", floor: 3, requireBoss: 3, title: "黑貓餘韻", lines: ["黑衣劍士：「黑貓團的事，我一直沒能放下。幸的笑容，還在眼前。」", "隊長：「帶著他們的份，一起活下去。」", "黑衣劍士：「嗯。組隊吧——這次，我不會再讓任何人倒下。」"] },
  { id: "LINE_BLACK_F15", charId: "BLACK_SWORDSMAN", floor: 15, requireBoss: 14, title: "二刀流的代價", lines: ["黑衣劍士：「二刀流曝光後，所有目光都盯著我。」", "隊長：「力量越大，責任越重。」", "黑衣劍士：「逐暗者與闡釋者，會斬開這座城。」"] },
  { id: "LINE_FLASH_F2", charId: "FLASH_RAPIER", floor: 2, requireTeam: true, title: "迷宮救援的伏筆", lines: ["閃光細劍使：「迷宮裡被你救下那天，我就決定跟你組隊。」", "隊長：「F3 黑貓團之後，正式編隊。」", "閃光細劍使：「約好了。Switch 的時機，交給我。」"] },
  { id: "LINE_FLASH_F9", charId: "FLASH_RAPIER", floor: 9, requireBoss: 8, title: "精靈戰爭前的約定", lines: ["閃光細劍使：「精靈戰爭的聖壇，聽說很美。」", "隊長：「打完這一層，一起去看。」", "閃光細劍使：「不許食言喔。」"] },
  { id: "LINE_FLASH_F17", charId: "FLASH_RAPIER", floor: 17, requireBoss: 16, title: "騎士團的閃光", lines: ["閃光細劍使：「血盟騎士團的副團長克拉帝爾，讓我很不安。」", "隊長：「我會盯著他。」", "閃光細劍使：「有你在，我就安心。」"] },
  { id: "LINE_HEAVY_F3", charId: "HEAVY_AXE", floor: 3, requireBoss: 4, title: "野外傭兵的斧", lines: ["重裝巨斧使：「F3 野外那一戰，你的劍讓我刮目相看。」", "隊長：「你的斧，也救了我一命。」", "重裝巨斧使：「水都之後，正式組隊。背後交給我。」"] },
  { id: "LINE_DARKELF_F4", charId: "DARK_ELF_KNIGHT", floor: 4, requireBoss: 6, title: "精靈的劍約", lines: ["黑精靈騎士：「水都一別，機關城又見。」", "隊長：「精靈戰爭的終點，一起去。」", "黑精靈騎士：「我的劍，與你同在。」"] },
  { id: "LINE_AGIL_F5", charId: "AGIL_AXE", floor: 5, requireBoss: 4, title: "商人的情報網", lines: ["艾基爾型：「圈內事件的情報，我這邊也有線索。」", "隊長：「你的店，真是攻略組的後勤。」", "艾基爾型：「中層玩家活下去，比賺錢重要。」"] },
  { id: "LINE_AGIL_F6", charId: "AGIL_AXE", floor: 6, requireBoss: 6, title: "機關城連動", lines: ["艾基爾型：「布拉格倒下，機關城的商路通了。」", "隊長：「正式入隊吧，艾基爾。」", "艾基爾型：「哈哈，盾牌與帳本，一起帶上。」"] },
  { id: "LINE_AGIL_F13", charId: "AGIL_AXE", floor: 13, requireBoss: 12, title: "毒氣迷宮前幕", lines: ["艾基爾型：「毒氣迷宮的防毒物資，我全包了。」", "隊長：「攻略組欠你太多。」", "艾基爾型：「活著回來，就是最好的回報。」"] },
  { id: "LINE_KLEIN_F4", charId: "KLEIN_KATANA", floor: 4, requireTeam: true, title: "風林火山的邀約", lines: ["克萊因型：「F3 組隊開放了！要不要加入風林火山？」", "隊長：「公會的旗，你扛得很好。」", "克萊因型：「那就並肩作戰吧，夥伴！」"] },
  { id: "LINE_KLEIN_F7", charId: "KLEIN_KATANA", floor: 7, requireBoss: 6, title: "鬥技場的太刀", lines: ["克萊因型：「鬥技場的獅子王，見識我的太刀！」", "隊長：「公會的大家都在看著。」", "克萊因型：「一個都不能少——這就是武士道！」"] },
  { id: "LINE_KLEIN_F16", charId: "KLEIN_KATANA", floor: 16, requireBoss: 15, title: "商業都市的酒", lines: ["克萊因型：「商業都市的酒館，攻略完來一杯？」", "隊長：「微笑棺木殘黨還沒清完。」", "克萊因型：「清完再喝，約好了！」"] },
  { id: "LINE_SILICA_F8", charId: "SILICA_TAMER", floor: 8, requireBoss: 7, title: "雪原的小龍", lines: ["西莉卡型：「畢娜在雪原受了傷，多虧你救了我們。」", "隊長：「靈魂之花會治好它的。」", "西莉卡型：「討伐寒冰女王後，正式組隊！」"] },
  { id: "LINE_SILICA_F12", charId: "SILICA_TAMER", floor: 12, requireBoss: 11, title: "假情報與小龍", lines: ["西莉卡型：「假情報害好多人受傷，畢娜也嚇壞了。」", "隊長：「情報要驗證，不能輕信。」", "西莉卡型：「嗯！我也會學著分辨。」"] },
  { id: "LINE_PALADIN_F19", charId: "PALADIN", floor: 19, requireBoss: 18, title: "紅玉宮前的彙整", lines: ["聖騎士團長：「F17 試煉之後，你已是騎士團認可的攻略者。」", "隊長：「青眼惡魔與紅玉宮，只剩最後兩步。」", "聖騎士團長：「盾與劍，一起走向解放。」"] }
];
STORY_SCRIPTS.push({ id: "STORY_NPC_LISBETH_FORGE", cat: "npc", title: "莉茲貝特的鍛造錘飾", speaker: "forge", trigger: { targetType: "npc", targetId: "forge", floorId: 2, floorMode: "min", scene: "TOWN", requireBoss: 2 }, lines: ["克勞德：「莉茲貝特托我轉交這個錘飾——她說好劍要配好主人。」", "隊長：「替我謝謝她。龍巢那趟，我陪她去。」", "克勞德：「哈哈，那丫頭聽到一定很高興。」"], choice: null, setFlags: ["npc_lisbeth_charm"] }, { id: "STORY_NPC_YUI_HAIRPIN", cat: "npc", title: "結衣的白色髮飾", speaker: "squad", trigger: { targetType: "npc", targetId: "squad", floorId: 11, floorMode: "exact", scene: "TOWN", requireBoss: 10 }, lines: ["情報官：「結衣托我把白色髮飾交給你，說是幸運符。」", "隊長：「告訴她，等我們攻略完，就帶她去看真正的湖。」", "情報官：「約定，我記下了。」"], choice: null, setFlags: ["npc_yui_hairpin"] }, { id: "STORY_NPC_SACHI_BADGE", cat: "npc", title: "幸的黑貓團徽章", speaker: "squad", trigger: { targetType: "npc", targetId: "squad", floorId: 3, floorMode: "min", scene: "TOWN", requireBoss: 3 }, lines: ["情報官：「黑貓團的遺物整理好了。幸的徽章，交給你保管。」", "隊長：「聖誕夜的約定，我不會忘。」", "情報官：「帶著他們的份，活下去。」"], choice: null, setFlags: ["npc_sachi_badge"] });
STORY_LOG_CONFIG.totalChapters = 240;
STORY_LOG_CONFIG.chaptersPerFloor = 12;
STORY_LOG_CONFIG.batch = 4;
VERSION_INFO.changelog.unshift({ build: "10-2-2", note: "9-2：F1-F20每層12章共240章（F11-20由每層5章擴充至12章：材料2/迷宮推進2/轉折交報2/紀念章1＋既有城鎮野外4＋領主1，舊章ID保留、領主章改號Qf_12，舊存檔以chapterId對映遷移_v6不卡死不重發獎勵）；紀念章MEDAL_F1~F20（迷宮菁英掉率12~20%＋累計8擊保底＋手冊Col兌換防軟鎖，手冊顯示收集狀態）；F3黑貓團後開放組隊/Switch（新存檔F1-F2單人、搭檔鎖定至F3事件完成，FLASH_RAPIER/HEAVY_AXE提示文案同步；舊存檔已組隊/已過F3不回收）；9角嚴格對齊CHARACTER_ROSTER不新增，莉茲貝特/結衣/幸以NPC劇情節點＋道具稱號承載；9角故事線18段接取續接條件（不卡主線，手冊人物分頁）；生活支線9條（聖誕黑貓追憶/圈內推理/靈魂之花/釣魚初試/釣魚王/雜燴兔狩獵祭/午睡便當/微笑棺木殘黨/解放紀念）＋既有F14靈魂之花保留；P0嚴格比對/迷霧禁尋路不回歸；存檔key不變，新增teamUnlocked/medalPity/storyLines欄位舊存檔預設相容" });
VERSION_INFO.changelog.unshift({ build: "10-5", note: "接圖與對話視窗改版：怪物拼圖1/2＋骸骨獵殺者單張拆D區17怪mob_*.webp、支線NPC拼圖拆A區10位npc_side_*.webp（湖畔釣魚翁/狩獵祭主辦人重複版各取一版映射無同ID衝突、花丘採藥人優先登記sprite＋模板fallback），小圖統一192x192去背trim置中腳底基線；希爾薇雙表情拆bust_sylvi_idle/wink、桐人亞絲娜同框拆bust_kirito/asuna，半身512x640（640x768比例容器）；ASSET_CONFIG.MOBS/NPCS/BUSTS＋drawMonsterArt/npcSpriteFor接線消通用模板；對話A槽左NPC半身（成交切wink）/B槽右隊長單人或雙人半身發言者提亮；獨立紅色商店視窗（開啟商店跳出、z45、關閉回對話不擠立繪）；缺圖fallback硬規則（A專屬→小圖置中→名稱徽章禁破圖、B搭檔缺圖收合/雙缺純文字保留商店按鈕、小圖不無上限放大）；守穩不新增F21+/核心數值/CRC32/#itemBar直排/Y鍵/防卡頓，驗收DV_CHECKLIST_10_5.md" });
VERSION_INFO.changelog.unshift({ build: "10-4-7", note: "皇家近衛劍士/近衛兵補圖（mob_knight＋金羽飾/白盾金十字，消淡紫橢圓占位）；灰藍直條根治（drawPillar fallback 改群系石柱繪製）；紅框AOE疊加收斂（填色alpha降、重疊去重、逾6淡框）；群聚名牌血條防疊（名牌優先序＋血條階梯錯位，drawLabel避讓3→5次）；三大主城（F1-10河橋城堡、F11-15懸崖港灣、F16-20半合掌雪村陡峭覆雪三角屋頂）對齊野外擺飾，碰撞/河橋骨架不變；20+10玩家實跑10-4-6R全破22/30（桌面15/20手機7/10）成就51.9，報告REPORT_30_PLAYERS_10_4_6R.md；守穩42x42/CRC32/Y鍵/E不誤放R，數值不變" });
VERSION_INFO.changelog.unshift({ build: "10-4-6R", note: "砍除123視覺補強保流暢度（移除窗格燈柱馬車巨石暖光描邊重繪/外圍遠景剪影山丘瀑布/鍛造營火火花微動態，邊緣改單次純色填色，迷宮照明與NPC/怪物模板改純色alpha、無逐幀CanvasGradient/shadowBlur）；保留：缺圖NPC專屬模板補繪（商業都市巡邏隊長盔甲長槍盾/湖畔釣魚翁釣竿斗笠/狩獵祭主辦人祭典頭巾鈴鐺/艾基爾型等羈絆NPC角色立繪，禁無臉色球，遮擋半透明保留）；名牌高對比Pill依群系切換（雪地深藍底亮邊/暗地金白字深框）＋避右上小地圖；E/R根治（無目標不fallback放R＋260ms防連發鎖長按不連發）；傳送門判定1.6→2.9格360度；迷宮底色拉亮＋玩家暖光＋領主門導引光柱；領主門面板空值守門pageerror=0；長橫幅自適應縮字省略截斷；F16微笑棺木刺客補sprite＋紅領巾笑臉徽記、未知怪物模板禁黑球；右下技能鍵K改Y（標籤/KeyY/提示同步，亮黃可用灰色冷卻不變）" });
VERSION_INFO.changelog.unshift({ build: "10-5-1", note: "對話半身圖空白修復：排查 bust_* key/映射/z-index/overflow（檔案512x640 RGBA與ASSET_CONFIG.BUSTS/DIALOGUE_PORTRAITS映射無誤，根因為圖預設opacity:0只靠inline onload加vnImgOk105顯形，載入競態/快取未觸發即整塊留黑，且bust容器無明確寬度）；改圖預設opacity:1、vnImgSweep1051於showPanel渲染後掃描complete/naturalWidth補加vnImgOk105或走既有fallback鏈（半身→小圖→名稱徽章）、載入中顯示名稱徽章保底，A槽希爾薇idle/成交wink、B槽桐人/亞絲娜單雙人同規則禁留黑。消除底部水平捲軸：#panel/vnStage/vnTop/vnBottom overflow-x:hidden、bust容器width:min(250px,100%)+aspect-ratio 5/6、A/B槽flex min-width:0（雙人B槽62%/A槽36%）、hub按鈕改grid兩欄min-width:0換行縮放（壓過#panel button.vnHubBtn width:230px特異度），402x874四鈕完整無橫捲。觸控鍵盤預設顯示：touchVisible1045不再依pointer:fine預設隱藏、新偏好key sao_touch_ui_1051（不繼承舊sao_touch_ui_1045隱藏偏好）、kbdFab icon手動切換記偏好；syncDlgTouch1051於對話vnStage/紅色商店開啟期間加body.dlgTouchHide1051暫時收合#touch/#combat防擋、關閉恢復，linkGate與桌機HUD幾何不變。守穩數值/CRC32三條/不新增F21+/防卡頓，驗收DV_CHECKLIST_10_5_1.md" });
VERSION_INFO.changelog.unshift({ build: "10-5-2", note: "對話立繪框內疊字/殘影根治＋9張半身接線：根因為10-5-1名稱保底層.vnNameOnly105絕對定位墊在透明半身圖後透出胸口；vnFigureHtml105不再輸出框內名稱層、CSS強制.vnNameOnly105 display:none，名稱僅顯示框外下方膠囊figcaption.dlgNameBadge，A槽缺圖fallback隱藏立繪框只留下方膠囊、B槽搭檔缺圖收合單人/雙缺純文字保留商店按鈕，禁破圖；A/B槽overflow:hidden+isolation、發言者scale 1.03 origin bottom不溢框，402x874/1280x800 overflow-x:hidden無水平捲軸，觸控鍵盤預設顯示與紅色商店視窗不變。素材image-b14f9556（3男角）/image-07ee1a34（上4NPC下2角色）接縫折線切分（阿爾戈筆記本繞行）、黑底flood-fill去背保留深色描邊、最大連通域去鄰角殘影，trim置中512x640 WebP（640x768比例容器，沿用既有半身規格）：bust_f1_equip巴爾特/bust_f1_smith克勞德/bust_f1_admin茅場/bust_f1_info情報官/bust_f1_argo阿爾戈/bust_f1_gate轉移門/bust_f1_scout_alt備用（接商業都市巡邏隊長sideRemnant、不與巴爾特/克勞德同ID）/bust_novice新手（B槽隊長預設）/bust_silica西莉卡（保留肩上小龍）；ASSET_CONFIG.BUSTS預載+DIALOGUE_PORTRAITS（shopEquip/forge/squad/gate/argo/ARGO/admin/ADMIN/NOVICE/SILICA_TAMER/BEAST_TAMER/sideRemnant/scoutAlt）+CHAR_BUST_105接線，西莉卡別名改指SILICA_TAMER專屬半身。守穩10-3核心數值/CRC32三條/不新增F21+/#itemBar直排/R-T零交集/Y鍵/防卡頓，驗收DV_CHECKLIST_10_5_2.md" });
VERSION_INFO.changelog.unshift({ build: "10-5-3", note: "B槽暗色修復＋4人角色擴充：根因為.vnDim三層CSS（10-5 .vnFigure105.vnDim .vnBustImg105.vnImgOk105、10-5-1覆寫、舊.vnDim .vnPortrait）對非發言者套opacity .55＋brightness 0.62＋saturate 0.8，NPC對話時B槽桐人/亞絲娜被壓成暗色剪影；全數移除壓暗與發言者brightness(1.08/1.1)提亮，A/B槽皆opacity:1、100%亮度，焦點僅.vnActive金色外框光暈box-shadow（scale統一1），名稱膠囊opacity:1不淡出，10-5-3權威CSS區塊兜底。素材image-7cd3bf38（左至右莉茲貝特/結衣/幸/克萊因）接縫x299/496→488折線（避幸矛尖殘影）/749切分、黑底flood-fill去背保留深色描邊、最大連通域去鄰角殘影、統一縮放底部基線對齊512x640 WebP（640x768比例容器，沿用既有半身規格防體積過大）：bust_lisbeth/bust_yui/bust_sachi/bust_klein；ASSET_CONFIG.BUSTS登記預載、DIALOGUE_PORTRAITS新增LISBETH/YUI/SACHI與KLEIN_KATANA/RED_SAMURAI掛bust_klein（對話/B槽取代共用char_samurai小圖，地圖小sprite不變）、CHAR_BUST_105新增KLEIN_KATANA/RED_SAMURAI/LISBETH/YUI/SACHI B區搭檔映射、CHAR_SPEAKER_NAMES_105補四人發言者判定、別名克萊因/紅髮太刀改指KLEIN_KATANA並加莉茲貝特/結衣/幸的徽章（NPC劇情節點A槽可顯示半身，9角名冊不新增可操作角色）。守穩10-3核心數值/CRC32三條/不新增F21+/框內零疊字/無水平捲軸/觸控鍵盤預設顯示/紅色商店視窗，驗收DV_CHECKLIST_10_5_3.md" });
VERSION_INFO.changelog.unshift({ build: "10-5-3R", note: "模組化原始碼拆分（R=refactor）：10-5-3託管單檔依bundle區段標記拆回css/base|hud|controls|modals|vn|fixes六檔（尾端權威CSS併入fixes.css末尾保cascade）、data/index與分類轉出（chars/skills/items/shops/enemies/bosses/npcs/floors＋story/main_f1_5|bonds|side轉出、main_f6_10/main_f11_20實作）、engine/iso|render|audio|save、gameplay/combat|ai|quests|economy|gm、ui/hud|menu|shop_ui|vn_ui|touch_ui分類轉出、根目錄data_core/engine_core/gameplay_core/ui_core四core＋main.js＋index.html骨架（仿10-3 output_1227_0217結構）；import/export依跨段引用自動還原，成就系統位於data_core段形成data↔engine/gameplay/ui循環、main.js以engine優先import順序守衛求值順序（story→gameplay→ui→data→engine→main，engine頂層讀CONFIG前data已求值）；託管shim（__saoConfirm雙擊確認/觸控守衛/返回LINK二次確認/統計面板切換）併入main.js保行為一致；打包zip英文內部路徑sao-10-5-3r/含assets圖檔，靜態伺服器可玩。數值/存檔key/道具ID/CRC32/9角名冊全數不改；1+1真玩家（桌面1280x800＋手機402x874）模組版可玩實跑見REPORT_2_PLAYERS_10_5_3R.md，驗收DV_CHECKLIST_10_5_3R.md" });
  VERSION_INFO.changelog.unshift({ build: "10-5-4", note: "GitHub Pages bust半身空白修復（情報官等A/B槽空白、空間版正常）：根因為bust載入失敗時inline onerror與vnImgSweep1051 error監聽同事件雙觸發vnImgFallback105，第一觸發切小圖、第二觸發直接隱藏立繪框（A槽框消失、B槽雙缺退純文字），小圖fallback沒機會顯示；Pages慢速/快取舊404/新舊檔混版時首載失敗即整槽空白。修復：fallback同src防重入＋分段重試（bust原圖→bust ?v=10-5-4 cache-bust→小圖→小圖cache-bust→才隱藏，vnFigureHtml105/dialoguePortraitHtml補data-bust-src）、sweep延遲400/2500ms複查不在渲染同幀判死、SpriteAssets預載失敗cache-bust重試一次、CSS權威層opacity:1!important、模組版css/main.js/import全加?v=10-5-4防Pages快取混版、補favicon消404。數值/存檔key/CRC32/9角名冊不改；1+1真玩家模組版子路徑/Say-Oh/＋注入bust首載404實跑見REPORT_2_PLAYERS_10_5_4.md，驗收DV_CHECKLIST_10_5_4.md" });
var EQUIP_SLOTS = ["WEAPON", "OFFHAND", "HELM", "ARMOR", "GLOVES", "BOOTS"];
var EQUIP_SLOT_NAMES = { WEAPON: "主武器", OFFHAND: "副手/盾牌", HELM: "頭盔", ARMOR: "胸甲", GLOVES: "護手/手套", BOOTS: "靴子/護腿" };
var RARITY_TIERS = { white: { name: "普通", color: "#e8ecf8", maxUpgrade: 5, matId: "BOAR_TUSK", matCount: 2 }, blue: { name: "精良", color: "#4da3ff", maxUpgrade: 8, matId: "ORE_STEEL", matCount: 2 }, purple: { name: "稀有", color: "#b26bff", maxUpgrade: 12, matId: "ORE_MITHRIL", matCount: 2 }, gold: { name: "傳說", color: "#ffd76a", maxUpgrade: 15, matId: "MAT_LEGEND_CORE", matCount: 1 } };
var POTION_TIERS_1023 = ["POTION_HP_SMALL", "POTION_HP_MID", "POTION_HP_LARGE", "POTION_HP_ELIXIR"];

/* 10-2-5 裝備稀有度三來源分表＋樓層掉落池：野外基準 F1 70/22/6/2 → F20 25/27/28/20 線性插值；迷宮白-6 藍紫金各+2；首領白-12 各+4 */
var RARITY_KEYS_1025 = ["white", "blue", "purple", "gold"];
function rarityWeightsFor(floor, source) {
  const f = Math.max(1, Math.min(20, Math.round(floor || 1))), t = (f - 1) / 19;
  const base = [70 + (25 - 70) * t, 22 + (27 - 22) * t, 6 + (28 - 6) * t, 2 + (20 - 2) * t];
  const shift = source === "boss" ? 4 : source === "dungeon" ? 2 : 0;
  const w = [Math.max(0, base[0] - shift * 3), Math.max(0, base[1] + shift), Math.max(0, base[2] + shift), Math.max(0, base[3] + shift)];
  const sum = w.reduce((a, b) => a + b, 0) || 1;
  const out = {};
  RARITY_KEYS_1025.forEach((k, i) => out[k] = w[i] / sum * 100);
  return out;
}
function rollRarity(floor, source, rng) {
  const w = rarityWeightsFor(floor, source);
  let r = (rng ? rng() : Math.random()) * 100;
  for (const k of RARITY_KEYS_1025) { r -= w[k]; if (r < 0) return k; }
  return "gold";
}
/* 樓層裝備池：F1-F20 x 白藍紫金 x 7 部位，稀有度寫入欄位（不再只靠價格推導，修 F8-F20 紫裝歸零） */
var DROP_GEAR_SLOTS_1025 = ["WEAPON", "OFFHAND", "HELM", "ARMOR", "GLOVES", "BOOTS", "ACCESSORY"];
(function buildDropGear1025() {
  const slotName = { WEAPON: "劍", OFFHAND: "盾", HELM: "盔", ARMOR: "甲", GLOVES: "手套", BOOTS: "靴", ACCESSORY: "徽章" };
  /* 10-3 秘銀系列辨識度：紫裝依樓層段加前綴形容（ID 不變、存檔相容），同部位跨層不再同名撞車 */
  const mithrilTag = (f) => f <= 5 ? "初鍛" : f <= 10 ? "精煉" : f <= 13 ? "湖畔" : f <= 16 ? "影紋" : f <= 19 ? "聖銀" : "解放";
  const tier = { white: { pre: "制式", mult: 1, price: 300, sell: (f) => 40 + f * 10 }, blue: { pre: "精鋼", mult: 1.35, price: 1200, sell: (f) => 150 + f * 40 }, purple: { pre: "秘銀", mult: 1.8, price: 4500, sell: (f) => 600 + f * 120 }, gold: { pre: "傳說", mult: 2.4, price: 12000, sell: (f) => 2000 + f * 400 } };
  for (let f = 1; f <= 20; f++)
    for (const rk of RARITY_KEYS_1025) {
      const T = tier[rk];
      for (const slot of DROP_GEAR_SLOTS_1025) {
        const id = "DROP_F" + f + "_" + rk.toUpperCase() + "_" + slot;
        const it = { id, name: "F" + f + " " + (rk === "purple" ? mithrilTag(f) + T.pre : T.pre) + slotName[slot], slot, rarity: rk, floor: f, price: T.price, sellPrice: T.sell(f) };
        if (slot === "WEAPON") it.atk = Math.round((6 + f * 2.2) * T.mult);
        else if (slot === "ARMOR") { it.def = Math.round((1.5 + f * 0.55) * T.mult); it.hpBonus = Math.round((15 + f * 12) * T.mult); }
        else if (slot === "ACCESSORY") { it.str = Math.round((2 + f * 0.8) * T.mult); it.hpBonus = Math.round((5 + f * 6) * T.mult); }
        else { it.def = Math.round((0.8 + f * 0.32) * T.mult); it.hpBonus = Math.round((6 + f * 5) * T.mult); if (slot === "GLOVES") it.str = Math.round((1 + f * 0.4) * T.mult); }
        ITEM_CONFIG[id] = it;
      }
    }
})();
function rollEquipmentDrop(floor, source, rng) {
  const f = Math.max(1, Math.min(20, Math.round(floor || 1)));
  const rk = rollRarity(f, source, rng);
  const slot = DROP_GEAR_SLOTS_1025[Math.floor((rng ? rng() : Math.random()) * DROP_GEAR_SLOTS_1025.length)];
  return "DROP_F" + f + "_" + rk.toUpperCase() + "_" + slot;
}
function equipmentDropChance(cfg, scene) {
  if (cfg && cfg.isElite) return 0.4;
  return scene === "LABYRINTH" ? 0.15 : 0.1;
}
function forgeTierFor(id, nextLv) { const t = upgradeTier(nextLv), r = RARITY_TIERS[rarityOfItem(id)]; return Object.assign({}, t, { reqMat: r.matId, matCount: r.matCount, rarity: rarityOfItem(id) }); }
function forgeMatDropsForFloor(floor) { const f = Math.max(1, Math.min(20, floor || 1)), out = [{ itemId: "BOAR_TUSK", chance: 0.35, min: 1, max: 2 }]; if (f >= 2) out.push({ itemId: "ORE_STEEL", chance: f >= 6 ? 0.4 : 0.25, min: 1, max: 2 }); if (f >= 3) out.push({ itemId: "ORE_MITHRIL", chance: f >= 11 ? 0.4 : 0.2, min: 1, max: 2 }); if (f >= 16) out.push({ itemId: "MAT_LEGEND_CORE", chance: 0.18, min: 1, max: 1 }); return out; }
function upgradeKey(who, slot, id) { return who + ":" + slot + ":" + id; }
function getUpgradeLv(who, slot, id) { if (!S.player || !id) return 0; S.player.upgrades = S.player.upgrades || {}; const k = upgradeKey(who, slot, id); if (S.player.upgrades[k] == null && S.player.upgrades[id] != null) S.player.upgrades[k] = S.player.upgrades[id]; return S.player.upgrades[k] || 0; }
function setUpgradeLv(who, slot, id, lv) { S.player.upgrades = S.player.upgrades || {}; S.player.upgrades[upgradeKey(who, slot, id)] = Math.max(0, lv); return S.player.upgrades[upgradeKey(who, slot, id)]; }
function rarityOfItem(id) {
  if (!id)
    return "white";
  const it = typeof ITEM_CONFIG !== "undefined" && ITEM_CONFIG[id] || {};
  if (it.rarity && RARITY_TIERS[it.rarity])
    return it.rarity;
  const p = it.price || 0;
  if (/HOLY|ELUCIDATOR|LEGEND|妖刀/.test(id + (it.name || "")) || p >= 8000)
    return "gold";
  if (/MITHRIL|ELF|RAIKO|TITAN|KATANA|秘銀|精靈/.test(id + (it.name || "")) || p >= 3000)
    return "purple";
  if (/STEEL|DARK|鋼|暗/.test(id + (it.name || "")) || p >= 800)
    return "blue";
  return "white";
}

/* 10-2-6 結構派平衡層：奇蹟上限／保底降階／額外三件分段／拆解回收／後期金幣斜率 */
var BALANCE_1026 = {
  version: "10-2-6",
  miracle: { hpRatio: 0.20, perBattle: 1 },
  bossGuaranteeDowngradeFloors: [6, 10],
  extraGuaranteeStages: [{ min: 1, max: 10, count: 0 }, { min: 11, max: 13, count: 1 }, { min: 14, max: 16, count: 2 }, { min: 17, max: 20, count: 3 }],
  economy: { monster: [0.62, 0.40], boss: [0.52, 0.34], quest: [0.55, 0.38], sell: [0.60, 0.42], chest: [0.55, 0.38] },
  earlySoloBoss: { maxFloor: 2, damageMult: 0.72, f2HpMult: 0.85 }
};
/* ===== 10-3 成就系統（100 項）：註冊表 + 事件鉤子 + 存檔遷移 =====
   獎勵防通膨：稱號/徽章/少量分材/重鑄胚子，不直接發放大量 Col。
   #100 僅檢查前 99 項解鎖數（排除自身），解鎖後不重入。 */
var ACH_CATS_103 = ["探索與地圖", "狩獵與討伐", "經濟與貿易", "鍛造與拆解", "切換與協作", "委託與劇情", "裝備與收藏", "生存與資源", "挑戰與彩蛋", "終極成就"];
/* [id, 分類idx, 名稱, 條件, 獎勵, 統計key, 目標] */
var ACH_DEFS_103 = [
  [1,0,"初踏艾恩葛朗特","進入 F1 並完成首次移動","探索者徽章","moved",1],
  [2,0,"前鋒起步","抵達 F5","稱號：前鋒見習","maxFloor",5],
  [3,0,"中層行者","抵達 F10","傳送手續費減免提示","maxFloor",10],
  [4,0,"迷宮探勘者","累計進入迷宮 10 次","初階分材 ×2","dungeonEntries",10],
  [5,0,"菁英獵手","累計擊殺菁英怪 15 隻","中階分材 ×1","eliteKills",15],
  [6,0,"湖畔旅人","造訪 F11 相關區域","稱號：湖畔客","visited11",1],
  [7,0,"高層遠征隊","抵達 F15","中階分材 ×2","maxFloor",15],
  [8,0,"頂層曙光","抵達 F20","稱號：登峰者","maxFloor",20],
  [9,0,"不走回頭路","連續 5 層未回城即推進","探索者徽章","maxNoTownStreak",5],
  [10,0,"全域踏破","單輪走過 F1–F20 所有樓層","稱號：艾恩葛朗特旅人","floorsVisitedCount",20],
  [11,0,"地圖全開","解鎖 F1–F20 全部樓層與傳送節點","稱號：活地圖","unlockedFloor",20],
  [12,1,"初試鋒芒","累計擊殺魔物 50 隻","初階分材 ×2","kills",50],
  [13,1,"草原清道夫","累計擊殺魔物 200 隻","初階分材 ×3","kills",200],
  [14,1,"攻略組主力","累計擊殺魔物 500 隻","中階分材 ×2","kills",500],
  [15,1,"百戰屠戮者","累計擊殺魔物 1,000 隻","稱號：百戰者","kills",1000],
  [16,1,"殺豬英雄","累計擊殺野豬／雜燴兔系魔物 100 隻","稱號：殺豬英雄","pigKills",100],
  [17,1,"豬群噩夢","累計擊殺野豬／雜燴兔系魔物 300 隻","中階分材 ×2","pigKills",300],
  [18,1,"首領初見","擊敗任一樓層首領","討伐徽章","bossKills",1],
  [19,1,"層主討伐者","累計擊殺首領 10 次","中階分材 ×2","bossKills",10],
  [20,1,"樓層解放者","累計擊殺首領 20 次","高階分材 ×1","bossKills",20],
  [21,1,"最後一擊","觸發首領最後一擊獎勵 5 次","稱號：終結者","lastHitRewards",5],
  [22,1,"無傷壓制","單場首領戰隊伍全員存活通關","稱號：零損攻略","bossNoDownClear",1],
  [23,2,"第一桶金","累計獲得 100k Col","商會徽章","colEarned",100000],
  [24,2,"小康商人","累計獲得 500k Col","稱號：行商","colEarned",500000],
  [25,2,"資產百萬","累計獲得 1,000k Col","中階分材 ×1","colEarned",1000000],
  [26,2,"商會大亨","累計獲得 3,000k Col","稱號：商會巨賈","colEarned",3000000],
  [27,2,"家財萬貫","單次持有或累計達 6,000k Col","稱號：家財萬貫","colPeak",6000000],
  [28,2,"拍賣行常客","累計出售裝備／道具 30 次","初階分材 ×2","sells",30],
  [29,2,"清倉專家","累計出售裝備／道具 100 次","中階分材 ×1","sells",100],
  [30,2,"寶箱開鎖師","開啟 F1–F20 全部樓層迷宮寶箱 20 次","重鑄胚子 ×1","chests",20],
  [31,2,"精打細算","單層淨賺為正且藥水花費低於門檻","稱號：節流達人","frugalFloor",1],
  [32,2,"逆風翻盤","結餘低於 50k 時仍推進至下一層","徽章：背水一戰","comebackClear",1],
  [33,2,"財政穩健","通關 F20 且結餘維持在合理區間","稱號：帳本守護者","stableFinance",1],
  [34,3,"鐵砧初體驗","完成首次裝備強化","重鑄胚子 ×1","forgeCount",1],
  [35,3,"職人學徒","累計強化 10 次","初階分材 ×2","forgeCount",10],
  [36,3,"錘聲不息","累計強化 30 次","中階分材 ×2","forgeCount",30],
  [37,3,"強化魔人","累計強化／重鑄 80 次","稱號：強化魔人","forgeCount",80],
  [38,3,"拆解回收員","累計拆解裝備 10 件","傳說核心 ×1","salvageCount",10],
  [39,3,"資源再生師","累計拆解裝備 30 件","重鑄胚子 ×2","salvageCount",30],
  [40,3,"廢鐵變黃金","累計拆解裝備 60 件","傳說核心 ×2","salvageCount",60],
  [41,3,"胚子大師","使用重鑄胚子完成保護／重鑄 10 次","稱號：重鑄匠師","embryoUse",10],
  [42,3,"零降級奇蹟","連續 5 次強化未發生降級","徽章：歐氣鐵匠","maxNoDownStreak",5],
  [43,3,"滿級神兵","任一槽位強化達標上限","稱號：神兵鑄造者","forgeMaxed",1],
  [44,3,"全槽精煉","穿戴中裝備全數完成至少一次強化","稱號：百煉成鋼","allSlotsForged",1],
  [45,4,"默契起點","首次完成 Switch 切換","羈絆徽章","switchCount",1],
  [46,4,"換陣節奏","累計 Switch 50 次","初階分材 ×2","switchCount",50],
  [47,4,"雙人華爾滋","累計 Switch 150 次","中階分材 ×2","switchCount",150],
  [48,4,"換陣大師","累計 Switch 300 次","稱號：換陣大師","switchCount",300],
  [49,4,"搭檔後盾","救援／拉起倒地搭檔 5 次","稱號：可靠夥伴","rescueCount",5],
  [50,4,"斧盾雙璧","搭檔裝備重型武器並通關 1 層","羈絆徽章","axePartnerClear",1],
  [51,4,"爆發接力","單場戰鬥同時觸發技能爆發與 Switch 爆發","中階分材 ×1","burstRelay",1],
  [52,4,"零倒地同行","連續 5 層搭檔零倒地","稱號：鐵壁搭檔","maxPartnerSafeStreak",5],
  [53,4,"劍技連攜","累計施放劍技 100 次","初階分材 ×2","skillCount",100],
  [54,4,"奧義解放","累計施放終極技能／奧義 30 次","中階分材 ×1","ultCount",30],
  [55,4,"攻守一體","單次首領戰完成 10 次以上有效 Switch","稱號：攻守雙修","bossSwitchMax",10],
  [56,5,"情報網連線","承接首個主線或支線委託","徽章：情報通","questAccepted",1],
  [57,5,"跑腿小幫手","完成 3 個委託","初階分材 ×1","questDone",3],
  [58,5,"委託常客","完成 8 個委託","中階分材 ×1","questDone",8],
  [59,5,"委託達人","完成全部主線與支線委託","稱號：委託達人","allQuestsDone",1],
  [60,5,"鍛造真相","完成 F2 鍛造事件相關委託","紀念徽章","questF2Done",1],
  [61,5,"黑貓追憶","完成 F3 相關委託","稱號：黑貓同行者","questF3Done",1],
  [62,5,"湖畔傳說","完成 F11 釣魚／湖畔委託","重鑄胚子 ×1","questF11Done",1],
  [63,5,"採藥人信賴","完成採集類委託 5 次","初階分材 ×2","gatherQuestDone",5],
  [64,5,"治安維護者","完成討伐／巡邏類委託 5 次","中階分材 ×1","patrolQuestDone",5],
  [65,5,"解放見證人","完成 F20 解放紀念委託","稱號：解放見證者","questF20Done",1],
  [66,5,"劇情全閱","完整走完主線節點不中斷","稱號：物語編年史","allMainDone",1],
  [67,6,"藍裝普及","同時穿戴 6 件以上藍色品質裝備","初階分材 ×1","equipBlue",6],
  [68,6,"紫裝共鳴","同時穿戴 3 件以上紫色品質裝備","中階分材 ×1","equipPurple",3],
  [69,6,"紫裝陣容","同時穿戴 6 件以上紫色品質裝備","重鑄胚子 ×1","equipPurple",6],
  [70,6,"金光閃閃","首次穿戴金色品質裝備","徽章：金耀初現","equipGold",1],
  [71,6,"半壁江山","同時穿戴 6 件金色裝備","中階分材 ×2","equipGold",6],
  [72,6,"金裝主力","同時穿戴 10 件金色裝備","高階分材 ×1","equipGold",10],
  [73,6,"滿貫金裝","12 槽全數穿戴金色裝備","稱號：全金陣容","equipGold",12],
  [74,6,"招牌收藏家","取得任一首領招牌裝備","稱號：銘印收藏家","signatureOwned",1],
  [75,6,"後期解鎖","在 F11–F20 取得分段新增裝備 1 件","重鑄胚子 ×1","lateGearCount",1],
  [76,6,"三件齊鳴","在 F17–F20 集齊 3 類分段新增裝備","高階分材 ×1","lateGearTypes",3],
  [77,6,"圖鑑半百","累計登錄 50 種不同裝備／道具","稱號：圖鑑編纂者","dexCount",50],
  [78,7,"藥罐子","累計使用藥水 50 罐","初階分材 ×1","potionUse",50],
  [79,7,"續戰專家","累計使用藥水 150 罐","中階分材 ×1","potionUse",150],
  [80,7,"補血海","累計使用藥水 300 罐","重鑄胚子 ×1","potionUse",300],
  [81,7,"奇蹟見證","觸發奇蹟復活水晶 1 次","徽章：奇蹟生還","miracleUse",1],
  [82,7,"絕處逢生","單輪累計觸發奇蹟復活水晶 10 次","稱號：不屈意志","miracleUse",10],
  [83,7,"死裡逃生","血量低於 10% 後成功擊殺首領","稱號：刀尖起舞","lowHpBossKill",1],
  [84,7,"節制之刃","單次通關樓層不使用任何復活水晶","徽章：純粹攻略","noReviveClear",1],
  [85,7,"頂級饗宴","使用頂級藥水 20 罐","高階分材 ×1","topPotionUse",20],
  [86,7,"穩如泰山","單場首領戰結束時血量高於 70%","稱號：鋼鐵防線","bossHighHpClear",1],
  [87,7,"存檔無憂","完成一次存檔→讀檔往返（或舊存檔遷移）驗證","系統徽章","migrated",1],
  [88,7,"雙端制霸","分別在桌面與手機端完成推進","稱號：跨端旅人","dualDevice",1],
  [89,8,"孤狼速通","全程 0 次 Switch 仍推進至 F10 以上","稱號：孤狼","loneWolf10",1],
  [90,8,"極限衝刺","全程 0 次 Switch 通關 F20","稱號：疾風孤狼","loneWolf20",1],
  [91,8,"混沌試煉","在低容錯狀態下完成 5 層推進","徽章：混沌行者","lowHpClearFloors",5],
  [92,8,"苦行僧","低花費／少購藥條件下完成 5 層","徽章：苦行僧","asceticFloors",5],
  [93,8,"屬性偏科","單一主屬性配點佔比超過 70%","稱號：偏執流派","statSkew",1],
  [94,8,"均衡之道","四維／攻防成長分佈平均","稱號：調和者","statBalanced",1],
  [95,8,"深夜攻略","在裝置當地時間 00:00–05:59 完成一次樓層討伐","彩蛋徽章","nightClear",1],
  [96,8,"種子旅人","聊天輸入 /seed 數字 指定 RNG 種子並通關 F20","測試徽章","seedRun",1],
  [97,8,"破千連擊","累計造成總傷害達 1,000,000","稱號：毀滅之刃","totalDamage",1000000],
  [98,8,"逆轉勝","團滅邊緣靠搭檔與藥水反殺首領","稱號：絕地反擊","comebackBossKill",1],
  [99,8,"百鍊成神","角色等級達 150 以上並通關 F20","稱號：頂點劍士","apexClear",1],
  [100,9,"成就非凡","解鎖 #001–#099 全部 99 項成就","終極稱號：成就非凡＋專屬邊框／特效","achUnlocked99",99]
].map(function (a) { return { id: a[0], cat: a[1], name: a[2], cond: a[3], reward: a[4], key: a[5], target: a[6] }; });
var ACH_MAT_103 = { "初階分材": "ORE_STEEL", "中階分材": "ORE_MITHRIL", "高階分材": "MAT_LEGEND_CORE", "傳說核心": "MAT_LEGEND_CORE", "重鑄胚子": "MAT_REFORGE_EMBRYO" };
function achEnsure() {
  if (typeof S === "undefined" || !S.player) return null;
  var p = S.player;
  if (!p.achievements || typeof p.achievements !== "object" || Array.isArray(p.achievements)) p.achievements = {};
  if (!Array.isArray(p.titles)) p.titles = [];
  if (!p.achStats || typeof p.achStats !== "object" || Array.isArray(p.achStats)) p.achStats = {};
  if (!p.bossMaxHit || typeof p.bossMaxHit !== "object" || Array.isArray(p.bossMaxHit)) p.bossMaxHit = {};
  var st = p.achStats;
  if (st._seeded103 !== 1) {
    st._seeded103 = 1;
    st.kills = Math.max(st.kills || 0, p.kills || 0);
    st.bossKills = Math.max(st.bossKills || 0, Object.keys(p.bossCleared || {}).filter(function (k) { return p.bossCleared[k]; }).length);
    st.chests = Math.max(st.chests || 0, Object.keys(p.chestOpened || {}).filter(function (k) { return p.chestOpened[k]; }).length);
    st.maxFloor = Math.max(st.maxFloor || 0, p.floor || 1, p.unlocked || 1);
    st.colEarned = Math.max(st.colEarned || 0, p.col || 0);
    st.colPeak = Math.max(st.colPeak || 0, p.col || 0);
    st._lastCol = p.col || 0;
    st.floorsVisited = st.floorsVisited || {};
    st.floorsVisited[p.floor || 1] = 1;
    if (p.unlocked) for (var f = 1; f <= Math.min(20, p.unlocked); f++) st.floorsVisited[f] = 1;
  }
  return st;
}
function achStat(key) { var st = achEnsure(); return st ? (+st[key] || 0) : 0; }
function achBump(key, n) { var st = achEnsure(); if (st) st[key] = (+st[key] || 0) + (n == null ? 1 : n); }
function achMax(key, v) { var st = achEnsure(); if (st && v > (+st[key] || 0)) st[key] = v; }
function achUnlockedCount(exclude100) {
  if (!S.player || !S.player.achievements) return 0;
  var n = 0;
  for (var i = 0; i < ACH_DEFS_103.length; i++) {
    var d = ACH_DEFS_103[i];
    if (exclude100 && d.id === 100) continue;
    if (S.player.achievements[d.id] && S.player.achievements[d.id].unlockedAt) n++;
  }
  return n;
}
function achGrantReward(d) {
  var p = S.player, r = d.reward;
  var tm = r.match(/稱號：([^＋]+)/);
  if (tm && !p.titles.includes(tm[1])) p.titles.push(tm[1]);
  if (/徽章/.test(r) && !tm) { var bn = r.replace(/^徽章：/, ""); if (!p.titles.includes(bn)) p.titles.push(bn); }
  for (var k in ACH_MAT_103) {
    if (r.indexOf(k) === 0) {
      var m = r.match(/×(\d+)/), n = m ? +m[1] : 1;
      if (ITEM_CONFIG[ACH_MAT_103[k]]) addItem(ACH_MAT_103[k], n);
    }
  }
}
/* 10-3-3 委託防呆：狀態集合判定。只認已知主線樓層(1-20)/已知支線 ID，
   狀態正規化 available/active/ready/done（舊格式 done/accepted 布林相容），
   未知 ID、重複鍵、亂序完成都不灌水；採集/巡邏以明確 ID 集合計數，
   巡邏集合保留 SMILING|REMNANT 判定（SIDE_SMILING_REMNANT）並納入阿爾戈討伐委託樓層集合。 */
var QUEST_STATES_1033 = ["available", "active", "ready", "done"];
function questStateOf(v) {
  if (!v || typeof v !== "object") return "";
  if (QUEST_STATES_1033.includes(v.state)) return v.state;
  if (v.done) return "done";
  if (v.accepted) return "active";
  return "";
}
var GATHER_SIDE_IDS_1033 = new Set(["SIDE_FISHING_KING", "SIDE_FISHING_FIRST", "SIDE_SOUL_FLOWER", "SIDE_SOUL_FLOWER_F8", "SIDE_NAP_BENTO", "SIDE_XMAS_BLACKCAT", "SIDE_SAFEZONE_REASONING"]);
var PATROL_SIDE_IDS_1033 = new Set(["SIDE_SMILING_REMNANT", "SIDE_RABBIT_FESTIVAL"]);
function questSets1033(p) {
  var mainDone = new Set(), sideDone = new Set(), gather = new Set(), patrol = new Set(), accepted = false;
  var mq = (p && p.mainQuests) || {}, sq = (p && p.sideQuests) || {};
  for (var mf in mq) {
    var f = +mf;
    if (!(f >= 1 && f <= 20)) continue;
    var ms = questStateOf(mq[mf]);
    if (ms === "active" || ms === "ready" || ms === "done") accepted = true;
    if (ms === "done") mainDone.add(f);
  }
  var known = new Set((typeof SIDE_QUESTS !== "undefined" ? SIDE_QUESTS : []).map(function (q) { return q.id; }));
  for (var sid in sq) {
    if (!known.has(sid)) continue;
    var ss = questStateOf(sq[sid]);
    if (ss === "active" || ss === "ready" || ss === "done") accepted = true;
    if (ss !== "done") continue;
    sideDone.add(sid);
    if (GATHER_SIDE_IDS_1033.has(sid)) gather.add(sid);
    if (PATROL_SIDE_IDS_1033.has(sid) || /SMILING|REMNANT/.test(sid)) patrol.add(sid);
  }
  var aq = (p && p.argoQuests) || {};
  for (var af in aq) {
    var aff = +af;
    if (aff >= 1 && aff <= 20 && questStateOf(aq[af]) === "done") patrol.add("ARGO_" + aff);
  }
  return { mainDone: mainDone, sideDone: sideDone, gather: gather, patrol: patrol, accepted: accepted,
    mainTotal: (typeof MAIN_QUESTS !== "undefined" ? MAIN_QUESTS.length : 20),
    sideTotal: known.size };
}
function achSyncDerived() {
  var st = achEnsure(); if (!st) return;
  var p = S.player;
  st.kills = Math.max(st.kills || 0, p.kills || 0);
  st.maxFloor = Math.max(st.maxFloor || 0, p.floor || 1);
  st.unlockedFloor = Math.max(st.unlockedFloor || 0, p.unlocked || 1);
  st.floorsVisited = st.floorsVisited || {};
  st.floorsVisited[p.floor || 1] = 1;
  st.floorsVisitedCount = Object.keys(st.floorsVisited).length;
  if ((p.floor || 1) >= 11) st.visited11 = 1;
  if (p.scene && p.scene !== "TOWN") st.moved = 1;
  var col = p.col || 0;
  if (st._lastCol != null && col > st._lastCol) st.colEarned = (st.colEarned || 0) + (col - st._lastCol);
  st._lastCol = col;
  st.colPeak = Math.max(st.colPeak || 0, col, st.colEarned || 0);
  /* 裝備稀有度（隊長+搭檔 12 槽） */
  var counts = { blue: 0, purple: 0, gold: 0 }, eqs = [p.equip];
  if (p.partnerId && p.charStates && p.charStates[p.partnerId]) eqs.push(p.charStates[p.partnerId].equip);
  var forgedAll = true, anyEquip = false, lateTypes = {};
  eqs.forEach(function (eq) {
    if (!eq) return;
    ["WEAPON","OFFHAND","HELM","ARMOR","GLOVES","BOOTS","ACCESSORY"].forEach(function (slot) {
      var id = eq[slot]; if (!id || !ITEM_CONFIG[id]) return;
      anyEquip = true;
      var rk = rarityOfItem(id); if (counts[rk] != null) counts[rk]++;
      var who = eq === p.equip ? "leader" : "partner";
      if (!(getUpgradeLv(who, slot, id) > 0)) forgedAll = false;
      if (getUpgradeLv(who, slot, id) >= forgeMaxLv(slot, id)) st.forgeMaxed = 1;
      var it = ITEM_CONFIG[id];
      if (it.floor >= 11 && it.floor <= 20) { st.lateGearCount = Math.max(st.lateGearCount || 0, 1); if (it.floor >= 17) lateTypes[slot] = 1; }
    });
  });
  st.equipBlue = counts.blue; st.equipPurple = counts.purple; st.equipGold = counts.gold;
  if (anyEquip && forgedAll) st.allSlotsForged = 1;
  st.lateGearTypes = Math.max(st.lateGearTypes || 0, Object.keys(lateTypes).length);
  /* 圖鑑 / 招牌 / 後期裝備（背包+穿戴種類） */
  var dex = {};
  for (var bid in (p.bag || {})) if (p.bag[bid] > 0) dex[bid] = 1;
  eqs.forEach(function (eq) { if (eq) for (var sl in eq) if (eq[sl]) dex[eq[sl]] = 1; });
  st.dexCount = Math.max(st.dexCount || 0, Object.keys(dex).length);
  for (var did in dex) {
    var dit = ITEM_CONFIG[did]; if (!dit) continue;
    if (/ACC_|WPN_ELUCIDATOR|WPN_HOLY|WPN_RAIKO|WPN_ELF/.test(did) && rarityOfItem(did) === "gold") st.signatureOwned = 1;
    if (dit.floor >= 11 && dit.floor <= 20 && dit.slot) { st.lateGearCount = Math.max(st.lateGearCount || 0, 1); if (dit.floor >= 17) lateTypes[dit.slot] = 1; }
  }
  st.lateGearTypes = Math.max(st.lateGearTypes || 0, Object.keys(lateTypes).length);
  /* 委託（10-3-3 集合判定：嚴格以已知 ID/樓層集合重算，不再以 sideDone 總數灌水採集/巡邏） */
  var _qs = questSets1033(p);
  if (_qs.accepted) st.questAccepted = 1;
  st.questF2Done = _qs.mainDone.has(2) ? 1 : 0;
  st.questF3Done = _qs.mainDone.has(3) ? 1 : 0;
  st.questF11Done = _qs.sideDone.has("SIDE_FISHING_KING") ? 1 : 0;
  st.questF20Done = _qs.sideDone.has("SIDE_LIBERATION_MEMORIAL") ? 1 : 0;
  st.gatherQuestDone = _qs.gather.size;
  st.patrolQuestDone = _qs.patrol.size;
  st.questDone = _qs.mainDone.size + _qs.sideDone.size;
  st.allMainDone = _qs.mainTotal && _qs.mainDone.size >= _qs.mainTotal ? 1 : 0;
  st.allQuestsDone = _qs.mainTotal && _qs.sideTotal && _qs.mainDone.size >= _qs.mainTotal && _qs.sideDone.size >= _qs.sideTotal ? 1 : 0;
  /* 屬性分佈 */
  var stats = p.stats || {}, vals = ["str","agi","vit","dex"].map(function (k) { return +stats[k] || 0; });
  var tot = vals.reduce(function (a, b) { return a + b; }, 0);
  if (tot >= 20) {
    if (Math.max.apply(null, vals) / tot > 0.7) st.statSkew = 1;
    var avg = tot / 4;
    if (vals.every(function (v) { return Math.abs(v - avg) <= Math.max(3, avg * 0.35); })) st.statBalanced = 1;
  }
  if ((st.switchCount || 0) === 0 && (st.maxFloor || 0) >= 10) st.loneWolf10 = 1;
  if ((st.switchCount || 0) === 0 && p.bossCleared && p.bossCleared[20]) st.loneWolf20 = 1;
  if ((p.level || 1) >= 150 && p.bossCleared && p.bossCleared[20]) st.apexClear = 1;
  if (p.bossCleared && p.bossCleared[20] && col >= 500000 && col <= 8000000) st.stableFinance = 1;
  if (st.deviceDesktop && st.deviceMobile) st.dualDevice = 1;
  st.achUnlocked99 = achUnlockedCount(true);
}
var _achChecking103 = false;
function achCheck(source) {
  if (_achChecking103 || typeof S === "undefined" || !S.player) return [];
  _achChecking103 = true;
  var newly = [];
  try {
    achSyncDerived();
    var p = S.player;
    for (var i = 0; i < ACH_DEFS_103.length; i++) {
      var d = ACH_DEFS_103[i];
      var rec = p.achievements[d.id] || (p.achievements[d.id] = { unlockedAt: null, progress: 0, claimed: false });
      var prog = d.id === 100 ? achUnlockedCount(true) : Math.min(d.target, achStat(d.key));
      rec.progress = Math.max(rec.progress || 0, prog);
      if (!rec.unlockedAt && prog >= d.target) {
        rec.unlockedAt = Date.now(); rec.progress = d.target; rec.claimed = true;
        achGrantReward(d);
        newly.push(d);
        if (typeof logMsg === "function") logMsg("system", "🏆 成就解鎖 #" + String(d.id).padStart(3, "0") + "「" + d.name + "」獎勵：" + d.reward);
      }
    }
    if (newly.length) {
      var last = newly[newly.length - 1];
      S.bannerColor = "#ffd76a";
      S.banner = "🏆 成就解鎖「" + last.name + "」" + (newly.length > 1 ? " 等 " + newly.length + " 項" : "") + "（" + achUnlockedCount(false) + "/100）";
      S.bannerT = Math.max(S.bannerT || 0, 3.5);
      var mb = document.getElementById("menuAch");
      if (mb) mb.textContent = "🏆 成就（" + achUnlockedCount(false) + "/100）";
    }
  } catch (e) { /* 成就層不得中斷主流程 */ }
  _achChecking103 = false;
  return newly;
}
function achEvent(kind, data) {
  var st = achEnsure(); if (!st) return;
  data = data || {};
  var p = S.player;
  try {
    if (kind === "scene") {
      st.maxFloor = Math.max(st.maxFloor || 0, data.floor || p.floor || 1);
      st.floorsVisited = st.floorsVisited || {}; st.floorsVisited[data.floor || p.floor || 1] = 1;
      if (data.scene === "LABYRINTH") achBump("dungeonEntries");
      if (data.scene !== "TOWN") st.moved = 1;
      if (data.scene === "TOWN") st._townSinceClear = 1;
      if (data.scene === "BOSS") { st._bossSwitches = 0; st._bossPotionUsed = 0; st._bossLowHp = (p.hp / Math.max(1, maxHp())) < 0.1 ? 1 : 0; }
      if (typeof window !== "undefined") { if (window.innerWidth <= 560) st.deviceMobile = 1; else st.deviceDesktop = 1; }
      if (st._curFloor !== (data.floor || p.floor)) {
        st._curFloor = data.floor || p.floor;
        st._floorColStart = p.col || 0; st._floorPotionSpend = 0; st._floorPotionUse = 0; st._floorReviveUsed = 0; st._partnerDownThisFloor = 0;
      }
    } else if (kind === "kill") {
      var cfg = data.cfg || {};
      if (cfg.isElite) achBump("eliteKills");
      if (/BOAR|RABBIT/.test(cfg.id || "") || /野豬|雜燴兔/.test(cfg.name || "")) achBump("pigKills");
    } else if (kind === "bossClear") {
      achBump("bossKills");
      if (data.firstClear) achBump("lastHitRewards");
      var ratio = p.hp / Math.max(1, maxHp());
      if (!S.partner || !S.partner.down) st.bossNoDownClear = 1;
      if (ratio > 0.7) st.bossHighHpClear = 1;
      if (st._bossLowHp || ratio < 0.1) st.lowHpBossKill = 1;
      if (!st._floorReviveUsed) st.noReviveClear = 1;
      if ((st._bossSwitches || 0) >= 10) achMax("bossSwitchMax", st._bossSwitches);
      if (st._bossLowHp && st._bossPotionUsed && S.partner && !S.partner.down) st.comebackBossKill = 1;
      if (ratio < 0.3) { st._lowHpFloors = st._lowHpFloors || {}; st._lowHpFloors[data.floor] = 1; st.lowHpClearFloors = Object.keys(st._lowHpFloors).length; }
      if ((st._floorPotionUse || 0) <= 2) { st._asceticFloors = st._asceticFloors || {}; st._asceticFloors[data.floor] = 1; st.asceticFloors = Object.keys(st._asceticFloors).length; }
      if ((p.col || 0) > (st._floorColStart || 0) && (st._floorPotionSpend || 0) < Math.max(1000, ((p.col || 0) - (st._floorColStart || 0)) * 0.2)) st.frugalFloor = 1;
      if ((p.col || 0) < 50000 && (data.floor || 0) < 20) st.comebackClear = 1;
      if (achNightClearAt()) { /* 10-3-4 #095：裝置當地時區 00:00-05:59，記錄時區供跨端核對 */
        st.nightClear = 1;
        st.nightClearHour = new Date().getHours();
        try { st.nightClearTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "local"; } catch (e2) { st.nightClearTz = "local"; }
      }
      if ((data.floor || 0) >= 20 && S._seedRunSeed) st.seedRun = 1;
      if (S.partner && CHARACTER_ROSTER[S.partner.id] && CHARACTER_ROSTER[S.partner.id].preferredWeapon === "AXE") st.axePartnerClear = 1;
      if (!st._townSinceClear) { st._noTownStreak = (st._noTownStreak || 0) + 1; achMax("maxNoTownStreak", st._noTownStreak); }
      else st._noTownStreak = 0;
      st._townSinceClear = 0;
      if (!st._partnerDownThisFloor) { st._partnerSafeStreak = (st._partnerSafeStreak || 0) + 1; achMax("maxPartnerSafeStreak", st._partnerSafeStreak); }
      else st._partnerSafeStreak = 0;
      st._partnerDownThisFloor = 0;
      if (typeof window !== "undefined") { if (window.innerWidth <= 560) st.deviceMobile = 1; else st.deviceDesktop = 1; }
    } else if (kind === "sell") achBump("sells");
    else if (kind === "salvage") achBump("salvageCount");
    else if (kind === "forge") {
      achBump("forgeCount");
      if (data.protectUsed) achBump("embryoUse");
      if (!data.down) { st._noDownStreak = (st._noDownStreak || 0) + 1; achMax("maxNoDownStreak", st._noDownStreak); }
      else st._noDownStreak = 0;
      if (data.lv != null && data.max != null && data.lv >= data.max) st.forgeMaxed = 1;
    } else if (kind === "switch") {
      achBump("switchCount");
      if (p.scene === "BOSS") { st._bossSwitches = (st._bossSwitches || 0) + 1; achMax("bossSwitchMax", st._bossSwitches); if (st._bossSkillUsed) st.burstRelay = 1; }
    } else if (kind === "skill") {
      achBump("skillCount");
      if (p.scene === "BOSS") { st._bossSkillUsed = 1; if ((st._bossSwitches || 0) > 0) st.burstRelay = 1; }
    } else if (kind === "ult") { achBump("ultCount"); achBump("skillCount"); }
    else if (kind === "potion") {
      achBump("potionUse"); st._floorPotionUse = (st._floorPotionUse || 0) + 1;
      if (p.scene === "BOSS") st._bossPotionUsed = 1;
      if (/TOP|頂級|POTION_HP_4|_XL|_MAX/.test(data.id || "") || (ITEM_CONFIG[data.id] && (ITEM_CONFIG[data.id].heal || 0) >= 4000)) achBump("topPotionUse");
    } else if (kind === "rescue") { achBump("rescueCount"); achBump("potionUse"); }
    else if (kind === "miracle") { achBump("miracleUse"); st._floorReviveUsed = 1; }
    else if (kind === "revive") st._floorReviveUsed = 1;
    else if (kind === "chest") achBump("chests");
    else if (kind === "damage") achBump("totalDamage", Math.max(0, Math.round(data.dmg || 0)));
    else if (kind === "buy") { if (/POTION/.test(data.id || "")) st._floorPotionSpend = (st._floorPotionSpend || 0) + (data.price || 0); }
    else if (kind === "partnerDown") st._partnerDownThisFloor = 1;
    else if (kind === "seedRun") st.seedRun = 1;
  } catch (e) {}
  achCheck(kind);
}
/* F10 首領最大單擊修正：逐層記錄實際承受單擊最大值，只升不降、存檔保留，
   不再因重進領主房/切場景重置（10-2-6 報表 F10=76 異常口徑）。 */
function achBossHit(real) {
  var st = achEnsure(); if (!st) return;
  var f = S.player.floor || 1;
  if (real > (S.player.bossMaxHit[f] || 0)) S.player.bossMaxHit[f] = real;
  if ((S.player.hp / Math.max(1, maxHp())) < 0.1) st._bossLowHp = 1;
}
/* 10-3-4 #095 時區判定：以裝置當地時間為準（getHours），00:00<=h<06:00。
   when 可傳 Date/毫秒供測試覆蓋各時區邊界；跨端換時區以新裝置當地時間判定，已解鎖不回收。 */
function achNightClearAt(when) {
  var d = when == null ? new Date() : new Date(when);
  if (isNaN(d.getTime())) return false;
  var h = d.getHours();
  return h >= 0 && h < 6;
}
function achRegistryCheck103() {
  var ids = ACH_DEFS_103.map(function (d) { return d.id; });
  return {
    count: ACH_DEFS_103.length,
    unique: new Set(ids).size === ids.length,
    has100: ids.includes(100),
    miracleRatio: BALANCE_1026.miracle.hpRatio,
    unlocked: achUnlockedCount(false),
    unlocked99: achUnlockedCount(true)
  };
}
function openAchievements() {
  achCheck("open");
  var p = S.player, unlocked = achUnlockedCount(false);
  var h = '<div style="max-height:76vh;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding-right:4px;text-align:left">';
  h += "<h2>🏆 成就（" + unlocked + "/100）</h2>";
  h += "<p>獎勵以稱號／徽章／少量分材／重鑄胚子為主，不發放大量 Col。已獲得稱號：" + (p.titles.length ? p.titles.join("、") : "（尚無）") + "</p>";
  var reg = achRegistryCheck103();
  h += "<p>註冊表：" + reg.count + " 條、ID " + (reg.unique ? "無重複" : "重複！") + "；奇蹟復活水晶回血 " + Math.round(reg.miracleRatio * 100) + "% HP（單場上限 1 次）。</p>";
  h += "<h3>首領最大單擊（逐層，只升不降）</h3><p>" + Array.from({ length: 20 }, function (_, i) { return "F" + (i + 1) + " " + (p.bossMaxHit[i + 1] || "—"); }).join("　") + "</p>";
  ACH_CATS_103.forEach(function (cat, ci) {
    h += "<h3>" + cat + "</h3>";
    ACH_DEFS_103.filter(function (d) { return d.cat === ci; }).forEach(function (d) {
      var rec = p.achievements[d.id] || {}, done = !!rec.unlockedAt;
      var prog = Math.min(d.target, rec.progress || 0);
      h += '<div style="padding:6px 8px;margin:4px 0;border:1px solid ' + (done ? "#ffd76a" : "#33415e") + ';border-radius:8px;opacity:' + (done ? "1" : ".75") + '">'
        + (done ? "🏆" : "🔒") + " <b>#" + String(d.id).padStart(3, "0") + " " + d.name + "</b>　" + prog.toLocaleString() + "/" + d.target.toLocaleString()
        + "<br><small>" + d.cond + "｜獎勵：" + d.reward + (done ? "｜" + new Date(rec.unlockedAt).toLocaleDateString() : "") + "</small></div>";
    });
  });
  h += '</div><button data-close="1">關閉</button>';
  showPanel(h);
  var cb = document.querySelector("[data-close]");
  if (cb) cb.onclick = closePanel;
}

ITEM_CONFIG.MAT_REFORGE_EMBRYO = { id: "MAT_REFORGE_EMBRYO", name: "重鑄胚子", price: 0, sellPrice: 0, undroppable: true };
for (const _pid of ["ACC_LISBETH_CHARM", "ACC_YUI_HAIRPIN", "ACC_SACHI_BADGE"])
  if (ITEM_CONFIG[_pid]) ITEM_CONFIG[_pid].rarity = "purple";
function _floor1026(floor) { return Math.max(1, Math.min(20, Math.round(floor || 1))); }
function colMultiplierFor(floor, source) {
  const f = _floor1026(floor);
  if (f <= 10) return 1;
  const range = BALANCE_1026.economy[source] || BALANCE_1026.economy.monster;
  return range[0] + (range[1] - range[0]) * ((f - 11) / 9);
}
function scaledCol(amount, floor, source) { return Math.max(0, Math.round((amount || 0) * colMultiplierFor(floor, source))); }
function questRewardCol(q) { return scaledCol(q && q.rewardCol || 0, q && q.floor || 1, "quest"); }
function sellPriceFor(id) {
  const it = ITEM_CONFIG[id];
  if (!it) return 0;
  if (id === "MAT_REFORGE_EMBRYO") return 0;
  const base = it.sellPrice != null ? it.sellPrice : Math.floor((it.price || 0) / 2);
  const floor = it.floor || (typeof S !== "undefined" && S.player && S.player.floor) || 1;
  return scaledCol(base, floor, "sell");
}
function bossExtraGuaranteeCount(floor) {
  const f = _floor1026(floor);
  const st = BALANCE_1026.extraGuaranteeStages.find((x) => f >= x.min && f <= x.max);
  return st ? st.count : 0;
}
function bossGuaranteeDowngrades(floor) { const f = _floor1026(floor); return f >= 6 && f <= 10; }
function downgradeGuaranteedItem(itemId, floor) {
  const f = _floor1026(floor), it = ITEM_CONFIG[itemId];
  if (!it || !it.slot || !bossGuaranteeDowngrades(f) || rarityOfItem(itemId) !== "gold") return itemId;
  return "DROP_F" + f + "_PURPLE_" + it.slot;
}
function capGuaranteedRarityItem(itemId, floor) {
  const f = _floor1026(floor), it = ITEM_CONFIG[itemId];
  if (!it || !it.slot || !bossGuaranteeDowngrades(f) || rarityOfItem(itemId) !== "gold") return itemId;
  return "DROP_F" + f + "_PURPLE_" + it.slot;
}
function uniqueGuaranteedItem(itemId, floor, existingIds) {
  const f = _floor1026(floor), it = ITEM_CONFIG[itemId], existing = new Set(existingIds || []);
  if (!it || !it.slot || !existing.has(itemId)) return itemId;
  const slots = ["BOOTS", "GLOVES", "HELM", "OFFHAND", "ARMOR", "WEAPON", "ACCESSORY"];
  const rarity = rarityOfItem(itemId) === "gold" && !bossGuaranteeDowngrades(f) ? "GOLD" : "PURPLE";
  for (let i = 0; i < slots.length; i++) {
    const cand = "DROP_F" + f + "_" + rarity + "_" + slots[(f + i) % slots.length];
    if (!existing.has(cand)) return cand;
  }
  return itemId;
}
function bossLastAttackItemFor(floor, existingIds) {
  const f = _floor1026(floor);
  const base = downgradeGuaranteedItem(BOSS_CONFIG[f].lastAttackBonus.itemId, f);
  if (!(existingIds || []).includes(base)) return base;
  return uniqueGuaranteedItem(f >= 17 ? "DROP_F" + f + "_GOLD_ACCESSORY" : "DROP_F" + f + "_PURPLE_ACCESSORY", f, existingIds);
}
function equipmentOwnedCount(id) {
  if (typeof S === "undefined" || !S.player || !id) return 0;
  let n = S.player.bag && S.player.bag[id] || 0;
  const eqs = [S.player.equip];
  if (S.player.partnerId && S.player.charStates && S.player.charStates[S.player.partnerId]) eqs.push(S.player.charStates[S.player.partnerId].equip);
  for (const eq of eqs) if (eq) for (const slot in eq) if (eq[slot] === id) n++;
  return n;
}
function isDuplicateOrLowGold(id) {
  const it = ITEM_CONFIG[id];
  if (!it || !it.slot || rarityOfItem(id) !== "gold" || typeof S === "undefined" || !S.player) return false;
  if (equipmentOwnedCount(id) > 1) return true;
  if (it.floor && it.floor <= (S.player.floor || 1) - 3) return true;
  const curIds = [S.player.equip && S.player.equip[it.slot]];
  if (S.player.partnerId && S.player.charStates && S.player.charStates[S.player.partnerId] && S.player.charStates[S.player.partnerId].equip)
    curIds.push(S.player.charStates[S.player.partnerId].equip[it.slot]);
  const curPowers = curIds.filter(Boolean).map((x) => typeof equipPower === "function" ? equipPower(x) : 0);
  return curPowers.length > 0 && curPowers.every((p) => p >= (typeof equipPower === "function" ? equipPower(id) : 0));
}
function salvageYieldFor(id, opts) {
  const it = ITEM_CONFIG[id];
  if (!it || !it.slot) return [];
  const rk = rarityOfItem(id), rt = RARITY_TIERS[rk];
  if (rk === "gold") {
    const out = [{ matId: "MAT_LEGEND_CORE", count: 1 }];
    if ((opts && opts.duplicate) || isDuplicateOrLowGold(id)) out.push({ matId: "MAT_REFORGE_EMBRYO", count: 1 });
    else out.push({ matId: "ORE_MITHRIL", count: 2 });
    return out;
  }
  return [{ matId: rt.matId, count: rt.matCount }];
}
function salvageYieldText(id, opts) { return salvageYieldFor(id, opts).map((y) => ITEM_CONFIG[y.matId].name + " x" + y.count).join("＋"); }
function grantQuestRewardItem(itemId, label) {
  const it = ITEM_CONFIG[itemId];
  if (!it) return { converted: false, text: "" };
  if (it.slot && equipmentOwnedCount(itemId) > 0) {
    const yields = salvageYieldFor(itemId, { duplicate: true });
    for (const y of yields) addItem(y.matId, y.count);
    const text = it.name + "（已持有，轉拆解素材：" + salvageYieldText(itemId, { duplicate: true }) + "）";
    logMsg("drop", (label || "任務獎勵") + "去重：" + text);
    return { converted: true, text };
  }
  addItem(itemId, 1);
  logMsg("drop", "獲得 " + it.name);
  return { converted: false, text: it.name };
}
function beginBattle(kind) {
  if (typeof S === "undefined") return;
  if (!S._battleActive) {
    S._battleActive = true;
    S._battleKind = kind || "field";
    S._battleSeq = (S._battleSeq || 0) + 1;
    if (S.player) S.player.miracleBattleUsed = 0;
  }
  S._battleLastAggroAt = S.time || 0;
}
function endBattle() {
  if (typeof S === "undefined") return;
  S._battleActive = false;
  S._battleKind = null;
  if (S.player) S.player.miracleBattleUsed = 0;
}
function noteBattleAggro() { beginBattle(S.player && S.player.scene === "BOSS" ? "boss" : "field"); }
function miracleBattleState() {
  return { active: !!(typeof S !== "undefined" && S._battleActive), kind: typeof S !== "undefined" ? S._battleKind || null : null, used: typeof S !== "undefined" && S.player ? S.player.miracleBattleUsed || 0 : 0, limit: BALANCE_1026.miracle.perBattle, hpRatio: BALANCE_1026.miracle.hpRatio };
}
var SLOT_ITEMS_1022 = { OFFHAND: { id: "OFFHAND_SHIELD", name: "守護者盾牌", slot: "OFFHAND", def: 6, hpBonus: 40, price: 600 }, HELM: { id: "HELM_IRON", name: "鐵製頭盔", slot: "HELM", def: 4, hpBonus: 30, price: 500 }, GLOVES: { id: "GLOVES_LEATHER", name: "皮革護手", slot: "GLOVES", def: 2, str: 3, price: 400 }, BOOTS: { id: "BOOTS_TRAVEL", name: "旅人靴子", slot: "BOOTS", def: 2, hpBonus: 20, price: 400 } };
for (const _k in SLOT_ITEMS_1022)
  ITEM_CONFIG[SLOT_ITEMS_1022[_k].id] = SLOT_ITEMS_1022[_k];

export { CONFIG, VERSION_INFO, CAPE_COLORS, ONBOARDING_FLOW, FLOOR_CONFIG, MONSTER_CONFIG, BOSS_CONFIG, ITEM_CONFIG, UPGRADE_CONFIG, VFX_CONFIG, VFX_SKILL_OF, VFX_ULT_OF, MIN_RECOVERY_TIME, MAX_MOVE_SPEED, SPEED_MULT, WEAPON_TYPES, WEAPON_TYPE_OF, LOOT_TABLES, RABBIT_CFG, CHARACTER_ROSTER, SHOP_CONFIG, EQUIP_FLOOR, SIGNATURE_GEAR, BOSS_DROPS, ARGO_QUEST_CONFIG, NPC_CONFIG, CHAR_STYLE, MAIN_QUESTS, STORY_LOG_CONFIG, mergeStoryChapters, CHAT_CONFIG, KAYABA_GUIDE_STEPS, ASSET_CONFIG, LANDMARK_LAYOUT, KAYABA_OPENING_LINES, DIALOGUE_PORTRAITS, DIALOGUE_PORTRAIT_ALIASES, TUTORIAL_Q0, KAYABA_OPENING_FOCUS, INITIAL_QUEST_GUIDE, SCENE_CONFIG, TOWN_THEMES, townThemeForFloor, BIOME_1045, biomeGroup1045, biomeForFloor1045, shade1045, rgba1045, TOWN_RIVER_1041, townRiverCenterY1041, townBridgeAt1041, townRiverAt1041, townSolidRadius1041, FLOOR_THEMES, STORY_SCRIPTS, FLOOR_STORY_THEMES, MEDAL_CONFIG, CHARACTER_STORY_LINES, EQUIP_SLOTS, EQUIP_SLOT_NAMES, RARITY_TIERS, POTION_TIERS_1023, RARITY_KEYS_1025, rarityWeightsFor, rollRarity, DROP_GEAR_SLOTS_1025, rollEquipmentDrop, equipmentDropChance, forgeTierFor, forgeMatDropsForFloor, upgradeKey, getUpgradeLv, setUpgradeLv, rarityOfItem, BALANCE_1026, ACH_CATS_103, ACH_DEFS_103, ACH_MAT_103, achEnsure, achStat, achBump, achMax, achUnlockedCount, achGrantReward, QUEST_STATES_1033, questStateOf, GATHER_SIDE_IDS_1033, PATROL_SIDE_IDS_1033, questSets1033, achSyncDerived, _achChecking103, achCheck, achEvent, achBossHit, achNightClearAt, achRegistryCheck103, openAchievements, _floor1026, colMultiplierFor, scaledCol, questRewardCol, sellPriceFor, bossExtraGuaranteeCount, bossGuaranteeDowngrades, downgradeGuaranteedItem, capGuaranteedRarityItem, uniqueGuaranteedItem, bossLastAttackItemFor, equipmentOwnedCount, isDuplicateOrLowGold, salvageYieldFor, salvageYieldText, grantQuestRewardItem, beginBattle, endBattle, noteBattleAggro, miracleBattleState, SLOT_ITEMS_1022, CHARACTER_STORIES, SIDE_QUESTS };
