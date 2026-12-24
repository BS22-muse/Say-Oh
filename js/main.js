// === SAO-RPG | Version: Build 3-4 | File: main.js ===
// js/main.js — 進入點：初始化狀態、串接模組、requestAnimationFrame 主迴圈。
import { ASSET_CONFIG, SCENE_CONFIG, BOSS_CONFIG, INITIAL_QUEST_GUIDE, KAYABA_OPENING_LINES, MAIN_QUESTS, CAPE_COLORS, CHARACTER_ROSTER, CONFIG, FLOOR_CONFIG, ITEM_CONFIG, MONSTER_CONFIG, NPC_CONFIG, ONBOARDING_FLOW, SHOP_CONFIG, VERSION_INFO, VFX_CONFIG } from './config/data.js';
import { S, TILE_DRAW, TileAssets, draw, drawFloorTile, drawPillar, fogActive, sceneZoneAt, trapPhaseAt, initEngine, joyVec, load, moveEntity, peekSave, save, screenToWorld, walkable, worldToScreen } from './core/engine.js';
import { alchemy, newPlayer, buyItem, damagePlayer, enterScene, genMaze, getComputedStats, hitMonster, interact, makeMonster, maxHp, mazeConnected, onPlayerDeath, playerAtk, respawnTown, revealFog, salvageEquip, sellItem, spawnRabbit, tryAttack, tryDodge, trySkill2, trySonic, trySprint, trySwitch, tryUlt, tryUpgrade, updateMonster, updatePlayer, updateVfx, useCrystal, usePotion, usePowerPotion, buyArgoIntel, openArgoIntel, argoIntelText, gmFullClear, toggleGodMode, gmKillAll, weaponMaxUpgradeLv, ensureQuestState, currentQuest, questInteract, gmCompleteQuest, claimQuestReward, updateQuestMarkers, questOnKill, hitDummy, dummiesInArc, updateTraps, townDecor, fieldDecor, dungeonDecor, dungeonTraps } from './systems/gameplay.js';
import { chatFilter, closePanel, initUi, clearSaveToLinkStart, closeSaoMenu, continueGame, createCharacter, dismissIntroWarning, drawMiniMap, ensureSprintButton, logMsg, openEquipShop, openForge, openItemShop, openRename, openSquad, openVersion, requestFloor, returnToLinkStart, showIntroWarning, showLinkStart, syncJoyKnob, syncSaoMenuLocks, toggleSaoMenu, updatePatch6UI, updateTouchCd, openChatInput, closeChatInput, sendChatMessage, activateGM, questText, startKayabaGuide, nextGuideStep, skipGuide, finishGuide } from './systems/ui.js';
export function frame(now){requestAnimationFrame(frame);updateTouchCd();updatePatch6UI();syncJoyKnob();let dt=Math.min(0.05,(now-S.last)/1000);S.last=now;if(S.sakuraRainT>0)S.sakuraRainT=Math.max(0,S.sakuraRainT-dt);updateVfx(dt);S.fps=S.fps*0.9+(1/Math.max(dt,0.001))*0.1;
 if(S.hitstopT>0){S.hitstopT=Math.max(0,S.hitstopT-dt);S.shake=Math.max(0,S.shake-dt);}
 else if(!S.paused){S.time+=dt;if(S.player.scene==='LABYRINTH'&&Math.floor(S.player.x)+','+Math.floor(S.player.y)!==S.lastFogCell)revealFog();if(S.player.scene==='FIELD'&&S.player.floor===1&&!S.player.hasSeenFieldGuide){S.fieldGuideT+=dt;if(S.fieldGuideT>25){S.player.hasSeenFieldGuide=true;save(true);}}S.bannerT-=dt;if(S.bannerT<=0)S.bannerColor=null;S.shake=Math.max(0,S.shake-dt);updatePlayer(dt);
  for(const m of S.monsters)updateMonster(m,dt);
  S.monsters=S.monsters.filter(m=>m.hp>0||m.isBoss);
  for(const f of S.floaters)f.t+=dt;S.floaters=S.floaters.filter(f=>f.t<1.2);}
 draw();}
