// 10-3
// ui.js — 介面系統（Build 3-8）：LINK START、茅場晶彥開場白＋導覽、故事型多步驟主線追蹤（當前步驟顯示）、聊天頻道輸入/GM 密技、頭像選單、編隊卡片、商店鐵匠、頻道 Switch Box、DV 面板（預設隱藏）。
import { BOSS_CONFIG, BOSS_DROPS, SIGNATURE_GEAR, CAPE_COLORS, CHARACTER_ROSTER, CHAT_CONFIG, CONFIG, FLOOR_CONFIG, FLOOR_THEMES, DIALOGUE_PORTRAITS, DIALOGUE_PORTRAIT_ALIASES, INITIAL_QUEST_GUIDE, KAYABA_GUIDE_STEPS, KAYABA_OPENING_FOCUS, KAYABA_OPENING_LINES, EQUIP_FLOOR, MAIN_QUESTS, ITEM_CONFIG, LOOT_TABLES, MONSTER_CONFIG, NPC_CONFIG, ONBOARDING_FLOW, SHOP_CONFIG, UPGRADE_CONFIG, STORY_LOG_CONFIG, STORY_SCRIPTS, CHARACTER_STORIES, SIDE_QUESTS, VERSION_INFO, MEDAL_CONFIG, CHARACTER_STORY_LINES, FLOOR_STORY_THEMES, WEAPON_TYPES, WEAPON_TYPE_OF, ASSET_CONFIG, EQUIP_SLOTS as FORGE_SLOTS, EQUIP_SLOT_NAMES, RARITY_TIERS, rarityOfItem, ACHIEVEMENTS } from './data/index.js';
import { S, SoundSynth, SpriteAssets, charSpriteConfig, canvas, clamp, fogActive, clearAllSaves, dist, hasLOS, hpColor, joyVec, keys, load, mouse, peekSave, save, unlockAudio, worldToScreen } from './engine_core.js';
import { addItem, alchemy, buyItem, damagePlayer, enterScene, getComputedStats, interact, leader, makeMonster, maxHp, newPlayer, partnerMaxHp, playerAtk, playerDef, revealFog, salvageEquip, sellItem, spawnRabbit, syncPartner, tryAttack, tryDodge, trySkill2, trySonic, trySprint, trySwitch, tryUlt, tryUpgrade, forgeUpgradeSlot, forgeMaxLv, forgeEquipOf, gmFullClear, toggleGodMode, gmKillAll, gmCompleteQuest, gmAdvanceQuestStep, currentQuest, currentStep, questProgressText, questStepText, ensureQuestState, updateQuestMarkers, weaponMaxUpgradeLv, tutorialOnEquip, tutorialQ0Text, startTutorialQ0, skipTutorialQ0, ensureTutorialQ0, useAntidote, useCrystal, usePotion, usePowerPotion, weaponType, weaponUpgradeLv, equipPower, isUpgradeEquip, itemDesc, activeSignatures, argoUnlocked, bossDropText, ensureCharStates, syncCharState, equipOfChar, startAutoPath, cancelAutoPath, isQuestTargetMonster, questMonsterTargetIds, ensureTeamState, TEAM_LOCK_TEXT, medalStatus, exchangeMedal, storyLineAvailable, storyLineLockReason, openStoryLine, sideQuestAvailable } from './gameplay_core.js';
// 8-3 編隊頭像：不依賴預載完成（舊版 getChar 未 ready 回傳空字串致頭像缺失）；左側圓角框＋幾何首字 fallback，onerror 隱藏圖片露出 fallback，絕不留白
export function charAvatarHtml(id,cls){const cfg=charSpriteConfig(id),c=CHARACTER_ROSTER[id]||{name:id,color:'#3a4a7a'};
 const fb='<span class="charAvatarFallback" style="background:'+c.color+'" aria-hidden="true">'+String(c.name||id).charAt(0)+'</span>';
 if(!cfg)return '<span class="charAvatarFrame" data-avatar="'+id+'">'+fb+'</span>';
 return '<span class="charAvatarFrame" data-avatar="'+id+'">'+fb+'<img class="'+(cls||'charAvatarThumb')+'" src="'+cfg.src+'" alt="'+c.name+'" loading="eager" decoding="async" onload="this.previousElementSibling.style.display=\'none\'" onerror="if(!this.dataset.retry){this.dataset.retry=1;this.src=\''+cfg.src+'?v=66\';}else{this.style.display=\'none\';}"></span>';} // 8-6 eager+onload隱藏fallback+失敗重試（修艾基爾卡只剩「重」字）
export const NPC_HEAD_LINES={shopItem:'歡迎光臨！藥水與水晶都備齊了，活著回來最重要。',shopEquip:'挑把順手的傢伙吧，裝備可是第二條命。',forge:'爐火正旺！把武器交給我，敲出它的極限。',squad:'攻略者，編隊與情報都在這裡——活著攻下下一層。',argo:'喲，情報可是要收費的喔。',gate:'轉移門運作正常，選擇你要前往的樓層。'};
export function npcHeadHtml(kind){const p=DIALOGUE_PORTRAITS[kind]||DIALOGUE_PORTRAITS[{argo:'ARGO',admin:'ADMIN'}[kind]];if(!p)return '';
 return '<div class="npcHead"><img class="npcHeadAvatar" src="'+p.src+'" alt=""'+(p.filter?' style="filter:'+p.filter+'"':'')+' onerror="this.style.display=\'none\'"><div><div class="npcHeadName">'+p.name+'</div><div class="npcHeadLine">「'+(NPC_HEAD_LINES[kind]||'歡迎，攻略者。')+'」</div></div></div>';}
export function openSquad(){if(S.player.scene!=='TOWN'){S.bannerColor=null;S.banner='小隊編制所只能在城鎮使用（P或編隊鈕）';S.bannerT=2;return;}
 const _bc=S.player.bossCleared||{},_tf=[1,2,3,4,5,6,7,8,9,10].find(f=>!_bc[f])||10;
 const _pc=S.player.partnerId?CHARACTER_ROSTER[S.player.partnerId]:null;
 let h=npcHeadHtml('squad')+'<h2>攻略組情報官 — 小隊編制所</h2><p>情報：'+(_bc[10]?'前十層領主已全破，《前線攻略組英雄》！':'下一目標第 '+_tf+' 層領主「'+BOSS_CONFIG[_tf].name+'」，血量剩 25% 進入狂暴，注意紅色預警範圍與安全區提示。')+'</p><p>隊長主控、搭檔AI自動戰鬥（普攻40%）。Q 真雙人控制權互換+連攜（冷卻10秒，硬直中不可切換），T奧義。搭檔力竭回城復活，不掉裝不陣亡。</p>';
 const _teamOk=ensureTeamState();if(!_teamOk)h+='<p>🔒 '+TEAM_LOCK_TEXT+'</p>';
 h+='<div class="squadTop"><div class="squadTopCard leaderCard"><div class="role">👑 主控隊長</div><b>'+leader().name+'</b>'+(leader().badge?'<span class="badge charBadge">'+leader().badge+'</span>':'')+(leader().origin?'<div class="charOrigin">'+leader().origin+'</div>':'')+'被動：'+leader().passive+'</div><div class="squadTopCard partnerCard"><div class="role">⚔️ AI 搭檔</div><b>'+(_pc?_pc.name:'（單人出戰）')+'</b>'+(_pc&&_pc.badge?'<span class="badge charBadge">'+_pc.badge+'</span>':'')+(_pc&&_pc.origin?'<div class="charOrigin">'+_pc.origin+'</div>':'<br>')+(_pc?'被動：'+_pc.passive:'尚未編入搭檔')+'</div></div>';
 h+='<div class="squadGrid">';
 for(const id of Object.keys(CHARACTER_ROSTER)){const c=CHARACTER_ROSTER[id],dead=(S.player.deadChars||[]).includes(id),un=(S.player.unlockedChars||[]).includes(id);
  const sel=id===S.player.leaderId?' selLeader':id===S.player.partnerId?' selPartner':'';
  const badge=id===S.player.leaderId?'<span class="badge badgeLeader">👑 隊長</span>':id===S.player.partnerId?'<span class="badge badgePartner">⚔️ 搭檔</span>':'';
  h+='<div class="charCard'+sel+'" data-char="'+id+'"'+(dead?' style="filter:grayscale(1);opacity:.65"':'')+'>'+charAvatarHtml(id)+'<b>'+c.name+'</b>'+badge+(c.badge?'<span class="badge charBadge" data-char-badge="'+id+'">'+c.badge+'</span>':'')+(c.origin?'<div class="charOrigin" data-char-origin="'+id+'">'+c.origin+'</div>':'')+'被動：'+c.passive+'（'+c.passiveDesc+'）<br>擅長'+WEAPON_TYPES[c.preferredWeapon].name+'｜奧義：'+c.ult.name+'（冷卻'+c.ult.cd+'秒）<br>Switch：'+c.switchSkill.name+(dead?'<br>【已陣亡】':un?'':'<br>【未解鎖：'+c.unlock+'】');
  if(dead)h+='<button data-revive="'+id+'">💎 高級復活水晶復活（持有 x'+(S.player.bag.REVIVE_CRYSTAL_ADVANCED||0)+'）</button>';
  if(un&&!dead)h+='<button data-leader="'+id+'">設為隊長</button>'+(_teamOk&&(S.player.unlockedChars||[]).length>1?'<button data-partner="'+id+'">設為搭檔</button>':_teamOk?'':'<span>🔒 搭檔鎖定（F3 黑貓團後開放）</span>');
  h+='</div>';}
 h+='</div><button data-partner="">單人出戰</button><button data-close="1">離開</button>';showPanel(h);
 document.querySelectorAll('[data-leader]').forEach(b=>b.onclick=()=>{if(b.dataset.leader===S.player.partnerId)S.player.partnerId=null;S.player.leaderId=b.dataset.leader;S.player.hp=Math.min(S.player.hp,maxHp());S.partner=null;syncPartner();save(true);openSquad();});
 document.querySelectorAll('[data-partner]').forEach(b=>b.onclick=()=>{const id=b.dataset.partner||null;if(id&&!ensureTeamState()){S.bannerColor=null;S.banner='🔒 '+TEAM_LOCK_TEXT;S.bannerT=3.5;return;}if(id&&id===S.player.leaderId){S.bannerColor=null;S.banner='同一角色不能同時為隊長與搭檔';S.bannerT=2;return;}S.player.partnerId=id;S.partner=null;S.player._partnerHp=null;S.player._partnerDown=false;syncPartner();save(true);openSquad();});
 document.querySelectorAll('[data-revive]').forEach(b=>b.onclick=()=>{const id=b.dataset.revive;
   if(!(S.player.bag.REVIVE_CRYSTAL_ADVANCED>0)){S.bannerColor='#ff7b7b';S.banner='沒有高級復活水晶（希爾薇商店 200,000 Col）';S.bannerT=3;return;}
   showPanel('<h2>💎 高級復活水晶</h2><p>消耗 1 顆高級復活水晶（持有 x'+S.player.bag.REVIVE_CRYSTAL_ADVANCED+'），將已陣亡的 '+CHARACTER_ROSTER[id].name+' 滿血復活回歸隊伍？</p><button id="reviveAdvYes">確認消耗並復活</button><button id="reviveAdvNo">取消</button>');
   document.getElementById('reviveAdvYes').onclick=()=>{addItem('REVIVE_CRYSTAL_ADVANCED',-1);S.player.deadChars=(S.player.deadChars||[]).filter(x=>x!==id);
    S.player.charStates=S.player.charStates||{};if(S.player.charStates[id])S.player.charStates[id].hpRatio=1;
    S.bannerColor='#7be495';S.banner=CHARACTER_ROSTER[id].name+' 已復活回歸隊伍！';S.bannerT=3.5;logMsg('system',CHARACTER_ROSTER[id].name+' 以高級復活水晶復活');save(true);openSquad();};
   document.getElementById('reviveAdvNo').onclick=()=>openSquad();});
 document.querySelector('[data-close]').onclick=closePanel;}
export function rarityOf(id){const it=ITEM_CONFIG[id];if(!it)return'white';if(it.price>=900)return'gold';if(it.price>=200||it.slot)return'blue';return'white';}
// ===== 6-10（Build 3-9）背包/商店 SVG 向量圖示與稀有度光框四級 =====
// 稀有度依既有 price/slot 推導（物品無 rarity 欄位）：傳說>=9000、稀有>=1800、精良>=200、普通其餘（訓練劍/布衣等低價裝備為普通）
export function rarityTierOf(id){const it=ITEM_CONFIG[id];if(!it)return'common';
 if(/妖刀|YOKAI|RAIKO/.test(id+(it.name||''))||it.price>=9000)return'legend';if(it.price>=1800)return'rare';
 if(it.price>=200)return'fine';return'common';}
export const RARITY_TIER_NAME={common:'普通',fine:'精良',rare:'稀有',legend:'傳說'};
export function itemIconKind(id){const it=ITEM_CONFIG[id]||{};
 if(WEAPON_TYPE_OF[id])return WEAPON_TYPE_OF[id].toLowerCase();
 if(['ARMOR','OFFHAND','HELM','GLOVES','BOOTS'].includes(it.slot))return'armor';if(it.slot==='ACCESSORY')return'accessory';
 if(/^POTION/.test(id))return'potion';if(/CRYSTAL/.test(id))return'crystal';
 if(/^ORE_/.test(id))return'ore';if(id==='RAGOUT_RABBIT_MEAT')return'meat';
 if(id==='PROTECT_STONE')return'crystal';return'material';}
const _SVG_PATHS={
 sword:'<path d="M6 26 L22 10 M22 10 l4-4 -1 5 M22 10 l-5 1 M9 19 l4 4 M7 25 l-2 2"/>',
 rapier:'<path d="M7 25 L25 7 M25 7 l3-3 M10 22 a4.5 4.5 0 1 0 4 4 M7 25 l-2 2"/>',
 axe:'<path d="M9 27 L23 9 M23 9 q7 1 6 8 q-5-3-9-2 M23 9 q-1-5 4-6 q1 5-4 6"/>',
 katana:'<path d="M5 27 Q18 18 27 5 M27 5 l1-2 M9 21 l3 3 M6 26 l-2 2"/>',
 armor:'<path d="M16 4 l9 3 v8 q0 9-9 13 q-9-4-9-13 V7 Z M16 9 v13"/>',
 accessory:'<circle cx="16" cy="19" r="8"/><path d="M11 11 L16 4 L21 11 L16 14 Z"/>',
 potion:'<path d="M13 5 h6 M14 5 v6 l-5 8 a7 7 0 0 0 14 0 l-5-8 V5 M10 20 q6-3 12 0"/>',
 crystal:'<path d="M16 3 L25 13 L16 29 L7 13 Z M7 13 h18 M16 3 l-4 10 4 16 4-16"/>',
 ore:'<path d="M6 24 L11 10 L21 7 L27 17 L23 25 Z M11 10 l6 7 10 0 M17 17 l-2 8"/>',
 meat:'<path d="M10 22 a8 8 0 1 1 9-11 l6 6 M25 17 l3 3 M28 20 a2.5 2.5 0 1 1-3-3"/>',
 material:'<path d="M9 12 q7-6 14 0 l2 14 q-9 4-18 0 Z M9 12 q7 4 14 0"/>'};
