// 10-3
// engine.js — 引擎核心：共享狀態 S、2.5D 等距投影正逆向轉換、碰撞偵測、Y-Sorting 渲染、Web Audio 合成音效、localStorage 存檔讀寫。
// 共享可變狀態：原單檔頂層 let 變數集中於此，跨模組以 S.xxx 讀寫（避免 import 綁定不可重新賦值）。
export const S={saoMenuOpen:false,onboardingActive:true,introWarnOpen:false,audioCtx:null,vfxFx:[],switchFlashT:0,groundDrops:[],partner:null,W:0,H:0,player:null,monsters:[],floaters:[],banner:'',bannerT:0,bannerColor:null,shake:0,paused:false,time:0,hitstopT:0,lastSave:0,_staleTab:false,_lastBannerLogged:'',_npcLogAt:{},map:{w:20,h:20,walls:null,pillars:[],props:[],decor:[],traps:[],chest:null,bossDoor:null,seed:0},fogSeen:new Set(),lastFogCell:'',lastLabEntrance:null,fieldGuideT:0,cam:{x:0,y:0},last:performance.now(),fps:60,sprintTrail:[],joyId:null,isChatExpanded:true,_lastMiniDraw:0,gmUnlocked:false,godMode:false,showSpriteBaseline:false,chatInputOpen:false,guideActive:false,guideStep:0,guidePhase:'opening',guideTargetKind:null,camFocus:null,sakuraRainT:0,weatherParticles:[],iceVel:{x:0,y:0}};
import { ASSET_CONFIG, CAPE_COLORS, CHARACTER_ROSTER, CHAR_STYLE, CONFIG, FLOOR_THEMES, ITEM_CONFIG, SCENE_CONFIG, TOWN_THEMES, townThemeForFloor, VFX_CONFIG, WEAPON_TYPE_OF } from './data/index.js';
import { getComputedStats, maxHp, newPlayer, partnerMaxHp, weaponGlowColor, weaponType, weaponUpgradeLv } from './gameplay_core.js';
import { drawMiniMap, rarityOf } from './ui_core.js';
export function drawSkillVfx(){ctx.save();ctx.globalCompositeOperation='lighter';
 for(const f of S.vfxFx){const s=worldToScreen(f.x,f.y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y-16,a=Math.max(0,1-f.t/f.dur),c=f.cfg,prog=f.t/f.dur;
  ctx.globalAlpha=a;ctx.shadowBlur=18;ctx.shadowColor=c.trailColor;ctx.lineCap='round';
  const arc=(col,w,r,a0,a1)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(cx,cy,r,r*0.55,0,a0,a1);ctx.stroke();};
  const beam=(col,w,ang,len)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(ang)*len,cy+Math.sin(ang)*len*0.55);ctx.stroke();};
  const fa=Math.atan2(Math.sin(f.face)*0.55,Math.cos(f.face));
  if(c.shape==='SPIN_RING_360'){arc(c.trailColor,7,34+prog*46,0,7);arc(c.coreColor,3,30+prog*46,0,7);}
  else if(c.shape==='GROUND_CRACK_WAVE'){arc(c.trailColor,8,20+prog*78,0,7);arc(c.coreColor,3,16+prog*78,0,7);for(let i=0;i<6;i++){const ang=i*Math.PI/3+0.4;beam(c.trailColor,3,ang,26+prog*70);}}
  else if(c.shape==='PIERCE_BEAM'){beam(c.trailColor,9,fa,120);beam(c.coreColor,3.5,fa,132);}
  else if(c.shape==='MULTI_STAR_THRUST'){for(let i=-2;i<=2;i++){beam(c.trailColor,5,fa+i*0.16,96);beam(c.coreColor,2,fa+i*0.16,108);}}
  else if(c.shape==='DIAMOND_4_SLASH'){for(let i=0;i<4;i++){const ang=fa+(i-1.5)*0.55;beam(c.trailColor,6,ang,84);beam(c.coreColor,2.5,ang,92);}}
  else if(c.shape==='ELEVEN_CROSS_STAR'){for(let i=0;i<6;i++){const ang=fa+i*Math.PI/3;beam(c.trailColor,6,ang,92);beam(c.coreColor,2.5,ang,104);}}
  else{arc(c.trailColor,8,52+prog*22,fa-1.15,fa+1.15);arc(c.coreColor,3.5,52+prog*22,fa-1.15,fa+1.15);if(c.secondaryTrailColor)arc(c.secondaryTrailColor,5,44+prog*22,fa-1.0,fa+1.0);}}
 if(S.switchFlashT>0){const s=worldToScreen(S.player.x,S.player.y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y,a=S.switchFlashT/VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.duration;
  ctx.globalAlpha=a;ctx.shadowBlur=22;ctx.shadowColor=VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.color;
  ctx.strokeStyle=VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.color;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(cx,cy,34+(1-a)*30,18+(1-a)*16,0,0,7);ctx.stroke();
  ctx.fillStyle=VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.color;ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText(VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.text,cx,cy-64);ctx.textAlign='left';}
 ctx.restore();}
export function isWaterCell(x,y){if(!S.player||S.player.floor!==4)return false;const gx=Math.floor(x),gy=Math.floor(y);
 if(S.player.scene==='LABYRINTH')return !!(S.map&&S.map.water&&S.map.water.has(gx+','+gy));
 if(S.player.scene==='FIELD')return sceneZoneAt(gx,gy).zone==='water';return false;}
export function walkable(x,y){if(typeof S.map==='undefined')return true;if(x<0.6||y<0.6||x>S.map.w-0.6||y>S.map.h-0.6)return false;if(isWaterCell(x,y))return false;if(S.map.walls){const gx=Math.floor(x),gy=Math.floor(y);if(gy<0||gx<0||gy>=S.map.h||gx>=S.map.w||S.map.walls[gy][gx]===1)return false;}for(const p of(S.map.pillars||[]))if(Math.hypot(x-p.x,y-p.y)<0.75)return false;for(const p of(S.map.landmarks||[]))if(Math.hypot(x-p.x,y-p.y)<(p.collisionR||0.8))return false;return true;}
// [2. ENGINE, ISO MATH & PRELOADER]
export const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
export function resize(){const w=Math.max(320,Math.round(innerWidth)),h=Math.max(320,Math.round(innerHeight));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}S.W=w;S.H=h;canvas.style.width=w+'px';canvas.style.height=h+'px';} // 8-6 bitmap 與 CSS 像素 1:1，防平板旋轉/工具列造成拉伸放大
export const AssetLoader={images:{},load(){for(const k in CONFIG.ASSETS){if(!CONFIG.ASSETS[k])continue;const i=new Image();i.src=CONFIG.ASSETS[k];this.images[k]=i;}}};
// ===== 6-5（Build 3-3）第 1~3 層貼圖非阻塞背景載入（Lazy Load）=====
// 原則：永不阻塞登入/主迴圈；每張 2.0 秒超時保護；onerror/超時自動退回幾何繪製；
// 超時後若圖片遲到載入成功仍可升級為貼圖（無縫切換）。4~10 層未註冊永遠走幾何。
export const TileAssets={images:{},status:{},started:false,
 key(floor,kind){return floor+':'+kind;},
 loadAll(){if(this.started)return false;this.started=true;
  for(const f of Object.keys(ASSET_CONFIG.floors)){this.loadOne(+f,'floor');this.loadOne(+f,'wall');}
  return true;},
 loadFloor(floor){if(!ASSET_CONFIG.floors[floor])return false;this.loadOne(floor,'floor');this.loadOne(floor,'wall');return true;},
 loadOne(floor,kind){const cfg=ASSET_CONFIG.floors[floor];if(!cfg||!cfg[kind])return false;
  const k=this.key(floor,kind);if(this.status[k]==='loading'||this.status[k]==='ready')return false;
  this.status[k]='loading';
  try{const img=new Image();let settled=false;
   const timer=setTimeout(()=>{if(!settled&&this.status[k]==='loading')this.status[k]='timeout';},ASSET_CONFIG.timeoutMs);
   img.onload=()=>{settled=true;clearTimeout(timer);this.images[k]=img;this.status[k]='ready';};
   img.onerror=()=>{settled=true;clearTimeout(timer);delete this.images[k];this.status[k]='error';};
   img.src=cfg[kind];
  }catch(e){this.status[k]='error';}
  return true;},
 get(floor,kind){const k=this.key(floor,kind);return this.status[k]==='ready'?(this.images[k]||null):null;},
 // 測試/除錯用：重置註冊表（不影響遊戲存檔）
 reset(){this.images={};this.status={};this.started=false;}};

// ===== 6-8（Build 3-7）十層地標貼圖非阻塞預載與 2.5D 貼模渲染 =====
// WebP 失敗自動試同名 PNG；雙失敗/超時退回幾何地標，永不阻塞 LINK START、絕不破圖報錯。
export const LandmarkAssets={images:{},status:{},attempts:{},started:false,
 loadAll(){if(this.started)return false;this.started=true;
  for(const f of Object.keys(ASSET_CONFIG.LANDMARKS))this.loadOne(+f);
  return true;},
 loadOne(floor,src){const primary=ASSET_CONFIG.LANDMARKS[floor];if(!primary)return false;
  if(this.status[floor]==='loading'||this.status[floor]==='ready')return false;
  const url=src||primary;this.status[floor]='loading';this.attempts[floor]=(this.attempts[floor]||0)+1;
  try{const img=new Image();let settled=false;
   const timer=setTimeout(()=>{if(!settled&&this.status[floor]==='loading')this.status[floor]='timeout';},ASSET_CONFIG.timeoutMs);
   img.onload=()=>{settled=true;clearTimeout(timer);this.images[floor]=img;this.status[floor]='ready';};
   img.onerror=()=>{settled=true;clearTimeout(timer);delete this.images[floor];
    if(/\.webp$/i.test(url)){this.status[floor]='fallback-png';this.loadOne(floor,url.replace(/\.webp$/i,'.png'));}
    else this.status[floor]='error';};
   img.src=url;
  }catch(e){this.status[floor]='error';}
  return true;},
 get(floor){return this.status[floor]==='ready'?(this.images[floor]||null):null;},
 reset(){this.images={};this.status={};this.attempts={};this.started=false;}};
// 地標顯示尺寸：width(160) x scale，落在建議 130~160px；高度依原圖比例（160x200）
export function landmarkDrawSize(p){const cfg=ASSET_CONFIG.landmarkLayout[p.assetFloor||p.floor]||{},img=LandmarkAssets.get(p.assetFloor||p.floor);
 const w=(p.width||cfg.width||160)*(p.scale==null?(cfg.scale==null?1:cfg.scale):p.scale);
 const ratio=img&&img.naturalWidth?(img.naturalHeight/img.naturalWidth):1.25;
 return{w,h:w*ratio};}
// 角色（主角/搭檔）在地標後方且與圖片框重疊時半透明，避免被建築擋住
export function landmarkBehindAlpha(p){const c=screenPos(p.x,p.y),size=landmarkDrawSize(p);
 for(const e of[S.player,S.partner]){if(!e)continue;
  if(e.x+e.y>=p.x+p.y)continue;
  const ep=screenPos(e.x,e.y);
  if(ep.x>=c.x-size.w/2&&ep.x<=c.x+size.w/2&&ep.y>=c.y-size.h&&ep.y<=c.y)return 0.35;}
 return 1;}
// 底部正中央（建築底座中心）嚴格對齊邏輯座標 (screenX,screenY)；載入失敗退回幾何地標
export function drawLandmark(p){const c=screenPos(p.x,p.y),cx=c.x,cy=c.y,img=LandmarkAssets.get(p.assetFloor||p.floor),size=landmarkDrawSize(p),alpha=landmarkBehindAlpha(p);
 if(!img){const cfg=ASSET_CONFIG.landmarkLayout[p.assetFloor||p.floor]||{},gk=p.geometryKind||cfg.geometryKind;
  if(gk==='portal')drawCentralPortal(p);
  else drawDecor({x:p.x,y:p.y,kind:gk,label:p.label||p.name});
  return{mode:'geometry',x:cx-size.w/2,y:cy-size.h,w:size.w,h:size.h,anchorX:cx,anchorY:cy,alpha};}
 ctx.save();ctx.globalAlpha=alpha;
 ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(cx,cy,size.w*0.34,Math.max(9,size.w*0.09),0,0,7);ctx.fill();
 ctx.drawImage(img,cx-size.w/2,cy-size.h,size.w,size.h);
 if(p.label||p.name)drawLabel(p.label||p.name,cx,cy-size.h-12,p.kind==='portal'?'#9fe8ff':'#fff2d8',13); // 9-1：傳送門標籤隨樓層（第N層中央傳送門），希爾薇已移至(7,5)不再重疊
 ctx.restore();ctx.textAlign='left';
 return{mode:'image',x:cx-size.w/2,y:cy-size.h,w:size.w,h:size.h,anchorX:cx,anchorY:cy,alpha};}
