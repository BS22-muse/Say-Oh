// 10-5-8（承接 10-5-7）
// main.js — 進入點：初始化狀態、串接模組、requestAnimationFrame 主迴圈（由 10-5-3 託管單檔 bundle main.js 區段拆出，數值不改）。
// 載入順序守衛：成就系統位於 data_core 段、與 engine/gameplay/ui 形成循環相依，
// 故 main 以 engine 優先 import，使求值順序為 story→gameplay→ui→data→engine→main
//（engine 頂層讀 CONFIG/ASSET_CONFIG 前 data_core 已求值）。勿任意調換 import 順序。

import { PERF107, setPerfFlag107, HERO_ART_KEY_106, HERO_ART_106, heroArtEnabled106, isHeroArtId106, setHeroArt106, CULL_MARGIN_PX, DROP_PARTICLE_MAX, LandmarkAssets, NPC_TEMPLATE_1046, OCCLUSION_1041, S, SpriteAssets, TILE_DRAW, TileAssets, bossSpriteConfig, bossSpriteFloor, buildSaveData, canonicalSaveString, charSpriteConfig, charSpriteKey, crc32Hex, dist, downloadSaveBackup, draw, drawFloorTile, drawGroundDrop, drawHero, drawLabel, labelOnScreen1017, drawLandmark, drawMonsterArt, drawPillar, drawSpriteBaseline, drawTownRiver1041, drawRadialTown1065, drawFieldTerrain1065, dropStyleOf, exportSaveData, floorTheme, fogActive, importSaveData, inCullView, initEngine, isExploredTile, joyVec, labelBandAlpha1044, landmarkBehindAlpha, landmarkDrawSize, load, moveEntity, npcDrawRect, npcSpriteFor, occlusionAlpha1041, parseSaveBackup, peekSave, save, saveConflictCheck, saveCrc32, sceneZoneAt, screenToWorld, shouldDrawObject, snapshotKnownSaveAt, spriteDrawRect, spriteFlip, trapPhaseAt, updateWeatherParticles, walkable, weatherCap, weatherKind, worldToScreen } from './engine_core.js?v=10-6-7';
import { FIELD_OBSTACLE_104, FLOATER_1043, activeSignatures, addItem, alchemy, argoAcceptQuest, argoIntelText, argoPanelHeadHtml, argoStageProgress, argoStages, argoSync, argoUnlocked, bossDropText, buyArgoIntel, buyItem, cancelAutoPath, claimQuestReward, currentQuest, currentStep, damagePartner, damagePlayer, dummiesInArc, dungeonDecor, dungeonTraps, ensureArgoState, ensureQuestState, ensureSideState, ensureTutorialQ0, enterScene, equipOfChar, equipPower, fieldDecor, findPathAStar, floater, forgeUpgradeSlot, gainExp, genFieldLayout104, genMaze, getComputedStats, gmAdvanceQuestStep, gmCompleteQuest, gmFullClear, gmKillAll, healFloater1043, healFullParty, hitDummy, hitMonster, hurtFloater1043, interact, isQuestTargetMonster, isUpgradeEquip, itemDesc, killMonster, landmarkForFloor, makeMonster, maxHp, mazeConnected, newPlayer, onPlayerDeath, openArgoIntel, openFunctionalNpc, openSideQuest, outFloater1043, partnerMaxHp, pickPotionId, pickupNearestDrop, playerAtk, questGuideTarget, questInteract, questMonsterTargetIds, questOnKill, questStepText, questSteps, questTarget, respawnTown, revealFog, rollBossDrops, salvageEquip, sellItem, sideQuestAvailable, signatureActive, skipTutorialQ0, spawnFieldMonsters, spawnRabbit, startAutoPath, syncPartner, startTutorialQ0, syncQuestProgress, toggleGodMode, townDecor, tryAttack, tryDodge, trySkill2, trySonic, trySprint, trySwitch, tryUlt, tryUpgrade, tutorialInteract, tutorialOnBuy, tutorialOnEquip, tutorialOnUpgrade, tutorialQ0Step, tutorialQ0Text, unlockChar, updateMonster, updatePlayer, updateQuestMarkers, updateTraps, updateVfx, useCrystal, usePotion, usePowerPotion, weaponMaxUpgradeLv } from './gameplay_core.js?v=10-6-7';
import { bindInfo1067, activateGM, applyEquipChange, applyTouchUi1045, charAvatarHtml, heroProcHtml106, toggleHeroArt106, refreshHeroArtDom106, syncHeroArtMenu106, showBossClear1064, hasBetterEquip1064, anyBetterEquip1064, syncEquipUpgradeDots1064, setMiniMapMode1062, cycleMiniMap1062, getMiniMapMode1062, barName1062, ITEM_BAR_KEY_1063, getItemBarSlots1063, setItemBarSlot1063, resetItemBar1063, applyItemBar1063, openShortcut1063, chatDocked, chatFilter, chatRows, clearSaveToLinkStart, closeChatInput, closePanel, closeSaoMenu, closeShopWindow105, continueGame, createCharacter, dialoguePortraitHtml, dismissIntroWarning, drawMiniMap, ensureSprintButton, finishGuide, hudCollapsed, initUi, logMsg, nearInteractable, nextGuideStep, openBag, openChatInput, openEquip, openEquipShop, openForge, openGate, openItemShop, openNpcHub, openRename, openSquad, openStoryModal, openVersion, partnerPortrait105, questExpanded, questText, requestFloor, resolveDialoguePortrait, returnToLinkStart, revealHud1044, sendChatMessage, setChatDocked, setChatExpanded, setChatRows, setHudCollapsed, setQuestExpanded, shopWindowOpen105, showIntroWarning, showLinkStart, skipGuide, startKayabaGuide, sylviWink105, syncChatDock, syncDlgTouch1051, syncJoyKnob, syncSaoMenuLocks, toggleChatDock, toggleHudCollapsed, toggleQuestExpanded, toggleSaoMenu, toggleSaoMenuGroup, toggleTouchUi1045, touchVisible1045, updatePatch6UI, updateTouchCd, vnImgSweep1051, vnSpeaker105 } from './ui_core.js?v=10-6-7';
import { ACH_DEFS_103, ASSET_CONFIG, BALANCE_1026, BIOME_1045, BOSS_CONFIG, BOSS_DROPS, CAPE_COLORS, CHARACTER_ROSTER, PARTNER_REPLACEMENT_1055, migratePartnerIds1055, CONFIG, DIALOGUE_PORTRAITS, FLOOR_CONFIG, FLOOR_THEMES, INITIAL_QUEST_GUIDE, ITEM_CONFIG, KAYABA_OPENING_LINES, LANDMARK_LAYOUT, MAIN_QUESTS, MONSTER_CONFIG, NPC_CONFIG, ONBOARDING_FLOW, POTION_TIERS_1023, RARITY_TIERS, SCENE_CONFIG, SHOP_CONFIG, SIDE_QUESTS, TOWN_RIVER_1041, TOWN_SCALE_1066, townScale1066, townConfig1066, townRiverBridges1066, TOWN_THEMES, TUTORIAL_Q0, VERSION_INFO, VFX_CONFIG, achCheck, achEvent, achNightClearAt, achRegistryCheck103, beginBattle, biomeForFloor1045, biomeGroup1045, bossExtraGuaranteeCount, bossGuaranteeDowngrades, bossLastAttackItemFor, capGuaranteedRarityItem, colMultiplierFor, downgradeGuaranteedItem, endBattle, equipmentDropChance, equipmentOwnedCount, forgeMatDropsForFloor, forgeTierFor, getUpgradeLv, grantQuestRewardItem, isDuplicateOrLowGold, miracleBattleState, openAchievements, questRewardCol, questSets1033, questStateOf, rarityOfItem, rarityWeightsFor, rollEquipmentDrop, rollRarity, salvageYieldFor, salvageYieldText, scaledCol, sellPriceFor, setUpgradeLv, townBridgeAt1041, townRiverAt1041, townRiverCenterY1041, townThemeForFloor, RADIAL_TOWN_1065, townRingBridgeAt1065, townRingCanalAt1065, townRadialRoadAt1065, FIELD_SHAPE_1065, fieldRiverCenterX1065, fieldRiverBridgeAt1065, fieldRiverAt1065, fieldShapeBlocked1065, fieldPathAt1065, uniqueGuaranteedItem, upgradeKey } from './data/index.js?v=10-6-7';

