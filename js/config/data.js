// js/config/data.js — 集中配置（Build 2-0）：版本、前十層架構、怪物/領主、角色、武器、道具、稀有怪、商店與 NPC 配置。
// 6-2：最高樓層資料開放至 10 層（實際可攻略 1~5 層，6~10 層預留接口、轉移門鎖定顯示下一輪補齊，避免進去卡死）。
// [1. CONFIG & ASSETS]
export const CONFIG={TILE_W:64,TILE_H:32,MAX_FLOOR:10,PLAYABLE_FLOOR:5,FLOOR_RULES:{1:'SAFE',2:'SAFE',3:'DROP_EQUIP',4:'DROP_EQUIP',5:'DROP_EQUIP',6:'DROP_EQUIP',7:'PERMADEATH',8:'PERMADEATH',9:'PERMADEATH',10:'PERMADEATH'},
 SAVE_KEY:'sao_stage2_save_v1',DEATH_KEY:'sao_stage2_death_v1',ASSETS:{player:'',slime:''}};
// 補丁十一：版本資訊與補丁進位序號系統（5-5-10 → 5-5-11 依序進位）
export const VERSION_INFO={version:'v2.0.0',build:'Build 2-0',label:'Build 2-0',changelog:[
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
// 6-2：前十層資料接口（6~10 層 playable:false，下一輪補齊內容；轉移門鎖定顯示，不讓玩家進去卡死）
export const FLOOR_CONFIG={
 1:{floor:1,name:'起始之層',town:'起始之鎮',field:'起始草原',rule:'SAFE',playable:true},
 2:{floor:2,name:'草原之層',town:'烏爾巴斯',field:'西部草原',rule:'SAFE',playable:true},
 3:{floor:3,name:'迷霧之層',town:'茲穆弗特',field:'迷霧森林',rule:'DROP_EQUIP',playable:true},
 4:{floor:4,name:'水都羅維亞．貢多拉運河',town:'水都羅維亞',field:'貢多拉運河',rule:'DROP_EQUIP',playable:true},
 5:{floor:5,name:'遺跡都市．夜間幽靈突襲',town:'遺跡都市',field:'遺跡荒原',rule:'DROP_EQUIP',playable:true},
 6:{floor:6,name:'第6層（預留）',town:'第6層城鎮（預留）',field:'第6層野外（預留）',rule:'DROP_EQUIP',playable:false},
 7:{floor:7,name:'第7層（預留）',town:'第7層城鎮（預留）',field:'第7層野外（預留）',rule:'PERMADEATH',playable:false},
 8:{floor:8,name:'第8層（預留）',town:'第8層城鎮（預留）',field:'第8層野外（預留）',rule:'PERMADEATH',playable:false},
 9:{floor:9,name:'第9層（預留）',town:'第9層城鎮（預留）',field:'第9層野外（預留）',rule:'PERMADEATH',playable:false},
 10:{floor:10,name:'第10層（預留）',town:'第10層城鎮（預留）',field:'第10層野外（預留）',rule:'PERMADEATH',playable:false}};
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
 CURSED_GHOST:{id:'CURSED_GHOST',name:'詛咒幽靈',floor:5,zone:'BOTH',color:'#b8c8e8',svda:{str:42,vit:34,dex:30,agi:26},stats:{maxHp:720,moveSpeed:2.8,exp:600,colMin:520,colMax:700},aiRanges:{aggroRadius:5.5,roamRadius:4,leashRadius:12},passive:{ghostReduction:.75},skills:[{id:'CURSE_WAIL',name:'詛咒哀嚎',triggerRange:3.2,telegraphType:'CIRCLE',telegraphRadius:3.2,windupTime:.85,dmgMultiplier:1.1,cooldown:4.5,effect:'POISON'}],lootTable:[{itemId:'MAT_ECTOPLASM',chance:.7,min:1,max:2},{itemId:'ORE_MITHRIL',chance:.4,min:1,max:1}]}};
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
  lastAttackBonus:{itemId:'ACC_VOID_EMBLEM',bonusCol:9000}}};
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
 ACC_SEA_PEARL:{id:'ACC_SEA_PEARL',name:'海馬明珠',slot:'ACCESSORY',str:18,price:4500},ACC_VOID_EMBLEM:{id:'ACC_VOID_EMBLEM',name:'虛空徽記',slot:'ACCESSORY',str:24,price:7000}};