// 地板磚繪製參數：圖片中心對齊格子螢幕座標，寬高各 +seamPx(1.5) 消亞像素白線接縫
export const TILE_DRAW={floorW:CONFIG.TILE_W+ASSET_CONFIG.seamPx,floorH:CONFIG.TILE_H+ASSET_CONFIG.seamPx,wallW:128,wallH:160,seamPx:ASSET_CONFIG.seamPx};
export function drawFloorTile(x,y,color){const s=worldToScreen(x,y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y;
 const img=(S.player&&S.player.floor)?TileAssets.get(S.player.floor,'floor'):null;
 if(img){ctx.drawImage(img,cx-TILE_DRAW.floorW/2,cy-TILE_DRAW.floorH/2,TILE_DRAW.floorW,TILE_DRAW.floorH);return 'image';}
 drawTile(x,y,color);return 'geometry';}
// 立體牆柱：圖片底部正中央（底座中心）對齊邏輯座標；角色在後方時 globalAlpha=0.35 半透明透視
export function drawPillar(p){const s=worldToScreen(p.x,p.y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y;
 const behind=S.player.x+S.player.y<p.x+p.y&&Math.abs(S.player.x-p.x)<1.2&&Math.abs(S.player.y-p.y)<1.2;
 const img=(S.player&&S.player.floor)?TileAssets.get(S.player.floor,'wall'):null;
 ctx.globalAlpha=behind?0.35:1;
 if(img){ctx.drawImage(img,cx-TILE_DRAW.wallW/2,cy-TILE_DRAW.wallH,TILE_DRAW.wallW,TILE_DRAW.wallH);}
 else{ctx.fillStyle='#5a6a8a';ctx.fillRect(cx-16,cy-90,32,90);}
 ctx.globalAlpha=1;return img?'image':'geometry';}
export function worldToScreen(x,y){return{x:(x-y)*CONFIG.TILE_W/2,y:(x+y)*CONFIG.TILE_H/2};}
export function screenToWorld(sx,sy){const a=sx/(CONFIG.TILE_W/2),b=sy/(CONFIG.TILE_H/2);return{x:(a+b)/2,y:(b-a)/2};}
export function mulberry(seed){let t=seed>>>0;return()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296;};}
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return Math.abs(d);};
export const keys={},mouse={x:0,y:0};
export function checksum(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
export function save(force,manual){if(typeof S.onboardingActive!=='undefined'&&S.onboardingActive)return false;if(S._staleTab&&!window._allowStale)return false;const now=Date.now();if(!force&&now-S.lastSave<1000)return false;S.lastSave=now;try{const data={level:S.player.level,exp:S.player.exp,col:S.player.col,kills:S.player.kills,floor:S.player.floor,unlocked:S.player.unlocked,equip:S.player.equip,bag:S.player.bag,lost:S.player.lost,cleared:S.player.cleared,hp:Math.ceil(S.player.hp),scene:S.player.scene,poison:S.player.poison||0,hot:S.player.hot||0,chestOpened:S.player.chestOpened||{},bossCleared:S.player.bossCleared||{},mazeSeeds:S.player.mazeSeeds||{},stats:S.player.stats,freePoints:S.player.freePoints||0,upgrades:S.player.upgrades||{},permHp:S.player.permHp||0,unlockedChars:S.player.unlockedChars||['NOVICE'],deadChars:S.player.deadChars||[],leaderId:S.player.leaderId||'NOVICE',partnerId:S.player.partnerId||null,partnerHp:S.partner?Math.ceil(S.partner.hp):(S.player._partnerHp!=null?S.player._partnerHp:null),partnerDown:S.partner?!!S.partner.down:!!S.player._partnerDown,switchCd:S.player.switchCd||0,ultCd:S.player.ultCd||0,playerName:S.player.playerName||'無名攻略者',capeColor:S.player.capeColor||'deepBlue',hasSeenIntro:!!S.player.hasSeenIntro,hasSeenFieldGuide:!!S.player.hasSeenFieldGuide,dualBlades:!!S.player.dualBlades,argoIntel:S.player.argoIntel||{},argoQuests:S.player.argoQuests||{},argoUnlockedFloors:S.player.argoUnlockedFloors||[],argoUnlocked:!!S.player.argoUnlocked,charStates:S.player.charStates||{},title:S.player.title||null,hasSeenGuide:!!S.player.hasSeenGuide,tutorialQ0:S.player.tutorialQ0||null,rapierMet:!!S.player.rapierMet,mainQuests:S.player.mainQuests||{},bondStories:S.player.bondStories||{},sideQuests:S.player.sideQuests||{},storyReadFlags:S.player.storyReadFlags||{},storyFlags:S.player.storyFlags||{},endingSeen:!!S.player.endingSeen,starburst16:!!S.player.starburst16,elucidatorPlus20:!!S.player.elucidatorPlus20,teamUnlocked:!!S.player.teamUnlocked,medalPity:S.player.medalPity||{},storyLines:S.player.storyLines||{},achievements:S.player.achievements||{},titles:S.player.titles||[],achStats:S.player.achStats||{},groundDrops:S.groundDrops.filter(d=>rarityOf(d.itemId)==='gold')};
 const body=JSON.stringify(data);localStorage.setItem(manual?'sao_manual_save_v1':CONFIG.SAVE_KEY,JSON.stringify({v:2,player:data,ck:checksum(body)}));return true;}catch(e){return false;}}
export function load(manual){try{if(localStorage.getItem(CONFIG.DEATH_KEY))return false;const raw=localStorage.getItem(manual?'sao_manual_save_v1':CONFIG.SAVE_KEY)||(manual?localStorage.getItem(CONFIG.SAVE_KEY):null);const s=JSON.parse(raw||'null');if(!s||typeof s!=='object'||!s.player||typeof s.player!=='object'||Array.isArray(s.player)||!Object.keys(s.player).length)return false;
 if(!s||s.v!==2||checksum(JSON.stringify(s.player))!==s.ck)return false;const _snap=JSON.stringify(S.player);try{const _known=new Set(Object.keys(newPlayer()));Object.assign(S.player,s.player);for(const k in S.player)if(!_known.has(k)&&!['groundDrops','chestOpened','bossCleared','mazeSeeds','partnerHp','partnerDown','_partnerHp','_partnerDown','_lastBossHit','bondStories','sideQuests','endingSeen','starburst16','elucidatorPlus20'].includes(k))delete S.player[k];S.player.state='idle';S.player.stun=0;S.player.iframes=0;S.player.dead=false;S.player.atkCd=0;S.player.dodgeCd=0;S.player.potionCd=0;S.player.skill1Cd=0;S.player.skill2Cd=0;S.player.buffAtkT=0;S.player.buffCritT=0;S.player.buffShieldT=0;S.player.tauntT=0;S.player.sprintT=0;S.player.sprintCd=0;S.player.powerT=0;S.player.sonicHits=null;S.player.swing=0;S.player.poison=clamp(+S.player.poison||0,0,30);S.player.hot=clamp(+S.player.hot||0,0,30);
 S.player.stats=Object.assign({str:0,agi:0,vit:0,dex:0},S.player.stats||{});
 for(const k of['str','agi','vit','dex'])S.player.stats[k]=clamp(Math.floor(+S.player.stats[k])||0,0,999);
 S.player.freePoints=clamp(Math.floor(+S.player.freePoints)||0,0,9999);
 S.player.upgrades=(S.player.upgrades&&typeof S.player.upgrades==='object'&&!Array.isArray(S.player.upgrades))?S.player.upgrades:{};for(const k in S.player.upgrades){if(!Object.prototype.hasOwnProperty.call(ITEM_CONFIG,k))delete S.player.upgrades[k];else S.player.upgrades[k]=clamp(Math.floor(+S.player.upgrades[k])||0,0,k==='WPN_ELUCIDATOR'?20:k==='WPN_HOLY_RAPIER'?15:10);}S.player.exp=clamp(Math.floor(+S.player.exp)||0,0,1e7);S.player.kills=clamp(Math.floor(+S.player.kills)||0,0,1e9);for(const f of['mazeSeeds','chestOpened','bossCleared']){S.player[f]=(S.player[f]&&typeof S.player[f]==='object'&&!Array.isArray(S.player[f]))?S.player[f]:{};for(const k in S.player[f])if(!['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20'].includes(k))delete S.player[f][k];}for(const k in S.player.mazeSeeds)S.player.mazeSeeds[k]=clamp(Math.floor(+S.player.mazeSeeds[k])||0,0,1e9);
 S.player.col=clamp(Math.floor(+S.player.col)||0,0,1e9);
 S.player.permHp=clamp(Math.floor(+S.player.permHp)||0,0,5000);S.groundDrops=(Array.isArray(S.player.groundDrops)?S.player.groundDrops.slice(0,60):[]).filter(d=>d&&Object.prototype.hasOwnProperty.call(ITEM_CONFIG,d.itemId)&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&['FIELD','LABYRINTH','BOSS','TOWN'].includes(d.scene)).map(d=>({itemId:d.itemId,n:clamp(Math.floor(d.n)||1,1,99),x:clamp(d.x,0.6,(d.scene==='TOWN'?28:d.scene==='FIELD'?42:d.scene==='LABYRINTH'?64:18)-0.6),y:clamp(d.y,0.6,(d.scene==='TOWN'?28:d.scene==='FIELD'?42:d.scene==='LABYRINTH'?64:18)-0.6),scene:d.scene,floor:clamp(d.floor||1,1,20)}));const hasR=id=>Object.prototype.hasOwnProperty.call(CHARACTER_ROSTER,id);S.player.unlockedChars=[...new Set((Array.isArray(S.player.unlockedChars)?S.player.unlockedChars:['NOVICE']).filter(hasR))];if(!S.player.unlockedChars.includes('NOVICE'))S.player.unlockedChars.unshift('NOVICE');if(S.player.bossCleared&&S.player.bossCleared[1]&&!S.player.unlockedChars.includes('BLACK_SWORDSMAN'))S.player.unlockedChars.push('BLACK_SWORDSMAN');S.player.deadChars=[...new Set((Array.isArray(S.player.deadChars)?S.player.deadChars:[]).filter(id=>hasR(id)&&id!=='NOVICE'))];S.player.leaderId=hasR(S.player.leaderId)&&S.player.unlockedChars.includes(S.player.leaderId)&&!S.player.deadChars.includes(S.player.leaderId)?S.player.leaderId:'NOVICE';S.player.partnerId=hasR(S.player.partnerId)&&S.player.unlockedChars.includes(S.player.partnerId)&&S.player.partnerId!==S.player.leaderId&&!S.player.deadChars.includes(S.player.partnerId)?S.player.partnerId:null;S.player._partnerHp=(S.player.partnerHp==null?null:clamp(+S.player.partnerHp||0,0,9999));S.player._partnerDown=!!S.player.partnerDown;S.player.switchCd=clamp(+S.player.switchCd||0,0,12);S.player.ultCd=clamp(+S.player.ultCd||0,0,16);S.partner=null;S.player.equip=(S.player.equip&&typeof S.player.equip==='object')?S.player.equip:{};S.player.bag=(S.player.bag&&typeof S.player.bag==='object')?S.player.bag:{};for(const id in S.player.bag){if(!Object.prototype.hasOwnProperty.call(ITEM_CONFIG,id)||!Number.isFinite(+S.player.bag[id])||+S.player.bag[id]<=0)delete S.player.bag[id];else S.player.bag[id]=clamp(Math.floor(+S.player.bag[id]),0,9999);}for(const s of['WEAPON','ARMOR','ACCESSORY']){const eid=S.player.equip[s];if(eid&&(!Object.prototype.hasOwnProperty.call(ITEM_CONFIG,eid)||ITEM_CONFIG[eid].slot!==s))S.player.equip[s]=s==='WEAPON'?'WPN_TRAINING_SWORD':null;}if(!S.player.equip.WEAPON)S.player.equip.WEAPON='WPN_TRAINING_SWORD';S.player.floor=clamp(Math.floor(+S.player.floor)||1,1,20);S.player.unlocked=clamp(Math.floor(+S.player.unlocked)||1,1,20);S.player.dualBlades=!!S.player.dualBlades||!!(S.player.bossCleared&&S.player.bossCleared[5]);S.player.argoIntel=(S.player.argoIntel&&typeof S.player.argoIntel==='object'&&!Array.isArray(S.player.argoIntel))?S.player.argoIntel:{};S.player.argoQuests=(S.player.argoQuests&&typeof S.player.argoQuests==='object'&&!Array.isArray(S.player.argoQuests))?S.player.argoQuests:{};S.player.argoUnlockedFloors=Array.isArray(S.player.argoUnlockedFloors)?[...new Set(S.player.argoUnlockedFloors.map(f=>+f).filter(f=>f>=1&&f<=20))]:[];for(let f=1;f<=20;f++)if(S.player.argoIntel[f]&&!S.player.argoUnlockedFloors.includes(f))S.player.argoUnlockedFloors.push(f);S.player.argoUnlocked=!!S.player.argoUnlocked;S.player.buffAllT=0;S.player.level=clamp(Math.floor(+S.player.level)||1,1,99);if(!['TOWN','FIELD','LABYRINTH','BOSS'].includes(S.player.scene))S.player.scene='TOWN';{const _mw=S.player.scene==='TOWN'?28:S.player.scene==='FIELD'?42:S.player.scene==='LABYRINTH'?64:18;S.player.x=clamp(+S.player.x||_mw/2,0.6,_mw-0.6);S.player.y=clamp(+S.player.y||_mw/2,0.6,_mw-0.6);if(S.player.lost&&Number.isFinite(+S.player.lost.x)){const _lw=S.player.lost.scene==='TOWN'?28:S.player.lost.scene==='LABYRINTH'?64:42;S.player.lost.x=clamp(+S.player.lost.x,0.6,_lw-0.6);S.player.lost.y=clamp(+S.player.lost.y,0.6,_lw-0.6);}}if(S.player.lost&&!Object.prototype.hasOwnProperty.call(ITEM_CONFIG,S.player.lost.itemId))S.player.lost=null;if(!Number.isFinite(+S.player.hp)||+S.player.hp<=0){S.player.hp=maxHp();S.player.scene='TOWN';S.player.poison=0;}else S.player.hp=clamp(+S.player.hp,1,maxHp());S.player.playerName=(typeof S.player.playerName==='string'&&S.player.playerName.trim())?S.player.playerName.trim().slice(0,12):'無名攻略者';if(!CAPE_COLORS[S.player.capeColor])S.player.capeColor='deepBlue';S.player.hasSeenIntro=!!S.player.hasSeenIntro;S.player.hasSeenFieldGuide=!!S.player.hasSeenFieldGuide;S.player.hasSeenGuide=!!S.player.hasSeenGuide||S.player.hasSeenIntro;S.player.title=(typeof S.player.title==='string'&&S.player.title.trim())?S.player.title.trim().slice(0,20):(S.player.bossCleared&&S.player.bossCleared[10]?'前線攻略組英雄':null);S.player.cleared=!!S.player.cleared||!!(S.player.bossCleared&&(S.player.bossCleared[20]||S.player.bossCleared[10]));S.player.bondStories=(S.player.bondStories&&typeof S.player.bondStories==='object'&&!Array.isArray(S.player.bondStories))?S.player.bondStories:{};S.player.sideQuests=(S.player.sideQuests&&typeof S.player.sideQuests==='object'&&!Array.isArray(S.player.sideQuests))?S.player.sideQuests:{};S.player.endingSeen=!!S.player.endingSeen;S.player.starburst16=!!S.player.starburst16;S.player.elucidatorPlus20=!!S.player.elucidatorPlus20;S.player.slowT=0;S.player.mainQuests=(S.player.mainQuests&&typeof S.player.mainQuests==='object'&&!Array.isArray(S.player.mainQuests))?S.player.mainQuests:{};
 /* 10-3 成就存檔遷移：舊存檔無 achievements/titles/achStats 時補預設並標記 #087 存檔無憂 */
 {const _hadAch=!!(s.player.achievements&&typeof s.player.achievements==='object');
  S.player.achievements=_hadAch?s.player.achievements:{};
  for(const k in S.player.achievements){const id=+k;if(!(id>=1&&id<=100))delete S.player.achievements[k];}
  S.player.titles=Array.isArray(s.player.titles)?s.player.titles.filter(t=>typeof t==='string').slice(0,120):[];
  S.player.achStats=(s.player.achStats&&typeof s.player.achStats==='object'&&!Array.isArray(s.player.achStats))?s.player.achStats:{};
  if(!_hadAch){S.player.achStats.flags=S.player.achStats.flags||{};S.player.achStats.flags.saveMigrated=true;}}for(let f=1;f<=20;f++){const q=S.player.mainQuests[f];if(q&&!['available','active','ready','done'].includes(q.state))delete S.player.mainQuests[f];else if(q){q.counts=(q.counts&&typeof q.counts==='object')?q.counts:{};for(const k in q.counts)q.counts[k]=clamp(Math.floor(+q.counts[k])||0,0,999);}}return true;}catch(e){try{Object.assign(S.player,JSON.parse(_snap));}catch(_){}return false;}}catch(e){return false;}}
export function isWall(x,y){if(isWaterCell(x,y))return true;if(x<0.6||y<0.6||x>S.map.w-0.6||y>S.map.h-0.6)return true;
 if(S.map.walls){const gx=Math.floor(x),gy=Math.floor(y);if(gy<0||gx<0||gy>=S.map.h||gx>=S.map.w||S.map.walls[gy][gx]===1)return true;}return false;}
export function moveEntity(e,dx,dy){const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/0.08));const sx=dx/steps,sy=dy/steps;
 for(let i=0;i<steps;i++){if(!isWall(e.x+sx,e.y))e.x+=sx;if(!isWall(e.x,e.y+sy))e.y+=sy;
  e.x=clamp(e.x,0.6,S.map.w-0.6);e.y=clamp(e.y,0.6,S.map.h-0.6);
  for(const p of S.map.pillars){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<0.75){if(d<0.001){e.x=p.x+0.75;}else{e.x=p.x+(e.x-p.x)/d*0.75;e.y=p.y+(e.y-p.y)/d*0.75;}}}
  e.x=clamp(e.x,0.6,S.map.w-0.6);e.y=clamp(e.y,0.6,S.map.h-0.6);}}