/* ===== 10-5-8 效能與自動存檔偏好（獨立 key，不動存檔本體/CRC32） ===== */
var PERF_SETTINGS_KEY_108 = "sao_perf_settings_108";
var PERF_DEFAULTS_108 = { offscreenBgCache:true, disableSoftShadowInDraw:true, weatherParticles:"LOW", fpsCap:60, autoSaveSec:60 };
var perfSettings108 = { ...PERF_DEFAULTS_108 };
try { const _saved108 = JSON.parse(localStorage.getItem(PERF_SETTINGS_KEY_108) || "null");
  if (_saved108) { for (const k in PERF_DEFAULTS_108) if (k in _saved108) perfSettings108[k]=_saved108[k]; } } catch(e) {}
if (!["OFF","LOW","HIGH"].includes(perfSettings108.weatherParticles)) perfSettings108.weatherParticles="LOW";
if (![30,60].includes(+perfSettings108.fpsCap)) perfSettings108.fpsCap=60; else perfSettings108.fpsCap=+perfSettings108.fpsCap;
if (![0,30,60,120,180].includes(+perfSettings108.autoSaveSec)) perfSettings108.autoSaveSec=60; else perfSettings108.autoSaveSec=+perfSettings108.autoSaveSec;
perfSettings108.offscreenBgCache=!!perfSettings108.offscreenBgCache;
perfSettings108.disableSoftShadowInDraw=!!perfSettings108.disableSoftShadowInDraw;
var _lastFrame108 = 0;

