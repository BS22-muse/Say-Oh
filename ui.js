// js/systems/ui.js — 介面系統：LINK START 登入過場、區域浮水印、頭像垂直選單、編隊卡片、三大商店與鐵匠鋪介面、頻道 Switch Box、DV 驗證測試面板。
import { BOSS_CONFIG, CAPE_COLORS, CHARACTER_ROSTER, CONFIG, FLOOR_CONFIG, EQUIP_FLOOR, ITEM_CONFIG, LOOT_TABLES, MONSTER_CONFIG, NPC_CONFIG, ONBOARDING_FLOW, SHOP_CONFIG, UPGRADE_CONFIG, VERSION_INFO, WEAPON_TYPES, WEAPON_TYPE_OF } from '../config/data.js';
import { S, canvas, clamp, clearAllSaves, dist, hasLOS, hpColor, joyVec, keys, load, mouse, peekSave, save, unlockAudio } from '../core/engine.js';
import { addItem, alchemy, buyItem, damagePlayer, enterScene, getComputedStats, interact, leader, makeMonster, maxHp, newPlayer, partnerMaxHp, playerAtk, playerDef, revealFog, salvageEquip, sellItem, spawnRabbit, syncPartner, tryAttack, tryDodge, trySkill2, trySonic, trySprint, trySwitch, tryUlt, tryUpgrade, useAntidote, useCrystal, usePotion, usePowerPotion, weaponType, weaponUpgradeLv } from './gameplay.js';
export function openSquad(){if(S.player.scene!=='TOWN'){S.bannerColor=null;S.banner='小隊編制所只能在城鎮使用（P或編隊鈕）';S.bannerT=2;return;}
 const _bc=S.player.bossCleared||{},_tf=[1,2,3,4,5].find(f=>!_bc[f])||5;
 const _pc=S.player.partnerId?CHARACTER_ROSTER[S.player.partnerId]:null;
 let h='<h2>攻略組情報官 — 小隊編制所</h2><p>情報：'+(_bc[5]?'前五層領主已全破，6~10 層下一輪補齊。':'下一目標第 '+_tf+' 層領主「'+BOSS_CONFIG[_tf].name+'」，血量剩 25% 進入狂暴，注意紅色預警範圍與安全區提示。')+'</p><p>隊長主控、搭檔AI自動戰鬥（傷害約38%）。Q Switch換位+連攜（冷卻12秒），T奧義。搭檔力竭回城復活，不掉裝不陣亡。</p>';
 h+='<div class="squadTop"><div class="squadTopCard leaderCard"><div class="role">👑 主控隊長</div><b>'+leader().name+'</b><br>被動：'+leader().passive+'</div><div class="squadTopCard partnerCard"><div class="role">⚔️ AI 搭檔</div><b>'+(_pc?_pc.name:'（單人出戰）')+'</b><br>'+(_pc?'被動：'+_pc.passive:'尚未編入搭檔')+'</div></div>';
 h+='<div class="squadGrid">';
 for(const id of Object.keys(CHARACTER_ROSTER)){const c=CHARACTER_ROSTER[id],dead=(S.player.deadChars||[]).includes(id),un=(S.player.unlockedChars||[]).includes(id);
  const sel=id===S.player.leaderId?' selLeader':id===S.player.partnerId?' selPartner':'';
  const badge=id===S.player.leaderId?'<span class="badge badgeLeader">👑 隊長</span>':id===S.player.partnerId?'<span class="badge badgePartner">⚔️ 搭檔</span>':'';
  h+='<div class="charCard'+sel+'" data-char="'+id+'"><b>'+c.name+'</b>'+badge+'<br>被動：'+c.passive+'（'+c.passiveDesc+'）<br>擅長'+WEAPON_TYPES[c.preferredWeapon].name+'｜奧義：'+c.ult.name+'（冷卻'+c.ult.cd+'秒）<br>Switch：'+c.switchSkill.name+(dead?'<br>【已陣亡】':un?'':'<br>【未解鎖：'+c.unlock+'】');
  if(un&&!dead)h+='<button data-leader="'+id+'">設為隊長</button>'+((S.player.unlockedChars||[]).length>1?'<button data-partner="'+id+'">設為搭檔</button>':'');
  h+='</div>';}
 h+='</div><button data-partner="">單人出戰</button><button data-close="1">離開</button>';showPanel(h);
 document.querySelectorAll('[data-leader]').forEach(b=>b.onclick=()=>{if(b.dataset.leader===S.player.partnerId)S.player.partnerId=null;S.player.leaderId=b.dataset.leader;S.player.hp=Math.min(S.player.hp,maxHp());S.partner=null;syncPartner();save(true);openSquad();});
 document.querySelectorAll('[data-partner]').forEach(b=>b.onclick=()=>{const id=b.dataset.partner||null;if(id&&id===S.player.leaderId){S.bannerColor=null;S.banner='同一角色不能同時為隊長與搭檔';S.bannerT=2;return;}S.player.partnerId=id;S.partner=null;S.player._partnerHp=null;S.player._partnerDown=false;syncPartner();save(true);openSquad();});
 document.querySelector('[data-close]').onclick=closePanel;}
