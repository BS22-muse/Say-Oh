// 10-5-4（承接 10-5-3R）
// main.js — 進入點：初始化狀態、串接模組、requestAnimationFrame 主迴圈（由 10-5-3 託管單檔 bundle main.js 區段拆出，數值不改）。
// 載入順序守衛：成就系統位於 data_core 段、與 engine/gameplay/ui 形成循環相依，
// 故 main 以 engine 優先 import，使求值順序為 story→gameplay→ui→data→engine→main
//（engine 頂層讀 CONFIG/ASSET_CONFIG 前 data_core 已求值）。勿任意調換 import 順序。

import { CULL_MARGIN_PX, DROP_PARTICLE_MAX, LandmarkAssets, NPC_TEMPLATE_1046, OCCLUSION_1041, S, SpriteAssets, TILE_DRAW, TileAssets, bossSpriteConfig, bossSpriteFloor, buildSaveData, canonicalSaveString, charSpriteConfig, charSpriteKey, crc32Hex, dist, downloadSaveBackup, draw, drawFloorTile, drawGroundDrop, drawHero, drawLandmark, drawMonsterArt, drawPillar, drawSpriteBaseline, drawTownRiver1041, dropStyleOf, exportSaveData, floorTheme, fogActive, importSaveData, inCullView, initEngine, isExploredTile, joyVec, labelBandAlpha1044, landmarkBehindAlpha, landmarkDrawSize, load, moveEntity, npcDrawRect, npcSpriteFor, occlusionAlpha1041, parseSaveBackup, peekSave, save, saveConflictCheck, saveCrc32, sceneZoneAt, screenToWorld, shouldDrawObject, snapshotKnownSaveAt, spriteDrawRect, spriteFlip, trapPhaseAt, updateWeatherParticles, walkable, weatherCap, weatherKind, worldToScreen } from './engine_core.js?v=10-5-4';
import { FIELD_OBSTACLE_104, FLOATER_1043, activeSignatures, addItem, alchemy, argoAcceptQuest, argoIntelText, argoPanelHeadHtml, argoStageProgress, argoStages, argoSync, argoUnlocked, bossDropText, buyArgoIntel, buyItem, cancelAutoPath, claimQuestReward, currentQuest, currentStep, damagePartner, damagePlayer, dummiesInArc, dungeonDecor, dungeonTraps, ensureArgoState, ensureQuestState, ensureSideState, ensureTutorialQ0, enterScene, equipOfChar, equipPower, fieldDecor, findPathAStar, floater, forgeUpgradeSlot, gainExp, genFieldLayout104, genMaze, getComputedStats, gmAdvanceQuestStep, gmCompleteQuest, gmFullClear, gmKillAll, healFloater1043, healFullParty, hitDummy, hitMonster, hurtFloater1043, interact, isQuestTargetMonster, isUpgradeEquip, itemDesc, killMonster, landmarkForFloor, makeMonster, maxHp, mazeConnected, newPlayer, onPlayerDeath, openArgoIntel, openFunctionalNpc, openSideQuest, outFloater1043, partnerMaxHp, pickPotionId, pickupNearestDrop, playerAtk, questGuideTarget, questInteract, questMonsterTargetIds, questOnKill, questStepText, questSteps, questTarget, respawnTown, revealFog, rollBossDrops, salvageEquip, sellItem, sideQuestAvailable, signatureActive, skipTutorialQ0, spawnFieldMonsters, spawnRabbit, startAutoPath, startTutorialQ0, syncQuestProgress, toggleGodMode, townDecor, tryAttack, tryDodge, trySkill2, trySonic, trySprint, trySwitch, tryUlt, tryUpgrade, tutorialInteract, tutorialOnBuy, tutorialOnEquip, tutorialOnUpgrade, tutorialQ0Step, tutorialQ0Text, unlockChar, updateMonster, updatePlayer, updateQuestMarkers, updateTraps, updateVfx, useCrystal, usePotion, usePowerPotion, weaponMaxUpgradeLv } from './gameplay_core.js?v=10-5-4';
import { activateGM, applyEquipChange, applyTouchUi1045, charAvatarHtml, chatDocked, chatFilter, chatRows, clearSaveToLinkStart, closeChatInput, closePanel, closeSaoMenu, closeShopWindow105, continueGame, createCharacter, dialoguePortraitHtml, dismissIntroWarning, drawMiniMap, ensureSprintButton, finishGuide, hudCollapsed, initUi, logMsg, nearInteractable, nextGuideStep, openBag, openChatInput, openEquip, openEquipShop, openForge, openGate, openItemShop, openNpcHub, openRename, openSquad, openStoryModal, openVersion, partnerPortrait105, questExpanded, questText, requestFloor, resolveDialoguePortrait, returnToLinkStart, revealHud1044, sendChatMessage, setChatDocked, setChatExpanded, setChatRows, setHudCollapsed, setQuestExpanded, shopWindowOpen105, showIntroWarning, showLinkStart, skipGuide, startKayabaGuide, sylviWink105, syncChatDock, syncDlgTouch1051, syncJoyKnob, syncSaoMenuLocks, toggleChatDock, toggleHudCollapsed, toggleQuestExpanded, toggleSaoMenu, toggleSaoMenuGroup, toggleTouchUi1045, touchVisible1045, updatePatch6UI, updateTouchCd, vnImgSweep1051, vnSpeaker105 } from './ui_core.js?v=10-5-4';
import { ACH_DEFS_103, ASSET_CONFIG, BALANCE_1026, BIOME_1045, BOSS_CONFIG, BOSS_DROPS, CAPE_COLORS, CHARACTER_ROSTER, CONFIG, DIALOGUE_PORTRAITS, FLOOR_CONFIG, FLOOR_THEMES, INITIAL_QUEST_GUIDE, ITEM_CONFIG, KAYABA_OPENING_LINES, LANDMARK_LAYOUT, MAIN_QUESTS, MONSTER_CONFIG, NPC_CONFIG, ONBOARDING_FLOW, POTION_TIERS_1023, RARITY_TIERS, SCENE_CONFIG, SHOP_CONFIG, SIDE_QUESTS, TOWN_RIVER_1041, TOWN_THEMES, TUTORIAL_Q0, VERSION_INFO, VFX_CONFIG, achCheck, achEvent, achNightClearAt, achRegistryCheck103, beginBattle, biomeForFloor1045, biomeGroup1045, bossExtraGuaranteeCount, bossGuaranteeDowngrades, bossLastAttackItemFor, capGuaranteedRarityItem, colMultiplierFor, downgradeGuaranteedItem, endBattle, equipmentDropChance, equipmentOwnedCount, forgeMatDropsForFloor, forgeTierFor, getUpgradeLv, grantQuestRewardItem, isDuplicateOrLowGold, miracleBattleState, openAchievements, questRewardCol, questSets1033, questStateOf, rarityOfItem, rarityWeightsFor, rollEquipmentDrop, rollRarity, salvageYieldFor, salvageYieldText, scaledCol, sellPriceFor, setUpgradeLv, townBridgeAt1041, townRiverAt1041, townRiverCenterY1041, townThemeForFloor, uniqueGuaranteedItem, upgradeKey } from './data/index.js?v=10-5-4';