function frame(now) {
  requestAnimationFrame(frame);
  if (perfSettings108.fpsCap === 30 && now - _lastFrame108 < 31) return; /* 10-5-8 fpsCap */
  _lastFrame108 = now;
  updateTouchCd();
  updatePatch6UI();
  syncJoyKnob();
  /* 10-4-4：背景分頁/失焦暫停模擬（怪物 AI 與傷害結算全停），切回前景重置 dt，
     不補算大 deltaTime、背景分頁不偷扣血（雙分頁共用存檔亦不受背景戰鬥污染）。 */
  const _bg1044 = document.hidden || S._bgPaused1044;
  let dt = _bg1044 ? 0 : Math.min(0.05, Math.max(0, (now - S.last) / 1000));
  S.last = now;
  if (S.sakuraRainT > 0)
    S.sakuraRainT = Math.max(0, S.sakuraRainT - dt);
  updateVfx(dt);
  S.fps = S.fps * 0.9 + 1 / Math.max(dt, 0.001) * 0.1;
  if (S.hitstopT > 0) {
    S.hitstopT = Math.max(0, S.hitstopT - dt);
    S.shake = Math.max(0, S.shake - dt);
  } else if (!S.paused && !_bg1044) {
    S.time += dt;
    if (S.player.scene === "LABYRINTH" && Math.floor(S.player.x) + "," + Math.floor(S.player.y) !== S.lastFogCell)
      revealFog();
    if (S.player.scene === "FIELD" && S.player.floor === 1 && !S.player.hasSeenFieldGuide) {
      S.fieldGuideT += dt;
      if (S.fieldGuideT > 25) {
        S.player.hasSeenFieldGuide = true;
        save(true);
      }
    }
    S.bannerT -= dt;
    if (S.bannerT <= 0)
      S.bannerColor = null;
    S.shake = Math.max(0, S.shake - dt);
    updatePlayer(dt);
    updateWeatherParticles(dt);
    for (const m of S.monsters)
      updateMonster(m, dt);
    S.monsters = S.monsters.filter((m) => m.hp > 0 || m.isBoss);
    if (S._battleActive && S.player.scene !== "BOSS" && !S.monsters.some((m) => m.hp > 0 && !m.isRabbit && dist(m, S.player) < (m.cfg.aiRanges ? m.cfg.aiRanges.aggroRadius : 6)) && (S.time || 0) - (S._battleLastAggroAt || 0) > 3)
      endBattle();
    for (const f of S.floaters)
      f.t += dt;
    S.floaters = S.floaters.filter((f) => f.t < (f.life || 1.2)); /* 10-4-3 */
  }
  draw();
}

/* ===== 10-5-7 自動存檔：每 60 秒（60000ms）一次＋防重入鎖＋右上角提示 =====
   不改 CRC32 與存檔格式（沿用 save(true) 同一信封）。提示 #autoSaveBadge107 為 fixed overlay、
   pointer-events:none、不擠壓 HUD；先顯示並等一幀繪製後才同步序列化，存檔中顯示、完成自動收合。
   onboarding/LINK 閘門/背景分頁時跳過該輪（不顯示提示）；鎖定中重入直接回 false。 */