export function rarityOf(id){const it=ITEM_CONFIG[id];if(!it)return'white';if(it.price>=900)return'gold';if(it.price>=200||it.slot)return'blue';return'white';}
// 補丁六：系統頻道（Chat/Event Log）＋ DOM HUD 更新（只讀狀態，不改玩法/數值/存檔）
export const _logSeen={};
export const chatFilter={npc:true,monster:true,system:true};
export function logMsg(kind,text){const _fk=kind==='drop'?'system':kind;if(chatFilter[_fk]===false)return;const now=Date.now(),key=kind+'|'+text;if(_logSeen[key]&&now-_logSeen[key]<4000)return;_logSeen[key]=now;const box=document.getElementById('chatLines');if(!box)return;const div=document.createElement('div');div.className='log-'+kind;div.textContent=({npc:'[NPC] ',monster:'[怪物/領主] ',system:'[系統] ',drop:'[掉落] '}[kind]||'')+text;box.appendChild(div);while(box.children.length>50)box.removeChild(box.firstChild);if(Object.keys(_logSeen).length>200)for(const k in _logSeen)if(now-_logSeen[k]>4000)delete _logSeen[k];box.scrollTop=box.scrollHeight;}
export function questText(){const bc=S.player.bossCleared||{};const sceneName=({TOWN:'城鎮',FIELD:'野外',LABYRINTH:'迷宮',BOSS:'領主房'})[S.player.scene]||S.player.scene;let main;const tf=[1,2,3,4,5].find(f=>!bc[f]);if(!tf)main='【前五層全破】自由探索、打寶強化或重刷領主（6~10層下一輪補齊）';else main='【第 '+tf+' 層目標】擊敗'+BOSS_CONFIG[tf].name+' → '+(tf<5?'挑戰迷宮領主、解鎖第 '+(tf+1)+' 層':'完成前五層攻略、解鎖雙刀流奧義');return '<b>任務追蹤</b> '+main+'<br>目前：第 '+S.player.floor+' 層・'+sceneName+'・累計擊殺 '+(S.player.kills||0)+'・已解鎖至第 '+S.player.unlocked+' 層';}
export function nearInteractable(){if(S.player.dead||S.paused)return false;for(const p of S.map.props)if(dist(S.player,p)<1.6&&hasLOS(S.player,p))return true;if(S.map.chest&&!S.map.chest.opened&&dist(S.player,S.map.chest)<1.4)return true;if(S.map.bossDoor&&dist(S.player,S.map.bossDoor)<1.6)return true;return false;}
export const npcLines={};
export const _uiCache={};
export function _setText(id,v){if(_uiCache[id]!==v){_uiCache[id]=v;const el=document.getElementById(id);if(el)el.textContent=v;}}
export function updatePatch6UI(){const p=clamp(S.player.hp/maxHp(),0,1);const fill=document.getElementById('hpFill');if(fill){fill.style.width=(p*100)+'%';fill.style.background=hpColor(p);}const ef=document.getElementById('expFill');if(ef)ef.style.width=(clamp(S.player.exp/(100*S.player.level),0,1)*100)+'%';
 _setText('avatarFace',((S.player.playerName||leader().name||'新').charAt(0)));_setText('hudName',(S.player.playerName||'無名攻略者')+'・'+leader().name+' Lv'+S.player.level+(S.player.poison>0?'  ☠中毒':''));_setText('hpText','HP '+Math.ceil(S.player.hp)+' / '+maxHp());
 _setText('hudSub','第 '+S.player.floor+' 層・'+({TOWN:'城鎮',FIELD:'野外',LABYRINTH:'迷宮',BOSS:'領主房'})[S.player.scene]+'・Col '+S.player.col+'・EXP '+S.player.exp+'/'+(100*S.player.level));
 const dot=document.getElementById('freeDot');if(dot){const fp=S.player.freePoints||0;dot.style.display=fp>0?'block':'none';if(fp>0)_setText('freeDot',String(fp));const md=document.getElementById('menuDot');if(md)md.style.display=fp>0?'block':'none';}
 const qp=document.getElementById('questPanel');const qt=questText();if(qp&&_uiCache.quest!==qt){_uiCache.quest=qt;qp.innerHTML=qt;}
 _setText('cntPotion','x'+(S.player.bag.POTION_HP_SMALL||0));_setText('cntAntidote','x'+(S.player.bag.CRYSTAL_ANTIDOTE||0));_setText('cntCrystal','x'+(S.player.bag.CRYSTAL_TELEPORT||0));_setText('cntMeat','x'+(S.player.bag.RAGOUT_RABBIT_MEAT||0));
 const pb=document.querySelector('#itemBar button[data-item=potion]');if(pb)pb.style.background=S.player.potionCd>0?'conic-gradient(rgba(0,60,100,.85) '+(Math.min(1,S.player.potionCd/8)*360)+'deg, rgba(10,15,25,.82) 0deg)':'rgba(10,15,25,.82)';
 const ib=document.querySelector('#combat button[data-act=interact]');if(ib)ib.classList.toggle('ready',nearInteractable());
 if(S.banner&&S.bannerT>0&&S.banner!==S._lastBannerLogged){S._lastBannerLogged=S.banner;logMsg(/雜燴兔|警告|狂暴/.test(S.banner)?'monster':'system',S.banner);}if(S.bannerT<=0)S._lastBannerLogged='';
 for(const _n of NPC_CONFIG.TOWN_NPCS)npcLines[_n.kind]=_n.name+'：'+_n.greeting;npcLines.storyRapier='受困的細劍使：救命……蜥蜴人把我困在這裡了！';npcLines.storyAxe='孤軍奮戰的巨斧戰士：暗影刺客太快了，幫我一把！';npcLines.storyElf='黑精靈騎士：水都的運河由我守護，攻略者。';
 for(const pr of S.map.props){if(npcLines[pr.kind]&&dist(S.player,pr)<2.4&&hasLOS(S.player,pr)){const now=Date.now();if(!S._npcLogAt[pr.kind]||now-S._npcLogAt[pr.kind]>20000){S._npcLogAt[pr.kind]=now;logMsg('npc',npcLines[pr.kind]);}break;}}}
export function showPanel(html){S.paused=true;const o=document.getElementById('overlay');o.style.display='flex';
 document.getElementById('panel').innerHTML=html;}
export function closePanel(){if(S.player.dead)return;S.paused=false;document.getElementById('overlay').style.display='none';}
export function shopStockHtml(cfg,after){let h='';for(const e of cfg.itemsForSale){const it=ITEM_CONFIG[e.itemId],locked=S.player.unlocked<e.unlockFloor,equipped=it.slot&&S.player.equip[it.slot]===e.itemId;
  h+='<button data-buy="'+e.itemId+'"'+(equipped||locked?' disabled style="opacity:.5"':'')+'>'+it.name+(equipped?'（已裝備）':locked?'（第 '+e.unlockFloor+' 層解鎖）':'')+' — '+it.price+' Col'+(it.atk?'（ATK '+it.atk+'）':'')+(it.def?'（DEF '+it.def+'）':'')+(S.player.bag[e.itemId]?' 持有 x'+S.player.bag[e.itemId]:'')+'</button>';}return h;}
export function bindShopButtons(after){document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buyItem(b.dataset.buy,after));
 document.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>sellItem(b.dataset.sell,after));
 document.querySelectorAll('[data-alchemy]').forEach(b=>b.onclick=()=>alchemy(+b.dataset.alchemy));
 document.querySelectorAll('[data-salvage]').forEach(b=>b.onclick=()=>salvageEquip(b.dataset.salvage));
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{const tb=b.dataset.tab;if(tb==='itemBuy')openItemShop('buy');else if(tb==='alchemy')openItemShop('alchemy');else if(tb==='equipBuy')openEquipShop('buy');else if(tb==='sell')openEquipShop('sell');else if(tb==='upgrade')openForge('upgrade');else if(tb==='salvage')openForge('salvage');});
 const c=document.querySelector('[data-close]');if(c)c.onclick=closePanel;}