function frame(now) {
  requestAnimationFrame(frame);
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
function initMain() {
  S.paused = true;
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
    setChatRows, setChatDocked, toggleChatDock, syncChatDock, setChatExpanded, setQuestExpanded, toggleQuestExpanded, setHudCollapsed, toggleHudCollapsed, drawMiniMap,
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
    TOWN_RIVER_1041,
    townRiverCenterY1041,
    townRiverAt1041,
    townBridgeAt1041,
    drawTownRiver1041,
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
(function(){
  var pending=null, timer=null;
  window.__saoConfirm=function(msg){
    if(window.__hostConfirmOnce){window.__hostConfirmOnce=false;hide();return true;}
    var now=Date.now();
    if(pending&&pending.msg===msg&&now-pending.t<8000){pending=null;hide();return true;}
    pending={msg:msg,t:now};show(msg);
    clearTimeout(timer);timer=setTimeout(function(){pending=null;hide();},8000);
    return false;
  };
  function show(msg){
    hide();
    var d=document.createElement('div');d.id='confirmToast102';d.setAttribute('role','alert');
    d.textContent=msg+'（再點一次同一按鈕確認）';
    document.body.appendChild(d);
  }
  function hide(){var d=document.getElementById('confirmToast102');if(d)d.remove();}
})();

/* hosting: keep button taps clickable (300ms touch guard must not eat button clicks) */
document.addEventListener('touchend',function(e){
  if(e.target&&e.target.closest&&e.target.closest('button,a,[role="button"],input,textarea,select,label'))e.stopPropagation();
},true);

/* hosting: in-page secondary confirmation for 其他 -> 返回 LINK (native confirm is blocked in the sandbox, and the menu closes on first tap) */
(function(){
  var btn=document.querySelector('[data-menu="logout"]');
  if(!btn)return;
  btn.addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var old=document.getElementById('logoutConfirm102');if(old)old.remove();
    var d=document.createElement('div');d.id='logoutConfirm102';d.setAttribute('role','alertdialog');
    d.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10001;width:min(92vw,420px);background:rgba(10,15,25,.96);color:#e8ecf8;border:1.5px solid #00E5FF;border-radius:14px;padding:20px 22px;font:600 15px/1.6 system-ui,sans-serif;text-align:center;box-shadow:0 8px 32px rgba(0,0,0,.6)';
    var t=document.createElement('div');t.textContent='確定要登出並返回 LINK START 畫面嗎？（未儲存的迷宮進度將會遺失）';d.appendChild(t);
    var row=document.createElement('div');row.style.cssText='display:flex;gap:10px;margin-top:16px';
    var ok=document.createElement('button');ok.textContent='確認返回 LINK';
    ok.style.cssText='flex:1;min-height:48px;border-radius:10px;border:1.5px solid #ffd76a;background:linear-gradient(180deg,#ffe9a8,#ffc93c);color:#3a2600;font:700 15px system-ui,sans-serif;cursor:pointer';
    var cancel=document.createElement('button');cancel.textContent='取消';
    cancel.style.cssText='flex:1;min-height:48px;border-radius:10px;border:1.5px solid #4a5f9e;background:#1c2a52;color:#e8ecf8;font:700 15px system-ui,sans-serif;cursor:pointer';
    ok.onclick=function(){d.remove();window.__hostConfirmOnce=true;if(window.__game&&window.__game.returnToLinkStart)window.__game.returnToLinkStart();};
    cancel.onclick=function(){d.remove();};
    row.appendChild(ok);row.appendChild(cancel);d.appendChild(row);
    document.body.appendChild(d);
  },true);
})();

(function(){var b=document.getElementById('r20btn'),p=document.getElementById('r20panel'),c=document.getElementById('r20close');
b.addEventListener('click',function(){p.classList.add('open');});
c.addEventListener('click',function(){p.classList.remove('open');});})();

export { frame, initMain };
