// === SAO-RPG | Version: Build 3-4 | File: data.js ===
// js/config/data.js — 集中配置（Build 3-4）：版本、前十層完整內容、怪物/領主、角色、武器、道具、商店與 NPC 配置；6-6 新增 SCENE_CONFIG 城鎮/野外/迷宮景觀、訓練木樁、地刺陷阱與視野（迷霧）規則。
// 6-3：1~10 層完整實裝（PLAYABLE_FLOOR=10）；聊天 GM 密技、茅場晶彥導覽、6~10 層新怪/領主/夥伴。
// [1. CONFIG & ASSETS]
export const CONFIG={TILE_W:64,TILE_H:32,MAX_FLOOR:10,PLAYABLE_FLOOR:10,FLOOR_RULES:{1:'SAFE',2:'SAFE',3:'DROP_EQUIP',4:'DROP_EQUIP',5:'DROP_EQUIP',6:'DROP_EQUIP',7:'PERMADEATH',8:'PERMADEATH',9:'PERMADEATH',10:'PERMADEATH'},
 SAVE_KEY:'sao_stage2_save_v1',DEATH_KEY:'sao_stage2_death_v1',ASSETS:{player:'',slime:''}};
// 補丁十一：版本資訊與補丁進位序號系統（5-5-10 → 5-5-11 依序進位）
export const VERSION_INFO={version:'v3.4.0',build:'Build 3-4',label:'Build 3-4',changelog:[
 {build:'Build 3-4',note:'初始城鎮主城景觀（大理石廣場/暖磚商店街/攤位工坊/打鐵熔爐/訓練木樁/路燈花圃，管理員移至 10,6、移除擋鍛造師石柱）；野外三段景觀（回城傳送陣圓台路標/草原點綴/迷宮入口幽紫地窖大門）且城鎮與野外主畫面＋小地圖 100% 全亮、僅迷宮啟用戰爭迷霧；迷宮氛圍（暗灰石磚裂紋/壁掛火把/玄關撤退石階藍光燈柱/地刺陷阱走廊/寶藏室紅毯金邊寶箱 12% 擬態/領主青銅符文雙開大門鬼火火盆）；全檔案第一行版本標頭；舊存檔相容'},
 {build:'Build 3-3',note:'開局節奏優化：茅場晶彥先講 2 句世界觀開場白（紅框對話＋鏡頭定格廣場中央＋全程可跳過）再進 5 位 NPC 導覽；左上角任務追蹤一開局即顯示【主線導引】尋找攻略組情報官、情報官頭頂閃爍金色 [!]，接取後切換正常追蹤；第 1~3 層專屬 2.5D 地板/牆柱輕量化 WebP 貼圖（ASSET_CONFIG 註冊 6 張、非阻塞背景載入＋2.0 秒超時＋失敗無縫退回幾何繪製，地板中心對齊＋1.5px 消接縫、牆柱底座中心對齊＋Y-Sorting＋後方 0.35 半透明），4~10 層維持幾何繪製；舊存檔相容、不重播開場白'},
 {build:'Build 3-2',note:'藥水欄下移避開 GM 面板、城鎮中央大型 2.5D 立體傳送門（管理員移至 10,7）；全員移速 x1.5＋分軸滑動碰撞校準；第 1~10 層完整主線劇情任務系統 MAIN_QUESTS（NPC [!]/[?]/[★] 標記、Story Modal、任務追蹤連動、DV 一鍵完成當前主線）；30 項高危驗證清單逐項抓漏修復'},
 {build:'Build 3-0',note:'聊天頻道輸入框與 GM 密技 iloveMTK（DV 面板預設完全隱藏、一鍵假設全破關/無敵模式/秒殺全場）；茅場晶彥新手導覽（5 核心 NPC 鏡頭平移＋UI 高光＋暗紅死亡宣告）；完整實裝 6~10 層（機關之城/地下鬥技場/冰雪凍原/精靈戰爭雙子 Boss/櫻花城），新增艾基爾型/克萊因型/西莉卡型夥伴、聖潔細劍強化上限 +15、櫻花雨與《前線攻略組英雄》稱號'},
 {build:'Build 2-0',note:'頭像選單擴充（修改角色代號、返回 LINK 啟動畫面）；前十層架構升級：1~2層新手保護、3~6層死亡掉裝、7~10層永久陣亡；補齊第4層水都羅維亞與第5層遺跡都市（新小怪/領主、情報販子阿爾戈、黑精靈騎士基茲梅爾、雙刀流奧義12段），6~10層預留資料接口'},
 {build:'Build 1-3',note:'架構模組化重構（ES6 多檔案：data/engine/gameplay/ui/main）、精算極座標圓弧輪盤、LINK START 2.8秒三段過場、SAO 區域浮水印橫幅；玩法數值與 Build 1-2 完全相同'},
 {build:'Build 1-2',note:'開局 LINK START 登入、創角與新手引導（[8-9]）、編隊卡片化、戰爭迷霧小地圖、離開迷宮回野外入口、城鎮安全區存檔限制、戰鬥輪盤貼邊擴張'},
 {build:'Build 1-1',note:'基礎架構與三層循環：三層階梯死亡規則、城鎮／野外／迷宮／領主房循環、雙人編隊與 Switch、三大商店（[8-7]）與全場景 NPC（[8-8]）'},
 {build:'5-5-11',note:'上方按鈕清空，改點擊頭像展開 SAO 垂直系統選單；新增版本資訊與更新日誌；疾跑鈕左移45px貼底獨立'},
 {build:'5-5-10',note:'11項高危漏洞修復：黃蜂 leash*0.8 橫向盤旋不瞬移回血、疾跑常駐自癒、分步碰撞防穿牆、陣亡即時寫入、頻道上限50則'},
 {build:'5-5-9',note:'新增疾跑（Shift 2倍速）與頻道過濾 Switch Box；實裝 [8-7] 三大商店與 [8-8] 全場景 NPC'},
 {build:'5-5-8',note:'補回左下虛擬搖桿、修復頻道齒輪收合、Space普攻/F閃避；導入 [8-6] 劍技特效 VFX_CONFIG'},
 {build:'5-5-7',note:'戰鬥輪盤精簡、互動鈕移位、頻道齒輪收合、事件橫幅統一上方20%'},
 {build:'5-5-6',note:'MMORPG 介面重構：頭像HUD與任務追蹤、右側消耗品直排、世界/系統頻道、雙層戰鬥輪盤'},
 {build:'5-5-5',note:'手機扇形戰鬥輪盤、系統公告移至上方、雜燴兔引導箭頭'},
 {build:'5-5-4',note:'三層階梯死亡規則（安全/掉裝/永久離隊）與階段五系統骨架'}]};
export const CAPE_COLORS={deepBlue:{name:'深藍披風',hex:'#1d3f8e'},crimson:{name:'赤紅披風',hex:'#a51f2d'},emerald:{name:'翠綠披風',hex:'#177245'}};
export const ONBOARDING_FLOW={beamMs:2800,defaultName:'無名攻略者',maxNameLen:12,capeColors:Object.keys(CAPE_COLORS),initial:{charId:'NOVICE',weaponId:'WPN_TRAINING_SWORD',col:100,potions:3}};
// 6-3：前十層完整實裝（1~10 層 playable:true，城鎮/野外/迷宮/領主皆可玩）
export const FLOOR_CONFIG={
 1:{floor:1,name:'起始之層',town:'起始之鎮',field:'起始草原',rule:'SAFE',playable:true},
 2:{floor:2,name:'草原之層',town:'烏爾巴斯',field:'西部草原',rule:'SAFE',playable:true},
 3:{floor:3,name:'迷霧之層',town:'茲穆弗特',field:'迷霧森林',rule:'DROP_EQUIP',playable:true},
 4:{floor:4,name:'水都羅維亞．貢多拉運河',town:'水都羅維亞',field:'貢多拉運河',rule:'DROP_EQUIP',playable:true},
 5:{floor:5,name:'遺跡都市．夜間幽靈突襲',town:'遺跡都市',field:'遺跡荒原',rule:'DROP_EQUIP',playable:true},
 6:{floor:6,name:'機關之城',town:'機關之城',field:'齒輪迴廊',rule:'DROP_EQUIP',playable:true},
 7:{floor:7,name:'地下鬥技場',town:'鬥技士之鎮',field:'沙漠鬥技場',rule:'PERMADEATH',playable:true},
 8:{floor:8,name:'冰雪凍原',town:'雪原驛站鎮',field:'冰雪凍原',rule:'PERMADEATH',playable:true},
 9:{floor:9,name:'精靈戰爭',town:'精靈前哨營地',field:'腐化精靈之森',rule:'PERMADEATH',playable:true},
 10:{floor:10,name:'和風古都櫻花城',town:'櫻花城',field:'櫻花古道',rule:'PERMADEATH',playable:true}};