export function openItemShop(tab){tab=tab||'buy';const cfg=SHOP_CONFIG.ITEM_SHOP;let h='<h2>'+cfg.npc+' — '+cfg.name+'（持有 '+S.player.col+' Col）</h2><button data-tab="itemBuy">購買</button><button data-tab="alchemy">素材煉金</button>';
 if(tab==='buy')h+=shopStockHtml(cfg);
 else for(let i=0;i<cfg.alchemyRecipes.length;i++){const r=cfg.alchemyRecipes[i];h+='<button data-alchemy="'+i+'">煉金：'+ITEM_CONFIG[r.reqMat].name+' x'+r.reqCount+'（持有 '+(S.player.bag[r.reqMat]||0)+'）+ '+r.colCost+' Col → '+ITEM_CONFIG[r.outputItemId].name+' x'+r.outputCount+'</button>';}
 h+='<button data-close="1">離開</button>';showPanel(h);bindShopButtons(()=>openItemShop(tab));}
export function openEquipShop(tab){tab=tab||'buy';const cfg=SHOP_CONFIG.EQUIP_SHOP;let h='<h2>'+cfg.npc+' — '+cfg.name+'（持有 '+S.player.col+' Col）</h2><button data-tab="equipBuy">購買裝備</button><button data-tab="sell">出售道具</button>';
 if(tab==='buy')h+=shopStockHtml(cfg);
 else{h+='<h3>出售（素材半價，S級雜燴兔肉 2,000 Col 全價）</h3>';let any=false;for(const id in S.player.bag){const it=ITEM_CONFIG[id];if(it&&S.player.bag[id]>0){any=true;h+='<button data-sell="'+id+'">賣 '+it.name+' x'+S.player.bag[id]+'（'+(it.sellPrice||Math.floor(it.price/2))+' Col/個）</button>';}}if(!any)h+='<p>背包沒有可出售的物品</p>';}
 h+='<button data-close="1">離開</button>';showPanel(h);bindShopButtons(()=>openEquipShop(tab));}
export function openShop(){openItemShop('buy');}
export function openGate(){let h='<h2>轉移門管理員 — 轉移門廣場</h2><p>選擇樓層（已解鎖至第 '+S.player.unlocked+' 層；前十層架構開放，實際可攻略 1~5 層）</p>';
 for(let f=1;f<=CONFIG.MAX_FLOOR;f++){const rule=CONFIG.FLOOR_RULES[f],fc=FLOOR_CONFIG[f],locked=f>S.player.unlocked||!fc.playable;h+='<button data-floor="'+f+'" '+(locked?'disabled style="opacity:.4"':'')+'>第 '+f+' 層 '+fc.name+' — '+(rule==='SAFE'?'新手保護（零懲罰）':rule==='DROP_EQUIP'?'死亡掉一件裝備':'主控永久陣亡')+(!fc.playable?'（下一輪補齊）':f>S.player.unlocked?'（未解鎖）':'')+'</button>';}
 h+='<button data-close="1">取消</button>';showPanel(h);
 document.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{const f=+b.dataset.floor;closePanel();requestFloor(f);});
 document.querySelector('[data-close]').onclick=closePanel;}
export function requestFloor(f){if(!FLOOR_CONFIG[f]||!FLOOR_CONFIG[f].playable){S.bannerColor=null;S.banner='第 '+f+' 層資料接口已預留，下一輪補齊後開放';S.bannerT=3;return false;}if(f>S.player.unlocked){S.bannerColor=null;S.banner='尚未解鎖第 '+f+' 層';S.bannerT=2;return false;}
 if(CONFIG.FLOOR_RULES[f]==='PERMADEATH'&&S.player.floor!==f){showPanel('<h2 class="warn">【警告】第 '+f+' 層 — 死亡遊戲深淵</h2><p>踏入後主控角色死亡將<b>永久陣亡列入 deadChars（原創新手不永久陣亡，奇跡復活水晶可救）</b>，無法復原。確定要前往嗎？</p><button id="yes3">我明白風險，前往第 '+f+' 層</button><button id="no3">取消</button>');
  document.getElementById('yes3').onclick=()=>{closePanel();enterScene('FIELD',f);};
  document.getElementById('no3').onclick=closePanel;return true;}
 enterScene('FIELD',f);return true;}
export function confirmMeat(){if((S.player.bag.RAGOUT_RABBIT_MEAT||0)<=0){S.bannerColor=null;S.banner='沒有S級雜燴兔肉';S.bannerT=2;return;}showPanel('<h2>S級雜燴兔肉</h2><p>確定要直接食用（永久 HP+50）嗎？若想換取 2000 Col 請前往城鎮商店出售區出售</p><button id="eatMeat">確定食用</button><button id="cancelMeat">取消</button>');document.getElementById('eatMeat').onclick=()=>{if((S.player.bag.RAGOUT_RABBIT_MEAT||0)<=0){closePanel();return;}addItem('RAGOUT_RABBIT_MEAT',-1);S.player.permHp=Math.min(5000,(S.player.permHp||0)+50);S.player.hp=Math.min(maxHp(),S.player.hp+50);S.bannerColor=null;S.banner='食用S級雜燴兔肉：最大HP永久+50';S.bannerT=3;save(true);closePanel();};document.getElementById('cancelMeat').onclick=closePanel;}
export function openBag(){let h='<h2>背包 / 裝備</h2><p>Lv'+S.player.level+' HP '+Math.ceil(S.player.hp)+'/'+maxHp()+' ATK '+playerAtk()+' DEF '+playerDef()+' 柯爾 '+S.player.col+'</p>';
 for(const slot of['WEAPON','ARMOR','ACCESSORY'])h+='<p>'+({WEAPON:'武器',ARMOR:'防具',ACCESSORY:'飾品'})[slot]+'：'+(S.player.equip[slot]?ITEM_CONFIG[S.player.equip[slot]].name:'（無）')+'</p>';
 for(const id in S.player.bag){if(S.player.bag[id]>0){const it=ITEM_CONFIG[id];h+='<button data-eq="'+id+'">'+it.name+' x'+S.player.bag[id]+(it.slot?'（點擊裝備'+(WEAPON_TYPE_OF[id]?' '+WEAPON_TYPES[WEAPON_TYPE_OF[id]].name:'')+'）':id==='RAGOUT_RABBIT_MEAT'?'（點擊食用：永久HP+50；或商店賣2000）':'')+'</button>';}}
 h+='<p>快捷鍵：1 藥水／2 解毒水晶／3 轉移水晶（Boss房禁用）／C 配點／E 互動／B 背包</p><button data-close="1">關閉</button>';showPanel(h);
 document.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{const it=ITEM_CONFIG[b.dataset.eq];
  if(it.id==='POTION_HP_SMALL'){closePanel();usePotion();return;}
  if(it.id==='CRYSTAL_ANTIDOTE'){closePanel();useAntidote();return;}
  if(it.id==='POTION_ATK_BUFF'){closePanel();usePowerPotion();return;}
  if(it.id==='REVIVE_CRYSTAL'){S.bannerColor=null;S.banner='奇跡復活水晶：死亡時自動消耗並以 50% HP 復活';S.bannerT=2.5;return;}
  if(it.id==='RAGOUT_RABBIT_MEAT'){showPanel('<h2>S級雜燴兔肉</h2><p>確定要直接食用（永久 HP+50）嗎？若想換取 2000 Col 請前往城鎮商店出售區出售</p><button id="eatMeat">確定食用</button><button id="cancelMeat">取消</button>');document.getElementById('eatMeat').onclick=()=>{if((S.player.bag.RAGOUT_RABBIT_MEAT||0)<=0){openBag();return;}addItem('RAGOUT_RABBIT_MEAT',-1);S.player.permHp=Math.min(5000,(S.player.permHp||0)+50);S.player.hp=Math.min(maxHp(),S.player.hp+50);S.bannerColor=null;S.banner='食用S級雜燴兔肉：最大HP永久+50';S.bannerT=3;save(true);openBag();};document.getElementById('cancelMeat').onclick=openBag;return;}
  if(it.slot){addItem(it.id,-1);const old=S.player.equip[it.slot];if(old)addItem(old,1);S.player.equip[it.slot]=it.id;S.player.hp=Math.min(S.player.hp,maxHp());save(true);openBag();}});
 document.querySelector('[data-close]').onclick=closePanel;}