export function mouseWorld(){return screenToWorld(mouse.x-S.W/2-S.cam.x,mouse.y-S.H/2-S.cam.y);}
export function hasLOS(a,b){const steps=8;for(let i=1;i<steps;i++){const x=a.x+(b.x-a.x)*i/steps,y=a.y+(b.y-a.y)*i/steps;if(S.map.walls&&S.map.walls[Math.floor(y)]&&S.map.walls[Math.floor(y)][Math.floor(x)]===1)return false;}return true;}
export const joyVec={x:0,y:0};
export function drawTile(x,y,color){const s=worldToScreen(x,y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y;
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(cx,cy-CONFIG.TILE_H/2);ctx.lineTo(cx+CONFIG.TILE_W/2,cy);
 ctx.lineTo(cx,cy+CONFIG.TILE_H/2);ctx.lineTo(cx-CONFIG.TILE_W/2,cy);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,.18)';ctx.stroke();}
export function poly(pts,fill){ctx.fillStyle=fill;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();}
export function circ(x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
export function ell(x,y,rx,ry,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill();}
export function line(x1,y1,x2,y2,color,w){ctx.strokeStyle=color;ctx.lineWidth=w||3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.lineCap='butt';}
export function drawWeaponShape(x,y,ang,kind,color,scale,glow){ctx.save();if(glow){ctx.shadowBlur=18;ctx.shadowColor=glow;}
 const dx=Math.cos(ang),dy=Math.sin(ang)*0.55,L=(kind==='RAPIER'?30:kind==='AXE'?24:27)*scale;
 line(x-dx*7*scale,y-dy*7*scale+2*scale,x,y,color==='#fff'?'#fff':'#5a3a22',3.5);circ(x-dx*8*scale,y-dy*8*scale+2*scale,2.5*scale,color);line(x,y,x+dx*L,y+dy*L-(kind==='AXE'?4:8)*scale,color,kind==='RAPIER'?2.5:4);if(kind==='SWORD')line(x,y-1.5*scale,x+dx*L,y+dy*L-9.5*scale,'rgba(255,255,255,.85)',1.2);
 if(kind==='AXE'){const hx=x+dx*L,hy=y+dy*L-4*scale,bw2=Math.max(6*scale,Math.abs(dx)*10*scale);poly([[hx,hy-11*scale],[hx+bw2,hy],[hx,hy+11*scale],[hx-bw2*0.45,hy]],color);}
 if(kind==='SWORD'||kind==='KATANA')poly([[x+dx*L,y+dy*L-8*scale],[x+dx*(L+7*scale),y+dy*(L+7*scale)-10*scale],[x+dx*L,y+dy*L-3*scale]],color);
 if(kind==='SWORD')line(x-dy*7*scale,y+dx*4*scale,x+dy*7*scale,y-dx*4*scale,color,3);
 if(kind==='RAPIER'){ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,5*scale,0,7);ctx.stroke();}
 ctx.restore();}

// ===== 6-9（Build 3-8）角色/領主精靈貼圖非阻塞預載、錨點校正與容錯 =====
// 8-3：CHARACTER_ROSTER 9 位與 ASSET_CONFIG.CHARS 逐一對應；AGIL_AXE 共用 char_axe（HEAVY_AXE 圖）、KLEIN_KATANA/SILICA_TAMER 直達 char_samurai/char_tamer（RED_SAMURAI/BEAST_TAMER 別名保留供對話立繪）。
export const CHAR_SPRITE_ALIAS={KLEIN_KATANA:'RED_SAMURAI',SILICA_TAMER:'BEAST_TAMER'};
export function charSpriteKey(id){return CHAR_SPRITE_ALIAS[id]||id;}
export function charSpriteConfig(id){return ASSET_CONFIG.CHARS[charSpriteKey(id)]||null;}
export function bossSpriteFloor(e){const m=e&&e.cfg&&String(e.cfg.id||'').match(/^BOSS_F(\d+)_/);return m?+m[1]:((S.player&&S.player.floor)||1);}
export function bossSpriteConfig(e){return ASSET_CONFIG.BOSSES[bossSpriteFloor(e)]||null;}
export const SpriteAssets={images:{},status:{},started:false,
 entries(){const out=[];for(const k of Object.keys(ASSET_CONFIG.CHARS))out.push(['char:'+k,ASSET_CONFIG.CHARS[k]]);for(const k of Object.keys(ASSET_CONFIG.BOSSES))out.push(['boss:'+k,ASSET_CONFIG.BOSSES[k]]);for(const k of Object.keys(ASSET_CONFIG.NPCS||{}))out.push(['npc:'+k,ASSET_CONFIG.NPCS[k]]);for(const k of Object.keys(ASSET_CONFIG.MOBS||{}))out.push(['mob:'+k,{src:'./assets/mobs/'+ASSET_CONFIG.MOBS[k]+'.webp',scale:1,offsetY:0,flipDefault:false}]);for(const k of Object.keys(ASSET_CONFIG.PROPS||{}))out.push(['prop:'+k,{src:ASSET_CONFIG.PROPS[k],scale:1,offsetY:0,flipDefault:false}]);return out;},
 loadAll(){if(this.started)return false;this.started=true;for(const [k,cfg] of this.entries())this.loadOne(k,cfg);return true;},
 loadOne(key,cfg){if(!cfg||!cfg.src||this.status[key]==='loading'||this.status[key]==='ready')return false;this.status[key]='loading';
  try{const img=new Image();let settled=false;const timer=setTimeout(()=>{if(!settled&&this.status[key]==='loading')this.status[key]='timeout';},ASSET_CONFIG.timeoutMs);
   img.onload=()=>{settled=true;clearTimeout(timer);this.images[key]=img;this.status[key]='ready';};
   img.onerror=()=>{settled=true;clearTimeout(timer);delete this.images[key];this.status[key]='error';};img.src=cfg.src;
  }catch(e){this.status[key]='error';}return true;},
 getChar(id){const k='char:'+charSpriteKey(id);return this.status[k]==='ready'?(this.images[k]||null):null;},
 getBoss(e){const k='boss:'+bossSpriteFloor(e);return this.status[k]==='ready'?(this.images[k]||null):null;},
 getNpc(kind){const k='npc:'+kind;return this.status[k]==='ready'?(this.images[k]||null):null;},
 getMob(id){const k='mob:'+id;return this.status[k]==='ready'?(this.images[k]||null):null;},
 getProp(kind){const k='prop:'+kind;return this.status[k]==='ready'?(this.images[k]||null):null;},
 reset(){this.images={};this.status={};this.started=false;}};
export function spriteFlip(e,cfg){const left=Math.cos(e&&e.face||0)<0;return left!==!!(cfg&&cfg.flipDefault);}
export function spriteDrawRect(e,cfg,r,cx,cy,kind){const base=kind==='boss'?r*4:kind==='mob'?r*4.2:r*4.5,w=base*((cfg&&cfg.scale)||1),h=w,anchorY=cy+((cfg&&cfg.offsetY)||0);return{x:cx-w/2,y:anchorY-h,w,h,anchorX:cx,anchorY,flip:spriteFlip(e,cfg)};}
export function drawSpriteImage(img,rect,flash,tint){ctx.save();if(rect.flip){ctx.translate(rect.anchorX*2,0);ctx.scale(-1,1);}if(tint){try{ctx.filter=tint;}catch(e){}}ctx.drawImage(img,rect.x,rect.y,rect.w,rect.h); // 8-5 共用圖色調（艾基爾暖銅深色，ctx.filter 不支援時退回原色＋標籤區分）
 if(flash){try{ctx.filter='brightness(0) invert(1)';}catch(e){}ctx.globalAlpha=0.85;ctx.drawImage(img,rect.x,rect.y,rect.w,rect.h);}ctx.restore();return rect;}
export function drawSpriteBaseline(rect){if(!S.showSpriteBaseline)return false;ctx.save();ctx.strokeStyle='#ff2e2e';ctx.fillStyle='#ff2e2e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(rect.x,rect.anchorY);ctx.lineTo(rect.x+rect.w,rect.anchorY);ctx.stroke();ctx.beginPath();ctx.arc(rect.anchorX,rect.anchorY,4,0,7);ctx.fill();ctx.restore();return true;}
export function drawHero(e,id,r,isPlayer,cx,cy){const down=e.down||(isPlayer&&S.player.dead);const st0=CHAR_STYLE[id]||CHAR_STYLE.NOVICE;const st=down?{cape:'#4a4a52',body:'#6a6a72',trim:'#9a9aa2',weapon:'#8a8a92',kind:st0.kind}:(isPlayer&&CAPE_COLORS[S.player.capeColor]?Object.assign({},st0,{cape:CAPE_COLORS[S.player.capeColor].hex}):st0),flash=e.flash>0;
 const _scfg=charSpriteConfig(id),_simg=SpriteAssets.getChar(id);
 if(_simg&&_scfg){const _down=e.down||(isPlayer&&S.player.dead),_bob=_down?0:Math.sin(S.time*9+(e.x+e.y)*2)*1.6,_rect=spriteDrawRect(e,_scfg,r,cx,cy-(e.z||0)*40+_bob,'char');
  ctx.save();if(_down)ctx.globalAlpha=0.65;drawSpriteImage(_simg,_rect,e.flash>0,_scfg.tint||null);ctx.restore();drawSpriteBaseline(_rect);
  // 6-12-1（Build 4-1）貼圖本身已繪有武器：靜止/移動隱藏幾何武器（消除白色矩形塊），僅攻擊瞬間保留發光劍氣光弧與強化光暈（+4 藍/+7 金/+10 紅蓮）。
  const _atk=!_down&&(isPlayer?(S.player.swing>0||S.player.state==='sonicDash'||S.player.state==='sonicWindup'||S.player.state==='sonicStun'):(e.swing>0));
  if(_atk){const _glow=isPlayer?weaponGlowColor():null,_arc=_glow||'#dfe8ff';
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.strokeStyle=_arc;ctx.shadowBlur=16;ctx.shadowColor=_arc;
   ctx.globalAlpha=0.85;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(cx,cy-r*1.1+_bob,r*1.9,r*1.05,0,e.face-0.9,e.face+0.9);ctx.stroke();
   if(_glow){ctx.globalAlpha=0.45;ctx.lineWidth=9;ctx.beginPath();ctx.ellipse(cx,cy-r*1.1+_bob,r*1.9,r*1.05,0,e.face-0.9,e.face+0.9);ctx.stroke();}
   ctx.restore();}
  return _rect;}
 const wide=(id==='HEAVY_AXE'||id==='AGIL_AXE')?1.25:1,bob=down?0:Math.sin(S.time*9+(e.x+e.y)*2)*1.6,by=cy-r*1.35-(e.z||0)*40+bob;
 const fx=Math.cos(e.face),fy=Math.sin(e.face);
 if(id==='FLASH_RAPIER'&&!flash&&!down)for(let i=1;i<=3;i++)ell(cx-fx*i*9,by+fy*i*4,r*0.8*wide,r*0.95,'rgba(255,140,190,'+(0.28-i*0.07)+')');
 const sway=Math.sin(S.time*7+(e.x-e.y)*3)*5-(e.vx||0)*2;
 ctx.strokeStyle=flash?'#fff':down?'rgba(140,140,150,.5)':'rgba(0,229,255,.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy+2,r*1.05*wide,r*0.42,0,0,7);ctx.stroke();
 const cg=ctx.createLinearGradient(cx,by-r,cx,cy+4);cg.addColorStop(0,flash?'#fff':st.cape);cg.addColorStop(1,flash?'#fff':'#0a0f1e');poly([[cx-r*wide,by-r*0.4],[cx+r*wide,by-r*0.4],[cx+sway-fx*6,cy+2]],cg);line(cx-r*wide,by-r*0.4,cx+sway-fx*6,cy+2,flash?'#fff':st.trim,1.5);line(cx+r*wide,by-r*0.4,cx+sway-fx*6,cy+2,flash?'#fff':st.trim,1.5);
 const bg2=ctx.createLinearGradient(cx-r*wide,by,cx+r*wide,by);bg2.addColorStop(0,flash?'#fff':'#101623');bg2.addColorStop(.5,flash?'#fff':st.body);bg2.addColorStop(1,flash?'#fff':'#05070d');ell(cx,by,r*wide,r*1.05,bg2);circ(cx-r*wide*0.82,by-r*0.55,r*0.34,flash?'#fff':st.trim);circ(cx+r*wide*0.82,by-r*0.55,r*0.34,flash?'#fff':st.trim);line(cx-r*0.6*wide,by+r*0.42,cx+r*0.6*wide,by+r*0.42,flash?'#fff':'#3a2a18',3);circ(cx,by+r*0.42,2.5,flash?'#fff':down?'#8a8a92':'#ffd76a');line(cx,by-r*0.7,cx,by+r*0.4,flash?'#fff':'rgba(255,255,255,.35)',1.2);ctx.strokeStyle=flash?'#fff':down?'rgba(140,140,150,.45)':'rgba(0,229,255,.45)';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(cx,by,r*wide,r*1.05,0,0,7);ctx.stroke();
 ell(cx,by-r*0.18,r*0.72*wide,r*0.78,flash?'#fff':st.trim);
 circ(cx,by-r*1.05,r*0.52,flash?'#fff':down?'#9a9aa2':id==='AGIL_AXE'?'#8a5a34':'#f2c9a0');const hair=down?'#55555e':id==='FLASH_RAPIER'?'#7a4a26':id==='HEAVY_AXE'?'#4a3520':'#16181f';if(id!=='AGIL_AXE'){for(let hi2=-2;hi2<=2;hi2++)poly([[cx+hi2*r*0.22-r*0.13,by-r*1.32],[cx+hi2*r*0.22+r*0.13,by-r*1.32],[cx+hi2*r*0.3,by-r*(1.72-Math.abs(hi2)*0.13)]],flash?'#fff':hair);ell(cx,by-r*1.3,r*0.52,r*0.3,flash?'#fff':hair);} // 8-5 艾基爾幾何 fallback 深膚光頭，HEAVY_AXE 保留頭髮
 const gx=cx+fx*r*0.34,gy=by-r*1.08+fy*r*0.18;
 ell(gx,gy,r*0.42,r*0.2,flash?'#fff':down?'#7a7a82':'#00E5FF');line(gx-r*0.42,gy,gx+r*0.42,gy,flash?'#fff':'#0a2a3a',2);
 const lv=isPlayer&&!down?weaponUpgradeLv():0,glow=isPlayer&&!down?weaponGlowColor():null;
 const kind=isPlayer?(WEAPON_TYPE_OF[S.player.equip.WEAPON]||st.kind):st.kind;
 const swingA=e.face+(isPlayer&&S.player.swing>0?Math.sin((0.18-S.player.swing)/0.18*Math.PI)*0.9-0.45:0.5);
 drawWeaponShape(cx+fx*r*0.7,by+2,swingA,kind,flash?'#fff':(glow||st.weapon),r/15,glow);
 if(id==='BLACK_SWORDSMAN'&&isPlayer&&S.player.ultCd>15&&S.player.state==='sonicStun')drawWeaponShape(cx-fx*r*0.7,by+2,swingA+2.6,'SWORD',flash?'#fff':'#7bc4ff',r/15,'#3d7bd6');
 if(id==='HEAVY_AXE'&&!flash){line(cx-r*wide,by-r*0.5,cx+r*wide,by-r*0.5,st.trim,3);circ(cx,by-r*0.1,4,st.trim);}}
export function drawMonsterArt(e,r,cx,cy){const id=e.cfg.id,flash=e.flash>0,F=c=>flash?'#fff':c,bob=Math.sin(S.time*8+e.x*3+e.y)*2;
 if(!e.isBoss&&(ASSET_CONFIG.MOBS||{})[id]){const _mi=SpriteAssets.getMob(id);
  if(_mi){const _cfg={scale:1,offsetY:0,flipDefault:false},_rect=spriteDrawRect(e,_cfg,r,cx,cy-(e.z||0)*40+bob*0.5,'mob');
   drawSpriteImage(_mi,_rect,flash);drawSpriteBaseline(_rect);return _rect;}}
 if(e.isBoss){const _bcfg=bossSpriteConfig(e),_bimg=SpriteAssets.getBoss(e);
  if(_bimg&&_bcfg){const _rect=spriteDrawRect(e,_bcfg,r,cx,cy-(e.z||0)*40,'boss');
   if(e.enraged){ctx.save();ctx.shadowBlur=28;ctx.shadowColor='#ff2e2e';ctx.strokeStyle='rgba(255,46,46,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(cx,cy,r*1.65,r*0.82,0,0,7);ctx.stroke();ctx.fillStyle='rgba(255,46,46,'+(0.16+0.08*Math.sin(S.time*8))+')';ctx.beginPath();ctx.ellipse(cx,_rect.y+_rect.h/2,_rect.w*0.58,_rect.h*0.52,0,0,7);ctx.fill();ctx.restore();}
   drawSpriteImage(_bimg,_rect,flash);drawSpriteBaseline(_rect);return _rect;}}
 const fx=Math.cos(e.face),fy=Math.sin(e.face),by=cy-r*1.2-(e.z||0)*40;
 if(e.isBoss){ell(cx,cy,r*1.5,r*0.75,'rgba(255,190,60,'+(0.13+0.06*Math.sin(S.time*5))+')');ctx.strokeStyle='rgba(255,200,80,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy,r*1.5,r*0.75,0,0,7);ctx.stroke();}
 if(id==='SLIME'){ell(cx,cy-6+bob*0.4,r*1.05,r*0.9,F('rgba(95,211,95,.75)'));circ(cx,cy-10+bob*0.4,r*0.38,F('#d8ffd8'));circ(cx-5,cy-16+bob*0.4,3,F('#123'));circ(cx+5,cy-16+bob*0.4,3,F('#123'));}
 else if(id==='BOAR'){const charging=e.windup&&e.windup.sk&&e.windup.sk.effect==='CHARGE';const pg=ctx.createLinearGradient(cx,by-r,cx,by+r);pg.addColorStop(0,F('#8a5f3a'));pg.addColorStop(1,F('#3d2817'));if(charging&&!flash){ctx.save();ctx.shadowBlur=16;ctx.shadowColor='rgba(255,40,40,'+(0.6+0.4*Math.sin(S.time*22))+')';}ell(cx,by+8,r*1.3,r*0.88,pg);if(charging&&!flash)ctx.restore();for(let mi=0;mi<6;mi++){const mx=cx-r*1.05+mi*r*0.42;poly([[mx,by-r*0.52],[mx+r*0.2,by-r*1.02],[mx+r*0.4,by-r*0.52]],F('#2e1f12'));}circ(cx+fx*r*1.05,by+4,r*0.58,F('#7a5230'));ell(cx+fx*r*1.45,by+8,r*0.3,r*0.24,F('#a87a52'));circ(cx+fx*r*1.42,by+7,2,F('#2e1f12'));circ(cx+fx*r*1.52,by+9,2,F('#2e1f12'));ctx.strokeStyle=F('#ffffff');ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(cx+fx*r*1.18-7,by+12,8,3.4,5.9);ctx.stroke();ctx.beginPath();ctx.arc(cx+fx*r*1.18+7,by+12,8,3.4,5.9);ctx.stroke();ctx.save();if(!flash){ctx.shadowBlur=9;ctx.shadowColor='#ff2e2e';}circ(cx+fx*r*0.95-5,by-2,3,F('#ff2e2e'));circ(cx+fx*r*0.95+5,by-2,3,F('#ff2e2e'));ctx.restore();if(charging&&!flash)ell(cx,by+8,r*1.34,r*0.92,'rgba(255,40,40,'+(0.14+0.12*Math.sin(S.time*22))+')');}
 else if(id==='SENTINEL'){ctx.fillStyle=F('#8a97ad');ctx.fillRect(cx-r,by-r,r*2,r*2.1);ctx.fillStyle=F('#5a6a82');ctx.fillRect(cx-r*0.7,by-r*1.35,r*1.4,r*0.5);ell(cx+fx*r*1.05,by+4,r*0.62,r*0.95,F('#3d7bd6'));ctx.strokeStyle=F('#00E5FF');ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx+fx*r*1.05,by+4,r*0.62,r*0.95,0,0,7);ctx.stroke();circ(cx,by-r*0.55,4,F('#00E5FF'));}
 else if(id==='WASP'){const hz=by-14+bob;ell(cx-14,hz-8,15,6,F('rgba(220,240,255,.65)'));ell(cx+14,hz-8,15,6,F('rgba(220,240,255,.65)'));poly([[cx,hz-r],[cx+r*0.85,hz],[cx,hz+r],[cx-r*0.85,hz]],F('#e8c832'));line(cx-r*0.5,hz-4,cx+r*0.5,hz-4,F('#1a1a22'),5);line(cx-r*0.62,hz+6,cx+r*0.62,hz+6,F('#1a1a22'),5);poly([[cx-fx*r,hz+4],[cx-fx*(r+13),hz+12],[cx-fx*r*0.7,hz+10]],F('#9b4dff'));}
 else if(id==='LIZARDMAN'||id==='GOLDEN_LIZARD'){const gold=id==='GOLDEN_LIZARD';const tw=Math.sin(S.time*6+e.x)*7;line(cx-fx*r,by+10,cx-fx*r*2.1+tw,by+18,F(gold?'#c9932e':'#2e6e46'),6);ell(cx,by,r*0.95,r*1.05,F(gold?'#e8b83d':'#3f7d52'));for(let i=0;i<3;i++)poly([[cx-9+i*9,by-r*0.95],[cx-4+i*9,by-r*1.3],[cx+1+i*9,by-r*0.95]],F(gold?'#fff2b0':'#7bc48a'));if(gold)poly([[cx,by-r*0.7],[cx+r*0.6,by],[cx,by+r*0.7],[cx-r*0.6,by]],F('#ffe98a'));drawWeaponShape(cx+r*0.8,by+4,e.face+0.7,'SWORD',F('#dfe8ff'),0.8,null);drawWeaponShape(cx-r*0.8,by+4,e.face-0.7,'SWORD',F('#dfe8ff'),0.8,null);circ(cx+fx*7,by-r*0.75,3.5,F('#ffd23d'));}
 else if(id==='GOLEM'){const s2=1.5;poly([[cx-r*s2,cy],[cx-r*0.8*s2,by-r*s2],[cx+r*0.7*s2,by-r*1.15*s2],[cx+r*s2,cy]],F('#6e5c48'));line(cx-12,by-16,cx-2,by+8,F('#ff7b2e'),3);line(cx+10,by-22,cx+16,by+2,F('#ff7b2e'),3);line(cx-2,by+8,cx+14,by+16,F('#ffb02e'),2.5);circ(cx-7,by-r*0.8,4,F('#ffb02e'));circ(cx+7,by-r*0.8,4,F('#ffb02e'));}
 else if(id==='ASSASSIN'){ctx.globalAlpha=flash?1:0.72;poly([[cx-r,cy],[cx,by-r*1.5],[cx+r,cy]],F('#3a2a5e'));ctx.globalAlpha=1;ell(cx+fx*5,by-r*0.7,r*0.4,r*0.22,F('#9b4dff'));drawWeaponShape(cx+r*0.75,by+6,e.face+0.9,'SWORD',F('#cfe0ff'),0.62,null);drawWeaponShape(cx-r*0.75,by+6,e.face-0.9,'SWORD',F('#cfe0ff'),0.62,null);}
 else if(id==='FALLEN_KNIGHT'){poly([[cx-r,by-r*0.4],[cx+r,by-r*0.4],[cx+Math.sin(S.time*6)*5,cy+2]],F('#8e1f2e'));ell(cx,by,r,r*1.1,F('#23232e'));poly([[cx-r*0.6,by-r*1.5],[cx,by-r*1.95],[cx+r*0.6,by-r*1.5]],F('#3a3a4a'));circ(cx+fx*6,by-r*1.15,3.5,F('#ff3b30'));drawWeaponShape(cx+fx*r*0.8,by+4,e.face+0.5,'SWORD',F('#ff5a4d'),1.05,'#c22e3a');}
 else if(id==='RAGOUT_RABBIT'){ell(cx-7,by-r*1.55,5,17,F('#fff'));ell(cx+7,by-r*1.55,5,17,F('#fff'));ell(cx-7,by-r*1.55,2.4,11,F('#ffb8cc'));ell(cx+7,by-r*1.55,2.4,11,F('#ffb8cc'));circ(cx,by-r*0.35,r*0.95,F('#ffffff'));circ(cx-5,by-r*0.5,3.2,F('#ff2e4d'));circ(cx+5,by-r*0.5,3.2,F('#ff2e4d'));for(let i=0;i<5;i++){const a=S.time*3+i*1.256,sx=cx+Math.cos(a)*(r+9),sy=by-r*0.3+Math.sin(a)*10;line(sx-4,sy,sx+4,sy,F('#ffd76a'),2);line(sx,sy-4,sx,sy+4,F('#ffd76a'),2);}}
 else if(id==='MIMIC_CHEST'){ctx.fillStyle=F('#8a5f2e');ctx.fillRect(cx-r*1.1,by-r*0.5,r*2.2,r*1.25);ctx.fillStyle=F('#6e4a22');ctx.fillRect(cx-r*1.1,by-r*1.05,r*2.2,r*0.6);for(let i=0;i<6;i++)poly([[cx-r+i*7,by-r*0.45],[cx-r+3.5+i*7,by-r*0.1],[cx-r+7+i*7,by-r*0.45]],F('#fff'));circ(cx,by+r*0.25,5,F('#ffd76a'));}
 else if(id==='BOSS_F1_ILLFANG'){ell(cx,by,r*0.95,r*1.1,F('#6e4a2e'));poly([[cx-r*0.62,by-r*1.35],[cx-r*0.4,by-r*1.95],[cx-r*0.12,by-r*1.45]],F('#8e5a3a'));poly([[cx+r*0.62,by-r*1.35],[cx+r*0.4,by-r*1.95],[cx+r*0.12,by-r*1.45]],F('#8e5a3a'));poly([[cx-r*0.35,by-r*1.2],[cx+r*0.35,by-r*1.2],[cx,by-r*0.62]],F('#c9a878'));circ(cx-8,by-r*1.22,4,F('#ff3b30'));circ(cx+8,by-r*1.22,4,F('#ff3b30'));
  if(e.enraged)drawWeaponShape(cx+fx*r*0.85,by+6,e.face+0.4,'SWORD',F('#ff6a4d'),1.9,'#ff3b30');
  else{drawWeaponShape(cx+r*0.9,by+6,e.face+0.8,'AXE',F('#c9c9d4'),1.25,null);ell(cx-r*0.95,by+6,r*0.55,r*0.85,F('#5a6a82'));}}
 else if(id==='BOSS_F2_ASTERIUS'){const body=e.enraged?'#c23a22':'#5a4a6e';ell(cx,by,r*1.1,r*1.15,F(body));circ(cx,by-r*1.15,r*0.58,F(e.enraged?'#e85a32':'#7a6a8e'));ctx.strokeStyle=F('#e8dcc0');ctx.lineWidth=6;ctx.beginPath();ctx.arc(cx-r*0.72,by-r*1.35,r*0.42,2.6,5.6);ctx.stroke();ctx.beginPath();ctx.arc(cx+r*0.72,by-r*1.35,r*0.42,3.8,6.8);ctx.stroke();circ(cx-8,by-r*1.2,4,F('#ffd23d'));circ(cx+8,by-r*1.2,4,F('#ffd23d'));drawWeaponShape(cx+r,by+8,e.face+0.9,'AXE',F('#a8a8b8'),1.35,e.enraged?'#ff7b2e':null);drawWeaponShape(cx-r,by+8,e.face-0.9,'AXE',F('#a8a8b8'),1.35,e.enraged?'#ff7b2e':null);if(e.enraged){line(cx-14,by-12,cx-4,by+14,F('#ffb02e'),3.5);line(cx+12,by-18,cx+18,by+10,F('#ffb02e'),3.5);}}
 else if(id==='BOSS_F3_GRIM'){ell(cx,cy-4,r*1.25,r*0.5,F('rgba(80,40,140,.5)'));if(e.enraged){ctx.globalAlpha=0.4;poly([[cx-r*1.9,cy],[cx-r*1.45,by-r*1.5],[cx-r,cy]],F('#2a2a44'));poly([[cx+r,cy],[cx+r*1.45,by-r*1.5],[cx+r*1.9,cy]],F('#2a2a44'));ctx.globalAlpha=1;}
  poly([[cx-r,cy],[cx,by-r*1.7],[cx+r,cy]],F('#1c2438'));ell(cx,by-r*0.95,r*0.45,r*0.55,F('#bfe8ff'));circ(cx-6,by-r,4,F('#00E5FF'));circ(cx+6,by-r,4,F('#00E5FF'));
  ctx.strokeStyle=F('#cfe8ff');ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx+r*0.95,by-r*0.55,r*0.85,-1.9,0.7);ctx.stroke();line(cx+r*0.55,by+r*0.75,cx+r*0.95,by-r*1.25,F('#6e4a2e'),4);}
 else if(id==='MERMAN'){ell(cx,by,r*0.9,r*1.05,F('#2e9ec9'));poly([[cx-fx*r,by+10],[cx-fx*r*2,by+2],[cx-fx*r*1.8,by+18]],F('#1d6e9e'));circ(cx+fx*6,by-r*0.7,3.5,F('#e8fbff'));drawWeaponShape(cx+r*0.8,by+4,e.face+0.6,'RAPIER',F('#cfeeff'),0.95,null);}
 else if(id==='SWAMP_FROG'){ell(cx,by+6,r*1.25,r*0.85,F('#5a8e3a'));circ(cx-9,by-r*0.65,6,F('#a8e063'));circ(cx+9,by-r*0.65,6,F('#a8e063'));circ(cx-9,by-r*0.65,2.5,F('#123'));circ(cx+9,by-r*0.65,2.5,F('#123'));if(e.windup)line(cx,by,cx+fx*r*2.6,by+fy*r*1.4,F('#ff8fab'),4);}
 else if(id==='GARGOYLE'){poly([[cx-r*1.7,by-r*0.4],[cx-r*0.5,by-r*1.2],[cx-r*0.4,by]],F('#5a5a72'));poly([[cx+r*1.7,by-r*0.4],[cx+r*0.5,by-r*1.2],[cx+r*0.4,by]],F('#5a5a72'));ell(cx,by,r*0.95,r*1.05,F('#7a7a8e'));circ(cx-6,by-r*0.7,3.5,F('#ff3b30'));circ(cx+6,by-r*0.7,3.5,F('#ff3b30'));}
 else if(id==='CURSED_GHOST'){ctx.globalAlpha=flash?1:0.72;poly([[cx-r,cy],[cx,by-r*1.6],[cx+r,cy],[cx+r*0.5,cy-8],[cx,cy],[cx-r*0.5,cy-8]],F('#b8c8e8'));ctx.globalAlpha=1;circ(cx-6,by-r*0.8,4,F('#2a1a4a'));circ(cx+6,by-r*0.8,4,F('#2a1a4a'));ell(cx,by-r*0.35,5,8,F('#2a1a4a'));}
 else if(id==='BOSS_F4_WISGE'){ell(cx,by,r*1.05,r*1.15,F('#1d6e9e'));poly([[cx,by-r*1.9],[cx+r*0.55,by-r*1.1],[cx-r*0.2,by-r*1.05]],F('#7fd4f2'));circ(cx+fx*8,by-r*1.05,4.5,F('#e8fbff'));poly([[cx-fx*r,by+12],[cx-fx*r*2.1,by+4],[cx-fx*r*1.9,by+20]],F('#155a82'));drawWeaponShape(cx+r,by+8,e.face+0.7,'RAPIER',F('#cfeeff'),1.5,'#29b6f6');}
 else if(id==='BOSS_F5_FOSKURUS'){poly([[cx-r*1.4,cy],[cx-r*0.9,by-r*1.5],[cx+r*0.8,by-r*1.65],[cx+r*1.4,cy]],F('#4a3a6e'));circ(cx,by-r*0.9,r*0.42,F('#b8a8ff'));circ(cx,by-r*0.9,r*0.2,F('#fff'));line(cx-16,by-10,cx-4,by+16,F('#8e6ee8'),4);line(cx+14,by-16,cx+20,by+12,F('#8e6ee8'),4);circ(cx-r*1.15,by+8,r*0.5,F('#3a2a5e'));circ(cx+r*1.15,by+8,r*0.5,F('#3a2a5e'));}
 else if(id==='CLOCKWORK_DOLL'){ell(cx,by,r*0.85,r,F('#c9a227'));circ(cx,by-r*0.85,r*0.55,F('#e8c95a'));circ(cx-5,by-r*0.9,3,F('#ff3b30'));circ(cx+5,by-r*0.9,3,F('#ff3b30'));line(cx,by-r*1.4,cx+10,by-r*1.75,F('#8a6d1a'),3);circ(cx+12,by-r*1.78,4,F('#ffd76a'));if(e.windup){ctx.save();ctx.shadowBlur=18;ctx.shadowColor='#ff3b30';ell(cx,by,r*1.05,r*1.15,'rgba(255,60,40,.35)');ctx.restore();}}
 else if(id==='RED_AMBUSHER'){ctx.globalAlpha=flash?1:0.85;poly([[cx-r,cy],[cx,by-r*1.5],[cx+r,cy]],F('#5e1420'));ctx.globalAlpha=1;ell(cx+fx*5,by-r*0.7,r*0.42,r*0.22,F('#ff3b30'));drawWeaponShape(cx+r*0.75,by+6,e.face+0.9,'SWORD',F('#ffb8b8'),0.7,'#ff3b30');}
 else if(id==='GLADIATOR'){ell(cx,by,r*0.95,r*1.1,F('#8a6d3a'));poly([[cx-r*0.6,by-r*1.3],[cx,by-r*1.8],[cx+r*0.6,by-r*1.3]],F('#c9932e'));ell(cx-fx*r*0.9,by+6,r*0.55,r*0.85,F('#6e4a22'));drawWeaponShape(cx+r*0.85,by+4,e.face+0.6,'SWORD',F('#e8dcc0'),0.95,null);circ(cx+fx*6,by-r*0.95,3.5,F('#ffd23d'));}
 else if(id==='DESERT_SCORPION'){ell(cx,by+6,r*1.15,r*0.75,F('#d4a017'));line(cx-fx*r,by,cx-fx*r*1.7,by-r*1.1,F('#b8860b'),5);poly([[cx-fx*r*1.7,by-r*1.1],[cx-fx*r*2,by-r*0.7],[cx-fx*r*1.4,by-r*0.8]],F('#7a4a9e'));circ(cx+fx*r*0.7,by-r*0.3,3,F('#1a1a22'));circ(cx+fx*r*0.4,by-r*0.45,3,F('#1a1a22'));}
 else if(id==='FROST_WOLF'){ell(cx,by+4,r*1.15,r*0.8,F('#a8d8f0'));circ(cx+fx*r*1.05,by-r*0.25,r*0.5,F('#d8f2ff'));poly([[cx+fx*r*0.8,by-r*0.8],[cx+fx*r*0.95,by-r*1.25],[cx+fx*r*1.1,by-r*0.75]],F('#a8d8f0'));circ(cx+fx*r*1.15,by-r*0.35,3,F('#1d6e9e'));line(cx-fx*r,by,cx-fx*r*1.8,by-r*0.5,F('#d8f2ff'),5);}
 else if(id==='SNOW_TROLL'){ell(cx,by,r*1.15,r*1.25,F('#dfeef8'));circ(cx,by-r*0.95,r*0.55,F('#b8d8ea'));circ(cx-7,by-r,4,F('#1d3f8e'));circ(cx+7,by-r,4,F('#1d3f8e'));line(cx-r*1.1,by-r*0.2,cx-r*1.6,by+r*0.7,F('#b8d8ea'),9);line(cx+r*1.1,by-r*0.2,cx+r*1.6,by+r*0.7,F('#b8d8ea'),9);}
 else if(id==='CORRUPTED_TREANT'){poly([[cx-r*0.7,cy],[cx-r*0.4,by-r*1.3],[cx+r*0.4,by-r*1.3],[cx+r*0.7,cy]],F('#4a3a26'));circ(cx-r*0.6,by-r*1.45,r*0.62,F('#3a5e2a'));circ(cx+r*0.6,by-r*1.45,r*0.62,F('#2e4a20'));circ(cx,by-r*1.75,r*0.7,F('#476e33'));circ(cx-6,by-r*0.7,3.5,F('#c77dff'));circ(cx+6,by-r*0.7,3.5,F('#c77dff'));}
 else if(id==='ELF_HEAVY_GUARD'){ell(cx,by,r*0.95,r*1.1,F('#2e7d5b'));poly([[cx-r*0.5,by-r*1.35],[cx,by-r*1.85],[cx+r*0.5,by-r*1.35]],F('#d8f2e0'));ell(cx+fx*r*0.95,by+6,r*0.6,r*0.95,F('#1d5a40'));ctx.strokeStyle=F('#a8e6c0');ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(cx+fx*r*0.95,by+6,r*0.6,r*0.95,0,0,7);ctx.stroke();drawWeaponShape(cx-r*0.85,by+4,e.face-0.6,'SWORD',F('#d8ffe8'),0.95,null);}
 else if(id==='YOKAI_SAMURAI'){poly([[cx-r,cy],[cx,by-r*1.45],[cx+r,cy]],F('#5e1a3a'));ell(cx,by-r*0.75,r*0.5,r*0.55,F('#f2d8e8'));circ(cx-6,by-r*0.85,3.5,F('#ff2e88'));circ(cx+6,by-r*0.85,3.5,F('#ff2e88'));drawWeaponShape(cx+r*0.85,by+6,e.face+0.5,'KATANA',F('#ffb8d8'),1.1,'#ff2e88');}
 else if(id==='LANTERN_WISP'){ell(cx,by-r*0.4+bob,r*0.75,r*0.95,F('#ff9a3d'));ell(cx,by-r*0.4+bob,r*0.45,r*0.65,F('#ffd76a'));circ(cx-5,by-r*0.55+bob,3,F('#5e2a00'));circ(cx+5,by-r*0.55+bob,3,F('#5e2a00'));poly([[cx-r*0.4,by+r*0.5+bob],[cx,by+r*1.05+bob],[cx+r*0.4,by+r*0.5+bob]],F('rgba(255,122,40,.7)'));}
 else if(id==='BOSS_F6_BRAG'){ell(cx,by,r*1.15,r*1.2,F('#6e5e7e'));circ(cx-r*0.55,by-r*1.15,r*0.52,F('#7fd4f2'));circ(cx+r*0.55,by-r*1.15,r*0.52,F('#ff7b2e'));circ(cx-r*0.62,by-r*1.2,4,F('#1d3f8e'));circ(cx-r*0.42,by-r*1.2,4,F('#1d3f8e'));circ(cx+r*0.42,by-r*1.2,4,F('#5e1400'));circ(cx+r*0.62,by-r*1.2,4,F('#5e1400'));line(cx-14,by-8,cx-4,by+16,F('#7fd4f2'),3);line(cx+12,by-12,cx+18,by+12,F('#ff9a3d'),3);}
 else if(id==='BOSS_F7_NAJA'){ell(cx,by,r*1.1,r*1.1,F('#c9932e'));circ(cx,by-r*0.95,r*0.85,F(e.enraged?'#e85a32':'#a8763e'));for(let i=0;i<10;i++){const a=i/10*Math.PI*2;poly([[cx+Math.cos(a)*r*0.75,by-r*0.95+Math.sin(a)*r*0.75],[cx+Math.cos(a)*r*1.25,by-r*0.95+Math.sin(a)*r*1.25],[cx+Math.cos(a+0.5)*r*0.75,by-r*0.95+Math.sin(a+0.5)*r*0.75]],F('#8a5f1e'));}circ(cx-8,by-r*1.05,4.5,F('#ff3b30'));circ(cx+8,by-r*1.05,4.5,F('#ff3b30'));}
 else if(id==='BOSS_F8_FREYA'){poly([[cx-r*1.1,cy],[cx,by-r*1.7],[cx+r*1.1,cy]],F('#b8e6f8'));ell(cx,by-r*0.95,r*0.5,r*0.6,F('#f2fbff'));poly([[cx-r*0.5,by-r*1.55],[cx-r*0.25,by-r*2],[cx,by-r*1.6],[cx+r*0.25,by-r*2],[cx+r*0.5,by-r*1.55]],F('#7fd4f2'));circ(cx-6,by-r*1.05,4,F('#1d6e9e'));circ(cx+6,by-r*1.05,4,F('#1d6e9e'));drawWeaponShape(cx+r*0.9,by+4,e.face+0.6,'RAPIER',F('#d8f2ff'),1.4,'#7fd4f2');}
 else if(id==='BOSS_F9_AEL'||id==='BOSS_F9_NOAH'){const _ael=id==='BOSS_F9_AEL';poly([[cx-r,cy],[cx,by-r*1.55],[cx+r,cy]],F(_ael?'#1d5a40':'#3a5e1d'));ell(cx,by-r*0.85,r*0.48,r*0.55,F('#f2e8d8'));poly([[cx-r*0.55,by-r*1.25],[cx-r*1.05,by-r*1.6],[cx-r*0.3,by-r*1.05]],F('#d8c8a8'));poly([[cx+r*0.55,by-r*1.25],[cx+r*1.05,by-r*1.6],[cx+r*0.3,by-r*1.05]],F('#d8c8a8'));circ(cx-6,by-r*0.95,4,F(_ael?'#3ddc5a':'#ffd23d'));circ(cx+6,by-r*0.95,4,F(_ael?'#3ddc5a':'#ffd23d'));drawWeaponShape(cx+r*0.85,by+5,e.face+0.5,'SWORD',F('#d8ffe8'),1.25,_ael?'#3ddc5a':'#ffd23d');}
 else if(id==='BOSS_F10_RAIKO'){poly([[cx-r*1.15,cy],[cx,by-r*1.6],[cx+r*1.15,cy]],F('#3a1026'));ell(cx,by-r*0.9,r*0.52,r*0.6,F('#f2d8e8'));poly([[cx-r*0.6,by-r*1.4],[cx,by-r*1.95],[cx+r*0.6,by-r*1.4]],F('#8e2e5a'));circ(cx-7,by-r,4.5,F(e.enraged?'#ff2e4d':'#ff8ab0'));circ(cx+7,by-r,4.5,F(e.enraged?'#ff2e4d':'#ff8ab0'));drawWeaponShape(cx+r*0.95,by+6,e.face+0.45,'KATANA',F('#ffd8e8'),1.7,e.enraged?'#ff2e4d':'#ff8ab0');}
 else{circ(cx,by,r,F(e.cfg.color));}}
export function drawEntity(e,color,r,label,isPlayer){const s=worldToScreen(e.x,e.y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y;
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,r,r/2,0,0,7);ctx.fill();
 if(isPlayer)drawHero(e,S.player.leaderId,r,true,cx,cy);
 else if(e.id&&CHAR_STYLE[e.id])drawHero(e,e.id,r,false,cx,cy);
 else if(e.cfg)drawMonsterArt(e,r,cx,cy);
 else{const bob=0;ctx.fillStyle=e.flash>0?'#fff':color;ctx.beginPath();ctx.arc(cx,cy-r*1.4-(e.z||0)*40+bob,r,0,7);ctx.fill();
  ctx.fillStyle='#141a2e';ctx.beginPath();ctx.arc(cx+Math.cos(e.face)*r*.5,cy-r*1.5-(e.z||0)*40+Math.sin(e.face)*r*.25,r*.28,0,7);ctx.fill();}
 if(isPlayer&&weaponUpgradeLv()>=4){const lv=weaponUpgradeLv();ctx.save();ctx.shadowBlur=18;ctx.shadowColor=weaponGlowColor();ctx.strokeStyle=ctx.shadowColor;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,22,11,0,0,7);ctx.stroke();ctx.restore();}
 if(isPlayer&&(S.player.swing>0||S.player.state==='sonicDash')){ctx.save();ctx.globalCompositeOperation='lighter';const _vc=S.player._vfxCfg;ctx.strokeStyle=(S.player.swingKind==='skill2'||S.player.state==='sonicDash')&&_vc?_vc.trailColor:(weaponGlowColor()||'#dfe8ff');ctx.shadowBlur=16;ctx.shadowColor=ctx.strokeStyle;ctx.lineWidth=4;
  const wt2=weaponType(),sp2=S.player.swingKind==='skill2'?wt2.skill2:wt2;if(S.player.swingKind==='skill2'&&WEAPON_TYPE_OF[S.player.equip.WEAPON]==='RAPIER'){for(let t2=0;t2<6;t2++){const a3=S.player.face+(t2-2.5)*0.09;const pp2=worldToScreen(S.player.x+Math.cos(a3)*sp2.range,S.player.y+Math.sin(a3)*sp2.range);ctx.beginPath();ctx.moveTo(cx,cy-r);ctx.lineTo(pp2.x+S.W/2+S.cam.x,pp2.y+S.H/2+S.cam.y-r);ctx.stroke();}}ctx.beginPath();for(let i=0;i<=24;i++){const a2=S.player.face-sp2.angle+2*sp2.angle*i/24;const pp=worldToScreen(S.player.x+Math.cos(a2)*sp2.range,S.player.y+Math.sin(a2)*sp2.range);const px=pp.x+S.W/2+S.cam.x,py=pp.y+S.H/2+S.cam.y-r;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.stroke();ctx.restore();}
 if(label){ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText(label,cx,cy-r*2.6-(e.z||0)*40);}}
// ===== 6-10（Build 3-9）城鎮/劇情 NPC 貼圖（底部中心錨點、容錯退回幾何） =====
export const NPC_PROP_SPRITE={questBlack:'BLACK_SWORDSMAN',storyRapier:'FLASH_RAPIER',storyElf:'DARK_ELF_KNIGHT',questElf9:'DARK_ELF_KNIGHT',storyAxe:'HEAVY_AXE',questAxe6:'AGIL_AXE',questSilica:'SILICA_TAMER',questKlein:'KLEIN_KATANA',questRapier:'FLASH_RAPIER'};
export function npcSpriteFor(p){if(!p)return null;
 const npcCfg=(ASSET_CONFIG.NPCS||{})[p.kind];
 if(npcCfg)return{cfg:npcCfg,img:SpriteAssets.getNpc(p.kind),source:'npc'};
 const charId=NPC_PROP_SPRITE[p.kind];
 if(charId)return{cfg:charSpriteConfig(charId),img:SpriteAssets.getChar(charId),source:'char',charId};
 return null;}
export function npcDrawRect(p,cfg,cx,cy){const w=68*((cfg&&cfg.scale)||1),h=w,anchorY=cy+((cfg&&cfg.offsetY)||0);
 return{x:cx-w/2,y:anchorY-h,w,h,anchorX:cx,anchorY,flip:!!(cfg&&cfg.flipDefault)};}
export function drawNpcProp(p){const s=worldToScreen(p.x,p.y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y;
 const sp=npcSpriteFor(p);
 if(sp&&sp.img&&sp.cfg){const rect=npcDrawRect(p,sp.cfg,cx,cy);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,17,8.5,0,0,7);ctx.fill();
  const bob=p.kind==='argo'?0:Math.sin(S.time*2.4+(p.x+p.y)*1.7)*1.2;rect.y+=bob;rect.anchorY+=bob; // 8-3 阿爾戈鞋底對齊影子不浮動（scale 1.0）
  drawSpriteImage(sp.img,rect,false);drawSpriteBaseline(rect);
  if(p.label){ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText(p.label,cx,rect.y-6);ctx.textAlign='left';}
  return{mode:'image',source:sp.source,rect};}
 if(p.kind==='lost'){const _dm=SpriteAssets.getProp('death_marker');
  if(_dm){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,17,8.5,0,0,7);ctx.fill();
   ctx.drawImage(_dm,cx-28,cy-56,56,56);
   if(p.label){ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText(p.label,cx,cy-62);ctx.textAlign='left';}
   return{mode:'image',source:'prop'};}}
 drawEntity({x:p.x,y:p.y,face:0},p.color||(p.kind==='lost'?'#ffd76a':'#3d7bd6'),13,p.label,false);
 return{mode:'geometry',source:sp?sp.source:null};}

// ===== 8-3（Build 6-3）地上掉落美化：地面擴散光圈＋漂浮寶石/道具小圖示（移除白色倒T光柱）=====
export const DROP_PARTICLE_MAX=8; // 每掉落粒子上限（效能）
export function dropStyleOf(itemId){const it=ITEM_CONFIG[itemId]||{};
 if(it.slot)return{kind:'equip',core:'#ffd76a',glow:'255,183,47',label:'裝備金光'};
 if(/^(MAT_|ORE_)/.test(itemId)||['SLIME_GEL','BOAR_TUSK','VENOM_SAC','PROTECT_STONE'].includes(itemId))return{kind:'material',core:'#4dd0e1',glow:'0,191,255',label:'材料電光藍'};
 return{kind:'consumable',core:'#ffcc80',glow:'255,167,38',label:'消耗品暖黃'};} // 無金幣道具，消耗品以暖黃（金幣色）呈現
const _dropIconCache={};
export function dropIconImage(itemId){const name=(ASSET_CONFIG.ITEM_ICONS||{})[itemId];if(!name)return null;
 if(!(itemId in _dropIconCache)){const img=new Image();img.src='./assets/items/'+name+'.webp';_dropIconCache[itemId]=img;}
 const img=_dropIconCache[itemId];return(img.complete&&img.naturalWidth>0)?img:null;}
export function drawGroundDrop(d,cx,cy){const st=dropStyleOf(d.itemId);
 const pd=S.player?Math.hypot(S.player.x-d.x,S.player.y-d.y):99,near=pd<2.6;
 const speed=near?7:2.6,pulse=0.5+0.5*Math.sin(S.time*speed+(d.x*3.1+d.y*1.7));
 const R=near?30+pulse*7:24+pulse*4;
 ctx.save();
 // 地面擴散光圈（radialGradient，橢圓壓扁貼地）
 ctx.translate(cx,cy);ctx.scale(1,0.5);
 const g=ctx.createRadialGradient(0,0,2,0,0,R);
 g.addColorStop(0,'rgba('+st.glow+','+(0.55+0.3*pulse)+')');
 g.addColorStop(0.55,'rgba('+st.glow+',0.28)');g.addColorStop(1,'rgba('+st.glow+',0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
 ctx.strokeStyle='rgba('+st.glow+','+(0.5+0.45*pulse)+')';ctx.lineWidth=near?2.6:1.8;
 ctx.beginPath();ctx.arc(0,0,R*0.62,0,7);ctx.stroke();
 ctx.restore();
 // 上升粒子（確定性偽隨機、每掉落上限 DROP_PARTICLE_MAX，掉落過多自動減量）
 const nP=S.groundDrops.length>30?3:DROP_PARTICLE_MAX;
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<nP;i++){const ph=((S.time*(near?0.9:0.45)+i/nP+((d.x*7+d.y*13)%1))%1);
  const px=cx+Math.sin(i*2.4+d.x)*13*(1-ph*0.4),py=cy-4-ph*34;
  ctx.globalAlpha=(1-ph)*(near?0.95:0.6);ctx.fillStyle=st.core;
  ctx.beginPath();ctx.arc(px,py,near?2.4:1.8,0,7);ctx.fill();}
 ctx.restore();
 // 漂浮寶石/道具小圖示
 const bobY=Math.sin(S.time*(near?5.2:2.8)+(d.x+d.y)*2)*3.2,iy=cy-20+bobY;
 ctx.save();ctx.shadowBlur=near?20:13;ctx.shadowColor=st.core;
 const icon=dropIconImage(d.itemId);
 if(icon){ctx.drawImage(icon,cx-15,iy-15,30,30);}
 else{ // 幾何寶石 fallback
  ctx.fillStyle=st.core;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(cx,iy-13);ctx.lineTo(cx+9,iy-2);ctx.lineTo(cx,iy+13);ctx.lineTo(cx-9,iy-2);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.moveTo(cx,iy-13);ctx.lineTo(cx+4.5,iy-2);ctx.lineTo(cx-4.5,iy-2);ctx.closePath();ctx.fill();}
 ctx.restore();
 if(near){ // 靠近加速閃爍＋E 拾取提示（磁吸自動拾取不變，E 亦可實際拾取）
  ctx.save();ctx.globalAlpha=0.55+0.45*Math.abs(Math.sin(S.time*7));
  ctx.font='bold 13px sans-serif';ctx.textAlign='center';
  const label='E 拾取 '+(ITEM_CONFIG[d.itemId]?ITEM_CONFIG[d.itemId].name:d.itemId)+(d.n>1?' x'+d.n:'');
  const tw=ctx.measureText(label).width+16;
  ctx.fillStyle='rgba(6,18,36,.85)';ctx.strokeStyle=st.core;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.roundRect(cx-tw/2,iy-42,tw,20,9);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.fillText(label,cx,iy-28);ctx.restore();ctx.textAlign='left';}
 return{kind:st.kind,near,pulse};}

export const EXIT_PARTICLE_MAX=36;
export function drawExitPortal(p){const s=worldToScreen(p.x,p.y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y;
 ctx.save();
 // 地面雙層發光幾何魔法陣
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=16;ctx.shadowColor='#00E5FF';
 for(const[rx,ry,lw,sp]of[[46,23,2.6,1],[30,15,2,-1.6]]){ctx.strokeStyle='rgba(0,229,255,.9)';ctx.lineWidth=lw;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.stroke();
  ctx.strokeStyle='rgba(180,245,255,.85)';ctx.lineWidth=1.4;ctx.beginPath();
  for(let i=0;i<6;i++){const a=S.time*sp+i*Math.PI/3;const px=cx+Math.cos(a)*rx,py=cy+Math.sin(a)*ry;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.stroke();}
 ctx.restore();
 // 垂直漸層光柱
 const g=ctx.createLinearGradient(cx,cy,cx,cy-150);g.addColorStop(0,'rgba(0,229,255,.55)');g.addColorStop(0.6,'rgba(0,229,255,.22)');g.addColorStop(1,'rgba(0,229,255,0)');
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(cx-24,cy);ctx.lineTo(cx-13,cy-150);ctx.lineTo(cx+13,cy-150);ctx.lineTo(cx+24,cy);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(220,250,255,.35)';ctx.beginPath();ctx.moveTo(cx-8,cy);ctx.lineTo(cx-4,cy-150);ctx.lineTo(cx+4,cy-150);ctx.lineTo(cx+8,cy);ctx.closePath();ctx.fill();ctx.restore();
 // 上升微光粒子（數量上限回收）
 S.exitParticles=S.exitParticles||[];
 if(S.exitParticles.length<EXIT_PARTICLE_MAX&&Math.random()<0.6)S.exitParticles.push({a:Math.random()*Math.PI*2,r:6+Math.random()*18,h:Math.random()*20,v:26+Math.random()*30});
 S.exitParticles=S.exitParticles.filter(pt=>pt.h<150).slice(-EXIT_PARTICLE_MAX);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=8;ctx.shadowColor='#00E5FF';
 for(const pt of S.exitParticles){pt.h+=pt.v*0.016;pt.a+=0.03;const px=cx+Math.cos(pt.a)*pt.r*(1-pt.h/220),py=cy-pt.h;
  ctx.globalAlpha=Math.max(0,0.9*(1-pt.h/150));ctx.fillStyle='#bffcff';ctx.beginPath();ctx.arc(px,py,2.2,0,7);ctx.fill();}
 ctx.restore();
 ctx.fillStyle='#dff6ff';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.shadowBlur=10;ctx.shadowColor='#00E5FF';
 ctx.fillText('出城 ➔ 野外 (E)',cx,cy-162);ctx.restore();ctx.textAlign='left';
 return{mode:'exitPortal',particles:S.exitParticles.length};}
export function hpColor(p){return p>0.5?'#3ddc5a':p>0.2?'#ffd23d':'#ff4d4d';}

// 6-4：城鎮中央大型 2.5D 立體傳送門（石柱＋石拱門＋旋轉電光藍漩渦，Y-Sorting 遮擋半透明）
export function drawCentralPortal(p){const s=worldToScreen(p.x,p.y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y;
 const behind=S.player.x+S.player.y<p.x+p.y&&Math.abs(S.player.x-p.x)<1.6&&Math.abs(S.player.y-p.y)<1.6;
 ctx.save();ctx.globalAlpha=behind?0.35:1;
 ctx.fillStyle='rgba(0,229,255,.18)';ctx.beginPath();ctx.ellipse(cx,cy,58,29,0,0,7);ctx.fill();
 // 能量漩渦
 ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){ctx.strokeStyle=i?'rgba(0,229,255,.55)':'rgba(180,245,255,.9)';ctx.lineWidth=3-i*0.6;ctx.shadowBlur=16;ctx.shadowColor='#00E5FF';ctx.beginPath();ctx.ellipse(cx,cy-58,26-i*6,44-i*9,S.time*(1.6+i*0.5),0,Math.PI*1.55);ctx.stroke();}ctx.restore();
 // 兩側石柱（立體面）
 for(const side of[-1,1]){const px=cx+side*44;ctx.fillStyle='#6b7a94';ctx.fillRect(px-11,cy-118,22,118);ctx.fillStyle='#46536b';ctx.fillRect(px+(side<0?4:-11),cy-118,7,118);ctx.fillStyle='#8b9ab5';ctx.fillRect(px-14,cy-126,28,10);ctx.fillRect(px-14,cy-8,28,8);ctx.strokeStyle='rgba(0,229,255,.5)';ctx.strokeRect(px-11,cy-118,22,118);}
 // 頂部石拱門
 ctx.fillStyle='#7d8ca8';ctx.beginPath();ctx.moveTo(cx-58,cy-112);ctx.quadraticCurveTo(cx,cy-162,cx+58,cy-112);ctx.lineTo(cx+58,cy-96);ctx.quadraticCurveTo(cx,cy-140,cx-58,cy-96);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#00E5FF';ctx.lineWidth=2;ctx.shadowBlur=10;ctx.shadowColor='#00E5FF';ctx.beginPath();ctx.moveTo(cx-58,cy-112);ctx.quadraticCurveTo(cx,cy-162,cx+58,cy-112);ctx.stroke();ctx.shadowBlur=0;
 ctx.restore();ctx.textAlign='left';} // 6-10：幾何轉移門亦移除舊浮動標籤

// ===== 6-6（Build 3-4）城鎮/野外景觀、迷宮氛圍與視野規則 =====
// 視野鐵則：TOWN/FIELD/BOSS 全亮無遮罩；僅 LABYRINTH 啟用戰爭迷霧（主畫面＋小地圖）。
export function fogActive(scene){return !!SCENE_CONFIG.fog[scene||(S.player&&S.player.scene)];}
// ===== 6-7（Build 3-5/3-6）剔除邊距、迷霧遮蔽、天氣粒子、主題地標 =====
export const CULL_MARGIN_PX=SCENE_CONFIG.render.cullMarginPx; // +350px
export const VIEWPORT_LOCK={cameraZoom:1,tileW:CONFIG.TILE_W,tileH:CONFIG.TILE_H}; // 9-2-3 視口鎖定：可視範圍不隨地圖x3拉遠，TILE固定64x32
export function visibleTileBounds(){const m=CULL_MARGIN_PX,corners=[[-m,-m],[S.W+m,-m],[-m,S.H+m],[S.W+m,S.H+m]].map(([px,py])=>screenToWorld(px-S.W/2-S.cam.x,py-S.H/2-S.cam.y));
 const xs=corners.map(c=>c.x),ys=corners.map(c=>c.y);
 return{x0:Math.max(0,Math.floor(Math.min(...xs))-1),x1:Math.min(S.map.w-1,Math.ceil(Math.max(...xs))+1),y0:Math.max(0,Math.floor(Math.min(...ys))-1),y1:Math.min(S.map.h-1,Math.ceil(Math.max(...ys))+1)};}
export function screenPos(x,y){const s=worldToScreen(x,y);return{x:s.x+S.W/2+S.cam.x,y:s.y+S.H/2+S.cam.y};}
export function inCullView(x,y,margin){const m=margin==null?CULL_MARGIN_PX:margin;const c=screenPos(x,y);
 return c.x>=-m&&c.x<=S.W+m&&c.y>=-m&&c.y<=S.H+m;}
export function isExploredTile(x,y){return S.fogSeen.has(Math.floor(x)+','+Math.floor(y));}
// 迷宮戰爭迷霧嚴格遮蔽：未探索格（!tile.explored）的物件與名稱一律不繪製（領主大門/火把/寶箱/地刺/怪物…）
export function shouldDrawObject(x,y){if(!fogActive())return true;return isExploredTile(x,y);}
export function floorTheme(floor){return FLOOR_THEMES[floor||(S.player&&S.player.floor)||1]||FLOOR_THEMES[1];}
export function weatherKind(){if(!S.player)return 'none';if(S.player.scene==='TOWN'&&S.player.floor===10)return 'sakura';if(S.player.scene!=='FIELD')return 'none';return floorTheme().weatherEffect||'none';}
export function weatherCap(){const th=floorTheme();return th.maxParticles||0;}
// 天氣粒子池：上限回收（超出畫面即重生於入風側），沙塵/飄雪/櫻花雨共用
export function updateWeatherParticles(dt){const kind=weatherKind(),cap=weatherCap();
 if(kind==='none'||!cap){if(S.weatherParticles.length)S.weatherParticles.length=0;return S.weatherParticles;}
 const pool=S.weatherParticles;
 while(pool.length>cap)pool.pop();
 const spawn=init=>({kind,x:Math.random()*(S.W+80)-40,y:init?Math.random()*S.H:-20-Math.random()*40,
  vx:kind==='sand'?-(90+Math.random()*90):kind==='snow'?(-14+Math.random()*28):(-26+Math.random()*20),
  vy:kind==='sand'?(6+Math.random()*16):kind==='snow'?(34+Math.random()*40):(40+Math.random()*36),
  r:kind==='sakura'?4+Math.random()*4:kind==='snow'?1.6+Math.random()*2.6:1+Math.random()*2,
  rot:Math.random()*6.28,vr:(Math.random()-0.5)*3,ph:Math.random()*6.28});
 while(pool.length<cap)pool.push(spawn(true));
 for(let i=0;i<pool.length;i++){const p=pool[i];if(p.kind!==kind){pool[i]=spawn(true);continue;}
  p.x+=p.vx*dt+Math.sin(S.time*1.7+p.ph)*(kind==='sand'?6:22)*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
  if(p.y>S.H+24||p.x<-60||p.x>S.W+60)pool[i]=spawn(false);}
 return pool;}
export function drawWeatherParticles(){const pool=S.weatherParticles;if(!pool.length)return;ctx.save();
 for(const p of pool){if(p.kind==='snow'){ctx.globalAlpha=0.85;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();}
  else if(p.kind==='sand'){ctx.globalAlpha=0.5;ctx.fillStyle='#e8c88a';ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*2.6,p.r*0.8,-0.18,0,7);ctx.fill();}
  else{ctx.globalAlpha=0.8;ctx.fillStyle='#ffb8d8';ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*1.5,p.r*0.85,p.rot,0,7);ctx.fill();}}
 ctx.restore();}
// 主題地磚細節（野外/迷宮）：水波紋、齒輪紋、冰面高光、金光脈、格柵、拉門格、鐵柵欄
export function drawThemeTileDetail(x,y,zone){const th=floorTheme(),f=S.player.floor,c=scr(x+.5,y+.5),h=hash2(x,y);
 ctx.save();
 if(S.player.scene==='FIELD'){
  if(f===4&&zone==='water'){ctx.strokeStyle='rgba(140,220,255,'+(0.35+0.25*Math.sin(S.time*2.2+x+y))+')';ctx.lineWidth=1.6;
   for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(c.x+(h-0.5)*22,c.y-4+i*8,13-i*4,4.5,0,0.2,2.9);ctx.stroke();}}
  else if(f===5&&h<0.3){ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(c.x-15,c.y-2);ctx.lineTo(c.x-2,c.y+3);ctx.lineTo(c.x+13,c.y-3);ctx.stroke();}
  else if(f===6){ctx.strokeStyle='rgba(30,24,16,.55)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(c.x-30,c.y);ctx.lineTo(c.x+30,c.y);ctx.moveTo(c.x,c.y-15);ctx.lineTo(c.x,c.y+15);ctx.stroke();
   if(h<0.16)drawGear(c.x,c.y,10,S.time*0.5+h*6,'rgba(255,215,106,.75)');}
  else if(f===7&&h<0.35){ctx.fillStyle='rgba(120,84,40,.5)';ctx.beginPath();ctx.ellipse(c.x+(h-0.5)*30,c.y+(h-0.5)*10,6,2.6,0,0,7);ctx.fill();}
  else if(f===8){ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(c.x-18,c.y+7);ctx.lineTo(c.x+4,c.y-8);ctx.stroke();
   ctx.strokeStyle='rgba(140,200,240,.5)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(c.x-2,c.y+9);ctx.lineTo(c.x+18,c.y-4);ctx.stroke();}
  else if(f===9&&(x+y)%7===0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,215,106,'+(0.55+0.3*Math.sin(S.time*2.4+x))+')';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(c.x-30,c.y+4);ctx.quadraticCurveTo(c.x,c.y-8,c.x+30,c.y+4);ctx.stroke();ctx.restore();}
  else if(f===10&&zone==='carpet'){ctx.strokeStyle='rgba(255,184,216,.55)';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(c.x,c.y,11,5.5,0,0,7);ctx.stroke();}}
 else if(S.player.scene==='LABYRINTH'){
  if(f===4&&h<0.25){ctx.strokeStyle='rgba(90,200,220,.35)';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(c.x,c.y,12,4.5,0,0.2,2.9);ctx.stroke();}
  else if(f===6){ctx.strokeStyle='rgba(24,18,10,.6)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(c.x-30,c.y);ctx.lineTo(c.x+30,c.y);ctx.moveTo(c.x,c.y-15);ctx.lineTo(c.x,c.y+15);ctx.stroke();
   if(h<0.12)drawGear(c.x,c.y,9,-S.time*0.45+h*6,'rgba(255,200,90,.7)');}
  else if(f===8){ctx.strokeStyle='rgba(190,235,255,.55)';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(c.x-15,c.y+6);ctx.lineTo(c.x+6,c.y-8);ctx.stroke();}
  else if(f===9&&(x+y)%8===0){ctx.strokeStyle='rgba(190,150,255,.5)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(c.x-26,c.y+3);ctx.quadraticCurveTo(c.x,c.y-7,c.x+26,c.y+3);ctx.stroke();}}
 ctx.restore();}
export function drawGear(cx,cy,r,ang,color){ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);ctx.fillStyle=color;
 for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillRect(-2.4,-r-3,4.8,6);}
 ctx.strokeStyle=color;ctx.lineWidth=r*0.55;ctx.beginPath();ctx.arc(0,0,r*0.72,0,7);ctx.stroke();
 ctx.beginPath();ctx.arc(0,0,r*0.22,0,7);ctx.fill();ctx.restore();}

export function hash2(x,y){let h=(x*374761393+y*668265263)^0x5bf03635;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295;}
// 地板分區：回傳 {zone,color}（城鎮大理石/暖磚/訓練場、野外三段、迷宮暗灰＋寶藏室紅毯）
export function sceneZoneAt(x,y){const sc=S.player.scene,cx=x+.5,cy=y+.5,alt=(x+y)%2===0,th=floorTheme(),f=S.player.floor;
 if(sc==='TOWN'){const T=SCENE_CONFIG.town,th2=townThemeForFloor(f);
  if(Math.hypot(cx-T.plaza.cx,cy-T.plaza.cy)<=T.plaza.r)return{zone:'plaza',color:alt?th2.plaza[0]:th2.plaza[1]};
  if(Math.abs(cx-16)<=1.2||Math.abs(cy-13)<=1.2)return{zone:'road',color:alt?th2.road:th2.roadAlt};
  if(cy<=T.shopStreet.maxY)return{zone:'shopStreet',color:alt?th2.shop:th2.shopAlt};
  if(cx<=T.training.maxX&&cy>=T.training.minY)return{zone:'training',color:alt?th2.training:th2.trainingAlt};
  return{zone:'townBase',color:alt?th2.base:th2.baseAlt};}
 if(sc==='FIELD'){const F=SCENE_CONFIG.field;
  if(Math.hypot(cx-F.outpost.x,cy-F.outpost.y)<=F.outpost.r)return{zone:'outpost',color:alt?F.outpost.color:F.outpost.alt};
  if(Math.hypot(cx-F.start.x,cy-F.start.y)<=F.start.r)return{zone:'fieldStart',color:alt?F.start.color:F.start.alt};
  if(f===4){if(Math.abs(cx-21)<=1.3||Math.abs(cy-21)<=1.3||Math.abs(cy-3)<=1.3||Math.abs(cy-39)<=1.3||Math.abs(cx-39)<=1.3)return{zone:'bridge',color:alt?th.bridgeColor:th.bridgeAlt}; // 淺灰大理石窄橋＋南北岸邊步道（連通起點/十字橋/迷宮入口）
   return{zone:'water',color:alt?'#0B3D91':'#082F73'};} // 深藍水域（7-7：不可行走）
  if(f===7){const d=Math.hypot(cx-21,cy-21);if(d>=9&&d<=11)return{zone:'arenaRing',color:((x+y)%2===0)?'#c22e3a':'#f2ead8'}; // 競技場紅白邊界線
   return{zone:'sand',color:alt?th.tileMainColor:th.tileSubColor};}
  if(f===10&&Math.abs(cx-21)<=1.6)return{zone:'carpet',color:alt?th.carpetColor:'#6a1e2e'}; // 暗紅和風地毯
  if(f>=4)return{zone:'theme',color:alt?th.tileMainColor:th.tileSubColor};
  return{zone:'grassland',color:alt?F.grassland.color:F.grassland.alt};}
 if(sc==='LABYRINTH'){const D=SCENE_CONFIG.dungeon;
  if(f===4&&S.map.water&&S.map.water.has(x+','+y))return{zone:'water',color:alt?'#0B3D91':'#082F73'}; // 7-7 水都迷宮水道（不可行走）
  if(S.map.chest&&Math.hypot(cx-S.map.chest.x,cy-S.map.chest.y)<=2.3)return{zone:'treasure',color:alt?D.chest.carpetColor:'#5e1c28'};
  return{zone:'dungeon',color:alt?'#1B1F28':'#171B23'};} // 7-7 全樓層迷宮地板暗炭黑灰
 return{zone:'boss',color:alt?'#ffffff14':'#ffffff08'};}
// 地刺陷阱相位：每 3 秒一週期，紅光預警 0.8 秒後彈出尖刺 0.5 秒
export function trapPhaseAt(trap,time){const T=SCENE_CONFIG.dungeon.trap,cyc=((time+(trap.phase||0))%T.periodSec+T.periodSec)%T.periodSec;
 const warnStart=T.periodSec-T.warnSec;
 if(cyc>=warnStart)return{phase:'warn',cycle:Math.floor((time+(trap.phase||0))/T.periodSec),t:cyc};
 if(cyc<T.spikeSec)return{phase:'spike',cycle:Math.floor((time+(trap.phase||0))/T.periodSec),t:cyc};
 return{phase:'idle',cycle:Math.floor((time+(trap.phase||0))/T.periodSec),t:cyc};}
function scr(x,y){const s=worldToScreen(x,y);return{x:s.x+S.W/2+S.cam.x,y:s.y+S.H/2+S.cam.y};}
function drawLabel(text,cx,cy,color,size){ctx.fillStyle=color||'#fff';ctx.font='bold '+(size||12)+'px sans-serif';ctx.textAlign='center';ctx.fillText(text,cx,cy);ctx.textAlign='left';}
// 場景裝飾（無碰撞、不可互動）：攤位/工坊/熔爐/路燈/花圃/路標/草叢/碎石/斷柱/火把/藍光燈柱
export function drawDecor(d){const c=scr(d.x,d.y),cx=c.x,cy=c.y,t=S.time;
 ctx.save();
 if(d.kind==='stall'||d.kind==='workshop'){const w=d.kind==='workshop'?104:88,h=d.kind==='workshop'?86:70;
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,w/2,15,0,0,7);ctx.fill();
  ctx.fillStyle=d.kind==='workshop'?'#5e4632':'#6e5238';ctx.fillRect(cx-w/2,cy-h,w,h);
  ctx.fillStyle='#4a3826';ctx.fillRect(cx-w/2,cy-h,w*0.16,h);ctx.fillRect(cx+w/2-w*0.16,cy-h,w*0.16,h);
  ctx.fillStyle='#8a6a44';ctx.fillRect(cx-w/2+6,cy-26,w-12,10); // 櫃台
  for(let i=0;i<5;i++){ctx.fillStyle=i%2?d.awning:'#f2ead8';ctx.beginPath();const ax=cx-w/2-6+(w+12)*i/5;ctx.moveTo(ax,cy-h);ctx.lineTo(ax+(w+12)/5,cy-h);ctx.lineTo(ax+(w+12)/5-5,cy-h-22);ctx.lineTo(ax+5,cy-h-22);ctx.closePath();ctx.fill();}
  ctx.fillStyle='#ffd76a';for(let i=0;i<4;i++)ctx.fillRect(cx-w/2+12+i*(w-24)/3,cy-38,7,9); // 櫃台貨品
  if(d.label)drawLabel(d.label,cx,cy-h-32,'#ffe9c4',13);}
 else if(d.kind==='furnace'){const fl=0.75+0.25*Math.sin(t*11+d.x);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,30,11,0,0,7);ctx.fill();
  ctx.fillStyle='#4e4e58';ctx.beginPath();ctx.moveTo(cx-24,cy);ctx.lineTo(cx-16,cy-52);ctx.lineTo(cx+16,cy-52);ctx.lineTo(cx+24,cy);ctx.closePath();ctx.fill();
  ctx.fillStyle='#3a3a44';ctx.fillRect(cx-6,cy-72,12,22);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=26*fl;ctx.shadowColor='#ff6a1e';
  ctx.fillStyle='rgba(255,106,30,'+(0.75*fl)+')';ctx.beginPath();ctx.ellipse(cx,cy-24,13,17*fl,0,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,214,106,'+(0.9*fl)+')';ctx.beginPath();ctx.ellipse(cx,cy-20,7,10*fl,0,0,7);ctx.fill();ctx.restore();}
 else if(d.kind==='lamp'){const fl=0.85+0.15*Math.sin(t*3+d.x*2);
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy-64,2,cx,cy-64,52);g.addColorStop(0,'rgba(255,205,110,'+(0.5*fl)+')');g.addColorStop(1,'rgba(255,205,110,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy-64,52,0,7);ctx.fill();ctx.restore();
  ctx.fillStyle='#2c3444';ctx.fillRect(cx-3,cy-62,6,62);ctx.fillRect(cx-11,cy-4,22,5);
  ctx.fillStyle='#ffd98a';ctx.beginPath();ctx.arc(cx,cy-68,8,0,7);ctx.fill();ctx.strokeStyle='#2c3444';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#2c3444';ctx.beginPath();ctx.moveTo(cx-12,cy-74);ctx.lineTo(cx,cy-88);ctx.lineTo(cx+12,cy-74);ctx.closePath();ctx.fill();}
 else if(d.kind==='flowerbed'){ctx.fillStyle='#3e5e34';ctx.beginPath();ctx.ellipse(cx,cy,34,15,0,0,7);ctx.fill();
  const cols=['#ff8ab0','#ffd76a','#c8a8ff','#ffffff'];for(let i=0;i<9;i++){const a=hash2(d.x*10+i,d.y*10)*6.28,r=hash2(i,d.x+d.y)*24;ctx.fillStyle=cols[i%4];ctx.beginPath();ctx.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r*0.42-4,3.2,0,7);ctx.fill();}}
 else if(d.kind==='building'||d.kind==='lakeHouse'){const w=92,h=64,roof=d.kind==='lakeHouse'?'#5a4632':(S.player.floor>=16?'#7a2434':S.player.floor>=6?'#8a3a2e':'#4a5a7a'),wall=d.kind==='lakeHouse'?'#8a6a44':(S.player.floor>=16?'#f2ead8':S.player.floor>=11?'#dcecf8':'#c8b898');
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,w/2,14,0,0,7);ctx.fill();
  ctx.fillStyle=wall;ctx.fillRect(cx-w/2,cy-h,w,h);
  ctx.fillStyle=roof;ctx.beginPath();ctx.moveTo(cx-w/2-8,cy-h);ctx.lineTo(cx,cy-h-34);ctx.lineTo(cx+w/2+8,cy-h);ctx.closePath();ctx.fill();
  if(d.kind==='lakeHouse'){ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(cx-w/2-8,cy-h);ctx.lineTo(cx,cy-h-34);ctx.lineTo(cx+w/2+8,cy-h);ctx.lineTo(cx+w/2-6,cy-h-6);ctx.lineTo(cx,cy-h-26);ctx.lineTo(cx-w/2+6,cy-h-6);ctx.closePath();ctx.fill();}
  ctx.fillStyle='#ffd98a';for(let i=0;i<3;i++)ctx.fillRect(cx-w/2+14+i*(w-36)/2,cy-h+16,12,14);
  ctx.fillStyle='#4a3826';ctx.fillRect(cx-9,cy-30,18,30);}
 else if(d.kind==='lantern'){const fl=0.85+0.15*Math.sin(t*3+d.x*2);
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy-58,2,cx,cy-58,50);g.addColorStop(0,'rgba(255,90,78,'+(0.5*fl)+')');g.addColorStop(1,'rgba(255,90,78,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy-58,50,0,7);ctx.fill();ctx.restore();
  ctx.fillStyle='#3a2a1e';ctx.fillRect(cx-3,cy-56,6,56);
  ctx.fillStyle='#d63a2e';ctx.beginPath();ctx.ellipse(cx,cy-62,13,16,0,0,7);ctx.fill();
  ctx.strokeStyle='#8a1e14';ctx.lineWidth=1.6;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.ellipse(cx,cy-62,13*Math.abs(Math.cos(i*0.9))+2,16,0,0,7);ctx.stroke();}
  ctx.fillStyle='#ffd76a';ctx.fillRect(cx-6,cy-80,12,5);ctx.fillRect(cx-6,cy-49,12,5);}
 else if(d.kind==='crystalLamp'){const fl=0.85+0.15*Math.sin(t*2.6+d.x);
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy-60,2,cx,cy-60,54);g.addColorStop(0,'rgba(120,210,255,'+(0.5*fl)+')');g.addColorStop(1,'rgba(120,210,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy-60,54,0,7);ctx.fill();ctx.restore();
  ctx.fillStyle='#5a6a82';ctx.fillRect(cx-4,cy-46,8,46);ctx.fillRect(cx-11,cy-5,22,5);
  ctx.fillStyle='#9fe4ff';ctx.beginPath();ctx.moveTo(cx,cy-84);ctx.lineTo(cx+11,cy-58);ctx.lineTo(cx,cy-46);ctx.lineTo(cx-11,cy-58);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#dff6ff';ctx.lineWidth=1.6;ctx.stroke();}
 else if(d.kind==='goldPillar'){
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(cx,cy,24,9,0,0,7);ctx.fill();
  ctx.fillStyle='#d8b45e';ctx.fillRect(cx-11,cy-86,22,86);
  ctx.fillStyle='#b8923e';ctx.fillRect(cx+2,cy-86,9,86);
  ctx.fillStyle='#f2d98a';ctx.fillRect(cx-16,cy-94,32,10);ctx.fillRect(cx-16,cy-8,32,8);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=18;ctx.shadowColor='#ffd76a';ctx.fillStyle='rgba(255,215,106,.85)';ctx.beginPath();ctx.arc(cx,cy-102,7,0,7);ctx.fill();ctx.restore();}
 else if(d.kind==='signpost'){ctx.fillStyle='#6e5238';ctx.fillRect(cx-3,cy-52,6,52);
  ctx.fillStyle='#8a6a44';ctx.fillRect(cx-4,cy-56,52,15);ctx.strokeStyle='#4a3826';ctx.strokeRect(cx-4,cy-56,52,15);
  drawLabel(d.label||'路標',cx+22,cy-44,'#fff2d8',11);}
 else if(d.kind==='grass'){ctx.strokeStyle='#4caf6e';ctx.lineWidth=2;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(cx+i*4,cy);ctx.quadraticCurveTo(cx+i*5,cy-12,cx+i*7,cy-17-Math.abs(i)*2);ctx.stroke();}}
 else if(d.kind==='flower'){ctx.strokeStyle='#4caf6e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx,cy-11);ctx.stroke();
  ctx.fillStyle=d.color||'#ff8ab0';for(let i=0;i<5;i++){const a=i/5*6.28;ctx.beginPath();ctx.arc(cx+Math.cos(a)*4.5,cy-14+Math.sin(a)*4.5,3.4,0,7);ctx.fill();}
  ctx.fillStyle='#ffd76a';ctx.beginPath();ctx.arc(cx,cy-14,2.8,0,7);ctx.fill();}
 else if(d.kind==='rubble'){ctx.fillStyle='#7a7a86';for(let i=0;i<4;i++){const rx=cx+(hash2(d.x+i,d.y)-0.5)*30,ry=cy+(hash2(d.y,d.x+i)-0.5)*10;ctx.beginPath();ctx.ellipse(rx,ry,5+hash2(i,d.x)*6,3.5,0,0,7);ctx.fill();}}
 else if(d.kind==='brokenPillar'){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(cx,cy,22,8,0,0,7);ctx.fill();
  ctx.fillStyle='#6a6a78';ctx.fillRect(cx-11,cy-44,22,44);ctx.fillStyle='#55555f';ctx.fillRect(cx+3,cy-44,8,44);
  ctx.fillStyle='#7d7d8c';ctx.beginPath();ctx.moveTo(cx-11,cy-44);ctx.lineTo(cx-3,cy-54);ctx.lineTo(cx+6,cy-46);ctx.lineTo(cx+11,cy-52);ctx.lineTo(cx+11,cy-44);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.moveTo(cx-6,cy-40);ctx.lineTo(cx+2,cy-22);ctx.lineTo(cx-4,cy-6);ctx.stroke();}
 else if(d.kind==='torch'){const fl=0.8+0.2*Math.sin(t*13+d.x*3+d.y);
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy-46,2,cx,cy-46,58);g.addColorStop(0,'rgba(255,150,50,'+(0.42*fl)+')');g.addColorStop(1,'rgba(255,150,50,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy-46,58,0,7);ctx.fill();ctx.restore();
  ctx.strokeStyle='#5e4632';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx,cy-14);ctx.lineTo(cx,cy-40);ctx.stroke();
  ctx.fillStyle='#ff8a2e';ctx.beginPath();ctx.ellipse(cx,cy-50,7,13*fl,0,0,7);ctx.fill();
  ctx.fillStyle='#ffd76a';ctx.beginPath();ctx.ellipse(cx,cy-47,3.6,7*fl,0,0,7);ctx.fill();}
 else if(d.kind==='blueLamp'){const fl=0.85+0.15*Math.sin(t*2.6+d.x);
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy-52,2,cx,cy-52,50);g.addColorStop(0,'rgba(90,200,255,'+(0.45*fl)+')');g.addColorStop(1,'rgba(90,200,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy-52,50,0,7);ctx.fill();ctx.restore();
  ctx.fillStyle='#3a4258';ctx.fillRect(cx-5,cy-48,10,48);ctx.fillRect(cx-12,cy-6,24,6);
  ctx.fillStyle='#9fe4ff';ctx.beginPath();ctx.arc(cx,cy-56,8,0,7);ctx.fill();}
 else if(d.kind==='gondola'){const bob=Math.sin(t*1.8+d.x*2)*3; // 隨水波上下浮動的貢多拉小船
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(cx,cy+4,42,10,0,0,7);ctx.fill();
  ctx.fillStyle='#2a2a34';ctx.beginPath();ctx.moveTo(cx-44,cy-6+bob);ctx.quadraticCurveTo(cx,cy+12+bob,cx+44,cy-6+bob);ctx.lineTo(cx+34,cy-14+bob);ctx.quadraticCurveTo(cx,cy+2+bob,cx-34,cy-14+bob);ctx.closePath();ctx.fill();
  ctx.fillStyle='#c22e3a';ctx.fillRect(cx-16,cy-18+bob,32,9);
  ctx.strokeStyle='#8a6a44';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx+30,cy-14+bob);ctx.lineTo(cx+38,cy+8+bob);ctx.stroke();
  ctx.fillStyle='#ffd76a';ctx.beginPath();ctx.arc(cx-40,cy-16+bob,4,0,7);ctx.fill();
  if(d.label)drawLabel(d.label,cx,cy-34+bob,'#bfe8ff',12);}
 else if(d.kind==='flagAltar'){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,40,14,0,0,7);ctx.fill();
  ctx.fillStyle='#5a506e';ctx.fillRect(cx-30,cy-20,60,20);ctx.fillStyle='#6e6284';ctx.fillRect(cx-22,cy-34,44,14);
  ctx.strokeStyle='#3a3448';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx,cy-34);ctx.lineTo(cx,cy-108);ctx.stroke();
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=18;ctx.shadowColor='#5a8aff';
  ctx.fillStyle='#2e5ad6';const wv=Math.sin(t*3.2)*5;ctx.beginPath();ctx.moveTo(cx,cy-108);ctx.quadraticCurveTo(cx+24,cy-102+wv,cx+46,cy-96+wv);ctx.quadraticCurveTo(cx+24,cy-88+wv,cx,cy-84);ctx.closePath();ctx.fill();ctx.restore();
  ctx.fillStyle='#ffd76a';ctx.beginPath();ctx.arc(cx,cy-112,5,0,7);ctx.fill();
  if(d.label)drawLabel(d.label,cx,cy-128,'#bcd2ff',13);}
 else if(d.kind==='brokenColumn'){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(cx,cy,30,10,0,0,7);ctx.fill();
  ctx.save();ctx.translate(cx,cy-6);ctx.rotate(0.5);ctx.fillStyle='#6e6284';ctx.fillRect(-13,-58,26,58);ctx.fillStyle='#574e6e';ctx.fillRect(4,-58,9,58);
  ctx.strokeStyle='rgba(0,0,0,.45)';for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-13,-46+i*13);ctx.lineTo(13,-46+i*13);ctx.stroke();}ctx.restore();
  ctx.fillStyle='#7d7296';ctx.beginPath();ctx.ellipse(cx+22,cy-2,13,6,0.3,0,7);ctx.fill();}
 else if(d.kind==='gearFloor'){drawGear(cx,cy,26,t*0.45+d.x,'rgba(255,200,90,.9)');drawGear(cx+30,cy+8,15,-t*0.7+d.y,'rgba(200,150,60,.8)');}
 else if(d.kind==='weaponRack'){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(cx,cy,36,11,0,0,7);ctx.fill();
  ctx.fillStyle='#5e4632';ctx.fillRect(cx-32,cy-46,7,46);ctx.fillRect(cx+25,cy-46,7,46);ctx.fillRect(cx-34,cy-50,68,7);ctx.fillRect(cx-34,cy-14,68,6);
  for(let i=0;i<4;i++){const wx=cx-20+i*13;ctx.strokeStyle=i%2?'#c8ccd8':'#e8c98a';ctx.lineWidth=3.4;
   ctx.beginPath();ctx.moveTo(wx,cy-8);ctx.lineTo(wx+(i%2?5:-5),cy-44);ctx.stroke();
   ctx.fillStyle='#8a6a44';ctx.fillRect(wx-4,cy-16,8,4);}
  if(d.label)drawLabel(d.label,cx,cy-62,'#ffe9c4',12);}
 else if(d.kind==='iceCrystal'){const pu=0.75+0.25*Math.sin(t*2+d.x);
  ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy-40,2,cx,cy-40,54);
  g.addColorStop(0,'rgba(160,225,255,'+(0.4*pu)+')');g.addColorStop(1,'rgba(160,225,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy-40,54,0,7);ctx.fill();ctx.restore();
  ctx.globalAlpha=0.78;ctx.fillStyle='#a8dcf8';ctx.beginPath();ctx.moveTo(cx-15,cy);ctx.lineTo(cx-5,cy-78);ctx.lineTo(cx+4,cy-96);ctx.lineTo(cx+15,cy);ctx.closePath();ctx.fill();
  ctx.globalAlpha=0.55;ctx.fillStyle='#e8f8ff';ctx.beginPath();ctx.moveTo(cx-5,cy);ctx.lineTo(cx-5,cy-78);ctx.lineTo(cx+4,cy-96);ctx.lineTo(cx+6,cy);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(cx-5,cy-78);ctx.lineTo(cx+4,cy-96);ctx.lineTo(cx+15,cy);ctx.stroke();}
 else if(d.kind==='twinSwords'){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,38,13,0,0,7);ctx.fill();
  ctx.fillStyle='#4a5a4e';ctx.beginPath();ctx.moveTo(cx-26,cy);ctx.lineTo(cx-18,cy-52);ctx.lineTo(cx+18,cy-52);ctx.lineTo(cx+26,cy);ctx.closePath();ctx.fill();
  ctx.fillStyle='#3a4a3e';ctx.fillRect(cx-18,cy-52,36,8);
  for(const[dx,col]of[[-11,'#16161e'],[11,'#f4f8ff']]){ctx.strokeStyle=col;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx+dx,cy-46);ctx.lineTo(cx+dx*1.5,cy-102);ctx.stroke();
   ctx.strokeStyle='#ffd76a';ctx.lineWidth=3.4;ctx.beginPath();ctx.moveTo(cx+dx-8,cy-52);ctx.lineTo(cx+dx+8,cy-52);ctx.stroke();
   ctx.fillStyle='#ffd76a';ctx.beginPath();ctx.arc(cx+dx,cy-42,3.6,0,7);ctx.fill();}
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,215,106,.6)';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(cx,cy-4,34,12,0,0,7);ctx.stroke();ctx.restore();
  if(d.label)drawLabel(d.label,cx,cy-122,'#d8ffd8',13);}
 else if(d.kind==='torii'){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,64,16,0,0,7);ctx.fill();
  for(const side of[-1,1]){ctx.fillStyle='#c22e2e';ctx.fillRect(cx+side*44-8,cy-118,16,118);ctx.fillStyle='#9e2222';ctx.fillRect(cx+side*44+2,cy-118,6,118);
   ctx.fillStyle='#3a3a44';ctx.fillRect(cx+side*44-11,cy-10,22,10);}
  ctx.fillStyle='#d63a3a';ctx.beginPath();ctx.moveTo(cx-72,cy-132);ctx.quadraticCurveTo(cx,cy-146,cx+72,cy-132);ctx.lineTo(cx+68,cy-118);ctx.quadraticCurveTo(cx,cy-130,cx-68,cy-118);ctx.closePath();ctx.fill();
  ctx.fillStyle='#c22e2e';ctx.fillRect(cx-56,cy-104,112,11);ctx.fillRect(cx-5,cy-118,10,34);
  if(d.label)drawLabel(d.label,cx,cy-158,'#ffd8d8',13);}
 else if(d.kind==='sakuraTree'){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(cx,cy,40,13,0,0,7);ctx.fill();
  ctx.strokeStyle='#4a3428';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(cx,cy);ctx.quadraticCurveTo(cx-6,cy-44,cx-16,cy-70);ctx.stroke();
  ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(cx-8,cy-48);ctx.quadraticCurveTo(cx+14,cy-62,cx+28,cy-78);ctx.stroke();
  const cols=['#ffb8d8','#ff9ec8','#ffd8e8','#ff8ab8'];
  for(let i=0;i<14;i++){const a=hash2(d.x*7+i,d.y*3)*6.28,r=14+hash2(i,d.x)*38;
   ctx.fillStyle=cols[i%4];ctx.globalAlpha=0.92;ctx.beginPath();ctx.arc(cx+Math.cos(a)*r,cy-92+Math.sin(a)*r*0.45,15+hash2(i*3,d.y)*10,0,7);ctx.fill();}
  ctx.globalAlpha=1;}
 else if(d.kind==='canyonTotem'){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,34,12,0,0,7);ctx.fill();
  ctx.fillStyle='#7a5c38';ctx.fillRect(cx-13,cy-118,26,118);ctx.fillStyle='#8a6a44';ctx.fillRect(cx-13,cy-118,9,118);
  ctx.fillStyle='#c22e3a';ctx.fillRect(cx-13,cy-96,26,12);ctx.fillRect(cx-13,cy-58,26,12);
  for(const side of[-1,1]){ctx.strokeStyle='#d8dde8';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx+side*12,cy-104);ctx.lineTo(cx+side*42,cy-132);ctx.stroke();
   ctx.fillStyle='#aeb8cc';ctx.beginPath();ctx.moveTo(cx+side*42,cy-146);ctx.quadraticCurveTo(cx+side*64,cy-126,cx+side*42,cy-106);ctx.quadraticCurveTo(cx+side*34,cy-126,cx+side*42,cy-146);ctx.fill();}
  if(d.label)drawLabel(d.label,cx,cy-160,'#ffe9c4',13);}
 else if(d.kind==='elfTree'){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,42,14,0,0,7);ctx.fill();
  ctx.strokeStyle='#4a3826';ctx.lineWidth=17;ctx.beginPath();ctx.moveTo(cx,cy);ctx.quadraticCurveTo(cx-8,cy-58,cx-4,cy-96);ctx.stroke();
  ctx.lineWidth=8;for(const[dx,dy]of[[-42,-122],[36,-128],[0,-142]]){ctx.beginPath();ctx.moveTo(cx-4,cy-88);ctx.quadraticCurveTo(cx+dx/2,cy-108,cx+dx,cy+dy);ctx.stroke();}
  const cols=['#2e7d5b','#3da06e','#57c88a','#8ae8b8'];for(let i=0;i<16;i++){const a=hash2(d.x*7+i,d.y*3)*6.28,r=16+hash2(i,d.x)*46;
   ctx.fillStyle=cols[i%4];ctx.globalAlpha=0.92;ctx.beginPath();ctx.arc(cx+Math.cos(a)*r,cy-128+Math.sin(a)*r*0.42,17+hash2(i*3,d.y)*11,0,7);ctx.fill();}
  ctx.globalAlpha=1;ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=18;ctx.shadowColor='#8ae8b8';ctx.fillStyle='#d8ffe8';ctx.beginPath();ctx.arc(cx,cy-72,6,0,7);ctx.fill();ctx.restore();
  if(d.label)drawLabel(d.label,cx,cy-178,'#d8ffe8',13);}
 else if(d.kind==='gearTower'){ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(cx,cy,42,14,0,0,7);ctx.fill();
  ctx.fillStyle='#5e4e2e';ctx.beginPath();ctx.moveTo(cx-30,cy);ctx.lineTo(cx-18,cy-104);ctx.lineTo(cx+18,cy-104);ctx.lineTo(cx+30,cy);ctx.closePath();ctx.fill();
  ctx.fillStyle='#8a6a34';ctx.fillRect(cx-24,cy-118,48,16);
  drawGear(cx,cy-72,27,t*0.5+d.x,'rgba(255,200,90,.95)');drawGear(cx+24,cy-38,16,-t*0.75+d.y,'rgba(200,150,60,.9)');
  ctx.strokeStyle='#a86a3a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(cx-26,cy-18);ctx.lineTo(cx-38,cy-86);ctx.stroke();
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=16;ctx.shadowColor='#ff4a2e';ctx.fillStyle='rgba(255,74,46,.9)';ctx.beginPath();ctx.arc(cx-38,cy-90,6,0,7);ctx.fill();ctx.restore();
  if(d.label)drawLabel(d.label,cx,cy-134,'#ffe9a8',13);}
 else if(d.kind==='steamPipe'){const fl=0.7+0.3*Math.sin(t*6+d.x*3);
  ctx.strokeStyle='#8a6a34';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(cx-20,cy-58);ctx.lineTo(cx+20,cy-58);ctx.stroke();
  ctx.strokeStyle='#5e4a24';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-20,cy-62);ctx.lineTo(cx+20,cy-62);ctx.stroke();
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=16*fl;ctx.shadowColor='#ff4a2e';
  ctx.fillStyle='rgba(255,74,46,'+(0.85*fl)+')';ctx.beginPath();ctx.arc(cx,cy-58,6,0,7);ctx.fill();ctx.restore();
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(cx+16,cy-72-Math.sin(t*4+d.y)*3,7,4.4,0,0,7);ctx.fill();}
 ctx.restore();}