export const MONSTER_CONFIG={
 SLIME:{id:'SLIME',name:'疾風史萊姆',floor:1,zone:'FIELD',color:'#5fd35f',svda:{str:4,vit:6,dex:3,agi:4},stats:{maxHp:60,moveSpeed:1.8,exp:15,colMin:10,colMax:20},aiRanges:{aggroRadius:3.5,roamRadius:2.5,leashRadius:8},skills:[{id:'SLIME_POUNCE',name:'黏液飛撲',triggerRange:1.2,telegraphType:'CIRCLE',telegraphRadius:1.1,windupTime:0.8,dmgMultiplier:1,cooldown:2}],lootTable:[{itemId:'SLIME_GEL',chance:.7,min:1,max:2},{itemId:'POTION_HP_SMALL',chance:.1,min:1,max:1}]},
 BOAR:{id:'BOAR',name:'狂暴野豬',floor:1,zone:'FIELD',color:'#b07a4a',svda:{str:9,vit:10,dex:5,agi:7},stats:{maxHp:110,moveSpeed:2.4,exp:30,colMin:25,colMax:40},aiRanges:{aggroRadius:4.5,roamRadius:3.5,leashRadius:10},skills:[{id:'SAVAGE_CHARGE',name:'野蠻衝鋒',triggerRange:4,telegraphType:'LINE',telegraphLength:4.5,telegraphWidth:1,windupTime:.9,dmgMultiplier:1.3,cooldown:3.5,effect:'CHARGE'}],lootTable:[{itemId:'BOAR_TUSK',chance:.6,min:1,max:1},{itemId:'ARMOR_BOAR_LEATHER',chance:.12,min:1,max:1}]},
 SENTINEL:{id:'SENTINEL',name:'廢墟哨兵',floor:1,zone:'DUNGEON',isElite:true,color:'#9aa7bd',svda:{str:12,vit:16,dex:8,agi:5},stats:{maxHp:200,moveSpeed:1.6,exp:65,colMin:60,colMax:90},aiRanges:{aggroRadius:4,roamRadius:1,leashRadius:8},passive:{frontBlockReduction:.7},skills:[{id:'SHIELD_BASH',name:'盾擊震盪',triggerRange:1.5,telegraphType:'CONE',telegraphRadius:1.8,telegraphAngle:90,windupTime:.85,dmgMultiplier:1.2,cooldown:2.8,effect:'STUN'}],lootTable:[{itemId:'ORE_IRON',chance:.8,min:1,max:2},{itemId:'ACC_POWER_RING_1',chance:.15,min:1,max:1}]},
 WASP:{id:'WASP',name:'劇毒黃蜂',floor:2,zone:'FIELD',color:'#e8c832',svda:{str:14,vit:12,dex:16,agi:15},stats:{maxHp:180,moveSpeed:3,exp:80,colMin:70,colMax:100},aiRanges:{aggroRadius:6,roamRadius:4.5,leashRadius:12,preferredCombatDist:4.5},skills:[{id:'POISON_STING',name:'劇毒針刺',triggerRange:5,telegraphType:'LINE',telegraphLength:5.5,telegraphWidth:.5,windupTime:.7,dmgMultiplier:1.1,cooldown:2.5,effect:'POISON'}],lootTable:[{itemId:'VENOM_SAC',chance:.65,min:1,max:2},{itemId:'ACC_WIND_BOOTS',chance:.15,min:1,max:1}]},
 LIZARDMAN:{id:'LIZARDMAN',name:'重裝蜥蜴人',floor:2,zone:'BOTH',color:'#4a9e6a',svda:{str:20,vit:22,dex:14,agi:12},stats:{maxHp:320,moveSpeed:2.2,exp:120,colMin:110,colMax:150},aiRanges:{aggroRadius:4.5,roamRadius:3,leashRadius:10},skills:[{id:'DOUBLE_SLASH',name:'雙重爪擊',triggerRange:1.6,telegraphType:'CONE',telegraphRadius:2,telegraphAngle:110,windupTime:.75,dmgMultiplier:1.6,cooldown:3,postRecoveryStun:.8}],lootTable:[{itemId:'ORE_STEEL',chance:.5,min:1,max:2},{itemId:'WPN_KNIGHT_RAPIER',chance:.05,min:1,max:1},{itemId:'WPN_HEAVY_BATTLEAXE',chance:.05,min:1,max:1}]},
 GOLEM:{id:'GOLEM',name:'迷宮魔像',floor:2,zone:'DUNGEON',isElite:true,color:'#7a6a55',svda:{str:26,vit:32,dex:8,agi:6},stats:{maxHp:550,moveSpeed:1.4,exp:220,colMin:200,colMax:280},aiRanges:{aggroRadius:4,roamRadius:1.5,leashRadius:8},skills:[{id:'EARTH_STOMP',name:'大地重踏',triggerRange:2.8,telegraphType:'CIRCLE',telegraphRadius:3,windupTime:1.1,dmgMultiplier:1.6,cooldown:4,effect:'STUN'}],lootTable:[{itemId:'ORE_STEEL',chance:1,min:2,max:2},{itemId:'PROTECT_STONE',chance:.2,min:1,max:1}]},
 ASSASSIN:{id:'ASSASSIN',name:'暗影刺客',floor:3,zone:'FIELD',color:'#4a3a6e',svda:{str:30,vit:20,dex:28,agi:32},stats:{maxHp:420,moveSpeed:3.5,exp:280,colMin:250,colMax:350},aiRanges:{aggroRadius:5.5,roamRadius:4,leashRadius:12},skills:[{id:'SHADOW_BACKSTAB',name:'瞬步背刺',triggerRange:4.5,telegraphType:'CONE',telegraphRadius:1.6,telegraphAngle:80,windupTime:.65,dmgMultiplier:1.5,cooldown:3.8,effect:'TELEPORT_BEHIND'}],lootTable:[{itemId:'ORE_MITHRIL',chance:.5,min:1,max:2},{itemId:'ACC_SHADOW_EMBLEM',chance:.08,min:1,max:1}]},
 FALLEN_KNIGHT:{id:'FALLEN_KNIGHT',name:'墮落騎士',floor:3,zone:'DUNGEON',isElite:true,color:'#2c2c3c',svda:{str:35,vit:35,dex:25,agi:22},stats:{maxHp:750,moveSpeed:2.6,exp:450,colMin:400,colMax:550},aiRanges:{aggroRadius:5,roamRadius:2,leashRadius:9},skills:[{id:'DARK_SONIC_LEAP',name:'暗黑音速衝擊',triggerRange:4.5,telegraphType:'LINE',telegraphLength:5,telegraphWidth:1.2,windupTime:.6,dmgMultiplier:1.7,cooldown:4.2,effect:'CHARGE',postRecoveryStun:.7}],lootTable:[{itemId:'ORE_MITHRIL',chance:1,min:2,max:2},{itemId:'WPN_DARK_REPULSER_PROTO',chance:.06,min:1,max:1}]},
 MERMAN:{id:'MERMAN',name:'水棲魚人',floor:4,zone:'FIELD',color:'#2e9ec9',svda:{str:38,vit:30,dex:26,agi:30},stats:{maxHp:560,moveSpeed:3.2,exp:380,colMin:320,colMax:450},aiRanges:{aggroRadius:5.5,roamRadius:4,leashRadius:12},skills:[{id:'SURF_THRUST',name:'衝浪突刺',triggerRange:5,telegraphType:'LINE',telegraphLength:6,telegraphWidth:1,windupTime:.65,dmgMultiplier:1.4,cooldown:3.2,effect:'CHARGE',postRecoveryStun:.5}],lootTable:[{itemId:'MAT_MERMAN_SCALE',chance:.7,min:1,max:2},{itemId:'ORE_MITHRIL',chance:.35,min:1,max:1}]},
 SWAMP_FROG:{id:'SWAMP_FROG',name:'沼澤巨蛙',floor:4,zone:'BOTH',color:'#5a8e3a',svda:{str:34,vit:42,dex:18,agi:14},stats:{maxHp:680,moveSpeed:2,exp:420,colMin:350,colMax:480},aiRanges:{aggroRadius:5,roamRadius:3,leashRadius:10},skills:[{id:'TONGUE_PULL',name:'長舌拉近',triggerRange:4.5,telegraphType:'LINE',telegraphLength:5,telegraphWidth:.8,windupTime:.7,dmgMultiplier:.7,cooldown:4,effect:'PULL'}],lootTable:[{itemId:'MAT_FROG_SKIN',chance:.65,min:1,max:1},{itemId:'ORE_MITHRIL',chance:.3,min:1,max:1}]},
 GARGOYLE:{id:'GARGOYLE',name:'遺跡石像鬼',floor:5,zone:'BOTH',isElite:true,color:'#7a7a8e',svda:{str:46,vit:52,dex:20,agi:18},stats:{maxHp:880,moveSpeed:2.2,exp:560,colMin:480,colMax:650},aiRanges:{aggroRadius:5,roamRadius:2.5,leashRadius:10},skills:[{id:'STONE_SLAM',name:'石翼重砸',triggerRange:2.6,telegraphType:'CIRCLE',telegraphRadius:2.8,windupTime:.95,dmgMultiplier:1.5,cooldown:3.6,effect:'STUN'}],lootTable:[{itemId:'ORE_MITHRIL',chance:.8,min:1,max:2},{itemId:'PROTECT_STONE',chance:.15,min:1,max:1}]},
 CURSED_GHOST:{id:'CURSED_GHOST',name:'詛咒幽靈',floor:5,zone:'BOTH',color:'#b8c8e8',svda:{str:42,vit:34,dex:30,agi:26},stats:{maxHp:720,moveSpeed:2.8,exp:600,colMin:520,colMax:700},aiRanges:{aggroRadius:5.5,roamRadius:4,leashRadius:12},passive:{ghostReduction:.75},skills:[{id:'CURSE_WAIL',name:'詛咒哀嚎',triggerRange:3.2,telegraphType:'CIRCLE',telegraphRadius:3.2,windupTime:.85,dmgMultiplier:1.1,cooldown:4.5,effect:'POISON'}],lootTable:[{itemId:'MAT_ECTOPLASM',chance:.7,min:1,max:2},{itemId:'ORE_MITHRIL',chance:.4,min:1,max:1}]},
 CLOCKWORK_DOLL:{id:'CLOCKWORK_DOLL',name:'機關自爆人偶',floor:6,zone:'FIELD',color:'#c9a227',svda:{str:54,vit:40,dex:30,agi:34},stats:{maxHp:950,moveSpeed:3.1,exp:720,colMin:620,colMax:820},aiRanges:{aggroRadius:5.5,roamRadius:3,leashRadius:11},skills:[{id:'DOLL_SELF_DESTRUCT',name:'機關自爆',triggerRange:1.7,telegraphType:'CIRCLE',telegraphRadius:2.2,windupTime:.9,dmgMultiplier:2.2,cooldown:99,effect:'SELF_DESTRUCT'}],lootTable:[{itemId:'MAT_GEAR',chance:.75,min:1,max:2},{itemId:'ORE_MITHRIL',chance:.4,min:1,max:1}]},
 RED_AMBUSHER:{id:'RED_AMBUSHER',name:'紅名伏擊者',floor:6,zone:'BOTH',isElite:true,color:'#a51f2d',svda:{str:58,vit:48,dex:44,agi:46},stats:{maxHp:1150,moveSpeed:3.6,exp:820,colMin:720,colMax:950},aiRanges:{aggroRadius:6,roamRadius:3.5,leashRadius:12},skills:[{id:'AMBUSH_BACKSTAB',name:'紅名背刺',triggerRange:4.5,telegraphType:'CONE',telegraphRadius:1.7,telegraphAngle:80,windupTime:.6,dmgMultiplier:1.6,cooldown:3.6,effect:'TELEPORT_BEHIND'}],lootTable:[{itemId:'MAT_GEAR',chance:.6,min:1,max:2},{itemId:'PROTECT_STONE',chance:.18,min:1,max:1}]},
 GLADIATOR:{id:'GLADIATOR',name:'鬥技場角鬥士',floor:7,zone:'BOTH',isElite:true,color:'#b8860b',svda:{str:66,vit:62,dex:36,agi:30},stats:{maxHp:1500,moveSpeed:2.9,exp:980,colMin:880,colMax:1150},aiRanges:{aggroRadius:5.5,roamRadius:2.5,leashRadius:11},skills:[{id:'GLADIATOR_COMBO',name:'角鬥連斬',triggerRange:2,telegraphType:'CONE',telegraphRadius:2.4,telegraphAngle:120,windupTime:.75,dmgMultiplier:1.6,cooldown:3.2,effect:'KNOCKBACK'}],lootTable:[{itemId:'ORE_MITHRIL',chance:.8,min:1,max:2},{itemId:'MAT_SCORPION_TAIL',chance:.3,min:1,max:1}]},
 DESERT_SCORPION:{id:'DESERT_SCORPION',name:'沙漠毒蠍',floor:7,zone:'FIELD',color:'#d4a017',svda:{str:60,vit:50,dex:42,agi:38},stats:{maxHp:1250,moveSpeed:3.2,exp:900,colMin:800,colMax:1050},aiRanges:{aggroRadius:5.5,roamRadius:4,leashRadius:12},skills:[{id:'SCORPION_STING',name:'劇毒尾刺',triggerRange:2.6,telegraphType:'LINE',telegraphLength:3.2,telegraphWidth:.8,windupTime:.7,dmgMultiplier:1.2,cooldown:3.4,effect:'POISON'}],lootTable:[{itemId:'MAT_SCORPION_TAIL',chance:.7,min:1,max:2},{itemId:'CRYSTAL_ANTIDOTE',chance:.25,min:1,max:1}]},
 FROST_WOLF:{id:'FROST_WOLF',name:'冰霜狼群',floor:8,zone:'FIELD',color:'#a8d8f0',svda:{str:68,vit:56,dex:44,agi:52},stats:{maxHp:1450,moveSpeed:3.9,exp:1100,colMin:1000,colMax:1300},aiRanges:{aggroRadius:6.5,roamRadius:4.5,leashRadius:13},skills:[{id:'FROST_BITE',name:'寒冰撕咬',triggerRange:1.8,telegraphType:'CONE',telegraphRadius:2,telegraphAngle:90,windupTime:.6,dmgMultiplier:1.3,cooldown:2.8,effect:'FREEZE'}],lootTable:[{itemId:'MAT_FROST_FANG',chance:.7,min:1,max:2},{itemId:'ORE_MITHRIL',chance:.4,min:1,max:1}]},
 SNOW_TROLL:{id:'SNOW_TROLL',name:'雪原巨魔',floor:8,zone:'BOTH',isElite:true,color:'#dfeef8',svda:{str:78,vit:84,dex:24,agi:20},stats:{maxHp:2100,moveSpeed:2.2,exp:1250,colMin:1150,colMax:1500},aiRanges:{aggroRadius:5,roamRadius:2.5,leashRadius:11},skills:[{id:'TROLL_SMASH',name:'巨魔砸地',triggerRange:2.8,telegraphType:'CIRCLE',telegraphRadius:3,windupTime:1,dmgMultiplier:1.7,cooldown:4,effect:'STUN'}],lootTable:[{itemId:'MAT_FROST_FANG',chance:.65,min:1,max:2},{itemId:'PROTECT_STONE',chance:.2,min:1,max:1}]},
 CORRUPTED_TREANT:{id:'CORRUPTED_TREANT',name:'腐化樹精',floor:9,zone:'FIELD',color:'#3a5e2a',svda:{str:82,vit:90,dex:30,agi:22},stats:{maxHp:2300,moveSpeed:2.1,exp:1450,colMin:1350,colMax:1750},aiRanges:{aggroRadius:5.5,roamRadius:2.5,leashRadius:11},skills:[{id:'TREANT_ROOTS',name:'腐化根鬚纏繞',triggerRange:3.6,telegraphType:'CIRCLE',telegraphRadius:3.4,windupTime:.95,dmgMultiplier:1.3,cooldown:4.2,effect:'PULL'}],lootTable:[{itemId:'MAT_ELF_ESSENCE',chance:.7,min:1,max:2},{itemId:'ORE_MITHRIL',chance:.5,min:1,max:2}]},
 ELF_HEAVY_GUARD:{id:'ELF_HEAVY_GUARD',name:'精靈重裝衛兵',floor:9,zone:'BOTH',isElite:true,color:'#2e7d5b',svda:{str:88,vit:96,dex:48,agi:36},stats:{maxHp:2600,moveSpeed:2.7,exp:1600,colMin:1500,colMax:1950},aiRanges:{aggroRadius:5.5,roamRadius:2,leashRadius:11},passive:{frontBlockReduction:.6},skills:[{id:'ELF_SHIELD_CHARGE',name:'精靈盾牆衝鋒',triggerRange:5,telegraphType:'LINE',telegraphLength:6,telegraphWidth:1.3,windupTime:.75,dmgMultiplier:1.6,cooldown:3.8,effect:'CHARGE',postRecoveryStun:.6}],lootTable:[{itemId:'MAT_ELF_ESSENCE',chance:.65,min:1,max:2},{itemId:'PROTECT_STONE',chance:.22,min:1,max:1}]},
 YOKAI_SAMURAI:{id:'YOKAI_SAMURAI',name:'妖刀武士',floor:10,zone:'BOTH',isElite:true,color:'#8e2e5a',svda:{str:98,vit:88,dex:70,agi:66},stats:{maxHp:3000,moveSpeed:3.7,exp:1900,colMin:1800,colMax:2400},aiRanges:{aggroRadius:6,roamRadius:3,leashRadius:12},skills:[{id:'YOKAI_IAI',name:'妖刀居合',triggerRange:5.5,telegraphType:'LINE',telegraphLength:6.5,telegraphWidth:1.1,windupTime:.65,dmgMultiplier:1.8,cooldown:3.4,effect:'CHARGE',postRecoveryStun:.6}],lootTable:[{itemId:'MAT_SAKURA_PETAL',chance:.7,min:1,max:2},{itemId:'ORE_MITHRIL',chance:.6,min:1,max:2}]},
 LANTERN_WISP:{id:'LANTERN_WISP',name:'燈籠鬼火',floor:10,zone:'FIELD',color:'#ff9a3d',svda:{str:90,vit:64,dex:58,agi:48},stats:{maxHp:2400,moveSpeed:3.3,exp:1750,colMin:1650,colMax:2150},aiRanges:{aggroRadius:6,roamRadius:4,leashRadius:12,preferredCombatDist:4},skills:[{id:'WISP_FLAME',name:'鬼火灼燒',triggerRange:5,telegraphType:'CIRCLE',telegraphRadius:2.8,windupTime:.85,dmgMultiplier:1.3,cooldown:3.6,effect:'BURN'}],lootTable:[{itemId:'MAT_SAKURA_PETAL',chance:.65,min:1,max:2},{itemId:'MAT_ELF_ESSENCE',chance:.3,min:1,max:1}]}};