export function openStats(){const st=S.player.stats,cs=getComputedStats();
 let h='<h2>四維素質（自由點 '+(S.player.freePoints||0)+'）</h2><p>攻擊 '+cs.atk+' 防禦 '+cs.def+' HP上限 '+cs.maxHp+' 暴擊 '+Math.round(cs.crit*100)+'% 跑速 '+cs.moveSpeed.toFixed(2)+' 硬直 '+cs.recovery.toFixed(2)+'s</p>';
 for(const k of['str','agi','vit','dex'])h+='<button data-stat="'+k+'">'+({str:'STR 力量（+2攻）',agi:'AGI 敏捷（+1.5%暴擊/跑速）',vit:'VIT 體力（+20HP/+1防）',dex:'DEX 靈巧（-0.02s硬直）'})[k]+'：'+st[k]+' ＋</button>';
 h+='<p>配點不可逆（可洗點重置）；DEX23達硬直下限、AGI暴擊/跑速有上限，封頂後再點無收益。</p><button id="respec">洗點（500柯爾，退回全部點數）</button><button data-close="1">關閉（C）</button>';showPanel(h);
 document.getElementById('respec').onclick=()=>{if(S.player.col<500){S.bannerColor=null;S.banner='柯爾不足';S.bannerT=2;return;}S.player.col-=500;S.player.freePoints=(S.player.freePoints||0)+st.str+st.agi+st.vit+st.dex;S.player.stats={str:0,agi:0,vit:0,dex:0};S.player.hp=Math.min(S.player.hp,maxHp());save(true);openStats();};
 document.querySelectorAll('[data-stat]').forEach(b=>b.onclick=()=>{if((S.player.freePoints||0)<=0){S.bannerColor=null;S.banner='自由點不足';S.bannerT=1.5;return;}S.player.freePoints--;S.player.stats[b.dataset.stat]++;save(true);openStats();});
 document.querySelector('[data-close]').onclick=closePanel;}
export function upgradeTier(nextLv){return UPGRADE_CONFIG.tiers.find(x=>nextLv>=x.minLv&&nextLv<=x.maxLv);}
export function openForge(tab){tab=tab||'upgrade';const wid=S.player.equip.WEAPON,lv=weaponUpgradeLv(),tier=upgradeTier(lv+1);
 if(tab==='salvage'){let h2='<h2>'+SHOP_CONFIG.BLACKSMITH.npc+' — '+SHOP_CONFIG.BLACKSMITH.name+'（持有 '+S.player.col+' Col）</h2><button data-tab="upgrade">武器強化</button><button data-tab="salvage">裝備拆解</button><h3>拆解多餘裝備（1層→野豬獠牙x2／2層→精鋼礦x2／3層→秘銀結晶x2）</h3>';let any=false;for(const id in S.player.bag){const it=ITEM_CONFIG[id];if(it&&it.slot&&!it.undroppable&&S.player.bag[id]>0){any=true;const fl=EQUIP_FLOOR[id]||1,y=SHOP_CONFIG.BLACKSMITH.salvageYield['FLOOR_'+fl+'_EQUIP'];h2+='<button data-salvage="'+id+'">拆解 '+it.name+' x'+S.player.bag[id]+' → '+ITEM_CONFIG[y.matId].name+' x'+y.count+'</button>';}}if(!any)h2+='<p>背包沒有可拆解的裝備（已裝備的不在此列）</p>';h2+='<button data-close="1">離開</button>';showPanel(h2);bindShopButtons(()=>openForge('salvage'));return;}
 let h='<h2>'+SHOP_CONFIG.BLACKSMITH.npc+' — '+SHOP_CONFIG.BLACKSMITH.name+'（持有 '+S.player.col+' Col）</h2><button data-tab="upgrade">武器強化</button><button data-tab="salvage">裝備拆解</button>'+(window._forgeMsg?'<p class="gold">'+window._forgeMsg+'</p>':'')+'<p>材料來源：野豬獠牙（1層野豬）、精鋼礦（2層蜥蜴人/精英）、秘銀結晶（3層精英）</p><p>'+(wid?ITEM_CONFIG[wid].name:'（無武器）')+' +'+lv+'（攻擊 '+playerAtk()+'）</p>';
 if(!wid||lv>=UPGRADE_CONFIG.maxLevel)h+='<p>已達最高強化或無武器</p>';
 else h+='<p>下一級 +'+(lv+1)+'：成功率 '+Math.round(tier.successRate*100)+'%／'+tier.colCost+' 柯爾／'+ITEM_CONFIG[tier.reqMat].name+' x'+tier.matCount+'（持有 '+(S.player.bag[tier.reqMat]||0)+'）'+(tier.successRate<1?(tier.noDowngrade?'，失敗不降級':'，失敗倒扣1級'):'')+'</p><label><input type="checkbox" id="useProtect"'+((S.player.bag.PROTECT_STONE||0)<=0?' disabled':'')+'> 使用鍛造保護石（持有 '+(S.player.bag.PROTECT_STONE||0)+'，失敗不降級'+((S.player.bag.PROTECT_STONE||0)<=0?'，無保護石不可勾選':'')+'）</label><button id="doUpgrade">強化</button>';
 h+='<button data-close="1">離開</button>';showPanel(h);
 const btn=document.getElementById('doUpgrade');if(btn)btn.onclick=()=>tryUpgrade(document.getElementById('useProtect').checked);
 bindShopButtons(()=>openForge('upgrade'));}