// 訓練木樁：受擊搖晃（wobbleT），HP 永遠不死（邏輯在 gameplay hitDummy）
export function drawDummy(p){const c=scr(p.x,p.y),wob=(p.wobbleT>0)?Math.sin(S.time*34)*0.16*Math.min(1,p.wobbleT/0.45):0;
 ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(c.x,c.y,24,10,0,0,7);ctx.fill();
 ctx.translate(c.x,c.y);ctx.rotate(wob);
 ctx.fillStyle='#6e5238';ctx.fillRect(-4,-58,8,58);
 ctx.fillStyle='#8a6a44';ctx.fillRect(-26,-50,52,9); // 橫臂
 ctx.fillStyle='#c9a86a';ctx.beginPath();ctx.ellipse(0,-34,15,21,0,0,7);ctx.fill(); // 稻草身
 ctx.strokeStyle='#a8843e';ctx.lineWidth=2;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*6,-52);ctx.lineTo(i*6,-16);ctx.stroke();}
 ctx.strokeStyle='#8e2e3a';ctx.beginPath();ctx.ellipse(0,-34,8,11,0,0,7);ctx.stroke(); // 靶心圈
 ctx.fillStyle='#8e2e3a';ctx.beginPath();ctx.arc(0,-34,3,0,7);ctx.fill();
 ctx.restore();drawLabel('訓練木樁',c.x,c.y-70,'#ffe9c4',12);}