var AUTOSAVE_INTERVAL_MS_107 = 60000;
var autoSave107State = { intervalMs: AUTOSAVE_INTERVAL_MS_107, running: false, count: 0, lastAt: 0, lastOk: null, timer: null };
function autoSave107() {
  if (autoSave107State.running) return false; /* 防重入鎖 */
  if (S.onboardingActive || document.hidden || document.body.classList.contains("linkGate1044")) return false;
  autoSave107State.running = true;
  const badge = document.getElementById("autoSaveBadge107");
  if (badge) badge.classList.add("show107");
  requestAnimationFrame(() => setTimeout(() => {
    let ok = false;
    try { ok = save(true); } catch (e) { ok = false; }
    autoSave107State.count++;
    autoSave107State.lastAt = Date.now();
    autoSave107State.lastOk = ok;
    setTimeout(() => {
      if (badge) badge.classList.remove("show107"); /* 完成自動收合 */
      autoSave107State.running = false;
    }, 600);
  }, 0));
  return true;
}
function initAutoSave107() { scheduleAutoSave108(); }
function scheduleAutoSave108() {
  if (autoSave107State.timer) { clearInterval(autoSave107State.timer); autoSave107State.timer = null; }
  autoSave107State.intervalMs = perfSettings108.autoSaveSec * 1000;
  if (perfSettings108.autoSaveSec > 0) autoSave107State.timer = setInterval(autoSave107, autoSave107State.intervalMs);
}
function applyPerfSettings108(savePref=true) {
  setPerfFlag107("offscreenBgCache", perfSettings108.offscreenBgCache);
  setPerfFlag107("disableSoftShadowInDraw", perfSettings108.disableSoftShadowInDraw);
  setPerfFlag107("weatherParticles", perfSettings108.weatherParticles);
  setPerfFlag107("fpsCap", perfSettings108.fpsCap);
  if (perfSettings108.weatherParticles === "OFF" && S.weatherParticles) S.weatherParticles.length = 0;
  scheduleAutoSave108();
  if (savePref) { try { localStorage.setItem(PERF_SETTINGS_KEY_108, JSON.stringify(perfSettings108)); } catch(e) {} }
  renderPerfPanel108();
  return { ...perfSettings108 };
}
function setPerfSetting108(key, val) {
  if (!(key in PERF_DEFAULTS_108)) return false;
  perfSettings108[key] = (key==="fpsCap"||key==="autoSaveSec") ? +val : (typeof PERF_DEFAULTS_108[key]==="boolean" ? !!val : val);
  applyPerfSettings108(true); return true;
}
function applyPerfPreset108(name) {
  const presets = {
    performance:{offscreenBgCache:true,disableSoftShadowInDraw:true,weatherParticles:"LOW",fpsCap:60},
    balanced:{offscreenBgCache:true,disableSoftShadowInDraw:false,weatherParticles:"LOW",fpsCap:60},
    quality:{offscreenBgCache:true,disableSoftShadowInDraw:false,weatherParticles:"HIGH",fpsCap:60}
  };
  if (!presets[name]) return false;
  Object.assign(perfSettings108, presets[name]); /* 預設不改自動存檔週期 */
  applyPerfSettings108(true); return true;
}
function renderPerfPanel108() {
  const el=document.getElementById("perfPanel108"); if(!el) return;
  if (typeof syncHeroArtMenu106 === "function") syncHeroArtMenu106(); /* 10-6-4 主角團圖鈕在此面板，兩態文案照舊 */
  el.querySelectorAll("[data-perf-key]").forEach(b=>{
    const k=b.dataset.perfKey, v=b.dataset.perfVal;
    const cur=String(perfSettings108[k]); const on=(v===cur)||(v==="ON"&&perfSettings108[k]===true)||(v==="OFF"&&perfSettings108[k]===false);
    b.classList.toggle("on108",on); b.setAttribute("aria-pressed",on?"true":"false");
  });
}
function openPerfPanel108(){ const el=document.getElementById("perfPanel108"); if(el){el.hidden=false;renderPerfPanel108();} }
function closePerfPanel108(){ const el=document.getElementById("perfPanel108"); if(el) el.hidden=true; }
function initPerfPanel108() {
  if (document.getElementById("perfPanel108")) return;
  const el=document.createElement("div"); el.id="perfPanel108"; el.hidden=true; el.setAttribute("role","dialog"); el.setAttribute("aria-label","效能與自動存檔設定");
  const row=(label,key,opts)=>`<div class="perfRow108"><span>${label}</span><div>${opts.map(o=>`<button data-perf-key="${key}" data-perf-val="${o[0]}">${o[1]}</button>`).join("")}</div></div>`;
  el.innerHTML=`<div class="perfCard108"><div class="perfHead108"><b>⚙️ 效能與自動存檔</b><button id="perfClose108" aria-label="關閉">✕</button></div>
  <div class="perfPresets108"><button data-perf-preset="performance">高效能（預設）</button><button data-perf-preset="balanced">平衡</button><button data-perf-preset="quality">高畫質</button></div>
  ${row("底圖／地標緩存","offscreenBgCache",[["ON","ON"],["OFF","OFF"]])}
  ${row("降陰影（停用 shadowBlur）","disableSoftShadowInDraw",[["ON","ON"],["OFF","OFF"]])}
  ${row("天氣與環境粒子","weatherParticles",[["OFF","OFF"],["LOW","LOW"],["HIGH","HIGH"]])}
  ${row("幀率上限","fpsCap",[["30","30"],["60","60"]])}
  ${row("自動存檔週期","autoSaveSec",[["30","30s"],["60","60s"],["120","120s"],["180","180s"],["0","OFF"]])}
  <div class="perfRow108"><span>主角團圖</span><div><button id="menuHeroArt106" aria-pressed="false" title="開啟：主角團半身圖與小圖；關閉：程式繪製（10-6-1預設）">🎨 主角團圖：關閉（程式繪製）</button></div></div>
  <p class="perfNote108">切換即時生效並保留於本機；不更動存檔本體與 CRC32。</p></div>`;
  document.body.appendChild(el);
  el.addEventListener("click",e=>{
    if(e.target.id==="perfClose108"||e.target===el){closePerfPanel108();return;}
    if(e.target.closest && e.target.closest("#menuHeroArt106")){toggleHeroArt106();renderPerfPanel108();return;} /* 10-6-4 即時生效、key sao_hero_art_1061 不變 */
    const preset=e.target.closest("[data-perf-preset]"); if(preset){applyPerfPreset108(preset.dataset.perfPreset);return;}
    const b=e.target.closest("[data-perf-key]"); if(!b)return;
    let v=b.dataset.perfVal; if(v==="ON")v=true; else if(v==="OFF"&&typeof PERF_DEFAULTS_108[b.dataset.perfKey]==="boolean")v=false;
    setPerfSetting108(b.dataset.perfKey,v);
  });
  const menuBtn=document.getElementById("menuPerf108");
  if(menuBtn) menuBtn.addEventListener("click",()=>setTimeout(openPerfPanel108,0));
  renderPerfPanel108();
}