export const UPGRADE_CONFIG={maxLevel:10,atkPerLevelPct:0.08,tiers:[{minLv:1,maxLv:3,successRate:1,colCost:150,reqMat:'BOAR_TUSK',matCount:2},{minLv:4,maxLv:7,successRate:0.65,colCost:500,reqMat:'ORE_STEEL',matCount:2},{minLv:8,maxLv:10,successRate:0.50,colCost:800,reqMat:'ORE_MITHRIL',matCount:2,noDowngrade:true}]};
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
export const VFX_SKILL_OF={SWORD:['SKILL_SONIC_LEAP','SKILL_HORIZONTAL_SQUARE'],RAPIER:['SKILL_LINEAR','SKILL_STAR_SPLASH'],AXE:['SKILL_WHIRLWIND','SKILL_EARTH_CLEAVE']};
export const VFX_ULT_OF={NOVICE:'ULT_STARBURST_STREAM',BLACK_SWORDSMAN:'ULT_STARBURST_STREAM',FLASH_RAPIER:'ULT_MOTHERS_ROSARIO',HEAVY_AXE:'ULT_TITAN_SLAM',DARK_ELF_KNIGHT:'ULT_STARBURST_STREAM'};
export const MIN_RECOVERY_TIME=0.15,MAX_MOVE_SPEED=4.2;
export const WEAPON_TYPES={
 SWORD:{name:'單手劍',atkCd:0.38,normalCoef:1,range:1.9,angle:Math.PI/3,critBonus:0,knockback:0.3,
  skill1:{name:'音速衝擊',windup:0.25,dashTime:0.2,speed:14,mult:3.2,cd:2.5},
  skill2:{name:'水平四方斬',hits:4,mult:0.9,range:2.2,angle:Math.PI/2,cd:6}},
 RAPIER:{name:'細劍',atkCd:0.28,normalCoef:0.7,range:2.3,angle:Math.PI/9,critBonus:0.10,knockback:0.1,
  skill1:{name:'線性突刺',windup:0.15,dashTime:0.16,speed:17,mult:2.6,cd:2},
  skill2:{name:'星屑飛濺',hits:6,mult:0.55,range:2.3,angle:Math.PI/6,cd:7}},
 AXE:{name:'雙手大斧',atkCd:0.55,normalCoef:1.25,range:2.1,angle:Math.PI/2,critBonus:0,knockback:0.8,
  skill1:{name:'旋風斬',windup:0.3,dashTime:0.35,speed:5,mult:2.2,cd:3,aoe:true},
  skill2:{name:'大地裂斬',hits:1,mult:3.0,range:2.8,angle:Math.PI,cd:8,stun:0.8}}};
