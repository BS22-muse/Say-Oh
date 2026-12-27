// 10-3
// gameplay.js — 玩法系統（Build 3-8）：移動/劍技/怪物領主 AI（含 6~10 層冰火交替、雙子互復活）/Switch 連攜/GM 功能/迷宮與迷霧/商店交易；6-7 城鎮 16x16 座標重排、故事型多步驟主線（TALK_TO_NPC 狀態機＋舊存檔遷移）、第 4~10 層主題地標佈局、冰面滑行慣性。
import { BOSS_CONFIG, CHARACTER_ROSTER, CONFIG, FLOOR_CONFIG, FLOOR_THEMES, LANDMARK_LAYOUT, townThemeForFloor, EQUIP_FLOOR, ITEM_CONFIG, LOOT_TABLES, MAIN_QUESTS, MAX_MOVE_SPEED, MIN_RECOVERY_TIME, MONSTER_CONFIG, NPC_CONFIG, RABBIT_CFG, SCENE_CONFIG, SHOP_CONFIG, SIGNATURE_GEAR, BOSS_DROPS, ARGO_QUEST_CONFIG, CHARACTER_STORIES, SIDE_QUESTS, SPEED_MULT, TUTORIAL_Q0, STORY_SCRIPTS, MEDAL_CONFIG, CHARACTER_STORY_LINES, UPGRADE_CONFIG, RARITY_TIERS, rarityOfItem, VFX_CONFIG, VFX_SKILL_OF, VFX_ULT_OF, WEAPON_TYPES, WEAPON_TYPE_OF, ACHIEVEMENTS, MIRACLE_REVIVE } from './data/index.js';
import { S, SoundSynth, TileAssets, angDiff, fogActive, hash2, trapPhaseAt, clamp, dist, hasLOS, joyVec, keys, line, mouseWorld, moveEntity, mulberry, save, screenToWorld, walkable } from './engine_core.js';
import { closePanel, ensureSprintButton, showLocationWatermark, logMsg, npcLines, openEquipShop, openForge, openGate, openItemShop, openShop, openSquad, rarityOf, requestFloor, showIntroWarning, startKayabaGuide, showPanel, syncSaoMenuLocks, upgradeTier, openStoryModal, openNpcHub, updatePatch6UI } from './ui_core.js';
export function vfxForSkill(slot){const wt=WEAPON_TYPE_OF[S.player.equip.WEAPON]||'SWORD';return VFX_CONFIG.SKILL_VFX[VFX_SKILL_OF[wt][slot-1]];}
export function spawnSkillVfx(cfg){if(!cfg)return;S.player._vfxCfg=cfg;S.vfxFx.push({x:S.player.x,y:S.player.y,face:S.player.face,cfg,t:0,dur:0.38});if(S.vfxFx.length>24)S.vfxFx.shift();}
export function weaponGlowColor(){const lv=weaponUpgradeLv(),g=VFX_CONFIG.SYSTEM_VFX.WEAPON_GLOW_TIERS;return lv>=13?'#ffd76a':lv>=10?g.TIER_10:lv>=7?g.TIER_7:lv>=4?g.TIER_4:null;}
export function weaponMaxUpgradeLv(wid){if(wid==='WPN_ELUCIDATOR'&&S.player&&S.player.elucidatorPlus20)return 20;return wid===UPGRADE_CONFIG.holyWeaponId?UPGRADE_CONFIG.holyMaxLevel:UPGRADE_CONFIG.maxLevel;}
export function updateVfx(dt){for(const f of S.vfxFx)f.t+=dt;S.vfxFx=S.vfxFx.filter(f=>f.t<f.dur);S.switchFlashT=Math.max(0,S.switchFlashT-dt);}
export function weaponType(){return WEAPON_TYPES[WEAPON_TYPE_OF[S.player.equip.WEAPON]||'SWORD'];}
export function leader(){return CHARACTER_ROSTER[S.player.leaderId]||CHARACTER_ROSTER.NOVICE;}
// 7-10 專屬共鳴判定：裝備欄每角色一套（charStates）；主控看 S.player.equip，搭檔看 charStates[partnerId].equip（無紀錄時退回主控欄）。
export function signatureFor(charId){return SIGNATURE_GEAR[charId]||null;}
export function equipOfChar(charId){if(!charId||!S.player)return{WEAPON:null,ARMOR:null,ACCESSORY:null};
 if(charId===S.player.leaderId)return S.player.equip;
 const cs=S.player.charStates&&S.player.charStates[charId];
 return (cs&&cs.equip)||{WEAPON:null,ARMOR:null,ACCESSORY:null};}
export function signatureActive(charId){const sig=SIGNATURE_GEAR[charId];if(!sig||!S.player)return false;
 if(charId!==S.player.leaderId&&charId!==S.player.partnerId)return false;
 return equipOfChar(charId)[sig.slot]===sig.itemId;}
export function activeSignatures(){return [S.player.leaderId,S.player.partnerId].filter(id=>id&&signatureActive(id)).map(id=>({charId:id,charName:CHARACTER_ROSTER[id].name,...SIGNATURE_GEAR[id]}));}
export function skillDamageMult(){return signatureActive('BLACK_SWORDSMAN')?1.25:1;}
// 7-10 綜合戰力：武器=atk×(1+8%×該武器強化級)；防具=def×8+hpBonus/10；飾品=str×6+特殊效果加權（疾風靴30/暗影徽章40/守護護符50）。
export function equipPower(id){const it=ITEM_CONFIG[id];if(!it||!it.slot)return 0;
 if(it.slot==='WEAPON')return Math.round((it.atk||0)*(1+UPGRADE_CONFIG.atkPerLevelPct*((S.player.upgrades&&S.player.upgrades[id])||0)));
 if(it.slot!=='ACCESSORY')return Math.round((it.def||0)*8+(it.hpBonus||0)/10+(it.str||0)*6);
 return Math.round((it.str||0)*6+({ACC_WIND_BOOTS:30,ACC_SHADOW_EMBLEM:40,ACC_PINA_AMULET:50}[id]||0));}
export function isUpgradeEquip(id,charId){const it=ITEM_CONFIG[id];if(!it||!it.slot)return false;const cur=equipOfChar(charId||S.player.leaderId)[it.slot];if(cur===id)return false;return equipPower(id)>(cur?equipPower(cur):0);}
export function itemDesc(id){const it=ITEM_CONFIG[id];if(!it)return '';
 const special={ACC_WIND_BOOTS:'移動速度+10%',ACC_SHADOW_EMBLEM:'暴擊率+20%',ACC_BERSERKER_CHARM:'攻擊+10%',ARMOR_COAT_OF_MIDNIGHT:'暴擊率+8%',POTION_HP_SMALL:'3秒內回復50% HP（搭檔力竭時改為復活搭檔50% HP）',CRYSTAL_TELEPORT:'傳送回城鎮（領主房禁用）',CRYSTAL_ANTIDOTE:'解除中毒',POTION_ATK_BUFF:'攻擊+25%，持續30秒',REVIVE_CRYSTAL:'死亡時自動消耗，以20% HP復活（單場戰鬥上限 1 次）',REVIVE_CRYSTAL_NORMAL:'7層以上死亡當下彈窗使用，滿血復活',REVIVE_CRYSTAL_ADVANCED:'城鎮編隊所事後復活已陣亡夥伴',RAGOUT_RABBIT_MEAT:'食用永久HP+50，或商店出售2000 Col',PROTECT_STONE:'武器強化失敗時抵銷降級'};
 let d=[];if(it.atk)d.push('ATK '+it.atk);if(it.def)d.push('DEF '+it.def);if(it.hpBonus)d.push('HP上限+'+it.hpBonus);if(it.str)d.push('STR+'+it.str);
 if(special[id])d.push(special[id]);
 for(const cid in SIGNATURE_GEAR)if(SIGNATURE_GEAR[cid].itemId===id)d.push('【'+CHARACTER_ROSTER[cid].name+'專屬・'+SIGNATURE_GEAR[cid].name+'】'+SIGNATURE_GEAR[cid].desc);
 if(it.slot)d.push('綜合戰力 '+equipPower(id));
 return d.join('／')||'素材／消耗品';}
// 7-10 雙人全回復：隊長+AI搭檔100%回滿、解力竭、解異常（毒/暈眩/減速），綠色治療光效+治療音。
export function healFullParty(reason){if(!S.player)return false;syncPartner();
 S.player.hp=maxHp();S.player.poison=0;S.player.stun=0;S.player.slowT=0;
 if(S.partner){S.partner.hp=partnerMaxHp();S.partner.down=false;S.player._partnerHp=S.partner.hp;S.player._partnerDown=false;}
 if(S.player.charStates){for(const id in S.player.charStates)S.player.charStates[id].hpRatio=1;}
 floater(S.player,'✚ FULL HEAL','#3ddc5a');if(S.partner)floater(S.partner,'✚ FULL HEAL','#3ddc5a');
 spawnSkillVfx({trailColor:'#3ddc5a',coreColor:'#bfffc9',hitstopSec:0,shakeIntensity:0});
 if(SoundSynth.playHeal)SoundSynth.playHeal();
 return true;}
export function bossReqLevel(floor){return floor*4-2;} // 7-7 領主等級門檻 F1 Lv2…F8 Lv30…F10 Lv38
export function partnerMaxHp(){const c=CHARACTER_ROSTER[S.player.partnerId];return c?Math.round((c.baseHp+(S.player.level-1)*30)*2.5):0;}
// ===== 9-2（10-3）F3 黑貓團後開放組隊/Switch =====
// 新存檔 F1-F2 單人：搭檔鎖定至 F3 黑貓團事件完成（通關 F3 領主或 F3 主線結算）。
// 舊存檔判讀：teamUnlocked 未定義時，已組隊（partnerId）/已過 F3（bossCleared[3] 或 unlocked>3）
// 視為已開放不回收；其餘舊存檔與新存檔同受鎖定，F3 事件完成後開放。
export function ensureTeamState(){const p=S.player;if(!p)return false;
 if(p.teamUnlocked==null)p.teamUnlocked=!!(p.partnerId||(p.bossCleared&&p.bossCleared[3])||(p.unlocked||1)>3||(p.mainQuests&&p.mainQuests[3]&&p.mainQuests[3].state==='done'));
 if(!p.teamUnlocked&&((p.bossCleared&&p.bossCleared[3])||(p.mainQuests&&p.mainQuests[3]&&p.mainQuests[3].state==='done')))p.teamUnlocked=true;
 return !!p.teamUnlocked;}
export function teamUnlocked(){return ensureTeamState();}
export const TEAM_LOCK_TEXT='組隊/Switch 將於第 3 層黑貓團事件後開放（F1-F2 單人攻略；閃光細劍使 FLASH_RAPIER 於 F2 迷宮相遇、重裝巨斧使 HEAVY_AXE 於 F3 野外相遇，F3 後正式編隊）';
export function unlockChar(id,msg){S.player.unlockedChars=S.player.unlockedChars||['NOVICE'];if(S.player.unlockedChars.includes(id))return false;S.player.unlockedChars.push(id);S.bannerColor=null;S.banner='【劇情】'+msg+' 解鎖角色：'+CHARACTER_ROSTER[id].name+'！'+(ensureTeamState()?'回城按P或編隊鈕編隊':'（'+TEAM_LOCK_TEXT+'）');S.bannerT=6;save(true);return true;}
export function syncPartner(){if(!ensureTeamState()){S.partner=null;return;}if(!S.player.partnerId||S.player.partnerId===S.player.leaderId||(S.player.deadChars||[]).includes(S.player.partnerId)){if(S.player.partnerId===S.player.leaderId)S.player.partnerId=null;S.partner=null;return;}
 if(!S.partner||S.partner.id!==S.player.partnerId)S.partner={id:S.player.partnerId,x:S.player.x+1,y:S.player.y,hp:(S.player._partnerHp!=null?clamp(S.player._partnerHp,0,partnerMaxHp()):partnerMaxHp()),face:0,atkCd:0,flash:0,down:!!S.player._partnerDown,z:0,stuckT:0};
 if(S.player.scene==='TOWN'){S.partner.hp=partnerMaxHp();S.partner.down=false;S.player._partnerHp=S.partner.hp;S.player._partnerDown=false;}}

// ===== 7-4（Build 4-8）真雙人控制權互換：每角色獨立 HP 比例與裝備欄 =====
export function ensureCharStates(){const p=S.player;p.charStates=p.charStates||{};
 for(const id of[p.leaderId,p.partnerId]){if(!id)continue;
  if(!p.charStates[id])p.charStates[id]={hpRatio:1,equip:id===p.leaderId?Object.assign({},p.equip):{WEAPON:null,ARMOR:null,ACCESSORY:null}};
  if(!p.charStates[id].equip)p.charStates[id].equip=id===p.leaderId?Object.assign({},p.equip):{WEAPON:null,ARMOR:null,ACCESSORY:null};}
 return p.charStates;}
export function syncCharState(){const p=S.player;ensureCharStates();
 p.charStates[p.leaderId]={hpRatio:clamp(p.hp/maxHp(),0,1),equip:Object.assign({},p.equip)};
 if(p.partnerId)p.charStates[p.partnerId]={hpRatio:S.partner?clamp(S.partner.hp/Math.max(1,partnerMaxHp()),0,1):((p.charStates[p.partnerId]&&p.charStates[p.partnerId].hpRatio)!=null?p.charStates[p.partnerId].hpRatio:1),equip:(p.charStates[p.partnerId]&&p.charStates[p.partnerId].equip)||{WEAPON:null,ARMOR:null,ACCESSORY:null}};
 return p.charStates;}
function _preferredWeaponId(charId){const wt=CHARACTER_ROSTER[charId].preferredWeapon;
 const owned=Object.keys(WEAPON_TYPE_OF).filter(id=>WEAPON_TYPE_OF[id]===wt&&(S.player.bag[id]>0));
 if(owned.length)return owned.sort((a,b)=>(ITEM_CONFIG[b].atk||0)-(ITEM_CONFIG[a].atk||0))[0];
 return {SWORD:'WPN_TRAINING_SWORD',RAPIER:'WPN_KNIGHT_RAPIER',AXE:'WPN_HEAVY_BATTLEAXE',KATANA:'WPN_YOKAI_KATANA'}[wt]||'WPN_TRAINING_SWORD';}
export function trySwitch(){const rej=m=>{S.bannerColor=null;S.banner=m;S.bannerT=2;return false;};
 if(S.player.dead||S.paused)return false;
 if(S.player.scene==='TOWN')return rej('Switch只能在野外/迷宮/領主房使用');
 if(!ensureTeamState())return rej('🔒 '+TEAM_LOCK_TEXT);
 if(!S.player.partnerId)return rej('尚無搭檔：解鎖角色後回城按P或編隊鈕編隊');
 if(!S.partner||S.partner.down||S.partner.hp<=0)return rej('搭檔力竭中，回城或使用回復藥水可復活（Q 已鎖定）');
 if((S.player.switchCd||0)>0)return rej('Switch冷卻中 '+S.player.switchCd.toFixed(1)+'秒');
 if(S.player.stun>0||S.player.state!=='idle')return rej('劍技硬直中無法 Switch（防取消硬直）');
 if(!walkable(S.partner.x,S.partner.y)||!walkable(S.player.x,S.player.y)||!hasLOS(S.player,S.partner))return rej('Switch失敗：目標位置不可站立或隔牆');
 syncCharState();
 const oldLeader=S.player.leaderId,newLeader=S.player.partnerId;
 const oldHpRatio=clamp(S.player.hp/maxHp(),0,1),newHpRatio=clamp(S.partner.hp/Math.max(1,partnerMaxHp()),0,1);
 const px=S.player.x,py=S.player.y,pf=S.player.face;
 S.player.x=S.partner.x;S.player.y=S.partner.y;S.player.face=S.partner.face;
 S.partner.x=px;S.partner.y=py;S.partner.face=pf;
 S.player.leaderId=newLeader;S.player.partnerId=oldLeader;S.partner.id=oldLeader;
 const cs=ensureCharStates();
 S.player.equip=Object.assign({WEAPON:null,ARMOR:null,ACCESSORY:null},(cs[newLeader]&&cs[newLeader].equip)||{});
 if(WEAPON_TYPE_OF[S.player.equip.WEAPON]!==CHARACTER_ROSTER[newLeader].preferredWeapon){
  const wid=_preferredWeaponId(newLeader);
  if(S.player.bag[wid]>0){addItem(wid,-1);if(S.player.equip.WEAPON)addItem(S.player.equip.WEAPON,1);S.player.equip.WEAPON=wid;}}
 S.player.hp=Math.max(1,Math.round(maxHp()*newHpRatio));
 S.partner.hp=Math.max(1,Math.round(partnerMaxHp()*oldHpRatio));S.partner.down=false;
 S.player._partnerHp=S.partner.hp;S.player._partnerDown=false;
 S.player.switchCd=10;SoundSynth.playSwitch();
 S.player.iframes=Math.max(S.player.iframes,1.2);S.partner.iframes=1.2;S.player.swing=0.4;S.player.swingKind='skill2';
 const c=CHARACTER_ROSTER[newLeader],sk=c.switchSkill;S.switchFlashT=VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.duration;
 floater(S.player,'SWITCH!! '+sk.name,VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.color);floater(S.partner,'✦','#ffd76a');
 S.bannerColor=null;S.banner='SWITCH! 控制權互換 → '+c.name+' '+sk.name;S.bannerT=2.5;achBump('switches',1);if(S.player.scene==='BOSS'){S._bossSwitchCount=(S._bossSwitchCount||0)+1;if(S._bossSwitchCount>=10)achFlag('bossSwitch10');}
 for(const m of[...S.monsters])if(m.hp>0&&dist(S.player,m)<=2.6&&hasLOS(S.player,m))hitMonster(m,Math.round(playerAtk()*sk.mult*0.40),true,0.3);
 if(sk.buff==='atk')S.player.buffAtkT=5;if(sk.buff==='crit')S.player.buffCritT=5;
 if(sk.buff==='shield'){S.player.buffShieldT=4;S.player.tauntT=4;}if(sk.buff==='allStats'){S.player.buffAllT=8;floater(S.player,'全屬性 +15%（8秒）','#b8a8ff');}
 if(sk.buff==='heal')S.player.hp=Math.min(maxHp(),S.player.hp+maxHp()*(signatureActive('SILICA_TAMER')?0.30:0.15));
 if(sk.buff==='flame'){S.player.buffAtkT=6;for(const m of[...S.monsters])if(m.hp>0&&dist(S.player,m)<=3.2)m.burnT=3;floater(S.player,'火炎太刀斬！灼燒周圍敵人','#ff9a3d');}
 if(sk.buff==='dragonHeal'){const _dbl=signatureActive('SILICA_TAMER');S.player.hot=Math.max(S.player.hot||0,(_dbl?4:2)*(bondDone('SILICA_TAMER')?1.25:1));floater(S.player,'小龍噴火！持續回復 HP'+(_dbl?'（畢娜的祝福：治療翻倍）':''),'#7be495');}
 S.player._kleinFirstStrike=(newLeader==='KLEIN_KATANA'&&signatureActive('KLEIN_KATANA'));if(S.player._kleinFirstStrike)floater(S.player,'【極速居合】首擊必暴2.5倍','#ffd76a');
 syncCharState();updatePatch6UI();save(true);return true;}
export function tryUlt(keyboard){achBump('ultUses',1);const rej=m=>{S.bannerColor=null;S.banner=m;S.bannerT=2;return false;};
 if(S.player.dead||S.paused)return false;
 if((S.player.ultCd||0)>0)return rej('奧義冷卻中 '+S.player.ultCd.toFixed(1)+'秒');
 if(S.player.stun>0||S.player.state!=='idle')return rej('目前狀態無法施放奧義');
 const u0=leader().ult;let u=(S.player.leaderId==='BLACK_SWORDSMAN'&&S.player.starburst16)?Object.assign({},u0,{hits:16,name:'星爆氣流斬（16連斬完全體）'}):(S.player.leaderId==='BLACK_SWORDSMAN'&&S.player.dualBlades)?Object.assign({},u0,{hits:12,name:'雙刀流奧義．星光連流擊'}):Object.assign({},u0);if(signatureActive('BLACK_SWORDSMAN'))u.hits+=2;S.player.ultCd=u.cd;SoundSynth.playSkill();if(keyboard)aimNearest();spawnSkillVfx(VFX_CONFIG.SKILL_VFX[VFX_ULT_OF[S.player.leaderId]||'ULT_STARBURST_STREAM']);S.player.swing=0.4;S.player.swingKind='skill2';S.player.state='sonicStun';S.player.t=getComputedStats().recovery;
 floater(S.player,u.name+'!','#ffd76a');let hitAny=false;
 for(let h=0;h<u.hits;h++)for(const m of[...S.monsters])if(m.hp>0&&dist(S.player,m)<=u.range+1e-9&&hasLOS(S.player,m)&&angDiff(Math.atan2(m.y-S.player.y,m.x-S.player.x),S.player.face)<=u.angle+1e-9){
  hitAny=true;hitMonster(m,Math.round(playerAtk()*u.mult*(u.crit?1.5:1)),true,h===u.hits-1?weaponType().knockback:0,!!u.crit,h===u.hits-1);if(u.stun&&!m.isBoss)m.stunT=Math.max(m.stunT||0,u.stun);}
 for(let h=0;h<u.hits;h++)for(const d of dummiesInArc(u.range,u.angle)){hitAny=true;hitDummy(d,Math.round(playerAtk()*u.mult*(u.crit?1.5:1)),true);}
 if(u.heal&&hitAny)S.player.hp=Math.min(maxHp(),S.player.hp+maxHp()*u.heal);save(true);return true;}
export function partnerPathStep(dt){if(!S.map.walls)return false;const sx=Math.floor(S.partner.x),sy=Math.floor(S.partner.y),tx=Math.floor(S.player.x),ty=Math.floor(S.player.y);
 if(sx===tx&&sy===ty)return false;const prev={},q=[[sx,sy]];prev[sx+','+sy]=null;
 while(q.length){const[x,y]=q.shift();if(x===tx&&y===ty)break;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;
   if(nx>=0&&ny>=0&&ny<S.map.h&&nx<S.map.w&&S.map.walls[ny][nx]===0&&!(k in prev)){prev[k]=[x,y];q.push([nx,ny]);}}}
 if(!((tx+','+ty) in prev))return false;let cur=[tx,ty],path=[cur];
 while(prev[cur[0]+','+cur[1]]){cur=prev[cur[0]+','+cur[1]];path.push(cur);}path.reverse();
 const nxt=path[Math.min(1,path.length-1)],gx=nxt[0]+.5,gy=nxt[1]+.5,a=Math.atan2(gy-S.partner.y,gx-S.partner.x);
 S.partner.face=a;moveEntity(S.partner,Math.cos(a)*5.1*dt,Math.sin(a)*5.1*dt);return true;}
export function updatePartner(dt){syncPartner();if(!S.partner)return;S.partner.flash=Math.max(0,(S.partner.flash||0)-dt);S.partner.atkCd-=dt;S.partner.swing=Math.max(0,(S.partner.swing||0)-dt);S.partner.iframes=Math.max(0,(S.partner.iframes||0)-dt);
 if(S.partner.down||S.player.dead)return;
 const d=dist(S.player,S.partner);
 if(d>8){S.partner.x=S.player.x+1;S.partner.y=S.player.y;if(!walkable(S.partner.x,S.partner.y)){S.partner.x=S.player.x;S.partner.y=S.player.y;}S.partner.stuckT=0;return;}
 // dodge telegraphs
 const bossWind=S.monsters.find(m=>m.hp>0&&m.isBoss&&m.windup);
 if(bossWind&&S.player.scene!=='TOWN'&&dist(S.partner,bossWind)<7.5){const sk=bossWind.windup.sk;
  if(sk.telegraphType==='FULL'&&bossWind.safeZone){const a=Math.atan2(bossWind.safeZone.y-S.partner.y,bossWind.safeZone.x-S.partner.x);moveEntity(S.partner,Math.cos(a)*5.7*dt,Math.sin(a)*5.7*dt);}
  else{const base=Math.atan2(S.partner.y-bossWind.y,S.partner.x-bossWind.x);const a=base+0.6;moveEntity(S.partner,Math.cos(a)*5.7*dt,Math.sin(a)*5.7*dt);}
  S.player._partnerHp=S.partner.hp;return;}
 const danger=S.monsters.find(m=>m.hp>0&&m.windup&&partnerInTelegraph(m,m.windup.sk));
 if(danger&&S.player.scene!=='TOWN'){const sk=danger.windup.sk;
  if(sk.telegraphType==='FULL'&&danger.safeZone){const a=Math.atan2(danger.safeZone.y-S.partner.y,danger.safeZone.x-S.partner.x);S.partner.face=a;moveEntity(S.partner,Math.cos(a)*5.7*dt,Math.sin(a)*5.7*dt);}
  else{const base=Math.atan2(S.partner.y-danger.y,S.partner.x-danger.x);const a=sk.telegraphType==='CONE'?base+Math.PI/2:base;moveEntity(S.partner,Math.cos(a)*5.7*dt,Math.sin(a)*5.7*dt);}
  S.player._partnerHp=S.partner.hp;return;}
 const wt=WEAPON_TYPES[CHARACTER_ROSTER[S.partner.id].preferredWeapon];
 const target=S.monsters.filter(m=>m.hp>0&&!m.isRabbit&&hasLOS(S.partner,m)&&dist(m,S.player)<=5.5&&!(m.isBoss&&(S.time-(S.player._lastBossHit||-99))>6)).sort((a,b)=>dist(S.partner,a)-dist(S.partner,b))[0];
 if(S.player.scene!=='TOWN'&&target&&dist(S.partner,target)<6&&d<=5){
  S.partner.face=Math.atan2(target.y-S.partner.y,target.x-S.partner.x);
  if(dist(S.partner,target)>wt.range*0.85)moveEntity(S.partner,Math.cos(S.partner.face)*4.8*dt,Math.sin(S.partner.face)*4.8*dt);
  else if(S.partner.atkCd<=0){S.partner.atkCd=wt.atkCd;S.partner.swing=0.18; // 6-12-1 搭檔攻擊光弧計時（貼圖路徑不畫幾何武器）
   for(const m of[...S.monsters])if(m.hp>0&&!m.isRabbit&&!(m.isBoss&&(S.time-(S.player._lastBossHit||-99))>6)&&dist(S.partner,m)<=wt.range+1e-9&&hasLOS(S.partner,m)&&angDiff(Math.atan2(m.y-S.partner.y,m.x-S.partner.x),S.partner.face)<=wt.angle+1e-9)
    hitMonster(m,Math.max(1,Math.round(playerAtk()*0.40*(wt.normalCoef||1)*(m.isBoss&&(S.time-(S.player._lastBossHit||-99))>6?0.2:1))),false,wt.knockback,true);}
 }else if(d>1.4){const ox=S.partner.x,oy=S.partner.y;
  if(!partnerPathStep(dt)){const a=Math.atan2(S.player.y-S.partner.y,S.player.x-S.partner.x);S.partner.face=a;
   moveEntity(S.partner,Math.cos(a)*5.1*dt,Math.sin(a)*5.1*dt);
   if(Math.hypot(S.partner.x-ox,S.partner.y-oy)<3.4*dt*0.3)moveEntity(S.partner,-Math.sin(a)*5.1*dt,Math.cos(a)*5.1*dt);}
  if(Math.hypot(S.partner.x-ox,S.partner.y-oy)<0.01&&d>3){S.partner.stuckT=(S.partner.stuckT||0)+dt;
   if(S.partner.stuckT>3){S.partner.x=S.player.x+1;S.partner.y=S.player.y;if(!walkable(S.partner.x,S.partner.y)){S.partner.x=S.player.x;S.partner.y=S.player.y;}S.partner.stuckT=0;}}
  else S.partner.stuckT=0;}
 if(S.player.scene!=='TOWN'&&!(S.partner.iframes>0))for(const m of S.monsters)if(m.hp>0&&!m.isRabbit&&dist(S.partner,m)<1.1){
  S.partner.hp-=m.cfg.svda.str*1.2*dt;S.partner.flash=0.1;
  if(S.partner.hp<=0){S.partner.hp=0;S.partner.down=true;S.player._partnerHp=0;S.player._partnerDown=true;S.bannerColor=null;S.banner=CHARACTER_ROSTER[S.partner.id].name+' 力竭倒地！回城自動復活';S.bannerT=3;save(true);}break;}
 S.player._partnerHp=S.partner.hp;S.player._partnerDown=S.partner.down;}