export function initMain(){
S.paused=true;
showLinkStart();
window.__game={draw,CONFIG,ASSET_CONFIG,SCENE_CONFIG,fogActive,sceneZoneAt,trapPhaseAt,hitDummy,dummiesInArc,updateTraps,townDecor,fieldDecor,dungeonDecor,dungeonTraps,INITIAL_QUEST_GUIDE,KAYABA_OPENING_LINES,TileAssets,TILE_DRAW,drawFloorTile,drawPillar,questText,MAIN_QUESTS,FLOOR_CONFIG,CHARACTER_ROSTER,MONSTER_CONFIG,BOSS_CONFIG,ITEM_CONFIG,genMaze,mazeConnected,worldToScreen,screenToWorld,
 get player(){return S.player;},get monsters(){return S.monsters;},get map(){return S.map;},
 enterScene,damagePlayer,onPlayerDeath,buyItem,useCrystal,usePotion,hitMonster,makeMonster,save,load,maxHp,playerAtk,VFX_CONFIG,tryAttack,tryDodge,trySonic,trySkill2,get vfxFx(){return S.vfxFx;},get joyVec(){return joyVec;},get isChatExpanded(){return S.isChatExpanded;},get chatFilter(){return chatFilter;},get sprintTrail(){return S.sprintTrail;},trySprint,logMsg,SHOP_CONFIG,NPC_CONFIG,updateMonster,moveEntity,trySwitch,spawnRabbit,tryUpgrade,ensureSprintButton,respawnTown,walkable,updatePlayer,get partner(){return S.partner;},setPartner(v){S.partner=v;},openItemShop,openEquipShop,openForge,alchemy,sellItem,salvageEquip,usePowerPotion,interact,getComputedStats,VERSION_INFO,toggleSaoMenu,closeSaoMenu,openVersion,get saoMenuOpen(){return S.saoMenuOpen;},
 setPlayer(p){S.player=p;},ONBOARDING_FLOW,CAPE_COLORS,showLinkStart,peekSave,createCharacter,continueGame,clearSaveToLinkStart,closePanel,dismissIntroWarning,showIntroWarning,drawMiniMap,revealFog,syncSaoMenuLocks,openSquad,get onboardingActive(){return S.onboardingActive;},get introWarnOpen(){return S.introWarnOpen;},get audioCtx(){return S.audioCtx;},get fogSeen(){return S.fogSeen;},get lastLabEntrance(){return S.lastLabEntrance;},openRename,returnToLinkStart,requestFloor,buyArgoIntel,openArgoIntel,argoIntelText,tryUlt,gmFullClear,toggleGodMode,gmKillAll,weaponMaxUpgradeLv,openChatInput,closeChatInput,sendChatMessage,activateGM,startKayabaGuide,nextGuideStep,skipGuide,finishGuide,
 get gmUnlocked(){return S.gmUnlocked;},get godMode(){return S.godMode;},get chatInputOpen(){return S.chatInputOpen;},get guideActive(){return S.guideActive;},get guideStep(){return S.guideStep;},get guidePhase(){return S.guidePhase;},get guideTargetKind(){return S.guideTargetKind;},get camFocus(){return S.camFocus;},get sakuraRainT(){return S.sakuraRainT;},ensureQuestState,currentQuest,questInteract,gmCompleteQuest,claimQuestReward,updateQuestMarkers,questOnKill};
requestAnimationFrame(frame);
}


// 初始化順序：建立初始玩家狀態 → 引擎（resize/音效/存檔監聽）→ UI 綁定 → LINK START → 主迴圈。
S.player=newPlayer();
initEngine();
initUi();
initMain();