export const touchCdBtns={};
export function updateTouchCd(){const map2={sonic:[S.player.skill1Cd||0,weaponType().skill1.cd],skill2:[S.player.skill2Cd||0,weaponType().skill2.cd],switch:[S.player.switchCd||0,12],ult:[S.player.ultCd||0,leader().ult.cd],dodge:[Math.max(0,S.player.dodgeCd||0),0.9],sprint:[Math.max(0,S.player.sprintCd||0),3.0],atk:[Math.max(0,S.player.atkCd||0),weaponType().atkCd]};for(const k in map2){const b=touchCdBtns[k];if(!b)continue;const cd=map2[k][0],mx=map2[k][1];b.style.background=cd>0?'conic-gradient(rgba(0,60,100,.85) '+(Math.min(1,cd/mx)*360)+'deg, rgba(10,15,25,.8) 0deg)':'rgba(10,15,25,.8)';b.style.boxShadow=cd<=0?'0 0 8px rgba(61,220,90,.8)':'none';b.title=cd>0?cd.toFixed(1)+'s':'就緒';}}
export const joy=document.getElementById('joy'),joyKnob=document.getElementById('joyKnob');
export function joyUpdate(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),l=Math.hypot(dx,dy)||1,c=Math.min(l,29);joyVec.x=dx/l*(c/29);joyVec.y=dy/l*(c/29);joyKnob.style.left=(29+dx/l*c)+'px';joyKnob.style.top=(29+dy/l*c)+'px';}
export const joyEnd=e=>{if(e.pointerId!==S.joyId)return;e.stopPropagation();S.joyId=null;joyVec.x=0;joyVec.y=0;joyKnob.style.left='29px';joyKnob.style.top='29px';};
export function syncJoyKnob(){if(S.joyId!==null)return;const dx=((keys['d']||keys['arrowright'])?1:0)-((keys['a']||keys['arrowleft'])?1:0),dy=((keys['s']||keys['arrowdown'])?1:0)-((keys['w']||keys['arrowup'])?1:0),l=Math.hypot(dx,dy)||1;joyKnob.style.left=(29+dx/l*(dx||dy?20:0))+'px';joyKnob.style.top=(29+dy/l*(dx||dy?20:0))+'px';}
export function ensureSprintButton(){const c=document.getElementById('combat');if(!c)return null;let b=c.querySelector('button[data-act=sprint]');if(!b){b=document.createElement('button');b.dataset.act='sprint';b.innerHTML='疾跑<br><small>Shift</small>';c.prepend(b);}b.style.display='block';b.style.visibility='visible';b.style.opacity='1';b.style.right='222px';b.style.bottom='22px';b.style.left='auto';b.style.top='auto';b.style.width='48px';b.style.height='48px';if(!b.dataset.bound){b.dataset.bound='1';b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();b.blur();if(S.player.dead||S.paused)return;trySprint();});}return b;}
export function syncSwitchBox(){const set=(id,v)=>{const el=document.getElementById(id);if(el)el.setAttribute('aria-pressed',String(!!v));};
 set('swExpand',S.isChatExpanded);set('swNpc',chatFilter.npc);set('swMonster',chatFilter.monster);set('swSystem',chatFilter.system);}
export function applyChatExpanded(){document.getElementById('chatLog').classList.toggle('collapsed',!S.isChatExpanded);const box=document.getElementById('chatLines');box.scrollTop=box.scrollHeight;syncSwitchBox();}
export const _swBind=(id,fn)=>document.getElementById(id).addEventListener('click',e=>{e.stopPropagation();e.preventDefault();fn();syncSwitchBox();e.currentTarget.blur();});
export function syncMenuDot(){const md=document.getElementById('menuDot');if(md)md.style.display=(S.player.freePoints||0)>0?'block':'none';}
export function toggleSaoMenu(force){S.saoMenuOpen=force!==undefined?!!force:!S.saoMenuOpen;document.getElementById('saoMenu').classList.toggle('open',S.saoMenuOpen);if(S.saoMenuOpen){syncMenuDot();syncSaoMenuLocks();}return S.saoMenuOpen;}
export function closeSaoMenu(){if(S.saoMenuOpen)toggleSaoMenu(false);}
export function openRename(){showPanel('<h2>✏️ 修改角色代號</h2><p>原創主角（NOVICE）代號，1~10 字</p><input id="renameInput" maxlength="10"><button id="renameOk">確認修改</button><button data-close="1">取消</button>');
 const inp=document.getElementById('renameInput');inp.value=S.player.playerName||'無名攻略者';
 document.getElementById('renameOk').onclick=()=>{const name=(inp.value||'').trim().slice(0,10);if(!name){S.bannerColor='#ff7b7b';S.banner='代號不可空白（1~10 字）';S.bannerT=2.5;return;}S.player.playerName=name;save(true);closePanel();S.bannerColor=null;S.banner='角色代號已修改為「'+name+'」';S.bannerT=3;logMsg('system','角色代號修改為 '+name);updatePatch6UI();};
 document.querySelector('[data-close]').onclick=closePanel;return true;}
export function returnToLinkStart(){if(!confirm('確定要登出並返回 LINK START 畫面嗎？（未儲存的迷宮進度將會遺失）'))return false;
 closeSaoMenu();S.partner=null;S.monsters=[];S.floaters=[];S.banner='';S.bannerT=0;S.introWarnOpen=false;document.getElementById('introWarn').hidden=true;document.getElementById('overlay').style.display='none';S.player=newPlayer();showLinkStart();return true;}