export function itemIconHtml(id){const tier=rarityTierOf(id),kind=itemIconKind(id);
 const _ic=(typeof ASSET_CONFIG!=='undefined'&&ASSET_CONFIG.ITEM_ICONS)?ASSET_CONFIG.ITEM_ICONS[id]:null;
 if(_ic)return '<span class="itemIcon rarity-'+tier+'" title="'+RARITY_TIER_NAME[tier]+'" aria-hidden="true"><img class="itemIconImg" src="./assets/items/'+_ic+'.webp" alt="" onerror="this.remove()"></span>';
 return '<span class="itemIcon rarity-'+tier+'" title="'+RARITY_TIER_NAME[tier]+'" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(_SVG_PATHS[kind]||_SVG_PATHS.material)+'</svg></span>';}

// 補丁六：系統頻道（Chat/Event Log）＋ DOM HUD 更新（只讀狀態，不改玩法/數值/存檔）
export const _logSeen={};
export const chatFilter={npc:true,monster:true,system:true};
export function logMsg(kind,text){const _fk=kind==='drop'?'system':kind;if(kind!=='player'&&kind!=='gm'&&chatFilter[_fk]===false)return;const now=Date.now(),key=kind+'|'+text;if(kind!=='player'&&kind!=='gm'&&_logSeen[key]&&now-_logSeen[key]<4000)return;_logSeen[key]=now;const box=document.getElementById('chatLines');if(!box)return;const div=document.createElement('div');div.className='log-'+kind;div.textContent=({npc:'[NPC] ',monster:'[怪物/領主] ',system:'[系統] ',drop:'[掉落] ',player:'[玩家] ',gm:'[GM] '}[kind]||'')+text;box.appendChild(div);while(box.children.length>50)box.removeChild(box.firstChild);if(Object.keys(_logSeen).length>200)for(const k in _logSeen)if(now-_logSeen[k]>4000)delete _logSeen[k];box.scrollTop=box.scrollHeight;}
export function questText(){const bc=S.player.bossCleared||{};const sceneName=({TOWN:'城鎮',FIELD:'野外',LABYRINTH:'迷宮',BOSS:'領主房'})[S.player.scene]||S.player.scene;let main;
 // 6-5：初始主線導引——未接當前主線時左上角一開局即指引尋找發布 NPC（第 1 層為攻略組情報官）
 ensureQuestState();const _tut=tutorialQ0Text();if(_tut)main=_tut;const q=currentQuest();const qst=q?S.player.mainQuests[q.floor].state:null;
 if(_tut){}else if(q&&qst==='available')main=(q.floor===INITIAL_QUEST_GUIDE.floor)?INITIAL_QUEST_GUIDE.text:'【主線導引】尋找「'+q.npcName+'」接取第 '+q.floor+' 層任務';
 else if(q&&qst==='active')main='【主線】《'+q.title+'》'+questStepText(q);
 else if(q&&qst==='ready')main='【主線】《'+q.title+'》目標完成，回去找「'+(q.returnName||q.npcName)+'」回報領獎';
 else{const tf=[1,2,3,4,5,6,7,8,9,10].find(f=>!bc[f]);if(!tf)main='【前十層全破】《前線攻略組英雄》自由探索、打寶強化或重刷領主';else main='【第 '+tf+' 層目標】擊敗'+BOSS_CONFIG[tf].name+' → '+(tf<10?'挑戰迷宮領主、解鎖第 '+(tf+1)+' 層':'完成前十層攻略、獲得《前線攻略組英雄》稱號');}
 return '<b>任務追蹤</b> '+main+'<br><span style="color:#ffd76a">🧭 點擊此面板自動尋路（再點取消）</span><br>目前：第 '+S.player.floor+' 層・'+sceneName+'・累計擊殺 '+(S.player.kills||0)+'・已解鎖至第 '+S.player.unlocked+' 層';}
export function nearInteractable(){if(S.player.dead||S.paused)return false;for(const p of S.map.props)if(dist(S.player,p)<((p.kind==='questSilica'||p.kind==='storyRapier')?2.2:1.6)&&hasLOS(S.player,p))return true;if(S.map.chest&&!S.map.chest.opened&&dist(S.player,S.map.chest)<1.4)return true;if(S.map.bossDoor&&dist(S.player,S.map.bossDoor)<1.6)return true;return false;}
export const npcLines={};
export const _uiCache={};
export function _setText(id,v){if(_uiCache[id]!==v){_uiCache[id]=v;const el=document.getElementById(id);if(el)el.textContent=v;}}
export function updatePatch6UI(){const p=clamp(S.player.hp/maxHp(),0,1);const fill=document.getElementById('hpFill');if(fill){fill.style.width=(p*100)+'%';fill.style.background=hpColor(p);}const ef=document.getElementById('expFill');if(ef)ef.style.width=(clamp(S.player.exp/(500*S.player.level),0,1)*100)+'%';
 {const _af=document.getElementById('avatarFace'),_acfg=charSpriteConfig(S.player.leaderId);
  if(_af){if(_acfg){const _akey=S.player.leaderId+'|'+_acfg.src;if(_af.dataset.spriteSrc!==_akey){_af.dataset.spriteSrc=_akey;_af.innerHTML='<img class="hudAvatarThumb" src="'+_acfg.src+'" alt=""'+(_acfg.tint?' style="filter:'+_acfg.tint+'" data-tint="1"':'')+' onerror="this.parentNode.textContent=\''+String(leader().name).charAt(0)+'\'">';}} // 8-5 共用圖換隊長也要更新色調
   else{if(_af.dataset.spriteSrc){delete _af.dataset.spriteSrc;_af.textContent='';}_setText('avatarFace',((S.player.playerName||leader().name||'新').charAt(0)));}}}_setText('hudName',(S.player.title?'《'+S.player.title+'》':'')+(S.player.playerName||'無名攻略者')+'・'+leader().name+' Lv'+S.player.level+(S.player.poison>0?'  ☠中毒':'')+(S.player.slowT>0?'  ❄減速':'')+(S.godMode?'  🛡️無敵':''));_setText('hpText','HP '+Math.ceil(S.player.hp)+' / '+maxHp());
 _setText('hudSub','第 '+S.player.floor+' 層・'+({TOWN:'城鎮',FIELD:'野外',LABYRINTH:'迷宮',BOSS:'領主房'})[S.player.scene]+'・Col '+S.player.col+'・EXP '+S.player.exp+'/'+(500*S.player.level));
 const dot=document.getElementById('freeDot');if(dot){const fp=S.player.freePoints||0;dot.style.display=fp>0?'block':'none';if(fp>0)_setText('freeDot',String(fp));const md=document.getElementById('menuDot');if(md)md.style.display=fp>0?'block':'none';const mds=document.getElementById('menuDotSub');if(mds)mds.style.display=fp>0?'block':'none';}
 const qp=document.getElementById('questPanel');const qt=questText();if(qp&&_uiCache.quest!==qt){_uiCache.quest=qt;qp.innerHTML=qt;}
 _setText('cntPotion','x'+(S.player.bag.POTION_HP_SMALL||0));_setText('cntAntidote','x'+(S.player.bag.CRYSTAL_ANTIDOTE||0));_setText('cntCrystal','x'+(S.player.bag.CRYSTAL_TELEPORT||0));_setText('cntMeat','x'+(S.player.bag.RAGOUT_RABBIT_MEAT||0));
 const pb=document.querySelector('#itemBar button[data-item=potion]');if(pb)pb.style.background=S.player.potionCd>0?'conic-gradient(rgba(0,60,100,.85) '+(Math.min(1,S.player.potionCd/8)*360)+'deg, rgba(10,15,25,.82) 0deg)':'rgba(10,15,25,.82)';
 const ib=document.querySelector('#combat button[data-act=interact]');if(ib)ib.classList.toggle('ready',nearInteractable());
 {const _wt=weaponType(),_sig=S.player.leaderId+'|'+_wt.name+'|'+leader().ult.name;
  if(_uiCache.skillSig!==_sig){_uiCache.skillSig=_sig;
   const setBtn=(act,txt)=>{document.querySelectorAll('button[data-act='+act+']').forEach(b=>{b.innerHTML=txt;b.title=txt.replace(/<[^>]*>/g,' ');});};
   setBtn('sonic','K '+_wt.skill1.name);setBtn('skill2','R '+_wt.skill2.name);setBtn('ult','T '+leader().ult.name);}}
 if(S.banner&&S.bannerT>0&&S.banner!==S._lastBannerLogged){S._lastBannerLogged=S.banner;logMsg(/雜燴兔|警告|狂暴/.test(S.banner)?'monster':'system',S.banner);}if(S.bannerT<=0)S._lastBannerLogged='';
 for(const _n of NPC_CONFIG.TOWN_NPCS)npcLines[_n.kind]=_n.name+'：'+_n.greeting;npcLines.storyRapier='受困的閃光細劍使：救命……先清光周圍的怪物！';npcLines.questSilica='馴獸使少女：小龍受傷了，幫幫我……';npcLines.storyAxe='孤軍奮戰的巨斧戰士：暗影刺客太快了，幫我一把！';npcLines.storyElf='黑精靈騎士：水都的運河由我守護，攻略者。';npcLines.questBlack='黑衣劍士：跟緊我的劍。';npcLines.questElf9='黑精靈騎士：精靈戰爭的終點就在前方。';
 for(const pr of S.map.props){if(npcLines[pr.kind]&&dist(S.player,pr)<2.4&&hasLOS(S.player,pr)){const now=Date.now();if(!S._npcLogAt[pr.kind]||now-S._npcLogAt[pr.kind]>20000){S._npcLogAt[pr.kind]=now;logMsg('npc',npcLines[pr.kind]);}break;}}}
export function showPanel(html){S._panelSeq=(S._panelSeq||0)+1;S.paused=true;const o=document.getElementById('overlay');o.style.display='flex';
 const _pn=document.getElementById('panel');_pn.innerHTML=html;_pn.classList.toggle('storyCenter',html.includes('storyModal'));}
export function closePanel(){VN_STATE.advanceFn=null;if(S.player.dead&&S._deathPanelShown)return;S.paused=false;document.getElementById('overlay').style.display='none';}
export const _shopSel={};
export function shopDetailHtml(cfg,id){const it=ITEM_CONFIG[id];if(!it)return '';
 const e=cfg.itemsForSale.find(x=>x.itemId===id),locked=e&&S.player.unlocked<e.unlockFloor;
 const equipped=it.slot&&S.player.equip[it.slot]===id,afford=S.player.col>=it.price;
 const canBuy=!locked&&!equipped&&afford;
 let h='<div class="shopDetail"><div class="shopDetailName">'+itemIconHtml(id)+'<b>'+it.name+'</b>'+(isUpgradeEquip(id)?' <span class="upArrow">⬆</span>':'')+'</div>';
 h+='<p>'+itemDesc(id)+'</p><p>持有 x'+(S.player.bag[id]||0)+(equipped?'（已裝備）':'')+'／價格 '+it.price+' Col（持有 '+S.player.col+' Col）'+(locked?'／第 '+e.unlockFloor+' 層解鎖':'')+'</p>';
 h+='<button data-confirm-buy="'+id+'"'+(canBuy?'':' disabled class="buyGrey"')+'>💰確認購買（'+it.price+' Col）'+(!afford?'（柯爾不足）':equipped?'（已裝備）':locked?'（未解鎖）':'')+'</button></div>';
 return h;}
export function shopStockHtml(cfg,after){let h='';const sel=_shopSel[cfg.shopId]&&cfg.itemsForSale.some(e=>e.itemId===_shopSel[cfg.shopId])?_shopSel[cfg.shopId]:cfg.itemsForSale[0].itemId;
 _shopSel[cfg.shopId]=sel;
 for(const e of cfg.itemsForSale){const it=ITEM_CONFIG[e.itemId],locked=S.player.unlocked<e.unlockFloor,equipped=it.slot&&S.player.equip[it.slot]===e.itemId;
  h+='<button data-select="'+e.itemId+'" data-shop="'+cfg.shopId+'" class="'+(e.itemId===sel?'shopSel':'')+'"'+(locked?' style="opacity:.55"':'')+'>'+itemIconHtml(e.itemId)+it.name+(isUpgradeEquip(e.itemId)?' <span class="upArrow">⬆</span>':'')+(equipped?'（已裝備）':locked?'（第 '+e.unlockFloor+' 層解鎖）':'')+' — '+it.price+' Col'+(it.atk?'（ATK '+it.atk+'）':'')+(it.def?'（DEF '+it.def+'）':'')+(S.player.bag[e.itemId]?' 持有 x'+S.player.bag[e.itemId]:'')+'</button>';}
 h+=shopDetailHtml(cfg,sel);return h;}
export function bindShopButtons(after){document.querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>{_shopSel[b.dataset.shop]=b.dataset.select;if(after)after();});
 document.querySelectorAll('[data-confirm-buy]').forEach(b=>b.onclick=()=>{if(b.disabled)return;b.disabled=true;buyItem(b.dataset.confirmBuy,after);});
 document.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>sellItem(b.dataset.sell,after));
 document.querySelectorAll('[data-alchemy]').forEach(b=>b.onclick=()=>alchemy(+b.dataset.alchemy));
 document.querySelectorAll('[data-salvage]').forEach(b=>b.onclick=()=>salvageEquip(b.dataset.salvage));
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{const tb=b.dataset.tab;if(tb==='itemBuy')openItemShop('buy');else if(tb==='alchemy')openItemShop('alchemy');else if(tb==='equipBuy')openEquipShop('buy');else if(tb==='sell')openEquipShop('sell');else if(tb==='upgrade')openForge('upgrade');else if(tb==='salvage')openForge('salvage');});
 const c=document.querySelector('[data-close]');if(c)c.onclick=closePanel;}
export function openItemShop(tab){tab=tab||'buy';const cfg=SHOP_CONFIG.ITEM_SHOP;let h=npcHeadHtml('shopItem')+'<h2>'+cfg.npc+' — '+cfg.name+'（持有 '+S.player.col+' Col）</h2><button data-tab="itemBuy">購買</button><button data-tab="alchemy">素材煉金</button>';
 if(tab==='buy')h+=shopStockHtml(cfg);
 else for(let i=0;i<cfg.alchemyRecipes.length;i++){const r=cfg.alchemyRecipes[i];h+='<button data-alchemy="'+i+'">'+itemIconHtml(r.outputItemId)+'煉金：'+ITEM_CONFIG[r.reqMat].name+' x'+r.reqCount+'（持有 '+(S.player.bag[r.reqMat]||0)+'）+ '+r.colCost+' Col → '+ITEM_CONFIG[r.outputItemId].name+' x'+r.outputCount+'</button>';}
 h+='<button data-close="1">離開</button>';showPanel(h);bindShopButtons(()=>openItemShop(tab));}
export function openEquipShop(tab){tab=tab||'buy';const cfg=SHOP_CONFIG.EQUIP_SHOP;let h=npcHeadHtml('shopEquip')+'<h2>'+cfg.npc+' — '+cfg.name+'（持有 '+S.player.col+' Col）</h2><button data-tab="equipBuy">購買裝備</button><button data-tab="sell">出售道具</button>';
 if(tab==='buy')h+=shopStockHtml(cfg);
 else{h+='<h3>出售（素材半價，S級雜燴兔肉 2,000 Col 全價）</h3>';let any=false;for(const id in S.player.bag){const it=ITEM_CONFIG[id];if(it&&S.player.bag[id]>0){any=true;h+='<button data-sell="'+id+'">'+itemIconHtml(id)+'賣 '+it.name+' x'+S.player.bag[id]+'（'+(it.sellPrice||Math.floor(it.price/2))+' Col/個）</button>';}}if(!any)h+='<p>背包沒有可出售的物品</p>';}
 h+='<button data-close="1">離開</button>';showPanel(h);bindShopButtons(()=>openEquipShop(tab));}