export const BOSS_CONFIG={
 1:{id:'BOSS_F1_ILLFANG',name:'狗頭人領主．伊爾方',title:'第 1 層守護者',floor:1,hpBars:3,color:'#8e5a3a',svda:{str:18,vit:25,dex:12,agi:10},stats:{maxHp:3300,moveSpeed:2,exp:300,colReward:500},
  normal:{skills:[{id:'F1_AXE_CLEAVE',name:'巨斧橫掃',triggerRange:2.5,telegraphType:'CONE',telegraphRadius:3,telegraphAngle:140,windupTime:1,dmgMultiplier:1.3,cooldown:3,effect:'KNOCKBACK'},{id:'F1_SUMMON',name:'領主咆哮',triggerRange:10,telegraphType:'CIRCLE',telegraphRadius:2,windupTime:1.2,dmgMultiplier:0,cooldown:15,effect:'SUMMON'}]},
  enrage:{bannerText:'【警告】伊爾方丟棄了斧盾，拔出背後的野太刀！',speedMultiplier:1.25,skills:[{id:'F1_IAI_DASH',name:'野太刀．居合突進',triggerRange:6,telegraphType:'LINE',telegraphLength:6.5,telegraphWidth:1.2,windupTime:.75,dmgMultiplier:1.6,cooldown:2.8,effect:'CHARGE',postRecoveryStun:.6}]},
  lastAttackBonus:{itemId:'ARMOR_COAT_OF_MIDNIGHT',bonusCol:1000}},
 2:{id:'BOSS_F2_ASTERIUS',name:'星辰牛頭人．阿斯特里',title:'第 2 層守護者',floor:2,hpBars:3,color:'#5a4a8e',svda:{str:32,vit:45,dex:16,agi:14},stats:{maxHp:6600,moveSpeed:1.8,exp:800,colReward:1200},
  normal:{skills:[{id:'F2_INNER_SLAM',name:'巨錘內環重擊',triggerRange:3,telegraphType:'CIRCLE',telegraphRadius:2.8,windupTime:.95,dmgMultiplier:1.4,cooldown:3.2,effect:'STUN'},{id:'F2_OUTER',name:'大地外環震波',triggerRange:6,telegraphType:'RING',innerSafeRadius:2.5,outerDangerRadius:5.5,windupTime:1.1,dmgMultiplier:1.5,cooldown:4.5,effect:'KNOCKBACK'}]},
  enrage:{bannerText:'【警告】阿斯特里全身赤紅，進入狂暴連環衝鋒狀態！',speedMultiplier:1.35,skills:[{id:'F2_RAMPAGE',name:'狂暴衝鋒',triggerRange:7,telegraphType:'LINE',telegraphLength:7,telegraphWidth:1.5,windupTime:.7,dmgMultiplier:1.5,cooldown:5,effect:'CHARGE',postRecoveryStun:1.2}]},
  lastAttackBonus:{itemId:'ACC_BERSERKER_CHARM',bonusCol:2000}},
 3:{id:'BOSS_F3_GRIM',name:'死神收割者．格里姆',title:'第 3 層最終領主',floor:3,hpBars:3,color:'#1c1c28',svda:{str:48,vit:60,dex:35,agi:30},stats:{maxHp:6750,moveSpeed:2.6,exp:2000,colReward:3000},
  normal:{skills:[{id:'F3_REAP',name:'死神弧形大收割',triggerRange:3.5,telegraphType:'CONE',telegraphRadius:4,telegraphAngle:180,windupTime:.85,dmgMultiplier:1.5,cooldown:3},{id:'F3_MIASMA',name:'死亡毒霧領域',triggerRange:6,telegraphType:'CIRCLE',telegraphRadius:3.2,windupTime:1,dmgMultiplier:.6,cooldown:6,effect:'POISON'}]},
  enrage:{bannerText:'【最終警告】格里姆準備施放全屏審判！',speedMultiplier:1.3,skills:[{id:'F3_CROSS',name:'雙重十字死神斬',triggerRange:5.5,telegraphType:'LINE',telegraphLength:7,telegraphWidth:1.4,windupTime:.8,dmgMultiplier:1.7,cooldown:3.5},{id:'F3_JUDGMENT',name:'全屏．死神審判',triggerRange:15,telegraphType:'FULL',safeZoneRadius:2,windupTime:2.2,dmgMultiplier:2.2,cooldown:16}]},
  lastAttackBonus:{itemId:'ACC_PROOF_OF_BEATER',bonusCol:5000}},
 4:{id:'BOSS_F4_WISGE',name:'海馬領主．維斯格',title:'第 4 層守護者',floor:4,hpBars:3,color:'#1d6e9e',svda:{str:58,vit:70,dex:30,agi:24},stats:{maxHp:9800,moveSpeed:2.2,exp:3200,colReward:4500},
  normal:{skills:[{id:'F4_WATER_PILLAR',name:'地面水柱噴發',triggerRange:5,telegraphType:'CIRCLE',telegraphRadius:3,windupTime:1,dmgMultiplier:1.4,cooldown:3.6,effect:'PILLAR'},{id:'F4_WAVE_PUSH',name:'大範圍海浪推擠',triggerRange:7,telegraphType:'RING',innerSafeRadius:2.2,outerDangerRadius:6,windupTime:1.1,dmgMultiplier:1.1,cooldown:5,effect:'WAVE'}]},
  enrage:{bannerText:'【警告】維斯格掀起怒濤，海浪推擠範圍擴大！',speedMultiplier:1.3,skills:[{id:'F4_TIDAL_CHARGE',name:'怒濤衝鋒',triggerRange:7,telegraphType:'LINE',telegraphLength:7.5,telegraphWidth:1.6,windupTime:.7,dmgMultiplier:1.6,cooldown:3,effect:'CHARGE',postRecoveryStun:.8},{id:'F4_WAVE_PUSH2',name:'怒濤海浪推擠',triggerRange:8,telegraphType:'RING',innerSafeRadius:2,outerDangerRadius:7,windupTime:1,dmgMultiplier:1.3,cooldown:4.5,effect:'WAVE'}]},
  lastAttackBonus:{itemId:'ACC_SEA_PEARL',bonusCol:6000}},
 5:{id:'BOSS_F5_FOSKURUS',name:'虛空巨像．福斯庫魯斯',title:'第 5 層守護者',floor:5,hpBars:4,color:'#4a3a6e',svda:{str:70,vit:88,dex:28,agi:20},stats:{maxHp:13500,moveSpeed:1.9,exp:5000,colReward:7000},
  normal:{skills:[{id:'F5_ROCKFALL',name:'全場落石召喚',triggerRange:8,telegraphType:'CIRCLE',telegraphRadius:4.5,windupTime:1.3,dmgMultiplier:1.3,cooldown:5,effect:'ROCKFALL'},{id:'F5_QUAKE',name:'雙拳砸地大地震波',triggerRange:6,telegraphType:'RING',innerSafeRadius:2.5,outerDangerRadius:6.5,windupTime:1.15,dmgMultiplier:1.5,cooldown:4.8,effect:'QUAKE'}]},
  enrage:{bannerText:'【警告】福斯庫魯斯核心暴走，落石與地震波加速！',speedMultiplier:1.25,skills:[{id:'F5_ROCKFALL2',name:'虛空落石雨',triggerRange:9,telegraphType:'CIRCLE',telegraphRadius:5,windupTime:1.1,dmgMultiplier:1.5,cooldown:4,effect:'ROCKFALL'},{id:'F5_QUAKE2',name:'崩山地震波',triggerRange:7,telegraphType:'RING',innerSafeRadius:2.2,outerDangerRadius:7,windupTime:1,dmgMultiplier:1.7,cooldown:4.2,effect:'QUAKE'}]},
  lastAttackBonus:{itemId:'ACC_VOID_EMBLEM',bonusCol:9000}},
 6:{id:'BOSS_F6_BRAG',name:'雙頭魔像．布拉格',title:'第 6 層守護者',floor:6,hpBars:4,color:'#7a6a8e',alternateElements:true,svda:{str:84,vit:110,dex:34,agi:24},stats:{maxHp:19000,moveSpeed:2,exp:6500,colReward:9000},
  normal:{skills:[{id:'F6_ICE_BREATH',name:'冰頭．寒冰吐息',element:'ICE',triggerRange:4.5,telegraphType:'CONE',telegraphRadius:4.2,telegraphAngle:100,windupTime:1,dmgMultiplier:1.4,cooldown:3.4,effect:'FREEZE'},{id:'F6_FIRE_BREATH',name:'火頭．烈焰吐息',element:'FIRE',triggerRange:4.5,telegraphType:'CONE',telegraphRadius:4.2,telegraphAngle:100,windupTime:1,dmgMultiplier:1.5,cooldown:3.4,effect:'BURN'}]},
  enrage:{bannerText:'【警告】布拉格雙頭同時暴走，冰火吐息加速交替！',speedMultiplier:1.3,skills:[{id:'F6_ICE_BREATH2',name:'冰頭．極寒吐息',element:'ICE',triggerRange:5,telegraphType:'CONE',telegraphRadius:4.8,telegraphAngle:120,windupTime:.85,dmgMultiplier:1.6,cooldown:2.8,effect:'FREEZE'},{id:'F6_FIRE_BREATH2',name:'火頭．爆炎吐息',element:'FIRE',triggerRange:5,telegraphType:'CONE',telegraphRadius:4.8,telegraphAngle:120,windupTime:.85,dmgMultiplier:1.7,cooldown:2.8,effect:'BURN'}]},
  lastAttackBonus:{itemId:'ACC_GEAR_CORE',bonusCol:12000}},
 7:{id:'BOSS_F7_NAJA',name:'獅子王．納賈',title:'第 7 層守護者',floor:7,hpBars:4,color:'#c9932e',svda:{str:96,vit:120,dex:52,agi:48},stats:{maxHp:25000,moveSpeed:2.7,exp:8500,colReward:12000},
  normal:{skills:[{id:'F7_CLAW',name:'狂暴爪擊',triggerRange:2.8,telegraphType:'CONE',telegraphRadius:3.4,telegraphAngle:130,windupTime:.8,dmgMultiplier:1.6,cooldown:3,effect:'KNOCKBACK'},{id:'F7_ROAR',name:'獅子王咆哮',triggerRange:5.5,telegraphType:'CIRCLE',telegraphRadius:5,windupTime:1.1,dmgMultiplier:.7,cooldown:6,effect:'ROAR'}]},
  enrage:{bannerText:'【警告】納賈鬃毛倒豎，狂暴爪擊連環來襲！',speedMultiplier:1.4,skills:[{id:'F7_CLAW2',name:'狂暴連環爪擊',triggerRange:3,telegraphType:'CONE',telegraphRadius:3.8,telegraphAngle:150,windupTime:.65,dmgMultiplier:1.8,cooldown:2.4,effect:'KNOCKBACK'},{id:'F7_POUNCE',name:'獅子王飛撲',triggerRange:7,telegraphType:'LINE',telegraphLength:7.5,telegraphWidth:1.6,windupTime:.7,dmgMultiplier:1.7,cooldown:3.4,effect:'CHARGE',postRecoveryStun:.8},{id:'F7_ROAR2',name:'震天咆哮',triggerRange:6,telegraphType:'CIRCLE',telegraphRadius:5.5,windupTime:1,dmgMultiplier:.9,cooldown:5,effect:'ROAR'}]},
  lastAttackBonus:{itemId:'ACC_LION_FANG',bonusCol:16000}},
 8:{id:'BOSS_F8_FREYA',name:'寒冰女王．芙蕾雅',title:'第 8 層守護者',floor:8,hpBars:4,color:'#7fd4f2',svda:{str:104,vit:128,dex:66,agi:44},stats:{maxHp:32000,moveSpeed:2.4,exp:11000,colReward:16000},
  normal:{skills:[{id:'F8_FREEZE_FIELD',name:'結冰領域',triggerRange:5.5,telegraphType:'CIRCLE',telegraphRadius:4.6,windupTime:1.05,dmgMultiplier:1.2,cooldown:4.4,effect:'FREEZE'},{id:'F8_HOMING_ICE',name:'追蹤冰錐',triggerRange:8,telegraphType:'CIRCLE',telegraphRadius:2.4,windupTime:.9,dmgMultiplier:1.6,cooldown:3.8,effect:'HOMING_ICE'}]},
  enrage:{bannerText:'【警告】芙蕾雅喚起暴風雪，冰錐追蹤加速！',speedMultiplier:1.3,skills:[{id:'F8_FREEZE_FIELD2',name:'絕對零度領域',triggerRange:6,telegraphType:'CIRCLE',telegraphRadius:5.2,windupTime:.9,dmgMultiplier:1.5,cooldown:3.8,effect:'FREEZE'},{id:'F8_HOMING_ICE2',name:'追蹤冰錐雨',triggerRange:9,telegraphType:'CIRCLE',telegraphRadius:2.8,windupTime:.75,dmgMultiplier:1.9,cooldown:3.2,effect:'HOMING_ICE'}]},
  lastAttackBonus:{itemId:'ACC_FROST_CROWN',bonusCol:21000}},
 9:{id:'BOSS_F9_AEL',name:'雙子精靈騎士．艾爾',title:'第 9 層守護者（雙子）',floor:9,hpBars:4,color:'#2e7d5b',twinGroup:'ELF_TWINS',svda:{str:112,vit:132,dex:78,agi:62},stats:{maxHp:21000,moveSpeed:3,exp:7000,colReward:11000},
  normal:{skills:[{id:'F9_AEL_SLASH',name:'精靈劍舞．翠嵐斬',triggerRange:3,telegraphType:'CONE',telegraphRadius:3.6,telegraphAngle:140,windupTime:.8,dmgMultiplier:1.6,cooldown:3},{id:'F9_AEL_DASH',name:'翠風突進',triggerRange:6,telegraphType:'LINE',telegraphLength:6.5,telegraphWidth:1.2,windupTime:.7,dmgMultiplier:1.6,cooldown:3.6,effect:'CHARGE',postRecoveryStun:.6}]},
  enrage:{bannerText:'【警告】艾爾為諾亞而怒，劍舞加速！',speedMultiplier:1.4,skills:[{id:'F9_AEL_SLASH2',name:'精靈劍舞．嵐華連斬',triggerRange:3.2,telegraphType:'CONE',telegraphRadius:4,telegraphAngle:160,windupTime:.65,dmgMultiplier:1.9,cooldown:2.5},{id:'F9_AEL_DASH2',name:'翠風連突',triggerRange:7,telegraphType:'LINE',telegraphLength:7,telegraphWidth:1.3,windupTime:.6,dmgMultiplier:1.8,cooldown:3,effect:'CHARGE',postRecoveryStun:.5}]},
  twin:{id:'BOSS_F9_NOAH',name:'雙子精靈騎士．諾亞',title:'第 9 層守護者（雙子）',floor:9,hpBars:4,color:'#5b8e2e',twinGroup:'ELF_TWINS',svda:{str:108,vit:128,dex:84,agi:68},stats:{maxHp:21000,moveSpeed:3.1,exp:7000,colReward:11000},
   normal:{skills:[{id:'F9_NOAH_SLASH',name:'精靈劍舞．月影斬',triggerRange:3,telegraphType:'CONE',telegraphRadius:3.6,telegraphAngle:140,windupTime:.8,dmgMultiplier:1.6,cooldown:3.1},{id:'F9_NOAH_DASH',name:'月影突進',triggerRange:6,telegraphType:'LINE',telegraphLength:6.5,telegraphWidth:1.2,windupTime:.7,dmgMultiplier:1.6,cooldown:3.7,effect:'CHARGE',postRecoveryStun:.6}]},
   enrage:{bannerText:'【警告】諾亞為艾爾而怒，劍舞加速！',speedMultiplier:1.4,skills:[{id:'F9_NOAH_SLASH2',name:'精靈劍舞．月華連斬',triggerRange:3.2,telegraphType:'CONE',telegraphRadius:4,telegraphAngle:160,windupTime:.65,dmgMultiplier:1.9,cooldown:2.5},{id:'F9_NOAH_DASH2',name:'月影連突',triggerRange:7,telegraphType:'LINE',telegraphLength:7,telegraphWidth:1.3,windupTime:.6,dmgMultiplier:1.8,cooldown:3,effect:'CHARGE',postRecoveryStun:.5}]}},
  lastAttackBonus:{itemId:'ACC_ELF_TWIN_BADGE',bonusCol:28000}},
 10:{id:'BOSS_F10_RAIKO',name:'妖刀將軍．雷光',title:'第 10 層守護者',floor:10,hpBars:5,color:'#8e2e5a',svda:{str:124,vit:150,dex:92,agi:80},stats:{maxHp:48000,moveSpeed:3.2,exp:20000,colReward:30000},
  normal:{skills:[{id:'F10_SAKURA_STORM',name:'櫻花劍氣風暴',triggerRange:6,telegraphType:'RING',innerSafeRadius:2.4,outerDangerRadius:6.4,windupTime:1.1,dmgMultiplier:1.7,cooldown:4.6,effect:'KNOCKBACK'},{id:'F10_IAI',name:'雷光拔刀',triggerRange:6.5,telegraphType:'LINE',telegraphLength:7.5,telegraphWidth:1.2,windupTime:.7,dmgMultiplier:1.9,cooldown:3.4,effect:'CHARGE',postRecoveryStun:.7}]},
  enrage:{bannerText:'【最終警告】雷光紅血暴走，極速拔刀與櫻花劍氣風暴全開！',speedMultiplier:1.5,skills:[{id:'F10_IAI_FAST',name:'紅血．極速拔刀',triggerRange:7.5,telegraphType:'LINE',telegraphLength:8.5,telegraphWidth:1.3,windupTime:.5,dmgMultiplier:2.1,cooldown:2.4,effect:'CHARGE',postRecoveryStun:.5},{id:'F10_SAKURA_STORM2',name:'櫻花劍氣大風暴',triggerRange:7,telegraphType:'RING',innerSafeRadius:2,outerDangerRadius:7.2,windupTime:.95,dmgMultiplier:2,cooldown:4,effect:'KNOCKBACK'}]},
  lastAttackBonus:{itemId:'ACC_SAKURA_CREST',bonusCol:50000}}};