export function partnerInTelegraph(m,sk){if(!S.partner)return false;const px=S.player.x,py=S.player.y;S.player.x=S.partner.x;S.player.y=S.partner.y;const r=telegraphHit(m,sk);S.player.x=px;S.player.y=py;return r;}
export function damagePartner(dmg){if(S.godMode)return;if(!S.partner||S.partner.down||S.partner.iframes>0||S.player.scene==='TOWN')return;
 S.partner.hp-=Math.max(1,Math.round(dmg*0.6));S.partner.flash=0.15;
 if(S.partner.hp<=0){S.partner.hp=0;S.partner.down=true;S.bannerColor=null;S.banner=CHARACTER_ROSTER[S.partner.id].name+' 力竭倒地！回城自動復活';S.bannerT=3;}
 S.player._partnerHp=S.partner.hp;S.player._partnerDown=S.partner.down;save(true);}
// [3. ENTITIES & STATE MACHINE]
export function newPlayer(){return{x:14,y:22,z:0,hp:150,level:1,exp:0,col:100,playerName:'無名攻略者',capeColor:'deepBlue',hasSeenIntro:false,hasSeenFieldGuide:false,kills:0,floor:1,unlocked:1,scene:'TOWN',
 equip:{WEAPON:'WPN_TRAINING_SWORD',ARMOR:null,ACCESSORY:null},bag:{POTION_HP_SMALL:3,CRYSTAL_TELEPORT:1},
 stats:{str:0,agi:0,vit:0,dex:0},freePoints:0,upgrades:{},permHp:0,skill1Cd:0,skill2Cd:0,state:'idle',t:0,face:0,atkCd:0,dodgeCd:0,potionCd:0,iframes:0,stun:0,poison:0,hot:0,sonicHits:null,dead:false,lost:null,cleared:false,unlockedChars:['NOVICE'],deadChars:[],leaderId:'NOVICE',partnerId:null,switchCd:0,ultCd:0,buffAtkT:0,buffCritT:0,buffShieldT:0,buffAllT:0,tauntT:0,sprintT:0,sprintCd:0,powerT:0,dualBlades:false,argoIntel:{},argoQuests:{},argoUnlockedFloors:[],argoUnlocked:false,slowT:0,title:null,hasSeenGuide:false,mainQuests:{},tutorialQ0:null,charStates:{},rapierMet:false,chestOpened:{},bossCleared:{},mazeSeeds:{},bondStories:{},sideQuests:{},storyReadFlags:{},storyFlags:{},endingSeen:false,starburst16:false,elucidatorPlus20:false,teamUnlocked:false,medalPity:{},storyLines:{},achievements:{},titles:[],achStats:{}};}
export function weaponUpgradeLv(){return (S.player.upgrades&&S.player.equip.WEAPON)?(S.player.upgrades[S.player.equip.WEAPON]||0):0;}
export function getComputedStats(){const st=S.player.stats||{str:0,agi:0,vit:0,dex:0};
 const w=S.player.equip.WEAPON?ITEM_CONFIG[S.player.equip.WEAPON]:null;
 const a=S.player.equip.ARMOR?ITEM_CONFIG[S.player.equip.ARMOR]:null;
 const acc=S.player.equip.ACCESSORY?ITEM_CONFIG[S.player.equip.ACCESSORY]:null;
 const _extra=['OFFHAND','HELM','GLOVES','BOOTS'].map(sl=>S.player.equip[sl]?ITEM_CONFIG[S.player.equip[sl]]:null).filter(Boolean);const _exDef=_extra.reduce((s,x)=>s+(x.def||0),0),_exHp=_extra.reduce((s,x)=>s+(x.hpBonus||0),0),_exStr=_extra.reduce((s,x)=>s+(x.str||0),0);
 let atk=8+Math.round((w?w.atk:0)*(1+UPGRADE_CONFIG.atkPerLevelPct*weaponUpgradeLv()))+(S.player.level-1)*3+(acc?acc.str||0:0)+_exStr+st.str*2;
 if(S.player.equip.ACCESSORY==='ACC_BERSERKER_CHARM')atk=Math.round(atk*1.10);const ld=(typeof leader==='function')?leader():CHARACTER_ROSTER.NOVICE;atk+=(ld.baseSvda.str-8)+Math.round((ld.growthPerLv.str-2)*(S.player.level-1)*0.5);if(S.player.leaderId==='BLACK_SWORDSMAN'&&bondDone('BLACK_SWORDSMAN'))atk+=15;if(S.player.buffAtkT>0)atk=Math.round(atk*1.30);if(S.player.powerT>0)atk=Math.round(atk*1.25);
 let crit=st.agi*0.015;if(S.player.leaderId==='FLASH_RAPIER'&&bondDone('FLASH_RAPIER'))crit+=0.10;if(signatureActive('FLASH_RAPIER'))crit+=0.20;if(S.player.equip.ACCESSORY==='ACC_SHADOW_EMBLEM')crit+=0.20;
 if(S.player.equip.ARMOR==='ARMOR_COAT_OF_MIDNIGHT')crit+=0.08;crit+=(ld.baseSvda.agi-8)*0.005+(ld.growthPerLv.agi-2)*(S.player.level-1)*0.002;if(S.player.buffCritT>0)crit+=0.40;crit=Math.min(0.75,crit+(typeof weaponType==='function'?weaponType().critBonus:0));
 const slider=parseFloat((document.getElementById('stun')||{value:0.6}).value);
 const _bondAll=(S.player.leaderId==='DARK_ELF_KNIGHT'&&bondDone('DARK_ELF_KNIGHT'))?1.05:1;const _all=((S.player.buffAllT>0)?1.15:1)*(signatureActive('DARK_ELF_KNIGHT')?1.15:1)*_bondAll;return{atk:Math.round(atk*_all),def:Math.round(((a?a.def||0:0)+_exDef+st.vit+Math.max(0,ld.baseSvda.vit-10)+(S.player.leaderId==='HEAVY_AXE'?4:S.player.leaderId==='AGIL_AXE'?7:0))*_all*(signatureActive('HEAVY_AXE')?1.20:1))+(S.player.leaderId==='PALADIN'&&bondDone('PALADIN')?25:0),maxHp:Math.round((ld.baseHp+(S.player.permHp||0)+(S.player.level-1)*20+(ld.growthPerLv.vit-2)*(S.player.level-1)*6+(a?a.hpBonus||0:0)+_exHp+st.vit*20+(S.player.leaderId==='AGIL_AXE'&&bondDone('AGIL_AXE')?150:0))*_all),
  crit:Math.min(0.85,crit*_all),moveSpeed:Math.min(MAX_MOVE_SPEED,ld.moveSpeed*SPEED_MULT*_all*((S.player.slowT>0&&!S.godMode)?0.55:1)*(S.player.buffCritT>0?1.15:1)*(S.player.equip.ACCESSORY==='ACC_WIND_BOOTS'?1.10:1)*(1+st.agi*0.01)),
  recovery:Math.max(MIN_RECOVERY_TIME,(slider-st.dex*0.02-(ld.baseSvda.dex-8)*0.005-(ld.growthPerLv.dex-2)*(S.player.level-1)*0.004)*(S.player.leaderId==='BLACK_SWORDSMAN'?0.85:1))};}
export function maxHp(){return getComputedStats().maxHp;}
export function playerAtk(){return getComputedStats().atk;}
export function critRate(){return getComputedStats().crit;}
export function playerDef(){return getComputedStats().def;}
export function addItem(id,n){S.player.bag[id]=(S.player.bag[id]||0)+(n||1);}
export function gainExp(n){logMsg('system','獲得經驗值 +'+n);S.player.exp+=n;let need=500*S.player.level,_lvUp=false;while(S.player.exp>=need){S.player.exp-=need;S.player.level++;_lvUp=true;S.player.freePoints=(S.player.freePoints||0)+3;floater(S.player,'LEVEL UP! Lv'+S.player.level+' 自由點+3（C配點）','#ffd76a');S.bannerColor=null;S.banner='升級！獲得3點自由屬性點，按C配點';S.bannerT=3;logMsg('system','升級！Lv'+S.player.level+'，獲得 3 點自由屬性點（點頭像或按 C 配點）');need=500*S.player.level;}if(_lvUp){SoundSynth.playLevelUp();healFullParty('levelup');logMsg('system','升級全回復：隊長與搭檔 HP 100% 回滿、力竭解除');}}
export function floater(e,text,color){const n=S.floaters.filter(f=>Math.abs(f.x-e.x)<.1&&Math.abs(f.y-e.y)<.1).length;S.floaters.push({x:e.x,y:e.y,z:1.6+n*1.1,text,color:color||'#fff',t:0});}
export function makeMonster(cfg,x,y){return{cfg,x,y,home:{x,y},hp:cfg.stats.maxHp,state:'roam',t:Math.random()*2,tx:x,ty:y,cd:0,cds:{},windup:null,face:0,z:0,flash:0,stunT:0,enraged:false,charge:null};}
export function genMaze(seed){const rnd=mulberry(seed),W2=64,H2=64,g=Array.from({length:H2},()=>Array(W2).fill(1)),rooms=[];
 for(let i=0;i<16;i++){const rw=5+Math.floor(rnd()*5),rh=5+Math.floor(rnd()*5),rx=1+Math.floor(rnd()*(W2-rw-2)),ry=1+Math.floor(rnd()*(H2-rh-2));
  for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++)g[y][x]=0;rooms.push({x:rx+rw/2,y:ry+rh/2,rx,ry,rw,rh});}
 for(let i=1;i<rooms.length;i++){let x=Math.floor(rooms[i-1].x),y=Math.floor(rooms[i-1].y);const tx=Math.floor(rooms[i].x),ty=Math.floor(rooms[i].y);
  while(x!==tx){g[y][x]=0;x+=Math.sign(tx-x);}while(y!==ty){g[y][x]=0;y+=Math.sign(ty-y);}g[y][x]=0;}
 const start={x:Math.floor(rooms[0].x),y:Math.floor(rooms[0].y)};
 let far=rooms[0],fd=-1;for(const r of rooms){const d=Math.hypot(r.x-start.x,r.y-start.y);if(d>fd){fd=d;far=r;}}
 const bossDoor={x:Math.floor(far.x),y:Math.floor(far.y)};
 let chest=rooms[1],cd=1e9;for(const r of rooms.slice(1)){const d=Math.abs(Math.hypot(r.x-start.x,r.y-start.y)-fd/2);if(d<cd){cd=d;chest=r;}}
 const chestPos={x:Math.floor(chest.x),y:Math.floor(chest.y)};
 return{grid:g,w:W2,h:H2,start,bossDoor,chest:chestPos,rooms,mimic:rnd()<SCENE_CONFIG.dungeon.chest.mimicChance};}
export function bfsReachable(g,sx,sy,tx,ty){if(g[ty][tx]!==0||g[sy][sx]!==0)return false;const seen=new Set([sx+','+sy]),q=[[sx,sy]];
 while(q.length){const[x,y]=q.shift();if(x===tx&&y===ty)return true;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;
   if(nx>=0&&ny>=0&&ny<g.length&&nx<g[0].length&&g[ny][nx]===0&&!seen.has(k)){seen.add(k);q.push([nx,ny]);}}}return false;}
export function mazeConnected(m){return bfsReachable(m.grid,m.start.x,m.start.y,m.chest.x,m.chest.y)&&bfsReachable(m.grid,m.start.x,m.start.y,m.bossDoor.x,m.bossDoor.y);}
export function spawnFieldMonsters(){S.monsters=[];const pool=Object.values(MONSTER_CONFIG).filter(m=>m.floor===S.player.floor&&(m.zone==='FIELD'||m.zone==='BOTH'));if(!pool.length)return;
 for(let i=0;i<24;i++){const cfg=pool[i%pool.length];let x=21,y=21,ok=false;for(let k=0;k<240;k++){x=3.5+Math.random()*35;y=3.5+Math.random()*35;if(Math.hypot(x-3,y-3)<6||Math.hypot(x-38,y-38)<3.5)continue;if(walkable(x,y)){ok=true;break;}}if(!ok){x=21;y=6+i*1.3;if(!walkable(x,y)){x=6+i*1.3;y=21;}}S.monsters.push(makeMonster(cfg,x,y));}}
export function revealFog(){if(!fogActive()||!S.map.walls)return;const cx=Math.floor(S.player.x),cy=Math.floor(S.player.y);for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){if(Math.hypot(dx,dy)<=4){const x=cx+dx,y=cy+dy;if(x>=0&&y>=0&&x<S.map.w&&y<S.map.h)S.fogSeen.add(x+','+y);}}S.lastFogCell=cx+','+cy;}

// ===== 6-6 場景佈局輔助 =====
export function townDecor(floor){const T=SCENE_CONFIG.town,th=townThemeForFloor(floor||(S.player&&S.player.floor)||1),f=+floor||(S.player&&S.player.floor)||1;
 const out=[...T.stalls.map(s=>({...s})),{...T.furnace},
 ...T.buildings.map(b=>({x:b.x,y:b.y,kind:th.buildingKind})),
 ...T.lamps.map(l=>({x:l.x,y:l.y,kind:th.lampKind})),
 ...T.flowerbeds.map(fl=>({x:fl.x,y:fl.y,kind:'flowerbed'}))];
 if(f>=6&&f<=10){out.push({x:11,y:8,kind:'gearFloor'},{x:21,y:8,kind:'gearFloor'},{x:16,y:24.5,kind:'gearFloor'},
  {x:5,y:16,kind:'sakuraTree'},{x:27,y:16,kind:'sakuraTree'},{x:9,y:25,kind:'sakuraTree'},{x:23,y:25,kind:'sakuraTree'});}
 if(f>=11&&f<=15){out.push({x:11,y:8,kind:'iceCrystal'},{x:21,y:8,kind:'iceCrystal'},{x:6,y:17,kind:'iceCrystal'},{x:26,y:17,kind:'iceCrystal'});}
 if(f>=16){out.push({x:11.5,y:14,kind:'goldPillar'},{x:20.5,y:14,kind:'goldPillar'},{x:11.5,y:21,kind:'goldPillar'},{x:20.5,y:21,kind:'goldPillar'});}
 return out;}
export function fieldDecor(floor){const F=SCENE_CONFIG.field,rnd=mulberry(9000+floor*131),out=[{...F.signpost}];
 const kinds=floor>=4?['rubble','flower','rubble']:['grass','grass','flower','rubble'];
 for(let i=0;i<F.decorCount;i++){const x=1.2+rnd()*39.6,y=1.2+rnd()*39.6;
  if(Math.hypot(x-2,y-2)<2.4||Math.hypot(x-38,y-38)<2.6)continue; // 不擋起點/入口
  const k=kinds[Math.floor(rnd()*kinds.length)];
  out.push({x,y,kind:k,color:['#ff8ab0','#ffd76a','#c8a8ff'][i%3]});}
 // 入口前哨斷裂石柱（越靠近入口越殘破）
 out.push({x:32.5,y:34,kind:'brokenPillar'},{x:34.5,y:31,kind:'brokenPillar'},{x:30.5,y:36,kind:'brokenPillar'},{x:28,y:33,kind:'brokenPillar'},{x:35,y:27,kind:'brokenPillar'});
 // 6-7（Build 3-6）第 4~10 層專屬地標（純裝飾、無碰撞、不擋路）
 const lm=(FLOOR_THEMES[floor]||{}).landmark;
 if(lm==='gondola')out.push({x:29,y:14,kind:'gondola',label:'貢多拉小船'},{x:26,y:28,kind:'gondola'}); // 核心地標 lm_f4 由 landmark prop 掛載
 else if(lm==='flagAltar')out.push({x:12,y:14,kind:'brokenColumn'},{x:30,y:16,kind:'brokenColumn'},{x:14,y:30,kind:'brokenColumn'},{x:28,y:28,kind:'brokenColumn'});
 else if(lm==='gear')out.push({x:12,y:14,kind:'gearFloor'},{x:30,y:28,kind:'gearFloor'},{x:28,y:12,kind:'gearFloor'});
 else if(lm==='weaponRack')out.push({x:12,y:12,kind:'weaponRack',label:'武器架'},{x:30,y:14,kind:'weaponRack',label:'武器架'},{x:14,y:30,kind:'weaponRack'},{x:28,y:28,kind:'weaponRack'});
 else if(lm==='iceCrystal')out.push({x:12,y:25,kind:'iceCrystal'},{x:30,y:18,kind:'iceCrystal'},{x:16,y:32,kind:'iceCrystal'},{x:28,y:30,kind:'iceCrystal'});
 else if(lm==='twinSwords')out.push({x:12,y:14,kind:'brokenColumn'},{x:30,y:28,kind:'brokenColumn'});
 else if(lm==='torii')out.push({x:14,y:26,kind:'sakuraTree'},{x:28,y:14,kind:'sakuraTree'},{x:30,y:28,kind:'sakuraTree'},{x:12,y:16,kind:'sakuraTree'});
 return out;}
// 迷宮裝飾：壁掛火把（石牆每隔數格、鄰接地板）＋玄關藍光燈柱
export function dungeonDecor(m,floor){const out=[],D=SCENE_CONFIG.dungeon;floor=floor||(S.player&&S.player.floor)||1;
 for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){if(m.grid[y][x]!==1)continue;
  const open=m.grid[y+1][x]===0||m.grid[y-1][x]===0||m.grid[y][x+1]===0||m.grid[y][x-1]===0;
  if(open&&Math.floor(hash2(x,y)*D.torchEvery)===0)out.push({x:x+.5,y:y+.5,kind:'torch'});}
 out.push({x:m.start.x-1.5,y:m.start.y+.5,kind:'blueLamp'},{x:m.start.x+2.5,y:m.start.y+.5,kind:'blueLamp'});
 if(floor===6){let _p=0;for(let y=1;y<m.h-1&&_p<10;y++)for(let x=1;x<m.w-1&&_p<10;x++){if(m.grid[y][x]!==1)continue;
  const open=m.grid[y+1][x]===0||m.grid[y-1][x]===0;if(open&&Math.floor(hash2(x*3,y*7)*7)===0){out.push({x:x+.5,y:y+.5,kind:'steamPipe'});_p++;}}} // 機關之城蒸汽管道（紅光）
 return out.filter(d=>d.x>0.6&&d.y>0.6&&d.x<m.w-0.6&&d.y<m.h-0.6);}
// 地刺陷阱走廊：走廊格（左右或上下皆牆）中挑選，避開起點/寶箱/領主門周邊
export function dungeonTraps(m){const T=SCENE_CONFIG.dungeon.trap,cands=[];
 for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){if(m.grid[y][x]!==0)continue;
  const corridor=(m.grid[y][x-1]===1&&m.grid[y][x+1]===1)||(m.grid[y-1][x]===1&&m.grid[y+1][x]===1);
  if(!corridor)continue;
  if(Math.hypot(x-m.start.x,y-m.start.y)<4||Math.hypot(x-m.chest.x,y-m.chest.y)<3||Math.hypot(x-m.bossDoor.x,y-m.bossDoor.y)<3)continue;
  cands.push({x:x+.5,y:y+.5,phase:hash2(x*3,y*7)*T.periodSec,lastHitCycle:-1});}
 cands.sort((a,b)=>hash2(a.x,a.y)-hash2(b.x,b.y));
 const picked=[];for(const c of cands){if(picked.length>=T.maxTraps)break;
  if(picked.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<3))continue;picked.push(c);}
 return picked;}
// 訓練木樁受擊：真實傷害數字＋搖晃，HP 永遠不死、不給經驗/掉落、不計任務/擊殺
export function hitDummy(d,dmg,isSkill){const crit=Math.random()<critRate();
 const real=Math.max(1,Math.round(dmg*(crit?(S.player.equip.WEAPON==='WPN_KNIGHT_RAPIER'?1.75:1.5):1)));
 d.hp=Infinity;SoundSynth.playHit(crit);d.wobbleT=0.45;d.hits=(d.hits||0)+1;d.lastDamage=real;d.totalDamage=(d.totalDamage||0)+real;
 if(crit)floater(d,'暴擊!','#ffd76a');
 floater(d,'-'+real,isSkill?'#7bc4ff':'#fff');return real;}
export function dummiesInArc(range,angle){return (S.map.props||[]).filter(q=>q.kind==='dummy'&&dist(S.player,q)<=range+1e-9&&hasLOS(S.player,q)&&angDiff(Math.atan2(q.y-S.player.y,q.x-S.player.x),S.player.face)<=angle+1e-9);}
// 地刺陷阱更新：尖刺相位踩中造成 10% 最大 HP＋短暫減速；閃避/疾跑/無敵幀/GodMode 可避
export function updateTraps(dt){if(S.player.scene!=='LABYRINTH'||!S.map.traps||S.player.dead)return 0;
 let hits=0;const T=SCENE_CONFIG.dungeon.trap;
 for(const tr of S.map.traps){const ph=trapPhaseAt(tr,S.time);tr.phaseNow=ph.phase;
  if(ph.phase!=='spike'||tr.lastHitCycle===ph.cycle)continue;
  if(Math.floor(S.player.x)!==Math.floor(tr.x)||Math.floor(S.player.y)!==Math.floor(tr.y))continue;
  tr.lastHitCycle=ph.cycle;
  if(S.godMode||S.player.state==='dodge'||(S.player.sprintT||0)>0||S.player.iframes>0)continue;
  const dmg=Math.max(1,Math.round(maxHp()*T.damagePct));
  S.player.hp=Math.max(0,S.player.hp-dmg);S.player.slowT=Math.max(S.player.slowT||0,T.slowSec);
  S.player.iframes=Math.max(S.player.iframes||0,0.35);S.shake=Math.max(S.shake,0.25);
  floater(S.player,'地刺 -'+dmg,'#ff7b7b');hits++;
  if(S.player.hp<=0)onPlayerDeath();else save(true);}
 return hits;}
// 6-8（Build 3-7）樓層地標 prop：1 層城鎮轉移門、2~10 層野外核心點（不擋出生傳送陣 2,2 與迷宮入口 21,21）
export function landmarkForFloor(floor,scene){const f=+floor||1;
 if(scene==='TOWN'){const P=SCENE_CONFIG.town.portal; // 9-1：傳送門標籤隨樓層更新（修F6起仍顯示F1中央轉移門）；圖資沿用F1轉移門(assetFloor=1)，邏輯樓層=f
  return{floor:f,assetFloor:1,scene,x:P.x,y:P.y,width:160,scale:1,collisionR:0.8,name:'第 '+f+' 層城鎮中央轉移門',geometryKind:'portal',kind:'portal',label:'第 '+f+' 層中央傳送門（E）',color:'#00E5FF'};}
 const cfg=LANDMARK_LAYOUT[f];if(!cfg||cfg.scene!==scene)return null;
 return{floor:f,scene,x:cfg.x,y:cfg.y,width:cfg.width,scale:cfg.scale,collisionR:cfg.collisionR,name:cfg.name,geometryKind:cfg.geometryKind,kind:'landmark',label:cfg.name,color:'#00E5FF'};}