export function openShop(){openItemShop('buy');}
export function openGate(tab){tab=tab==='field'?'field':'town';
 let h='<h2>轉移門管理員 — 轉移門廣場</h2><p>選擇目的地（僅顯示已解鎖樓層，已解鎖至第 '+S.player.unlocked+' 層）</p>';
 h+='<div style="display:flex;gap:8px;margin:8px 0"><button data-gate-tab="town" style="flex:1;'+(tab==='town'?'background:#2e5ad6;color:#fff;font-weight:bold':'opacity:.75')+'">🏰 城鎮</button><button data-gate-tab="field" style="flex:1;'+(tab==='field'?'background:#2e7d32;color:#fff;font-weight:bold':'opacity:.75')+'">⚔️ 野外</button></div>';
 for(let f=1;f<=Math.min(CONFIG.MAX_FLOOR,S.player.unlocked);f++){const rule=CONFIG.FLOOR_RULES[f],fc=FLOOR_CONFIG[f];if(!fc.playable)continue;
  const warn=f>=18?' ☠️永久陣亡':f>=15?' ⚠️掉裝':'';
  h+='<button data-floor="'+f+'" data-dest="'+(tab==='town'?'TOWN':'FIELD')+'"'+(f>=18?' style="border-color:#ff3b30;color:#ffb3ae"':f>=15?' style="border-color:#ff9a3d"':'')+'>'+(tab==='town'?'🏰':'⚔️')+' 第 '+f+' 層 '+fc.name+(tab==='town'?'・城鎮廣場':'・野外起點安全陣')+' — '+(rule==='SAFE'?'零懲罰':rule==='DROP_EQUIP'?'死亡掉一件裝備':'主控永久陣亡')+warn+'<br><small>'+(argoUnlocked(f)?bossDropText(f):'領主情報：？？？情報未解鎖（找阿爾戈接情報委託）')+'</small></button>';}
 h+='<button data-close="1">取消</button>';showPanel(h);
 document.querySelectorAll('[data-gate-tab]').forEach(b=>b.onclick=()=>openGate(b.dataset.gateTab));
 document.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{const f=+b.dataset.floor,dest=b.dataset.dest;closePanel();requestFloor(f,dest);});
 document.querySelector('[data-close]').onclick=closePanel;}
export function requestFloor(f,dest,opts){dest=dest==='TOWN'?'TOWN':'FIELD';
 if(!FLOOR_CONFIG[f]||f<1||f>CONFIG.MAX_FLOOR){S.bannerColor=null;S.banner='樓層不存在（1~20 層）';S.bannerT=3;return false;}
 if(f>S.player.unlocked){S.bannerColor=null;S.banner='尚未解鎖第 '+f+' 層';S.bannerT=2;return false;}
 if(f>=15&&!(opts&&opts.confirmed)){const perma=f>=18;
  const title=perma?'☠️ 永久陣亡警告':'⚠️ 掉裝警告';
  const body=perma
   ?'第 '+f+' 層 '+FLOOR_CONFIG[f].name+'：HP 歸零將<b>永久陣亡</b>（主控角色抹除、列入陣亡名單；原創新手不永久陣亡）。奇跡復活水晶自動 20% 復活（單場上限 1 次）、一般復活水晶死亡當下彈窗滿血復活。目前持有一般復活水晶 x'+(S.player.bag.REVIVE_CRYSTAL_NORMAL||0)+'、奇跡復活水晶 x'+(S.player.bag.REVIVE_CRYSTAL||0)+'。強烈建議先至道具店購買「一般復活水晶（10,000 Col）」保命！'
   :'第 '+f+' 層 '+FLOOR_CONFIG[f].name+'：死亡將<b>隨機掉落一件穿戴裝備</b>（死亡地點遺失光點可重返撿回一次，訓練劍保底不卡關）。建議攜帶復活水晶：目前持有一般復活水晶 x'+(S.player.bag.REVIVE_CRYSTAL_NORMAL||0)+'、奇跡復活水晶 x'+(S.player.bag.REVIVE_CRYSTAL||0)+'。';
  S.gateWarnOpen=true;showPanel('<h2 class="warn"'+(perma?' style="color:#ff3b30"':' style="color:#ff9a3d"')+'>'+title+' — 前往第 '+f+' 層'+(dest==='TOWN'?'城鎮':'野外')+'</h2><p>'+body+'</p><button id="gateWarnYes"'+(perma?' style="background:#7a1410;color:#ffe8e8;border-color:#ff3b30"':'')+'>確認傳送</button><button id="gateWarnNo">取消（留在原地）</button>');
  document.getElementById('gateWarnYes').onclick=()=>{S.gateWarnOpen=false;closePanel();requestFloor(f,dest,{confirmed:true});};
  document.getElementById('gateWarnNo').onclick=()=>{S.gateWarnOpen=false;closePanel();S.bannerColor=null;S.banner='已取消傳送，留在原地';S.bannerT=2;};
  return true;}
 enterScene(dest,f,dest==='TOWN'?{spawn:'plaza'}:null);return true;}
export function confirmMeat(){if((S.player.bag.RAGOUT_RABBIT_MEAT||0)<=0){S.bannerColor=null;S.banner='沒有S級雜燴兔肉';S.bannerT=2;return;}showPanel('<h2>S級雜燴兔肉</h2><p>確定要直接食用（永久 HP+50）嗎？若想換取 2000 Col 請前往城鎮商店出售區出售</p><button id="eatMeat">確定食用</button><button id="cancelMeat">取消</button>');document.getElementById('eatMeat').onclick=()=>{if((S.player.bag.RAGOUT_RABBIT_MEAT||0)<=0){closePanel();return;}addItem('RAGOUT_RABBIT_MEAT',-1);S.player.permHp=Math.min(5000,(S.player.permHp||0)+50);S.player.hp=Math.min(maxHp(),S.player.hp+50);S.bannerColor=null;S.banner='食用S級雜燴兔肉：最大HP永久+50';S.bannerT=3;save(true);closePanel();};document.getElementById('cancelMeat').onclick=closePanel;}
// ===== 8-2（Build 6-2）背包／雙人裝備拆分 =====
export const EQUIP_SLOTS=['WEAPON','OFFHAND','HELM','ARMOR','GLOVES','BOOTS','ACCESSORY'];
export const EQUIP_SLOT_NAME={WEAPON:'主武器',OFFHAND:'副手/盾牌',HELM:'頭盔',ARMOR:'胸甲',GLOVES:'護手/手套',BOOTS:'靴子/護腿',ACCESSORY:'飾品'};
export function equipCharId(who){return who==='partner'?S.player.partnerId:S.player.leaderId;}
export function equipCompareText(id,who){const charId=equipCharId(who);const label=who==='partner'?'搭檔':'隊長';
 if(!charId)return label+'：（無搭檔）';
 const cur=equipOfChar(charId)[ITEM_CONFIG[id].slot];const diff=equipPower(id)-(cur?equipPower(cur):0);
 return label+' '+CHARACTER_ROSTER[charId].name+' 目前：'+(cur?ITEM_CONFIG[cur].name+'（戰力 '+equipPower(cur)+'）':'（無）')+' → 戰力 '+(diff>0?'+'+diff+' ⬆':diff<0?String(diff):'±0');}
export function bagDetailHtml(id){const it=ITEM_CONFIG[id];if(!it)return '';
 let h='<div class="bagDetail"><div class="shopDetailName">'+itemIconHtml(id)+'<b>'+it.name+'</b> x'+(S.player.bag[id]||0)+'</div><p>'+itemDesc(id)+'</p>';
 if(it.slot){h+='<p>'+equipCompareText(id,'leader')+'<br>'+equipCompareText(id,'partner')+'</p>';
  for(const who of['leader','partner']){const cid=equipCharId(who),sig=cid&&SIGNATURE_GEAR[cid];
   if(sig&&sig.itemId===id)h+='<p><span class="sigBadge">✨ '+CHARACTER_ROSTER[cid].name+'專屬共鳴【'+sig.name+'】</span> '+sig.desc+'</p>';}
  h+='<p>🎒 背包僅供檢視，不會在此穿戴。請至 ⚔️ 雙人裝備（G 鍵／頭像選單）換裝。</p><button data-open-equip="1">⚔️ 開啟雙人裝備</button>';}
 return h+'</div>';}
export function openBag(detailId){let h='<h2>🎒 道具背包</h2><p>Lv'+S.player.level+' HP '+Math.ceil(S.player.hp)+'/'+maxHp()+' ATK '+playerAtk()+' DEF '+playerDef()+' 柯爾 '+S.player.col+'</p>';
 h+='<p>背包純檢視＋消耗品使用；點裝備只顯示說明與戰力比較，不穿戴。換裝請至 ⚔️ 雙人裝備（G）。</p>';
 for(const who of['leader','partner']){const cid=equipCharId(who);
  h+='<p>'+(who==='leader'?'👑 隊長':'⚔️ 搭檔')+'：'+(cid?CHARACTER_ROSTER[cid].name+'｜'+EQUIP_SLOTS.map(slot=>{const eid=equipOfChar(cid)[slot];return EQUIP_SLOT_NAME[slot]+' '+(eid?ITEM_CONFIG[eid].name:'（無）');}).join('／'):'（無搭檔）')+'</p>';}
 if(detailId&&ITEM_CONFIG[detailId]&&(S.player.bag[detailId]||0)>0)h+=bagDetailHtml(detailId);
 for(const id in S.player.bag){if(S.player.bag[id]>0){const it=ITEM_CONFIG[id];if(!it)continue;
  h+='<button data-eq="'+id+'">'+itemIconHtml(id)+it.name+(it.slot&&(isUpgradeEquip(id,S.player.leaderId)||(S.player.partnerId&&isUpgradeEquip(id,S.player.partnerId)))?' <span class="upArrow">⬆</span>':'')+' x'+S.player.bag[id]+(it.slot?'（點看說明）':id==='RAGOUT_RABBIT_MEAT'?'（點擊食用：永久HP+50；或商店賣2000）':'')+'</button>';}}
 h+='<button data-open-equip="1">⚔️ 雙人裝備（G）</button><p>快捷鍵：1 藥水／2 解毒水晶／3 轉移水晶（Boss房禁用）／C 選單／E 互動／B 背包／G 雙人裝備</p><button data-close="1">關閉</button>';showPanel(h);
 document.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{const it=ITEM_CONFIG[b.dataset.eq];
  if(it.id==='POTION_HP_SMALL'){closePanel();usePotion();return;}
  if(it.id==='CRYSTAL_ANTIDOTE'){closePanel();useAntidote();return;}
  if(it.id==='POTION_ATK_BUFF'){closePanel();usePowerPotion();return;}
  if(it.id==='REVIVE_CRYSTAL'){S.bannerColor=null;S.banner='奇跡復活水晶：死亡時自動消耗並以 20% HP 復活（單場戰鬥上限 1 次）';S.bannerT=2.5;return;}
  if(it.id==='REVIVE_CRYSTAL_NORMAL'){S.bannerColor=null;S.banner='一般復活水晶：7層以上死亡當下彈窗使用，滿血復活';S.bannerT=2.5;return;}
  if(it.id==='REVIVE_CRYSTAL_ADVANCED'){S.bannerColor=null;S.banner='高級復活水晶：城鎮小隊編制所點擊已陣亡夥伴事後復活';S.bannerT=2.5;return;}
  if(it.id==='RAGOUT_RABBIT_MEAT'){showPanel('<h2>S級雜燴兔肉</h2><p>確定要直接食用（永久 HP+50）嗎？若想換取 2000 Col 請前往城鎮商店出售區出售</p><button id="eatMeat">確定食用</button><button id="cancelMeat">取消</button>');document.getElementById('eatMeat').onclick=()=>{if((S.player.bag.RAGOUT_RABBIT_MEAT||0)<=0){openBag();return;}addItem('RAGOUT_RABBIT_MEAT',-1);S.player.permHp=Math.min(5000,(S.player.permHp||0)+50);S.player.hp=Math.min(maxHp(),S.player.hp+50);S.bannerColor=null;S.banner='食用S級雜燴兔肉：最大HP永久+50';S.bannerT=3;save(true);openBag();};document.getElementById('cancelMeat').onclick=()=>openBag();return;}
  openBag(it.id);});
 document.querySelectorAll('[data-open-equip]').forEach(b=>b.onclick=()=>openEquip());
 document.querySelector('[data-close]').onclick=closePanel;return true;}
export function equipSlotHtml(who,slot,sel){const cid=equipCharId(who);
 if(!cid)return '<button class="equipSlot equipEmpty" data-equip-slot="'+who+':'+slot+'" disabled>'+EQUIP_SLOT_NAME[slot]+'：（無搭檔）</button>';
 const eid=equipOfChar(cid)[slot];const sig=eid&&SIGNATURE_GEAR[cid]&&SIGNATURE_GEAR[cid].itemId===eid?SIGNATURE_GEAR[cid]:null;
 const on=sel&&sel.who===who&&sel.slot===slot;
 return '<button class="equipSlot'+(on?' shopSel':'')+'" data-equip-slot="'+who+':'+slot+'" aria-pressed="'+!!on+'">'+EQUIP_SLOT_NAME[slot]+'：'+(eid?itemIconHtml(eid)+ITEM_CONFIG[eid].name+'（戰力 '+equipPower(eid)+'）':'（無）')+(sig?' <span class="sigBadge">✨共鳴【'+sig.name+'】</span>':'')+'</button>';}
export function applyEquipChange(who,slot,itemId){const cid=equipCharId(who);const it=ITEM_CONFIG[itemId];
 if(!cid||!it||it.slot!==slot||(S.player.bag[itemId]||0)<=0)return false;
 ensureCharStates();const eq=who==='leader'?S.player.equip:S.player.charStates[cid].equip;
 addItem(itemId,-1);const old=eq[slot];if(old)addItem(old,1);eq[slot]=itemId;
 if(who==='leader')S.player.hp=Math.min(S.player.hp,maxHp());
 syncCharState();tutorialOnEquip();save(true);return true;}
export function applyEquipUnequip(who,slot){const cid=equipCharId(who);if(!cid)return false;
 ensureCharStates();const eq=who==='leader'?S.player.equip:S.player.charStates[cid].equip;
 const old=eq[slot];if(!old)return false;eq[slot]=null;addItem(old,1);
 if(who==='leader')S.player.hp=Math.min(S.player.hp,maxHp());
 syncCharState();save(true);return true;}
export function applyEquipSwap(slot){if(!S.player.partnerId)return false;
 ensureCharStates();const peq=S.player.charStates[S.player.partnerId].equip;
 const tmp=S.player.equip[slot];S.player.equip[slot]=peq[slot]||null;peq[slot]=tmp||null;
 S.player.hp=Math.min(S.player.hp,maxHp());syncCharState();tutorialOnEquip();save(true);return true;}
export function openEquip(sel){ensureCharStates();syncCharState();
 let h='<h2>⚔️ 雙人裝備</h2><p>共用背包；點裝備格列出可替換該部位的背包裝備，點選即換裝（舊裝備回背包）。</p>';
 const sigs=activeSignatures();
 if(sigs.length)h+=sigs.map(x=>'<p><span class="sigBadge">✨專屬技能已啟動【'+x.name+'】</span> '+x.charName+'：'+x.desc+'</p>').join('');
 h+='<div class="equipCols">';
 for(const who of['leader','partner']){const cid=equipCharId(who);
  h+='<div class="equipCol'+(cid?'':' equipNoPartner')+'"><h3>'+(who==='leader'?'👑 隊長':'⚔️ 搭檔')+'</h3>';
  if(cid)h+='<div class="equipWho">'+charAvatarHtml(cid)+'<b>'+CHARACTER_ROSTER[cid].name+'</b></div>';
  else h+='<p class="equipHint">尚未編入搭檔：回城至小隊編制（P）編入後即可替搭檔換裝。</p>';
  for(const slot of EQUIP_SLOTS)h+=equipSlotHtml(who,slot,sel);
  h+='</div>';}
 h+='</div>';
 if(sel&&equipCharId(sel.who)){const cid=equipCharId(sel.who),cur=equipOfChar(cid)[sel.slot];
  h+='<h3>'+(sel.who==='leader'?'隊長':'搭檔')+'・'+EQUIP_SLOT_NAME[sel.slot]+'可替換裝備</h3>';
  let any=false;
  for(const id in S.player.bag){const it=ITEM_CONFIG[id];
   if(!it||it.slot!==sel.slot||(S.player.bag[id]||0)<=0)continue;any=true;
   const diff=equipPower(id)-(cur?equipPower(cur):0);
   const sig=SIGNATURE_GEAR[cid]&&SIGNATURE_GEAR[cid].itemId===id;
   h+='<button data-equip-candidate="'+id+'">'+itemIconHtml(id)+it.name+' x'+S.player.bag[id]+'（戰力 '+equipPower(id)+'，'+(diff>0?'+'+diff:diff<0?String(diff):'±0')+'）'+(diff>0?' <span class="upArrow">⬆</span>':'')+(sig?' <span class="sigBadge">✨共鳴【'+SIGNATURE_GEAR[cid].name+'】</span>':'')+'<br><small>'+itemDesc(id)+'</small></button>';}
  if(!any)h+='<p>背包沒有可替換的'+EQUIP_SLOT_NAME[sel.slot]+'。</p>';
  const otherWho=sel.who==='leader'?'partner':'leader',ocid=equipCharId(otherWho);
  if(ocid){const oid=equipOfChar(ocid)[sel.slot];
   if(oid!==cur)h+='<button data-equip-swap="1">🔁 與'+(otherWho==='leader'?'隊長':'搭檔')+'互換'+EQUIP_SLOT_NAME[sel.slot]+'（對方：'+(oid?ITEM_CONFIG[oid].name+'，戰力 '+equipPower(oid):'（無）')+'）</button>';}
  if(cur)h+='<button data-equip-unequip="1">卸下'+ITEM_CONFIG[cur].name+'（回背包）</button>';}
 h+='<button data-open-bag="1">🎒 道具背包（B）</button><button data-close="1">關閉</button>';showPanel(h);
 document.querySelectorAll('[data-equip-slot]').forEach(b=>b.onclick=()=>{const[who,slot]=b.dataset.equipSlot.split(':');openEquip({who,slot});});
 document.querySelectorAll('[data-equip-candidate]').forEach(b=>b.onclick=()=>{if(sel&&applyEquipChange(sel.who,sel.slot,b.dataset.equipCandidate))openEquip(sel);});
 const sw=document.querySelector('[data-equip-swap]');if(sw)sw.onclick=()=>{if(sel&&applyEquipSwap(sel.slot))openEquip(sel);};
 const un=document.querySelector('[data-equip-unequip]');if(un)un.onclick=()=>{if(sel&&applyEquipUnequip(sel.who,sel.slot))openEquip(sel);};
 document.querySelector('[data-open-bag]').onclick=()=>openBag();
 document.querySelector('[data-close]').onclick=closePanel;return true;}