export const WEAPON_TYPE_OF={WPN_TRAINING_SWORD:'SWORD',WPN_STEEL_SWORD:'SWORD',WPN_DARK_REPULSER_PROTO:'SWORD',WPN_KNIGHT_RAPIER:'RAPIER',WPN_HEAVY_BATTLEAXE:'AXE'};
export const LOOT_TABLES={};
for(const k in MONSTER_CONFIG)LOOT_TABLES[k]=MONSTER_CONFIG[k].lootTable||[];
export const RABBIT_CFG={id:'RAGOUT_RABBIT',name:'雜燴兔',color:'#f2f2f2',svda:{str:1,vit:1,dex:20,agi:30},stats:{maxHp:30,moveSpeed:3.36,exp:100,colMin:0,colMax:0},aiRanges:{aggroRadius:6,roamRadius:2,leashRadius:99},skills:[],lootTable:[{itemId:'RAGOUT_RABBIT_MEAT',chance:1,min:1,max:1},{itemId:'ORE_STEEL',chance:1,min:2,max:3}]};
export const CHARACTER_ROSTER={
 NOVICE:{id:'NOVICE',name:'原創新手',color:'#3d7bd6',preferredWeapon:'SWORD',isImmortal:true,baseSvda:{str:8,vit:10,dex:8,agi:8},baseHp:150,moveSpeed:2.8,passive:'不屈意志',passiveDesc:'HP<30%受傷-20%',growthPerLv:{str:2,vit:2,dex:2,agi:3},unlock:'初始角色',ult:{name:'勇氣連斬',cd:12,hits:3,mult:1.1,range:2.4,angle:Math.PI*2/3,heal:0.15},switchSkill:{name:'救援斜斬',mult:1.4,buff:'heal'}},
 BLACK_SWORDSMAN:{id:'BLACK_SWORDSMAN',name:'黑衣劍士',color:'#1a1a22',preferredWeapon:'SWORD',baseSvda:{str:14,vit:11,dex:16,agi:14},baseHp:180,moveSpeed:3.1,passive:'封弊者反應',passiveDesc:'劍技後搖-15%',growthPerLv:{str:3,vit:4,dex:3,agi:2},unlock:'擊敗第1層領主',ult:{name:'星光連流擊',cd:16,hits:8,mult:0.75,range:2.6,angle:Math.PI*110/180},switchSkill:{name:'魔劍侵襲',mult:2.0,buff:'atk'}},
 FLASH_RAPIER:{id:'FLASH_RAPIER',name:'閃光細劍使',color:'#e8e8f2',preferredWeapon:'RAPIER',baseSvda:{str:12,vit:10,dex:15,agi:18},baseHp:165,moveSpeed:3.3,passive:'閃光連擊',passiveDesc:'普攻20%追加一刺',growthPerLv:{str:2,vit:3,dex:5,agi:2},unlock:'抵達第2層迷宮',ult:{name:'聖詠六連刺',cd:15,hits:6,mult:0.9,range:2.8,angle:Math.PI/6,crit:true},switchSkill:{name:'閃光穿刺',mult:1.7,buff:'crit'}},
 HEAVY_AXE:{id:'HEAVY_AXE',name:'重裝巨斧使',color:'#6a4a2a',preferredWeapon:'AXE',baseSvda:{str:16,vit:18,dex:8,agi:8},baseHp:260,moveSpeed:2.7,passive:'鋼鐵之軀',passiveDesc:'霸體+防禦提升',growthPerLv:{str:4,vit:5,dex:1,agi:1},unlock:'抵達第3層野外',ult:{name:'泰坦崩山擊',cd:16,hits:1,mult:3.8,range:3.8,angle:Math.PI,stun:2},switchSkill:{name:'震地嘲諷',mult:1.5,buff:'shield'}},
 DARK_ELF_KNIGHT:{id:'DARK_ELF_KNIGHT',name:'黑精靈騎士',color:'#2a2a4a',preferredWeapon:'SWORD',baseSvda:{str:18,vit:16,dex:20,agi:18},baseHp:230,moveSpeed:3.2,passive:'暗精靈劍舞',passiveDesc:'Switch進場全屬性+15%（8秒）',growthPerLv:{str:3,vit:4,dex:4,agi:3},unlock:'第4層水都羅維亞劇情對話',ult:{name:'暗黑精靈斬．奧義',cd:15,hits:5,mult:1.0,range:2.8,angle:Math.PI*2/3},switchSkill:{name:'暗黑精靈斬',mult:1.9,buff:'allStats'}}};