export const ITEM_CONFIG={
 WPN_TRAINING_SWORD:{id:'WPN_TRAINING_SWORD',name:'訓練用鐵劍',slot:'WEAPON',atk:10,price:0,undroppable:true},
 WPN_STEEL_SWORD:{id:'WPN_STEEL_SWORD',name:'精鋼長劍',slot:'WEAPON',atk:22,price:450},
 WPN_KNIGHT_RAPIER:{id:'WPN_KNIGHT_RAPIER',name:'騎士細劍',slot:'WEAPON',atk:32,price:900},
 WPN_HEAVY_BATTLEAXE:{id:'WPN_HEAVY_BATTLEAXE',name:'重型戰斧',slot:'WEAPON',atk:36,price:950},
 WPN_DARK_REPULSER_PROTO:{id:'WPN_DARK_REPULSER_PROTO',name:'逐暗者原型劍',slot:'WEAPON',atk:56,price:3500},
 ARMOR_CLOTH_TUNIC:{id:'ARMOR_CLOTH_TUNIC',name:'新手布衣',slot:'ARMOR',hpBonus:30,def:2,price:150},
 ARMOR_BOAR_LEATHER:{id:'ARMOR_BOAR_LEATHER',name:'野豬皮甲',slot:'ARMOR',hpBonus:70,def:5,price:500},
 ARMOR_COAT_OF_MIDNIGHT:{id:'ARMOR_COAT_OF_MIDNIGHT',name:'午夜大衣',slot:'ARMOR',hpBonus:140,def:10,price:2000},
 ACC_POWER_RING_1:{id:'ACC_POWER_RING_1',name:'初級力量戒指',slot:'ACCESSORY',str:4,price:400},
 ACC_WIND_BOOTS:{id:'ACC_WIND_BOOTS',name:'疾風靴',slot:'ACCESSORY',price:750},
 ACC_BERSERKER_CHARM:{id:'ACC_BERSERKER_CHARM',name:'狂戰士護符',slot:'ACCESSORY',str:10,price:1800},
 ACC_SHADOW_EMBLEM:{id:'ACC_SHADOW_EMBLEM',name:'暗影雙刃徽章',slot:'ACCESSORY',price:900},
 ACC_PROOF_OF_BEATER:{id:'ACC_PROOF_OF_BEATER',name:'封弊者之證',slot:'ACCESSORY',str:15,price:9999},
 POTION_HP_SMALL:{id:'POTION_HP_SMALL',name:'初級回復藥水',price:50},CRYSTAL_TELEPORT:{id:'CRYSTAL_TELEPORT',name:'轉移水晶',price:150},
 SLIME_GEL:{id:'SLIME_GEL',name:'史萊姆凝膠',price:15},BOAR_TUSK:{id:'BOAR_TUSK',name:'野豬獠牙',price:30},
 VENOM_SAC:{id:'VENOM_SAC',name:'劇毒囊',price:45},ORE_IRON:{id:'ORE_IRON',name:'鐵礦石',price:40},
 ORE_STEEL:{id:'ORE_STEEL',name:'精鋼礦',price:120},ORE_MITHRIL:{id:'ORE_MITHRIL',name:'秘銀結晶',price:350},
 PROTECT_STONE:{id:'PROTECT_STONE',name:'鍛造保護石',price:600},CRYSTAL_ANTIDOTE:{id:'CRYSTAL_ANTIDOTE',name:'解毒水晶',price:80},POTION_ATK_BUFF:{id:'POTION_ATK_BUFF',name:'狂暴力量藥劑',price:200},REVIVE_CRYSTAL:{id:'REVIVE_CRYSTAL',name:'奇跡復活水晶',price:5000},RAGOUT_RABBIT_MEAT:{id:'RAGOUT_RABBIT_MEAT',name:'S級雜燴兔肉',price:2000,sellPrice:2000},
 MAT_MERMAN_SCALE:{id:'MAT_MERMAN_SCALE',name:'魚人鱗片',price:180},MAT_FROG_SKIN:{id:'MAT_FROG_SKIN',name:'巨蛙皮',price:200},MAT_ECTOPLASM:{id:'MAT_ECTOPLASM',name:'幽靈精華',price:260},
 ACC_SEA_PEARL:{id:'ACC_SEA_PEARL',name:'海馬明珠',slot:'ACCESSORY',str:18,price:4500},ACC_VOID_EMBLEM:{id:'ACC_VOID_EMBLEM',name:'虛空徽記',slot:'ACCESSORY',str:24,price:7000},
 WPN_HOLY_RAPIER:{id:'WPN_HOLY_RAPIER',name:'聖潔細劍',slot:'WEAPON',atk:88,price:20000},WPN_YOKAI_KATANA:{id:'WPN_YOKAI_KATANA',name:'妖刀．櫻吹雪',slot:'WEAPON',atk:96,price:26000},
 ARMOR_SAKURA_HAORI:{id:'ARMOR_SAKURA_HAORI',name:'櫻花羽織',slot:'ARMOR',hpBonus:320,def:22,price:15000},
 MAT_GEAR:{id:'MAT_GEAR',name:'機關齒輪',price:320},MAT_SCORPION_TAIL:{id:'MAT_SCORPION_TAIL',name:'毒蠍尾針',price:420},MAT_FROST_FANG:{id:'MAT_FROST_FANG',name:'冰霜狼牙',price:520},MAT_ELF_ESSENCE:{id:'MAT_ELF_ESSENCE',name:'精靈精華',price:680},MAT_SAKURA_PETAL:{id:'MAT_SAKURA_PETAL',name:'櫻花花瓣',price:850},
 ACC_GEAR_CORE:{id:'ACC_GEAR_CORE',name:'機關核心',slot:'ACCESSORY',str:30,price:9000},ACC_LION_FANG:{id:'ACC_LION_FANG',name:'獅子王獠牙',slot:'ACCESSORY',str:38,price:12000},ACC_FROST_CROWN:{id:'ACC_FROST_CROWN',name:'寒冰王冠',slot:'ACCESSORY',str:46,price:16000},ACC_ELF_TWIN_BADGE:{id:'ACC_ELF_TWIN_BADGE',name:'雙子精靈徽章',slot:'ACCESSORY',str:56,price:22000},ACC_SAKURA_CREST:{id:'ACC_SAKURA_CREST',name:'櫻花家紋',slot:'ACCESSORY',str:70,price:40000}};