export function openVersion(){let h='<h2>ℹ️ 版本與更新日誌</h2><p>當前版本：<b>'+VERSION_INFO.version+'</b>（'+VERSION_INFO.build+'）</p>';
 for(const c of VERSION_INFO.changelog)h+='<p><b>'+c.build+'</b>：'+c.note+'</p>';
 h+='<button id="verClose">關閉</button>';showPanel(h);document.getElementById('verClose').onclick=()=>closePanel();}
export function obEl(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
export function showLinkStart(){S.onboardingActive=true;S.paused=true;const ob=document.getElementById('onboard'),body=document.getElementById('onboardBody');ob.hidden=false;ob.classList.remove('beam');body.innerHTML='';const btn=obEl('button','LINK START');btn.id='linkStartBtn';btn.dataset.beamMs=String(ONBOARDING_FLOW.beamMs);btn.onclick=()=>{btn.disabled=true;unlockAudio();ob.classList.add('beam');body.innerHTML='';const seq=obEl('div',null,'linkSeq');seq.id='linkSeq';body.appendChild(seq);const steps=['[ SYSTEM: NERVE GEAR LINKING... ]','[ SYNC RATE: 100% ]','[ WELCOME TO AINCRAD ]'];const total=ONBOARDING_FLOW.beamMs;steps.forEach((s,i)=>setTimeout(()=>{seq.textContent=s;seq.dataset.step=String(i+1);},Math.floor(total*i/steps.length)));setTimeout(()=>{ob.classList.remove('beam');showOnboardBranch();},total);};body.appendChild(btn);const sub=obEl('div','點擊啟動 — 解鎖音效並登入艾恩葛朗特');sub.style.color='#8fd8ff';body.appendChild(sub);}
export function showOnboardBranch(){const body=document.getElementById('onboardBody');body.innerHTML='';const info=peekSave();const panel=obEl('div',null,'obPanel');if(info){panel.appendChild(obEl('h2','歡迎回來，'+info.playerName));const cont=obEl('button','繼續攻略（第 '+info.floor+' 層 / Lv'+info.level+'）');cont.id='obContinue';cont.onclick=()=>continueGame();panel.appendChild(cont);const re=obEl('button','重新開始');re.id='obRestart';re.onclick=()=>{if(confirm('確定刪除現有存檔並重新開始？此動作無法復原。')){clearAllSaves();showCreatePanel();}};panel.appendChild(re);}else{body.appendChild(panel);showCreatePanel();return;}body.appendChild(panel);}
export function showCreatePanel(){const body=document.getElementById('onboardBody');body.innerHTML='';const panel=obEl('div',null,'obPanel');panel.appendChild(obEl('h2','角色建立'));panel.appendChild(obEl('p','輸入玩家代號，選擇披風外觀色系'));const input=document.createElement('input');input.id='obName';input.maxLength=ONBOARDING_FLOW.maxNameLen;input.value=ONBOARDING_FLOW.defaultName;panel.appendChild(input);let cape='deepBlue';const row=obEl('div',null,'capeRow');for(const k of ONBOARDING_FLOW.capeColors){const b=obEl('button',CAPE_COLORS[k].name);b.dataset.cape=k;b.style.background=CAPE_COLORS[k].hex;if(k===cape)b.classList.add('sel');b.onclick=()=>{cape=k;row.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x.dataset.cape===k));};row.appendChild(b);}panel.appendChild(row);const ok=obEl('button','進入世界');ok.id='obCreate';ok.onclick=()=>createCharacter(input.value,cape);panel.appendChild(ok);body.appendChild(panel);}
export function finishOnboarding(){S.onboardingActive=false;document.getElementById('onboard').hidden=true;S.paused=false;}
export function createCharacter(name,cape){clearAllSaves();S.player=newPlayer();S.player.playerName=(typeof name==='string'&&name.trim())?name.trim().slice(0,ONBOARDING_FLOW.maxNameLen):ONBOARDING_FLOW.defaultName;S.player.capeColor=CAPE_COLORS[cape]?cape:'deepBlue';S.player.leaderId='NOVICE';S.player.unlockedChars=['NOVICE'];S.player.equip.WEAPON='WPN_TRAINING_SWORD';S.player.col=ONBOARDING_FLOW.initial.col;S.player.bag.POTION_HP_SMALL=ONBOARDING_FLOW.initial.potions;finishOnboarding();enterScene('TOWN',1);save(true);S.bannerColor=null;S.banner='歡迎來到艾恩葛朗特，'+S.player.playerName;S.bannerT=3;showIntroWarning();return true;}
export function continueGame(){const ok=load();finishOnboarding();if(!ok){S.player=newPlayer();enterScene('TOWN',1);save(true);showIntroWarning();return false;}if(!S.player.hasSeenIntro&&(S.player.level>1||(S.player.kills||0)>0||S.player.floor>1))S.player.hasSeenIntro=true;const sc=S.player.scene&&S.player.scene!=='TOWN'&&S.player.scene!=='BOSS'?S.player.scene:'TOWN';const hp0=S.player.hp;enterScene(sc,S.player.floor||1);S.player.hp=clamp(hp0,1,maxHp());S.bannerColor=null;S.banner='讀取存檔：Lv'+S.player.level+' 第'+S.player.floor+'層';S.bannerT=3;if(sc==='TOWN')showIntroWarning();return true;}
export function clearSaveToLinkStart(){if(!confirm('一鍵清除全部存檔（主存檔＋手動槽）並重返 LINK START？'))return false;clearAllSaves();S.player=newPlayer();S.partner=null;S.monsters=[];closeSaoMenu();document.getElementById('overlay').style.display='none';S.introWarnOpen=false;document.getElementById('introWarn').hidden=true;S.banner='';S.bannerT=0;showLinkStart();return true;}
export function showIntroWarning(){if(S.player.hasSeenIntro)return false;S.introWarnOpen=true;S.paused=true;document.getElementById('introWarn').hidden=false;return true;}
export function dismissIntroWarning(){if(!S.introWarnOpen)return false;S.introWarnOpen=false;document.getElementById('introWarn').hidden=true;S.player.hasSeenIntro=true;S.paused=false;save(true);return true;}
export function syncSaoMenuLocks(){const locked=S.player.scene!=='TOWN';document.querySelectorAll('#saoMenu button[data-menu]').forEach(b=>{if(b.dataset.menu!=='save'&&b.dataset.menu!=='load')return;if(!b.dataset.baseText)b.dataset.baseText=b.textContent;b.classList.toggle('locked',locked);b.setAttribute('aria-disabled',String(locked));b.title=locked?'僅限城鎮安全區使用':'';b.textContent=b.dataset.baseText+(locked?' 🔒 僅限城鎮安全區使用':'');});return locked;}
export function drawMiniMap(force){const cv=document.getElementById('miniMap');if(!cv||!cv.getContext)return;const now=performance.now();if(!force&&now-S._lastMiniDraw<90)return;S._lastMiniDraw=now;const g=cv.getContext('2d');if(!g)return;const SZ=cv.width;g.fillStyle='#000';g.fillRect(0,0,SZ,SZ);const sc=SZ/Math.max(S.map.w,S.map.h),ox=(SZ-S.map.w*sc)/2,oy=(SZ-S.map.h*sc)/2;const fog=S.player.scene==='LABYRINTH'&&!(document.getElementById('minimap')&&document.getElementById('minimap').checked);if(fog)revealFog();const seen=(x,y)=>!fog||S.fogSeen.has(Math.floor(x)+','+Math.floor(y));
 for(let y=0;y<S.map.h;y++)for(let x=0;x<S.map.w;x++){if(fog&&!S.fogSeen.has(x+','+y))continue;const wall=S.map.walls&&S.map.walls[y][x]===1;g.fillStyle=wall?'#4a4a66':(S.player.scene==='TOWN'?'#1d3461':S.player.scene==='FIELD'?'#1c4429':S.player.scene==='BOSS'?'#3a1c4d':'#26324f');g.fillRect(ox+x*sc,oy+y*sc,Math.ceil(sc),Math.ceil(sc));}
 const dot=(x,y,color,r)=>{g.fillStyle=color;g.beginPath();g.arc(ox+x*sc,oy+y*sc,r,0,7);g.fill();};
 for(const p of S.map.props){if(!seen(p.x,p.y))continue;dot(p.x,p.y,p.kind==='lab'?'#c77dff':p.kind==='town'||p.kind==='exit'?'#ffd76a':p.kind==='lost'?'#ffd76a':'#5cff7a',p.kind==='lab'||p.kind==='exit'?6:5);}
 if(S.map.chest&&!S.map.chest.opened&&seen(S.map.chest.x,S.map.chest.y))dot(S.map.chest.x,S.map.chest.y,'#ffd76a',5);
 if(S.map.bossDoor&&seen(S.map.bossDoor.x,S.map.bossDoor.y))dot(S.map.bossDoor.x,S.map.bossDoor.y,'#ff3b30',7);
 for(const m of S.monsters){if(m.hp<=0||!seen(m.x,m.y))continue;const rare=m.isRabbit||(m.cfg&&m.cfg.isElite);dot(m.x,m.y,rare?'#ffd76a':'#ff5c5c',rare?6:4);}
 if(S.partner)dot(S.partner.x,S.partner.y,'#4db8ff',5);
 dot(S.player.x,S.player.y,'#fff',6);g.strokeStyle='#00E5FF';g.lineWidth=2;g.beginPath();g.arc(ox+S.player.x*sc,oy+S.player.y*sc,8,0,7);g.stroke();
 g.fillStyle='rgba(223,246,255,.9)';g.font='bold 17px sans-serif';g.fillText('第'+S.player.floor+'層 '+({TOWN:'城鎮',FIELD:'野外',LABYRINTH:'迷宮',BOSS:'領主房'})[S.player.scene],8,20);}