export function enterScene(scene,floor,opts){S._miracleUsedBattle=false;S._bossSwitchCount=0;achOnEnterScene(scene,floor);S.autoPath=null;const _prevScene=S.player.scene;if(_prevScene==='FIELD'&&S.player.floor===1&&scene!=='FIELD'&&!S.player.hasSeenFieldGuide){S.player.hasSeenFieldGuide=true;}S.player.scene=scene;if(floor)S.player.floor=floor;S.monsters=[];S.floaters=[];S.sprintTrail=[];
 if(scene==='TOWN'){if(!S.player.equip.WEAPON)S.player.equip.WEAPON='WPN_TRAINING_SWORD';S.player.poison=0;const T=SCENE_CONFIG.town;
  S.map={w:T.map.w,h:T.map.h,walls:null,pillars:[],decor:townDecor(S.player.floor),traps:[],landmarks:[landmarkForFloor(S.player.floor,'TOWN')],props:[landmarkForFloor(S.player.floor,'TOWN'),...T.dummies.map(d=>({x:d.x,y:d.y,label:'訓練木樁',kind:'dummy',hp:Infinity,wobbleT:0,hits:0,totalDamage:0})),...NPC_CONFIG.TOWN_NPCS.filter(n=>(!n.requiresBossClear||(S.player.bossCleared&&S.player.bossCleared[n.requiresBossClear]))&&(n.kind!=='argo'||S.player.floor>=2)).map(n=>({x:n.gridPos.x,y:n.gridPos.y,label:n.name+'（E）',kind:n.kind,color:n.indicatorColor,resident:n.kind==='argo'})),{x:T.exit.x,y:T.exit.y,label:'出城光柱 → 野外（E）',kind:'exit'}]};
  if(S.player.floor===1)S.map.props.push({x:23.5,y:12.5,label:'攻略組情報官・情報代理（E）',kind:'argo',color:'#FFD76A',resident:true,proxy:true}); // 8-7-1 阿爾戈F2起，F1情報官代理委託窗口
  if(S.player.floor===8&&!(S.player.unlockedChars||[]).includes('SILICA_TAMER'))S.map.props.push({x:T.storySpots.story.x,y:T.storySpots.story.y,label:'馴獸使少女（E）',kind:'questSilica',color:'#e88ab0',resident:true,charId:'SILICA_TAMER'});
  // 6-7 故事 NPC 站位（與其他 NPC/建築間距 >=2.5 格）：黑衣劍士 6.5,14／劇情精靈騎士 13.5,13
  if([1,3,5,9,10].includes(S.player.floor))S.map.props.push({x:T.storySpots.questBlack.x,y:T.storySpots.questBlack.y,label:'黑衣劍士（E）',kind:'questBlack',color:'#8a9ac2'});
  if(S.player.floor===4&&!(S.player.unlockedChars||[]).includes('DARK_ELF_KNIGHT'))S.map.props.push({x:T.storySpots.story.x,y:T.storySpots.story.y,label:'黑精靈騎士（E）',kind:'storyElf',color:'#b8a8ff',resident:true,charId:'DARK_ELF_KNIGHT'});
  if(S.player.floor===9)S.map.props.push({x:T.storySpots.story.x,y:T.storySpots.story.y,label:'黑精靈騎士（E）',kind:'questElf9',color:'#b8a8ff'});
  if(S.player.floor===6)S.map.props.push({x:T.storySpots.story.x,y:T.storySpots.story.y,label:'重裝巨斧使（E）',kind:'questAxe6',color:'#e8c98a'}); // 7-2：Q6_5 城鎮對話
  if(S.player.floor===7)S.map.props.push({x:T.storySpots.story.x,y:T.storySpots.story.y,label:'紅髮太刀使（E）',kind:'questKlein',color:'#ff8a65'}); // 7-2：Q7_5/Q7_9/Q7_11
  if([9,10].includes(S.player.floor))S.map.props.push({x:T.storySpots.story.x+2.5,y:T.storySpots.story.y,label:'閃光細劍使（E）',kind:'questRapier',color:'#FF4081'}); // 7-2：Q9_11/Q10_6
  if(S.player.floor===10)S.map.props.push({x:T.storySpots.story.x,y:T.storySpots.story.y,label:'重裝巨斧使（E）',kind:'questAxe6',color:'#e8c98a'}); // 7-2：Q10_7 夥伴聲援
  // 8-1 羈絆夥伴駐守城鎮（通關指定層後出現，粉色愛心）＋支線 NPC＋聖騎士團長劇情點
  for(const _bs of CHARACTER_STORIES){if(S.player.floor===_bs.floor&&(S.player.bossCleared&&S.player.bossCleared[_bs.floor])&&(S.player.unlockedChars||[]).includes(_bs.charId))
   S.map.props.push({x:T.storySpots.story.x-2.5,y:T.storySpots.story.y+2,label:'💞 '+_bs.name+'（E）',kind:'bond_'+_bs.charId,color:'#ff7ab8',bondCharId:_bs.charId});}
  for(const _sq of SIDE_QUESTS){if(S.player.floor===_sq.floor&&sideQuestAvailable(_sq))S.map.props.push({x:T.storySpots.story.x+2.5,y:T.storySpots.story.y+2,label:_sq.npcName+'（E）',kind:_sq.npcKind,color:'#7be495',sideQuestId:_sq.id});}
  if(S.player.floor===17&&!(S.player.unlockedChars||[]).includes('PALADIN'))S.map.props.push({x:T.storySpots.story.x,y:T.storySpots.story.y,label:'聖騎士團長（E）',kind:'questPaladin',color:'#e8d8a8',resident:true,charId:'PALADIN'});
  {const _q=currentQuest();const _tgt=_q&&_q.floor===S.player.floor?questTarget(_q):null;
   if(_tgt&&_tgt.scene==='TOWN'&&!S.map.props.some(p=>p.kind===_tgt.kind))S.map.props.push({x:T.storySpots.story.x,y:T.storySpots.story.y-2.5,label:(_q.npcName||'任務NPC')+'（E）',kind:_tgt.kind,color:'#ffd76a',questEnsure:true});}
  if(opts&&opts.spawn==='plaza'){S.player.x=T.portal.x;S.player.y=T.portal.y+3.5;}else{S.player.x=T.spawn.x;S.player.y=T.spawn.y;}}
 else if(scene==='FIELD'){const _lm=landmarkForFloor(S.player.floor,'FIELD');S.map={w:42,h:42,walls:null,pillars:SCENE_CONFIG.field.pillars.map(p=>({...p})),decor:fieldDecor(S.player.floor),traps:[],landmarks:_lm?[_lm]:[],props:[{x:2,y:2,label:'回城鎮傳送陣（E）',kind:'town'},{x:38,y:38,label:'迷宮入口（E）',kind:'lab'}]};if(S.player.floor===3)S.map.props.push({x:35,y:24.5,label:'孤軍奮戰的巨斧戰士（E）',kind:'storyAxe',color:'#FF9100'});
   if(S.player.floor===8&&!(S.player.unlockedChars||[]).includes('SILICA_TAMER'))S.map.props.push({x:21,y:21,label:'馴獸使少女（E）',kind:'questSilica',color:'#e88ab0'});
  S.player.x=3;S.player.y=3;if(opts&&opts.spawn==='labEntrance'){const e=(S.lastLabEntrance&&S.lastLabEntrance.floor===S.player.floor)?S.lastLabEntrance:{x:38,y:38};S.player.x=clamp(e.x-1.2,0.6,41.4);S.player.y=clamp(e.y-1.2,0.6,41.4);}spawnFieldMonsters();maybeSpawnLost();}
 else if(scene==='LABYRINTH'){S.fogSeen=new Set();S.lastFogCell='';const _labProp=S.map.props.find(q=>q.kind==='lab');if(_labProp)S.lastLabEntrance={floor:S.player.floor,x:_labProp.x,y:_labProp.y};S.player.mazeSeeds=S.player.mazeSeeds||{};if(S.player.mazeSeeds[S.player.floor]==null)S.player.mazeSeeds[S.player.floor]=Date.now()%100000;let m,tries=0;do{m=genMaze(S.player.mazeSeeds[S.player.floor]+tries*7919);tries++;}while(!mazeConnected(m)&&tries<50);
  S.map={w:m.w,h:m.h,walls:m.grid,pillars:[],decor:dungeonDecor(m,S.player.floor),traps:dungeonTraps(m),landmarks:[],stairsArmed:false,props:[{x:m.start.x+.5,y:m.start.y+.5,label:'撤退石階（按 E 返回野外）',kind:'field'}],chest:{x:m.chest.x+.5,y:m.chest.y+.5,opened:!!(S.player.chestOpened&&S.player.chestOpened[S.player.floor]),mimic:!!m.mimic},water:new Set(),bossDoor:{x:m.bossDoor.x+.5,y:m.bossDoor.y+.5},seed:m};
  S.player.x=m.start.x+.5;S.player.y=m.start.y+.5;
  if(S.player.floor===4){ // 7-7 水都迷宮水道：逐格加入水格且保持起點→寶箱/領主門/中繼房連通，永不軟鎖
   const _keep=new Set([m.start.x+','+m.start.y,m.chest.x+','+m.chest.y,m.bossDoor.x+','+m.bossDoor.y,...m.rooms.map(r=>Math.floor(r.x)+','+Math.floor(r.y))]);
   const _reach=()=>{const seen=new Set([m.start.x+','+m.start.y]),q=[[m.start.x,m.start.y]];
    while(q.length){const[cx,cy]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy,k=nx+','+ny;
     if(nx<0||ny<0||nx>=m.w||ny>=m.h||seen.has(k)||m.grid[ny][nx]===1||S.map.water.has(k))continue;seen.add(k);q.push([nx,ny]);}}
    return seen.has(m.chest.x+','+m.chest.y)&&seen.has(m.bossDoor.x+','+m.bossDoor.y);};
   for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){if(m.grid[y][x]!==0||_keep.has(x+','+y))continue;
    if(hash2(x*7+4,y*13+4)<0.16){S.map.water.add(x+','+y);if(!_reach())S.map.water.delete(x+','+y);}}}
  revealFog();
  const pool=Object.values(MONSTER_CONFIG).filter(c=>c.floor===S.player.floor&&(c.zone==='DUNGEON'||c.zone==='BOTH'));
  {let _spawned=0;const _rooms=m.rooms.slice(2); // 8-7-1 迷宮怪物總數x3：23隻常規+1寶藏守衛=24（舊8）
   for(let ri=0;ri<_rooms.length&&_spawned<23;ri++){const r=_rooms[ri],cnt=ri<9?2:1;
    for(let k=0;k<cnt&&_spawned<23;k++){let mx=r.x,my=r.y;for(let tr=0;tr<30;tr++){const ox=(Math.random()*2-1)*1.6,oy=(Math.random()*2-1)*1.6;if(walkable(r.x+ox,r.y+oy)){mx=r.x+ox;my=r.y+oy;break;}}
     if(pool.length&&walkable(mx,my)){S.monsters.push(makeMonster(pool[Math.floor(Math.random()*pool.length)],mx,my));_spawned++;}}}}
   // 6-6 寶藏室由菁英怪鎮守（無菁英配置時以該層迷宮怪菁英化）；玄關起點房不生成怪物
   if(pool.length){const _elite=pool.find(c=>c.isElite)||pool[0];const _gc=JSON.parse(JSON.stringify(_elite));
    _gc.isElite=true;_gc.name=_elite.name+'（寶藏守衛）';_gc.stats.maxHp=Math.round(_elite.stats.maxHp*1.4);
    let _gx=m.chest.x+2.5,_gy=m.chest.y+.5;if(!walkable(_gx,_gy)){_gx=m.chest.x+.5;_gy=m.chest.y+2.5;}
    if(!walkable(_gx,_gy)){_gx=m.chest.x+.5;_gy=m.chest.y+.5;}
    const _guard=makeMonster(_gc,_gx,_gy);_guard.isChestGuard=true;S.monsters.push(_guard);}
  if(S.player.floor===2){ // 8-1 Bug修復：阿絲娜站位避開首領大門/寶箱/起點，選離門最遠的中繼房並偏移，不擋門
   const _bd=S.map.bossDoor;const _cands=m.rooms.slice(1).filter(r=>Math.hypot(r.x-_bd.x,r.y-_bd.y)>4&&Math.hypot(r.x-S.map.chest.x,r.y-S.map.chest.y)>3);
   const _room=(_cands.length?_cands:m.rooms.slice(1)).sort((a,b)=>Math.hypot(b.x-_bd.x,b.y-_bd.y)-Math.hypot(a.x-_bd.x,a.y-_bd.y))[0];
   if(_room){let _ax=_room.x,_ay=_room.y;for(const[_dx,_dy]of[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5],[0,0]]){if(walkable(_room.x+_dx,_room.y+_dy)&&Math.hypot(_room.x+_dx-_bd.x,_room.y+_dy-_bd.y)>3.5){_ax=_room.x+_dx;_ay=_room.y+_dy;break;}}
    S.map.props.push({x:_ax,y:_ay,label:'受困的閃光細劍使（E）',kind:'storyRapier',color:'#FF4081'});}}
  if(S.player.floor===3&&m.rooms[2])S.map.props.push({x:m.rooms[2].x,y:m.rooms[2].y,label:'黑精靈女騎士（E）',kind:'storyElf',color:'#b8a8ff'}); // 7-1：Q3_6/Q3_9 黑精靈劇情 NPC（迷宮中繼點）
  if(S.player.floor===6&&m.rooms[1])S.map.props.push({x:m.rooms[1].x,y:m.rooms[1].y,label:'重裝巨斧使（E）',kind:'questAxe6',color:'#e8c98a'});
  maybeSpawnLost();}
 else if(scene==='BOSS'){if(!BOSS_CONFIG[S.player.floor]){S.bannerColor=null;S.banner='第 '+S.player.floor+' 層領主不存在（1~20 層）';S.bannerT=3;enterScene('TOWN',Math.min(S.player.floor,CONFIG.PLAYABLE_FLOOR));return;}S.map={w:18,h:18,walls:null,pillars:[{x:5,y:5},{x:13,y:5},{x:5,y:13},{x:13,y:13}],decor:[],traps:[],landmarks:[],props:[]};
  S.player.x=9;S.player.y=15;const _bcfg=BOSS_CONFIG[S.player.floor];const b=makeMonster(_bcfg,7.5,6);b.isBoss=true;S.monsters=[b];
  if(_bcfg.twin){const b2=makeMonster(_bcfg.twin,10.5,6);b2.isBoss=true;S.monsters.push(b2);}
  S.bannerColor=null;S.banner=_bcfg.twin?(_bcfg.name+' 與 '+_bcfg.twin.name+' — 雙子領主：須在 10 秒內先後擊殺，否則互復活！'):(_bcfg.name+' — '+_bcfg.title);S.bannerT=3.5;SoundSynth.playBossWarning();
  if(S.player.partnerId){for(const b2 of S.monsters){b2.hp=Math.round(b2.hp*(({1:1.2,2:1.35,3:1.7,4:1.8,5:2.0,6:2.0,7:2.0,8:2.0,9:1.6,10:2.0})[S.player.floor]||1.5));b2.cfg=JSON.parse(JSON.stringify(b2.cfg));b2.cfg.stats.maxHp=b2.hp;}}}
 {const _q2=currentQuest();const _t2=_q2&&_q2.floor===S.player.floor?questTarget(_q2):null;
  if(_t2&&_t2.scene===scene&&scene!=='TOWN'&&!S.map.props.some(p=>p.kind===_t2.kind)){
   let _px=S.player.x+1.5,_py=S.player.y;
   if(scene==='LABYRINTH'&&S.map.seed&&S.map.seed.rooms[1]){_px=S.map.seed.rooms[1].x;_py=S.map.seed.rooms[1].y;}
   if(!walkable(_px,_py)){_px=S.player.x;_py=S.player.y;}
   S.map.props.push({x:_px,y:_py,label:(_q2.npcName||'任務NPC')+'（E）',kind:_t2.kind,color:'#ffd76a',questEnsure:true});}}
 S.player.x=clamp(S.player.x,0.6,S.map.w-0.6);S.player.y=clamp(S.player.y,0.6,S.map.h-0.6);syncPartner();if(S.partner){S.partner.x=S.player.x+1;S.partner.y=S.player.y;
  if(!walkable(S.partner.x,S.partner.y)){let placed=false;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]){if(walkable(S.player.x+dx,S.player.y+dy)){S.partner.x=S.player.x+dx;S.partner.y=S.player.y+dy;placed=true;break;}}if(!placed){S.partner.x=S.player.x;S.partner.y=S.player.y;}}
  if(scene==='TOWN'){S.partner.hp=partnerMaxHp();S.partner.down=false;S.player._partnerHp=S.partner.hp;S.player._partnerDown=false;}}
 if(scene==='TOWN')healFullParty('town'); // 7-10 回城瞬間雙人回滿+解異常+解力竭（傳送陣/水晶/戰敗/開局皆經 enterScene TOWN）
 TileAssets.loadFloor(S.player.floor); // 6-5：1~3 層貼圖背景載入（非阻塞，失敗退回幾何）
 ensureQuestState();updateQuestMarkers();if(typeof ensureSprintButton==='function')ensureSprintButton();if(typeof syncSaoMenuLocks==='function')syncSaoMenuLocks();if(!S.onboardingActive)showLocationWatermark(scene,S.player.floor);save(true);if(scene==='TOWN'&&S.player.floor===1&&!S.onboardingActive&&!S.player.hasSeenIntro&&typeof startKayabaGuide==='function')startKayabaGuide();}
export function maybeSpawnLost(){if(S.player.lost&&S.player.lost.floor===S.player.floor&&S.player.lost.scene===S.player.scene){
 let lx=S.player.lost.x,ly=S.player.lost.y;
 if(S.map.walls){let best=null,bd=1e9;for(let y=0;y<S.map.h;y++)for(let x=0;x<S.map.w;x++)if(S.map.walls[y][x]===0){const d=(x+.5-lx)**2+(y+.5-ly)**2;if(d<bd){bd=d;best={x:x+.5,y:y+.5};}}if(best){lx=best.x;ly=best.y;}}
 S.map.props.push({x:lx,y:ly,label:'遺失光點：'+ITEM_CONFIG[S.player.lost.itemId].name,kind:'lost'});}}
export function buyItem(id,after){const it=ITEM_CONFIG[id];if(!it)return false;const _now=Date.now();if(S._buyLockUntil&&_now<S._buyLockUntil)return false;let unlock=1;for(const k in SHOP_CONFIG){const list=SHOP_CONFIG[k].itemsForSale||[];const e=list.find(x=>x.itemId===id);if(e)unlock=e.unlockFloor;}
 if(S.player.unlocked<unlock){S.bannerColor=null;S.banner=it.name+' 需解鎖第 '+unlock+' 層';S.bannerT=2;return false;}
 if(it.slot&&S.player.equip[it.slot]===id){S.bannerColor=null;S.banner='已裝備 '+it.name;S.bannerT=1.5;return false;}
 if(S.player.col<it.price){S.bannerColor=null;S.banner='柯爾不足';S.bannerT=1.5;return false;}
 S._buyLockUntil=_now+350;S.player.col-=it.price;if(it.slot){const old=S.player.equip[it.slot];if(old)addItem(old,1);S.player.equip[it.slot]=id;S.player.hp=Math.min(S.player.hp,maxHp());}
 else addItem(id,1);S.bannerColor=null;S.banner='已購買 '+it.name+(it.slot?'（已自動裝備，舊裝備回背包）':'');S.bannerT=2.5;logMsg('system','購買 '+it.name+'，-'+it.price+' Col');tutorialOnBuy(id);save(true);(after||openShop)();return true;}
export function sellItem(id,after){const it=ITEM_CONFIG[id];if(!it||(S.player.bag[id]||0)<=0){S.bannerColor=null;S.banner='沒有可出售的 '+(it?it.name:id);S.bannerT=1.5;return false;}
 const price=it.sellPrice||Math.floor(it.price/2);addItem(id,-1);S.player.col+=price;achBump('sells',1);achBump('colEarned',price);S.bannerColor=null;S.banner='出售 '+it.name+'，+'+price+' Col';S.bannerT=2;logMsg('system','出售 '+it.name+'，+'+price+' Col');save(true);(after||(()=>openEquipShop('sell')))();return true;}
export function alchemy(i){const r=SHOP_CONFIG.ITEM_SHOP.alchemyRecipes[i];if(!r)return false;
 if((S.player.bag[r.reqMat]||0)<r.reqCount||S.player.col<r.colCost){S.bannerColor=null;S.banner='煉金材料或 Col 不足（需 '+ITEM_CONFIG[r.reqMat].name+' x'+r.reqCount+' + '+r.colCost+' Col）';S.bannerT=2;return false;}
 addItem(r.reqMat,-r.reqCount);S.player.col-=r.colCost;addItem(r.outputItemId,r.outputCount);S.bannerColor=null;S.banner='煉金成功：'+ITEM_CONFIG[r.outputItemId].name+' x'+r.outputCount;S.bannerT=2.5;logMsg('system','素材煉金：獲得 '+ITEM_CONFIG[r.outputItemId].name+' x'+r.outputCount);save(true);openItemShop('alchemy');return true;}
export function salvageEquip(id){const it=ITEM_CONFIG[id];if(!it||!it.slot||it.undroppable||(S.player.bag[id]||0)<=0){S.bannerColor=null;S.banner='此物品無法拆解';S.bannerT=1.5;return false;}
 const fl=EQUIP_FLOOR[id]||1,y=SHOP_CONFIG.BLACKSMITH.salvageYield['FLOOR_'+fl+'_EQUIP'];addItem(id,-1);addItem(y.matId,y.count);achBump('salvages',1);
 S.bannerColor=null;S.banner='拆解 '+it.name+' → '+ITEM_CONFIG[y.matId].name+' x'+y.count;S.bannerT=2.5;logMsg('system','裝備拆解：'+it.name+' → '+ITEM_CONFIG[y.matId].name+' x'+y.count);save(true);openForge('salvage');return true;}
export function tryUpgrade(useProtect){const wid=S.player.equip.WEAPON;if(!wid)return false;
 const lv=weaponUpgradeLv();if(lv>=weaponMaxUpgradeLv(wid))return false;
 const tier=upgradeTier(lv+1);if(!tier)return false;
 if(S.player.col<tier.colCost||(S.player.bag[tier.reqMat]||0)<tier.matCount){S.bannerColor=null;S.banner='柯爾或材料不足';S.bannerT=2;return false;}
 if(useProtect&&(S.player.bag.PROTECT_STONE||0)<=0){S.bannerColor=null;S.banner='保護石不足';S.bannerT=2;return false;}
 S.player.col-=tier.colCost;addItem(tier.reqMat,-tier.matCount);
 S.player.upgrades=S.player.upgrades||{};
 if(Math.random()<tier.successRate){S.player.upgrades[wid]=lv+1;S.bannerColor=null;S.banner='強化成功！'+ITEM_CONFIG[wid].name+' +'+(lv+1);}
 else{if(useProtect&&!tier.noDowngrade){addItem('PROTECT_STONE',-1);S.bannerColor=null;S.banner='強化失敗，保護石抵銷降級（維持 +'+lv+'）';}else if(useProtect&&tier.noDowngrade){S.bannerColor=null;S.banner='強化失敗，維持 +'+lv+'（高階不降級，保護石未消耗）';}
  else if(tier.noDowngrade){S.bannerColor=null;S.banner='強化失敗，維持 +'+lv+'（高階不降級）';}
  else{S.player.upgrades[wid]=Math.max(0,lv-1);S.bannerColor=null;S.banner='強化失敗，降至 +'+S.player.upgrades[wid];}}
 S.bannerT=3;window._forgeMsg=S.banner;achOnForge(useProtect);questOnUpgrade();tutorialOnUpgrade();save(true);if(localStorage.getItem('sao_manual_save_v1'))save(true,true);openForge('upgrade');return true;}
export function usePowerPotion(){if(S.player.dead||S.paused||(S.player.bag.POTION_ATK_BUFF||0)<=0)return false;addItem('POTION_ATK_BUFF',-1);S.player.powerT=30;save(true);floater(S.player,'力量藥劑 ATK+25%（30秒）','#ffab40');logMsg('system','使用狂暴力量藥劑：攻擊 +25%，持續 30 秒');return true;}
export function useAntidote(){if(S.player.dead||S.paused||!S.player.bag.CRYSTAL_ANTIDOTE||!(S.player.poison>0))return false;
 addItem('CRYSTAL_ANTIDOTE',-1);S.player.poison=0;save(true);floater(S.player,'解毒','#7be495');return true;}

// 7-5（Build 4-9）功能 NPC 三區版面狀態1：任務/商店雙按鈕入口
export function npcHasQuest(kind){const tut=tutorialQ0Step();if(tut&&tut.kind===kind)return true;
 ensureQuestState();const q=currentQuest();if(!q||S.player.floor!==q.floor)return false;
 const tgt=questTarget(q);return !!(tgt&&tgt.kind===kind&&S.player.scene===tgt.scene);}
export function openFunctionalNpc(p){const kind=p.kind==='shop'?'shopItem':p.kind;
 const shopMap={shopItem:['🏪 進入商店',()=>openItemShop('buy')],shopEquip:['🏪 進入商店',()=>openEquipShop('buy')],
  forge:['🔨 進入鍛造',()=>openForge('upgrade')],squad:['👥 進入編隊',()=>openSquad()],
  gate:['🌀 進入傳送',()=>openGate()],argo:['🗞️ 情報委託 / 購買情報',()=>openArgoIntel()]};
 const sm=shopMap[kind];if(!sm)return false;
 logMsg('npc',npcLines[kind]||npcLines.shopItem||'');
 const _story=findStoryScriptForProp(p);
 return openNpcHub(kind,{hasQuest:npcHasQuest(kind),shopLabel:sm[0],onShop:sm[1],hasStory:!!_story,storyLabel:_story?'📖 劇情《'+_story.title+'》':null,onStory:_story?()=>playStoryScript(_story.id,p):null,
  onQuest:()=>{if(tutorialInteract(p))return;if(questInteract(p))return;
   openStoryModal('任務','目前沒有與我相關的未完成任務。需要補給或裝備的話，隨時歡迎。',
    [{label:'🏪 '+sm[0].replace(/^[^ ]+ /,''),fn:sm[1]},{label:'返回',fn:()=>openFunctionalNpc(p)}],kind);}});}
export function openBlackSwordsman(p){const chat=()=>openStoryModal('黑衣劍士','黑衣劍士：「跟緊我的劍。活下來，我們再談以後的事。」<br>隊長：「攻略組必須團結——我不會讓任何人白白送死。」<br>黑衣劍士：「情報我會分享，練功點也一樣。準備好就接下任務吧。」',
 [{label:'✨ 接取任務',fn:()=>{if(!questInteract(p))openBlackSwordsman(p);}}],'BLACK_SWORDSMAN',
 {commission:{name:'黑衣劍士的委託',objective:'與黑衣劍士確認當前主線任務（無相關任務時返回選單）',reward:'主線劇情推進／夥伴情報'}});
 return openNpcHub('BLACK_SWORDSMAN',{hasQuest:npcHasQuest('questBlack'),shopLabel:'💬 聊天 / 情報',
  greeting:'黑衣劍士：「跟緊我的劍。活下來，我們再談以後的事。」',
  onShop:chat,onQuest:()=>{if(questInteract(p))return;chat();}});}
export function interact(){if(S.player.dead||S.paused)return false;const sorted=[...S.map.props].sort((a,b)=>dist(S.player,a)-dist(S.player,b));for(const p of sorted){const _range=(p.kind==='questSilica'||p.kind==='storyRapier')?2.2:1.6;if(dist(S.player,p)<_range&&hasLOS(S.player,p)){
  if(p.kind==='portal'){logMsg('npc','中央轉移門：選擇要傳送的樓層。');openGate();}else if(['shop','shopItem','shopEquip','forge','squad','gate','argo'].includes(p.kind)){openFunctionalNpc(p);}else if(tutorialInteract(p)){/* Q0 教學對話已處理 */}else if(questInteract(p)){/* 主線任務對話已處理 */}
  else if(tryStoryScript(p)){/* 9-1 劇情節點（任務優先，劇情次之） */}else if(p.kind&&p.kind.startsWith('bond_')){openBondStory(p.bondCharId);}
  else if(p.sideQuestId){openSideQuest(p.sideQuestId);}
  else if(p.kind==='questPaladin'){logMsg('npc','聖騎士團長：「盾的意義，是守護身後的人。」');S.bannerColor=null;S.banner='聖騎士團長：「把背後交給我的盾吧。」';S.bannerT=2.5;}
  else if(p.kind==='storyRapier'){const _near=S.monsters.filter(m=>m.hp>0&&dist(p,m)<6);
   if(_near.length){S.bannerColor='#ff5c5c';S.banner='閃光細劍使：「先清光周圍的怪物（剩 '+_near.length+' 隻），再來救我！」';S.bannerT=3;logMsg('npc','受困的閃光細劍使：先清光周圍怪物！');}
   else{const ev=NPC_CONFIG.EVENT_NPCS.STORY_UNLOCK_RAPIER;S.player.rapierMet=true;for(const line of ev.dialogue)logMsg('npc',ev.name+'：'+line);
    const already=(S.player.unlockedChars||[]).includes('FLASH_RAPIER');const bossDone=!!(S.player.bossCleared&&S.player.bossCleared[2]);
    showPanel('<h2>'+ev.name+'</h2>'+ev.dialogue.map(d=>'<p>'+d+'</p>').join('')+(already?'<p>（已是你的隊友）</p>':bossDone?'<button id="storyYes">邀請組隊（解鎖 閃光細劍使）</button>':'<p>討伐第 2 層領主後，閃光細劍使將正式加入小隊。</p>')+'<button data-close="1">離開</button>');
    const yb=document.getElementById('storyYes');if(yb)yb.onclick=()=>{closePanel();unlockChar('FLASH_RAPIER','第2層迷宮救援');};
    document.querySelector('[data-close]').onclick=closePanel;save(true);}}
  else if(p.kind==='questSilica'){if(questInteract(p)){/* 主線已處理 */}
   else{const _done=!!(S.player.bossCleared&&S.player.bossCleared[8]);const already=(S.player.unlockedChars||[]).includes('SILICA_TAMER');
    openStoryModal('馴獸使少女','馴獸使少女：「嗚……小龍受傷了，我一個人走不出雪原。」<br>隊長：「跟著我。討伐寒冰女王之後，你就正式入隊。」',
     [already?{label:'（已是你的隊友）',fn:()=>{}}:_done?{label:'邀請組隊（解鎖 馴獸使少女）',fn:()=>unlockChar('SILICA_TAMER','雪原營地救援')}:{label:'知道了，繼續攻略',fn:()=>{}}],'BEAST_TAMER');}}
  else if(p.kind==='storyAxe'||p.kind==='storyElf'){const ev=p.kind==='storyRapier'?NPC_CONFIG.EVENT_NPCS.STORY_UNLOCK_RAPIER:p.kind==='storyAxe'?NPC_CONFIG.EVENT_NPCS.STORY_UNLOCK_AXE:NPC_CONFIG.EVENT_NPCS.STORY_UNLOCK_ELF;for(const line of ev.dialogue)logMsg('npc',ev.name+'：'+line);const already=(S.player.unlockedChars||[]).includes(ev.rewardAction.charId);showPanel('<h2>'+ev.name+'</h2>'+ev.dialogue.map(d=>'<p>'+d+'</p>').join('')+(already?'<p>（已是你的隊友）</p>':'<button id="storyYes">邀請組隊（解鎖 '+CHARACTER_ROSTER[ev.rewardAction.charId].name+'）</button>')+'<button data-close="1">離開</button>');const yb=document.getElementById('storyYes');if(yb)yb.onclick=()=>{closePanel();unlockChar(ev.rewardAction.charId,ev.name+' 加入隊伍');};document.querySelector('[data-close]').onclick=closePanel;}
  else if(p.kind==='questBlack'){openBlackSwordsman(p);}
  else if(p.kind==='questElf9'){logMsg('npc','黑精靈騎士：「精靈戰爭的終點就在前方，攻略者。」');S.bannerColor=null;S.banner='黑精靈騎士：「精靈戰爭的終點就在前方。」';S.bannerT=2.5;}
  else if(p.kind==='exit'){const _now=Date.now();if(S._exitLockUntil&&_now<S._exitLockUntil)return true;S._exitLockUntil=_now+900;requestFloor(S.player.floor);}
  else if(p.kind==='town')enterScene('TOWN');
  else if(p.kind==='lab')enterScene('LABYRINTH');
  else if(p.kind==='field')enterScene('FIELD',null,{spawn:'labEntrance'});
  else if(p.kind==='quest'){const bc=S.player.bossCleared||{};const tf=Array.from({length:20},(_,i)=>i+1).find(f=>!bc[f]);S.bannerColor=null;S.banner=tf?'任務：擊敗第 '+tf+' 層領主「'+BOSS_CONFIG[tf].name+'」'+(tf<20?'，解鎖第 '+(tf+1)+' 層':'，完成最終決戰、獲得《艾恩葛朗特解放者》稱號') :'任務完成：艾恩葛朗特解放！《艾恩葛朗特解放者》自由探索、打寶強化或重刷領主';S.bannerT=2.5;}
  else if(p.kind==='lost'&&S.player.lost){addItem(S.player.lost.itemId,1);S.bannerColor=null;S.banner='撿回 '+ITEM_CONFIG[S.player.lost.itemId].name;S.bannerT=2;S.player.lost=null;S.map.props=S.map.props.filter(q=>q!==p);save();}
  return true;}}
 if(S.map.chest&&!S.map.chest.opened&&dist(S.player,S.map.chest)<1.4){S.map.chest.opened=true;S.player.chestOpened=S.player.chestOpened||{};if(S.player.chestOpened[S.player.floor]){S.bannerColor=null;S.banner='寶箱已開過';S.bannerT=1.5;return true;}S.player.chestOpened[S.player.floor]=true;achBump('chests',1);
  if(S.map.chest.mimic){const _pool=Object.values(MONSTER_CONFIG).filter(c=>c.floor===S.player.floor&&(c.zone==='DUNGEON'||c.zone==='BOTH'));const _base=_pool.find(c=>c.isElite)||_pool[0];
   if(_base){const _mc=JSON.parse(JSON.stringify(_base));_mc.id='MIMIC_CHEST';_mc.name='迷宮擬態寶箱怪';_mc.isElite=true;_mc.color='#c9932e';_mc.stats.maxHp=Math.round(_base.stats.maxHp*1.2);
    const _mm=makeMonster(_mc,S.map.chest.x,S.map.chest.y);_mm.isMimic=true;S.monsters.push(_mm);}
   S.bannerColor='#ff5c5c';S.banner='⚠ 寶箱是擬態怪！迷宮擬態寶箱怪現身！';S.bannerT=3.5;logMsg('monster','寶箱擬態怪現身（12% 機率）');save(true);return true;}
  const col=150*S.player.floor;S.player.col+=col;addItem('POTION_HP_SMALL',2);
  S.bannerColor=null;S.banner='寶箱！柯爾 +'+col+'、藥水 x2';S.bannerT=2.5;save();return true;}
 if(S.map.bossDoor&&dist(S.player,S.map.bossDoor)<1.6){const _req=bossReqLevel(S.player.floor);
  if(!S.godMode&&S.player.level<_req){S.bannerColor='#ff3b30';S.banner='【戰力不足】需達到 Lv.'+_req+' 才可挑戰本層領主！';S.bannerT=3.5;logMsg('system','【戰力不足】需達到 Lv.'+_req+' 才可挑戰本層領主！（目前 Lv'+S.player.level+'）');
   showPanel('<h2 class="warn">【戰力不足】需達到 Lv.'+_req+' 才可挑戰本層領主！</h2><p>目前等級 Lv'+S.player.level+'，領主前哨大門鎖定。先練功升級再來挑戰（GM 無敵模式可無視）。</p><button data-close="1">離開</button>');
   document.querySelector('[data-close]').onclick=closePanel;return true;}
  showPanel('<h2 class="warn">樓層領主之門</h2><p>'+argoIntelText(S.player.floor)+'</p><p>'+BOSS_CONFIG[S.player.floor].name+' 就在門後。最低挑戰等級 Lv'+_req+'（目前 Lv'+S.player.level+'），備妥藥水；轉移水晶在 Boss 房內禁用。死亡後果：'+(CONFIG.FLOOR_RULES[S.player.floor]==='SAFE'?'零損失滿血回城':CONFIG.FLOOR_RULES[S.player.floor]==='DROP_EQUIP'?'隨機掉一件穿戴裝備（可重返撿回一次，訓練劍保底）':'主控角色永久陣亡（原創新手不永久陣亡，復活水晶可救）')+'。</p><button id="bossYes">推開大門</button><button id="bossNo">再準備一下</button>');
  document.getElementById('bossYes').onclick=()=>{closePanel();enterScene('BOSS');};
 document.querySelector('[data-close]').onclick=closePanel;return true;}
 if(pickupNearestDrop())return true; // 8-3：靠近掉落按 E 拾取（無 NPC/寶箱/領主門互動時）
 return false;}