export const UPGRADE_CONFIG={maxLevel:10,holyMaxLevel:15,holyWeaponId:'WPN_HOLY_RAPIER',atkPerLevelPct:0.08,tiers:[{minLv:1,maxLv:3,successRate:1,colCost:150,reqMat:'BOAR_TUSK',matCount:2},{minLv:4,maxLv:7,successRate:0.65,colCost:500,reqMat:'ORE_STEEL',matCount:2},{minLv:8,maxLv:10,successRate:0.50,colCost:800,reqMat:'ORE_MITHRIL',matCount:2,noDowngrade:true},{minLv:11,maxLv:15,successRate:0.40,colCost:1200,reqMat:'ORE_MITHRIL',matCount:3,noDowngrade:true}]};
export const VFX_CONFIG={SKILL_VFX:{
 SKILL_SONIC_LEAP:{chargeColor:'#00E5FF',trailColor:'#00B0FF',coreColor:'#FFFFFF',particleCount:18,hitstopSec:0.04,shakeIntensity:6},
 SKILL_HORIZONTAL_SQUARE:{chargeColor:'#40C4FF',trailColor:'#18FFFF',coreColor:'#FFFFFF',shape:'DIAMOND_4_SLASH',hitstopSec:0.03,shakeIntensity:5},
 SKILL_LINEAR:{chargeColor:'#FF4081',trailColor:'#F50057',coreColor:'#FF80AB',shape:'PIERCE_BEAM',hitstopSec:0.03,shakeIntensity:5},
 SKILL_STAR_SPLASH:{chargeColor:'#FF80AB',trailColor:'#FF1744',coreColor:'#FFFFFF',shape:'MULTI_STAR_THRUST',hitstopSec:0.02,shakeIntensity:4},
 SKILL_WHIRLWIND:{chargeColor:'#FF9100',trailColor:'#FF6D00',coreColor:'#FFD180',shape:'SPIN_RING_360',hitstopSec:0.03,shakeIntensity:6},
 SKILL_EARTH_CLEAVE:{chargeColor:'#FF3D00',trailColor:'#DD2C00',coreColor:'#FFAB00',shape:'GROUND_CRACK_WAVE',hitstopSec:0.06,shakeIntensity:12},
 ULT_STARBURST_STREAM:{chargeColor:'#00E5FF',trailColor:'#2979FF',secondaryTrailColor:'#7C4DFF',coreColor:'#FFFFFF',hitstopSec:0.05,shakeIntensity:10},
 ULT_MOTHERS_ROSARIO:{chargeColor:'#FF4081',trailColor:'#E040FB',coreColor:'#FFFFFF',shape:'ELEVEN_CROSS_STAR',hitstopSec:0.05,shakeIntensity:10},
 ULT_TITAN_SLAM:{chargeColor:'#FFD600',trailColor:'#FF6D00',coreColor:'#FFFFFF',hitstopSec:0.07,shakeIntensity:14}},
 SYSTEM_VFX:{SWITCH_FLASH:{color:'#00E676',text:'SWITCH!!',duration:0.6},
 DODGE_AFTERIMAGE:{color:'rgba(0, 229, 255, 0.4)',count:3},
 WEAPON_GLOW_TIERS:{TIER_0:null,TIER_4:'#40C4FF',TIER_7:'#FFAB00',TIER_10:'#FF1744'},
 DEATH_SHATTER:{playerPolygonColor:'#00E5FF',enemyPolygonColor:'#FF5252',fragmentCount:24}}};