export function openStats(){const st=S.player.stats,cs=getComputedStats();
 let h='<h2>四維素質（自由點 '+(S.player.freePoints||0)+'）</h2>'+activeSignatures().map(x=>'<p><span class="sigBadge">✨專屬技能已啟動【'+x.name+'】</span> '+x.charName+'：'+x.desc+'</p>').join('')+'<p>攻擊 '+cs.atk+' 防禦 '+cs.def+' HP上限 '+cs.maxHp+' 暴擊 '+Math.round(cs.crit*100)+'% 跑速 '+cs.moveSpeed.toFixed(2)+' 硬直 '+cs.recovery.toFixed(2)+'s</p>';
 for(const k of['str','agi','vit','dex'])h+='<button data-stat="'+k+'">'+({str:'STR 力量（+2攻）',agi:'AGI 敏捷（+1.5%暴擊/跑速）',vit:'VIT 體力（+20HP/+1防）',dex:'DEX 靈巧（-0.02s硬直）'})[k]+'：'+st[k]+' ＋</button>';
 h+='<p>配點不可逆（可洗點重置）；DEX23達硬直下限、AGI暴擊/跑速有上限，封頂後再點無收益。</p><button id="respec">洗點（500柯爾，退回全部點數）</button><button data-close="1">關閉（C）</button>';showPanel(h);
 document.getElementById('respec').onclick=()=>{if(S.player.col<500){S.bannerColor=null;S.banner='柯爾不足';S.bannerT=2;return;}S.player.col-=500;S.player.freePoints=(S.player.freePoints||0)+st.str+st.agi+st.vit+st.dex;S.player.stats={str:0,agi:0,vit:0,dex:0};S.player.hp=Math.min(S.player.hp,maxHp());save(true);openStats();};
 document.querySelectorAll('[data-stat]').forEach(b=>b.onclick=()=>{if((S.player.freePoints||0)<=0){S.bannerColor=null;S.banner='自由點不足';S.bannerT=1.5;return;}S.player.freePoints--;S.player.stats[b.dataset.stat]++;save(true);openStats();});
 document.querySelector('[data-close]').onclick=closePanel;}
export function upgradeTier(nextLv){return UPGRADE_CONFIG.tiers.find(x=>nextLv>=x.minLv&&nextLv<=x.maxLv)||UPGRADE_CONFIG.tiers[UPGRADE_CONFIG.tiers.length-1];}
export function openForge(tab,sel){tab=tab||'upgrade';
 if(tab==='salvage'){let h2=npcHeadHtml('forge')+'<h2>'+SHOP_CONFIG.BLACKSMITH.npc+' — '+SHOP_CONFIG.BLACKSMITH.name+'（持有 '+S.player.col+' Col）</h2><button data-tab="upgrade">裝備強化</button><button data-tab="salvage">裝備拆解</button><h3>拆解多餘裝備（1層→野豬獠牙x2／2層→精鋼礦x2／3層→秘銀結晶x2）</h3>';let any=false;for(const id in S.player.bag){const it=ITEM_CONFIG[id];if(it&&it.slot&&!it.undroppable&&S.player.bag[id]>0){any=true;const fl=EQUIP_FLOOR[id]||1,y=SHOP_CONFIG.BLACKSMITH.salvageYield['FLOOR_'+fl+'_EQUIP'];h2+='<button data-salvage="'+id+'">'+itemIconHtml(id)+'拆解 '+it.name+' x'+S.player.bag[id]+' → '+ITEM_CONFIG[y.matId].name+' x'+y.count+'</button>';}}if(!any)h2+='<p>背包沒有可拆解的裝備（已裝備的不在此列）</p>';h2+='<button data-close="1">離開</button>';showPanel(h2);bindShopButtons(()=>openForge('salvage'));return;}
 // 10-3 補完：雙人六槽強化 UI（隊長/搭檔切換＋六槽選擇器＋顏色徽章＋詳情）
 ensureCharStates();
 let who=(sel&&sel.who)||window._forgeWho||'leader';
 if(who==='partner'&&!S.player.partnerId)who='leader';
 let slot=(sel&&sel.slot)||window._forgeSlot||'WEAPON';
 if(!FORGE_SLOTS.includes(slot))slot='WEAPON';
 window._forgeWho=who;window._forgeSlot=slot;
 const leaderName=CHARACTER_ROSTER[S.player.leaderId].name;
 const partnerName=S.player.partnerId?CHARACTER_ROSTER[S.player.partnerId].name:null;
 const eq=forgeEquipOf(who)||{};
 S.player.upgrades=S.player.upgrades||{};
 let h='<div class="forgePanel">'+npcHeadHtml('forge')+'<h2>'+SHOP_CONFIG.BLACKSMITH.npc+' — '+SHOP_CONFIG.BLACKSMITH.name+'（持有 '+S.player.col+' Col）</h2><button data-tab="upgrade">裝備強化</button><button data-tab="salvage">裝備拆解</button>'
  +(window._forgeMsg?'<p class="gold">'+window._forgeMsg+'</p>':'')
  +'<div class="forgeWhoRow"><button data-forge-who="leader" class="'+(who==='leader'?'shopSel':'')+'" aria-pressed="'+(who==='leader')+'">👑 隊長 '+leaderName+'</button>'
  +'<button data-forge-who="partner" class="'+(who==='partner'?'shopSel':'')+'" aria-pressed="'+(who==='partner')+'"'+(partnerName?'':' disabled')+'>⚔️ 搭檔 '+(partnerName||'（無搭檔，未上陣）')+'</button></div>'
  +'<p>材料來源：野豬獠牙（1層野豬）、精鋼礦（2層）、秘銀結晶（3層起）；主武器上限一般 +10／聖潔細劍 +15，其餘部位依顏色 白+5／藍+8／紫+12／金+15</p>'
  +'<div class="forgeSlots">';
 for(const sl of FORGE_SLOTS){const eid=eq[sl],on=sl===slot;
  if(eid){const rt=RARITY_TIERS[rarityOfItem(eid)],lv=S.player.upgrades[eid]||0;
   h+='<button data-forge-slot="'+sl+'" class="forgeSlot'+(on?' shopSel':'')+'" aria-pressed="'+on+'" style="border-color:'+rt.color+'">'+EQUIP_SLOT_NAMES[sl]+'：'+itemIconHtml(eid)+ITEM_CONFIG[eid].name+' +'+lv+' <span class="forgeBadge" style="color:'+rt.color+';border-color:'+rt.color+'">'+rt.name+'</span></button>';}
  else h+='<button data-forge-slot="'+sl+'" class="forgeSlot forgeEmpty'+(on?' shopSel':'')+'" aria-pressed="'+on+'">'+EQUIP_SLOT_NAMES[sl]+'：（無裝備）</button>';}
 h+='</div>';
 const id=eq[slot];
 if(!id){h+='<div class="forgeDetail"><p>'+EQUIP_SLOT_NAMES[slot]+'：（無裝備），此槽不可強化。</p><button id="doUpgrade" disabled>強化</button></div>';}
 else{const rt=RARITY_TIERS[rarityOfItem(id)],lv=S.player.upgrades[id]||0,max=forgeMaxLv(slot,id);
  h+='<div class="forgeDetail"><p><span class="forgeBadge" style="color:'+rt.color+';border-color:'+rt.color+'">'+rt.name+'</span> '+ITEM_CONFIG[id].name+' +'+lv+'／上限 +'+max
   +(who==='leader'&&slot==='WEAPON'?'（攻擊 '+playerAtk()+'）':'')+'</p>';
  if(lv>=max)h+='<p>已達最高強化 +'+max+'</p><button id="doUpgrade" disabled>強化（已滿級）</button>';
  else{const tier=upgradeTier(lv+1),haveMat=S.player.bag[tier.reqMat]||0,haveStone=S.player.bag.PROTECT_STONE||0;
   const lackCol=S.player.col<tier.colCost,lackMat=haveMat<tier.matCount;
   h+='<p>下一級 +'+(lv+1)+'：成功率 '+Math.round(tier.successRate*100)+'%／'+tier.colCost+' 柯爾（持有 '+S.player.col+'）／'+ITEM_CONFIG[tier.reqMat].name+' x'+tier.matCount+'（持有 '+haveMat+'）'
    +(tier.successRate<1?(tier.noDowngrade?'，失敗不降級':'，失敗倒扣1級'):'')+'</p>';
   if(lackCol)h+='<p class="forgeWarn">⚠️ Col 不足：還差 '+(tier.colCost-S.player.col)+' Col，不會扣除任何資源。</p>';
   if(lackMat)h+='<p class="forgeWarn">⚠️ 材料不足：'+ITEM_CONFIG[tier.reqMat].name+' 還差 '+(tier.matCount-haveMat)+' 個，不會扣除任何資源。</p>';
   h+='<label><input type="checkbox" id="useProtect"'+(haveStone<=0?' disabled':'')+'> 使用鍛造保護石（持有 '+haveStone+'，失敗不降級'+(haveStone<=0?'，無保護石不可勾選':'')+'）</label>'
    +'<button id="doUpgrade"'+((lackCol||lackMat)?' disabled':'')+'>強化'+((lackCol||lackMat)?'（資源不足）':'')+'</button>';}
  h+='</div>';}
 h+='<button data-close="1">離開</button></div>';showPanel(h);
 document.querySelectorAll('[data-forge-who]').forEach(b=>b.onclick=()=>{if(!b.disabled)openForge('upgrade',{who:b.dataset.forgeWho,slot});});
 document.querySelectorAll('[data-forge-slot]').forEach(b=>b.onclick=()=>openForge('upgrade',{who,slot:b.dataset.forgeSlot}));
 const btn=document.getElementById('doUpgrade');
 if(btn&&!btn.disabled)btn.onclick=()=>{const chk=document.getElementById('useProtect');
  const r=forgeUpgradeSlot(who,slot,!!(chk&&chk.checked));
  if(!r.ok)window._forgeMsg={ 'empty-slot':'此槽無裝備，不可強化','max':'已達強化上限','col':'Col 不足，未扣除任何資源','mat':'材料不足，未扣除任何資源','protect':'保護石不足，未扣除任何資源','no-char':'無搭檔，未上陣'}[r.reason]||'無法強化';
  openForge('upgrade',{who,slot});};
 bindShopButtons(()=>openForge('upgrade',{who,slot}));}
export const touchCdBtns={};
export function updateTouchCd(){const map2={sonic:[S.player.skill1Cd||0,weaponType().skill1.cd],skill2:[S.player.skill2Cd||0,weaponType().skill2.cd],switch:[S.player.switchCd||0,10],ult:[S.player.ultCd||0,leader().ult.cd],dodge:[Math.max(0,S.player.dodgeCd||0),0.9],sprint:[Math.max(0,S.player.sprintCd||0),3.0],atk:[Math.max(0,S.player.atkCd||0),weaponType().atkCd]};for(const k in map2){const b=touchCdBtns[k];if(!b)continue;const cd=map2[k][0],mx=map2[k][1];b.style.background=cd>0?'conic-gradient(rgba(0,60,100,.85) '+(Math.min(1,cd/mx)*360)+'deg, rgba(10,15,25,.8) 0deg)':'rgba(10,15,25,.8)';b.style.boxShadow=cd<=0?'0 0 8px rgba(61,220,90,.8)':'none';b.title=cd>0?cd.toFixed(1)+'s':'就緒';}}
export const joy=document.getElementById('joy'),joyKnob=document.getElementById('joyKnob');
export function joyUpdate(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),l=Math.hypot(dx,dy)||1,c=Math.min(l,29);joyVec.x=dx/l*(c/29);joyVec.y=dy/l*(c/29);if(c/29>0.25&&S.autoPath)cancelAutoPath('manual');joyKnob.style.left=(29+dx/l*c)+'px';joyKnob.style.top=(29+dy/l*c)+'px';}
export const joyEnd=e=>{if(e.pointerId!==S.joyId)return;e.stopPropagation();S.joyId=null;joyVec.x=0;joyVec.y=0;joyKnob.style.left='29px';joyKnob.style.top='29px';};
export function syncJoyKnob(){if(S.joyId!==null)return;const dx=((keys['d']||keys['arrowright'])?1:0)-((keys['a']||keys['arrowleft'])?1:0),dy=((keys['s']||keys['arrowdown'])?1:0)-((keys['w']||keys['arrowup'])?1:0),l=Math.hypot(dx,dy)||1;joyKnob.style.left=(29+dx/l*(dx||dy?20:0))+'px';joyKnob.style.top=(29+dy/l*(dx||dy?20:0))+'px';}
export function ensureSprintButton(){const c=document.getElementById('combat');if(!c)return null;let b=c.querySelector('button[data-act=sprint]');if(!b){b=document.createElement('button');b.dataset.act='sprint';b.innerHTML='疾跑<br><small>Shift</small>';c.prepend(b);}b.style.display='block';b.style.visibility='visible';b.style.opacity='1';b.style.right='222px';b.style.bottom='22px';b.style.left='auto';b.style.top='auto';b.style.width='48px';b.style.height='48px';if(!b.dataset.bound){b.dataset.bound='1';b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();b.blur();if(S.player.dead||S.paused)return;trySprint();});}return b;}
export function syncSwitchBox(){const set=(id,v)=>{const el=document.getElementById(id);if(el)el.setAttribute('aria-pressed',String(!!v));};
 set('swExpand',S.isChatExpanded);set('swNpc',chatFilter.npc);set('swMonster',chatFilter.monster);set('swSystem',chatFilter.system);}