export function pickupNearestDrop(range){if(!S.player||S.player.dead)return false;const r=range||2.6;
 let best=null,bd=1e9;for(const d of S.groundDrops){if(d.scene!==S.player.scene||d.floor!==S.player.floor)continue;const dd=dist(S.player,d);if(dd<r&&dd<bd){bd=dd;best=d;}}
 if(!best)return false;addItem(best.itemId,best.n);logMsg('drop','獲得 '+ITEM_CONFIG[best.itemId].name+' x'+best.n);
 floater(S.player,'獲得 '+ITEM_CONFIG[best.itemId].name+' x'+best.n,'#ffd76a');
 S.groundDrops=S.groundDrops.filter(x=>x!==best);save();return true;}

// ===== 8-1 夥伴羈絆線與支線 =====
export function ensureBondState(){const p=S.player;if(!p)return;p.bondStories=(p.bondStories&&typeof p.bondStories==='object')?p.bondStories:{};
 for(const s of CHARACTER_STORIES)if(!p.bondStories[s.charId])p.bondStories[s.charId]={act:0,done:false};return p.bondStories;}
export function bondDone(charId){ensureBondState();return !!(S.player.bondStories[charId]&&S.player.bondStories[charId].done);}
export function openBondStory(charId){ensureBondState();const story=CHARACTER_STORIES.find(s=>s.charId===charId);if(!story)return false;
 const st=S.player.bondStories[charId];
 if(st.done){openStoryModal(story.name,'💞《'+story.title+'》已完成。'+story.rewardDesc+'。',[{label:'離開',fn:()=>{}}]);return true;}
 if(!story.requiredLeaders.includes(S.player.leaderId)){const chat=story.casualChats[Math.floor(Math.random()*story.casualChats.length)];
  openStoryModal(story.name,chat+'<br><small>（羈絆《'+story.title+'》需以 '+story.requiredLeaders.map(id=>CHARACTER_ROSTER[id].name).join(' 或 ')+' 為主控隊長對話推進，目前第 '+(st.act+1)+'/3 幕）</small>',[{label:'離開',fn:()=>{}}]);return true;}
 const act=story.acts[st.act];st.act++;
 if(st.act>=3){st.done=true;logMsg('system','羈絆完成《'+story.title+'》：'+story.rewardDesc);SoundSynth.playLevelUp();}
 openStoryModal(story.name+' 💞《'+story.title+'》第 '+st.act+'/3 幕',act.join('<br>')+(st.done?'<br><b>✨ '+story.rewardDesc+'</b>':''),
  [{label:st.done?'完成羈絆':'繼續',fn:()=>{}}]);save(true);return true;}
export function sideQuestAvailable(q){if(!q)return false;if(q.requireBoss&&!(S.player.bossCleared&&S.player.bossCleared[q.requireBoss]))return false;return true;}
// ===== 9-2 9 角故事線接取/續接（不卡主線）=====
export function ensureStoryLineState(){const p=S.player;if(!p)return{};p.storyLines=(p.storyLines&&typeof p.storyLines==='object'&&!Array.isArray(p.storyLines))?p.storyLines:{};return p.storyLines;}
export function storyLineAvailable(seg){if(!seg||!S.player)return false;ensureStoryLineState();
 if(S.player.storyLines[seg.id])return false;
 if((S.player.unlocked||1)<seg.floor)return false;
 if(seg.requireBoss&&!(S.player.bossCleared&&S.player.bossCleared[seg.requireBoss]))return false;
 if(seg.requireTeam&&!ensureTeamState())return false;
 const prev=CHARACTER_STORY_LINES.filter(s=>s.charId===seg.charId&&s.id!==seg.id);
 const idx=CHARACTER_STORY_LINES.filter(s=>s.charId===seg.charId).indexOf(seg);
 if(idx>0&&!S.player.storyLines[CHARACTER_STORY_LINES.filter(s=>s.charId===seg.charId)[idx-1].id])return false;
 return true;}
export function storyLineLockReason(seg){ensureStoryLineState();
 if(S.player.storyLines[seg.id])return '已完成';
 if((S.player.unlocked||1)<seg.floor)return '需解鎖第 '+seg.floor+' 層';
 if(seg.requireBoss&&!(S.player.bossCleared&&S.player.bossCleared[seg.requireBoss]))return '需通關第 '+seg.requireBoss+' 層';
 if(seg.requireTeam&&!ensureTeamState())return '需 F3 黑貓團後組隊開放';
 return '需完成前一段故事線';}
export function openStoryLine(id){const seg=CHARACTER_STORY_LINES.find(s=>s.id===id);if(!seg)return false;
 if(!storyLineAvailable(seg)){S.bannerColor=null;S.banner='🔒 故事線《'+seg.title+'》：'+storyLineLockReason(seg);S.bannerT=3;return false;}
 const c=CHARACTER_ROSTER[seg.charId];
 openStoryModal(c.name+' 📖《'+seg.title+'》',seg.lines.join('<br>'),
  [{label:'完成故事線',fn:()=>{ensureStoryLineState();S.player.storyLines[seg.id]=true;logMsg('system','故事線完成《'+seg.title+'》');save(true);}}],seg.charId,{lines:seg.lines});
 return true;}
// ===== 9-2 紀念章掉落/保底/兌換 =====
export function ensureMedalState(){const p=S.player;if(!p)return{};p.medalPity=(p.medalPity&&typeof p.medalPity==='object'&&!Array.isArray(p.medalPity))?p.medalPity:{};return p.medalPity;}
export function medalStatus(floor){const cfg=MEDAL_CONFIG[floor];ensureMedalState();
 return {floor:floor,owned:(S.player.bag[cfg.itemId]||0)>0,count:S.player.bag[cfg.itemId]||0,rate:cfg.rate,pity:S.player.medalPity[floor]||0,pityMax:cfg.pity,exchangeCol:cfg.exchangeCol,name:cfg.name};}
export function medalOnEliteKill(cfg,scene){if(!cfg||!cfg.isElite||cfg.isBoss)return false;const f=cfg.floor;if(!MEDAL_CONFIG[f])return false;
 ensureMedalState();const mc=MEDAL_CONFIG[f];
 if((S.player.bag[mc.itemId]||0)>0){S.player.medalPity[f]=0;return false;}
 S.player.medalPity[f]=(S.player.medalPity[f]||0)+1;
 const pityHit=S.player.medalPity[f]>=mc.pity;
 if(pityHit||Math.random()<mc.rate){addItem(mc.itemId,1);S.player.medalPity[f]=0;
  S.bannerColor='#ffd76a';S.banner='🏅 紀念章入手：'+mc.name+(pityHit?'（累計保底）':'（菁英掉落）');S.bannerT=4;
  logMsg('drop','紀念章：'+mc.name+(pityHit?'（累計 '+mc.pity+' 擊保底）':'（掉率 '+Math.round(mc.rate*100)+'%）'));save(true);return true;}
 return false;}
export function exchangeMedal(floor){const cfg=MEDAL_CONFIG[floor];if(!cfg)return false;
 if((S.player.bag[cfg.itemId]||0)>0){S.bannerColor=null;S.banner='已持有 '+cfg.name;S.bannerT=2;return false;}
 if(S.player.col<cfg.exchangeCol){S.bannerColor='#ff7b7b';S.banner='兌換 '+cfg.name+' 需 '+cfg.exchangeCol+' Col（持有 '+S.player.col+'）';S.bannerT=3;return false;}
 S.player.col-=cfg.exchangeCol;addItem(cfg.itemId,1);ensureMedalState();S.player.medalPity[floor]=0;
 S.bannerColor='#ffd76a';S.banner='🏅 兌換入手：'+cfg.name;S.bannerT=3.5;logMsg('drop','手冊兌換紀念章：'+cfg.name+'（-'+cfg.exchangeCol+' Col）');save(true);return true;}
export function ensureSideState(){const p=S.player;if(!p)return;p.sideQuests=(p.sideQuests&&typeof p.sideQuests==='object')?p.sideQuests:{};
 for(const q of SIDE_QUESTS)if(!p.sideQuests[q.id])p.sideQuests[q.id]={state:'available'};return p.sideQuests;}
export function openSideQuest(id){ensureSideState();const q=SIDE_QUESTS.find(x=>x.id===id);if(!q)return false;const st=S.player.sideQuests[id];
 if(!sideQuestAvailable(q)){openStoryModal(q.npcName,'🔒《'+q.title+'》尚未開放：需通關第 '+q.requireBoss+' 層後再來。',[{label:'離開',fn:()=>{}}]);return true;}
 const have=S.player.bag[q.objective.id]||0;
 if(st.state==='done'){openStoryModal(q.npcName,'🎣《'+q.title+'》已完成，謝謝你，攻略者。',[{label:'離開',fn:()=>{}}]);return true;}
 if(st.state==='available'){openStoryModal(q.npcName,'🎣《'+q.title+'》<br>'+q.desc+'<br>目標：'+q.objective.label,
  [{label:'接取支線',fn:()=>{st.state='active';logMsg('system','接取支線《'+q.title+'》');save(true);}},{label:'離開',fn:()=>{}}]);return true;}
 if(have>=q.objective.n){addItem(q.objective.id,-q.objective.n);st.state='done';S.player.col+=q.rewardCol;addItem(q.rewardItem,1);achOnQuestDone(q);
  SoundSynth.playLevelUp();logMsg('system','支線《'+q.title+'》完成：+'+q.rewardCol+' Col、'+ITEM_CONFIG[q.rewardItem].name);
  openStoryModal(q.npcName,'🎣《'+q.title+'》完成！獎勵 '+q.rewardCol+' Col＋'+ITEM_CONFIG[q.rewardItem].name+'。',[{label:'收下獎勵',fn:()=>{}}]);save(true);return true;}
 openStoryModal(q.npcName,'🎣《'+q.title+'》進行中：'+q.objective.label+'（目前 '+have+'/'+q.objective.n+'）',[{label:'離開',fn:()=>{}}]);return true;}
// ===== 7-10 阿爾戈情報委託鏈 =====
// 每層委託：奇數層3階段（野外小怪5→指定素材持有2→迷宮菁英1），偶數層2階段（野外小怪5→迷宮菁英1）。
// 完成免費解鎖該層領主弱點/狂暴/精準掉率；300Col付費捷徑保留（不軟鎖）；舊存檔 argoIntel 已買層視為已解鎖。
export function ensureArgoState(){const p=S.player;if(!p)return;
 p.argoIntel=(p.argoIntel&&typeof p.argoIntel==='object'&&!Array.isArray(p.argoIntel))?p.argoIntel:{};
 p.argoQuests=(p.argoQuests&&typeof p.argoQuests==='object'&&!Array.isArray(p.argoQuests))?p.argoQuests:{};
 p.argoUnlockedFloors=Array.isArray(p.argoUnlockedFloors)?[...new Set(p.argoUnlockedFloors.map(f=>+f).filter(f=>f>=1&&f<=20))]:[];
 for(let f=1;f<=20;f++)if(p.argoIntel[f]&&!p.argoUnlockedFloors.includes(f))p.argoUnlockedFloors.push(f);
 for(const f of p.argoUnlockedFloors){p.argoIntel[f]=true;if(!p.argoQuests[f]||p.argoQuests[f].state!=='done')p.argoQuests[f]={state:'done',stage:argoStages(f).length,counts:(p.argoQuests[f]&&p.argoQuests[f].counts)||{field:0,elite:0}};}}
export function argoStages(floor){const mat=ARGO_QUEST_CONFIG.materialByFloor[floor];
 const st=[{type:'field',need:ARGO_QUEST_CONFIG.fieldKills,label:'清第 '+floor+' 層野外小怪 '+ARGO_QUEST_CONFIG.fieldKills+' 隻'}];
 if(floor%2===1)st.push({type:'collect',need:ARGO_QUEST_CONFIG.collectCount,itemId:mat,label:'收集 '+ITEM_CONFIG[mat].name+' x'+ARGO_QUEST_CONFIG.collectCount+'（持有即計、不消耗）'});
 st.push({type:'elite',need:ARGO_QUEST_CONFIG.eliteKills,label:'迷宮擊敗菁英怪 '+ARGO_QUEST_CONFIG.eliteKills+' 隻'});
 return st;}
export function argoUnlocked(floor){ensureArgoState();return S.player.argoUnlockedFloors.includes(+floor);}
export function bossDropText(floor){const d=BOSS_DROPS[floor];if(!d)return '';
 const pc=c=>Math.round(c*100)+'%';
 return '領主掉落：專屬【'+ITEM_CONFIG[d.signature.itemId].name+'】'+pc(d.signature.chance)+'／稀有材料【'+ITEM_CONFIG[d.rareMat.itemId].name+'】x'+d.rareMat.count+' '+pc(d.rareMat.chance)+'／S級稀有裝備【'+ITEM_CONFIG[d.sGear.itemId].name+'】'+pc(d.sGear.chance)+'（首通保底全給、重打擲機率）';}
export function argoStageProgress(floor){ensureArgoState();const q=S.player.argoQuests[floor];if(!q)return null;
 const stages=argoStages(floor),st=stages[q.stage];if(!st)return{done:true,label:'情報已解鎖'};
 let cur=0;if(st.type==='collect')cur=Math.min(st.need,S.player.bag[st.itemId]||0);else cur=Math.min(st.need,(q.counts&&q.counts[st.type])||0);
 return{stage:q.stage+1,total:stages.length,label:st.label,cur,need:st.need,done:false};}
export function argoAcceptQuest(floor){floor=+floor||S.player.floor;ensureArgoState();
 if(argoUnlocked(floor)){S.bannerColor=null;S.banner='第 '+floor+' 層情報已解鎖';S.bannerT=2;return false;}
 const q=S.player.argoQuests[floor];if(q&&q.state==='active')return false;
 S.player.argoQuests[floor]={state:'active',stage:0,counts:{field:0,elite:0}};
 logMsg('npc','情報販子．阿爾戈：接下第 '+floor+' 層情報委託——'+argoStages(floor).map(x=>x.label).join(' → '));
 S.bannerColor=null;S.banner='接下阿爾戈第 '+floor+' 層情報委託';S.bannerT=3;save(true);argoSync();return true;}
function _argoUnlock(floor,how){ensureArgoState();if(!S.player.argoUnlockedFloors.includes(floor))S.player.argoUnlockedFloors.push(floor);
 S.player.argoIntel[floor]=true;S.player.argoQuests[floor]={state:'done',stage:argoStages(floor).length,counts:(S.player.argoQuests[floor]&&S.player.argoQuests[floor].counts)||{field:0,elite:0}};
 S.bannerColor='#ffd76a';S.banner='🗞️ 第 '+floor+' 層領主情報解鎖！弱點/狂暴/精準掉率已公開（'+how+'）';S.bannerT=4;
 logMsg('npc',argoIntelText(floor));save(true);}
export function argoSync(){if(!S.player||!S.player.argoQuests)return false;ensureArgoState();let changed=false;
 for(let f=1;f<=20;f++){const q=S.player.argoQuests[f];if(!q||q.state!=='active')continue;
  const stages=argoStages(f);let guard=0;
  while(q.stage<stages.length&&guard++<5){const st=stages[q.stage];
   const cur=st.type==='collect'?(S.player.bag[st.itemId]||0):((q.counts&&q.counts[st.type])||0);
   if(cur>=st.need){q.stage++;changed=true;logMsg('system','阿爾戈委託（第 '+f+' 層）階段完成：'+st.label+(q.stage<stages.length?'，下一階段：'+stages[q.stage].label:''));}
   else break;}
  if(q.stage>=stages.length){_argoUnlock(f,'委託完成');changed=true;}}
 if(changed)save(true);return changed;}
export function argoOnKill(cfg,scene){if(!cfg||cfg.floor==null)return;ensureArgoState();const f=cfg.floor,q=S.player.argoQuests[f];
 if(!q||q.state!=='active')return;const st=argoStages(f)[q.stage];if(!st)return;
 q.counts=q.counts||{field:0,elite:0};
 if(st.type==='field'&&scene==='FIELD'&&!cfg.isElite)q.counts.field=(q.counts.field||0)+1;
 if(st.type==='elite'&&scene==='LABYRINTH'&&cfg.isElite)q.counts.elite=(q.counts.elite||0)+1;
 argoSync();}
export function argoIntelText(tf){const b=BOSS_CONFIG[tf];if(!b)return null;
 if(!argoUnlocked(tf))return '【阿爾戈情報】第 '+tf+' 層領主「'+b.name+'」弱點：？？？情報未解鎖／狂暴：？？？情報未解鎖／掉率：？？？情報未解鎖（找城鎮阿爾戈接情報委託免費解鎖，或300 Col購買）';
 const weak={1:'弱點：狂暴後改持野太刀，居合突進後有硬直，繞背輸出。',2:'弱點：內環重擊與外環震波交替，站位在內外環之間的安全帶。',3:'弱點：全屏審判有安全區，先看地面提示再輸出；毒霧圈勿久站。',4:'弱點：水柱噴發有地面預警圈，海浪推擠時貼近內環可減少位移；狂暴衝鋒後硬直。',5:'弱點：落石與地震波皆為範圍預警，保留閃避給砸地；幽靈小怪須用劍技打全額。',6:'弱點：布拉格冰火吐息交替，冰後必火、火後必冰，依序預判站位。',7:'弱點：納賈咆哮會暈眩，聽到蓄力立刻拉開距離；爪擊後繞背輸出。',8:'弱點：芙蕾雅追蹤冰錐會鎖定，保留閃避無敵幀躲；結冰減速時勿貪刀。',9:'弱點：雙子艾爾與諾亞須在 10 秒內先後擊殺，否則互復活（50% HP）；先壓低兩者血量再收尾。',10:'弱點：雷光櫻花劍氣風暴站內圈安全區；紅血極速拔刀前搖極短，貼身走位勿直線後退。'}[tf]||'弱點：觀察紅色預警範圍，狂暴後保留閃避。';
 return '【阿爾戈情報】第 '+tf+' 層領主「'+b.name+'」（'+b.title+'）HP '+b.stats.maxHp+'，血量剩 25%（約 '+Math.round(b.stats.maxHp*0.25)+'）進入狂暴：'+b.enrage.bannerText+' '+weak+' '+bossDropText(tf);}
export function argoPanelHeadHtml(){return '<div class="argoPanelHead"><img class="argoPanelPortrait" src="./assets/npcs/npc_argo.webp" alt="情報販子．阿爾戈" onerror="this.style.display=\'none\'"><div><h2>情報販子．阿爾戈</h2><p>喲，攻略者。情報可是要收費的喔——接委託免費，童叟無欺。</p></div></div>';}
export function buyArgoIntel(floor){const tf=+floor||S.player.floor;ensureArgoState();
 if(argoUnlocked(tf)){showPanel(argoPanelHeadHtml()+'<h2>情報販子．阿爾戈</h2><p>'+argoIntelText(tf)+'</p><p>（已解鎖情報，免費重看）</p><button data-close="1">離開</button>');document.querySelector('[data-close]').onclick=closePanel;return true;}
 if(S.player.col<ARGO_QUEST_CONFIG.price){S.bannerColor=null;S.banner='情報需 '+ARGO_QUEST_CONFIG.price+' Col，柯爾不足（或接委託免費解鎖）';S.bannerT=2.5;logMsg('npc','情報販子．阿爾戈：300 Col，少一枚都不行喔。接委託倒是免費。');return false;}
 S.player.col-=ARGO_QUEST_CONFIG.price;_argoUnlock(tf,'300 Col購買');
 showPanel(argoPanelHeadHtml()+'<h2>情報販子．阿爾戈</h2><p>'+argoIntelText(tf)+'</p><p>（已支付 300 Col，持有 '+S.player.col+' Col）</p><button data-close="1">離開</button>');document.querySelector('[data-close]').onclick=closePanel;return true;}
export function openArgoIntel(){ensureArgoState();argoSync();const tf=S.player.floor;
 const q=S.player.argoQuests[tf],prog=argoStageProgress(tf),unlocked=argoUnlocked(tf);
 let h=argoPanelHeadHtml()+'<h2>情報販子．阿爾戈</h2><p>喲，攻略者。本層（第 '+tf+' 層）領主情報：'+(unlocked?'已解鎖。':'？？？情報未解鎖——接委託免費解鎖，或300 Col直接買。')+'（持有 '+S.player.col+' Col）</p>';
 if(unlocked)h+='<p>'+argoIntelText(tf)+'</p>';
 else if(q&&q.state==='active'&&prog)h+='<p>委託進行中（階段 '+prog.stage+'/'+prog.total+'）：'+prog.label+'（'+prog.cur+'/'+prog.need+'）</p><p>全部階段：'+argoStages(tf).map(x=>x.label).join(' → ')+'</p>';
 else h+='<p>委託（'+argoStages(tf).length+'階段）：'+argoStages(tf).map(x=>x.label).join(' → ')+'</p><button id="argoAccept">📜 接取情報委託（免費）</button>';
 if(!unlocked)h+='<button id="argoBuy">購買情報（300 Col）</button>';
 h+='<h3>各層情報狀態</h3>';for(let f=1;f<=20;f++)h+='<p>第 '+f+' 層「'+BOSS_CONFIG[f].name+'」：'+(argoUnlocked(f)?bossDropText(f):'？？？情報未解鎖')+'</p>';
 h+='<button data-close="1">離開</button>';showPanel(h);
 const ab=document.getElementById('argoAccept');if(ab)ab.onclick=()=>{argoAcceptQuest(tf);openArgoIntel();};
 const bb=document.getElementById('argoBuy');if(bb)bb.onclick=()=>buyArgoIntel(tf);
 document.querySelector('[data-close]').onclick=closePanel;}
// 7-10 領主掉落擲骰：首通保底全給（專屬+稀有材料+S級），重打依精準機率擲骰。
export function rollBossDrops(floor,firstClear){const d=BOSS_DROPS[floor];if(!d)return[];
 const out=[];const roll=(e,count)=>{if(firstClear||Math.random()<e.chance)out.push({itemId:e.itemId,count:count||1,chance:e.chance});};
 roll(d.signature,1);roll(d.rareMat,d.rareMat.count);roll(d.sGear,1);return out;}
export function usePotion(){if(S.player.dead||S.paused||!S.player.bag.POTION_HP_SMALL||S.player.potionCd>0)return;
 if(S.partner&&S.partner.down){achBump('potions',1);achBump('partnerRescues',1);addItem('POTION_HP_SMALL',-1);S.player.potionCd=8;S.partner.down=false;S.partner.hp=Math.ceil(partnerMaxHp()*0.5);S.player._partnerHp=S.partner.hp;S.player._partnerDown=false;S.bannerColor='#7be495';S.banner=CHARACTER_ROSTER[S.partner.id].name+' 以回復藥水復活（50% HP）';S.bannerT=3;save(true);return;}addItem('POTION_HP_SMALL',-1);achBump('potions',1);S.player.hot=3;S.player.potionCd=8;save(true);floater(S.player,'回復藥水','#7be495');}
export function useCrystal(){if(S.player.dead||S.paused)return false;if(S.player.scene==='BOSS'){S.bannerColor=null;S.banner='Boss 房內禁用轉移水晶！';S.bannerT=2;return false;}
 if(!S.player.bag.CRYSTAL_TELEPORT)return false;addItem('CRYSTAL_TELEPORT',-1);enterScene('TOWN');return true;}
export function damagePlayer(dmg,src){if(S.godMode||S._revivePrompt)return;if(S.player.iframes>0||S.player.dead||S.player.scene==='TOWN')return;
 let real=Math.max(1,Math.round(dmg-playerDef()));if(S.player.buffShieldT>0)real=Math.max(1,Math.round(real*0.5));if(S.player.leaderId==='NOVICE'&&S.player.hp<maxHp()*0.3)real=Math.max(1,Math.round(real*0.8));S.player.hp=Math.max(0,S.player.hp-real);S.player.iframes=Math.max(S.player.iframes||0,0.35);if(S.player.hp>0)save(true);S.shake=0.25;floater(S.player,'-'+real,'#ff7b7b');
 if(S.player.hp<=0)onPlayerDeath();}
export function onPlayerDeath(){if(S.godMode){S.player.hp=maxHp();S.player.dead=false;return;}if(S.player.dead||S._revivePrompt)return;
 if((S.player.bag.REVIVE_CRYSTAL||0)>0&&!S._miracleUsedBattle){S._miracleUsedBattle=true;addItem('REVIVE_CRYSTAL',-1);S.player.hp=Math.ceil(maxHp()*MIRACLE_REVIVE.hpRatio);S.player.iframes=Math.max(S.player.iframes||0,2);S.player.poison=0;S.bannerColor=null;S.banner='奇跡復活水晶發動！以 20% HP 復活（剩 '+(S.player.bag.REVIVE_CRYSTAL||0)+' 顆，本場戰鬥已用上限）';S.bannerT=3.5;logMsg('system','奇跡復活水晶發動（20% HP，單場上限 1 次），免於死亡');floater(S.player,'REVIVE!','#ffd76a');achBump('miracleUses',1);save(true);return;}
 const rule=CONFIG.FLOOR_RULES[S.player.floor];
 if(rule==='PERMADEATH'&&S.player.leaderId!=='NOVICE'&&(S.player.bag.REVIVE_CRYSTAL_NORMAL||0)>0){
  S._revivePrompt=true;S.player.hp=0;S.player.iframes=999;S.paused=true;
  showPanel('<h2 class="warn">💀 '+leader().name+' HP 歸零！</h2><p>永久陣亡樓層：使用「一般復活水晶」（持有 x'+S.player.bag.REVIVE_CRYSTAL_NORMAL+'）可原地滿血復活；放棄則正式永久陣亡。</p><button id="reviveUse">使用一般復活水晶（滿血復活）</button><button id="reviveGiveUp">放棄（永久陣亡）</button>');
  document.getElementById('reviveUse').onclick=()=>{addItem('REVIVE_CRYSTAL_NORMAL',-1);S._revivePrompt=false;S.player.dead=false;S.player.hp=maxHp();S.player.iframes=2;S.player.poison=0;S.paused=false;document.getElementById('overlay').style.display='none';S.bannerColor='#7be495';S.banner='一般復活水晶發動！'+leader().name+' 滿血復活（剩 '+(S.player.bag.REVIVE_CRYSTAL_NORMAL||0)+' 顆）';S.bannerT=3.5;logMsg('system','一般復活水晶發動，滿血復活');floater(S.player,'REVIVE!','#ffd76a');save(true);};
  document.getElementById('reviveGiveUp').onclick=()=>{S._revivePrompt=false;document.getElementById('overlay').style.display='none';finalizeDeath();};
  return;}
 finalizeDeath();}