export const VFX_SKILL_OF={SWORD:['SKILL_SONIC_LEAP','SKILL_HORIZONTAL_SQUARE'],RAPIER:['SKILL_LINEAR','SKILL_STAR_SPLASH'],AXE:['SKILL_WHIRLWIND','SKILL_EARTH_CLEAVE'],KATANA:['SKILL_SONIC_LEAP','SKILL_STAR_SPLASH']};
export const VFX_ULT_OF={NOVICE:'ULT_STARBURST_STREAM',BLACK_SWORDSMAN:'ULT_STARBURST_STREAM',FLASH_RAPIER:'ULT_MOTHERS_ROSARIO',HEAVY_AXE:'ULT_TITAN_SLAM',DARK_ELF_KNIGHT:'ULT_STARBURST_STREAM',AGIL_AXE:'ULT_TITAN_SLAM',KLEIN_KATANA:'ULT_STARBURST_STREAM',SILICA_TAMER:'ULT_MOTHERS_ROSARIO'};
export const MIN_RECOVERY_TIME=0.15,MAX_MOVE_SPEED=6.3,SPEED_MULT=1.5;
export const WEAPON_TYPES={
 SWORD:{name:'單手劍',atkCd:0.38,normalCoef:1,range:1.9,angle:Math.PI/3,critBonus:0,knockback:0.3,
  skill1:{name:'音速衝擊',windup:0.25,dashTime:0.2,speed:14,mult:3.2,cd:2.5},
  skill2:{name:'水平四方斬',hits:4,mult:0.9,range:2.2,angle:Math.PI/2,cd:6}},
 RAPIER:{name:'細劍',atkCd:0.28,normalCoef:0.7,range:2.3,angle:Math.PI/9,critBonus:0.10,knockback:0.1,
  skill1:{name:'線性突刺',windup:0.15,dashTime:0.16,speed:17,mult:2.6,cd:2},
  skill2:{name:'星屑飛濺',hits:6,mult:0.55,range:2.3,angle:Math.PI/6,cd:7}},
 KATANA:{name:'太刀',atkCd:0.34,normalCoef:1.05,range:2.1,angle:Math.PI/3.2,critBonus:0.06,knockback:0.25,
  skill1:{name:'火炎太刀斬',windup:0.2,dashTime:0.18,speed:15,mult:3.0,cd:2.4},
  skill2:{name:'櫻花亂舞斬',hits:5,mult:0.8,range:2.4,angle:Math.PI/2,cd:7}},
 AXE:{name:'雙手大斧',atkCd:0.55,normalCoef:1.25,range:2.1,angle:Math.PI/2,critBonus:0,knockback:0.8,
  skill1:{name:'旋風斬',windup:0.3,dashTime:0.35,speed:5,mult:2.2,cd:3,aoe:true},
  skill2:{name:'大地裂斬',hits:1,mult:3.0,range:2.8,angle:Math.PI,cd:8,stun:0.8}}};
export const WEAPON_TYPE_OF={WPN_TRAINING_SWORD:'SWORD',WPN_STEEL_SWORD:'SWORD',WPN_DARK_REPULSER_PROTO:'SWORD',WPN_KNIGHT_RAPIER:'RAPIER',WPN_HEAVY_BATTLEAXE:'AXE',WPN_HOLY_RAPIER:'RAPIER',WPN_YOKAI_KATANA:'KATANA'};
export const LOOT_TABLES={};
for(const k in MONSTER_CONFIG)LOOT_TABLES[k]=MONSTER_CONFIG[k].lootTable||[];
export const RABBIT_CFG={id:'RAGOUT_RABBIT',name:'雜燴兔',color:'#f2f2f2',svda:{str:1,vit:1,dex:20,agi:30},stats:{maxHp:30,moveSpeed:3.36,exp:100,colMin:0,colMax:0},aiRanges:{aggroRadius:6,roamRadius:2,leashRadius:99},skills:[],lootTable:[{itemId:'RAGOUT_RABBIT_MEAT',chance:1,min:1,max:1},{itemId:'ORE_STEEL',chance:1,min:2,max:3}]};
export const CHARACTER_ROSTER={
 NOVICE:{id:'NOVICE',name:'原創新手',color:'#3d7bd6',preferredWeapon:'SWORD',isImmortal:true,baseSvda:{str:8,vit:10,dex:8,agi:8},baseHp:150,moveSpeed:2.8,passive:'不屈意志',passiveDesc:'HP<30%受傷-20%',growthPerLv:{str:2,vit:2,dex:2,agi:3},unlock:'初始角色',ult:{name:'勇氣連斬',cd:12,hits:3,mult:1.1,range:2.4,angle:Math.PI*2/3,heal:0.15},switchSkill:{name:'救援斜斬',mult:1.4,buff:'heal'}},
 BLACK_SWORDSMAN:{id:'BLACK_SWORDSMAN',name:'黑衣劍士',color:'#1a1a22',preferredWeapon:'SWORD',baseSvda:{str:14,vit:11,dex:16,agi:14},baseHp:180,moveSpeed:3.1,passive:'封弊者反應',passiveDesc:'劍技後搖-15%',growthPerLv:{str:3,vit:4,dex:3,agi:2},unlock:'擊敗第1層領主',ult:{name:'星光連流擊',cd:16,hits:8,mult:0.75,range:2.6,angle:Math.PI*110/180},switchSkill:{name:'魔劍侵襲',mult:2.0,buff:'atk'}},
 FLASH_RAPIER:{id:'FLASH_RAPIER',name:'閃光細劍使',color:'#e8e8f2',preferredWeapon:'RAPIER',baseSvda:{str:12,vit:10,dex:15,agi:18},baseHp:165,moveSpeed:3.3,passive:'閃光連擊',passiveDesc:'普攻20%追加一刺',growthPerLv:{str:2,vit:3,dex:5,agi:2},unlock:'抵達第2層迷宮',ult:{name:'聖詠六連刺',cd:15,hits:6,mult:0.9,range:2.8,angle:Math.PI/6,crit:true},switchSkill:{name:'閃光穿刺',mult:1.7,buff:'crit'}},
 HEAVY_AXE:{id:'HEAVY_AXE',name:'重裝巨斧使',color:'#6a4a2a',preferredWeapon:'AXE',baseSvda:{str:16,vit:18,dex:8,agi:8},baseHp:260,moveSpeed:2.7,passive:'鋼鐵之軀',passiveDesc:'霸體+防禦提升',growthPerLv:{str:4,vit:5,dex:1,agi:1},unlock:'抵達第3層野外',ult:{name:'泰坦崩山擊',cd:16,hits:1,mult:3.8,range:3.8,angle:Math.PI,stun:2},switchSkill:{name:'震地嘲諷',mult:1.5,buff:'shield'}},
 DARK_ELF_KNIGHT:{id:'DARK_ELF_KNIGHT',name:'黑精靈騎士',color:'#2a2a4a',preferredWeapon:'SWORD',baseSvda:{str:18,vit:16,dex:20,agi:18},baseHp:230,moveSpeed:3.2,passive:'暗精靈劍舞',passiveDesc:'Switch進場全屬性+15%（8秒）',growthPerLv:{str:3,vit:4,dex:4,agi:3},unlock:'第4層水都羅維亞劇情對話',ult:{name:'暗黑精靈斬．奧義',cd:15,hits:5,mult:1.0,range:2.8,angle:Math.PI*2/3},switchSkill:{name:'暗黑精靈斬',mult:1.9,buff:'allStats'}},
 AGIL_AXE:{id:'AGIL_AXE',name:'重裝巨斧使．艾基爾型',color:'#5a3a1e',preferredWeapon:'AXE',baseSvda:{str:24,vit:28,dex:12,agi:12},baseHp:380,moveSpeed:2.8,passive:'鐵壁商人',passiveDesc:'霸體+防禦大幅提升',growthPerLv:{str:4,vit:6,dex:2,agi:2},unlock:'擊敗第6層領主雙頭魔像．布拉格',ult:{name:'泰坦崩山擊．改',cd:16,hits:1,mult:4.2,range:4,angle:Math.PI,stun:2},switchSkill:{name:'震地巨斧',mult:1.8,buff:'shield'}},
 KLEIN_KATANA:{id:'KLEIN_KATANA',name:'紅髮太刀使．克萊因型',color:'#c23a22',preferredWeapon:'KATANA',baseSvda:{str:26,vit:22,dex:28,agi:26},baseHp:320,moveSpeed:3.3,passive:'風林火山',passiveDesc:'Switch火炎太刀斬灼燒周圍敵人',growthPerLv:{str:4,vit:4,dex:4,agi:3},unlock:'擊敗第7層領主獅子王．納賈',ult:{name:'火炎太刀奧義',cd:15,hits:6,mult:1.0,range:2.8,angle:Math.PI*2/3},switchSkill:{name:'火炎太刀斬',mult:2.1,buff:'flame'}},
 SILICA_TAMER:{id:'SILICA_TAMER',name:'馴獸使．西莉卡型',color:'#e88ab0',preferredWeapon:'RAPIER',baseSvda:{str:20,vit:20,dex:30,agi:30},baseHp:290,moveSpeed:3.4,passive:'小龍的祝福',passiveDesc:'Switch小龍噴火並持續回復隊長HP',growthPerLv:{str:3,vit:4,dex:5,agi:4},unlock:'擊敗第8層領主寒冰女王．芙蕾雅',ult:{name:'小龍吐息連擊',cd:15,hits:6,mult:0.95,range:2.8,angle:Math.PI/2},switchSkill:{name:'小龍噴火',mult:1.8,buff:'dragonHeal'}}};
export const SHOP_STOCK=['POTION_HP_SMALL','CRYSTAL_ANTIDOTE','CRYSTAL_TELEPORT','PROTECT_STONE','WPN_STEEL_SWORD','ARMOR_CLOTH_TUNIC','ARMOR_BOAR_LEATHER','ACC_POWER_RING_1','WPN_KNIGHT_RAPIER','WPN_HEAVY_BATTLEAXE'];
// 補丁九：[8-7] 三大商店配置（價格/解鎖樓層/煉金配方/拆解回饋以 [8-7] 檔為準）
export const SHOP_CONFIG={
 ITEM_SHOP:{shopId:'ITEM_SHOP',name:'艾恩葛朗特補給站',npc:'道具商．希爾薇',itemsForSale:[{itemId:'POTION_HP_SMALL',unlockFloor:1},{itemId:'CRYSTAL_TELEPORT',unlockFloor:1},{itemId:'CRYSTAL_ANTIDOTE',unlockFloor:2},{itemId:'POTION_ATK_BUFF',unlockFloor:2},{itemId:'REVIVE_CRYSTAL',unlockFloor:3}],
  alchemyRecipes:[{outputItemId:'POTION_HP_SMALL',outputCount:1,reqMat:'SLIME_GEL',reqCount:3,colCost:10},{outputItemId:'CRYSTAL_ANTIDOTE',outputCount:1,reqMat:'VENOM_SAC',reqCount:2,colCost:20}]},
 EQUIP_SHOP:{shopId:'EQUIP_SHOP',name:'前線武具交易所',npc:'武具商．巴爾特',itemsForSale:[{itemId:'ARMOR_CLOTH_TUNIC',unlockFloor:1},{itemId:'WPN_STEEL_SWORD',unlockFloor:1},{itemId:'ACC_POWER_RING_1',unlockFloor:1},{itemId:'ACC_WIND_BOOTS',unlockFloor:2},{itemId:'PROTECT_STONE',unlockFloor:2}]},
 BLACKSMITH:{shopId:'BLACKSMITH',name:'大師鍛造工坊',npc:'鍛造師．克勞德',features:['UPGRADE_WEAPON','SALVAGE_EQUIP'],
  salvageYield:{FLOOR_1_EQUIP:{matId:'BOAR_TUSK',count:2},FLOOR_2_EQUIP:{matId:'ORE_STEEL',count:2},FLOOR_3_EQUIP:{matId:'ORE_MITHRIL',count:2},FLOOR_4_EQUIP:{matId:'ORE_MITHRIL',count:3},FLOOR_5_EQUIP:{matId:'ORE_MITHRIL',count:4},FLOOR_6_EQUIP:{matId:'ORE_MITHRIL',count:5},FLOOR_7_EQUIP:{matId:'ORE_MITHRIL',count:6},FLOOR_8_EQUIP:{matId:'ORE_MITHRIL',count:7},FLOOR_9_EQUIP:{matId:'ORE_MITHRIL',count:8},FLOOR_10_EQUIP:{matId:'ORE_MITHRIL',count:10}}}};