// 迷宮入口：幽紫微光向下石階地窖大門
export function drawDungeonEntrance(p){const c=scr(p.x,p.y),cx=c.x,cy=c.y,fl=0.8+0.2*Math.sin(S.time*2.8);
 ctx.save();ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(cx,cy,46,20,0,0,7);ctx.fill();
 ctx.fillStyle='#3c3c4c';ctx.fillRect(cx-40,cy-64,14,64);ctx.fillRect(cx+26,cy-64,14,64);
 ctx.fillStyle='#4c4c60';ctx.fillRect(cx-46,cy-78,92,16);
 ctx.fillStyle='#14101f';ctx.fillRect(cx-26,cy-62,52,62);
 for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#2c2440':'#241c36';ctx.fillRect(cx-24+i*2,cy-14-i*12,48-i*4,9);} // 向下石階
 ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy-30,2,cx,cy-30,58);g.addColorStop(0,'rgba(168,110,255,'+(0.4*fl)+')');g.addColorStop(1,'rgba(168,110,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy-30,58,0,7);ctx.fill();
 ctx.strokeStyle='rgba(199,141,255,.9)';ctx.lineWidth=2.5;ctx.shadowBlur=14;ctx.shadowColor='#a86eff';ctx.strokeRect(cx-26,cy-62,52,62);ctx.restore();
 drawLabel(p.label,cx,cy-92,'#e2ccff',13);ctx.restore();}