export function finalizeDeath(){const rule=CONFIG.FLOOR_RULES[S.player.floor];S.player.dead=true;window._allowStale=true;
 let deadCharName=null;if(rule==='PERMADEATH'&&S.player.leaderId!=='NOVICE'){deadCharName=leader().name;S.player.deadChars=S.player.deadChars||[];if(!S.player.deadChars.includes(S.player.leaderId))S.player.deadChars.push(S.player.leaderId);if(S.player.partnerId===S.player.leaderId)S.player.partnerId=null;S.player.leaderId='NOVICE';if(S.player.partnerId==='NOVICE')S.player.partnerId=null;if(S.partner&&S.partner.id!==S.player.partnerId)S.partner=null;}save(true);
 let lostName='（無裝備可掉）';S.player.lost=null;
 if(rule==='DROP_EQUIP'){const droppable=['WEAPON','ARMOR','ACCESSORY'].filter(s=>S.player.equip[s]&&!ITEM_CONFIG[S.player.equip[s]].undroppable);
  if(droppable.length){const slot=droppable[Math.floor(Math.random()*droppable.length)];const id=S.player.equip[slot];S.player.equip[slot]=null;
   S.player.lost={itemId:id,floor:S.player.floor,scene:S.player.scene==='BOSS'?'FIELD':S.player.scene,x:clamp(S.player.x,2,S.map.w-2),y:clamp(S.player.y,2,S.map.h-2)};lostName=ITEM_CONFIG[id].name;}
  if(!S.player.equip.WEAPON)S.player.equip.WEAPON='WPN_TRAINING_SWORD';}syncCharState();save(true);
 try{if(localStorage.getItem('sao_manual_save_v1'))save(true,true);}catch(e){}window._allowStale=false;
 const _deathSeq=S._panelSeq||0;const _showDeath=()=>{if(!S.player.dead)return;const _ov=document.getElementById('overlay');if((S._panelSeq||0)!==_deathSeq&&_ov&&_ov.style.display!=='none'){setTimeout(_showDeath,400);return;}S._deathPanelShown=true;if(rule==='SAFE'){showPanel('<h2>【第 '+S.player.floor+' 層新手保護生效】</h2><p>零損失返回城鎮，滿血回城。</p><button id="ok">返回城鎮</button>');
   document.getElementById('ok').onclick=()=>{closePanel();respawnTown();};}
  else if(rule==='DROP_EQUIP'){
   showPanel('<h2 class="gold">【第 '+S.player.floor+' 層懲罰】裝備遺失</h2><p>遺失了：'+lostName+(S.player.lost?'（死亡地點有遺失光點，可重返撿回一次）':'')+'</p>'+(S.player.equip.WEAPON==='WPN_TRAINING_SWORD'?'<p>回城已配發訓練用鐵劍，不會卡關。</p>':'')+'<button id="ok">返回城鎮</button>');
   document.getElementById('ok').onclick=()=>{closePanel();respawnTown();};}
  else{showPanel('<h2 class="warn">YOU ARE DEAD</h2><p>'+(deadCharName?deadCharName+' 在第 '+S.player.floor+' 層永久陣亡，已列入陣亡名單。主控切回原創新手。':'原創新手主角光環：重傷回城，不永久陣亡。')+'</p><button id="ok">返回城鎮</button>');
   document.getElementById('ok').onclick=()=>{closePanel();respawnTown();};}};setTimeout(_showDeath,900);}
export function respawnTown(){S._deathPanelShown=false;if(!S.player.equip.WEAPON)S.player.equip.WEAPON='WPN_TRAINING_SWORD';S.player.dead=false;S.paused=false;document.getElementById('overlay').style.display='none';S.player.hp=maxHp();S.player.poison=0;S.player.hot=0;enterScene('TOWN');}
export function spawnRabbit(x,y){const _ex=S.monsters.find(m=>m.cfg.id==='RAGOUT_RABBIT'&&m.hp>0);if(_ex)return _ex;x=clamp(x,2,S.map.w-2);y=clamp(y,2,S.map.h-2);if(S.map.walls&&S.map.walls[Math.floor(y)]&&S.map.walls[Math.floor(y)][Math.floor(x)]===1){let best=null,bd=1e9;for(let yy=0;yy<S.map.h;yy++)for(let xx=0;xx<S.map.w;xx++)if(S.map.walls[yy][xx]===0){const d=(xx+.5-x)**2+(yy+.5-y)**2;if(d<bd){bd=d;best={x:xx+.5,y:yy+.5};}}if(best){x=best.x;y=best.y;}}const r=makeMonster(RABBIT_CFG,x,y);r.isRabbit=true;r.fleeT=8;S.monsters.push(r);
 S.bannerColor=null;S.banner='✨ 稀有奇遇怪「雜燴兔」出現！8秒內用劍技追上牠';S.bannerT=3;return r;}
export function killMonster(m){S.player.kills++;const cfg=m.cfg;achOnKill(m);questOnKill(cfg.id);if(!m.isBoss&&!m.isRabbit)medalOnEliteKill(cfg,S.player.scene);if(!m.isBoss&&!m.isRabbit)argoOnKill(cfg,S.player.scene);
 if(m.isBoss){const _floorCfg=BOSS_CONFIG[S.player.floor]||cfg;
  // 6-3 雙子 Boss：一位倒下後另一位啟動 10 秒復活計時，逾時互復活（50% HP）；10 秒內雙殺才通關
  if(cfg.twinGroup){const _other=S.monsters.find(x=>x!==m&&x.isBoss&&x.cfg.twinGroup===cfg.twinGroup);
   if(_other&&_other.hp>0){_other._twinReviveT=10;_other._fallenTwin=m;S.bannerColor='#ff5c5c';S.banner='【雙子領主】'+cfg.name+' 倒下！10 秒內擊殺 '+_other.cfg.name+'，否則雙子互復活！';S.bannerT=4;logMsg('monster','雙子領主：10 秒內擊殺另一位，否則互復活');return;}
   if(_other)_other._twinReviveT=0;}
  S.player.bossCleared=S.player.bossCleared||{};const firstClear=!S.player.bossCleared[S.player.floor];S.player.bossCleared[S.player.floor]=true;ensureQuestState();updateQuestMarkers();
  const _bonus=_floorCfg.lastAttackBonus;S.player.col+=Math.round(_floorCfg.stats.colReward*(firstClear?1:0.25))+(firstClear?_bonus.bonusCol:0);if(firstClear)addItem(_bonus.itemId,1);const _drops=rollBossDrops(S.player.floor,firstClear).filter(_d=>!(firstClear&&(_d.itemId===_bonus.itemId||(S.player.floor===9&&_d.itemId==='WPN_HOLY_RAPIER'))));for(const _d of _drops){addItem(_d.itemId,_d.count);logMsg('drop','領主掉落：'+ITEM_CONFIG[_d.itemId].name+' x'+_d.count+(firstClear?'（首通保底）':'（掉率'+Math.round(_d.chance*100)+'%）'));}if(_drops.length)floater(S.player,'掉落：'+_drops.map(_d=>ITEM_CONFIG[_d.itemId].name).join('、'),'#ffd76a');gainExp(_floorCfg.stats.exp+(_floorCfg.twin?_floorCfg.twin.stats.exp:0));
  if(S.player.floor<CONFIG.PLAYABLE_FLOOR)S.player.unlocked=Math.max(S.player.unlocked,S.player.floor+1);
  if(S.player.floor===5&&firstClear&&!S.player.dualBlades){S.player.dualBlades=true;setTimeout(()=>{S.bannerColor=null;S.banner='【通關獎勵】黑衣劍士「雙刀流奧義」解鎖：T 奧義段數 8 → 12 段！';S.bannerT=5;logMsg('system','雙刀流奧義解鎖：黑衣劍士奧義 12 段');save(true);},2800);}
  if(S.player.floor===9&&firstClear){addItem('WPN_HOLY_RAPIER',1);setTimeout(()=>{S.bannerColor=null;S.banner='【通關獎勵】聖潔細劍入手！強化上限提升至 +15（其他武器 +10）';S.bannerT=5;logMsg('system','聖潔細劍入手，強化上限 +15');save(true);},2800);}
  if(S.player.floor===10&&firstClear){S.sakuraRainT=8;setTimeout(()=>{S.bannerColor=null;S.banner='紅袍神秘人再度現身：「上層試煉，開始了。」第 11 層已解鎖！';S.bannerT=6;logMsg('system','紅袍神秘人宣告上層試煉開始，第 11 層解鎖');save(true);},2800);}
  if(S.player.floor===17&&firstClear)setTimeout(()=>unlockChar('PALADIN','血盟騎士團試煉'),2600);
  if(S.player.floor===20&&firstClear){S.player.cleared=true;S.sakuraRainT=12;setTimeout(()=>{S.bannerColor=null;S.banner='🌸🎆 紅袍神秘人微笑宣告通關，世界恢復和平！回城結算最終主線';S.bannerT=7;logMsg('system','擊敗希茲克利夫，艾恩葛朗特解放');save(true);},2800);}
  const _unlockMap={1:'BLACK_SWORDSMAN',6:'AGIL_AXE',7:'KLEIN_KATANA',8:'SILICA_TAMER'};if(S.player.floor===2&&S.player.rapierMet&&firstClear)setTimeout(()=>unlockChar('FLASH_RAPIER','第2層迷宮救援＋討伐領主'),2600);
  if(_unlockMap[S.player.floor]&&firstClear)setTimeout(()=>unlockChar(_unlockMap[S.player.floor],'擊敗'+cfg.name+'後並肩作戰'),2600);
  if(S.player.floor===3&&firstClear){S.player.teamUnlocked=true;setTimeout(()=>{S.bannerColor='#7be495';S.banner='👥 黑貓團事件完成：組隊/Switch 正式開放！回城按P或編隊鈕編入搭檔（閃光細劍使 FLASH_RAPIER／重裝巨斧使 HEAVY_AXE）';S.bannerT=6;logMsg('system','F3 黑貓團後組隊/Switch 開放');save(true);},2800);}
   if(S.player.floor===1&&firstClear)logMsg('system','黑衣劍士「封弊者宣言」：沒錯，我就是封弊者。仇恨就衝著我來——你們，活下去！');
  S.bannerColor=null;S.banner=(S.player.floor===1&&firstClear?'【封弊者宣言】黑衣劍士把仇恨全攬到自己身上！擊敗 '+cfg.name+'，回城結算主線':S.player.floor>=CONFIG.PLAYABLE_FLOOR?'🌸🎆 艾恩葛朗特解放！擊敗 '+cfg.name+'，世界恢復和平！':('擊敗 '+cfg.name+'！'+(firstClear?'已解鎖第 '+(S.player.floor+1)+' 層，回城後由轉移門前往'+(S.player.floor===2?'；城鎮情報販子．阿爾戈已解鎖':''):'重刷獎勵已入帳')))+(firstClear?' 首殺獎勵：'+ITEM_CONFIG[_bonus.itemId].name+'＋'+_bonus.bonusCol+'柯爾已入包':'');S.bannerT=5;save(true);
  setTimeout(()=>{if(!S.player.dead&&S.player.scene==='BOSS')enterScene('TOWN');},2500);return;}
 const col=Math.round(cfg.stats.colMin+Math.random()*(cfg.stats.colMax-cfg.stats.colMin));S.player.col+=col;gainExp(cfg.stats.exp);
 floater(m,'EXP+'+cfg.stats.exp+' 柯爾+'+col,'#ffd76a');
 for(const l of (LOOT_TABLES[cfg.id]||cfg.lootTable||[]))if(Math.random()<l.chance){const n=l.min+Math.floor(Math.random()*(l.max-l.min+1));
  if(S.groundDrops.length<60)S.groundDrops.push({itemId:l.itemId,n,x:m.x+(Math.random()-.5),y:m.y+(Math.random()-.5),scene:S.player.scene,floor:S.player.floor});
  else addItem(l.itemId,n);if(rarityOf(l.itemId)==='gold')save(true);}
 if(cfg.id!=='RAGOUT_RABBIT'&&(S.player.scene==='FIELD'||S.player.scene==='LABYRINTH')&&!S.monsters.some(x=>x.cfg.id==='RAGOUT_RABBIT'&&x.hp>0)&&Math.random()<0.005)spawnRabbit(m.x+2,m.y); // 9-2-3 雜燴兔機率x0.1（5%->0.5%，全圖最多1隻不變）
 save();}
export function hitMonster(m,dmg,isSonic,kb,noCrit,finalHit){if(m.hp<=0)return;if(m.isBoss&&!noCrit)S.player._lastBossHit=S.time;let real=m.isRabbit?(isSonic?999:1):dmg,critHit=false;if(S.player._kleinFirstStrike&&!noCrit&&!m.isRabbit){S.player._kleinFirstStrike=false;critHit=true;real=Math.round(real*2.5);floater(m,'【極速居合】必暴2.5倍!','#ffd76a');}else if(!noCrit&&!m.isRabbit&&Math.random()<critRate()){critHit=true;real=Math.round(real*(S.player.equip.WEAPON==='WPN_KNIGHT_RAPIER'?1.75:1.5));floater(m,'暴擊!','#ffd76a');}
 if(m.cfg.passive&&m.cfg.passive.ghostReduction&&!isSonic)real=Math.max(1,Math.round(real*(1-m.cfg.passive.ghostReduction)));
 if(m.cfg.passive&&m.cfg.passive.frontBlockReduction&&!isSonic&&angDiff(Math.atan2(S.player.y-m.y,S.player.x-m.x),m.face)<Math.PI/4)real=Math.round(dmg*(1-m.cfg.passive.frontBlockReduction));
 m.hp-=real;m.flash=0.1;achOnHit(m,real);SoundSynth.playHit(critHit);if(finalHit||critHit||isSonic){const _vc2=S.player._vfxCfg;S.hitstopT=Math.max(S.hitstopT,isSonic&&_vc2?_vc2.hitstopSec:0.04);S.shake=Math.max(S.shake,isSonic&&_vc2?Math.min(0.3,_vc2.shakeIntensity/50):0.12);}floater(m,'-'+real,isSonic?'#7bc4ff':'#fff');
 if(!m.isBoss){const a=Math.atan2(m.y-S.player.y,m.x-S.player.x);const k=kb==null?Math.max(0.08,weaponType().knockback):kb;moveEntity(m,Math.cos(a)*k,Math.sin(a)*k);}
 if(m.hp<=0)killMonster(m);
 else if(m.isBoss&&!m.enraged&&m.hp<=m.cfg.stats.maxHp*0.25){m.enraged=true;S.bannerColor=null;S.banner=m.cfg.enrage.bannerText;S.bannerT=3.5;S.shake=0.5;}}
export function telegraphHit(m,sk){const d=dist(m,S.player),a=Math.atan2(S.player.y-m.y,S.player.x-m.x);
 if(sk.telegraphType==='CIRCLE')return d<=sk.telegraphRadius;
 if(sk.telegraphType==='CONE')return d<=sk.telegraphRadius&&angDiff(a,m.face)<=sk.telegraphAngle*Math.PI/360;
 if(sk.telegraphType==='LINE'){const along=Math.cos(a-m.face)*d,perp=Math.abs(Math.sin(a-m.face)*d);
  return along>0&&along<=sk.telegraphLength&&perp<=sk.telegraphWidth/2+1e-9;}
 if(sk.telegraphType==='RING')return d>sk.innerSafeRadius&&d<=sk.outerDangerRadius;
 if(sk.telegraphType==='FULL')return !(m.safeZone&&dist(S.player,m.safeZone)<=sk.safeZoneRadius);
 return false;}
export function updateMonster(m,dt){if(m.hp<=0)return;m.flash=Math.max(0,m.flash-dt);m.cd-=dt;
 if(m._twinReviveT>0){m._twinReviveT-=dt;if(m._twinReviveT<=0&&m._fallenTwin&&m._fallenTwin.hp<=0){const _f=m._fallenTwin;_f.hp=Math.round(_f.cfg.stats.maxHp*0.5);_f.enraged=false;_f.windup=null;_f.charge=null;_f.stunT=0;m._fallenTwin=null;S.bannerColor='#ff5c5c';S.banner='【雙子領主】'+_f.cfg.name+' 被雙子羈絆復活（50% HP）！';S.bannerT=4;logMsg('monster',_f.cfg.name+' 互復活（50% HP）');}}
 if(m.burnT>0){m.burnT-=dt;m.hp-=Math.max(1,Math.round(m.cfg.stats.maxHp*0.02))*dt*3;if(m.hp<=0){killMonster(m);return;}}
 if(!m.isBoss&&!m.isRabbit&&S.player&&dist(m,S.player)>18){m.sleeping=true;m.windup=null;m.charge=null;return;}m.sleeping=false; // 8-7-1 18格外休眠：跳過尋路/特效（領主/兔除外，燃燒DoT先結算）
 if(m.isRabbit){m.fleeT-=dt;if(m.fleeT<=0){m.hp=0;floater(m,'💨 雜燴兔逃走了','#ccc');logMsg('monster','雜燴兔逃走了……下次用劍技追上牠！');S.monsters=S.monsters.filter(x=>x!==m);return;}
  const a=Math.atan2(m.y-S.player.y,m.x-S.player.x);
  for(const off of[0,1.05,-1.05,2.1,-2.1,3.14]){const ox=m.x,oy=m.y,aa=a+off;if(!walkable(m.x+Math.cos(aa)*0.5,m.y+Math.sin(aa)*0.5))continue;moveEntity(m,Math.cos(aa)*m.cfg.stats.moveSpeed*SPEED_MULT*dt,Math.sin(aa)*m.cfg.stats.moveSpeed*SPEED_MULT*dt);if(Math.hypot(m.x-ox,m.y-oy)>=m.cfg.stats.moveSpeed*SPEED_MULT*dt*0.3)break;}
  return;}
 if(m.charge){const c=m.charge;c.t-=dt;moveEntity(m,c.dx*13.5*dt,c.dy*13.5*dt);
  if(!c.hit&&dist(m,S.player)<0.9){c.hit=true;damagePlayer(m.cfg.svda.str*3*c.sk.dmgMultiplier,m);}if(S.partner&&!c.hitP&&dist(m,S.partner)<0.9){c.hitP=true;damagePartner(m.cfg.svda.str*3*c.sk.dmgMultiplier);}
  if(c.t<=0){m.charge=null;if(c.sk.postRecoveryStun)m.stunT=c.sk.postRecoveryStun;}return;}
 if(m.stunT>0){m.stunT-=dt;return;}
 if(m.cfg.id==='RED_AMBUSHER'&&m.hp<m.cfg.stats.maxHp*0.4&&(m._potions||0)<2&&(m._potionCd||0)<=0){m._potions=(m._potions||0)+1;m._potionCd=6;m.hp=Math.min(m.cfg.stats.maxHp,m.hp+m.cfg.stats.maxHp*0.25);floater(m,'🧪 紅名伏擊者喝藥水（'+m._potions+'/2）','#7be495');logMsg('monster','紅名伏擊者喝下回復藥水（剩 '+(2-m._potions)+' 瓶）');}
 if(m._potionCd>0)m._potionCd-=dt;
 const d=dist(m,S.player),skills=m.isBoss?(m.enraged?m.cfg.enrage.skills:m.cfg.normal.skills):m.cfg.skills;
 for(const k in m.cds)m.cds[k]-=dt;
 if(m.windup){m.windup.t-=dt;if(m.windup.t<=0){const sk=m.windup.sk;m.windup=null;m.cds[sk.id]=sk.cooldown;
   if(m.cfg.alternateElements&&sk.element)m._elem=sk.element==='ICE'?'FIRE':'ICE';
   if(sk.effect==='SELF_DESTRUCT'){if(telegraphHit(m,sk))damagePlayer(m.cfg.svda.str*3*sk.dmgMultiplier,m);floater(m,'💥 機關自爆！','#ff9a3d');logMsg('monster','機關自爆人偶自爆了！');m.hp=0;m.windup=null;return;}
   else if(sk.effect==='HOMING_ICE'){if(dist(m,S.player)<=9){damagePlayer(m.cfg.svda.str*3*sk.dmgMultiplier,m);if(!S.godMode&&!(S.player.iframes>0)){S.player.slowT=Math.max(S.player.slowT||0,2.5);floater(S.player,'❄ 追蹤冰錐命中！結冰減速','#a8d8f0');}}}
   else if(sk.effect==='SUMMON'){for(let i=0;i<2;i++)S.monsters.push(makeMonster(MONSTER_CONFIG.SLIME,m.x+1-i*2,m.y+1));}
   else if(sk.effect==='CHARGE'){const a=m.face;m.charge={dx:Math.cos(a),dy:Math.sin(a),t:sk.telegraphLength/13.5,sk,hit:false};}
   else if(sk.effect==='TELEPORT_BEHIND'){m.x=S.player.x-Math.cos(S.player.face)*1;m.y=S.player.y-Math.sin(S.player.face)*1;m.face=S.player.face;
    if(dist(m,S.player)<1.8)damagePlayer(m.cfg.svda.str*3*sk.dmgMultiplier,m);}
   else{if(S.partner&&partnerInTelegraph(m,sk))damagePartner(m.cfg.svda.str*3*sk.dmgMultiplier);
    if(telegraphHit(m,sk)){damagePlayer(m.cfg.svda.str*3*sk.dmgMultiplier,m);
    if(!(S.player.iframes>0)&&!S.godMode){if(sk.effect==='POISON')S.player.poison=5;if(sk.effect==='BURN'){S.player.poison=Math.max(S.player.poison||0,4);floater(S.player,'🔥 灼燒！','#ff9a3d');}if(sk.effect==='FREEZE'){S.player.slowT=Math.max(S.player.slowT||0,2.5);floater(S.player,'❄ 結冰減速！','#a8d8f0');}if(sk.effect==='ROAR'){S.player.stun=Math.max(S.player.stun,1.1);floater(S.player,'🦁 咆哮暈眩！','#ffd76a');}if(sk.effect==='STUN'&&!(S.player.leaderId==='HEAVY_AXE'&&S.player.state!=='idle'&&S.player.leaderId!=='AGIL_AXE'))S.player.stun=Math.max(S.player.stun,0.8);
    if(sk.effect==='KNOCKBACK'||sk.effect==='WAVE'||sk.effect==='QUAKE'||sk.effect==='PILLAR'||sk.effect==='ROCKFALL'){const a=Math.atan2(S.player.y-m.y,S.player.x-m.x);const kb2=sk.effect==='WAVE'?2.2:sk.effect==='QUAKE'?1.8:sk.effect==='KNOCKBACK'?1.2:0.8;moveEntity(S.player,Math.cos(a)*kb2,Math.sin(a)*kb2);if(sk.effect==='QUAKE')S.player.stun=Math.max(S.player.stun,0.7);if(sk.effect==='PILLAR'||sk.effect==='ROCKFALL')S.shake=Math.max(S.shake,0.45);}
    if(sk.effect==='PULL'){const a=Math.atan2(m.y-S.player.y,m.x-S.player.x);moveEntity(S.player,Math.cos(a)*2.2,Math.sin(a)*2.2);floater(S.player,'被長舌拉近!','#a8e063');}}}}
   if(sk.postRecoveryStun&&sk.effect!=='CHARGE')m.stunT=sk.postRecoveryStun;}return;}
 const aggro=m.isBoss?99:m.cfg.aiRanges.aggroRadius;
 if(d<aggro&&S.player.scene!=='TOWN'){const tgt=(S.player.tauntT>0&&S.partner&&!S.partner.down)?S.partner:S.player;m.face=Math.atan2(tgt.y-m.y,tgt.x-m.x);
  const _pool=(m.isBoss&&m.cfg.alternateElements)?skills.filter(s=>!s.element||s.element===(m._elem||'ICE')):skills;const sk=_pool.find(s=>d<=s.triggerRange&&(m.cds[s.id]||0)<=0);
  if(sk){if(sk.id==='SAVAGE_CHARGE')logMsg('monster','狂暴野豬刨著地面，準備衝鋒！');m.windup={sk,t:sk.windupTime};if(sk.telegraphType==='FULL')m.safeZone={x:2+Math.random()*(S.map.w-4),y:2+Math.random()*(S.map.h-4)};return;}
  const pref=m.cfg.aiRanges&&m.cfg.aiRanges.preferredCombatDist;
  const speed=m.cfg.stats.moveSpeed*SPEED_MULT*(m.enraged?(m.cfg.enrage.speedMultiplier||1):1);
  if(pref&&d<pref-0.5){if(dist(m,m.home)>=m.cfg.aiRanges.leashRadius*0.8){const od=m.orbitDir||(m.orbitDir=(m.home.x+m.home.y)%2<1?1:-1);moveEntity(m,-Math.sin(m.face)*od*speed*dt,Math.cos(m.face)*od*speed*dt);}else moveEntity(m,-Math.cos(m.face)*speed*dt,-Math.sin(m.face)*speed*dt);}
  else if(d>(skills[0]?Math.min(skills[0].triggerRange,2):1.2)){const _ox=m.x,_oy=m.y;moveEntity(m,Math.cos(m.face)*speed*dt,Math.sin(m.face)*speed*dt);if(m.isBoss&&Math.hypot(m.x-_ox,m.y-_oy)<speed*dt*0.3)moveEntity(m,-Math.sin(m.face)*speed*dt,Math.cos(m.face)*speed*dt);}
  if(!m.isBoss&&dist(m,m.home)>m.cfg.aiRanges.leashRadius){const ha=Math.atan2(m.home.y-m.y,m.home.x-m.x);moveEntity(m,Math.cos(ha)*speed*dt,Math.sin(ha)*speed*dt);m.hp=Math.min(m.cfg.stats.maxHp,m.hp+m.cfg.stats.maxHp*0.02*dt);}
 }else{m.t-=dt;if(m.t<=0){m.t=1+Math.random()*2;const r=m.cfg.aiRanges?m.cfg.aiRanges.roamRadius:2;
   m.tx=m.home.x+(Math.random()*2-1)*r;m.ty=m.home.y+(Math.random()*2-1)*r;}
  const dd=Math.hypot(m.tx-m.x,m.ty-m.y);if(dd>0.2){m.face=Math.atan2(m.ty-m.y,m.tx-m.x);
   moveEntity(m,Math.cos(m.face)*m.cfg.stats.moveSpeed*SPEED_MULT*0.4*dt,Math.sin(m.face)*m.cfg.stats.moveSpeed*SPEED_MULT*0.4*dt);}}}
export function tryDodge(){if(S.paused||S.player.dead)return;if(S.player.dodgeCd>0||S.player.state!=='idle'||S.player.stun>0)return;
 S.player.state='dodge';SoundSynth.playDodge();if(signatureActive('FLASH_RAPIER')){floater(S.player,'【閃光流星】傷害光影!','#ff8ab0');for(const m of[...S.monsters])if(m.hp>0&&dist(S.player,m)<=2.2&&hasLOS(S.player,m))hitMonster(m,Math.round(playerAtk()*0.3),true,0,true);}spawnSkillVfx({trailColor:VFX_CONFIG.SYSTEM_VFX.DODGE_AFTERIMAGE.color,coreColor:'#00E5FF',hitstopSec:0.04,shakeIntensity:6});S.player.t=0.22;S.player.iframes=0.3;S.player.dodgeCd=0.9;
 let dx=((keys['d']||keys['arrowright'])?1:0)-((keys['a']||keys['arrowleft'])?1:0)+joyVec.x,dy=((keys['s']||keys['arrowdown'])?1:0)-((keys['w']||keys['arrowup'])?1:0)+joyVec.y;
 if(!dx&&!dy){dx=Math.cos(S.player.face);dy=Math.sin(S.player.face);const iso0={x:dx,y:dy};S.player.dodgeDir=iso0;return;}
 const iso=screenToWorld(dx,dy*2),l=Math.hypot(iso.x,iso.y)||1;S.player.dodgeDir={x:iso.x/l,y:iso.y/l};}