export function applyChatExpanded(){document.getElementById('chatLog').classList.toggle('collapsed',!S.isChatExpanded);const box=document.getElementById('chatLines');box.scrollTop=box.scrollHeight;syncSwitchBox();}
export const _swBind=(id,fn)=>document.getElementById(id).addEventListener('click',e=>{e.stopPropagation();e.preventDefault();fn();syncSwitchBox();e.currentTarget.blur();});
export function syncMenuDot(){const on=(S.player.freePoints||0)>0;for(const id of['menuDot','menuDotSub']){const md=document.getElementById(id);if(md)md.style.display=on?'block':'none';}return on;}
export function toggleSaoMenuGroup(name){let opened=null;document.querySelectorAll('#saoMenu .menuGroup').forEach(g=>{const on=g.dataset.group===name&&g.querySelector('.menuChildren').hidden;g.querySelector('.menuChildren').hidden=!on;const p=g.querySelector('.menuParent');p.setAttribute('aria-expanded',String(on));const ar=p.querySelector('.menuArrow');if(ar)ar.textContent=on?'▾':'▸';if(on)opened=name;});syncMenuDot();return opened;}
export function syncSoundMenuItem(){const b=document.getElementById('menuSound');if(b)b.textContent=SoundSynth.enabled?'🔊 系統音效：開啟':'🔇 系統音效：靜音';return SoundSynth.enabled;}
export function toggleSaoMenu(force){S.saoMenuOpen=force!==undefined?!!force:!S.saoMenuOpen;document.getElementById('saoMenu').classList.toggle('open',S.saoMenuOpen);if(S.saoMenuOpen){syncMenuDot();syncSaoMenuLocks();syncSoundMenuItem();}return S.saoMenuOpen;}
export function closeSaoMenu(){if(S.saoMenuOpen)toggleSaoMenu(false);}
export function openRename(){showPanel('<h2>✏️ 修改角色代號</h2><p>原創主角（NOVICE）代號，1~10 字</p><input id="renameInput" maxlength="10"><button id="renameOk">確認修改</button><button data-close="1">取消</button>');
 const inp=document.getElementById('renameInput');inp.value=S.player.playerName||'無名攻略者';
 document.getElementById('renameOk').onclick=()=>{const name=(inp.value||'').replace(/[<>&"']/g,'').trim().slice(0,10);if(!name){S.bannerColor='#ff7b7b';S.banner='代號不可空白（1~10 字）';S.bannerT=2.5;return;}S.player.playerName=name;save(true);closePanel();S.bannerColor=null;S.banner='角色代號已修改為「'+name+'」';S.bannerT=3;logMsg('system','角色代號修改為 '+name);updatePatch6UI();};
 document.querySelector('[data-close]').onclick=closePanel;return true;}
export function returnToLinkStart(){if(!confirm('確定要登出並返回 LINK START 畫面嗎？（未儲存的迷宮進度將會遺失）'))return false;
 closeSaoMenu();S.partner=null;S.monsters=[];S.floaters=[];S.banner='';S.bannerT=0;S.introWarnOpen=false;S.guideActive=false;S.camFocus=null;S.guideTargetKind=null;S.godMode=false;S.gmUnlocked=false;S.showSpriteBaseline=false;const _sbb=document.getElementById('spriteBaseline');if(_sbb)_sbb.checked=false;closeChatInput(true);const _dv2=document.getElementById('dv');if(_dv2)_dv2.style.display='none';const _gb=document.getElementById('guideBox'),_gs=document.getElementById('guideSkip');if(_gb){_gb.hidden=true;_gb.classList.remove('kayabaOpening');}if(_gs)_gs.hidden=true;S.guidePhase='opening';document.getElementById('introWarn').hidden=true;document.getElementById('overlay').style.display='none';S.player=newPlayer();showLinkStart();return true;}
export function openVersion(){let h='<h2>ℹ️ 版本與更新日誌</h2><p>當前版本：<b>'+VERSION_INFO.version+'</b>（'+VERSION_INFO.build+'）</p>';
 for(const c of VERSION_INFO.changelog)h+='<p><b>'+c.build+'</b>：'+c.note+'</p>';
 h+='<button id="verClose">關閉</button>';showPanel(h);document.getElementById('verClose').onclick=()=>closePanel();}
export function obEl(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
// 8-7 BS Company 啟動畫面（第一幕）：點擊/觸控/Enter/Space 解鎖音效＋提示音，0.6s 淡出接軌 LINK START；僅首次開啟，登出回 LINK 不重播
let bsSplashDismissed=false;
export function dismissBsSplash(){if(bsSplashDismissed)return false;const sp=document.getElementById('bs-splash-screen');if(!sp||sp.hidden)return false;bsSplashDismissed=true;unlockAudio();sp.classList.add('bsSplashFade');sp.setAttribute('aria-hidden','true');setTimeout(()=>{sp.hidden=true;sp.classList.remove('bsSplashFade');},600);return true;}
export function initBsSplash(){const sp=document.getElementById('bs-splash-screen');if(!sp||sp.dataset.bsBound)return false;sp.dataset.bsBound='1';const go=e=>{if(e)e.preventDefault();dismissBsSplash();};sp.addEventListener('click',go);sp.addEventListener('touchstart',go,{passive:false});sp.addEventListener('keydown',e=>{if(e.key==='Enter'||e.code==='Space'||e.key===' '){e.preventDefault();if(!e.repeat)dismissBsSplash();}});return true;}
export function showLinkStart(){S.onboardingActive=true;S.paused=true;const ob=document.getElementById('onboard'),body=document.getElementById('onboardBody');ob.hidden=false;ob.classList.remove('beam');body.innerHTML='';const btn=obEl('button','LINK START');btn.id='linkStartBtn';btn.dataset.beamMs=String(ONBOARDING_FLOW.beamMs);btn.onclick=()=>{btn.disabled=true;unlockAudio();ob.classList.add('beam');body.innerHTML='';const seq=obEl('div',null,'linkSeq');seq.id='linkSeq';body.appendChild(seq);const steps=['[ SYSTEM: NERVE GEAR LINKING... ]','[ SYNC RATE: 100% ]','[ WELCOME TO AINCRAD ]'];const total=ONBOARDING_FLOW.beamMs;steps.forEach((s,i)=>setTimeout(()=>{seq.textContent=s;seq.dataset.step=String(i+1);},Math.floor(total*i/steps.length)));setTimeout(()=>{ob.classList.remove('beam');showOnboardBranch();},total);};body.appendChild(btn);const sub=obEl('div','點擊啟動 — 解鎖音效並登入艾恩葛朗特');sub.style.color='#8fd8ff';body.appendChild(sub);}
export function showOnboardBranch(){const body=document.getElementById('onboardBody');body.innerHTML='';const info=peekSave();const panel=obEl('div',null,'obPanel');if(info){panel.appendChild(obEl('h2','歡迎回來，'+info.playerName));const cont=obEl('button','繼續攻略（第 '+info.floor+' 層 / Lv'+info.level+'）');cont.id='obContinue';cont.onclick=()=>continueGame();panel.appendChild(cont);const re=obEl('button','重新開始');re.id='obRestart';re.onclick=()=>{if(confirm('確定刪除現有存檔並重新開始？此動作無法復原。')){clearAllSaves();showCreatePanel();}};panel.appendChild(re);}else{body.appendChild(panel);showCreatePanel();return;}body.appendChild(panel);}
export function showCreatePanel(){const body=document.getElementById('onboardBody');body.innerHTML='';const panel=obEl('div',null,'obPanel');panel.appendChild(obEl('h2','角色建立'));panel.appendChild(obEl('p','輸入玩家代號，選擇披風外觀色系'));const input=document.createElement('input');input.id='obName';input.maxLength=ONBOARDING_FLOW.maxNameLen;input.value=ONBOARDING_FLOW.defaultName;panel.appendChild(input);let cape='deepBlue';const row=obEl('div',null,'capeRow');for(const k of ONBOARDING_FLOW.capeColors){const b=obEl('button',CAPE_COLORS[k].name);b.dataset.cape=k;b.style.background=CAPE_COLORS[k].hex;if(k===cape)b.classList.add('sel');b.onclick=()=>{cape=k;row.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x.dataset.cape===k));};row.appendChild(b);}panel.appendChild(row);const ok=obEl('button','進入世界');ok.id='obCreate';ok.onclick=()=>createCharacter(input.value,cape);panel.appendChild(ok);body.appendChild(panel);}
export function finishOnboarding(){S.onboardingActive=false;document.getElementById('onboard').hidden=true;S.paused=false;}
export function createCharacter(name,cape){clearAllSaves();S.player=newPlayer();S.player.playerName=(typeof name==='string'&&name.trim())?name.trim().slice(0,ONBOARDING_FLOW.maxNameLen):ONBOARDING_FLOW.defaultName;S.player.capeColor=CAPE_COLORS[cape]?cape:'deepBlue';S.player.leaderId='NOVICE';S.player.unlockedChars=['NOVICE'];S.player.equip.WEAPON='WPN_TRAINING_SWORD';S.player.col=ONBOARDING_FLOW.initial.col;S.player.bag.POTION_HP_SMALL=ONBOARDING_FLOW.initial.potions;finishOnboarding();enterScene('TOWN',1);save(true);S.bannerColor=null;S.banner='歡迎來到艾恩葛朗特，'+S.player.playerName;S.bannerT=3;startKayabaGuide();return true;}
export function continueGame(){const ok=load();finishOnboarding();if(!ok){S.player=newPlayer();enterScene('TOWN',1);save(true);showIntroWarning();return false;}if(!S.player.hasSeenIntro&&(S.player.level>1||(S.player.kills||0)>0||S.player.floor>1))S.player.hasSeenIntro=true;const sc=S.player.scene&&S.player.scene!=='TOWN'&&S.player.scene!=='BOSS'?S.player.scene:'TOWN';const hp0=S.player.hp;enterScene(sc,S.player.floor||1);S.player.hp=clamp(hp0,1,maxHp());S.bannerColor=null;S.banner='讀取存檔：Lv'+S.player.level+' 第'+S.player.floor+'層';S.bannerT=3;if(sc==='TOWN'&&S.player.floor===1&&!S.player.hasSeenIntro)startKayabaGuide();return true;}
export function clearSaveToLinkStart(){if(!confirm('一鍵清除全部存檔（主存檔＋手動槽）並重返 LINK START？'))return false;clearAllSaves();S.player=newPlayer();S.partner=null;S.monsters=[];closeSaoMenu();document.getElementById('overlay').style.display='none';S.introWarnOpen=false;document.getElementById('introWarn').hidden=true;S.banner='';S.bannerT=0;showLinkStart();return true;}
export function showIntroWarning(){if(S.player.hasSeenIntro)return false;if(!S.player.hasSeenGuide&&!S.guideActive)return startKayabaGuide();S.introWarnOpen=true;S.paused=true;document.getElementById('introWarn').hidden=false;S.bannerColor='#ff3b30';S.banner='⚠ 茅場晶彥宣告：1~14層零懲罰／15~17層掉裝／18~20層永久陣亡';S.bannerT=5;return true;}
// ===== 6-3 茅場晶彥新手導覽 =====
export function startKayabaGuide(){if(S.player.hasSeenIntro||S.player.hasSeenGuide||S.guideActive||S.onboardingActive)return false;
 if(S.player.scene!=='TOWN'||S.player.floor!==1)return false;
 // 6-5：先茅場晶彥世界觀開場白（紅框、鏡頭定格廣場中央），再進 5 位 NPC 介紹；跳過按鈕全程保留
 S.guideActive=true;S.guidePhase='opening';S.guideStep=0;S.paused=true;for(const k in keys)keys[k]=false;
 const box=document.getElementById('guideBox'),skip=document.getElementById('guideSkip');
 if(box)box.hidden=false;if(skip)skip.hidden=false;
 updateQuestMarkers();updatePatch6UI(); // 開局即顯示初始主線導引＋情報官 [!]
 applyGuideStep();return true;}
export function applyOpeningStep(){
 document.querySelectorAll('.guideHighlight').forEach(el=>el.classList.remove('guideHighlight'));
 const box=document.getElementById('guideBox');if(box)box.hidden=true;
 S.guideTargetKind=null;S.camFocus={x:KAYABA_OPENING_FOCUS.x,y:KAYABA_OPENING_FOCUS.y};
 const ps=worldToScreen(S.camFocus.x,S.camFocus.y);S.cam.x=-ps.x;S.cam.y=-ps.y;
 for(const line of KAYABA_OPENING_LINES)logMsg('system','茅場晶彥：「'+line+'」');
 drawMiniMap(true);
 return openStoryModal('系統管理員・茅場晶彥',KAYABA_OPENING_LINES.map(l=>'茅場晶彥：「'+l+'」').join('<br>'),
  [{label:'✨ 接取任務 Q0_1',fn:()=>finishOpeningToTutorial()}],'ADMIN',
  {extraButtons:[{label:'⏭️ 跳過教學',fn:()=>skipGuide()}],
   commission:{name:'Q0_1【補給的準備】',objective:'找道具商．希爾薇，親手購買 1 瓶「初級回復藥水」（系統贈送 200 Col 啟動資金）',reward:'新手實戰任務鏈開啟'}});}
export function applyGuideStep(){if(S.guidePhase==='opening')return applyOpeningStep();
 const _box=document.getElementById('guideBox');if(_box)_box.classList.remove('kayabaOpening');setGuidePortrait('ADMIN');
 const step=KAYABA_GUIDE_STEPS[S.guideStep];if(!step)return finishGuide();
 document.querySelectorAll('.guideHighlight').forEach(el=>el.classList.remove('guideHighlight'));
 const title=document.getElementById('guideTitle'),text=document.getElementById('guideText'),next=document.getElementById('guideNext');
 if(title)title.textContent='茅場晶彥導覽（'+(S.guideStep+1)+'/'+KAYABA_GUIDE_STEPS.length+'）'+step.title;
 if(text)text.textContent=step.text;
 if(next)next.textContent=S.guideStep>=KAYABA_GUIDE_STEPS.length-1?'完成導覽':'下一步 ▶';
 if(step.kind){const prop=S.map.props.find(q=>q.kind===step.kind);S.guideTargetKind=step.kind;S.camFocus=prop?{x:prop.x,y:prop.y}:null;}
 else{S.guideTargetKind=null;S.camFocus=null;for(const sel of(step.selectors||[])){const el=document.querySelector(sel);if(el)el.classList.add('guideHighlight');}}
 drawMiniMap(true);return true;}
export function nextGuideStep(){if(!S.guideActive)return false;S.guideStep++;
 if(S.guidePhase==='opening'&&S.guideStep>=KAYABA_OPENING_LINES.length){return finishOpeningToTutorial();}
 if(S.guidePhase!=='opening'&&S.guideStep>=KAYABA_GUIDE_STEPS.length)return finishGuide();return applyGuideStep();}
export function skipGuide(){if(S.guideActive){closePanel();S.guideActive=false;S.guidePhase='tour';S.camFocus=null;
  const box=document.getElementById('guideBox');if(box){box.hidden=true;box.classList.remove('kayabaOpening');}
  S.player.hasSeenGuide=true;S.paused=false;skipTutorialQ0();
  if(!S.player.hasSeenIntro)showIntroWarning();drawMiniMap(true);return true;}
 return skipTutorialQ0();}
export function finishOpeningToTutorial(){S.guideActive=false;S.guidePhase='tour';S.camFocus=null;
 const box=document.getElementById('guideBox');if(box){box.hidden=true;box.classList.remove('kayabaOpening');}
 S.player.hasSeenGuide=true;S.paused=false;startTutorialQ0();
 if(!S.player.hasSeenIntro)showIntroWarning();drawMiniMap(true);return true;}
export function finishGuide(){if(!S.guideActive)return false;S.guideActive=false;S.guidePhase='tour';S.guideTargetKind=null;S.camFocus=null;
 const _ob=document.getElementById('guideBox');if(_ob)_ob.classList.remove('kayabaOpening');
 updateQuestMarkers();updatePatch6UI();
 document.querySelectorAll('.guideHighlight').forEach(el=>el.classList.remove('guideHighlight'));
 const box=document.getElementById('guideBox'),skip=document.getElementById('guideSkip');
 if(box)box.hidden=true;if(skip)skip.hidden=true;
 S.player.hasSeenGuide=true;save(true);
 // 導覽結束/跳過 -> 暗紅警告橫幅＋既有死亡宣告視窗（整合不重複）；dismiss 後解除操作鎖定
 if(!showIntroWarning()){S.paused=false;}
 drawMiniMap(true);return true;}
// ===== 6-3 聊天頻道輸入與 GM 密技 =====
export function openChatInput(){if(S.onboardingActive||S.introWarnOpen||S.guideActive||S.paused||S.player.dead)return false;
 const wrap=document.getElementById('chatInputWrap'),inp=document.getElementById('chatInput');if(!wrap||!inp)return false;
 wrap.hidden=false;S.chatInputOpen=true;for(const k in keys)keys[k]=false;joyVec.x=0;joyVec.y=0;
 inp.focus();return true;}
export function closeChatInput(clear){const wrap=document.getElementById('chatInputWrap'),inp=document.getElementById('chatInput');
 if(wrap)wrap.hidden=true;S.chatInputOpen=false;if(inp){if(clear)inp.value='';inp.blur();}
 for(const k in keys)keys[k]=false;return true;}
export function activateGM(){const dv=document.getElementById('dv');S.gmUnlocked=true;
 if(dv){dv.style.display='block';dv.removeAttribute('aria-hidden');}
 S.bannerColor=null;S.banner='【GM 權限已啟動】';S.bannerT=4;
 logMsg('gm','【GM 權限已啟動】DV 面板已顯示');return true;}
export function sendChatMessage(raw){const inp=document.getElementById('chatInput');
 const text=String(raw!=null?raw:(inp?inp.value:'')).trim().slice(0,CHAT_CONFIG.maxLen);
 closeChatInput(true);if(!text)return false;
 if(text.toLowerCase()===CHAT_CONFIG.gmCode.toLowerCase())return activateGM(); // 6-4 大小寫/空白容錯，密技原文不進頻道
 logMsg('player',(S.player.playerName||'無名攻略者')+'：'+text);return true;}
export function dismissIntroWarning(){if(!S.introWarnOpen)return false;S.introWarnOpen=false;document.getElementById('introWarn').hidden=true;S.player.hasSeenIntro=true;S.paused=false;save(true);return true;}
export function syncSaoMenuLocks(){const locked=S.player.scene!=='TOWN';document.querySelectorAll('#saoMenu button[data-menu]').forEach(b=>{if(b.dataset.menu!=='save'&&b.dataset.menu!=='load')return;if(!b.dataset.baseText)b.dataset.baseText=b.textContent;b.classList.toggle('locked',locked);b.setAttribute('aria-disabled',String(locked));b.title=locked?'僅限城鎮安全區使用':'';b.textContent=b.dataset.baseText+(locked?' 🔒 僅限城鎮安全區使用':'');});return locked;}
export function drawMiniMap(force){const cv=document.getElementById('miniMap');if(!cv||!cv.getContext)return;const now=performance.now();if(!force&&now-S._lastMiniDraw<90)return;S._lastMiniDraw=now;const g=cv.getContext('2d');if(!g)return;const SZ=cv.width;g.fillStyle='#000';g.fillRect(0,0,SZ,SZ);const sc=SZ/Math.max(S.map.w,S.map.h),ox=(SZ-S.map.w*sc)/2,oy=(SZ-S.map.h*sc)/2;const fog=fogActive()&&!(document.getElementById('minimap')&&document.getElementById('minimap').checked);if(fog) /* 6-6：僅迷宮小地圖迷霧，城鎮/野外全亮 */revealFog();const seen=(x,y)=>!fog||S.fogSeen.has(Math.floor(x)+','+Math.floor(y));
 for(let y=0;y<S.map.h;y++)for(let x=0;x<S.map.w;x++){if(fog&&!S.fogSeen.has(x+','+y))continue;const wall=S.map.walls&&S.map.walls[y][x]===1;g.fillStyle=wall?'#4a4a66':(S.player.scene==='TOWN'?'#1d3461':S.player.scene==='FIELD'?((FLOOR_THEMES[S.player.floor]||{}).tileMainColor||'#1c4429'):S.player.scene==='BOSS'?'#3a1c4d':((FLOOR_THEMES[S.player.floor]||{}).dungeonMainColor||'#26324f'));g.fillRect(ox+x*sc,oy+y*sc,Math.ceil(sc),Math.ceil(sc));}
 const dot=(x,y,color,r)=>{g.fillStyle=color;g.beginPath();g.arc(ox+x*sc,oy+y*sc,r,0,7);g.fill();};
 for(const p of S.map.props){if(!seen(p.x,p.y))continue;if(S.guideActive&&S.guideTargetKind&&p.kind===S.guideTargetKind){const _bl=Math.floor(Date.now()/350)%2===0;dot(p.x,p.y,_bl?'#ff3b30':'#ffd76a',_bl?10:7);}else dot(p.x,p.y,p.kind==='lab'?'#c77dff':p.kind==='town'||p.kind==='exit'?'#ffd76a':p.kind==='lost'?'#ffd76a':'#5cff7a',p.kind==='lab'||p.kind==='exit'?6:5);
  if(p.kind==='forge'&&p.questMark){const _ph=(Date.now()%1200)/1200,_cx=ox+p.x*sc,_cy=oy+p.y*sc;g.save();g.strokeStyle='#FFD700';g.lineWidth=2.5;g.globalAlpha=0.95-_ph*0.75;g.beginPath();g.arc(_cx,_cy,7+_ph*13,0,7);g.stroke();g.globalAlpha=Math.floor(Date.now()/350)%2===0?1:0.35;g.beginPath();g.arc(_cx,_cy,8,0,7);g.stroke();g.restore();}} // 9-1-1：小地圖克勞德(forge)黃色圓環stroke #FFD700閃爍+擴散脈衝；僅questMark存在時繪製(嚴格targetType/targetId/floor/scene,portal不掛),任務完成/切換目標/切樓層/重開存檔後updateQuestMarkers重算即立即移除,不留殘影狀態
 if(S.map.chest&&!S.map.chest.opened&&seen(S.map.chest.x,S.map.chest.y))dot(S.map.chest.x,S.map.chest.y,'#ffd76a',5);
 if(S.map.bossDoor&&seen(S.map.bossDoor.x,S.map.bossDoor.y))dot(S.map.bossDoor.x,S.map.bossDoor.y,'#ff3b30',7);
 {const _qids=questMonsterTargetIds();for(const m of S.monsters){if(m.hp<=0||!seen(m.x,m.y))continue;
  if(m.cfg&&_qids.includes(m.cfg.id)){const _ph=Date.now()%900,_blink=Math.floor(Date.now()/350)%2===0;
   g.strokeStyle='rgba(255,215,0,'+(0.9-_ph/900*0.7)+')';g.lineWidth=2;g.beginPath();g.arc(ox+m.x*sc,oy+m.y*sc,6+_ph/900*14,0,7);g.stroke();
   dot(m.x,m.y,'#FFD700',_blink?7:5);continue;}
  const rare=m.isRabbit||(m.cfg&&m.cfg.isElite);dot(m.x,m.y,rare?'#ffd76a':'#ff5c5c',rare?6:4);}}
 if(S.partner)dot(S.partner.x,S.partner.y,'#4db8ff',5);
 dot(S.player.x,S.player.y,'#fff',6);g.strokeStyle='#00E5FF';g.lineWidth=2;g.beginPath();g.arc(ox+S.player.x*sc,oy+S.player.y*sc,8,0,7);g.stroke();
 g.fillStyle='rgba(223,246,255,.9)';g.font='bold 17px sans-serif';g.fillText('第'+S.player.floor+'層 '+({TOWN:'城鎮',FIELD:'野外',LABYRINTH:'迷宮',BOSS:'領主房'})[S.player.scene],8,20);}
export function initUi(){
initBsSplash();
{const _qp=document.getElementById('questPanel');if(_qp){_qp.style.cursor='pointer';_qp.title='點擊自動尋路（再點取消，WASD/搖桿中斷）';_qp.addEventListener('click',()=>{if(!S.paused&&!S.player.dead)startAutoPath();});}}
addEventListener('keydown',e=>{const _tag=e.target&&e.target.tagName;if(_tag==='INPUT'||_tag==='TEXTAREA'||_tag==='SELECT')return;
 if(VN_STATE.advanceFn&&(e.key==='Enter'||e.code==='Space'||e.key===' ')){e.preventDefault();if(!e.repeat)VN_STATE.advanceFn();return;}
 if(S.guideActive){if(e.key==='Enter'||e.code==='Space'||e.key===' '){e.preventDefault();if(!e.repeat)nextGuideStep();}else if(e.key==='Escape'){e.preventDefault();skipGuide();}return;}
 if(typeof S.introWarnOpen!=='undefined'&&S.introWarnOpen){if(e.code==='Space'||e.key===' '){e.preventDefault();dismissIntroWarning();}return;}if(typeof S.onboardingActive!=='undefined'&&S.onboardingActive)return;
 if(e.key==='Enter'&&!e.repeat){e.preventDefault();openChatInput();return;}
 keys[e.key.toLowerCase()]=true;
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase())&&S.autoPath)cancelAutoPath('manual');
 if(e.code==='Space'||e.key===' '){e.preventDefault();if(!S.paused&&!S.player.dead&&!e.repeat)tryAttack(true);}
 if(e.key==='1')usePotion();if(e.key==='2')useAntidote();if(e.key==='3')useCrystal();if(e.key==='4'&&!S.player.dead)confirmMeat();
 if(e.key.toLowerCase()==='c'&&!S.player.dead&&!e.repeat){if(S.paused)closePanel();else toggleSaoMenu();}
 if(e.key.toLowerCase()==='i'&&!S.player.dead){S.paused?closePanel():openBag();}
 if(e.key.toLowerCase()==='f'&&!S.paused&&!S.player.dead&&!e.repeat)tryDodge();
 if(e.key==='Shift'&&!S.paused&&!S.player.dead&&!e.repeat)trySprint();
 if(e.key.toLowerCase()==='j'&&!S.paused&&!S.player.dead)tryAttack(true);if(e.key.toLowerCase()==='k'&&!S.paused&&!S.player.dead)trySonic(true);
 if(e.key.toLowerCase()==='e'&&!S.paused&&!S.player.dead){if(!interact())trySkill2(true);}
 if(e.key.toLowerCase()==='r'&&!S.paused&&!S.player.dead)trySkill2(true);
 if(e.key.toLowerCase()==='q'&&!S.paused&&!S.player.dead)trySwitch();
 if(e.key.toLowerCase()==='t'&&!S.paused&&!S.player.dead)tryUlt(true);
 if(e.key.toLowerCase()==='p'&&!S.player.dead){S.paused?closePanel():openSquad();}
 if(e.key.toLowerCase()==='b'&&!S.player.dead){S.paused?closePanel():openBag();}
 if(e.key.toLowerCase()==='g'&&!S.player.dead){S.paused?closePanel():openEquip();}
 if(e.key.toLowerCase()==='m'){const c=document.getElementById('minimap');c.checked=!c.checked;}
 if(e.key==='Escape'&&!S.player.dead&&!e.repeat){if(S.saoMenuOpen)closeSaoMenu();else if(S.paused)closePanel();else toggleSaoMenu(true);}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('beforeunload',()=>save(true));
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;joyVec.x=0;joyVec.y=0;});
canvas.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('mousedown',e=>{if(S.paused||S.player.dead)return;
 if(e.button===0)tryAttack();if(e.button===2)trySonic();});
document.querySelectorAll('#touch button,#combat button').forEach(b=>touchCdBtns[b.dataset.act]=b);
document.getElementById('stun').oninput=e=>document.getElementById('stunVal').textContent=e.target.value;
joy.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();S.joyId=e.pointerId;try{joy.setPointerCapture(e.pointerId);}catch(_){}joyUpdate(e);});
joy.addEventListener('pointermove',e=>{if(e.pointerId!==S.joyId)return;e.stopPropagation();joyUpdate(e);});
joy.addEventListener('pointerup',joyEnd);
joy.addEventListener('pointercancel',joyEnd);
document.querySelectorAll('#touch button').forEach(b=>b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(S.player.dead)return;if(S.paused&&!['bag','stats','squad','equip'].includes(b.dataset.act))return;const a=b.dataset.act;if(a==='atk')tryAttack(true);if(a==='sonic')trySonic(true);if(a==='skill2')trySkill2(true);if(a==='dodge')tryDodge();if(a==='interact')interact();if(a==='potion')usePotion();if(a==='bag')S.paused?closePanel():openBag();if(a==='stats')S.paused?closePanel():openStats();if(a==='antidote')useAntidote();if(a==='crystal')useCrystal();if(a==='switch')trySwitch();if(a==='ult')tryUlt(true);if(a==='squad')S.paused?closePanel():openSquad();if(a==='menu'){if(S.paused)closePanel();else{showPanel('<h2>功能選單</h2><button id="mPotion">藥水</button><button id="mInteract">互動</button><button id="mBag">背包</button><button id="mEquip">雙人裝備</button><button id="mStats">配點</button><button id="mSquad">編隊（城鎮）</button><button id="mAnti">解毒</button><button id="mCrystal">轉移水晶</button><button id="mClose">關閉</button>');document.getElementById('mPotion').onclick=()=>{closePanel();usePotion();};document.getElementById('mInteract').onclick=()=>{closePanel();interact();};document.getElementById('mBag').onclick=()=>openBag();document.getElementById('mEquip').onclick=()=>openEquip();document.getElementById('mStats').onclick=openStats;document.getElementById('mSquad').onclick=()=>{closePanel();openSquad();};document.getElementById('mAnti').onclick=()=>{closePanel();useAntidote();};document.getElementById('mCrystal').onclick=()=>{closePanel();useCrystal();};document.getElementById('mClose').onclick=closePanel;}}}));
const _sb=document.getElementById('spriteBaseline');if(_sb){_sb.checked=!!S.showSpriteBaseline;_sb.onchange=()=>{S.showSpriteBaseline=!!_sb.checked;};}
document.getElementById('dvToggle').onclick=e=>{e.stopPropagation();const b=document.getElementById('dvBody');b.style.display=b.style.display==='none'?'':'none';};
document.querySelectorAll('[data-dv]').forEach(b=>b.onclick=()=>{const a=b.dataset.dv;
 if(a==='spawn15'){const pool=Object.values(MONSTER_CONFIG).filter(m=>m.floor===S.player.floor);
  for(let i=0;i<15&&S.monsters.length<60;i++)S.monsters.push(makeMonster(pool[i%pool.length],S.player.x+3+Math.random()*4,S.player.y+Math.random()*4-2));}
 if(a==='heal')S.player.hp=maxHp();
  if(a==='questdone')gmCompleteQuest();
  if(a==='queststep')gmAdvanceQuestStep();
 if(a==='weapons'){addItem('WPN_STEEL_SWORD',1);addItem('WPN_KNIGHT_RAPIER',1);addItem('WPN_HEAVY_BATTLEAXE',1);S.bannerColor=null;S.banner='三武器已發放（背包切換）';S.bannerT=2;}
 if(a==='rabbit')spawnRabbit(S.player.x+3,S.player.y);
 if(a==='loot100'){const stat={};for(let i=0;i<100;i++)for(const k in LOOT_TABLES)for(const l of LOOT_TABLES[k])if(Math.random()<l.chance)stat[l.itemId]=(stat[l.itemId]||0)+1;
  S.bannerColor=null;S.banner='掉落模擬100輪：'+Object.entries(stat).map(([k,v])=>ITEM_CONFIG[k].name+v).join('、');S.bannerT=6;}
 if(a==='unlockall'){S.player.unlockedChars=Object.keys(CHARACTER_ROSTER);S.bannerColor=null;S.banner='全角色已解鎖（城鎮P編隊）';S.bannerT=2;save(true);}
 if(a==='reviveall'){S.player.deadChars=[];S.bannerColor=null;S.banner='全隊已復活';S.bannerT=2;save(true);}
 if(a==='partnerdown'&&S.partner){S.partner.down=!S.partner.down;S.partner.hp=S.partner.down?0:partnerMaxHp();S.bannerColor=null;S.banner='搭檔'+(S.partner.down?'力竭':'已復活');S.bannerT=2;}
 if(a==='points30'){S.player.freePoints=(S.player.freePoints||0)+30;S.bannerColor=null;S.banner='自由點 +30';S.bannerT=2;}
 if(a==='godgear'){S.player.equip.WEAPON='WPN_HEAVY_BATTLEAXE';addItem('ORE_STEEL',50);addItem('ORE_MITHRIL',50);addItem('BOAR_TUSK',50);addItem('PROTECT_STONE',10);S.player.col+=5000;save(true);S.bannerColor=null;S.banner='測試神裝已發放';S.bannerT=2;}
 if(/^f(10|[1-9])$/.test(a)){const _f=+a.slice(1);S.bannerColor=null;S.banner='DV面板傳送：本輪成績不計入競速';S.bannerT=2;S.player.unlocked=Math.max(S.player.unlocked,_f);requestFloor(_f);}
 if(a==='gmfull')gmFullClear();
 if(a==='godmode'){const _on=toggleGodMode();b.textContent=_on?'🛡️無敵模式：ON':'🛡️無敵模式開關';b.classList.toggle('gmOn',_on);}
 if(a==='killall')gmKillAll();
 if(a==='suicide'&&S.player.scene!=='TOWN'){S.player.hp=1;damagePlayer(9999,null);}
 if(a==='town')enterScene('TOWN');
 if(a==='linkstart'){clearSaveToLinkStart();}
 if(a==='wipe'&&confirm('確定刪除存檔重新開始？')){try{localStorage.removeItem(CONFIG.SAVE_KEY);localStorage.removeItem(CONFIG.DEATH_KEY);localStorage.removeItem('sao_manual_save_v1');}catch(e){}S.player=newPlayer();enterScene('TOWN');}});