// 回城傳送陣：石板圓台＋藍光法陣
export function drawReturnCircle(p){const c=scr(p.x,p.y),cx=c.x,cy=c.y;
 ctx.save();ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(cx,cy,52,24,0,0,7);ctx.fill();
 ctx.fillStyle='#8b95ab';ctx.beginPath();ctx.ellipse(cx,cy-4,50,23,0,0,7);ctx.fill();
 ctx.fillStyle='#a7b1c4';ctx.beginPath();ctx.ellipse(cx,cy-7,42,19,0,0,7);ctx.fill();
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(80,210,255,.9)';ctx.lineWidth=2.5;ctx.shadowBlur=12;ctx.shadowColor='#50d2ff';
 ctx.beginPath();ctx.ellipse(cx,cy-8,32,15,0,0,7);ctx.stroke();
 ctx.beginPath();ctx.ellipse(cx,cy-8,20,9.5,S.time*1.4,0,Math.PI*1.5);ctx.stroke();ctx.restore();
 drawLabel(p.label,cx,cy-44,'#cfeaff',13);ctx.restore();}
// 撤退石階（迷宮玄關）：向上石階
export function drawExitStairs(p){const c=scr(p.x,p.y),cx=c.x,cy=c.y;
 ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy,42,18,0,0,7);ctx.fill();
 for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#55556a':'#62627a';ctx.fillRect(cx-30+i*3,cy-8-i*11,60-i*6,10);}
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(120,220,255,.75)';ctx.lineWidth=2;ctx.shadowBlur=10;ctx.shadowColor='#78dcff';
 ctx.beginPath();ctx.ellipse(cx,cy-4,38,17,0,0,7);ctx.stroke();ctx.restore();
 drawLabel(p.label,cx,cy-64,'#cfeaff',13);ctx.restore();}