export function trySprint(){if(S.paused||S.player.dead)return false;if(S.player.scene==='TOWN')return true;if((S.player.sprintCd||0)>0||S.player.stun>0)return false;S.player.sprintT=1.0;S.player.sprintCd=3.0;SoundSynth.playDodge();floater(S.player,'疾跑!','#4dd0e1');return true;}
export function aimNearest(){let best=null,bd=3.5;for(const m of S.monsters){if(m.hp<=0||!hasLOS(S.player,m))continue;const d=dist(S.player,m);if(d<=bd){bd=d;best=m;}}if(!best)for(const q of(S.map.props||[])){if(q.kind!=='dummy')continue;const d=dist(S.player,q);if(d<=bd){bd=d;best=q;}}if(best)S.player.face=Math.atan2(best.y-S.player.y,best.x-S.player.x);return best;}
export function tryAttack(keyboard){if(S.player.atkCd>0||S.player.state!=='idle'||S.player.stun>0)return;
 const wt=weaponType();S.player.atkCd=wt.atkCd;SoundSynth.playSlash();if(keyboard)aimNearest();else{const mw=mouseWorld();S.player.face=Math.atan2(mw.y-S.player.y,mw.x-S.player.x);}S.player.swing=0.18;S.player.swingKind='atk';
 for(const m of[...S.monsters]){if(m.hp>0&&dist(S.player,m)<=wt.range+1e-9&&hasLOS(S.player,m)&&angDiff(Math.atan2(m.y-S.player.y,m.x-S.player.x),S.player.face)<=wt.angle+1e-9){
  hitMonster(m,Math.round(playerAtk()*(wt.normalCoef||1)),false);
  if(S.player.leaderId==='FLASH_RAPIER'&&m.hp>0&&Math.random()<0.20)hitMonster(m,Math.round(playerAtk()*0.5),false);}}
 for(const d of dummiesInArc(wt.range,wt.angle)){hitDummy(d,Math.round(playerAtk()*(wt.normalCoef||1)),false);
  if(S.player.leaderId==='FLASH_RAPIER'&&Math.random()<0.20)hitDummy(d,Math.round(playerAtk()*0.5),false);}
 if(signatureActive('HEAVY_AXE')&&Math.random()<0.30){floater(S.player,'【大地粉碎】範圍震波!','#e8c98a');spawnSkillVfx({trailColor:'#e8c98a',coreColor:'#fff2d8',hitstopSec:0.03,shakeIntensity:8,shape:'SPIN_RING_360'});for(const m of[...S.monsters])if(m.hp>0&&dist(S.player,m)<=2.6&&hasLOS(S.player,m))hitMonster(m,Math.round(playerAtk()*0.5),true,0.4,true);}}
export function trySonic(keyboard){achBump('skillUses',1);if(S.player.state!=='idle'||S.player.stun>0||(S.player.skill1Cd||0)>0)return;S.player.skill1Cd=weaponType().skill1.cd*((S.player.leaderId==='KLEIN_KATANA'&&bondDone('KLEIN_KATANA'))?0.9:1);
 if(keyboard)aimNearest();else{const mw=mouseWorld();S.player.face=Math.atan2(mw.y-S.player.y,mw.x-S.player.x);}
 S.player.swingKind='atk';SoundSynth.playSkill();spawnSkillVfx(vfxForSkill(1));S.player.state='sonicWindup';S.player.t=weaponType().skill1.windup;S.player.sonicHits=new Set();}
export function trySkill2(keyboard){achBump('skillUses',1);if(S.player.state!=='idle'||S.player.stun>0||(S.player.skill2Cd||0)>0)return false;
 const sk=weaponType().skill2;S.player.skill2Cd=sk.cd;SoundSynth.playSkill();if(keyboard)aimNearest();spawnSkillVfx(vfxForSkill(2));S.player.swing=0.3;S.player.swingKind='skill2';S.player.state='sonicStun';S.player.t=getComputedStats().recovery;
 floater(S.player,sk.name+'!','#ffd76a');
 for(let h=0;h<sk.hits;h++)for(const m of[...S.monsters]){if(m.hp>0&&dist(S.player,m)<=sk.range+1e-9&&hasLOS(S.player,m)&&angDiff(Math.atan2(m.y-S.player.y,m.x-S.player.x),S.player.face)<=sk.angle+1e-9){
  hitMonster(m,Math.round(playerAtk()*sk.mult*skillDamageMult()),true,h===sk.hits-1?weaponType().knockback:0,false,h===sk.hits-1);if(sk.stun&&!m.isBoss)m.stunT=Math.max(m.stunT||0,sk.stun);}}
 for(let h=0;h<sk.hits;h++)for(const d of dummiesInArc(sk.range,sk.angle))hitDummy(d,Math.round(playerAtk()*sk.mult*skillDamageMult()),true);
 return true;}
export function updatePlayer(dt){const _dtR=Math.min(Math.max(+dt||0,0),0.25); // 9-2-3 全時段慢回血：每秒maxHp*0.1%（戰鬥/debuff不中斷，dt clamp防切分頁跳血）
 if(!S.player.dead&&S.player.hp>0&&isFinite(S.player.hp)){const _mh=maxHp();if(isFinite(_mh)&&_mh>0)S.player.hp=Math.min(_mh,S.player.hp+_mh*0.001*_dtR);}
 if(S.partner&&!S.partner.down&&S.partner.hp>0&&isFinite(S.partner.hp)){const _pm=partnerMaxHp();if(isFinite(_pm)&&_pm>0)S.partner.hp=Math.min(_pm,S.partner.hp+_pm*0.001*_dtR);}
 S.player.slowT=Math.max(0,(S.player.slowT||0)-dt);
 for(const q of(S.map.props||[]))if(q.kind==='dummy'&&q.wobbleT>0)q.wobbleT=Math.max(0,q.wobbleT-dt);
 updateTraps(dt);
 /* 8-1 Bug修復：迷宮樓梯不再踩到自動傳送，改為靠近按 E 互動（interact 的 field 分支） */if(S.godMode){S.player.hp=maxHp();S.player.poison=0;S.player.stun=0;S.player.slowT=0;if(S.partner&&!S.partner.down)S.partner.hp=partnerMaxHp();}if(S.player.scene!=='TOWN')S.player.sprintT=Math.max(0,(S.player.sprintT||0)-dt);S.player.sprintCd=Math.max(0,(S.player.sprintCd||0)-dt);S.player.powerT=Math.max(0,(S.player.powerT||0)-dt);for(const tr of S.sprintTrail)tr.t+=dt;S.sprintTrail=S.sprintTrail.filter(tr=>tr.t<0.45);S.player.switchCd=Math.max(0,(S.player.switchCd||0)-dt);S.player.ultCd=Math.max(0,(S.player.ultCd||0)-dt);S.player.buffAtkT=Math.max(0,(S.player.buffAtkT||0)-dt);S.player.buffCritT=Math.max(0,(S.player.buffCritT||0)-dt);S.player.buffShieldT=Math.max(0,(S.player.buffShieldT||0)-dt);S.player.buffAllT=Math.max(0,(S.player.buffAllT||0)-dt);S.player.tauntT=Math.max(0,(S.player.tauntT||0)-dt);updatePartner(dt);S.player.skill1Cd=Math.max(0,(S.player.skill1Cd||0)-dt);S.player.skill2Cd=Math.max(0,(S.player.skill2Cd||0)-dt);S.player.atkCd-=dt;S.player.dodgeCd-=dt;S.player.potionCd=Math.max(0,(S.player.potionCd||0)-dt);S.player.iframes-=dt;S.player.swing=Math.max(0,(S.player.swing||0)-dt);
 for(const d of[...S.groundDrops]){if(!S.player.dead&&d.scene===S.player.scene&&d.floor===S.player.floor&&dist(S.player,d)<3&&dist(S.player,d)>=1.2){const a=Math.atan2(S.player.y-d.y,S.player.x-d.x);d.x+=Math.cos(a)*6*dt;d.y+=Math.sin(a)*6*dt;}if(!S.player.dead&&d.scene===S.player.scene&&d.floor===S.player.floor&&dist(S.player,d)<1.2){
  addItem(d.itemId,d.n);logMsg('drop','獲得 '+ITEM_CONFIG[d.itemId].name+' x'+d.n);floater(S.player,'獲得 '+ITEM_CONFIG[d.itemId].name+' x'+d.n,rarityOf(d.itemId)==='gold'?'#ffd76a':rarityOf(d.itemId)==='blue'?'#7bc4ff':'#fff');
  S.groundDrops=S.groundDrops.filter(x=>x!==d);save();}}
 if(signatureActive('SILICA_TAMER')&&!S.player.dead&&S.player.scene!=='TOWN'){S._pinaRegenT=(S._pinaRegenT||0)+dt;if(S._pinaRegenT>=5){S._pinaRegenT=0;if(S.player.hp<maxHp()){const _h=Math.max(1,Math.round(maxHp()*0.02));S.player.hp=Math.min(maxHp(),S.player.hp+_h);floater(S.player,'【畢娜的祝福】+'+_h,'#7be495');}}}
 argoSync();
 if(S.player.poison>0&&!S.godMode&&!S.player.dead&&S.player.scene!=='TOWN'){S.player.poison-=dt;S.player.hp=Math.max(0,S.player.hp-maxHp()*0.04*dt);if(S.player.hp<=0)onPlayerDeath();}
 if(S.player.hot>0){S.player.hot-=dt;S.player.hp=Math.min(maxHp(),S.player.hp+maxHp()*0.5/3*dt);}
 if(S.player.dead)return;
 if(S.player.stun>0){S.player.stun-=dt;return;}
 if(S.player.state==='dodge'){S.player.t-=dt;moveEntity(S.player,S.player.dodgeDir.x*7*dt,S.player.dodgeDir.y*7*dt);
  if(S.player.t<=0)S.player.state='idle';return;}
 if(S.player.state==='sonicWindup'){S.player.t-=dt;if(S.player.t<=0){S.player.state='sonicDash';S.player.t=weaponType().skill1.dashTime;S.player.dashTotal=S.player.t;}return;}
 if(S.player.state==='sonicDash'){S.player.t-=dt;S.player.z=Math.sin(((S.player.dashTotal||0.2)-S.player.t)/(S.player.dashTotal||0.2)*Math.PI)*0.7;
  moveEntity(S.player,Math.cos(S.player.face)*weaponType().skill1.speed*dt,Math.sin(S.player.face)*weaponType().skill1.speed*dt);
  for(const m of S.monsters)if(m.hp>0&&dist(S.player,m)<=(weaponType().skill1.aoe?2.2:1.2)&&hasLOS(S.player,m)&&!S.player.sonicHits.has(m)){S.player.sonicHits.add(m);hitMonster(m,Math.round(playerAtk()*weaponType().skill1.mult*skillDamageMult()),true,null,false,true);}
   for(const d of(S.map.props||[]))if(d.kind==='dummy'&&dist(S.player,d)<=(weaponType().skill1.aoe?2.2:1.2)&&!S.player.sonicHits.has(d)){S.player.sonicHits.add(d);hitDummy(d,Math.round(playerAtk()*weaponType().skill1.mult*skillDamageMult()),true);}
  if(S.player.t<=0){S.player.z=0;S.player.state='sonicStun';S.player.t=getComputedStats().recovery;}return;}
 if(S.player.state==='sonicStun'){S.player.t-=dt;if(S.player.t<=0)S.player.state='idle';return;}
 let sx=((keys['d']||keys['arrowright'])?1:0)-((keys['a']||keys['arrowleft'])?1:0)+joyVec.x,sy=((keys['s']||keys['arrowdown'])?1:0)-((keys['w']||keys['arrowup'])?1:0)+joyVec.y;
 if(Math.abs(sx)+Math.abs(sy)>0.15){if(S.autoPath)cancelAutoPath('manual');}
 else if(S.autoPath){S.iceVel.x=0;S.iceVel.y=0;updateAutoPath(dt);return;}
 const _sp=getComputedStats().moveSpeed*((S.player.sprintT>0||S.player.scene==='TOWN')?2.0:1); // 9-2-3 城鎮常駐疾跑（不需Shift、不耗體力，離城自動還原）
 const _ice=S.player.scene==='FIELD'&&!!(FLOOR_THEMES[S.player.floor]&&FLOOR_THEMES[S.player.floor].iceSlide);
 if(_ice){ // 6-7 第 8 層冰面微滑行慣性：速度平滑趨近目標、放開後滑行衰減（上限不超速，moveEntity 保證不穿牆）
  let tx=0,ty=0;
  if(sx||sy){const iso=screenToWorld(sx,sy*2),l=Math.hypot(iso.x,iso.y)||1;tx=iso.x/l*_sp;ty=iso.y/l*_sp;S.player.face=Math.atan2(iso.y,iso.x);
   if(S.player.sprintT>0){S.sprintTrail.push({x:S.player.x,y:S.player.y,t:0});if(S.sprintTrail.length>24)S.sprintTrail.shift();}}
  const k=Math.min(1,dt*((sx||sy)?4.2:3.6));S.iceVel.x+=(tx-S.iceVel.x)*k;S.iceVel.y+=(ty-S.iceVel.y)*k;
  const _vl=Math.hypot(S.iceVel.x,S.iceVel.y),_cap=_sp*1.05;
  if(_vl>_cap){S.iceVel.x*=_cap/_vl;S.iceVel.y*=_cap/_vl;}
  if(_vl<0.04&&!(sx||sy)){S.iceVel.x=0;S.iceVel.y=0;}
  else moveEntity(S.player,S.iceVel.x*dt,S.iceVel.y*dt);}
 else{S.iceVel.x=0;S.iceVel.y=0;
  if(sx||sy){const iso=screenToWorld(sx,sy*2),l=Math.hypot(iso.x,iso.y),sp=_sp;if(S.player.sprintT>0){S.sprintTrail.push({x:S.player.x,y:S.player.y,t:0});if(S.sprintTrail.length>24)S.sprintTrail.shift();}
   moveEntity(S.player,iso.x/l*sp*dt,iso.y/l*sp*dt);S.player.face=Math.atan2(iso.y,iso.x);}}}

// ===== 6-3 GM 功能（DV 面板，iloveMTK 解鎖後顯示；GodMode 純執行期狀態不寫存檔）=====
export function gmFullClear(){const p=S.player;ensureQuestState();for(const q of MAIN_QUESTS){p.mainQuests[q.floor]={state:'done',counts:{}};}p.unlocked=CONFIG.MAX_FLOOR;p.bossCleared=p.bossCleared||{};
 for(let f=1;f<=CONFIG.MAX_FLOOR;f++)p.bossCleared[f]=true;
 p.cleared=true;p.dualBlades=true;p.title='前線攻略組英雄';ensureArgoState();for(let f=1;f<=20;f++){if(!p.argoUnlockedFloors.includes(f))p.argoUnlockedFloors.push(f);p.argoIntel[f]=true;p.argoQuests[f]={state:'done',stage:argoStages(f).length,counts:{field:99,elite:99}};}for(const cid in SIGNATURE_GEAR)addItem(SIGNATURE_GEAR[cid].itemId,1);
 p.unlockedChars=Object.keys(CHARACTER_ROSTER);p.deadChars=[];p.teamUnlocked=true;
 p.level=Math.max(p.level,50);p.freePoints=(p.freePoints||0)+100;
 addItem('WPN_HOLY_RAPIER',1);addItem('WPN_YOKAI_KATANA',1);addItem('ARMOR_SAKURA_HAORI',1);addItem('ACC_SAKURA_CREST',1);
 p.equip.WEAPON='WPN_HOLY_RAPIER';p.equip.ARMOR='ARMOR_SAKURA_HAORI';p.equip.ACCESSORY='ACC_SAKURA_CREST';
 p.upgrades=p.upgrades||{};p.upgrades.WPN_HOLY_RAPIER=15;p.upgrades.WPN_YOKAI_KATANA=10;
 addItem('ORE_MITHRIL',999);addItem('ORE_STEEL',999);addItem('ORE_IRON',999);addItem('PROTECT_STONE',99);addItem('POTION_HP_SMALL',99);addItem('CRYSTAL_TELEPORT',99);addItem('REVIVE_CRYSTAL',9);
 p.col+=999999;p.hp=maxHp();if(S.partner){S.partner.hp=partnerMaxHp();S.partner.down=false;}
 S.bannerColor=null;S.banner='🏆 GM 一鍵假設全破關：1~20 傳送門、全角色（'+Object.keys(CHARACTER_ROSTER).length+' 位）、頂級神裝與大量礦石已發放';S.bannerT=5;
 logMsg('gm','🏆 一鍵假設全破關完成');save(true);return true;}
export function toggleGodMode(){S.godMode=!S.godMode;
 if(S.godMode){S.player.hp=maxHp();S.player.poison=0;S.player.stun=0;S.player.slowT=0;if(S.partner){S.partner.hp=partnerMaxHp();S.partner.down=false;}}
 S.bannerColor=null;S.banner=S.godMode?'🛡️ 無敵模式 ON：主角+搭檔鎖血霸體、免疫傷害與異常（不寫存檔）':'🛡️ 無敵模式 OFF';S.bannerT=3.5;
 logMsg('gm','🛡️ 無敵模式 '+(S.godMode?'ON':'OFF'));return S.godMode;}
export function gmKillAll(){let killed=0,enraged=0;
 for(const m of[...S.monsters]){if(m.hp<=0)continue;
  if(m.isBoss){const cap=Math.round(m.cfg.stats.maxHp*0.25);if(m.hp>cap)m.hp=cap;if(!m.enraged){m.enraged=true;enraged++;}floater(m,'⚡ 狂暴！','#ff5c5c');}
  else{hitMonster(m,9999999,true,0,true);killed++;}}
 S.bannerColor=null;S.banner='⚡ 秒殺全場：清空小怪 '+killed+' 隻'+(enraged?'，領主打入狂暴（25% HP）':'');S.bannerT=4;
 logMsg('gm','⚡ 秒殺全場：小怪 '+killed+' 隻'+(enraged?'、領主狂暴':''));save(true);return{killed,enraged};}

// ===== 6-4 主線劇情任務系統（MAIN_QUESTS 狀態機）=====
// ===== 6-7（Build 3-5）故事型多步驟主線任務 =====
// 狀態機：available（[!] 接取）→ active（依 steps 推進：TALK_TO_NPC 對話 / COMBAT 實戰 / BOSS 領主）→ ready（[★] 回報結算）→ done。
// 存檔：mainQuests[floor]={state,step,counts:{'步驟:目標':n},rewarded,_v:2}；舊存檔（無 step）依 counts 遷移，已完成不倒退、進行中保留進度。
export function questSteps(q){return q.steps||[];}
export function currentStep(q){if(!q)return null;const st=S.player.mainQuests[q.floor];if(!st||st.state!=='active')return null;return questSteps(q)[st.step]||null;}
function _stepObjDone(q,si){const s=questSteps(q)[si];if(!s)return true;return s.objectives.every((o,oi)=>questObjectiveProgress(q,o,oi,si)>=questObjectiveTarget(o));}
export function questObjectiveProgress(q,o,i,si){const st=S.player.mainQuests[q.floor];const key=(si==null?st.step:si)+':'+i;
 if(o.type==='TALK_TO_NPC')return Math.min(1,(st.counts&&st.counts[key])||0);
 if(o.type==='kill'||o.type==='upgrade')return Math.min(o.n,(st.counts&&st.counts[key])||0);
 if(o.type==='collect')return Math.min(o.n,S.player.bag[o.id]||0);
 if(o.type==='boss')return (S.player.bossCleared&&S.player.bossCleared[o.floor])?1:0;
 return 0;}
export function questObjectiveTarget(o){return (o.type==='boss'||o.type==='TALK_TO_NPC')?1:o.n;}
export function questObjectivesDone(q){return questSteps(q).every((s,si)=>_stepObjDone(q,si));}
export function questStepText(q){const st=S.player.mainQuests[q.floor];const s=currentStep(q);
 if(!s)return questProgressText(q);
 const prog=s.objectives.map((o,oi)=>o.label+' ('+questObjectiveProgress(q,o,oi,st.step)+'/'+questObjectiveTarget(o)+')').join('、');
 return '步驟 '+(st.step+1)+'/'+questSteps(q).length+'【'+s.title+'】'+prog;}
export function questProgressText(q){const st=S.player.mainQuests[q.floor];
 if(st.state==='ready')return '目標完成，回去找「'+(q.returnName||q.npcName)+'」回報領獎';
 if(st.state==='done')return '主線已完成';
 if(st.state==='active')return questStepText(q);
 return '尋找「'+q.npcName+'」接取任務';}
// 推進：當前步驟目標達成時自動前進（對話步驟須經 questInteract 標記）；最後一步完成→ready。回傳是否推進。
export function syncQuestProgress(q,notify){const st=S.player.mainQuests[q.floor];if(!st||st.state!=='active')return false;
 const _syncCid=()=>{const _cs=currentStep(q);st.chapterId=_cs?_cs.id:null;};
 // 已討伐該層領主（偷跑/舊存檔）直接進入結算，不軟鎖死
 if(S.player.bossCleared&&S.player.bossCleared[q.floor]){st.step=questSteps(q).length;st.state='ready';
  if(notify){S.bannerColor='#3ddc5a';S.banner='【主線】《'+q.title+'》領主已討伐，回去找 '+(q.returnName||q.npcName)+' 結算！';S.bannerT=4;}
  _syncCid();updateQuestMarkers();return true;}
 let moved=false;const _doneSteps=[];
 while(st.step<questSteps(q).length&&_stepObjDone(q,st.step)){_doneSteps.push(questSteps(q)[st.step]);st.step++;moved=true;}
 if(moved&&notify)for(const _ds of _doneSteps)for(const _l of (_ds.completeDialogue||[]))logMsg('npc',_l); // 7-1：章節完成對白留存 NPC 頻道
 if(st.step>=questSteps(q).length){st.state='ready';moved=true;
  if(notify){S.bannerColor='#3ddc5a';S.banner='【主線】《'+q.title+'》目標完成，回去找 '+(q.returnName||q.npcName)+' 回報！';S.bannerT=4;logMsg('system','主線《'+q.title+'》可回報領獎');}}
 else if(moved&&notify){const s=currentStep(q);S.bannerColor='#ffd76a';S.banner='【主線推進】《'+q.title+'》步驟 '+(st.step+1)+'/'+questSteps(q).length+'【'+s.title+'】'+s.label;S.bannerT=4;logMsg('system','主線《'+q.title+'》推進至【'+s.title+'】');}
 _syncCid();if(moved){updateQuestMarkers();updatePatch6UI();save(true);}
 return moved;}
export function ensureQuestState(){const p=S.player;if(!p)return;p.mainQuests=(p.mainQuests&&typeof p.mainQuests==='object')?p.mainQuests:{};
 for(const q of MAIN_QUESTS){const cleared=!!(p.bossCleared&&p.bossCleared[q.floor]);let st=p.mainQuests[q.floor];
  if(!st){st=p.mainQuests[q.floor]={state:cleared?'ready':'available',step:cleared?questSteps(q).length:0,counts:{},rewarded:false,_v:q.floor<=5?3:q.floor<=10?4:5};}
  st.counts=(st.counts&&typeof st.counts==='object')?st.counts:{};
   if(q.floor>=11&&(st._v||0)<6){ // 9-2 遷移：F11-20 由 5 章擴充至 12 章，以舊章節 ID 對映（Qf_1~Qf_4 保留、舊領主 Qf_5→Qf_12）
    const _oldIds=['Q'+q.floor+'_1','Q'+q.floor+'_2','Q'+q.floor+'_3','Q'+q.floor+'_4','Q'+q.floor+'_5'];
    const _newIdx=id=>id==='Q'+q.floor+'_5'?11:questSteps(q).findIndex(s=>s.id===id);
    const _oldCounts=st.counts;st.counts={};
    for(const k of Object.keys(_oldCounts)){const _si=+k.split(':')[0],_oi=k.split(':')[1];const _ni=_newIdx(_oldIds[_si]);if(_ni>=0)st.counts[_ni+':'+_oi]=_oldCounts[k];}
    if(st.state==='done'){st.step=12;st.rewarded=true;}
    else if(st.state==='ready'||cleared){st.step=12;st.state='ready';}
    else if(st.state==='active'){const _doneOld=Math.min(5,Math.max(0,Math.floor(st.step)||0));
     for(let _oi2=0;_oi2<_doneOld;_oi2++){const _ni2=_newIdx(_oldIds[_oi2]);const _s2=questSteps(q)[_ni2];
      if(_s2)_s2.objectives.forEach((o,oi)=>{st.counts[_ni2+':'+oi]=(o.type==='TALK_TO_NPC'?1:(o.n||1));});}
     st.step=0;while(st.step<questSteps(q).length&&_stepObjDone(q,st.step))st.step++;
     if(st.step>=questSteps(q).length)st.state='ready';}
    else{st.step=0;st.state=cleared?'ready':'available';if(cleared)st.step=12;}
    st._v=6;}
   if(st.chapterId){const _ci=questSteps(q).findIndex(s=>s.id===st.chapterId);if(_ci>=0&&st.state==='active')st.step=_ci;}
  if(q.floor>=6&&q.floor<=10&&(st._v||0)<4&&st.step!=null){ // 7-2（Build 4-6）遷移：6~10 層擴充為 12 章，舊進度等比映射不回退、不軟鎖、獎勵不重發
   const _oldLen6={6:3,7:3,8:3,9:2,10:2}[q.floor]||3;
   if(st.state==='done'){st.step=12;st.rewarded=true;}
   else if(st.state==='ready'||cleared){st.step=12;st.state='ready';}
   else if(st.state==='active'){st.step=Math.max(0,Math.min(11,Math.round((st.step||0)/_oldLen6*12)));st.counts={};}
   else{st.step=0;st.state=cleared?'ready':'available';if(cleared)st.step=12;}
   st._v=4;}
  if(q.floor<=5&&(st._v||0)<3){ // 7-1（Build 4-5）遷移：1~5 層擴充為 12 章，舊進度等比映射不回退、不軟鎖、獎勵不重發
   const _oldLen={1:4,2:3,3:3,4:3,5:3}[q.floor]||3;
   if(st.state==='done'){st.step=12;st.rewarded=true;}
   else if(st.state==='ready'||cleared){st.step=12;st.state='ready';}
   else if(st.state==='active'){st.step=Math.max(0,Math.min(11,Math.round((st.step||0)/_oldLen*12)));st.counts={};}
   else{st.step=0;st.state=cleared?'ready':'available';if(cleared)st.step=12;}
   st._v=3;}
  if(st.step==null){ // 舊存檔遷移（Build 3-4 以前：counts 以彙總 objectives 索引）
   const old=st.counts;st.counts={};let ai=0;
   questSteps(q).forEach((s,si)=>s.objectives.forEach((o,oi)=>{if(o.type==='TALK_TO_NPC')return;
    if(old[ai]!=null)st.counts[si+':'+oi]=old[ai];ai++;}));
   if(st.state==='done'){st.step=questSteps(q).length;st.rewarded=true;}
   else if(st.state==='ready'||cleared){st.step=questSteps(q).length;st.state='ready';}
   else if(st.state==='active'){st.step=0;while(st.step<questSteps(q).length&&_stepObjDone(q,st.step))st.step++;
    if(st.step>=questSteps(q).length)st.state='ready';}
   else{st.step=0;st.state=cleared?'ready':'available';if(cleared)st.step=questSteps(q).length;}
   st._v=2;}
  st.step=Math.max(0,Math.min(questSteps(q).length,Math.floor(st.step)||0));
  if(st.state==='done'){st.step=questSteps(q).length;st.rewarded=true;}
  else if(st.state==='ready')st.step=questSteps(q).length;
  else if(st.state==='active')syncQuestProgress(q,false);
  else if(cleared){st.state='ready';st.step=questSteps(q).length;}
  {const _cs2=questSteps(q)[st.step];st.chapterId=(st.state==='active'&&_cs2)?_cs2.id:null;}}
 return p.mainQuests;}
export function currentQuest(){ensureQuestState();return MAIN_QUESTS.find(q=>S.player.mainQuests[q.floor].state!=='done')||null;}
function questBump(type,id){ensureQuestState();const q=currentQuest();if(!q)return;const st=S.player.mainQuests[q.floor];
 if(st.state!=='active')return;const s=currentStep(q);if(!s)return;let changed=false;
 s.objectives.forEach((o,oi)=>{if(o.type===type&&(!id||o.id===id)){const k=st.step+':'+oi;st.counts[k]=Math.min(o.n,(st.counts[k]||0)+1);changed=true;}});
 if(changed){if(!syncQuestProgress(q,true)){updateQuestMarkers();save(true);}}}
export function questOnKill(id){ // 7-1：收集型章節擊殺指定怪必掉任務材料（僅當前章節需要時），保證可完成不軟鎖
 ensureQuestState();const q=currentQuest();
 if(q&&S.player.mainQuests[q.floor].state==='active'){const s=currentStep(q);
  if(s)for(const o of s.objectives)if(o.type==='collect'&&o.from===id&&!String(o.id).startsWith('MEDAL_F')&&(S.player.bag[o.id]||0)<o.n){
   addItem(o.id,1);logMsg('drop','任務材料：'+ITEM_CONFIG[o.id].name+' ('+Math.min(o.n,S.player.bag[o.id])+'/'+o.n+')');}}
 ensureSideState();for(const _sq of SIDE_QUESTS){const _ss=S.player.sideQuests[_sq.id];
  if(_ss&&_ss.state==='active'&&_sq.objective.from===id&&(S.player.bag[_sq.objective.id]||0)<_sq.objective.n){addItem(_sq.objective.id,1);logMsg('drop','支線材料：'+ITEM_CONFIG[_sq.objective.id].name);}}
 questBump('kill',id);
 if(q)syncQuestProgress(q,true);}
export function questOnUpgrade(){questBump('upgrade',null);}