document.querySelectorAll('#combat button').forEach(b=>{b.dataset.bound='1';b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();b.blur();if(S.player.dead||S.paused)return;const a=b.dataset.act;if(a==='atk')tryAttack(true);if(a==='sonic')trySonic(true);if(a==='skill2')trySkill2(true);if(a==='dodge')tryDodge();if(a==='sprint')trySprint();if(a==='switch')trySwitch();if(a==='ult')tryUlt(true);if(a==='interact')interact();});});
document.getElementById('overlay').addEventListener('pointerdown',e=>e.stopPropagation());
document.getElementById('panel').addEventListener('click',e=>e.stopPropagation());
document.getElementById('avatarBtn').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();e.currentTarget.blur();if(S.player.dead)return;if(S.paused)closePanel();else toggleSaoMenu();});
document.querySelectorAll('#itemBar button').forEach(b=>b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();b.blur();if(S.player.dead)return;const a=b.dataset.item;if(a==='potion')usePotion();if(a==='antidote')useAntidote();if(a==='crystal')useCrystal();if(a==='meat')confirmMeat();}));
document.getElementById('chatGear').addEventListener('pointerdown',e=>e.stopPropagation());
document.getElementById('chatGear').addEventListener('click',e=>{e.stopPropagation();e.preventDefault();document.getElementById('switchBox').classList.toggle('open');syncSwitchBox();e.currentTarget.blur();});
document.getElementById('switchBox').addEventListener('pointerdown',e=>e.stopPropagation());
_swBind('swExpand',()=>{S.isChatExpanded=!S.isChatExpanded;applyChatExpanded();});
_swBind('swNpc',()=>{chatFilter.npc=!chatFilter.npc;});
_swBind('swMonster',()=>{chatFilter.monster=!chatFilter.monster;});
_swBind('swSystem',()=>{chatFilter.system=!chatFilter.system;});
syncSwitchBox();
logMsg('system','歡迎來到艾恩葛朗特。點左上頭像展開 SAO 系統選單（'+VERSION_INFO.label+'），右側直排是消耗品，下方是世界／系統頻道。');
document.addEventListener('pointerdown',e=>{if(!S.saoMenuOpen)return;const m=document.getElementById('saoMenu'),av=document.getElementById('avatarBtn');if(m.contains(e.target)||av.contains(e.target))return;closeSaoMenu();},true);
 document.querySelectorAll('#saoMenu button[data-parent]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();b.blur();SoundSynth.playUiClick();toggleSaoMenuGroup(b.dataset.parent);}));
 document.querySelectorAll('#saoMenu button[data-menu]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();b.blur();const a=b.dataset.menu;
 if(a==='sound'){const on=SoundSynth.toggle();syncSoundMenuItem();if(on)SoundSynth.playUiClick();return;}
 SoundSynth.playUiClick();closeSaoMenu();
 if(a==='bag'&&!S.player.dead)openBag();
 if(a==='equip'&&!S.player.dead)openEquip();
 if(a==='stats'&&!S.player.dead)openStats();
 if(a==='squad'&&!S.player.dead)openSquad();
 if(a==='version'&&!S.player.dead)openVersion();
 if(a==='storylog'&&!S.player.dead)openStoryLog(S.player.floor||1);
 if(a==='achievements'&&!S.player.dead)openAchievements();
 if(a==='rename'&&!S.player.dead)openRename();
 if(a==='logout'&&!S.player.dead)returnToLinkStart();
 if(a==='save'){if(S.player.scene!=='TOWN'){S.bannerColor='#ff7b7b';S.banner='🔒 儲存僅限城鎮安全區使用';S.bannerT=3;return;}if(S.player.dead||S.player.scene==='BOSS'){S.bannerColor=null;S.banner='Boss 房/死亡中無法儲存';S.bannerColor='#ff7b7b';S.bannerT=3;return;}const okS=save(true,true);S.banner=okS?'[ 系統通知：進度已安全儲存！ ]':'儲存失敗（儲存空間不足）';S.bannerColor=okS?'#3ddc5a':'#ff7b7b';S.bannerT=3;}
 if(a==='load'){if(S.player.scene!=='TOWN'){S.bannerColor='#ff7b7b';S.banner='🔒 載入僅限城鎮安全區使用';S.bannerT=3;return;}if(S.player.dead||S.player.scene==='BOSS'){S.bannerColor=null;S.banner=S.player.dead?'死亡處理中，無法載入':'Boss 房內無法載入存檔';S.bannerColor='#ff7b7b';S.bannerT=3;return;}if(!localStorage.getItem('sao_manual_save_v1')&&!localStorage.getItem(CONFIG.SAVE_KEY)){S.bannerColor=null;S.banner='尚無存檔紀錄';S.bannerColor='#ff7b7b';S.bannerT=3;return;}
  const ok=load(true);if(ok){S._staleTab=false;S.player.dead=false;S.paused=false;document.getElementById('overlay').style.display='none';const sc=S.player.scene&&S.player.scene!=='TOWN'&&S.player.scene!=='BOSS'?S.player.scene:'TOWN';const hp0=S.player.hp;enterScene(sc,S.player.floor||1);S.player.hp=clamp(hp0,1,maxHp());S.banner='[ 系統通知：存檔載入完成！ ]';S.bannerColor='#3ddc5a';S.bannerT=3;}
  else{S.bannerColor=null;S.banner='存檔損壞或不存在，載入失敗';S.bannerColor='#ff7b7b';S.bannerT=3;}}}));