// 寶藏室金邊寶箱（發光）
export function drawTreasureChest(ch){const c=scr(ch.x,ch.y),cx=c.x,cy=c.y,fl=0.8+0.2*Math.sin(S.time*3.4);
 ctx.save();ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(cx,cy,30,12,0,0,7);ctx.fill();
 ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx,cy-22,2,cx,cy-22,52);g.addColorStop(0,'rgba(255,215,106,'+(0.42*fl)+')');g.addColorStop(1,'rgba(255,215,106,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy-22,52,0,7);ctx.fill();ctx.restore();
 const _chImg=SpriteAssets.getProp(ch.opened?'chest_open':'chest_closed');
 if(_chImg){ctx.drawImage(_chImg,cx-32,cy-64,64,64);drawLabel(ch.opened?'寶箱（已開啟）':'寶箱（E）',cx,cy-72,'#ffe9a8',13);ctx.restore();return;}
 ctx.fillStyle='#6e4a22';ctx.fillRect(cx-24,cy-30,48,30);
 ctx.fillStyle='#7d5628';ctx.beginPath();ctx.moveTo(cx-24,cy-30);ctx.quadraticCurveTo(cx,cy-52,cx+24,cy-30);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#ffd76a';ctx.lineWidth=3;ctx.shadowBlur=10;ctx.shadowColor='#ffd76a';ctx.strokeRect(cx-24,cy-30,48,30);
 ctx.beginPath();ctx.moveTo(cx-24,cy-30);ctx.quadraticCurveTo(cx,cy-52,cx+24,cy-30);ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle='#ffd76a';ctx.fillRect(cx-4,cy-34,8,14);ctx.fillStyle='#8a6a1e';ctx.beginPath();ctx.arc(cx,cy-26,3,0,7);ctx.fill();
 drawLabel('寶箱（E）',cx,cy-62,'#ffe9a8',13);ctx.restore();}
// 領主前哨大門：雙倍寬青銅符文雙開大門＋暗紅鬼火火盆
export function drawBossGate(bd){const c=scr(bd.x,bd.y),cx=c.x,cy=c.y;
 ctx.save();ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(cx,cy,78,28,0,0,7);ctx.fill();
 for(const side of[-1,1]){const dx=cx+side*31;
  ctx.fillStyle=side<0?'#6e5a34':'#7d683c';ctx.fillRect(dx-30,cy-118,60,118);
  ctx.strokeStyle='#3e3220';ctx.lineWidth=3;ctx.strokeRect(dx-30,cy-118,60,118);
  ctx.strokeStyle='rgba(255,190,90,.65)';ctx.lineWidth=2;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(dx,cy-92+i*34,13,0,7);ctx.stroke();
   ctx.beginPath();ctx.moveTo(dx-9,cy-92+i*34);ctx.lineTo(dx+9,cy-92+i*34);ctx.moveTo(dx,cy-101+i*34);ctx.lineTo(dx,cy-83+i*34);ctx.stroke();} // 符文
  ctx.fillStyle='#c9932e';ctx.beginPath();ctx.arc(cx+side*7,cy-58,6,0,7);ctx.fill();} // 門環
 ctx.fillStyle='#4c3f26';ctx.fillRect(cx-70,cy-134,140,18);
 ctx.strokeStyle='rgba(255,120,80,.8)';ctx.lineWidth=2;ctx.shadowBlur=12;ctx.shadowColor='#ff5c3a';ctx.strokeRect(cx-70,cy-134,140,18);ctx.shadowBlur=0;
 for(const side of[-1,1]){const bx=cx+side*82,fl=0.8+0.2*Math.sin(S.time*9+side*2); // 鬼火火盆
  ctx.fillStyle='#3a3a44';ctx.fillRect(bx-4,cy-30,8,30);ctx.beginPath();ctx.ellipse(bx,cy-32,15,6,0,0,7);ctx.fill();
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowBlur=22*fl;ctx.shadowColor='#c22e3a';
  ctx.fillStyle='rgba(194,46,58,'+(0.85*fl)+')';ctx.beginPath();ctx.ellipse(bx,cy-46,10,17*fl,0,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,150,90,'+(0.9*fl)+')';ctx.beginPath();ctx.ellipse(bx,cy-42,5.5,10*fl,0,0,7);ctx.fill();ctx.restore();}
 drawLabel(SCENE_CONFIG.dungeon.bossGate.label,cx,cy-150,'#ffd9a8',14);ctx.restore();}