// ===== 8-7-1（10-3）任務目標怪判定＋A*自動尋路 =====
export function questMonsterTargetIds(){const ids=new Set();if(!S.player)return[];
 try{ensureQuestState();const q=currentQuest();
  if(q&&S.player.mainQuests[q.floor].state==='active'){const s=currentStep(q);
   if(s)s.objectives.forEach((o,oi)=>{if(questObjectiveProgress(q,o,oi)>=questObjectiveTarget(o))return;
    if(o.type==='kill'&&o.id)ids.add(o.id);if(o.type==='collect'&&o.from)ids.add(o.from);});}
  ensureArgoState();for(let f=1;f<=20;f++){const aq=S.player.argoQuests&&S.player.argoQuests[f];
   if(aq&&aq.state==='active'){const st=argoStages(f)[aq.stage];if(!st)continue;
    for(const c of Object.values(MONSTER_CONFIG)){if(c.floor!==f)continue;
     if(st.type==='field'&&(c.zone==='FIELD'||c.zone==='BOTH')&&!c.isElite)ids.add(c.id);
     if(st.type==='elite'&&(c.zone==='DUNGEON'||c.zone==='BOTH')&&c.isElite)ids.add(c.id);
     if(st.type==='collect'&&(c.zone==='FIELD'||c.zone==='BOTH'))ids.add(c.id);}}}
  ensureSideState();for(const sq of SIDE_QUESTS){const ss=S.player.sideQuests[sq.id];
   if(ss&&ss.state==='active'&&(S.player.bag[sq.objective.id]||0)<sq.objective.n&&sq.objective.from)ids.add(sq.objective.from);}
 }catch(e){}
 return[...ids];}
export function isQuestTargetMonster(m){if(!m||m.hp<=0||!m.cfg)return false;return questMonsterTargetIds().includes(m.cfg.id);}
// 9-1（10-3）P0：任務目標嚴格比對 targetType(npc/monster/portal/bossDoor)+targetId+floorId+scene。
// 傳送門僅能作為跨樓層「中繼點」(transit)，禁止當作 NPC 目標或其 fallback；附近判定以目標本體座標為準。
export function questGuideTarget(){if(!S.player)return null;
 const tut=tutorialQ0Step();if(tut)return{targetType:'npc',type:'npc',targetId:tut.kind,kind:tut.kind,scene:'TOWN',floorId:1,floor:1,label:tut.npcName||'任務NPC',mark:'!'};
 ensureQuestState();const q=currentQuest();
 if(q){const st=S.player.mainQuests[q.floor];
  if(st.state==='available')return{targetType:'npc',type:'npc',targetId:q.npcKind,kind:q.npcKind,scene:q.scene,floorId:q.floor,floor:q.floor,label:q.npcName,npcName:q.npcName,mark:'!'};
  if(st.state==='ready'){const rk=q.returnKind||q.npcKind;return{targetType:'npc',type:'npc',targetId:rk,kind:rk,scene:q.returnScene||q.scene,floorId:q.floor,floor:q.floor,label:q.returnName||q.npcName,npcName:q.returnName||q.npcName,mark:'★'};}
  if(st.state==='active'){const s=currentStep(q);
   if(s){const talkObj=s.objectives.find((o,oi)=>o.type==='TALK_TO_NPC'&&questObjectiveProgress(q,o,oi)<questObjectiveTarget(o));
    const npcId=talkObj?(talkObj.npcKind||s.npcKind):null; // 9-2-3 P0：僅未完成TALK_TO_NPC目標才導向NPC，禁以步驟npcKind猜測
    if(npcId)return{targetType:'npc',type:'npc',targetId:npcId,kind:npcId,scene:s.scene||(talkObj&&talkObj.scene)||'TOWN',floorId:q.floor,floor:q.floor,label:s.npcName||(talkObj&&talkObj.npcName)||q.npcName,npcName:(talkObj&&talkObj.npcName)||s.npcName||q.npcName,mark:'?'};
    const ids=[];let boss=false,upgrade=false;
    s.objectives.forEach((o,oi)=>{if(questObjectiveProgress(q,o,oi)>=questObjectiveTarget(o))return;
     if(o.type==='kill'&&o.id)ids.push(o.id);if(o.type==='collect'&&o.from)ids.push(o.from);
     if(o.type==='boss')boss=true;if(o.type==='upgrade')upgrade=true;});
    if(ids.length)return{targetType:'monster',type:'monster',targetId:ids[0],ids,scene:s.scene||'FIELD',floorId:q.floor,floor:q.floor,label:'任務目標怪'};
    if(boss)return{targetType:'bossDoor',type:'bossDoor',targetId:'bossDoor',scene:'LABYRINTH',floorId:q.floor,floor:q.floor,label:'領主大門'};
    if(upgrade)return{targetType:'npc',type:'npc',targetId:'forge',kind:'forge',scene:'TOWN',floorId:q.floor,floor:q.floor,label:'鍛造師．克勞德',mark:'?'};}}}
 ensureArgoState();for(let f=1;f<=20;f++){const aq=S.player.argoQuests&&S.player.argoQuests[f];
  if(aq&&aq.state==='active'){const st=argoStages(f)[aq.stage];
   if(st)return{targetType:'monster',type:'monster',targetId:(questMonsterTargetIds()[0]||null),ids:questMonsterTargetIds(),scene:st.type==='elite'?'LABYRINTH':'FIELD',floorId:f,floor:f,label:'阿爾戈情報委託'};}}
 ensureSideState();for(const sq of SIDE_QUESTS){const ss=S.player.sideQuests[sq.id];
  if(ss&&ss.state==='active')return{targetType:'monster',type:'monster',targetId:sq.objective.from,ids:[sq.objective.from],scene:'FIELD',floorId:sq.floor,floor:sq.floor,label:'支線《'+sq.title+'》'};}
 return null;}
function _autoObstacle(x,y,excludeKind){ // A*障礙：建築/攤位/工坊/熔爐/金柱/木樁/NPC（石柱/地標/牆/水由walkable處理）
 for(const d of(S.map.decor||[])){const r=(d.kind==='stall'||d.kind==='workshop'||d.kind==='building'||d.kind==='lakeHouse')?1.15:d.kind==='furnace'||d.kind==='goldPillar'?0.85:0;
  if(r&&Math.hypot(x-d.x,y-d.y)<r)return true;}
 for(const p of(S.map.props||[])){if(p.kind===excludeKind)continue;
  if(p.kind==='dummy'&&Math.hypot(x-p.x,y-p.y)<0.75)return true;
  if(p.kind&&p.kind!=='exit'&&p.kind!=='town'&&p.kind!=='lab'&&p.kind!=='portal'&&p.kind!=='lost'&&Math.hypot(x-p.x,y-p.y)<0.7)return true;}
 return false;}
export function autoWalkableCell(cx,cy,excludeKind){const x=cx+0.5,y=cy+0.5;
 return cx>=0&&cy>=0&&cx<S.map.w&&cy<S.map.h&&walkable(x,y)&&!_autoObstacle(x,y,excludeKind);}
export function findPathAStar(sx,sy,tx,ty,excludeKind){const W=S.map.w,H=S.map.h;
 const start={x:clamp(Math.floor(sx),0,W-1),y:clamp(Math.floor(sy),0,H-1)};
 let goal={x:clamp(Math.floor(tx),0,W-1),y:clamp(Math.floor(ty),0,H-1)};
 if(!autoWalkableCell(goal.x,goal.y,excludeKind)){let best=null,bd=1e9;
  for(let r=1;r<=4&&!best;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   const gx=goal.x+dx,gy=goal.y+dy;if(autoWalkableCell(gx,gy,excludeKind)){const d=dx*dx+dy*dy;if(d<bd){bd=d;best={x:gx,y:gy};}}}
  if(!best)return null;goal=best;}
 if(start.x===goal.x&&start.y===goal.y)return[{x:tx,y:ty}];
 const key=(x,y)=>y*W+x,open=[],gScore=new Map(),came=new Map(),closed=new Set();
 const h=(x,y)=>{const dx=Math.abs(x-goal.x),dy=Math.abs(y-goal.y);return Math.max(dx,dy)+0.4142*Math.min(dx,dy);};
 const push=node=>{open.push(node);let i=open.length-1;while(i>0){const p=(i-1)>>1;if(open[p].f<=open[i].f)break;[open[p],open[i]]=[open[i],open[p]];i=p;}};
 const pop=()=>{const top=open[0],last=open.pop();if(open.length){open[0]=last;let i=0;for(;;){let l=2*i+1,r=l+1,m=i;
   if(l<open.length&&open[l].f<open[m].f)m=l;if(r<open.length&&open[r].f<open[m].f)m=r;if(m===i)break;[open[m],open[i]]=[open[i],open[m]];i=m;}}return top;};
 gScore.set(key(start.x,start.y),0);push({x:start.x,y:start.y,f:h(start.x,start.y)});
 const dirs=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];
 while(open.length){const cur=pop(),ck=key(cur.x,cur.y);if(closed.has(ck))continue;closed.add(ck);
  if(cur.x===goal.x&&cur.y===goal.y){const cells=[];let k=ck,cx=cur.x,cy=cur.y;
   while(k!=null){cells.push({x:cx+0.5,y:cy+0.5});const prev=came.get(k);if(prev==null)break;cx=prev%W;cy=Math.floor(prev/W);k=prev;}
   cells.reverse();cells.push({x:tx,y:ty});
   // 路徑平滑：視線可達則跳點（採樣檢查walkable+障礙）
   const los=(a,b)=>{const d=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.max(1,Math.ceil(d/0.25));
    for(let i=1;i<steps;i++){const x=a.x+(b.x-a.x)*i/steps,y=a.y+(b.y-a.y)*i/steps;
     if(!walkable(x,y)||_autoObstacle(x,y,excludeKind))return false;}return true;};
   const smooth=[cells[0]];let i0=0;
   while(i0<cells.length-1){let j=cells.length-1;while(j>i0+1&&!los(cells[i0],cells[j]))j--;smooth.push(cells[j]);i0=j;}
   return smooth.slice(1);}
  for(const[dx,dy,cost]of dirs){const nx=cur.x+dx,ny=cur.y+dy;
   if(!autoWalkableCell(nx,ny,excludeKind))continue;
   if(dx&&dy&&(!autoWalkableCell(cur.x+dx,cur.y,excludeKind)||!autoWalkableCell(cur.x,cur.y+dy,excludeKind)))continue;
   const nk=key(nx,ny),ng=(gScore.get(ck)||0)+cost;
   if(ng<(gScore.get(nk)??Infinity)){gScore.set(nk,ng);came.set(nk,ck);push({x:nx,y:ny,f:ng+h(nx,ny)});}}}
 return null;}
export function cancelAutoPath(reason){if(!S.autoPath)return false;S.autoPath=null;
 if(reason==='manual'){S.bannerColor=null;S.banner='🧭 自動尋路已中斷（手動操作）';S.bannerT=1.6;}
 return true;}
function _ringPoint(cx,cy,r){let best=null,bd=1e9;
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
  if(x<0.7||y<0.7||x>S.map.w-0.7||y>S.map.h-0.7||!walkable(x,y))continue;
  const d=Math.hypot(x-S.player.x,y-S.player.y);if(d<bd){bd=d;best={x,y};}}
 return best||{x:cx,y:cy+ r};}
export function startAutoPath(){if(!S.player||S.player.dead||S.paused)return false;
 if(S.autoPath){cancelAutoPath();S.bannerColor=null;S.banner='🧭 自動尋路已取消';S.bannerT=1.6;return 'cancelled';}
 if(S.player.scene==='LABYRINTH'){S.bannerColor='#ff9a3d';S.banner='🧭 迷宮戰爭迷霧中無法自動尋路，請自行探索（撤退石階可返回野外）';S.bannerT=3;logMsg('system','迷宮迷霧禁用自動尋路');return false;}
 if(S.player.scene==='BOSS'){S.bannerColor=null;S.banner='🧭 領主房內無法自動尋路';S.bannerT=2;return false;}
 const tgt=questGuideTarget();
 if(!tgt||!tgt.targetType){S.bannerColor=null;S.banner='🧭 目前沒有可導引的任務目標';S.bannerT=2;return false;}
 if(tgt.targetType==='npc'&&(!tgt.targetId||tgt.targetId==='portal')){S.bannerColor='#ff5c5c';S.banner='🧭 任務目標資料異常（NPC目標不可為傳送門）';S.bannerT=2.5;return false;}
 let dest=null,label=tgt.label||'任務目標',excludeKind=null,transit=null,targetProp=null,targetMonster=null;
 const crossFloor=tgt.floorId!=null&&tgt.floorId!==S.player.floor,crossScene=tgt.scene&&tgt.scene!==S.player.scene;
 if(crossFloor||crossScene){
  // 跨樓層/場景：終點只是中繼點（傳送門/光柱/入口），絕不宣稱已抵達任務目標
  const goalDesc='任務目標「'+(tgt.label||'')+'」在第 '+tgt.floorId+' 層'+({TOWN:'城鎮',FIELD:'野外',LABYRINTH:'迷宮',BOSS:'領主房'}[tgt.scene]||tgt.scene||'');
  if(S.player.scene==='TOWN'){
   if(!crossFloor&&(tgt.scene==='FIELD'||tgt.scene==='LABYRINTH'||tgt.scene==='BOSS')){const p=S.map.props.find(q=>q.kind==='exit');if(!p)return false;dest=_ringPoint(p.x,p.y,1.5);transit={targetType:'portal',targetId:'exit',label:'出城光柱（按E前往野外）'};}
   else{const p=S.map.props.find(q=>q.kind==='portal');if(!p)return false;dest=_ringPoint(p.x,p.y,1.8);transit={targetType:'portal',targetId:'portal',label:'第 '+S.player.floor+' 層中央傳送門（按E選擇樓層）'};}}
  else if(S.player.scene==='FIELD'){
   if(!crossFloor&&tgt.scene==='LABYRINTH'){const p=S.map.props.find(q=>q.kind==='lab');if(!p)return false;dest=_ringPoint(p.x,p.y,1.5);transit={targetType:'portal',targetId:'lab',label:'迷宮入口（按E進入）'};}
   else{const p=S.map.props.find(q=>q.kind==='town');if(!p)return false;dest=_ringPoint(p.x,p.y,1.5);transit={targetType:'portal',targetId:'town',label:'回城傳送陣（按E回城）'};}}
  if(transit)label=transit.label+'，'+goalDesc;
 }else if(tgt.targetType==='npc'){
  const _cands=S.map.props.filter(q=>q.kind===tgt.targetId&&q.kind!=='portal'&&q.kind!=='exit'&&q.kind!=='town'&&q.kind!=='lab');
  const p=(tgt.npcName&&_cands.find(q=>(q.name&&q.name.includes(tgt.npcName))||(q.label&&q.label.includes(tgt.npcName))))||_cands[0]||null;
  if(!p){S.autoPath=null;S.bannerColor='#ff5c5c';S.banner='🧭 目標NPC「'+(tgt.npcName||tgt.label||tgt.targetId)+'」遺失／未生成，已中止導航（不改指傳送門）';S.bannerT=3;logMsg('system','尋路中止：目標NPC未生成 '+tgt.targetId);return false;}
  targetProp=p;excludeKind=tgt.targetId;dest=_ringPoint(p.x,p.y,1.4);
 }else if(tgt.targetType==='monster'){
  const alive=S.monsters.filter(m=>m.hp>0&&tgt.ids.includes(m.cfg.id));
  if(!alive.length){S.bannerColor='#ff9a3d';S.banner='🧭 任務目標怪已清完，重新進出野外可刷新怪物';S.bannerT=3;return false;}
  let bestM=alive[0],bestC=-1;
  for(const m of alive){const c=alive.filter(o=>Math.hypot(o.x-m.x,o.y-m.y)<=6).length;
   if(c>bestC||(c===bestC&&dist(S.player,m)<dist(S.player,bestM))){bestC=c;bestM=m;}}
  targetMonster=alive.reduce((a,m)=>dist(S.player,m)<dist(S.player,a)?m:a,alive[0]);dest=_ringPoint(bestM.x,bestM.y,2.6); // 附近判定以最近目標怪座標為準，尋路終點仍為密集區label='任務目標怪密集區（'+bestC+'隻）';
 }else if(tgt.targetType==='bossDoor'){S.bannerColor=null;S.banner='🧭 領主大門在迷宮深處，先前往迷宮入口';S.bannerT=2.5;return false;}
 if(!dest)return false;
 // 附近判定：以目標本體座標為準（NPC互動距離1.6/目標怪2.6），中繼點只報中繼點
 if(transit){
  if(Math.hypot(dest.x-S.player.x,dest.y-S.player.y)<0.9){S.bannerColor='#ffd76a';S.banner='🧭 已抵達中繼點：'+label+'（尚未抵達任務目標）';S.bannerT=3;return true;}
 }else if(targetProp){
  if(dist(S.player,targetProp)<=1.6){S.bannerColor='#3ddc5a';S.banner='🧭 已在任務目標附近：'+label+'（按E對話）';S.bannerT=2.5;return true;}
 }else if(targetMonster){
  if(dist(S.player,targetMonster)<=2.6){S.bannerColor='#3ddc5a';S.banner='🧭 已在任務目標附近：'+label;S.bannerT=2.5;return true;}
 }
 const path=findPathAStar(S.player.x,S.player.y,dest.x,dest.y,excludeKind);
 if(!path||!path.length){S.bannerColor='#ff5c5c';S.banner='🧭 找不到可達路徑，請手動移動一段再試';S.bannerT=2.5;return false;}
 S.autoPath={path,i:0,label,dest,excludeKind,stuckT:0,lastX:S.player.x,lastY:S.player.y,replans:0,
  targetType:tgt.targetType,targetId:tgt.targetId,floorId:tgt.floorId,isTransit:!!transit,transitLabel:transit?transit.label:null};
 S.bannerColor='#ffd76a';S.banner='🧭 自動尋路前往：'+label+'（WASD/搖桿可中斷）';S.bannerT=2.5;
 logMsg('system','自動尋路：'+label);return true;}
export function updateAutoPath(dt){const ap=S.autoPath;if(!ap)return false;
 if(S.player.dead||S.paused){S.autoPath=null;return false;}
 const wp=ap.path[ap.i];if(!wp){S.autoPath=null;return false;}
 const dx=wp.x-S.player.x,dy=wp.y-S.player.y,d=Math.hypot(dx,dy);
 if(d<(ap.i>=ap.path.length-1?0.12:0.28)){ap.i++;if(ap.i>=ap.path.length){S.autoPath=null;
   if(!ap.isTransit&&ap.targetType==='npc'){const _p=(S.map.props||[]).find(q=>q.kind===ap.targetId&&q.kind!=='portal');if(!_p||dist(S.player,_p)>2.2){S.bannerColor='#ff5c5c';S.banner='🧭 目標NPC「'+ap.label+'」遺失／未在附近，已中止導航（不改指傳送門）';S.bannerT=3;logMsg('system','尋路抵達複核失敗：'+ap.targetId);return true;}}
   S.bannerColor='#3ddc5a';S.banner=(ap.isTransit?'🧭 已抵達中繼點：':'🧭 已抵達任務目標：')+ap.label+(ap.isTransit?'（尚未抵達任務目標）':'');S.bannerT=2.5;logMsg('system','自動尋路抵達：'+ap.label);return true;}return true;}
 const sp=getComputedStats().moveSpeed*(S.player.scene==='TOWN'?2.0:1); // 9-2-3 尋路經城鎮常駐疾跑
 S.player.face=Math.atan2(dy,dx);
 moveEntity(S.player,dx/d*Math.min(d,sp*dt),dy/d*Math.min(d,sp*dt));
 ap.stuckT+=dt;
 if(ap.stuckT>2.5){const moved=Math.hypot(S.player.x-ap.lastX,S.player.y-ap.lastY);
  ap.stuckT=0;ap.lastX=S.player.x;ap.lastY=S.player.y;
  if(moved<0.15){if(ap.replans<1){ap.replans++;const p2=findPathAStar(S.player.x,S.player.y,ap.dest.x,ap.dest.y,ap.excludeKind);
     if(p2&&p2.length){ap.path=p2;ap.i=0;return true;}}
   S.autoPath=null;S.bannerColor='#ff9a3d';S.banner='🧭 自動尋路受阻已停止，請手動移動';S.bannerT=2.5;return false;}}
 return true;}

export function questTarget(q){const st=S.player.mainQuests[q.floor];
 const mk=(id,scene,mark)=>({targetType:'npc',targetId:id,kind:id,scene,floorId:q.floor,floor:q.floor,mark});
 if(st.state==='available')return mk(q.npcKind,q.scene,'!');
 if(st.state==='ready')return mk(q.returnKind||q.npcKind,q.returnScene||q.scene,'★');
 if(st.state==='active'){const s=currentStep(q);if(s){const talkObj=s.objectives.find(o=>o.type==='TALK_TO_NPC');const id=s.npcKind||(talkObj&&talkObj.npcKind);if(id)return mk(id,s.scene||(talkObj&&talkObj.scene),'?');}}
 return null;}
export function updateQuestMarkers(){if(!S.map||!S.map.props)return;ensureQuestState();ensureStoryState();
 const _tut=tutorialQ0Step();
 if(_tut){const here=S.player.floor===1&&S.player.scene==='TOWN';
  for(const p of S.map.props)p.questMark=(here&&p.kind===_tut.kind&&p.kind!=='portal')?'!':null;
  S.guideTargetKind=here?_tut.kind:null;return null;}
 const q=currentQuest();const tgt=q?questTarget(q):null;
 for(const p of S.map.props){p.questMark=null;
  if(tgt&&p.kind!=='portal'&&p.kind===tgt.targetId&&S.player.scene===tgt.scene&&S.player.floor===tgt.floorId)p.questMark=tgt.mark;
  else if(findStoryScriptForProp(p))p.questMark='✦';}
 S.guideTargetKind=(tgt&&S.player.floor===tgt.floorId&&S.player.scene===tgt.scene)?tgt.targetId:null;
 return q;}
export function claimQuestReward(q){const st=S.player.mainQuests[q.floor];
 if(st.state==='done'||st.rewarded||st._claiming)return false;st._claiming=true;st.rewarded=true;st.state='done';SoundSynth.playLevelUp();st.step=questSteps(q).length;
 S.player.col+=q.rewardCol;logMsg('system','主線獎勵：'+q.rewardCol+' Col');
 if(q.rewardChar)unlockChar(q.rewardChar,'主線《'+q.title+'》完成');
 achOnQuestDone(q);if(q.rewardItem&&!(ITEM_CONFIG[q.rewardItem].slot&&(S.player.bag[q.rewardItem]>0||S.player.equip[ITEM_CONFIG[q.rewardItem].slot]===q.rewardItem))){addItem(q.rewardItem,1);logMsg('drop','獲得 '+ITEM_CONFIG[q.rewardItem].name);}
 if(q.rewardFlag==='dualBlades')S.player.dualBlades=true;
 if(q.rewardFlag==='argoIntel')S.player.argoUnlocked=true;
 if(q.rewardFlag==='heroTitle'){S.player.title='前線攻略組英雄';S.player.cleared=true;S.sakuraRainT=Math.max(S.sakuraRainT,8);}
 if(q.rewardFlag==='elucidatorPlus20'){S.player.elucidatorPlus20=true;if(!(S.player.bag.WPN_ELUCIDATOR>0||S.player.equip.WEAPON==='WPN_ELUCIDATOR'))addItem('WPN_ELUCIDATOR',1);logMsg('system','神劍《逐暗者》完成，強化上限開放至 +20');}
 if(q.rewardFlag==='starburst16'){S.player.starburst16=true;S.player.dualBlades=true;logMsg('system','黑衣劍士覺醒《星爆氣流斬（16連斬完全體）》');}
 if(q.rewardFlag==='liberatorTitle'){S.player.title='艾恩葛朗特解放者';S.player.cleared=true;S.player.endingSeen=true;S.sakuraRainT=Math.max(S.sakuraRainT,12);
  showPanel('<h2>🌸 通關結局</h2><p>紅袍神秘人再度現身，微笑著宣告：</p><p>「恭喜你們，攻略者。艾恩葛朗特——解放了。世界，恢復和平。」</p><p>全城煙火與櫻花雨中，你獲得稱號《艾恩葛朗特解放者》！</p><button data-close="1">迎接和平的世界</button>');
  document.querySelector('[data-close]').onclick=closePanel;}
 if(q.floor===3&&!ensureTeamState()){S.player.teamUnlocked=true;logMsg('system','F3 黑貓團後組隊/Switch 開放');}
 st.chapterId=null;delete st._claiming;updateQuestMarkers();updatePatch6UI();save(true);return true;}
function _questExtra(p){return (p.kind==='squad')?[{label:'👥 開啟小隊編制所',fn:()=>openSquad()}]
 :((p.kind==='argo')?[{label:'🗞️ 阿爾戈情報委託',fn:()=>openArgoIntel()}]
 :p.kind==='shopItem'?[{label:'🛒 開啟道具商店',fn:()=>openItemShop('buy')}]
 :p.kind==='shopEquip'?[{label:'⚔️ 開啟武具商店',fn:()=>openEquipShop('buy')}]
 :p.kind==='forge'?[{label:'🔨 開啟鍛造工坊',fn:()=>openForge('upgrade')}]:[]);}
// 與任務 NPC 互動：回傳 true 表示已由任務系統處理（接取/對話步驟/結算/進度查詢）
export function questInteract(p){ensureQuestState();const q=currentQuest();if(!q)return false;
 if(S.player.floor!==q.floor)return false;
 const st=S.player.mainQuests[q.floor];const extra=_questExtra(p);
 if(st.state==='available'&&p.kind===q.npcKind&&S.player.scene===q.scene){
  const lines=q.acceptLines&&q.acceptLines.length?q.acceptLines:[q.npcName+'：「'+q.accept+'」'];
  lines.forEach(l=>logMsg('npc',l));
  openStoryModal('【主線】《'+q.title+'》',lines.join('<br>')+'<br><br>故事流程：'+questSteps(q).map(s=>'【'+s.title+'】').join(' ➔ ')+'<br>獎勵：'+q.rewardCol+' Col、'+q.rewardNote,
   [{label:'✨ 接取任務',fn:()=>{st.state='active';st.step=0;syncQuestProgress(q,false);updateQuestMarkers();updatePatch6UI();save(true);
     const s=currentStep(q);S.bannerColor=null;S.banner='【主線接取】《'+q.title+'》'+(s?' 步驟 1/'+questSteps(q).length+'【'+s.title+'】'+s.label:'（可直接回報）');S.bannerT=4;logMsg('system','接取主線《'+q.title+'》');}},...extra],p.kind,{lines:lines,commission:{name:'第 '+q.floor+' 層主線《'+q.title+'》（'+questSteps(q).length+' 章）',objective:questSteps(q).map(s=>'【'+s.title+'】').join(' ➔ '),reward:q.rewardCol+' Col、'+q.rewardNote}});
  return true;}
 if(st.state==='active'){const s=currentStep(q);
  if(s&&s.type==='TALK_TO_NPC'&&p.kind===s.npcKind&&S.player.scene===s.scene){
   const lines=s.dialogue&&s.dialogue.length?s.dialogue:[s.npcName+'：「……」'];
   lines.forEach(l=>logMsg('npc',l));
   openStoryModal('【主線對話】《'+s.title+'》',lines.join('<br>'),
    [{label:'💬 完成對話，推進劇情',fn:()=>{st.counts[st.step+':0']=1;syncQuestProgress(q,true);updateQuestMarkers();updatePatch6UI();save(true);}},...extra],p.kind,{lines:lines});
   return true;}
  if(s&&s.npcKind&&p.kind===s.npcKind&&S.player.scene===s.scene){
   openStoryModal('【主線進行中】《'+s.title+'》',(s.npcName||q.npcName)+'：「任務還沒完成喔——'+questStepText(q)+'」',
    [{label:'知道了，繼續攻略',fn:()=>{}},...extra],p.kind);return true;}
  if(p.kind===q.npcKind&&S.player.scene===q.scene){
   openStoryModal('【主線進行中】《'+q.title+'》',q.npcName+'：「任務還沒完成喔——目前進度：'+questStepText(q)+'」',
    [{label:'知道了，繼續攻略',fn:()=>{}},...extra],p.kind);return true;}
  return false;}
 if(st.state==='ready'&&p.kind===(q.returnKind||q.npcKind)&&S.player.scene===(q.returnScene||q.scene)){
  const lines=q.completeLines&&q.completeLines.length?q.completeLines:[q.npcName+'：「'+q.complete+'」'];
  lines.forEach(l=>logMsg('npc',l));
  openStoryModal('【主線完成】《'+q.title+'》',lines.join('<br>')+'<br><br>獎勵：'+q.rewardCol+' Col、'+q.rewardNote,
   [{label:'🎁 完成並領獎',fn:()=>{if(claimQuestReward(q)){S.bannerColor='#ffd76a';S.banner='【主線完成】《'+q.title+'》獎勵已入帳！';S.bannerT=4;}}},...extra],p.kind,{lines:lines,commission:{name:'第 '+q.floor+' 層主線《'+q.title+'》結算',objective:'目標已達成，向 '+(q.returnName||q.npcName)+' 回報',reward:q.rewardCol+' Col、'+q.rewardNote}});
  return true;}
 return false;}