export function initUi(){
addEventListener('keydown',e=>{const _tag=e.target&&e.target.tagName;if(_tag==='INPUT'||_tag==='TEXTAREA'||_tag==='SELECT')return;if(typeof S.introWarnOpen!=='undefined'&&S.introWarnOpen){if(e.code==='Space'||e.key===' '){e.preventDefault();dismissIntroWarning();}return;}if(typeof S.onboardingActive!=='undefined'&&S.onboardingActive)return;keys[e.key.toLowerCase()]=true;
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
document.querySelectorAll('#touch button').forEach(b=>b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(S.player.dead)return;if(S.paused&&!['bag','stats','squad'].includes(b.dataset.act))return;const a=b.dataset.act;if(a==='atk')tryAttack(true);if(a==='sonic')trySonic(true);if(a==='skill2')trySkill2(true);if(a==='dodge')tryDodge();if(a==='interact')interact();if(a==='potion')usePotion();if(a==='bag')S.paused?closePanel():openBag();if(a==='stats')S.paused?closePanel():openStats();if(a==='antidote')useAntidote();if(a==='crystal')useCrystal();if(a==='switch')trySwitch();if(a==='ult')tryUlt(true);if(a==='squad')S.paused?closePanel():openSquad();if(a==='menu'){if(S.paused)closePanel();else{showPanel('<h2>功能選單</h2><button id="mPotion">藥水</button><button id="mInteract">互動</button><button id="mBag">背包</button><button id="mStats">配點</button><button id="mSquad">編隊（城鎮）</button><button id="mAnti">解毒</button><button id="mCrystal">轉移水晶</button><button id="mClose">關閉</button>');document.getElementById('mPotion').onclick=()=>{closePanel();usePotion();};document.getElementById('mInteract').onclick=()=>{closePanel();interact();};document.getElementById('mBag').onclick=openBag;document.getElementById('mStats').onclick=openStats;document.getElementById('mSquad').onclick=()=>{closePanel();openSquad();};document.getElementById('mAnti').onclick=()=>{closePanel();useAntidote();};document.getElementById('mCrystal').onclick=()=>{closePanel();useCrystal();};document.getElementById('mClose').onclick=closePanel;}}}));
document.getElementById('dvToggle').onclick=e=>{e.stopPropagation();const b=document.getElementById('dvBody');b.style.display=b.style.display==='none'?'':'none';};
document.querySelectorAll('[data-dv]').forEach(b=>b.onclick=()=>{const a=b.dataset.dv;
 if(a==='spawn15'){const pool=Object.values(MONSTER_CONFIG).filter(m=>m.floor===S.player.floor);
  for(let i=0;i<15&&S.monsters.length<60;i++)S.monsters.push(makeMonster(pool[i%pool.length],S.player.x+3+Math.random()*4,S.player.y+Math.random()*4-2));}
 if(a==='heal')S.player.hp=maxHp();
 if(a==='weapons'){addItem('WPN_STEEL_SWORD',1);addItem('WPN_KNIGHT_RAPIER',1);addItem('WPN_HEAVY_BATTLEAXE',1);S.bannerColor=null;S.banner='三武器已發放（背包切換）';S.bannerT=2;}
 if(a==='rabbit')spawnRabbit(S.player.x+3,S.player.y);
 if(a==='loot100'){const stat={};for(let i=0;i<100;i++)for(const k in LOOT_TABLES)for(const l of LOOT_TABLES[k])if(Math.random()<l.chance)stat[l.itemId]=(stat[l.itemId]||0)+1;
  S.bannerColor=null;S.banner='掉落模擬100輪：'+Object.entries(stat).map(([k,v])=>ITEM_CONFIG[k].name+v).join('、');S.bannerT=6;}
 if(a==='unlockall'){S.player.unlockedChars=Object.keys(CHARACTER_ROSTER);S.bannerColor=null;S.banner='全角色已解鎖（城鎮P編隊）';S.bannerT=2;save(true);}
 if(a==='reviveall'){S.player.deadChars=[];S.bannerColor=null;S.banner='全隊已復活';S.bannerT=2;save(true);}
 if(a==='partnerdown'&&S.partner){S.partner.down=!S.partner.down;S.partner.hp=S.partner.down?0:partnerMaxHp();S.bannerColor=null;S.banner='搭檔'+(S.partner.down?'力竭':'已復活');S.bannerT=2;}
 if(a==='points30'){S.player.freePoints=(S.player.freePoints||0)+30;S.bannerColor=null;S.banner='自由點 +30';S.bannerT=2;}
 if(a==='godgear'){S.player.equip.WEAPON='WPN_HEAVY_BATTLEAXE';addItem('ORE_STEEL',50);addItem('ORE_MITHRIL',50);addItem('BOAR_TUSK',50);addItem('PROTECT_STONE',10);S.player.col+=5000;save(true);S.bannerColor=null;S.banner='測試神裝已發放';S.bannerT=2;}
 if(a==='f1'||a==='f2'||a==='f3'||a==='f4'||a==='f5'){S.bannerColor=null;S.banner='DV面板傳送：本輪成績不計入競速';S.bannerT=2;S.player.unlocked=Math.max(S.player.unlocked,+a[1]);requestFloor(+a[1]);}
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
document.querySelectorAll('#saoMenu button[data-menu]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();b.blur();const a=b.dataset.menu;closeSaoMenu();
 if(a==='bag'&&!S.player.dead)openBag();
 if(a==='stats'&&!S.player.dead)openStats();
 if(a==='squad'&&!S.player.dead)openSquad();
 if(a==='version'&&!S.player.dead)openVersion();
 if(a==='rename'&&!S.player.dead)openRename();
 if(a==='logout'&&!S.player.dead)returnToLinkStart();
 if(a==='save'){if(S.player.scene!=='TOWN'){S.bannerColor='#ff7b7b';S.banner='🔒 儲存僅限城鎮安全區使用';S.bannerT=3;return;}if(S.player.dead||S.player.scene==='BOSS'){S.bannerColor=null;S.banner='Boss 房/死亡中無法儲存';S.bannerColor='#ff7b7b';S.bannerT=3;return;}const okS=save(true,true);S.banner=okS?'[ 系統通知：進度已安全儲存！ ]':'儲存失敗（儲存空間不足）';S.bannerColor=okS?'#3ddc5a':'#ff7b7b';S.bannerT=3;}
 if(a==='load'){if(S.player.scene!=='TOWN'){S.bannerColor='#ff7b7b';S.banner='🔒 載入僅限城鎮安全區使用';S.bannerT=3;return;}if(S.player.dead||S.player.scene==='BOSS'){S.bannerColor=null;S.banner=S.player.dead?'死亡處理中，無法載入':'Boss 房內無法載入存檔';S.bannerColor='#ff7b7b';S.bannerT=3;return;}if(!localStorage.getItem('sao_manual_save_v1')&&!localStorage.getItem(CONFIG.SAVE_KEY)){S.bannerColor=null;S.banner='尚無存檔紀錄';S.bannerColor='#ff7b7b';S.bannerT=3;return;}
  const ok=load(true);if(ok){S._staleTab=false;S.player.dead=false;S.paused=false;document.getElementById('overlay').style.display='none';const sc=S.player.scene&&S.player.scene!=='TOWN'&&S.player.scene!=='BOSS'?S.player.scene:'TOWN';const hp0=S.player.hp;enterScene(sc,S.player.floor||1);S.player.hp=clamp(hp0,1,maxHp());S.banner='[ 系統通知：存檔載入完成！ ]';S.bannerColor='#3ddc5a';S.bannerT=3;}
  else{S.bannerColor=null;S.banner='存檔損壞或不存在，載入失敗';S.bannerColor='#ff7b7b';S.bannerT=3;}}}));
document.getElementById('introWarnBtn').onclick=()=>dismissIntroWarning();
}