export function draw(){if(canvas.width!==Math.round(innerWidth)||canvas.height!==Math.round(innerHeight))resize(); // 8-6 每幀自癒尺寸（旋轉/分割視窗漏 resize 事件時）
 ctx.fillStyle=S.player.scene==='TOWN'?'#16233f':S.player.scene==='BOSS'?'#1e1226':floorTheme().fieldBgColor;
 ctx.fillRect(0,0,S.W,S.H);
 const _focus=(S.guideActive&&S.camFocus)?S.camFocus:S.player;const ps=worldToScreen(_focus.x,_focus.y);S.cam.x+=(-ps.x-S.cam.x)*0.08;S.cam.y+=(-ps.y-S.cam.y)*0.08;
 const shx=S.shake>0?(Math.random()-0.5)*10:0,shy=S.shake>0?(Math.random()-0.5)*10:0;ctx.save();ctx.translate(shx,shy);
 // 6-7 Frustum Culling：螢幕空間剔除＋Margin 350px（修復走下方時上方地板變黑斷層）
 {const _vb=visibleTileBounds();for(let y=_vb.y0;y<=_vb.y1;y++)for(let x=_vb.x0;x<=_vb.x1;x++){if(!inCullView(x+.5,y+.5))continue;
  const wall=S.map.walls&&S.map.walls[y][x]===1;
  if(wall){drawTile(x+.5,y+.5,S.player.scene==='LABYRINTH'?'#6E7A94':'#2c2c3e');
   if(S.player.scene==='LABYRINTH'){const _wc=scr(x+.5,y+.5);ctx.save();ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(_wc.x-CONFIG.TILE_W/2,_wc.y);ctx.lineTo(_wc.x,_wc.y-CONFIG.TILE_H/2);ctx.lineTo(_wc.x+CONFIG.TILE_W/2,_wc.y);ctx.stroke();ctx.restore();} // 7-7 牆壁亮白頂部高光
   if(S.player.scene==='LABYRINTH'&&S.player.floor===10){const c0=scr(x+.5,y+.5);ctx.save();ctx.strokeStyle='rgba(60,40,24,.8)';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(c0.x-22,c0.y-6);ctx.lineTo(c0.x+22,c0.y-6);ctx.moveTo(c0.x-11,c0.y-13);ctx.lineTo(c0.x-11,c0.y+6);ctx.moveTo(c0.x+11,c0.y-13);ctx.lineTo(c0.x+11,c0.y+6);ctx.stroke();ctx.restore();} // 日式木格紙拉門
   else if(S.player.scene==='LABYRINTH'&&S.player.floor===7){const c0=scr(x+.5,y+.5);ctx.save();ctx.strokeStyle='rgba(20,14,12,.75)';ctx.lineWidth=2.2;
    for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(c0.x+i*13,c0.y-13);ctx.lineTo(c0.x+i*13,c0.y+9);ctx.stroke();}ctx.restore();}} // 鐵柵欄地牢
   else{const zn=sceneZoneAt(x,y);
    if(S.player.scene==='LABYRINTH'){drawTile(x+.5,y+.5,zn.color); // 迷宮主題石磚（不用貼圖）＋裂紋碎石
     const hc=hash2(x,y);if(hc<0.22){const c0=scr(x+.5,y+.5);ctx.save();ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(c0.x-14,c0.y-3);ctx.lineTo(c0.x-3,c0.y+2);ctx.lineTo(c0.x+8,c0.y-2);ctx.lineTo(c0.x+16,c0.y+4);ctx.stroke();ctx.restore();}
     else if(hc>0.86){const c0=scr(x+.5,y+.5);ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.ellipse(c0.x+8,c0.y+3,6,3,0,0,7);ctx.fill();}
     drawThemeTileDetail(x,y,zn.zone);}
    else{drawFloorTile(x+.5,y+.5,zn.color); // 1~3 層貼圖為底＋分區色罩（城鎮/野外分區可辨）
     if(S.player.scene==='TOWN'||S.player.scene==='FIELD'){ctx.save();ctx.globalAlpha=S.player.floor>=4&&S.player.scene==='FIELD'?0.85:0.42;drawTile(x+.5,y+.5,zn.color);ctx.restore();}
     if(S.player.scene==='FIELD')drawThemeTileDetail(x,y,zn.zone);}}}}
 const drawables=[];
 for(const d of S.groundDrops)if(d.scene===S.player.scene&&d.floor===S.player.floor)drawables.push({x:d.x,y:d.y,d:d.x+d.y-0.1,fn:()=>{const s=worldToScreen(d.x,d.y);drawGroundDrop(d,s.x+S.W/2+S.cam.x,s.y+S.H/2+S.cam.y);}});
 for(const p of S.map.pillars)drawables.push({x:p.x,y:p.y,d:p.x+p.y,fn:()=>drawPillar(p)});
 for(const d of(S.map.decor||[]))drawables.push({x:d.x,y:d.y,d:d.x+d.y-0.05,fn:()=>drawDecor(d)});
 for(const tr of(S.map.traps||[]))drawables.push({x:tr.x,y:tr.y,d:tr.x+tr.y-0.2,fn:()=>{const c0=scr(tr.x,tr.y),ph=trapPhaseAt(tr,S.time);ctx.save();
   ctx.fillStyle='#3f3f4e';ctx.beginPath();ctx.ellipse(c0.x,c0.y,27,13,0,0,7);ctx.fill();
   ctx.fillStyle='#17171f';for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){ctx.beginPath();ctx.arc(c0.x+i*13,c0.y+j*6,2.6,0,7);ctx.fill();} // 多孔石板
   if(ph.phase==='warn'){ctx.globalAlpha=0.45+0.4*Math.abs(Math.sin(S.time*10));ctx.fillStyle='#ff2e2e';ctx.beginPath();ctx.ellipse(c0.x,c0.y,29,14,0,0,7);ctx.fill();ctx.globalAlpha=1;drawLabel('⚠',c0.x,c0.y-22,'#ff6a6a',16);}
   if(ph.phase==='spike'){ctx.fillStyle='#c8ccd8';for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const sx=c0.x+i*13,sy=c0.y+j*6;ctx.beginPath();ctx.moveTo(sx-4,sy);ctx.lineTo(sx,sy-26);ctx.lineTo(sx+4,sy);ctx.closePath();ctx.fill();}}
   ctx.restore();}});
 for(const p of(S.map.landmarks||[]))if(p.kind==='landmark')drawables.push({x:p.x,y:p.y,d:p.x+p.y,fn:()=>drawLandmark(p)}); // 6-8 地標加入 Y-Sorting
 for(const p of S.map.props)drawables.push({x:p.x,y:p.y,d:p.x+p.y,fn:()=>{if(p.kind==='portal'){drawLandmark(p);}else if(p.kind==='dummy'){drawDummy(p);}else if(p.kind==='lab'){drawDungeonEntrance(p);}else if(p.kind==='town'){drawReturnCircle(p);}else if(p.kind==='field'){drawExitStairs(p);}else if(p.kind==='exit'){drawExitPortal(p);}else drawNpcProp(p);
  if(p.questMark){const s=worldToScreen(p.x,p.y),mx=s.x+S.W/2+S.cam.x;const _big=p.questMark==='!'||(p.kind==='forge'&&p.questMark==='?');const _rm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;const my=s.y+S.H/2+S.cam.y-(_big?104:92)+(_rm?0:Math.sin(S.time*5)*(_big?6:4));ctx.save();ctx.font='bold '+(_big?34:24)+'px sans-serif';ctx.textAlign='center';ctx.shadowBlur=12;const mc=_big?'#FFD700':p.questMark==='★'?'#3ddc5a':'#9aa4b2';ctx.shadowColor=mc;ctx.fillStyle=mc;ctx.strokeStyle='#1a1206';ctx.lineWidth=_big?6:4;ctx.lineJoin='round';if(p.questMark==='!')ctx.globalAlpha=0.55+0.45*Math.abs(Math.sin(S.time*4));ctx.strokeText(p.questMark,mx,my);ctx.fillText(p.questMark,mx,my);ctx.restore();ctx.textAlign='left';} // 9-1-1：可接任務!放大1.42x(24→34px)高對比深描邊+晃動；任務目標鍛造師克勞德(kind=forge,questMark由updateQuestMarkers嚴格targetType/targetId/floor/scene比對掛上,portal永不掛)頭頂亮黃? #FFD700深描邊放大晃動；標記上移至-104避開NPC(E)標籤；prefers-reduced-motion停晃動
  if(S.guideActive&&S.guideTargetKind&&p.kind===S.guideTargetKind){const s=worldToScreen(p.x,p.y),gx=s.x+S.W/2+S.cam.x,gy=s.y+S.H/2+S.cam.y;ctx.save();ctx.globalAlpha=0.45+0.4*Math.sin(S.time*7);ctx.shadowBlur=26;ctx.shadowColor='#ffd76a';ctx.strokeStyle='#ffd76a';ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(gx,gy,34,17,0,0,7);ctx.stroke();ctx.fillStyle='#ffd76a';ctx.font='bold 26px sans-serif';ctx.textAlign='center';ctx.fillText('▼',gx,gy-74+Math.sin(S.time*5)*6);ctx.restore();ctx.textAlign='left';}}});
 if(S.map.chest&&!S.map.chest.opened)drawables.push({x:S.map.chest.x,y:S.map.chest.y,d:S.map.chest.x+S.map.chest.y,fn:()=>drawTreasureChest(S.map.chest)});
 if(S.map.bossDoor)drawables.push({x:S.map.bossDoor.x,y:S.map.bossDoor.y,d:S.map.bossDoor.x+S.map.bossDoor.y,fn:()=>drawBossGate(S.map.bossDoor)});
 for(const m of S.monsters)if(m.hp>0)drawables.push({x:m.x,y:m.y,d:m.x+m.y,fn:()=>{drawEntity(m,m.cfg.color,m.isBoss?33:m.cfg.isElite?20:15,m.cfg.name+(m.enraged?'【狂暴】':''),false);
   const s=worldToScreen(m.x,m.y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y-58,p=m.hp/m.cfg.stats.maxHp;
   ctx.fillStyle='#000a';ctx.fillRect(cx-26,cy,52,6);ctx.fillStyle=hpColor(p);ctx.fillRect(cx-26,cy,52*clamp(p,0,1),6);}});
 if(S.partner)drawables.push({d:S.partner.x+S.partner.y,fn:()=>drawEntity(S.partner,S.partner.down?'#888':CHARACTER_ROSTER[S.partner.id].color,15,CHARACTER_ROSTER[S.partner.id].name+(S.partner.down?'（力竭）':' 搭檔'),false)});
 drawables.push({d:S.player.x+S.player.y,fn:()=>drawEntity(S.player,S.player.dead?'#7bc4ff':'#2e2e3e',16,'Lv'+S.player.level+' 你',true)});
 for(const tr of S.sprintTrail){const s=worldToScreen(tr.x,tr.y);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,0.55*(1-tr.t/0.45));ctx.shadowBlur=14;ctx.shadowColor='#29B6F6';ctx.fillStyle='#4dd0e1';ctx.beginPath();ctx.ellipse(s.x+S.W/2+S.cam.x,s.y+S.H/2+S.cam.y+6,20,8,0,0,7);ctx.fill();ctx.restore();}
 if(S.player.scene==='FIELD'&&S.player.floor===1&&!S.player.hasSeenFieldGuide){const s0=worldToScreen(S.player.x,S.player.y),wx=s0.x+S.W/2+S.cam.x,wy=s0.y+S.H/2+S.cam.y+46;ctx.save();ctx.globalAlpha=0.5;ctx.fillStyle='#dff6ff';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText('WASD 移動　F 閃避',wx,wy);ctx.fillText('Space 普攻　K / R 劍技',wx,wy+22);ctx.restore();ctx.textAlign='left';}
 if(S.player.scene==='TOWN'&&!S.player.hasSeenFieldGuide){const g=S.map.props.find(q=>q.kind==='gate');if(g){const s0=worldToScreen(g.x,g.y),gx=s0.x+S.W/2+S.cam.x,gy=s0.y+S.H/2+S.cam.y-92+Math.sin(S.time*5)*6;ctx.save();ctx.fillStyle='#ffd76a';ctx.font='bold 26px sans-serif';ctx.textAlign='center';ctx.fillText('▼',gx,gy);ctx.font='bold 12px sans-serif';ctx.fillText('轉移門 → 第 1 層野外',gx,gy-24);ctx.restore();ctx.textAlign='left';}}
 drawables.filter(o=>o.x==null||(shouldDrawObject(o.x,o.y)&&inCullView(o.x,o.y))).sort((a,b)=>a.d-b.d).forEach(o=>o.fn()); // 迷霧未探索物件全遮蔽＋350px 剔除
 // 6-6 戰爭迷霧：僅 LABYRINTH 主畫面遮罩未探索格（TOWN/FIELD/BOSS 全亮無遮罩）
 if(fogActive()){ctx.save();const _vb2=visibleTileBounds();for(let y=_vb2.y0;y<=_vb2.y1;y++)for(let x=_vb2.x0;x<=_vb2.x1;x++){if(!inCullView(x+.5,y+.5))continue;
   if(S.fogSeen.has(x+','+y))continue;
   ctx.globalAlpha=0.95;drawTile(x+.5,y+.5,'#05050c');}ctx.restore();}
 // 6-4 櫻花雨先畫，紅色預警圈後畫保持清晰（驗證24）
 if(S.sakuraRainT>0){ctx.save();for(let i=0;i<70;i++){const _sx=(i*137.5+S.time*36*(1+(i%5)*0.22))%(S.W+40)-20,_sy=(i*89.3+S.time*62*(1+(i%4)*0.3))%(S.H+30)-15;ctx.globalAlpha=0.55+0.35*Math.sin(S.time*3+i);ctx.fillStyle=i%3?'#ffb8d8':'#ffd8e8';ctx.beginPath();ctx.ellipse(_sx,_sy,7,4,S.time*2+i,0,7);ctx.fill();}ctx.restore();}
 drawWeatherParticles(); // 6-7 天氣粒子（沙塵/飄雪/櫻花雨，池上限回收）
 for(const m of S.monsters){if(m.windup&&shouldDrawObject(m.x,m.y)){const sk=m.windup.sk,s=worldToScreen(m.x,m.y),cx=s.x+S.W/2+S.cam.x,cy=s.y+S.H/2+S.cam.y;
   const prog=clamp(1-m.windup.t/(sk.windupTime||1),0,1);
   const pathOf=sc=>{ctx.beginPath();
    if(sk.telegraphType==='CIRCLE'||sk.telegraphType==='RING'){const base=sk.telegraphType==='RING'?sk.innerSafeRadius+(sk.outerDangerRadius-sk.innerSafeRadius)*sc:sk.telegraphRadius*sc;const r=base*CONFIG.TILE_W/2*1.414;ctx.ellipse(cx,cy,r,r/2,0,0,7);}
    else if(sk.telegraphType==='CONE'){ctx.moveTo(cx,cy);for(let i=0;i<=24;i++){const a=m.face-sk.telegraphAngle*Math.PI/360+sk.telegraphAngle*Math.PI/180*i/24;const pt=worldToScreen(m.x+Math.cos(a)*sk.telegraphRadius*sc,m.y+Math.sin(a)*sk.telegraphRadius*sc);ctx.lineTo(pt.x+S.W/2+S.cam.x,pt.y+S.H/2+S.cam.y);}ctx.closePath();}
    else if(sk.telegraphType==='LINE'){const fx=Math.cos(m.face),fy=Math.sin(m.face),px=-fy*sk.telegraphWidth/2,py=fx*sk.telegraphWidth/2,L=sk.telegraphLength*sc;for(const[qx,qy]of[[m.x+px,m.y+py],[m.x+fx*L+px,m.y+fy*L+py],[m.x+fx*L-px,m.y+fy*L-py],[m.x-px,m.y-py]]){const s2=worldToScreen(qx,qy);ctx.lineTo(s2.x+S.W/2+S.cam.x,s2.y+S.H/2+S.cam.y);}ctx.closePath();}};
   if(sk.telegraphType==='FULL'){ctx.fillStyle='rgba(255,0,0,'+(0.05+0.25*prog)+')';ctx.fillRect(-S.W,-S.H,S.W*3,S.H*3);ctx.strokeStyle='rgba(255,30,30,.95)';ctx.lineWidth=3;ctx.strokeRect(4,4,S.W-8,S.H-8);ctx.lineWidth=1;
    if(m.safeZone){const zs=worldToScreen(m.safeZone.x,m.safeZone.y);ctx.fillStyle='rgba(60,255,140,.4)';
     ctx.beginPath();ctx.ellipse(zs.x+S.W/2+S.cam.x,zs.y+S.H/2+S.cam.y,sk.safeZoneRadius*CONFIG.TILE_W/2*1.414,sk.safeZoneRadius*CONFIG.TILE_H/2*1.414,0,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.setLineDash([6,4]);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#fff';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText('✓安全區',zs.x+S.W/2+S.cam.x,zs.y+S.H/2+S.cam.y+6);}}
   else{if(sk.telegraphType==='RING'){pathOf(prog);const ir2=sk.innerSafeRadius*CONFIG.TILE_W/2*1.414;ctx.ellipse(cx,cy,ir2,ir2/2,0,0,7,true);ctx.fillStyle='rgba(255,40,40,.45)';ctx.fill('evenodd');}else{pathOf(prog);ctx.fillStyle='rgba(255,40,40,.45)';ctx.fill();}
    pathOf(1);ctx.strokeStyle='rgba(255,30,30,.95)';ctx.lineWidth=2.5;ctx.stroke();ctx.lineWidth=1;
    if(sk.telegraphType==='RING'){ctx.fillStyle='rgba(60,220,120,.35)';const ir=sk.innerSafeRadius*CONFIG.TILE_W/2*1.414;
     ctx.beginPath();ctx.ellipse(cx,cy,ir,ir/2,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText('✓安全',cx,cy+6);ctx.fillText('⚠',cx,cy-ir/2-6);}}}}
 // 8-3 掉落已由 drawables 的 drawGroundDrop 繪製（光圈/寶石/E提示），此處不再重複畫白色倒T
 if(document.getElementById('debug').checked){ctx.strokeStyle='#0f0';
  for(const e of[S.player,...S.monsters]){const s=worldToScreen(e.x,e.y);ctx.beginPath();
   ctx.ellipse(s.x+S.W/2+S.cam.x,s.y+S.H/2+S.cam.y,20,10,0,0,7);ctx.stroke();}
  const mw=mouseWorld(),ms=worldToScreen(mw.x,mw.y);ctx.fillStyle='#0f0';
  ctx.fillRect(ms.x+S.W/2+S.cam.x-3,ms.y+S.H/2+S.cam.y-3,6,6);}
 for(const f of S.floaters){if(!shouldDrawObject(f.x,f.y))continue;const s=worldToScreen(f.x,f.y);ctx.fillStyle=f.color;ctx.font='bold 14px sans-serif';ctx.textAlign='center';
  ctx.fillText(f.text,s.x+S.W/2+S.cam.x,s.y+S.H/2+S.cam.y-50-f.t*30-(f.z||1.6)*14);}
 drawSkillVfx();
 // 補丁五：雜燴兔追擊指引箭頭（淡金色，主角腳下＋畫面邊緣）
 {const rabbit=S.monsters.find(m=>m.isRabbit&&m.hp>0);if(rabbit){const ps2=worldToScreen(S.player.x,S.player.y),rs=worldToScreen(rabbit.x,rabbit.y);const px=ps2.x+S.W/2+S.cam.x,py=ps2.y+S.H/2+S.cam.y,rx=rs.x+S.W/2+S.cam.x,ry=rs.y+S.H/2+S.cam.y;const ang=Math.atan2(ry-py,rx-px);ctx.save();ctx.globalAlpha=0.65+0.35*Math.sin(S.time*8);ctx.strokeStyle='#f5d67a';ctx.fillStyle='#f5d67a';ctx.lineWidth=3;const ax=px+Math.cos(ang)*34,ay=py+18+Math.sin(ang)*18,bx=px+Math.cos(ang)*62,by=py+18+Math.sin(ang)*34;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();ctx.beginPath();ctx.moveTo(bx+Math.cos(ang)*14,by+Math.sin(ang)*14);ctx.lineTo(bx+Math.cos(ang+2.6)*10,by+Math.sin(ang+2.6)*10);ctx.lineTo(bx+Math.cos(ang-2.6)*10,by+Math.sin(ang-2.6)*10);ctx.closePath();ctx.fill();if(rx<0||rx>S.W||ry<0||ry>S.H){const ex=clamp(rx,36,S.W-36),ey=clamp(ry,36,S.H-36);ctx.beginPath();ctx.moveTo(ex+Math.cos(ang)*16,ey+Math.sin(ang)*16);ctx.lineTo(ex+Math.cos(ang+2.6)*12,ey+Math.sin(ang+2.6)*12);ctx.lineTo(ex+Math.cos(ang-2.6)*12,ey+Math.sin(ang-2.6)*12);ctx.closePath();ctx.fill();}ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('🐇 '+Math.round(dist(S.player,rabbit))+'格',px,py+52);ctx.restore();ctx.textAlign='left';}}
 ctx.restore();
 // HUD（補丁六：左上頭像/血條/任務改 DOM，canvas 只留搭檔血條）
 ctx.save();
 if(S.partner){ctx.fillStyle='#000a';ctx.fillRect(16,164,Math.min(220,S.W-32),12);ctx.fillStyle=S.partner.down?'#888':'#7be495';ctx.fillRect(16,164,Math.min(220,S.W-32)*clamp(S.partner.hp/partnerMaxHp(),0,1),12);ctx.fillStyle='#fff';ctx.font='11px sans-serif';ctx.fillText(CHARACTER_ROSTER[S.partner.id].name+' '+Math.ceil(S.partner.hp)+'/'+partnerMaxHp()+(S.partner.down?' 力竭':''),20,174);const swOk=(S.player.switchCd||0)<=0&&!S.partner.down&&S.player.scene!=='TOWN'&&!S.player.dead&&S.player.stun<=0&&S.player.state==='idle'&&!S.paused&&walkable(S.partner.x,S.partner.y)&&walkable(S.player.x,S.player.y)&&hasLOS(S.player,S.partner);circ(16+Math.min(220,S.W-32)+14,170,6,swOk?'#3ddc5a':'#556');ctx.fillStyle=swOk?'#bfffc9':'#8a94a8';ctx.font='10px sans-serif';ctx.fillText(S.W<480?(swOk?'SW READY':'SW '+(S.partner.down?'力竭':(S.player.switchCd||0)>0?S.player.switchCd.toFixed(0)+'s':'--')):(swOk?'SWITCH READY':'SWITCH '+(S.partner.down?'力竭':S.player.scene==='TOWN'?'城鎮不可用':(S.player.switchCd||0)>0?S.player.switchCd.toFixed(1)+'s':'不可用')),16+Math.min(220,S.W-32)+24,174);}
 const lab=S.map.props.find(q=>q.kind==='lab');if(lab&&S.player.scene==='FIELD'){const dd=Math.round(dist(S.player,lab));const ang=Math.atan2(lab.y-S.player.y,lab.x-S.player.x);const dirs=['→','↘','↓','↙','←','↖','↑','↗'];ctx.fillText('迷宮入口 '+dirs[Math.round(((ang+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8]+' '+dd+' 格',16,196);}
 ctx.restore();
 const _bosses=S.monsters.filter(m=>m.isBoss&&m.hp>0).slice(0,2);
 _bosses.forEach((boss,_bi)=>{const bp=clamp(boss.hp/boss.cfg.stats.maxHp,0,1);ctx.fillStyle='rgba(10,15,25,.85)';const bbw=Math.max(160,Math.min(520,S.W-32)),bx=clamp(S.W/2-bbw/2,16,Math.max(16,S.W-16-bbw)),byy=(S.W<=600?228:196)+_bi*44;ctx.fillRect(bx,byy,bbw,18); // 8-6 領主血條下移至搭檔血條(y164)下方堆疊不重疊，x/寬 clamp 畫面內
  ctx.fillStyle=hpColor(bp);ctx.fillRect(bx,byy,bbw*bp,18);ctx.strokeStyle='#00E5FF';ctx.lineWidth=1.5;ctx.strokeRect(bx,byy,bbw,18);
  ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText(boss.cfg.name+'  x'+Math.ceil(bp*(boss.cfg.hpBars||3))+' 條血'+(boss._twinReviveT>0?'  ⚠ 雙子復活倒數 '+boss._twinReviveT.toFixed(1)+'s':''),bx+bbw/2,byy+36);ctx.textAlign='left';});
 if(S.bannerT>0){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,S.H*0.20-40,S.W,64);ctx.fillStyle=S.bannerColor||'#ffd76a';
  ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.fillText(S.banner,S.W/2,S.H*0.20);ctx.textAlign='left';}
 drawMiniMap();
 // 補丁六：消耗品改右側直排 DOM（#itemBar），canvas 道具列移除
 const cs2=getComputedStats();document.getElementById('dvInfo').textContent='FPS '+Math.round(S.fps)+' 怪物 '+S.monsters.filter(m=>m.hp>0).length+' 攻'+cs2.atk+' 速'+cs2.moveSpeed.toFixed(2)+' 硬直'+cs2.recovery.toFixed(2)+'s 自由點'+(S.player.freePoints||0);}
/* 補丁十二：[8-9] 開局登入與新手流程（衝突以使用者訊息為準：光束1.2秒、F閃避/Space普攻/K·R劍技） */
// ===== 6-11（Build 4-0 Release）SoundSynth：Web Audio API 純程式碼合成音效（零外部音檔） =====
// 振盪器（Oscillator）＋濾波白噪音（White Noise）即時合成；LINK START 點擊時初始化並喚醒 AudioContext（與既有解鎖整合、共用 S.audioCtx 不重複建立）。
// 音量適中（單音增益 <=0.22）、同音效連發節流防疊加爆音、AudioContext 不可用/被封鎖時靜默容錯不崩。
export const SOUND_SETTING_KEY='sao_sound_enabled_v1';
function _soundSettingLoad(){try{const v=localStorage.getItem(SOUND_SETTING_KEY);return v===null?true:v==='1';}catch(e){return true;}}
export const SoundSynth={
 enabled:_soundSettingLoad(),_last:{},_noiseBuf:null,
 get ctx(){return S.audioCtx;},
 unlock(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
   if(!S.audioCtx)S.audioCtx=new AC();
   if(S.audioCtx.state==='suspended'&&S.audioCtx.resume){const pr=S.audioCtx.resume();if(pr&&pr.catch)pr.catch(()=>{});}
   return true;}catch(e){return false;}},
 setEnabled(v){this.enabled=!!v;try{localStorage.setItem(SOUND_SETTING_KEY,this.enabled?'1':'0');}catch(e){}return this.enabled;},
 toggle(){return this.setEnabled(!this.enabled);},
 _gate(name,minMs){if(!this.enabled)return false;const now=(typeof performance!=='undefined'&&performance.now)?performance.now():Date.now();
   if(now-(this._last[name]||-1e9)<minMs)return false;this._last[name]=now;return true;},
 _ready(name,minMs){if(!this._gate(name,minMs))return null;
   try{if(!S.audioCtx&&!this.unlock())return null;const ctx=S.audioCtx;
     if(ctx.state==='suspended'&&ctx.resume){const pr=ctx.resume();if(pr&&pr.catch)pr.catch(()=>{});}
     return ctx;}catch(e){return null;}},
 _tone(ctx,o){const t0=ctx.currentTime+(o.delay||0),osc=ctx.createOscillator(),g=ctx.createGain();
   osc.type=o.type||'sine';osc.frequency.setValueAtTime(Math.max(20,o.f0),t0);
   if(o.f1)osc.frequency.exponentialRampToValueAtTime(Math.max(20,o.f1),t0+o.dur);
   g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(o.vol||0.1,t0+Math.min(0.012,o.dur*0.3));
   g.gain.exponentialRampToValueAtTime(0.0001,t0+o.dur);
   let node=osc;
   if(o.filterFreq){const fl=ctx.createBiquadFilter();fl.type=o.filterType||'lowpass';fl.frequency.setValueAtTime(o.filterFreq,t0);osc.connect(fl);node=fl;}
   node.connect(g);g.connect(ctx.destination);osc.start(t0);osc.stop(t0+o.dur+0.05);},
 _noise(ctx,o){const t0=ctx.currentTime+(o.delay||0);
   if(!this._noiseBuf){const len=Math.max(1,Math.floor(ctx.sampleRate*1));this._noiseBuf=ctx.createBuffer(1,len,ctx.sampleRate);
     const d=this._noiseBuf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;}
   const src=ctx.createBufferSource();src.buffer=this._noiseBuf;src.loop=true;
   const fl=ctx.createBiquadFilter();fl.type=o.filterType||'bandpass';fl.Q.value=o.q||1;
   fl.frequency.setValueAtTime(o.f0,t0);
   if(o.f1)fl.frequency.exponentialRampToValueAtTime(Math.max(30,o.f1),t0+o.dur);
   const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t0);
   g.gain.exponentialRampToValueAtTime(o.vol||0.12,t0+Math.min(0.015,o.dur*0.3));
   g.gain.exponentialRampToValueAtTime(0.0001,t0+o.dur);
   src.connect(fl);fl.connect(g);g.connect(ctx.destination);src.start(t0);src.stop(t0+o.dur+0.05);},
 // 1. SAO 系統選單點擊電子音（高頻短促正弦波）
 playUiClick(){const ctx=this._ready('ui',40);if(!ctx)return false;
   try{this._tone(ctx,{type:'sine',f0:1320,f1:1760,dur:0.07,vol:0.08});return true;}catch(e){return false;}},
 // 2. 普通揮劍風切白噪音（濾波頻率快速下滑）
 playSlash(){const ctx=this._ready('slash',60);if(!ctx)return false;
   try{this._noise(ctx,{f0:3400,f1:650,dur:0.16,vol:0.16,q:1.2});return true;}catch(e){return false;}},
 // 3. 劍技電光蓄力高頻嗡鳴＋能量爆發
 playSkill(){const ctx=this._ready('skill',120);if(!ctx)return false;
   try{this._tone(ctx,{type:'sawtooth',f0:440,f1:1560,dur:0.26,vol:0.06,filterFreq:3200});
     this._tone(ctx,{type:'sine',f0:880,f1:1760,dur:0.22,vol:0.07,delay:0.05});
     this._noise(ctx,{f0:900,f1:3800,dur:0.3,vol:0.1,q:0.8,delay:0.08});return true;}catch(e){return false;}},
 // 4. 命中低頻打擊（暴擊疊加清亮金屬高音）
 playHit(isCrit){const ctx=this._ready('hit',45);if(!ctx)return false;
   try{this._tone(ctx,{type:'triangle',f0:170,f1:52,dur:0.16,vol:0.22});
     this._noise(ctx,{f0:900,f1:220,dur:0.1,vol:0.1,filterType:'lowpass'});
     if(isCrit)this._tone(ctx,{type:'sine',f0:2093,f1:1568,dur:0.24,vol:0.09,delay:0.01});
     return true;}catch(e){return false;}},
 // 5. 閃避／疾跑空氣破風聲
 playDodge(){const ctx=this._ready('dodge',120);if(!ctx)return false;
   try{this._noise(ctx,{f0:550,f1:1900,dur:0.22,vol:0.1,q:0.7});return true;}catch(e){return false;}},
 // 6. Switch 雙音階電子轉換音
 playSwitch(){const ctx=this._ready('switch',150);if(!ctx)return false;
   try{this._tone(ctx,{type:'sine',f0:784,dur:0.11,vol:0.1});
     this._tone(ctx,{type:'sine',f0:1175,dur:0.16,vol:0.1,delay:0.09});return true;}catch(e){return false;}},
 // 7. 升級／主線完成明亮上升三連音
 playLevelUp(){const ctx=this._ready('levelup',400);if(!ctx)return false;
   try{[523.25,659.25,783.99].forEach((f,i)=>this._tone(ctx,{type:'triangle',f0:f,dur:0.32,vol:0.11,delay:i*0.11}));
     return true;}catch(e){return false;}},
 // 9. 7-10 治療光效音（升級/回城雙人全回復，柔和上行三音）
 playHeal(){const ctx=this._ready('heal',300);if(!ctx)return false;
   try{[659.25,783.99,1046.5].forEach((f,i)=>this._tone(ctx,{type:'sine',f0:f,dur:0.28,vol:0.09,delay:i*0.09}));
     return true;}catch(e){return false;}},
 // 8. 領主房低沉警報蜂鳴（伴隨紅色警告橫幅）
 playBossWarning(){const ctx=this._ready('boss',1000);if(!ctx)return false;
   try{for(let i=0;i<3;i++)this._tone(ctx,{type:'sawtooth',f0:i%2?98:110,dur:0.34,vol:0.13,delay:i*0.38,filterFreq:520});
     return true;}catch(e){return false;}},
};
// LINK START 點擊瞬間初始化並喚醒 AudioContext（瀏覽器安全解鎖鐵則），並播放系統點擊音確認解鎖。
export function unlockAudio(){const ok=SoundSynth.unlock();if(ok)SoundSynth.playUiClick();return ok;}
export function peekSave(){try{if(localStorage.getItem(CONFIG.DEATH_KEY))return null;const raw=localStorage.getItem(CONFIG.SAVE_KEY)||localStorage.getItem('sao_manual_save_v1');if(!raw)return null;const s=JSON.parse(raw);if(!s||s.v!==2||!s.player||checksum(JSON.stringify(s.player))!==s.ck)return null;return{floor:clamp(Math.floor(+s.player.floor)||1,1,20),level:clamp(Math.floor(+s.player.level)||1,1,99),playerName:(typeof s.player.playerName==='string'&&s.player.playerName.trim())?s.player.playerName.trim().slice(0,12):'無名攻略者'};}catch(e){return null;}}
export function clearAllSaves(){try{localStorage.removeItem(CONFIG.SAVE_KEY);localStorage.removeItem(CONFIG.DEATH_KEY);localStorage.removeItem('sao_manual_save_v1');}catch(e){}}
export function initEngine(){
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,60));if(window.visualViewport)visualViewport.addEventListener('resize',resize); // 8-6 平板旋轉/工具列收合
resize();
AssetLoader.load();
TileAssets.loadAll(); // 6-5：背景預載 1~3 層貼圖（非阻塞，失敗退回幾何）
LandmarkAssets.loadAll(); // 6-8：背景預載十層地標（非阻塞，WebP→PNG→幾何容錯）
SpriteAssets.loadAll(); // 6-9/6-10：背景預載 7 角色＋10 領主＋5 城鎮 NPC 精靈（非阻塞，失敗退回幾何）
window.addEventListener('storage',e=>{if(e.key===CONFIG.SAVE_KEY||e.key==='sao_manual_save_v1')S._staleTab=true;});
}