function _gmFillStep(q,si){const st=S.player.mainQuests[q.floor];const s=questSteps(q)[si];if(!s)return;
 s.objectives.forEach((o,oi)=>{if(o.type==='TALK_TO_NPC')st.counts[si+':'+oi]=1;
  else if(o.type==='kill'||o.type==='upgrade')st.counts[si+':'+oi]=o.n;
  else if(o.type==='collect'&&(S.player.bag[o.id]||0)<o.n)addItem(o.id,o.n-(S.player.bag[o.id]||0));
  else if(o.type==='boss'){S.player.bossCleared=S.player.bossCleared||{};S.player.bossCleared[o.floor]=true;
   S.player.unlocked=Math.max(S.player.unlocked,Math.min(CONFIG.MAX_FLOOR,o.floor+1));}});}
// DV：一鍵推進當前步驟（接取→對話/實戰/領主逐步推進→結算領獎）
export function gmAdvanceQuestStep(){ensureQuestState();const q=currentQuest();
 if(!q){S.bannerColor=null;S.banner='主線已全數完成';S.bannerT=3;return false;}
 const st=S.player.mainQuests[q.floor];
 if(st.state==='available'){st.state='active';st.step=0;syncQuestProgress(q,false);
  S.bannerColor='#ffd76a';S.banner='⏭ 接取主線《'+q.title+'》';S.bannerT=3.5;}
 else if(st.state==='active'){const s=currentStep(q);_gmFillStep(q,st.step);
  if(s&&s.type==='BOSS')syncQuestProgress(q,true);else syncQuestProgress(q,true);
  S.bannerColor='#ffd76a';S.banner='⏭ 推進主線《'+q.title+'》'+(st.state==='ready'?'（可回報結算）':' 步驟 '+(st.step+1)+'/'+questSteps(q).length);S.bannerT=3.5;}
 else if(st.state==='ready'){claimQuestReward(q);
  S.bannerColor='#ffd76a';S.banner='⏭ 結算主線《'+q.title+'》獎勵已入帳';S.bannerT=3.5;}
 logMsg('system','GM 推進主線《'+q.title+'》至 '+st.state+' step '+st.step);
 updateQuestMarkers();updatePatch6UI();save(true);return true;}
export function gmCompleteQuest(){ensureQuestState();const q=currentQuest();if(!q){S.bannerColor=null;S.banner='主線已全數完成';S.bannerT=3;return false;}
 const st=S.player.mainQuests[q.floor];
 questSteps(q).forEach((s,si)=>_gmFillStep(q,si));
 st.step=questSteps(q).length;st.state='ready';const ok=claimQuestReward(q);
 S.bannerColor='#ffd76a';S.banner='⏩ 一鍵完成主線《'+q.title+'》';S.bannerT=4;logMsg('system','GM 一鍵完成主線《'+q.title+'》');return ok;}

// ===== 7-3（Build 4-7）Q0 新手實戰任務鏈 =====
export function ensureTutorialQ0(){const p=S.player;if(!p)return null;
 if(!p.tutorialQ0||typeof p.tutorialQ0!=='object'){
  const veteran=p.hasSeenIntro||p.hasSeenGuide||p.level>1||(p.kills||0)>0||p.floor>1||(p.bossCleared&&Object.keys(p.bossCleared).length);
  p.tutorialQ0={step:veteran?4:0,done:!!veteran,skipped:false,rewarded:veteran?{start:true,equip:true,forge:true}:{},talked:{}};}
 p.tutorialQ0.rewarded=p.tutorialQ0.rewarded||{};p.tutorialQ0.talked=p.tutorialQ0.talked||{};
 return p.tutorialQ0;}
export function tutorialQ0Step(){const t=ensureTutorialQ0();return(!t||t.done||t.step>=4)?null:TUTORIAL_Q0.steps[t.step];}
export function tutorialQ0Text(){const s=tutorialQ0Step();return s?'【新手教學 '+s.id+'】《'+s.title+'》'+s.label:null;}
function _tutBanner(txt){S.bannerColor='#ffd76a';S.banner=txt;S.bannerT=4;logMsg('system',txt);}
export function startTutorialQ0(){const t=ensureTutorialQ0();if(!t||t.done)return false;
 if(!t.rewarded.start){t.rewarded.start=true;S.player.col+=TUTORIAL_Q0.startCol;
  logMsg('system','系統贈送啟動資金 '+TUTORIAL_Q0.startCol+' Col');}
 S.guideTargetKind=TUTORIAL_Q0.steps[t.step].kind;
 const skip=document.getElementById('guideSkip');if(skip){skip.hidden=false;skip.textContent='⏭️ 跳過教學';}
 _tutBanner('【新手教學 Q0_1】《補給的準備》找道具商．希爾薇購買 1 瓶初級回復藥水');
 updateQuestMarkers();updatePatch6UI();save(true);return true;}
function _tutAdvance(){const t=ensureTutorialQ0();t.step++;
 if(t.step>=4){t.done=true;S.guideTargetKind=null;const sk=document.getElementById('guideSkip');if(sk)sk.hidden=true;
  _tutBanner('【新手教學完成】前往找攻略組情報官接取第 1 層主線 Q1_1');}
 else{S.guideTargetKind=TUTORIAL_Q0.steps[t.step].kind;const s=TUTORIAL_Q0.steps[t.step];
  _tutBanner('【新手教學 '+s.id+'】《'+s.title+'》'+s.label);}
 updateQuestMarkers();updatePatch6UI();save(true);return true;}
export function tutorialOnBuy(id){const t=ensureTutorialQ0();if(!t||t.done||t.step!==0||id!=='POTION_HP_SMALL')return false;
 logMsg('system','Q0_1 完成：已親手購買初級回復藥水');return _tutAdvance();}
export function tutorialOnEquip(){const t=ensureTutorialQ0();if(!t||t.done||t.step!==1)return false;
 if(S.player.equip.WEAPON==='WPN_STEEL_SWORD'&&S.player.equip.ARMOR==='ARMOR_CLOTH_TUNIC'){
  logMsg('system','Q0_2 完成：新手布衣與精鋼長劍已穿戴');return _tutAdvance();}return false;}
export function tutorialOnUpgrade(){const t=ensureTutorialQ0();if(!t||t.done||t.step!==2)return false;
 if(weaponUpgradeLv()>=1){logMsg('system','Q0_3 完成：武器已強化至 +'+weaponUpgradeLv());return _tutAdvance();}return false;}
export function tutorialBankruptcyGuard(){const t=ensureTutorialQ0();if(!t||t.done)return 0;let granted=0;
 if(t.step===0){const price=ITEM_CONFIG.POTION_HP_SMALL.price;
  if(S.player.col<price){granted=price-S.player.col;S.player.col+=granted;
   logMsg('system','【教學保底】希爾薇先賒你 '+granted+' Col，買藥水的錢湊齊了');}}
 if(t.step===2&&weaponUpgradeLv()<1){const cost=UPGRADE_CONFIG.tiers[0].colCost;
  if(S.player.col<cost){granted=cost-S.player.col;S.player.col+=granted;
   logMsg('system','【教學保底】克勞德免除差額 '+granted+' Col，強化費用湊齊了');}
  if((S.player.bag.BOAR_TUSK||0)<UPGRADE_CONFIG.tiers[0].matCount&&t.rewarded.forge){
   addItem('BOAR_TUSK',UPGRADE_CONFIG.tiers[0].matCount-(S.player.bag.BOAR_TUSK||0));
   logMsg('system','【教學保底】克勞德補上野豬獠牙，材料湊齊了');}}
 if(granted)save(true);return granted;}
export function tutorialInteract(p){const t=ensureTutorialQ0();if(!t||t.done)return false;const s=TUTORIAL_Q0.steps[t.step];
 if(!s||p.kind!==s.kind)return false;
 tutorialBankruptcyGuard();
 if(t.step===0){openStoryModal('【新手教學 Q0_1】《補給的準備》','希爾薇：「還沒買到『初級回復藥水』嗎？點擊下方按鈕打開補給站選購一瓶吧！（持有 '+S.player.col+' Col）」',
   [{label:'✨ 接取任務',fn:()=>openItemShop('buy')}],'shopItem',{commission:{name:'Q0_1【補給的準備】',objective:'親手購買 1 瓶「初級回復藥水」',reward:'啟動資金 200 Col（已發放）'}});return true;}
 if(t.step===1){if(!t.rewarded.equip){t.rewarded.equip=true;t.talked.equip=true;
   addItem('ARMOR_CLOTH_TUNIC',1);addItem('WPN_STEEL_SWORD',1);save(true);}
  openStoryModal('【新手教學 Q0_2】《武裝的整備》','巴爾特：「新手布衣和精鋼長劍都給你了——打開雙人裝備（G鍵），點隊長的武器與防具格，把兩件裝備親手穿戴上去，別光著身子出城！」',
   [{label:'✨ 接取任務',fn:()=>{if(typeof window!=='undefined'&&window.__openEquip)window.__openEquip();}}],'shopEquip',{commission:{name:'Q0_2【武裝的整備】',objective:'打開雙人裝備（G）穿戴新手布衣與精鋼長劍',reward:'新手布衣＋精鋼長劍（已贈送）'}});return true;}
 if(t.step===2){if(!t.rewarded.forge){t.rewarded.forge=true;t.talked.forge=true;
   addItem('BOAR_TUSK',2);S.player.col+=TUTORIAL_Q0.forgeCol;save(true);tutorialBankruptcyGuard();}
  openStoryModal('【新手教學 Q0_3】《鍛造的奧秘》','克勞德：「野豬獠牙和 Col 都齊了——打開鐵匠鋪，親手把武器強化到 +1，敲一次你就懂了！（持有 '+S.player.col+' Col）」',
   [{label:'✨ 接取任務',fn:()=>openForge('upgrade')}],'forge',{commission:{name:'Q0_3【鍛造的奧秘】',objective:'親手將武器強化至 +1',reward:'野豬獠牙 x2＋150 Col（已贈送）'}});return true;}
 if(t.step===3){openStoryModal('【新手教學 Q0_4】《踏上攻略之路》','情報官：「補給、武裝、鍛造——你已經是個合格的攻略者了。第 1 層主線 Q1_1，正式交給你！」',
   [{label:'🎁 完成並領獎',fn:()=>{_tutAdvance();}}],'squad',{commission:{name:'Q0_4【踏上攻略之路】',objective:'向攻略組情報官報到，正式接取第 1 層主線 Q1_1',reward:'新手教學完成，開啟主線'}});return true;}
 return false;}
export function skipTutorialQ0(){const t=ensureTutorialQ0();if(!t||t.done)return false;
 if(!t.rewarded.start){t.rewarded.start=true;S.player.col+=TUTORIAL_Q0.startCol;}
 if(!t.rewarded.equip){t.rewarded.equip=true;
  if(S.player.equip.WEAPON!=='WPN_STEEL_SWORD'&&!(S.player.bag.WPN_STEEL_SWORD>0))addItem('WPN_STEEL_SWORD',1);
  if(S.player.equip.ARMOR!=='ARMOR_CLOTH_TUNIC'&&!(S.player.bag.ARMOR_CLOTH_TUNIC>0))addItem('ARMOR_CLOTH_TUNIC',1);}
 if(!t.rewarded.forge){t.rewarded.forge=true;addItem('BOAR_TUSK',2);S.player.col+=TUTORIAL_Q0.forgeCol;}
 if((S.player.bag.POTION_HP_SMALL||0)<1)addItem('POTION_HP_SMALL',1);
 t.step=4;t.done=true;t.skipped=true;S.guideTargetKind=null;if(S.map&&S.map.props)for(const p of S.map.props)p.questMark=null;
 const sk=document.getElementById('guideSkip');if(sk)sk.hidden=true;
 _tutBanner('已跳過教學，全套新手獎勵已發放——找攻略組情報官接取 Q1_1');
 updateQuestMarkers();updatePatch6UI();save(true);return true;}

// ===== 9-1（10-3）劇情腳本引擎：條件檢核/分支/已讀防重播（三區VN相容）=====
export function ensureStoryState(){const p=S.player;if(!p)return null;
 p.storyReadFlags=(p.storyReadFlags&&typeof p.storyReadFlags==='object'&&!Array.isArray(p.storyReadFlags))?p.storyReadFlags:{};
 p.storyFlags=(p.storyFlags&&typeof p.storyFlags==='object'&&!Array.isArray(p.storyFlags))?p.storyFlags:{};
 for(const k of Object.keys(p.storyReadFlags))if(!STORY_SCRIPTS.some(s=>s.id===k))delete p.storyReadFlags[k];
 return p;}
export function validateStoryScripts(){const errors=[];const seen=new Set();const byCat={};
 for(const s of STORY_SCRIPTS){byCat[s.cat]=(byCat[s.cat]||0)+1;
  if(!s.id||seen.has(s.id))errors.push('duplicate-or-empty-id:'+s.id);seen.add(s.id);
  const tr=s.trigger||{};
  if(tr.targetType!=='npc')errors.push(s.id+':targetType');
  if(!tr.targetId||tr.targetId==='portal')errors.push(s.id+':targetId');
  if(!(tr.floorId>=1&&tr.floorId<=20))errors.push(s.id+':floorId');
  if(!Array.isArray(s.lines)||!s.lines.length)errors.push(s.id+':lines');
  for(const l of (s.lines||[]))if(String(l).length>80)errors.push(s.id+':line-too-long');
  if(s.choice&&(!Array.isArray(s.choice.options)||s.choice.options.length<2))errors.push(s.id+':choice');
  if(!s.speaker)errors.push(s.id+':speaker');}
 return{ok:errors.length===0,errors,total:STORY_SCRIPTS.length,byCat};}
function _storyFlagOn(f){ensureStoryState();return !!(S.player.storyFlags[f]||S.player[f]);}
export function storyScriptAvailable(s,p){if(!s||!S.player)return false;ensureStoryState();
 if(S.player.storyReadFlags[s.id])return false;
 const tr=s.trigger;
 if(p){if(p.kind!==tr.targetId||p.kind==='portal')return false;if(tr.notProxy&&p.proxy)return false;}
 if(tr.floorMode==='min'){if(S.player.floor<tr.floorId)return false;}else if(S.player.floor!==tr.floorId)return false;
 if(tr.scene&&S.player.scene!==tr.scene)return false;
 if(tr.requireBoss&&!(S.player.bossCleared&&S.player.bossCleared[tr.requireBoss]))return false;
 for(const f of (tr.requireFlags||[]))if(!_storyFlagOn(f))return false;
 if(tr.requirePartner&&!(S.player.leaderId===tr.requirePartner||S.player.partnerId===tr.requirePartner||(S.player.unlockedChars||[]).includes(tr.requirePartner)))return false;
 if(tr.requireUnlocked&&!(S.player.unlockedChars||[]).includes(tr.requireUnlocked))return false;
 return true;}
export function findStoryScriptForProp(p){if(!p||p.kind==='portal')return null;
 return STORY_SCRIPTS.find(s=>storyScriptAvailable(s,p))||null;}
export function storyReadCount(){ensureStoryState();return Object.keys(S.player.storyReadFlags).length;}
function _finishStoryScript(s,extraFlags){ensureStoryState();
 S.player.storyReadFlags[s.id]=true;
 for(const f of (s.setFlags||[]))S.player.storyFlags[f]=true;
 for(const f of (extraFlags||[]))if(f)S.player.storyFlags[f]=true;
 logMsg('system','劇情《'+s.title+'》已完成（'+storyReadCount()+'/'+STORY_SCRIPTS.length+'）');
 updateQuestMarkers();updatePatch6UI();save(true);return true;}
export function playStoryScript(id,p){const s=STORY_SCRIPTS.find(x=>x.id===id);if(!s)return false;
 if(S.gateWarnOpen)return false; // 傳送警告優先，劇情彈窗不得蓋住警告
 if(p&&!storyScriptAvailable(s,p))return false;
 if(!p&&S.player.storyReadFlags[s.id])return false;
 const title='📖【劇情】《'+s.title+'》';
 if(s.choice){
  const buttons=s.choice.options.map(o=>({label:o.label,fn:()=>{
   openStoryModal(title,(o.reply||[]).join('<br>'),[{label:'完成劇情',fn:()=>_finishStoryScript(s,[o.setFlag])}],s.speaker,{lines:o.reply||[]});}}));
  openStoryModal(title,s.lines.concat([s.choice.prompt]).join('<br>'),buttons,s.speaker,{lines:s.lines.concat([s.choice.prompt])});
 }else{
  openStoryModal(title,s.lines.join('<br>'),[{label:'完成劇情',fn:()=>_finishStoryScript(s)}],s.speaker,{lines:s.lines});
 }
 return true;}
export function tryStoryScript(p){if(S.gateWarnOpen)return false;const s=findStoryScriptForProp(p);
 return s?playStoryScript(s.id,p):false;}


// 10-3 雙人六槽強化（補完：UI 已接 openForge；強化等級統一存 S.player.upgrades[itemId]，
// 與 weaponUpgradeLv()/playerAtk() 同一存法；隊長裝備=S.player.equip，搭檔=charStates[partnerId].equip）
// 上限對齊：WEAPON 用 weaponMaxUpgradeLv（一般+10/聖潔細劍+15/闡釋者+20，不被顏色上限蓋掉）；
// 非武器槽用 RARITY_TIERS[rarityOfItem].maxUpgrade（白5/藍8/紫12/金15）。
export function ensureEquipSlots(p){if(!p)return p;const eq=p.equip||p;
 for(const sl of['WEAPON','OFFHAND','HELM','ARMOR','GLOVES','BOOTS'])if(!(sl in eq))eq[sl]=null;
 if(p.upgrades)for(const sl of['WEAPON','OFFHAND','HELM','ARMOR','GLOVES','BOOTS'])delete p.upgrades[sl]; // 清舊版誤塞的槽名鍵，不動 upgrades[itemId]
 return p;}
export function forgeEquipOf(who){if(!S.player)return null;
 if(who==='partner'){if(!S.player.partnerId)return null;ensureCharStates();
  const cs=S.player.charStates[S.player.partnerId];if(!cs.equip)cs.equip={WEAPON:null,ARMOR:null,ACCESSORY:null};
  ensureEquipSlots(cs.equip);return cs.equip;}
 ensureEquipSlots(S.player);return S.player.equip;}
export function forgeMaxLv(slot,id){return slot==='WEAPON'?weaponMaxUpgradeLv(id):RARITY_TIERS[rarityOfItem(id)].maxUpgrade;}
export function forgeUpgradeSlot(who,slot,useProtect,rand){
 const eq=forgeEquipOf(who);if(!eq)return{ok:false,reason:'no-char'};
 const id=eq[slot];if(!id)return{ok:false,reason:'empty-slot'};
 S.player.upgrades=S.player.upgrades||{};
 const lv=S.player.upgrades[id]||0,max=forgeMaxLv(slot,id);
 if(lv>=max)return{ok:false,reason:'max',lv,max,itemId:id};
 const tier=upgradeTier(lv+1);if(!tier)return{ok:false,reason:'max',lv,max,itemId:id};
 if(S.player.col<tier.colCost)return{ok:false,reason:'col',lv,itemId:id,need:tier.colCost,have:S.player.col};
 if((S.player.bag[tier.reqMat]||0)<tier.matCount)return{ok:false,reason:'mat',lv,itemId:id,need:tier.matCount,have:S.player.bag[tier.reqMat]||0,matId:tier.reqMat};
 if(useProtect&&(S.player.bag.PROTECT_STONE||0)<=0)return{ok:false,reason:'protect',lv,itemId:id};
 S.player.col-=tier.colCost;addItem(tier.reqMat,-tier.matCount);
 const r=rand==null?Math.random():rand;let success=false,down=false,protectUsed=false;
 if(r<tier.successRate){success=true;S.player.upgrades[id]=lv+1;
  S.banner='強化成功！'+ITEM_CONFIG[id].name+' +'+(lv+1);}
 else if(useProtect&&!tier.noDowngrade){addItem('PROTECT_STONE',-1);protectUsed=true;
  S.banner='強化失敗，保護石抵銷降級（維持 +'+lv+'）';}
 else if(tier.noDowngrade){S.banner='強化失敗，維持 +'+lv+'（高階不降級'+(useProtect?'，保護石未消耗':'')+'）';}
 else if(lv>0){S.player.upgrades[id]=lv-1;down=true;S.banner='強化失敗，降至 +'+(lv-1);}
 else S.banner='強化失敗，維持 +0';
 S.bannerColor=null;S.bannerT=3;if(typeof window!=='undefined')window._forgeMsg=S.banner;
 questOnUpgrade();tutorialOnUpgrade();syncCharState();save(true);
 if(typeof localStorage!=='undefined'&&localStorage.getItem('sao_manual_save_v1'))save(true,true);
 return{ok:true,success,down,protectUsed,lv:S.player.upgrades[id]||0,max,itemId:id,slot,who};}
export function dismantleSafe(id){const worn=new Set();
 if(S.player){if(S.player.equip)Object.values(S.player.equip).forEach(v=>v&&worn.add(v));
  const pid=S.player.partnerId,cs=pid&&S.player.charStates&&S.player.charStates[pid];
  if(cs&&cs.equip)Object.values(cs.equip).forEach(v=>v&&worn.add(v));}
 if(worn.has(id))return{ok:false,reason:'worn'};return{ok:true};}

// 10-3 partner HP / potion fixed
export function potionHealFixed(id){const t={POTION_HP_SMALL:200,POTION_HP_MID:1200,POTION_HP_LARGE:2500,POTION_HP_FULL:4000};return t[id]||200;}

// ===== 10-3 成就系統引擎（100 條；achievements:{id:{unlockedAt,progress,claimed}} + titles[]）=====
export function achEnsure(){const p=S.player;if(!p.achievements||typeof p.achievements!=='object')p.achievements={};if(!Array.isArray(p.titles))p.titles=[];if(!p.achStats||typeof p.achStats!=='object')p.achStats={};const st=p.achStats;if(!st.flags)st.flags={};if(!st.floorsVisited)st.floorsVisited={};if(!st.dex)st.dex={};if(!st.bossMaxHitByFloor)st.bossMaxHitByFloor={};return st;}
export function achMetricValue(metric){const p=S.player,st=achEnsure();
 if(metric.startsWith('flag:'))return st.flags[metric.slice(5)]?1:0;
 switch(metric){
  case 'kills':return p.kills||0;
  case 'maxFloor':return st.maxFloor||p.floor||1;
  case 'floorsVisited':return Object.keys(st.floorsVisited).length;
  case 'unlockedFloors':return p.unlocked||1;
  case 'colPeak':return Math.max(st.colPeak||0,p.col||0,st.colEarned||0);
  case 'dexCount':return Object.keys(st.dex).length;
  case 'unlocked99':return Object.keys(p.achievements).filter(id=>+id<100).length;
  case 'equipBlue':case 'equipPurple':case 'equipGold':{const want=metric==='equipBlue'?'blue':metric==='equipPurple'?'purple':'gold';return Object.values(p.equip||{}).filter(id=>id&&rarityOfItem(id)===want).length;}
  default:return st[metric]||0;}}
const ACH_MAT={'初階分材':'ORE_STEEL','中階分材':'ORE_MITHRIL','高階分材':'MAT_HOLY_CRYSTAL','傳說核心':'MAT_HOLY_CRYSTAL','重鑄胚子':'PROTECT_STONE'};
export function achGrantReward(a){const p=S.player;const tm=a.reward.match(/(?:終極)?稱號：([^＋]+)/);if(tm&&!p.titles.includes(tm[1]))p.titles.push(tm[1]);
 const mm=a.reward.match(/(初階分材|中階分材|高階分材|傳說核心|重鑄胚子) ×(\d+)/);if(mm&&ITEM_CONFIG[ACH_MAT[mm[1]]])addItem(ACH_MAT[mm[1]],+mm[2]);}
let _achChecking=false;
export function achCheck(){if(_achChecking)return[];_achChecking=true;const p=S.player;achEnsure();const newly=[];
 try{for(const a of ACHIEVEMENTS){if(p.achievements[a.id])continue;const v=achMetricValue(a.metric);
   if(v>=a.threshold){p.achievements[a.id]={unlockedAt:Date.now(),progress:v,claimed:true};achGrantReward(a);newly.push(a);
    logMsg('system','🏆 成就解鎖 #'+String(a.id).padStart(3,'0')+'《'+a.name+'》獎勵：'+a.reward);}}
  if(newly.length){const last=newly[newly.length-1];S.bannerColor='#ffd76a';S.banner='🏆 成就解鎖《'+last.name+'》'+(newly.length>1?' 等 '+newly.length+' 項':'');S.bannerT=3.5;save(true);}}
 finally{_achChecking=false;}return newly;}
export function achBump(key,n){const st=achEnsure();st[key]=(st[key]||0)+(n||1);if(key==='colEarned')st.colPeak=Math.max(st.colPeak||0,S.player.col||0);achCheck();}
export function achFlag(name){const st=achEnsure();if(!st.flags[name]){st.flags[name]=true;achCheck();}}
export function achOnEnterScene(scene,floor){const st=achEnsure();const f=floor||S.player.floor||1;
 st.maxFloor=Math.max(st.maxFloor||1,f);st.floorsVisited[f]=true;
 if(scene==='LABYRINTH')st.dungeonEnters=(st.dungeonEnters||0)+1;
 if(scene==='TOWN'){st.floorsSinceTown={};st.partnerDownThisFloor=false;}
 else{st.floorsSinceTown=st.floorsSinceTown||{};st.floorsSinceTown[f]=true;
  if(Object.keys(st.floorsSinceTown).length>=5)st.flags.noTownStreak5=true;
  if((S.player.col||0)<50000&&f>(st.lastFloorSeen||1))st.flags.lowColAdvance=true;}
 st.lastFloorSeen=f;
 if(f>=10&&(st.switches||0)===0)st.flags.loneWolf10=true;
 for(const id of Object.keys(S.player.bag||{}))st.dex[id]=true;
 for(const id of Object.values(S.player.equip||{}))if(id)st.dex[id]=true;
 achCheck();}
export function achOnKill(m){const st=achEnsure();const cfg=m.cfg;
 if(cfg.isElite)st.eliteKills=(st.eliteKills||0)+1;
 if(/BOAR|RABBIT/.test(cfg.id)||m.isRabbit)st.boarKills=(st.boarKills||0)+1;
 if(m.isBoss){st.bossKills=(st.bossKills||0)+1;st.lastHitBoss=(st.lastHitBoss||0)+1;
  if(!S.partner||!S.partner.down)st.flags.bossNoDown=true;
  if(S.player.hp>=maxHp()*0.7)st.flags.bossHp70=true;
  if(S.player.hp<maxHp()*0.1)st.flags.lowHpBossKill=true;
  if(!(st.miracleUsesThisFloor>0))st.flags.noCrystalFloor=true;
  const hr=new Date().getHours();if(hr<6)st.flags.nightOwl=true;
  if(S.player.floor===20){if((st.switches||0)===0)st.flags.loneWolf20=true;
   if((S.player.col||0)<=8000000)st.flags.stableClear=true;
   if((S.player.level||1)>=150)st.flags.lv150Clear=true;}
  st.miracleUsesThisFloor=0;}
 achCheck();}
export function achOnHit(m,real){const st=achEnsure();st.totalDamage=(st.totalDamage||0)+real;
 if(m.isBoss){const f=S.player.floor;st.bossMaxHitByFloor[f]=Math.max(st.bossMaxHitByFloor[f]||0,real);} // 10-3 F10 口徑修正：逐擊取 max（含暴擊/終結），切場景不重置
 achCheck();}
export function achOnForge(useProtect){const st=achEnsure();st.forges=(st.forges||0)+1;
 if(useProtect)st.protectUses=(st.protectUses||0)+1;
 const ups=S.player.upgrades||{};if(Object.values(ups).some(v=>v>=10))st.flags.forgeMaxSlot=true;
 const eq=Object.values(S.player.equip||{}).filter(Boolean);
 if(eq.length>=3&&eq.every(id=>(ups[id]||0)>=1))st.flags.allSlotsForged=true;
 achCheck();}
export function achOnQuestDone(q){const st=achEnsure();st.questsDone=(st.questsDone||0)+1;st.flags.questAccepted=true;
 const f=q.floor||S.player.floor;if(f===2)st.flags.questF2=true;if(f===3)st.flags.questF3=true;
 if(f===11)st.flags.questF11=true;if(f===20)st.flags.questF20=true;
 const t=(q.title||'')+(q.desc||'');if(/採集|採藥|收集/.test(t))st.gatherQuests=(st.gatherQuests||0)+1;
 if(/討伐|巡邏|擊敗/.test(t))st.huntQuests=(st.huntQuests||0)+1;
 achCheck();}
export function achUnlockedCount(){achEnsure();return Object.keys(S.player.achievements).length;}