export const SHOP_STOCK=['POTION_HP_SMALL','CRYSTAL_ANTIDOTE','CRYSTAL_TELEPORT','PROTECT_STONE','WPN_STEEL_SWORD','ARMOR_CLOTH_TUNIC','ARMOR_BOAR_LEATHER','ACC_POWER_RING_1','WPN_KNIGHT_RAPIER','WPN_HEAVY_BATTLEAXE'];
// 補丁九：[8-7] 三大商店配置（價格/解鎖樓層/煉金配方/拆解回饋以 [8-7] 檔為準）
export const SHOP_CONFIG={
 ITEM_SHOP:{shopId:'ITEM_SHOP',name:'艾恩葛朗特補給站',npc:'道具商．希爾薇',itemsForSale:[{itemId:'POTION_HP_SMALL',unlockFloor:1},{itemId:'CRYSTAL_TELEPORT',unlockFloor:1},{itemId:'CRYSTAL_ANTIDOTE',unlockFloor:2},{itemId:'POTION_ATK_BUFF',unlockFloor:2},{itemId:'REVIVE_CRYSTAL',unlockFloor:3}],
  alchemyRecipes:[{outputItemId:'POTION_HP_SMALL',outputCount:1,reqMat:'SLIME_GEL',reqCount:3,colCost:10},{outputItemId:'CRYSTAL_ANTIDOTE',outputCount:1,reqMat:'VENOM_SAC',reqCount:2,colCost:20}]},
 EQUIP_SHOP:{shopId:'EQUIP_SHOP',name:'前線武具交易所',npc:'武具商．巴爾特',itemsForSale:[{itemId:'ARMOR_CLOTH_TUNIC',unlockFloor:1},{itemId:'WPN_STEEL_SWORD',unlockFloor:1},{itemId:'ACC_POWER_RING_1',unlockFloor:1},{itemId:'ACC_WIND_BOOTS',unlockFloor:2},{itemId:'PROTECT_STONE',unlockFloor:2}]},
 BLACKSMITH:{shopId:'BLACKSMITH',name:'大師鍛造工坊',npc:'鍛造師．克勞德',features:['UPGRADE_WEAPON','SALVAGE_EQUIP'],
  salvageYield:{FLOOR_1_EQUIP:{matId:'BOAR_TUSK',count:2},FLOOR_2_EQUIP:{matId:'ORE_STEEL',count:2},FLOOR_3_EQUIP:{matId:'ORE_MITHRIL',count:2},FLOOR_4_EQUIP:{matId:'ORE_MITHRIL',count:3},FLOOR_5_EQUIP:{matId:'ORE_MITHRIL',count:4}}}};