document.getElementById('introWarnBtn').onclick=()=>dismissIntroWarning();
// 6-3：DV 面板預設完全隱藏（含收合鈕），iloveMTK 啟動 GM 後才顯示
const _dv=document.getElementById('dv');if(_dv&&!S.gmUnlocked){_dv.style.display='none';_dv.setAttribute('aria-hidden','true');}
const _chatBtn=document.getElementById('chatEnterBtn');
if(_chatBtn){_chatBtn.addEventListener('pointerdown',e=>e.stopPropagation());_chatBtn.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();openChatInput();e.currentTarget.blur();});}
const _chatInp=document.getElementById('chatInput');
if(_chatInp){_chatInp.addEventListener('pointerdown',e=>e.stopPropagation());
 _chatInp.addEventListener('keydown',e=>{e.stopPropagation();
  if(e.key==='Enter'){e.preventDefault();sendChatMessage();}
  else if(e.key==='Escape'){e.preventDefault();closeChatInput(true);}});
 _chatInp.addEventListener('keyup',e=>e.stopPropagation());}
const _chatSend=document.getElementById('chatSendBtn');
if(_chatSend){_chatSend.addEventListener('pointerdown',e=>e.stopPropagation());_chatSend.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();sendChatMessage();});}
const _gNext=document.getElementById('guideNext');if(_gNext)_gNext.onclick=e=>{e.stopPropagation();nextGuideStep();};
const _gSkip=document.getElementById('guideSkip');if(_gSkip)_gSkip.onclick=e=>{e.stopPropagation();skipGuide();};window.__openBag=()=>openBag();window.__openEquip=()=>openEquip();
}


// 6-1：SAO 區域浮水印橫幅（Location Watermark）— 登入與場景/樓層切換時顯示，2.5 秒淡出、不阻擋點擊。
export const LOCATION_NAMES={TOWN:{1:'起始之鎮（城鎮安全區）',2:'烏爾巴斯（城鎮安全區）',3:'茲穆弗特（城鎮安全區）',4:'水都羅維亞（城鎮安全區）',5:'遺跡都市（城鎮安全區）',6:'機關之城（城鎮安全區）',7:'鬥技士之鎮（城鎮安全區）',8:'雪原驛站鎮（城鎮安全區）',9:'精靈前哨營地（城鎮安全區）',10:'櫻花城（城鎮安全區）'},FIELD:{1:'起始草原（野外練功區）',2:'西部草原（野外練功區）',3:'迷霧森林（野外練功區）',4:'貢多拉運河（野外練功區）',5:'遺跡荒原（野外練功區）',6:'齒輪迴廊（野外練功區）',7:'沙漠鬥技場（野外練功區）',8:'冰雪凍原（野外練功區）',9:'腐化精靈之森（野外練功區）',10:'櫻花古道（野外練功區）'},LABYRINTH:{1:'第1層迷宮區',2:'第2層迷宮區',3:'第3層迷宮區',4:'第4層迷宮區',5:'第5層迷宮區',6:'第6層迷宮區',7:'第7層迷宮區',8:'第8層迷宮區',9:'第9層迷宮區',10:'第10層迷宮區'},BOSS:{1:'守護者房間（領主房）',2:'守護者房間（領主房）',3:'守護者房間（領主房）',4:'守護者房間（領主房）',5:'守護者房間（領主房）',6:'守護者房間（領主房）',7:'守護者房間（領主房）',8:'守護者房間（領主房）',9:'雙子守護者房間（領主房）',10:'守護者房間（領主房）'}};
let _locTimer=null;
export function locationLabel(scene,floor){const f=Math.min(CONFIG.MAX_FLOOR,Math.max(1,floor||1));const name=(LOCATION_NAMES[scene]&&LOCATION_NAMES[scene][f])||(FLOOR_CONFIG[f]?FLOOR_CONFIG[f].name:scene);return 'FLOOR '+String(f).padStart(2,'0')+'｜'+name;}
export function showLocationWatermark(scene,floor){const el=document.getElementById('locWatermark');if(!el)return false;el.textContent=locationLabel(scene||S.player.scene,floor||S.player.floor);el.classList.add('show');if(_locTimer)clearTimeout(_locTimer);_locTimer=setTimeout(()=>el.classList.remove('show'),2500);return true;}


// 7-3（Build 4-7）視覺小說立繪：說話者解析（key/名稱/領主樓層）與立繪 HTML，圖失敗自動隱藏不破版
export function resolveDialoguePortrait(speaker,title,bodyHtml){
 const norm={argo:'ARGO',admin:'ADMIN'}[speaker]||speaker; // 8-3 kind 小寫正規化
 if(norm&&DIALOGUE_PORTRAITS[norm])return Object.assign({key:norm},DIALOGUE_PORTRAITS[norm]);
 const text=String(title||'')+' '+String(bodyHtml||'').replace(/<[^>]*>/g,' ');
 const boss=text.match(/第\s*(20|1[0-9]|[1-9])\s*層領主|領主房|BOSS/i);
 for(const pair of DIALOGUE_PORTRAIT_ALIASES){if(text.includes(pair[0]))return Object.assign({key:pair[1]},DIALOGUE_PORTRAITS[pair[1]]);}
 if(boss&&boss[1])return{key:'BOSS'+boss[1],src:'./assets/bosses/boss_f'+boss[1]+'.webp',name:'第 '+boss[1]+' 層領主'};
 return null;}
export function dialoguePortraitHtml(speaker,title,bodyHtml){const p=resolveDialoguePortrait(speaker,title,bodyHtml);if(!p)return '';
 return '<div class="dlgPortraitWrap'+(p.warn?' warn':'')+'"><img class="dlgPortrait" src="'+p.src+'" alt=""'+(p.filter?' style="--charTint:'+p.filter+'" data-tint="1"':'')+' onerror="this.parentNode.style.display=\'none\'"><div class="dlgNameBadge">'+p.name+'</div></div>';}
export function setGuidePortrait(speaker){const box=document.getElementById('guideBox');if(!box)return false;
 let wrap=document.getElementById('guidePortrait');if(!wrap){wrap=document.createElement('div');wrap.id='guidePortrait';box.insertBefore(wrap,box.firstChild);}
 wrap.innerHTML=dialoguePortraitHtml(speaker,'','');return true;}
// 7-5（Build 4-9）三區視覺小說互動版面：左上 NPC 大立繪＋右上動態區（三狀態）＋下方長條台詞框
// 狀態1 功能NPC選單（任務/商店）｜狀態2 劇情聊天（隊長立繪面對面、說話方全亮放大）｜狀態3 派發/結算（金色接取/領獎＋任務委託單）
export const VN_STATE={mode:null,step:0,lines:[],buttons:[],commission:null,npcKey:null,extraButtons:[],advanceFn:null};
export function heroPortrait(){const id=S.player.leaderId;
 const alias={KLEIN_KATANA:'RED_SAMURAI',SILICA_TAMER:'BEAST_TAMER'}[id]||id; // 8-5 AGIL_AXE 直達自身立繪（含色調），不再借 HEAVY_AXE
 const p=DIALOGUE_PORTRAITS[alias];const cfg=charSpriteConfig(id);
 if(p)return{key:id,src:p.src,filter:p.filter||null,name:(S.player.playerName||'無名攻略者')+'・'+leader().name};
 if(cfg)return{key:id,src:cfg.src,filter:cfg.tint||null,name:(S.player.playerName||'無名攻略者')+'・'+leader().name};
 return{key:id,src:'./assets/chars/char_novice.webp',name:(S.player.playerName||'無名攻略者')};}
function _vnSideHtml(p,side,active){if(!p)return '<div class="vnSide vn'+side+'"></div>';
 const argoCls=String(p.src).includes('npc_argo')?' vnPortraitArgo':''; // 8-3 阿爾戈左側立繪高約180px
 return '<div class="vnSide vn'+side+(active?' vnActive':' vnDim')+'" data-portrait="'+(p.key||'')+'"><img class="vnPortrait'+argoCls+'" src="'+p.src+'" alt="'+p.name+'"'+(p.filter?' style="--charTint:'+p.filter+'" data-tint="1"':'')+' onerror="this.style.display=\'none\'"><div class="dlgNameBadge">'+p.name+'</div></div>';}
export function vnLineSpeaker(line,npc){const s=typeof line==='object'&&line?line.speaker:null;
 if(s==='hero'||s==='player')return 'hero';if(s==='npc')return 'npc';
 const text=typeof line==='object'&&line?String(line.text||''):String(line||'');
 const heroNames=[S.player.playerName,leader().name,'隊長','我'].filter(Boolean);
 for(const n of heroNames)if(text.startsWith(n+'：')||text.startsWith(n+':'))return 'hero';
 return 'npc';}