function initMain() {
  S.paused = true;
  initPerfPanel108(); applyPerfSettings108(false); /* 10-5-8 偏好套用＋自動存檔排程 */
  showLinkStart();
  window.__game = {
    S,
    DIALOGUE_PORTRAITS,
    TUTORIAL_Q0,
    ensureTutorialQ0,
    tutorialQ0Step,
    tutorialQ0Text,
    startTutorialQ0,
    skipTutorialQ0,
    tutorialOnBuy,
    tutorialOnEquip,
    tutorialOnUpgrade,
    tutorialInteract,
    resolveDialoguePortrait,
    dialoguePortraitHtml,
    openStoryModal,
    openFunctionalNpc,
    vnSpeaker105,
    partnerPortrait105,
    shopWindowOpen105,
    closeShopWindow105,
    sylviWink105,
    vnImgSweep1051,
    syncDlgTouch1051,
    NPC_TEMPLATE_1046,
    draw,
    drawLabel,
    labelOnScreen1017,
    updatePatch6UI, bindInfo1067,
    syncPartner,
    perf107: PERF107,
    setPerfFlag107,
    autoSave107,
    autoSave107State,
    HERO_ART_KEY_106, HERO_ART_106, heroArtEnabled106, isHeroArtId106, setHeroArt106, toggleHeroArt106, heroProcHtml106, refreshHeroArtDom106, syncHeroArtMenu106, showBossClear1064, hasBetterEquip1064, anyBetterEquip1064, syncEquipUpgradeDots1064,
    perfSettings108, applyPerfPreset108, setPerfSetting108, openPerfPanel108, closePerfPanel108, PERF_SETTINGS_KEY_108,
    AUTOSAVE_INTERVAL_MS_107,
    CONFIG,
    ASSET_CONFIG,
    LANDMARK_LAYOUT,
    LandmarkAssets,
    drawLandmark,
    landmarkDrawSize,
    landmarkBehindAlpha,
    landmarkForFloor,
    SCENE_CONFIG,
    FLOOR_THEMES,
    CULL_MARGIN_PX,
    inCullView,
    isExploredTile,
    shouldDrawObject,
    floorTheme,
    weatherKind,
    weatherCap,
    updateWeatherParticles,
    get weatherParticles() {
      return S.weatherParticles;
    },
    get iceVel() {
      return S.iceVel;
    },
    fogActive,
    sceneZoneAt,
    trapPhaseAt,
    hitDummy,
    dummiesInArc,
    updateTraps,
    townDecor,
    fieldDecor,
    dungeonDecor,
    dungeonTraps,
    INITIAL_QUEST_GUIDE,
    KAYABA_OPENING_LINES,
    TileAssets,
    TILE_DRAW,
    drawFloorTile,
    drawPillar,
    questText,
    MAIN_QUESTS,
    SIDE_QUESTS,
    BOSS_DROPS,
    BALANCE_1026,
    ACH_DEFS_103,
    achCheck,
    achEvent,
    achRegistryCheck103,
    openAchievements,
    colMultiplierFor,
    scaledCol,
    questRewardCol,
    sellPriceFor,
    bossExtraGuaranteeCount,
    bossGuaranteeDowngrades,
    downgradeGuaranteedItem,
    capGuaranteedRarityItem,
    uniqueGuaranteedItem,
    bossLastAttackItemFor,
    equipmentOwnedCount,
    isDuplicateOrLowGold,
    salvageYieldFor,
    salvageYieldText,
    grantQuestRewardItem,
    beginBattle,
    endBattle,
    miracleBattleState,
    FLOOR_CONFIG,
    CHARACTER_ROSTER,
    PARTNER_REPLACEMENT_1055,
    migratePartnerIds1055,
    MONSTER_CONFIG,
    BOSS_CONFIG,
    ITEM_CONFIG,
    genMaze,
    mazeConnected,
    worldToScreen,
    screenToWorld,
    get player() {
      return S.player;
    },
    get monsters() {
      return S.monsters;
    },
    get map() {
      return S.map;
    },
    enterScene,
    floater,
    FLOATER_1043,
    outFloater1043,
    hurtFloater1043,
    healFloater1043,
    damagePartner,
    damagePlayer,
    onPlayerDeath,
    buyItem,
    useCrystal,
    usePotion,
    hitMonster,
    makeMonster,
    save,
    load,
    buildSaveData,
    exportSaveData,
    parseSaveBackup,
    saveCrc32,
    canonicalSaveString,
    crc32Hex,
    importSaveData,
    downloadSaveBackup,
    saveConflictCheck,
    snapshotKnownSaveAt,
    questSets1033,
    questStateOf,
    ensureSideState,
    openSideQuest,
    sideQuestAvailable,
    unlockChar,
    achNightClearAt,
    maxHp,
    playerAtk,
    VFX_CONFIG,
    tryAttack,
    tryDodge,
    trySonic,
    trySkill2,
    get vfxFx() {
      return S.vfxFx;
    },
    get joyVec() {
      return joyVec;
    },
    get isChatExpanded() {
      return S.isChatExpanded;
    },
    get chatFilter() {
      return chatFilter;
    },
    get chatRows() { return chatRows; },
    get chatDocked() { return chatDocked; },
    setChatRows, setChatDocked, toggleChatDock, syncChatDock, setChatExpanded, setQuestExpanded, toggleQuestExpanded, setHudCollapsed, toggleHudCollapsed, drawMiniMap, setMiniMapMode1062, cycleMiniMap1062, getMiniMapMode1062, barName1062, ITEM_BAR_KEY_1063, getItemBarSlots1063, setItemBarSlot1063, resetItemBar1063, applyItemBar1063, openShortcut1063,
    get questExpanded() { return questExpanded; },
    get hudCollapsed() { return hudCollapsed; },
    get sprintTrail() {
      return S.sprintTrail;
    },
    trySprint,
    logMsg,
    SHOP_CONFIG,
    NPC_CONFIG,
    updateMonster,
    moveEntity,
    trySwitch,
    spawnRabbit,
    genFieldLayout104,
    FIELD_OBSTACLE_104,
    occlusionAlpha1041,
    OCCLUSION_1041,
    TOWN_RIVER_1041, TOWN_SCALE_1066, townScale1066, townConfig1066, townRiverBridges1066,
    townRiverCenterY1041,
    townRiverAt1041,
    townBridgeAt1041,
    drawTownRiver1041, drawRadialTown1065, drawFieldTerrain1065, RADIAL_TOWN_1065, townRingBridgeAt1065, townRingCanalAt1065, townRadialRoadAt1065, FIELD_SHAPE_1065, fieldRiverCenterX1065, fieldRiverBridgeAt1065, fieldRiverAt1065, fieldShapeBlocked1065, fieldPathAt1065, findPathAStar,
    spawnFieldMonsters,
    updateTouchCd,
    tryUpgrade,
    ensureSprintButton,
    respawnTown,
    walkable,
    updatePlayer,
    get partner() {
      return S.partner;
    },
    setPartner(v) {
      S.partner = v;
    },
    openItemShop,
    openEquipShop,
    openForge,
    forgeUpgradeSlot,
    forgeTierFor,
    forgeMatDropsForFloor,
    getUpgradeLv,
    setUpgradeLv,
    upgradeKey,
    rarityOfItem,
    rarityWeightsFor,
    floorRarityWeights: rarityWeightsFor,
    rollRarity,
    rollEquipmentDrop,
    equipmentDropChance,
    RARITY_TIERS,
    POTION_TIERS_1023,
    pickPotionId,
    partnerMaxHp,
    alchemy,
    sellItem,
    salvageEquip,
    usePowerPotion,
    interact,
    getComputedStats,
    VERSION_INFO,
    toggleSaoMenu,
    closeSaoMenu,
    openVersion,
    openBag,
    openEquip,
    toggleSaoMenuGroup,
    get saoMenuOpen() {
      return S.saoMenuOpen;
    },
    setPlayer(p) {
      S.player = p;
    },
    ONBOARDING_FLOW,
    CAPE_COLORS,
    showLinkStart,
    peekSave,
    createCharacter,
    continueGame,
    clearSaveToLinkStart,
    closePanel,
    dismissIntroWarning,
    showIntroWarning,
    drawMiniMap,
    revealFog,
    syncSaoMenuLocks,
    labelBandAlpha1044, /* 10-4-4 */
    revealHud1044,
    nearInteractable,
    openSquad,
    get onboardingActive() {
      return S.onboardingActive;
    },
    get introWarnOpen() {
      return S.introWarnOpen;
    },
    get audioCtx() {
      return S.audioCtx;
    },
    get fogSeen() {
      return S.fogSeen;
    },
    get lastLabEntrance() {
      return S.lastLabEntrance;
    },
    openRename,
    returnToLinkStart,
    requestFloor,
    buyArgoIntel,
    openArgoIntel,
    argoIntelText,
    argoAcceptQuest,
    argoUnlocked,
    argoStages,
    argoStageProgress,
    argoSync,
    bossDropText,
    rollBossDrops,
    equipPower,
    applyEquipChange,
    equipOfChar,
    addItem,
    killMonster,
    isUpgradeEquip,
    itemDesc,
    activeSignatures,
    signatureActive,
    healFullParty,
    gainExp,
    ensureArgoState,
    tryUlt,
    gmFullClear,
    toggleGodMode,
    gmKillAll,
    weaponMaxUpgradeLv,
    openChatInput,
    closeChatInput,
    sendChatMessage,
    activateGM,
    startKayabaGuide,
    nextGuideStep,
    skipGuide,
    finishGuide,
    get gmUnlocked() {
      return S.gmUnlocked;
    },
    get godMode() {
      return S.godMode;
    },
    get showSpriteBaseline() {
      return S.showSpriteBaseline;
    },
    set showSpriteBaseline(v) {
      S.showSpriteBaseline = !!v;
    },
    SpriteAssets,
    drawGroundDrop,
    dropStyleOf,
    DROP_PARTICLE_MAX,
    pickupNearestDrop,
    argoPanelHeadHtml,
    openArgoIntel,
    charAvatarHtml,
    openNpcHub,
    npcDrawRect,
    npcSpriteFor,
    charSpriteKey,
    charSpriteConfig,
    bossSpriteFloor,
    bossSpriteConfig,
    spriteFlip,
    spriteDrawRect,
    drawSpriteBaseline,
    drawHero,
    drawMonsterArt,
    get chatInputOpen() {
      return S.chatInputOpen;
    },
    get guideActive() {
      return S.guideActive;
    },
    get guideStep() {
      return S.guideStep;
    },
    get guidePhase() {
      return S.guidePhase;
    },
    get guideTargetKind() {
      return S.guideTargetKind;
    },
    get camFocus() {
      return S.camFocus;
    },
    get sakuraRainT() {
      return S.sakuraRainT;
    },
    ensureQuestState,
    currentQuest,
    currentStep,
    questSteps,
    questStepText,
    questTarget,
    syncQuestProgress,
    questInteract,
    gmCompleteQuest,
    gmAdvanceQuestStep,
    claimQuestReward,
    updateQuestMarkers,
    questOnKill,
    startAutoPath,
    cancelAutoPath,
    findPathAStar,
    questGuideTarget,
    questMonsterTargetIds,
    isQuestTargetMonster,
    openGate,
    TOWN_THEMES,
    townThemeForFloor,
    BIOME_1045,
    biomeForFloor1045,
    biomeGroup1045,
    toggleTouchUi1045,
    touchVisible1045,
    syncDlgTouch1051,
    applyTouchUi1045
  };
  requestAnimationFrame(frame);
}
S.player = newPlayer();
initEngine();
initUi();
initMain();
(function touchGuards924() {
  const exempt = (t) => t && t.closest && t.closest("input,textarea,[contenteditable]");
  document.addEventListener("contextmenu", (e) => {
    if (!exempt(e.target))
      e.preventDefault();
  });
  document.addEventListener("dblclick", (e) => {
    if (!exempt(e.target))
      e.preventDefault();
  });
  let lastTouchEnd = 0;
  document.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastTouchEnd < 300 && !exempt(e.target) && !e.target.closest("#joy,#touch button"))
      e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });
  const fix = (root) => {
    root.querySelectorAll && root.querySelectorAll("img").forEach((i) => {
      i.draggable = false;
    });
  };
  fix(document);
  new MutationObserver(() => fix(document)).observe(document.documentElement, { childList: true, subtree: true });
  document.querySelectorAll("iframe").forEach((f) => {
    try {
      f.addEventListener("load", () => {
        const d = f.contentDocument;
        if (d) {
          fix(d);
          d.addEventListener("contextmenu", (e) => e.preventDefault());
        }
      });
    } catch (_) {}
  });
})();