export const EQUIP_FLOOR={WPN_STEEL_SWORD:1,ARMOR_CLOTH_TUNIC:1,ARMOR_BOAR_LEATHER:1,ACC_POWER_RING_1:1,WPN_KNIGHT_RAPIER:2,WPN_HEAVY_BATTLEAXE:2,ACC_WIND_BOOTS:2,WPN_DARK_REPULSER_PROTO:3,ARMOR_COAT_OF_MIDNIGHT:3,ACC_BERSERKER_CHARM:3,ACC_SHADOW_EMBLEM:3,ACC_PROOF_OF_BEATER:3,ACC_SEA_PEARL:4,ACC_VOID_EMBLEM:5,ACC_GEAR_CORE:6,ACC_LION_FANG:7,ACC_FROST_CROWN:8,ACC_ELF_TWIN_BADGE:9,WPN_HOLY_RAPIER:9,ACC_SAKURA_CREST:10,WPN_YOKAI_KATANA:10,ARMOR_SAKURA_HAORI:10};
// 補丁九：[8-8] 全場景 NPC 配置（位置/台詞以 [8-8] 檔為準；互動鍵以使用者訊息為準用 E）
export const NPC_CONFIG={TOWN_NPCS:[
 {id:'NPC_ITEM_MERCHANT',name:'道具商．希爾薇',role:'SHOP_ITEM',kind:'shopItem',gridPos:{x:4,y:4},indicatorColor:'#00E676',greeting:'歡迎來到補給站！進迷宮前別忘了帶上幾顆「轉移水晶」保命喔。'},
 {id:'NPC_EQUIP_MERCHANT',name:'武具商．巴爾特',role:'SHOP_EQUIP',kind:'shopEquip',gridPos:{x:8,y:4},indicatorColor:'#29B6F6',greeting:'第 2 層以上死亡可是會噴裝備的，多買幾件備用防具吧！有打到「雜燴兔肉」我出高價收！'},
 {id:'NPC_BLACKSMITH',name:'鍛造師．克勞德',role:'BLACKSMITH',kind:'forge',gridPos:{x:12,y:4},indicatorColor:'#FF9100',greeting:'只要有礦石跟 Col，我就能幫你把武器敲上 +10！聖潔細劍更能敲上 +15。超過 +4 記得帶保護石。'},
 {id:'NPC_SQUAD_OFFICER',name:'攻略組情報官',role:'SQUAD_MENU',kind:'squad',gridPos:{x:4,y:10},indicatorColor:'#E040FB',greeting:'單打獨鬥在艾恩葛朗特是活不下去的，在這裡編制你的雙人小隊與 Switch 搭檔吧！'},
 {id:'NPC_TELEPORT_GATE',name:'轉移門管理員',role:'FLOOR_TELEPORT',kind:'gate',gridPos:{x:10,y:6},indicatorColor:'#00E5FF',greeting:'請選擇要傳送的樓層。注意：第 3~6 層死亡掉裝、第 7 層起永久陣亡！'},
 {id:'NPC_ARGO',name:'情報販子．阿爾戈',role:'BOSS_INTEL',kind:'argo',gridPos:{x:16,y:10},indicatorColor:'#FFD76A',requiresBossClear:1,greeting:'喲，攻略者。300 Col，下一層領主的弱點與狂暴血量情報，童叟無欺。'}],
 EVENT_NPCS:{
  STORY_UNLOCK_RAPIER:{id:'STORY_UNLOCK_RAPIER',name:'受困的細劍使',floor:3,zone:'DUNGEON_MID_ROOM',triggerOnce:true,dialogue:['「呼……謝謝你幫忙引開那些蜥蜴人！前面的迷宮領主非常難纏。」','「如果不介意的話，接下來請讓我與你組隊一起攻略吧！」'],rewardAction:{type:'UNLOCK_CHARACTER',charId:'FLASH_RAPIER'}},
  STORY_UNLOCK_AXE:{id:'STORY_UNLOCK_AXE',name:'孤軍奮戰的巨斧戰士',floor:3,zone:'FIELD_DEEP',triggerOnce:true,dialogue:['「哈哈！好身手！這層的暗影刺客速度快得要命，差點就交代在這裡了。」','「前面交給我來扛怪，你儘管在背後輸出吧！」'],rewardAction:{type:'UNLOCK_CHARACTER',charId:'HEAVY_AXE'}},
  STORY_UNLOCK_ELF:{id:'STORY_UNLOCK_ELF',name:'黑精靈騎士',floor:4,zone:'TOWN',triggerOnce:true,dialogue:['「我是黑精靈騎士，奉命守護水都羅維亞的運河。」','「你的劍……值得信任。接下來的攻略，讓我以 Switch 搭檔的身分與你並肩作戰。」'],rewardAction:{type:'UNLOCK_CHARACTER',charId:'DARK_ELF_KNIGHT'}}}};
export const CHAR_STYLE={NOVICE:{cape:'#1d3f8e',body:'#3d7bd6',trim:'#cfe0ff',weapon:'#e8f2ff',kind:'SWORD'},BLACK_SWORDSMAN:{cape:'#0c0c12',body:'#1a1a22',trim:'#5a6a8a',weapon:'#2a2a3a',kind:'SWORD'},FLASH_RAPIER:{cape:'#c22e3a',body:'#f2f2f8',trim:'#c22e3a',weapon:'#f4f8ff',kind:'RAPIER'},HEAVY_AXE:{cape:'#6e4a22',body:'#a8763e',trim:'#e8c98a',weapon:'#d8b078',kind:'AXE'},DARK_ELF_KNIGHT:{cape:'#1a1a3a',body:'#3a3a6e',trim:'#b8a8ff',weapon:'#c8b8ff',kind:'SWORD'},AGIL_AXE:{cape:'#4a2e16',body:'#7a5230',trim:'#e8c98a',weapon:'#d8b078',kind:'AXE'},KLEIN_KATANA:{cape:'#8e1f1f',body:'#c23a22',trim:'#ffd76a',weapon:'#ffb02e',kind:'KATANA'},SILICA_TAMER:{cape:'#a54a72',body:'#e88ab0',trim:'#fff0f6',weapon:'#ffd8e8',kind:'RAPIER'}};

// 6-3：聊天頻道與 GM 密技（精確比對、trim 容錯；大小寫須完全一致 iloveMTK）

// 6-4：第 1~10 層完整主線劇情任務（MAIN_QUESTS）。npcKind 對應場景 prop.kind；objectives: kill/collect/upgrade/boss/rescue
export const MAIN_QUESTS=[
 {floor:1,title:'初陣！封弊者的覺醒',npcKind:'squad',npcName:'攻略組情報官',scene:'TOWN',accept:'想在這個死亡遊戲活下去，光靠勇氣是不夠的！先去草原擊敗 5 隻狂暴野豬熟悉劍技，再去迷宮深處討伐第 1 層領主『伊爾方』！',complete:'幹得好！那位黑衣劍士剛才在領主房展現了驚人的實力，他決定與你同行了！',objectives:[{type:'kill',id:'BOAR',n:5,label:'擊敗狂暴野豬'},{type:'boss',floor:1,label:'討伐第 1 層領主 狗頭人領主．伊爾方'}],rewardCol:500,rewardChar:'BLACK_SWORDSMAN',rewardNote:'解鎖夥伴 黑衣劍士 與「小隊編制所」'},
 {floor:2,title:'黑暗中的欺詐鐵匠',npcKind:'argo',npcName:'情報販子．阿爾戈',scene:'TOWN',accept:'嘿嘿，前線可沒那麼好混！聽說最近有黑心商人騙走玩家的武器，你先去峽谷收集 3 個精鋼礦、找鍛造師強化一次武器，再去會會第 2 層領主『巴蘭』吧！',complete:'身手不錯嘛！以後只要付點情報費，每一層 Boss 的弱點情報我都包了！',objectives:[{type:'collect',id:'ORE_STEEL',n:3,label:'收集精鋼礦'},{type:'upgrade',n:1,label:'強化武器'},{type:'boss',floor:2,label:'討伐第 2 層領主 金牛宮領主．巴蘭'}],rewardCol:1000,rewardFlag:'argoIntel',rewardNote:'開啟阿爾戈「付費購買 Boss 弱點情報」功能'},
 {floor:3,title:'迷惘森林的精靈騎士',npcKind:'storyRapier',npcName:'受困的細劍使',scene:'LABYRINTH',accept:'呼……謝謝你幫忙引開那些墮落騎士！這座森林的精靈戰爭已經爆發，前方的邪惡樹精非常危險，讓我與你組隊一起突破吧！',complete:'太好了，森林的詛咒解除了！接下來的前線也請多多指教！',objectives:[{type:'kill',id:'FALLEN_KNIGHT',n:3,label:'救援細劍使（擊敗墮落騎士）'},{type:'boss',floor:3,label:'討伐第 3 層領主 邪惡樹精．涅里烏斯'}],rewardCol:1500,rewardChar:'FLASH_RAPIER',rewardNote:'解鎖夥伴 閃光細劍使'},
 {floor:4,title:'水都運河的守護之誓',npcKind:'storyElf',npcName:'黑精靈騎士．基茲梅爾',scene:'TOWN',accept:'人類的劍士，水棲魔物正在破壞運河的貢多拉船道。協助我擊退 6 隻水棲魚人並討伐海馬領主，我便將精靈秘劍技傳授給你！',complete:'你的劍術毫不遜色於精靈族的戰士，這份力量就託付給你了。',objectives:[{type:'kill',id:'MERMAN',n:6,label:'擊敗水棲魚人'},{type:'boss',floor:4,label:'討伐第 4 層領主 海馬領主．維斯格'}],rewardCol:2200,rewardChar:'DARK_ELF_KNIGHT',rewardNote:'解鎖夥伴 黑精靈騎士（Switch 暗黑精靈斬＋全屬性 +15%）'},
 {floor:5,title:'黑夜幽靈與勇氣之旗',npcKind:'questBlack',npcName:'黑衣劍士',scene:'TOWN',accept:'小心這座遺跡裡的詛咒幽靈，普通物理攻擊對牠們幾乎無效，必須用發光劍技才能斬斷！我們必須趕在其他人之前奪下領主守護的『勇氣之旗』！',complete:'在生死關頭，我的身體似乎突破了系統限制……這就是『雙刀流』的力量！',objectives:[{type:'kill',id:'CURSED_GHOST',n:5,label:'擊敗詛咒幽靈'},{type:'boss',floor:5,label:'討伐第 5 層領主 虛空巨像．福斯庫魯斯'}],rewardCol:3000,rewardFlag:'dualBlades',rewardNote:'解鎖黑衣劍士「雙刀流奧義」（T 奧義 8→12 連斬）'},
 {floor:6,title:'機關之城與紅名陷阱',npcKind:'questAxe6',npcName:'重裝巨斧使',scene:'LABYRINTH',accept:'可惡，這座機關城裡混進了專門襲擊攻略組的『紅名伏擊者』！幫我清理掉這 3 個傢伙，前面領主房的大盾就交給我來扛！',complete:'痛快！有你在背後輸出真是太可靠了，回城後鐵匠鋪也剛研究出新的裝備附魔技術喔！',objectives:[{type:'kill',id:'RED_AMBUSHER',n:3,label:'擊敗紅名伏擊者'},{type:'boss',floor:6,label:'討伐第 6 層領主 雙頭魔像．布拉格'}],rewardCol:4000,rewardChar:'AGIL_AXE',rewardNote:'解鎖夥伴 重裝巨斧使（艾基爾型）'},
 {floor:7,title:'生死賭局的殘酷真相',npcKind:'squad',npcName:'攻略組情報官',scene:'TOWN',accept:'【最高警戒】從第 7 層地下鬥技場開始，安全保護協議已徹底解除——出戰隊長一旦 HP 歸零將會『永久陣亡』！先去鬥技場擊敗 5 名角鬥士測試實力吧。',complete:'不愧是前線主力！剛才在鬥技場並肩作戰的紅髮太刀使也決定加入我們的隊伍了！',objectives:[{type:'kill',id:'GLADIATOR',n:5,label:'擊敗鬥技場角鬥士'},{type:'boss',floor:7,label:'討伐第 7 層領主 獅子王領主．納賈'}],rewardCol:5000,rewardChar:'KLEIN_KATANA',rewardNote:'解鎖夥伴 紅髮太刀使（克萊因型，Switch 火炎太刀範圍斬）'},
 {floor:8,title:'暴風雪中的小龍夥伴',npcKind:'questSilica',npcName:'馴獸使少女',scene:'FIELD',accept:'拜託你……我的小龍夥伴在暴風雪裡和我走散了，冰霜狼群一直追著我們！幫我擊退 5 隻冰霜狼，再一起討伐寒冰女王，我和牠就跟你一起旅行！（6-4 依劇情推導補齊對白）',complete:'太好了，小龍平安無事！謝謝你，之後的旅途就讓我們陪你一起走吧！（6-4 推導補齊）',objectives:[{type:'kill',id:'FROST_WOLF',n:5,label:'擊敗冰霜狼群'},{type:'boss',floor:8,label:'討伐第 8 層領主 寒冰女王．芙蕾雅'}],rewardCol:6500,rewardChar:'SILICA_TAMER',rewardNote:'解鎖夥伴 馴獸使少女（西莉卡型，Switch 小龍噴火持續回血）'},
 {floor:9,title:'精靈戰爭的最終決斷',npcKind:'questElf9',npcName:'黑精靈騎士',scene:'TOWN',accept:'這就是精靈戰爭的終點了。守在祭壇前的『雙子精靈騎士』擁有互相復活的羈絆，一旦擊倒其中一人，必須在 10 秒內解決另一人！',complete:'精靈戰爭終於畫下句點……這把封印在祭壇中的聖劍，現在正式認可你為它的主人。',objectives:[{type:'boss',floor:9,label:'討伐第 9 層雙子領主 雙子精靈騎士．艾爾與諾亞'}],rewardCol:8000,rewardItem:'WPN_HOLY_RAPIER',rewardNote:'獲得傳說武器 聖潔細劍 ＋ 強化上限開放至 +15'},
 {floor:10,title:'和風古都．百鬼夜行終戰',npcKind:'squad',npcName:'全體攻略組夥伴',scene:'TOWN',accept:'大家都在這裡了！前方第 10 層和風古都的櫻花城主『妖刀將軍．雷光』就是我們前十層攻略的最後一道高牆，全員拔劍，準備總攻擊！',complete:'我們做到了！前十層制霸達成！艾恩葛朗特的天空正為你降下櫻花雨！',objectives:[{type:'boss',floor:10,label:'討伐第 10 層最終領主 妖刀將軍．雷光'}],rewardCol:20000,rewardFlag:'heroTitle',rewardNote:'櫻花雨特效＋《前線攻略組英雄》稱號＋無限深淵自由挑戰模式'}];