function _vnRender(title,opts){
 const npc=opts.npcPortrait||resolveDialoguePortrait(opts.speaker,title,'');
 const hero=heroPortrait();const mode=VN_STATE.mode;
 const line=VN_STATE.lines[VN_STATE.step];
 const who=mode==='chat'?vnLineSpeaker(line,npc):'npc';
 let right='';
 if(mode==='hub'){
  right='<div class="vnSide vnRight vnHub">'
   +'<button class="vnHubBtn'+(opts.hasQuest?' vnQuestGlow':'')+'" id="vnQuestBtn">📜 任務'+(opts.hasQuest?' <span class="vnBang">[!]</span>':'')+'</button>'
   +(opts.hasStory?'<button class="vnHubBtn vnQuestGlow" id="vnStoryBtn">'+(opts.storyLabel||'📖 劇情')+'</button>':'')
   +'<button class="vnHubBtn" id="vnShopBtn">'+opts.shopLabel+'</button>'
   +'<button class="vnHubBtn vnLeave" id="vnLeaveBtn">離開</button></div>';
 }else if(mode==='dispatch'){
  right='<div class="vnSide vnRight vnDispatch"><div id="storyBtns" class="vnDispatchBtns"></div></div>';
 }else{
  right=_vnSideHtml(hero,'Right',who==='hero');
 }
 let bottom='';
 if(mode==='dispatch'&&VN_STATE.commission){const c=VN_STATE.commission;
  bottom='<div class="vnCommission"><div class="vnCommTitle">📋 任務委託單</div>'
   +'<div><b>任務名稱：</b>'+c.name+'</div><div><b>達成目標：</b>'+c.objective+'</div><div><b>任務獎勵：</b>'+c.reward+'</div></div>';
 }else{
  const text=typeof line==='object'&&line?line.text:line;
  bottom='<p class="vnLine">'+(text||opts.greeting||'')+'</p>';
 }
 const warn=npc&&npc.warn?' warnFrame':'';
 showPanel('<div class="storyModal vnStage vn-'+mode+warn+'"><h2 class="vnTitle">'+title+'</h2>'
  +'<div class="vnTop">'+_vnSideHtml(npc,'Left',mode!=='chat'||who==='npc')+right+'</div>'
  +'<div class="vnBottom">'+bottom
  +(mode==='chat'?'<div id="storyBtns" class="vnChatBtns"></div>':'')
  +'</div></div>');
 S.paused=true; // 開啟期間鎖定底層畫布移動與點擊
 const wrap=document.getElementById('storyBtns');let fired=false;VN_STATE.advanceFn=null;
 const fire=b=>{if(fired)return;fired=true;if(wrap)wrap.querySelectorAll('button').forEach(x=>x.disabled=true);closePanel();if(b&&b.fn)b.fn();};
 if(mode==='hub'){
  document.getElementById('vnQuestBtn').onclick=e=>{e.stopPropagation();if(opts.onQuest)opts.onQuest();};
  const _sb=document.getElementById('vnStoryBtn');if(_sb)_sb.onclick=e=>{e.stopPropagation();closePanel();if(opts.onStory)opts.onStory();};
  document.getElementById('vnShopBtn').onclick=e=>{e.stopPropagation();closePanel();if(opts.onShop)opts.onShop();};
  document.getElementById('vnLeaveBtn').onclick=e=>{e.stopPropagation();closePanel();};
 }else if(mode==='chat'){
  const last=VN_STATE.step>=VN_STATE.lines.length-1;
  if(!last){let _advDone=false;const adv=()=>{if(_advDone)return;_advDone=true;VN_STATE.advanceFn=null;VN_STATE.step++;_vnRender(title,opts);};VN_STATE.advanceFn=adv; // 9-2-1 推進冪等：連點/鍵盤+點擊不跳句
   const tri=document.createElement('button');tri.className='vnTriBtn';tri.type='button';tri.setAttribute('aria-label','下一步'); // 9-2-1 移除 title tooltip（hover 會遮台詞右下）
   tri.innerHTML='<span class="vnTriShape"></span>';tri.onclick=e=>{e.stopPropagation();adv();};
   const _vb=document.querySelector('.vnBottom');if(_vb){_vb.appendChild(tri);_vb.classList.add('vnAdvance');_vb.onclick=e=>{if(e.target.closest('button'))return;adv();};}
   for(const b of (VN_STATE.extraButtons||[])){const eb=document.createElement('button');eb.textContent=b.label;
    eb.onclick=e=>{e.stopPropagation();fire(b);};wrap.appendChild(eb);}}
  else if(VN_STATE.commission){const db=document.createElement('button');db.className='vnGoldBtn';db.textContent='查看任務委託單 ▶';
   db.onclick=e=>{e.stopPropagation();VN_STATE.mode='dispatch';_vnRender(title,opts);};wrap.appendChild(db);}
  else{
   for(const b of VN_STATE.buttons){const btn=document.createElement('button');btn.textContent=b.label;
    btn.onclick=e=>{e.stopPropagation();fire(b);};wrap.appendChild(btn);}
   const close=document.createElement('button');close.textContent='離開';
   close.onclick=e=>{e.stopPropagation();if(fired)return;fired=true;closePanel();};wrap.appendChild(close);
  }
 }else if(mode==='dispatch'){
  for(const b of VN_STATE.buttons){const btn=document.createElement('button');
   btn.className=/接取|領獎|領取|完成教學/.test(b.label)?'vnGoldBtn':'';btn.textContent=b.label;
   btn.onclick=e=>{e.stopPropagation();fire(b);};wrap.appendChild(btn);}
  const close=document.createElement('button');close.textContent='離開';
  close.onclick=e=>{e.stopPropagation();if(fired)return;fired=true;closePanel();};wrap.appendChild(close);
 }
 return true;}
export function openNpcHub(kind,opts){opts=opts||{};
 VN_STATE.mode='hub';VN_STATE.step=0;VN_STATE.lines=[];VN_STATE.buttons=[];VN_STATE.commission=null;VN_STATE.npcKey=kind;
 const npc=resolveDialoguePortrait(kind,'','');
 const name=npc?npc.name:kind; // 8-3 argo→情報販子．阿爾戈（不再顯示英文 kind）
 return _vnRender(name,{speaker:kind,npcPortrait:npc?Object.assign({key:kind},npc):null,
  hasQuest:!!opts.hasQuest,shopLabel:opts.shopLabel||'🏪 進入商店',
  greeting:opts.greeting||(NPC_HEAD_LINES[kind]||'歡迎，攻略者。'),
  onQuest:opts.onQuest,onShop:opts.onShop,hasStory:!!opts.hasStory,storyLabel:opts.storyLabel,onStory:opts.onStory});}
export function openStoryModal(title,bodyHtml,buttons,speaker,opts){opts=opts||{};
 let lines=opts.lines&&opts.lines.length?opts.lines.slice()
  :String(bodyHtml||'').split(/<br\s*\/?>/i).map(s=>s.trim()).filter(Boolean);
 if(!lines.length)lines=[''];
 VN_STATE.lines=lines;VN_STATE.step=0;VN_STATE.buttons=buttons||[];
 VN_STATE.commission=opts.commission||null;VN_STATE.npcKey=speaker||null;VN_STATE.extraButtons=opts.extraButtons||[];
 const npc=resolveDialoguePortrait(speaker,title,bodyHtml);
 const renderOpts={speaker:speaker,npcPortrait:npc};
 if(VN_STATE.commission&&lines.length<=1){VN_STATE.mode='dispatch';return _vnRender(title,renderOpts);}
 VN_STATE.mode='chat';return _vnRender(title,renderOpts);}
// 7-1（Build 4-5）冒險日誌：頭像選單 [📖 冒險日誌]，第 1~10 層分頁篩選回顧 120 章架構
// 7-2（Build 4-6）第二批合併完成：第 1~10 層全 120 章完整對白。
export function storyChapterStatus(q,idx){ensureQuestState();const st=S.player.mainQuests[q.floor];
 if(!st)return 'lock';if(st.state==='done'||st.state==='ready')return 'done';
 if(st.state==='active')return idx<st.step?'done':(idx===st.step?'now':'lock');return 'lock';}
export function openStoryLog(floor,tab){ensureQuestState();tab=tab||'main';const f=Math.min(20,Math.max(1,floor||1));
 const tabs='<div class="storyLogTabs handbookTabs"><button data-handtab="main" class="'+(tab==='main'?'sel':'')+'">⚔️ 主線</button><button data-handtab="bond" class="'+(tab==='bond'?'sel':'')+'">💞 人物</button><button data-handtab="side" class="'+(tab==='side'?'sel':'')+'">🎣 支線</button><button data-handtab="story" class="'+(tab==='story'?'sel':'')+'">📖 劇情</button></div>';
 let h='<h2>📖 冒險手冊（Adventure Log）</h2>'+tabs;
 if(tab==='bond'){const bs=S.player.bondStories||{};
  h+='<p>7 位夥伴個人羈絆線：通關指定樓層後駐守該層城鎮（💞），以指定角色為主控隊長對話推進 3 幕獲得永久加成；非指定隊長只會閒聊。</p>';
  for(const s of CHARACTER_STORIES){const st=bs[s.charId]||{act:0,done:false};
   h+='<div class="storyChapter"><h3>💞 '+s.name+'《'+s.title+'》 '+(st.done?'<span class="stDone">✅ 已完成</span>':st.act>0?'<span class="stNow">▶ 第 '+(st.act+1)+'/3 幕</span>':'<span class="stLock">🔒 未開始</span>')+'</h3>'
    +'<p>駐守：第 '+s.floor+' 層城鎮｜所需主控隊長：'+s.requiredLeaders.map(id=>CHARACTER_ROSTER[id].name).join(' 或 ')+'</p><p>獎勵：'+s.rewardDesc+'</p></div>';}
 h+='<h3>📖 9 角故事線（接取/續接，不卡主線）</h3>';
   for(const seg of CHARACTER_STORY_LINES){const _done=!!(S.player.storyLines&&S.player.storyLines[seg.id]);const _avail=storyLineAvailable(seg);
    h+='<div class="storyChapter"><h3>'+CHARACTER_ROSTER[seg.charId].name+'《'+seg.title+'》 '+(_done?'<span class="stDone">✅ 已完成</span>':_avail?'<span class="stNow">▶ 可接取</span>':'<span class="stLock">🔒 '+storyLineLockReason(seg)+'</span>')+'</h3>'
     +'<p>接取：第 '+seg.floor+' 層'+(seg.requireBoss?'｜續接條件：通關第 '+seg.requireBoss+' 層':'')+(seg.requireTeam?'｜續接條件：F3 組隊開放':'')+'</p>'
     +(_avail?'<button data-storyline="'+seg.id+'">接取故事線</button>':'')+'</div>';}}
  else if(tab==='side'){const sq=S.player.sideQuests||{};
  h+='<p>特定樓層城鎮觸發的奇遇支線。</p>';
  for(const q of SIDE_QUESTS){const st=sq[q.id]||{state:'available'};
   h+='<div class="storyChapter"><h3>🎣 第 '+q.floor+' 層《'+q.title+'》 '+(st.state==='done'?'<span class="stDone">✅ 已完成</span>':st.state==='active'?'<span class="stNow">▶ 進行中</span>':'<span class="stLock">未接取</span>')+'</h3>'
    +'<p>'+q.desc+'</p><p>目標：'+q.objective.label+'｜獎勵：'+q.rewardCol+' Col＋'+ITEM_CONFIG[q.rewardItem].name+(q.requireBoss?'｜接取條件：通關第 '+q.requireBoss+' 層'+(sideQuestAvailable(q)?'（已達成）':'（未達成）'):'')+'</p></div>';}}
 else if(tab==='story'){const read=S.player.storyReadFlags||{};const catName={main:'主線事件',resident:'駐守NPC',partner:'夥伴個人線',side:'支線',npc:'NPC過場（莉茲貝特/結衣/幸）'};
  h+='<p>結構化劇情節點 '+STORY_SCRIPTS.length+' 個（主線8/駐守4/夥伴7/支線3/NPC過場3），已讀 '+Object.keys(read).length+'；城鎮NPC頭上✦表示有未讀劇情，功能NPC於對話選單點「📖 劇情」，已讀不重播。</p>';
  for(const s of STORY_SCRIPTS){const done=!!read[s.id];
   h+='<div class="storyChapter"><h3>📖 '+catName[s.cat]+'《'+s.title+'》 '+(done?'<span class="stDone">✅ 已讀</span>':'<span class="stLock">未讀</span>')+'</h3>'
    +'<p>觸發：第 '+s.trigger.floorId+' 層'+(s.trigger.floorMode==='min'?'起':'')+'・'+(s.trigger.scene||'任意場景')+'・NPC '+s.trigger.targetId+'</p></div>';}}
 else{const q=MAIN_QUESTS.find(x=>x.floor===f);
  h+='<p>第 1~20 層主線共 240 章（每層 12 章：城鎮對話/野外討伐/材料/迷宮推進/紀念章/轉折交報/領主）'+(S.player.bossCleared&&S.player.bossCleared[10]?'｜紅袍神秘人已宣告上層試煉開始':'')+'</p>';
  h+='<div class="storyLogTabs">'+MAIN_QUESTS.map(x=>'<button data-storyfloor="'+x.floor+'" class="'+(x.floor===f?'sel':'')+'">第 '+x.floor+' 層</button>').join('')+'</div>';
  const _med=medalStatus(f);
   h+='<div class="storyChapter"><h3>🏅 第 '+f+' 層紀念章（'+FLOOR_STORY_THEMES[f]+'） '+(_med.owned?'<span class="stDone">✅ 已收集 x'+_med.count+'</span>':'<span class="stLock">未收集</span>')+'</h3>'
    +'<p>迷宮菁英掉率 '+Math.round(_med.rate*100)+'%｜累計保底 '+_med.pity+'/'+_med.pityMax+' 擊｜手冊兌換 '+_med.exchangeCol+' Col（持有 '+S.player.col+' Col）｜全層收集 '+(Object.keys(MEDAL_CONFIG).filter(x=>(S.player.bag[MEDAL_CONFIG[x].itemId]||0)>0).length)+'/20</p>'
    +(_med.owned?'':'<button data-medal-exchange="'+f+'">兌換紀念章（'+_med.exchangeCol+' Col）</button>')+'</div>';
   h+='<h3>第 '+f+' 層《'+q.title+'》</h3>';
  q.steps.forEach((st,i)=>{const status=storyChapterStatus(q,i);
   const badge=status==='done'?'<span class="stDone">✅ 已完成</span>':status==='now'?'<span class="stNow">▶ 進行中</span>':'<span class="stLock">🔒 未解鎖</span>';
   h+='<div class="storyChapter"><h3>'+st.id+'【'+st.title+'】 '+badge+'</h3>';
   h+='<p class="dlgKind">目標</p><p>'+st.label+'</p>';
   const intro=st.introDialogue||st.dialogue||[];
   if(intro.length)h+='<p class="dlgKind">章節對白</p>'+intro.map(l=>'<p>'+l+'</p>').join('');
   if(st.completeDialogue&&st.completeDialogue.length)h+='<p class="dlgKind">完成對白</p>'+st.completeDialogue.map(l=>'<p>'+l+'</p>').join('');
   h+='</div>';});}
 h+='<button data-close="1">離開</button>';showPanel(h);
 document.querySelectorAll('[data-storyfloor]').forEach(b=>b.onclick=()=>openStoryLog(+b.dataset.storyfloor,'main'));
 document.querySelectorAll('[data-handtab]').forEach(b=>b.onclick=()=>openStoryLog(f,b.dataset.handtab));
  document.querySelectorAll('[data-medal-exchange]').forEach(b=>b.onclick=()=>{if(exchangeMedal(+b.dataset.medalExchange))openStoryLog(f,'main');});
  document.querySelectorAll('[data-storyline]').forEach(b=>b.onclick=()=>openStoryLine(b.dataset.storyline));
 document.querySelector('[data-close]').onclick=closePanel;return true;}

// 10-3 成就面板（100 條：分類/進度/獎勵；獎勵防通膨不發 Col）
export function openAchievements(){const p=S.player;const un=p.achievements||{};const titles=p.titles||[];
 let h='<h2>🏆 成就（'+Object.keys(un).length+' / 100）</h2>';
 if(titles.length)h+='<p>已獲得稱號：'+titles.join('、')+'</p>';
 let cat='';
 for(const a of ACHIEVEMENTS){if(a.cat!==cat){cat=a.cat;h+='<h3>'+cat+'</h3>';}
  const got=!!un[a.id];
  h+='<p style="opacity:'+(got?1:0.55)+'">'+(got?'✅':'⬜')+' #'+String(a.id).padStart(3,'0')+' <b>'+a.name+'</b>｜'+a.cond+'｜獎勵：'+a.reward+'</p>';}
 h+='<button data-close="1">離開</button>';showPanel(h);
 document.querySelector('[data-close]').onclick=closePanel;}