// 10-5-3R：託管 shim 併入（__saoConfirm 雙擊確認／觸控守衛／返回 LINK 二次確認／統計面板切換），行為與託管單檔一致。
/* hosting: in-page confirmation (no native dialog in sandboxed iframe); second tap within 8s confirms */
/* 10-6-7 Information 模板：白標題條＋灰內容＋白按鈕列、藍膠囊左右跟跑、Enter 確認。
   雙擊安全語意保留：原按鈕第一擊只開模板（預設選取消），模板內按「確認」＝第二擊確認，
   以重觸發原按鈕（2 秒內點擊紀錄）或 __hostConfirmOnce 完成原流程；直接再點一次原按鈕亦可確認（舊行為）。 */
(function(){
  var pending=null, timer=null, lastBtn=null, lastBtnT=0;
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('button'):null;
    if(b&&!b.closest('#confirmToast102,#logoutConfirm102')){lastBtn=b;lastBtnT=Date.now();}
  },true);
  window.__saoConfirm=function(msg){
    if(window.__hostConfirmOnce){window.__hostConfirmOnce=false;hide();pending=null;return true;}
    var now=Date.now();
    if(pending&&pending.msg===msg&&now-pending.t<8000){pending=null;hide();return true;}
    pending={msg:msg,t:now};show(msg);
    clearTimeout(timer);timer=setTimeout(function(){pending=null;hide();},8000);
    return false;
  };
  function show(msg){
    hide();
    var d=document.createElement('div');d.id='confirmToast102';d.className='saoInfo1067 saoInfoDialog1067';
    d.setAttribute('role','alertdialog');d.setAttribute('aria-label','Information');
    var t=document.createElement('div');t.className='saoInfoTitle1067';t.textContent='Information';d.appendChild(t);
    var body=document.createElement('div');body.className='saoInfoBody1067';
    var p=document.createElement('p');p.textContent=msg;body.appendChild(p);
    var hint=document.createElement('p');hint.className='saoInfoHint1067';
    hint.textContent='左右方向鍵選擇選項，Enter 確認；或再點一次原按鈕確認。';body.appendChild(hint);
    d.appendChild(body);
    var row=document.createElement('div');row.className='saoInfoBtnRow1067';
    var cancel=document.createElement('button');cancel.id='saoConfirmCancel1067';cancel.textContent='取消';
    cancel.onclick=function(){pending=null;clearTimeout(timer);hide();};
    var ok=document.createElement('button');ok.id='saoConfirmOk1067';ok.textContent='確認';
    ok.onclick=function(){
      var replay=(lastBtn&&lastBtn.isConnected&&Date.now()-lastBtnT<8000)?lastBtn:null;
      hide();clearTimeout(timer);
      if(replay){window.__hostConfirmOnce=true;replay.click();}
      else{window.__hostConfirmOnce=true;pending=null;}
    };
    row.appendChild(cancel);row.appendChild(ok);d.appendChild(row);
    document.body.appendChild(d);
    if(window.__game&&window.__game.bindInfo1067)window.__game.bindInfo1067(d,[cancel,ok],0);
  }
  function hide(){var d=document.getElementById('confirmToast102');if(d)d.remove();}
})();