export const EQUIP_FLOOR={WPN_STEEL_SWORD:1,ARMOR_CLOTH_TUNIC:1,ARMOR_BOAR_LEATHER:1,ACC_POWER_RING_1:1,WPN_KNIGHT_RAPIER:2,WPN_HEAVY_BATTLEAXE:2,ACC_WIND_BOOTS:2,WPN_DARK_REPULSER_PROTO:3,ARMOR_COAT_OF_MIDNIGHT:3,ACC_BERSERKER_CHARM:3,ACC_SHADOW_EMBLEM:3,ACC_PROOF_OF_BEATER:3,ACC_SEA_PEARL:4,ACC_VOID_EMBLEM:5};
// 補丁九：[8-8] 全場景 NPC 配置（位置/台詞以 [8-8] 檔為準；互動鍵以使用者訊息為準用 E）
export const NPC_CONFIG={TOWN_NPCS:[
 {id:'NPC_ITEM_MERCHANT',name:'道具商．希爾薇',role:'SHOP_ITEM',kind:'shopItem',gridPos:{x:4,y:4},indicatorColor:'#00E676',greeting:'歡迎來到補給站！進迷宮前別忘了帶上幾顆「轉移水晶」保命喔。'},
 {id:'NPC_EQUIP_MERCHANT',name:'武具商．巴爾特',role:'SHOP_EQUIP',kind:'shopEquip',gridPos:{x:8,y:4},indicatorColor:'#29B6F6',greeting:'第 2 層以上死亡可是會噴裝備的，多買幾件備用防具吧！有打到「雜燴兔肉」我出高價收！'},
 {id:'NPC_BLACKSMITH',name:'鍛造師．克勞德',role:'BLACKSMITH',kind:'forge',gridPos:{x:12,y:4},indicatorColor:'#FF9100',greeting:'只要有礦石跟 Col，我就能幫你把武器敲上 +10！超過 +4 記得帶保護石。'},
 {id:'NPC_SQUAD_OFFICER',name:'攻略組情報官',role:'SQUAD_MENU',kind:'squad',gridPos:{x:4,y:10},indicatorColor:'#E040FB',greeting:'單打獨鬥在艾恩葛朗特是活不下去的，在這裡編制你的雙人小隊與 Switch 搭檔吧！'},
 {id:'NPC_TELEPORT_GATE',name:'轉移門管理員',role:'FLOOR_TELEPORT',kind:'gate',gridPos:{x:11,y:11},indicatorColor:'#00E5FF',greeting:'請選擇要傳送的樓層。注意：第 3~6 層死亡掉裝、第 7 層起永久陣亡！'},
 {id:'NPC_ARGO',name:'情報販子．阿爾戈',role:'BOSS_INTEL',kind:'argo',gridPos:{x:16,y:10},indicatorColor:'#FFD76A',requiresBossClear:2,greeting:'喲，攻略者。300 Col，下一層領主的弱點與狂暴血量情報，童叟無欺。'}],
 EVENT_NPCS:{
  STORY_UNLOCK_RAPIER:{id:'STORY_UNLOCK_RAPIER',name:'受困的細劍使',floor:2,zone:'DUNGEON_MID_ROOM',triggerOnce:true,dialogue:['「呼……謝謝你幫忙引開那些蜥蜴人！前面的迷宮領主非常難纏。」','「如果不介意的話，接下來請讓我與你組隊一起攻略吧！」'],rewardAction:{type:'UNLOCK_CHARACTER',charId:'FLASH_RAPIER'}},
  STORY_UNLOCK_AXE:{id:'STORY_UNLOCK_AXE',name:'孤軍奮戰的巨斧戰士',floor:3,zone:'FIELD_DEEP',triggerOnce:true,dialogue:['「哈哈！好身手！這層的暗影刺客速度快得要命，差點就交代在這裡了。」','「前面交給我來扛怪，你儘管在背後輸出吧！」'],rewardAction:{type:'UNLOCK_CHARACTER',charId:'HEAVY_AXE'}},
  STORY_UNLOCK_ELF:{id:'STORY_UNLOCK_ELF',name:'黑精靈騎士',floor:4,zone:'TOWN',triggerOnce:true,dialogue:['「我是黑精靈騎士，奉命守護水都羅維亞的運河。」','「你的劍……值得信任。接下來的攻略，讓我以 Switch 搭檔的身分與你並肩作戰。」'],rewardAction:{type:'UNLOCK_CHARACTER',charId:'DARK_ELF_KNIGHT'}}}};
export const CHAR_STYLE={NOVICE:{cape:'#1d3f8e',body:'#3d7bd6',trim:'#cfe0ff',weapon:'#e8f2ff',kind:'SWORD'},BLACK_SWORDSMAN:{cape:'#0c0c12',body:'#1a1a22',trim:'#5a6a8a',weapon:'#2a2a3a',kind:'SWORD'},FLASH_RAPIER:{cape:'#c22e3a',body:'#f2f2f8',trim:'#c22e3a',weapon:'#f4f8ff',kind:'RAPIER'},HEAVY_AXE:{cape:'#6e4a22',body:'#a8763e',trim:'#e8c98a',weapon:'#d8b078',kind:'AXE'},DARK_ELF_KNIGHT:{cape:'#1a1a3a',body:'#3a3a6e',trim:'#b8a8ff',weapon:'#c8b8ff',kind:'SWORD'}};