export const CHAT_CONFIG={maxLen:80,gmCode:'iloveMTK'};
// 6-3：茅場晶彥新手導覽步驟（5 核心 NPC 鏡頭平移 -> UI 高光；kind 對應城鎮 prop.kind，selectors 對應 DOM）
export const KAYABA_GUIDE_STEPS=[
 {kind:'shopItem',title:'道具商．希爾薇',text:'茅場晶彥：「這裡是道具商。回復藥水與轉移水晶，是你在艾恩葛朗特活下去的命脈。」'},
 {kind:'shopEquip',title:'武具商．巴爾特',text:'茅場晶彥：「武具商販售武器與防具。記住，裝備的差距，就是生與死的差距。」'},
 {kind:'forge',title:'鍛造師．克勞德',text:'茅場晶彥：「鍛造師能強化你的武器。聖潔細劍甚至能強化至 +15——前提是你活得到那一天。」'},
 {kind:'squad',title:'攻略組情報官',text:'茅場晶彥：「情報官負責雙人小隊編制。一個人走不遠，找個值得信任的搭檔吧。」'},
 {kind:'gate',title:'轉移門管理員',text:'茅場晶彥：「轉移門通往各樓層野外。攻略領主、開啟上一層——這是離開這個世界的唯一方法。」'},
 {selectors:['#avatarBtn'],title:'頭像選單',text:'茅場晶彥：「左上角頭像開啟系統選單：素質、背包、編隊、存檔都在這裡（Esc / C 亦可）。」'},
 {selectors:['#itemBar'],title:'右側消耗品欄',text:'茅場晶彥：「右側直排是消耗品：1 藥水、2 解毒、3 轉移水晶、4 兔肉。戰鬥中別忘了它們。」'},
 {selectors:['#combat','#questPanel'],title:'戰鬥輪盤與主線任務',text:'茅場晶彥：「右下輪盤是你的劍：普攻、劍技、Switch、奧義。左上任務追蹤會指引你下一層領主。祝你好運，攻略者。」'}];

// ===== 6-5（Build 3-3）第 1~3 層輕量化地板/牆壁貼圖註冊 =====
// 路徑為相對 index.html 的相對路徑（部署時 assets/tiles 須與 index.html 同層結構）；
// 載入失敗/超時由 engine TileAssets 無縫退回程式化幾何繪製，絕不阻塞登入。
// 尺寸規格：地板 128x64、牆柱 128x160，6 張總容量 < 80 KB；4~10 層未註冊＝維持幾何繪製。
export const ASSET_CONFIG={
 timeoutMs:2000, // 非阻塞背景載入超時保護（毫秒）
 seamPx:1.5,     // 地板繪製寬高微幅增加的像素數，消除亞像素白線接縫
 floors:{
  1:{floor:'./assets/tiles/tile_f1_floor.webp',wall:'./assets/tiles/wall_f1_pillar.webp',floorW:128,floorH:64,wallW:128,wallH:160,theme:'起始草原石磚'},
  2:{floor:'./assets/tiles/tile_f2_floor.webp',wall:'./assets/tiles/wall_f2_pillar.webp',floorW:128,floorH:64,wallW:128,wallH:160,theme:'峽谷岩層'},
  3:{floor:'./assets/tiles/tile_f3_floor.webp',wall:'./assets/tiles/wall_f3_pillar.webp',floorW:128,floorH:64,wallW:128,wallH:160,theme:'迷霧森林苔石'}}};
// 6-5：茅場晶彥世界觀開場白（NPC 介紹之前，紅框對話、鏡頭定格廣場中央、全程可跳過）
export const KAYABA_OPENING_LINES=[
 '歡迎來到我的世界——浮游城艾恩葛朗特。這不是一場普通的遊戲，而是賭上性命的真實戰場。',
 '在你們出發前，讓我為各位介紹這座安全區城鎮的核心設施與生存法則。'];
export const KAYABA_OPENING_FOCUS={x:8,y:8}; // 城鎮廣場中央（中央傳送門位置）
// 6-5：初始主線任務導引（未接第 1 層主線時左上角追蹤欄預設顯示）
export const INITIAL_QUEST_GUIDE={floor:1,npcKind:'squad',npcName:'攻略組情報官',
 text:'【主線導引】前往城鎮尋找「攻略組情報官」接取第 1 層任務'};

// ===== 6-6（Build 3-4）初始城鎮/野外景觀、迷宮氛圍與視野規則 =====
// 視野鐵則：TOWN/FIELD/BOSS 主畫面與小地圖 100% 全亮（無視野遮罩）；僅 LABYRINTH（隨機迷宮）啟用戰爭迷霧。
export const SCENE_CONFIG={
 fog:{TOWN:false,FIELD:false,LABYRINTH:true,BOSS:false},
 town:{
  plaza:{cx:8,cy:8,r:3.4,colors:['#cfd6e4','#aeb8cc']},              // 大理石聖殿區（冷灰/銀白交錯）
  shopStreet:{maxY:5.5,color:'#8a4a3a',alt:'#7a3f31'},               // 北側暖磚商店街（暗紅褐磚瓦步道）
  training:{maxX:6.5,minY:8.5,color:'#5e6e52',alt:'#54654a'},        // 西側攻略組訓練場
  base:{color:'#3d4a68',alt:'#36425e'},
  stalls:[{x:4,y:2.6,kind:'stall',label:'道具攤位',awning:'#2e9e6b'},
          {x:8,y:2.6,kind:'stall',label:'武具攤位',awning:'#2e7bd6'},
          {x:12,y:2.6,kind:'workshop',label:'鍛造工坊',awning:'#c96a2e'}],
  furnace:{x:13.8,y:3.4,kind:'furnace',label:'打鐵熔爐'},
  dummies:[{x:2.5,y:12.5},{x:5.5,y:12.5}],                            // 攻略組情報官（4,10）旁 2 個訓練木樁
  lamps:[{x:4.6,y:5.2},{x:11.4,y:5.2},{x:4.6,y:11.4},{x:11.4,y:11.4}],// 廣場四角歐式路燈
  flowerbeds:[{x:5.4,y:6.2},{x:10.6,y:10.2},{x:6.2,y:10.6},{x:10.2,y:5.4}]},
 field:{
  start:{x:2,y:2,r:2.6,color:'#9aa4b8',alt:'#8b95ab'},                // 起點區石板圓台（回城傳送陣）
  signpost:{x:3.6,y:1.6,kind:'signpost',label:'路標：迷宮 →'},
  grassland:{color:'#2e6e3e',alt:'#2a6339'},                          // 中央草原綠色青苔石磚
  outpost:{x:21,y:21,r:4.2,color:'#5a5a66',alt:'#4e4e5a'},            // 迷宮入口前哨殘破灰石板
  decorCount:46},                                                     // 草叢/小花/碎石（不擋路、無碰撞）
 dungeon:{
  floor:{color:'#33333f',alt:'#2c2c38'},                              // 暗冷灰地牢石磚（統一，不用 1~3 層貼圖）
  torchEvery:9,                                                       // 石牆每隔約 9 格一根壁掛火把（確定性雜湊）
  trap:{periodSec:3,warnSec:0.8,spikeSec:0.5,damagePct:0.10,slowSec:1.2,maxTraps:10},
  chest:{mimicChance:0.12,carpetColor:'#6e2230'},                     // 寶藏室暗紅舊地毯＋金邊寶箱（12% 擬態）
  bossGate:{label:'領主前哨大門（E）'}}};