/* hosting: keep button taps clickable (300ms touch guard must not eat button clicks) */
document.addEventListener('touchend',function(e){
  if(e.target&&e.target.closest&&e.target.closest('button,a,[role="button"],input,textarea,select,label'))e.stopPropagation();
},true);

/* hosting: in-page secondary confirmation for 其他 -> 返回 LINK (native confirm is blocked in the sandbox, and the menu closes on first tap) */
/* 10-6-7 Information 模板：白標題條＋灰內容＋白按鈕列、藍膠囊左右跟跑、Enter 確認（預設選取消） */
(function(){
  var btn=document.querySelector('[data-menu="logout"]');
  if(!btn)return;
  btn.addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var old=document.getElementById('logoutConfirm102');if(old)old.remove();
    var d=document.createElement('div');d.id='logoutConfirm102';d.className='saoInfo1067 saoInfoDialog1067';
    d.setAttribute('role','alertdialog');d.setAttribute('aria-label','Information');
    var t=document.createElement('div');t.className='saoInfoTitle1067';t.textContent='Information';d.appendChild(t);
    var body=document.createElement('div');body.className='saoInfoBody1067';
    var p=document.createElement('p');p.textContent='確定要登出並返回 LINK START 畫面嗎？（未儲存的迷宮進度將會遺失）';body.appendChild(p);
    var hint=document.createElement('p');hint.className='saoInfoHint1067';
    hint.textContent='左右方向鍵選擇選項，藍色會跟著跑；Enter 確認。';body.appendChild(hint);
    d.appendChild(body);
    var row=document.createElement('div');row.className='saoInfoBtnRow1067';
    var cancel=document.createElement('button');cancel.id='logoutCancel1067';cancel.textContent='取消';
    cancel.onclick=function(){d.remove();};
    var ok=document.createElement('button');ok.id='logoutOk1067';ok.textContent='確認返回 LINK';
    ok.onclick=function(){d.remove();window.__hostConfirmOnce=true;if(window.__game&&window.__game.returnToLinkStart)window.__game.returnToLinkStart();};
    row.appendChild(cancel);row.appendChild(ok);d.appendChild(row);
    document.body.appendChild(d);
    if(window.__game&&window.__game.bindInfo1067)window.__game.bindInfo1067(d,[cancel,ok],0);
  },true);
})();

/* 10-6-7 選單圖示字形包內層（灰階去彩色只套字形，黃/白底保留） */
document.querySelectorAll('.menuIco1065').forEach(function(el){if(!el.querySelector('.menuIcoGlyph1067'))el.innerHTML='<span class="menuIcoGlyph1067">'+el.innerHTML+'</span>';});

(function(){var b=document.getElementById('r20btn'),p=document.getElementById('r20panel'),c=document.getElementById('r20close');
b.addEventListener('click',function(){p.classList.add('open');});
c.addEventListener('click',function(){p.classList.remove('open');});})();

export { frame, initMain };