// 6-1：SAO 區域浮水印橫幅（Location Watermark）— 登入與場景/樓層切換時顯示，2.5 秒淡出、不阻擋點擊。
export const LOCATION_NAMES={TOWN:{1:'起始之鎮（城鎮安全區）',2:'烏爾巴斯（城鎮安全區）',3:'茲穆弗特（城鎮安全區）',4:'水都羅維亞（城鎮安全區）',5:'遺跡都市（城鎮安全區）'},FIELD:{1:'起始草原（野外練功區）',2:'西部草原（野外練功區）',3:'迷霧森林（野外練功區）',4:'貢多拉運河（野外練功區）',5:'遺跡荒原（野外練功區）'},LABYRINTH:{1:'第1層迷宮區',2:'第2層迷宮區',3:'第3層迷宮區',4:'第4層迷宮區',5:'第5層迷宮區'},BOSS:{1:'守護者房間（領主房）',2:'守護者房間（領主房）',3:'守護者房間（領主房）',4:'守護者房間（領主房）',5:'守護者房間（領主房）'}};
let _locTimer=null;
export function locationLabel(scene,floor){const f=Math.min(CONFIG.MAX_FLOOR,Math.max(1,floor||1));const name=(LOCATION_NAMES[scene]&&LOCATION_NAMES[scene][f])||(FLOOR_CONFIG[f]?FLOOR_CONFIG[f].name:scene);return 'FLOOR '+String(f).padStart(2,'0')+'｜'+name;}
export function showLocationWatermark(scene,floor){const el=document.getElementById('locWatermark');if(!el)return false;el.textContent=locationLabel(scene||S.player.scene,floor||S.player.floor);el.classList.add('show');if(_locTimer)clearTimeout(_locTimer);_locTimer=setTimeout(()=>el.classList.remove('show'),2500);return true;}
