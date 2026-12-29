// 10-5-7（承接 10-5-6；原 10-5-4）
// engine_core.js — 引擎核心（根目錄）：共享狀態 S、等距投影、碰撞、Y-Sorting 渲染、Web Audio、存檔 CRC32（由 10-5-3 託管單檔 bundle engine_core 區段拆出，數值不改）。

import { ACH_DEFS_103, ASSET_CONFIG, CAPE_COLORS, CHARACTER_ROSTER, CHAR_STYLE, migratePartnerIds1055, CONFIG, FLOOR_THEMES, ITEM_CONFIG, SCENE_CONFIG, TOWN_RIVER_1041, VERSION_INFO, VFX_CONFIG, WEAPON_TYPE_OF, achCheck, achEnsure, biomeForFloor1045, biomeGroup1045, rgba1045, shade1045, townBridgeAt1041, townRiverAt1041, townRiverCenterY1041, townConfig1066, townScale1066, townRiverBridges1066, townThemeForFloor, RADIAL_TOWN_1065, townRingBridgeAt1065, townRingCanalAt1065, townRadialRoadAt1065, FIELD_SHAPE_1065, fieldRiverCenterX1065, fieldRiverBridgeAt1065, fieldRiverAt1065, fieldShapeBlocked1065, fieldPathAt1065 } from './data/index.js?v=10-6-9';
import { ensureSideState, getComputedStats, maxHp, newPlayer, partnerMaxHp, syncCharState, weaponGlowColor, weaponType, weaponUpgradeLv } from './gameplay_core.js?v=10-6-9';
import { drawMiniMap, initKbdFab1045, logMsg, rarityOf, syncKbdFab1045 } from './ui_core.js?v=10-6-9';

var S = { saoMenuOpen: false, onboardingActive: true, introWarnOpen: false, audioCtx: null, vfxFx: [], switchFlashT: 0, groundDrops: [], partner: null, W: 0, H: 0, player: null, monsters: [], floaters: [], banner: "", bannerT: 0, bannerColor: null, shake: 0, paused: false, time: 0, hitstopT: 0, lastSave: 0, _staleTab: false, _tabId: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), _knownSaveAt: {}, _conflictNotedAt: 0, _lastBannerLogged: "", _npcLogAt: {}, map: { w: 20, h: 20, walls: null, pillars: [], props: [], decor: [], traps: [], chest: null, bossDoor: null, seed: 0 }, fogSeen: new Set, lastFogCell: "", lastLabEntrance: null, fieldGuideT: 0, cam: { x: 0, y: 0 }, last: performance.now(), fps: 60, sprintTrail: [], joyId: null, isChatExpanded: false, /* 10-3-7 對話窗預設收合為💬鈕 */ _lastMiniDraw: 0, gmUnlocked: false, godMode: false, showSpriteBaseline: false, chatInputOpen: false, guideActive: false, guideStep: 0, guidePhase: "opening", guideTargetKind: null, camFocus: null, sakuraRainT: 0, weatherParticles: [], iceVel: { x: 0, y: 0 } };
function drawSkillVfx() {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const f of S.vfxFx) {
    const s = worldToScreen(f.x, f.y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y - 16, a = Math.max(0, 1 - f.t / f.dur), c = f.cfg, prog = f.t / f.dur;
    ctx.globalAlpha = a;
    ctx.shadowBlur = 18;
    ctx.shadowColor = c.trailColor;
    ctx.lineCap = "round";
    const arc = (col, w, r, a0, a1) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.55, 0, a0, a1);
      ctx.stroke();
    };
    const beam = (col, w, ang, len) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len * 0.55);
      ctx.stroke();
    };
    const fa = Math.atan2(Math.sin(f.face) * 0.55, Math.cos(f.face));
    if (c.shape === "SPIN_RING_360") {
      arc(c.trailColor, 7, 34 + prog * 46, 0, 7);
      arc(c.coreColor, 3, 30 + prog * 46, 0, 7);
    } else if (c.shape === "GROUND_CRACK_WAVE") {
      arc(c.trailColor, 8, 20 + prog * 78, 0, 7);
      arc(c.coreColor, 3, 16 + prog * 78, 0, 7);
      for (let i = 0;i < 6; i++) {
        const ang = i * Math.PI / 3 + 0.4;
        beam(c.trailColor, 3, ang, 26 + prog * 70);
      }
    } else if (c.shape === "PIERCE_BEAM") {
      beam(c.trailColor, 9, fa, 120);
      beam(c.coreColor, 3.5, fa, 132);
    } else if (c.shape === "MULTI_STAR_THRUST") {
      for (let i = -2;i <= 2; i++) {
        beam(c.trailColor, 5, fa + i * 0.16, 96);
        beam(c.coreColor, 2, fa + i * 0.16, 108);
      }
    } else if (c.shape === "DIAMOND_4_SLASH") {
      for (let i = 0;i < 4; i++) {
        const ang = fa + (i - 1.5) * 0.55;
        beam(c.trailColor, 6, ang, 84);
        beam(c.coreColor, 2.5, ang, 92);
      }
    } else if (c.shape === "ELEVEN_CROSS_STAR") {
      for (let i = 0;i < 6; i++) {
        const ang = fa + i * Math.PI / 3;
        beam(c.trailColor, 6, ang, 92);
        beam(c.coreColor, 2.5, ang, 104);
      }
    } else {
      arc(c.trailColor, 8, 52 + prog * 22, fa - 1.15, fa + 1.15);
      arc(c.coreColor, 3.5, 52 + prog * 22, fa - 1.15, fa + 1.15);
      if (c.secondaryTrailColor)
        arc(c.secondaryTrailColor, 5, 44 + prog * 22, fa - 1, fa + 1);
    }
  }
  if (S.switchFlashT > 0) {
    const s = worldToScreen(S.player.x, S.player.y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y, a = S.switchFlashT / VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.duration;
    ctx.globalAlpha = a;
    ctx.shadowBlur = 22;
    ctx.shadowColor = VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.color;
    ctx.strokeStyle = VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34 + (1 - a) * 30, 18 + (1 - a) * 16, 0, 0, 7);
    ctx.stroke();
    ctx.fillStyle = VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.color;
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.text, cx, cy - 64);
    ctx.textAlign = "left";
  }
  ctx.restore();
}
function isWaterCell(x, y) {
  if (!S.player || S.player.floor !== 4)
    return false;
  const gx = Math.floor(x), gy = Math.floor(y);
  if (S.player.scene === "LABYRINTH")
    return !!(S.map && S.map.water && S.map.water.has(gx + "," + gy));
  if (S.player.scene === "FIELD")
    return sceneZoneAt(gx, gy).zone === "water";
  return false;
}
function walkable(x, y) {
  if (typeof S.map === "undefined")
    return true;
  if (x < 0.6 || y < 0.6 || x > S.map.w - 0.6 || y > S.map.h - 0.6)
    return false;
  if (isWaterCell(x, y))
    return false;
  if (S.player && S.player.scene === "TOWN" && townRiverAt1041(x, y, S.player.floor)) /* 10-4-1：河道不可穿越（橋面除外） */
    return false;
  if (S.player && S.player.scene === "TOWN" && S.player.floor === 1 && townRingCanalAt1065(x, y)) /* 10-6-5：環形水道不可涉水，僅橋可跨 */
    return false;
  if (S.player && S.player.scene === "FIELD" && (fieldShapeBlocked1065(S.player.floor, x, y) && !(S.map.labEntrance104 && Math.hypot(x - S.map.labEntrance104.x, y - S.map.labEntrance104.y) <= 3.2) || fieldRiverAt1065(S.player.floor, x, y))) /* 10-6-5：野外有機邊界山壁＋蜿蜒河道（橋面除外） */
    return false;
  if (S.map.walls) {
    const gx = Math.floor(x), gy = Math.floor(y);
    if (gy < 0 || gx < 0 || gy >= S.map.h || gx >= S.map.w || S.map.walls[gy][gx] === 1)
      return false;
  }
  for (const p of S.map.townSolids1041 || []) /* 10-4-1：城鎮建築/攤位/路燈/拱門柱不可穿越 */
    if (Math.hypot(x - p.x, y - p.y) < p.r)
      return false;
  for (const p of S.map.pillars || [])
    if (Math.hypot(x - p.x, y - p.y) < 0.75)
      return false;
  for (const p of S.map.landmarks || [])
    if (Math.hypot(x - p.x, y - p.y) < (p.collisionR || 0.8))
      return false;
  for (const p of S.map.obstacles || []) /* 10-4：巨石/巨樹/遺跡/壞馬車/篝火不可穿越 */
    if (Math.hypot(x - p.x, y - p.y) < p.r)
      return false;
  for (const p of S.map.props || []) /* 10-4：迷宮入口本體碰撞（E 互動距離 1.6 不受影響） */
    if (p.kind === "lab" && Math.hypot(x - p.x, y - p.y) < 0.65)
      return false;
  return true;
}
var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d");

/* ===== 10-5-7 draw 分段量測＋效能開關 A/B =====
   分段：bg=底圖/地標（地磚底圖快取層＋河道/罩色＋地標/props drawable）、
   decor=裝飾/天氣/陰影（decor/障礙/陷阱/掉落＋霧/照明/天氣/預警/浮字/VFX/橫幅/小地圖）、
   entities=實體（怪物/搭檔/玩家 drawable）、save=存檔序列化（save() 內 buildSaveData+JSON+CRC+setItem）、
   draw=draw() 總時。samples 上限 600/段，stats() 給平均/P95。
   旗標：offscreenBgCache=底圖層（地磚底圖+邊緣填色，不含動畫 detail/河道/地標 Y-sort）離屏快取，
   相機以 128px 量化＋256px 邊距 blit，移動時不逐幀重建；disableSoftShadowInDraw=shadowBlur 強制 0
   ＋跳過櫻花雨/天氣粒子/迷宮照明重型疊層（霧效保留）。預設值見 flags，DV 以 setPerfFlag107 切換同口徑 A/B。 */
/* ===== 10-6 主角團圖開關（董事長指令）／10-6-1 預設改程式繪圖 =====
   開啟=既有主角團半身圖＋小圖（bust/sprite 圖檔）；關閉（10-6-1 預設）=程式繪製
   （DOM 程序 SVG／canvas 既有 CHAR_STYLE 幾何 fallback），不顯示主角團圖檔。
   10-6-1 遷移：偏好改用新 key sao_hero_art_1061（舊 sao_hero_art_106 不讀不刪、
   回退 10-6 仍保留其偏好）；新 key 未存（新使用者或 10-6 已存開啟者首次進
   10-6-1）一律預設關閉=先看到程式繪圖，之後使用者切換寫入新 key、重整保留。
   偏好獨立 localStorage key（同效能設定前例），不動存檔本體/CRC32/數值。
   範圍：主角團 9 人（NOVICE/BLACK_SWORDSMAN/FLASH_RAPIER/LISBETH/SACHI/
   AGIL_AXE/KLEIN_KATANA/SILICA_TAMER/YUI，含 RED_SAMURAI/BEAST_TAMER 別名）
   的對話 VN A/B 槽半身、編隊卡小圖、裝備三欄左右半身、HUD 小頭像、
   地圖隊長/搭檔 sprite、羈絆 NPC 主角小圖。NPC/怪物/領主/地標/道具圖不變。 */
var HERO_ART_KEY_106 = "sao_hero_art_1061"; /* 10-6-1 新 key：舊 sao_hero_art_106 不讀不刪（一次性重置為程式繪圖，見上） */
var HERO_ART_106 = { enabled: false }; /* 10-6-1 預設關閉=程式繪製 */
try { HERO_ART_106.enabled = localStorage.getItem(HERO_ART_KEY_106) === "1"; } catch (err) {}
var HERO_ART_IDS_106 = { NOVICE:1, BLACK_SWORDSMAN:1, FLASH_RAPIER:1, LISBETH:1, SACHI:1, AGIL_AXE:1, KLEIN_KATANA:1, SILICA_TAMER:1, YUI:1, RED_SAMURAI:1, BEAST_TAMER:1 };
var HERO_BUST_KEYS_106 = { kirito:1, asuna:1, novice:1, silica:1, lisbeth:1, yui:1, sachi:1, klein:1, agil:1 }; /* 10-6-8 艾基爾半身 */
function heroArtEnabled106() { return HERO_ART_106.enabled; }
function isHeroArtId106(id) { return !!HERO_ART_IDS_106[id]; }
function setHeroArt106(on) {
  HERO_ART_106.enabled = !!on;
  try { localStorage.setItem(HERO_ART_KEY_106, HERO_ART_106.enabled ? "1" : "0"); } catch (err) {}
  if (typeof document !== "undefined" && document.body)
    document.body.classList.toggle("heroArtOff106", !HERO_ART_106.enabled);
  if (HERO_ART_106.enabled && typeof SpriteAssets !== "undefined" && SpriteAssets.loadHeroArt106)
    SpriteAssets.loadHeroArt106(); /* 關閉態開頁未預載主角圖，切回開啟即補載 canvas sprite */
  return HERO_ART_106.enabled;
}
var PERF107 = {
  flags: { offscreenBgCache: true, disableSoftShadowInDraw: true, weatherParticles: "LOW", fpsCap: 60 }, /* 10-5-7 A/B 實測全開最佳（見 DV_CHECKLIST_10_5_7），預設全開；setPerfFlag107 可切回 baseline 對照 */
  measure: true,
  samples: { bg: [], decor: [], entities: [], save: [], draw: [] },
  cache: { canvas: null, key: "", hits: 0, misses: 0 },
  reset() { for (const k in this.samples) this.samples[k] = []; this.cache.hits = 0; this.cache.misses = 0; },
  push(seg, ms) { if (!this.measure) return; const a = this.samples[seg]; if (!a) return; a.push(ms); if (a.length > 600) a.shift(); },
  stats() {
    const out = { flags: { ...this.flags }, cache: { hits: this.cache.hits, misses: this.cache.misses } };
    for (const k in this.samples) {
      const a = [...this.samples[k]].sort((x, y) => x - y);
      out[k] = a.length ? { n: a.length, avg: +(a.reduce((s, v) => s + v, 0) / a.length).toFixed(3),
        p95: +a[Math.min(a.length - 1, Math.floor(a.length * 0.95))].toFixed(3),
        max: +a[a.length - 1].toFixed(3) } : { n: 0, avg: 0, p95: 0, max: 0 };
    }
    return out;
  }
};
function setPerfFlag107(name, val) {
  if (!(name in PERF107.flags)) return false;
  if (name === "weatherParticles") { if (!["OFF","LOW","HIGH"].includes(val)) return false; PERF107.flags[name] = val; }
  else if (name === "fpsCap") { if (![30,60].includes(+val)) return false; PERF107.flags[name] = +val; }
  else PERF107.flags[name] = !!val;
  PERF107.cache.key = ""; /* 切換旗標即失效快取，避免舊層殘留 */
  return true;
}
var _shadowBlurDesc107 = null;
function installShadowGuard107(c) {
  try {
    if (!_shadowBlurDesc107) _shadowBlurDesc107 = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "shadowBlur");
    if (!_shadowBlurDesc107 || c._shadowGuard107) return;
    let v = 0;
    Object.defineProperty(c, "shadowBlur", {
      configurable: true,
      get() { return v; },
      set(nv) { v = nv; _shadowBlurDesc107.set.call(c, PERF107.flags.disableSoftShadowInDraw ? 0 : nv); }
    });
    c._shadowGuard107 = true;
  } catch (e) { /* 不支援時旗標僅跳過重型疊層，量測照常 */ }
}
installShadowGuard107(ctx);
function resize() {
  const w = Math.max(320, Math.round(innerWidth)), h = Math.max(320, Math.round(innerHeight));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  S.W = w;
  S.H = h;
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
}
var AssetLoader = { images: {}, load() {
  for (const k in CONFIG.ASSETS) {
    if (!CONFIG.ASSETS[k])
      continue;
    const i = new Image;
    i.src = CONFIG.ASSETS[k];
    this.images[k] = i;
  }
} };
var TileAssets = {
  images: {},
  status: {},
  started: false,
  key(floor, kind) {
    return floor + ":" + kind;
  },
  loadAll() {
    if (this.started)
      return false;
    this.started = true;
    for (const f of Object.keys(ASSET_CONFIG.floors)) {
      this.loadOne(+f, "floor");
      this.loadOne(+f, "wall");
    }
    return true;
  },
  loadFloor(floor) {
    if (!ASSET_CONFIG.floors[floor])
      return false;
    this.loadOne(floor, "floor");
    this.loadOne(floor, "wall");
    return true;
  },
  loadOne(floor, kind) {
    const cfg = ASSET_CONFIG.floors[floor];
    if (!cfg || !cfg[kind])
      return false;
    const k = this.key(floor, kind);
    if (this.status[k] === "loading" || this.status[k] === "ready")
      return false;
    this.status[k] = "loading";
    try {
      const img = new Image;
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled && this.status[k] === "loading")
          this.status[k] = "timeout";
      }, ASSET_CONFIG.timeoutMs);
      img.onload = () => {
        settled = true;
        clearTimeout(timer);
        this.images[k] = img;
        this.status[k] = "ready";
      };
      img.onerror = () => {
        settled = true;
        clearTimeout(timer);
        delete this.images[k];
        this.status[k] = "error";
      };
      img.src = cfg[kind];
    } catch (e) {
      this.status[k] = "error";
    }
    return true;
  },
  get(floor, kind) {
    const k = this.key(floor, kind);
    return this.status[k] === "ready" ? this.images[k] || null : null;
  },
  reset() {
    this.images = {};
    this.status = {};
    this.started = false;
  }
};
var LandmarkAssets = {
  images: {},
  status: {},
  attempts: {},
  started: false,
  loadAll() {
    if (this.started)
      return false;
    this.started = true;
    for (const f of Object.keys(ASSET_CONFIG.LANDMARKS))
      this.loadOne(+f);
    return true;
  },
  loadOne(floor, src) {
    const primary = ASSET_CONFIG.LANDMARKS[floor];
    if (!primary)
      return false;
    if (this.status[floor] === "loading" || this.status[floor] === "ready")
      return false;
    const url = src || primary;
    this.status[floor] = "loading";
    this.attempts[floor] = (this.attempts[floor] || 0) + 1;
    try {
      const img = new Image;
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled && this.status[floor] === "loading")
          this.status[floor] = "timeout";
      }, ASSET_CONFIG.timeoutMs);
      img.onload = () => {
        settled = true;
        clearTimeout(timer);
        this.images[floor] = img;
        this.status[floor] = "ready";
      };
      img.onerror = () => {
        settled = true;
        clearTimeout(timer);
        delete this.images[floor];
        if (/\.webp$/i.test(url)) {
          this.status[floor] = "fallback-png";
          this.loadOne(floor, url.replace(/\.webp$/i, ".png"));
        } else
          this.status[floor] = "error";
      };
      img.src = url;
    } catch (e) {
      this.status[floor] = "error";
    }
    return true;
  },
  get(floor) {
    return this.status[floor] === "ready" ? this.images[floor] || null : null;
  },
  reset() {
    this.images = {};
    this.status = {};
    this.attempts = {};
    this.started = false;
  }
};
function landmarkDrawSize(p) {
  const cfg = ASSET_CONFIG.landmarkLayout[p.assetFloor || p.floor] || {}, img = LandmarkAssets.get(p.assetFloor || p.floor);
  const w = (p.width || cfg.width || 160) * (p.scale == null ? cfg.scale == null ? 1 : cfg.scale : p.scale);
  const ratio = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1.25;
  return { w, h: w * ratio };
}
function landmarkBehindAlpha(p) {
  const c = screenPos(p.x, p.y), size = landmarkDrawSize(p);
  for (const e of [S.player, S.partner]) {
    if (!e)
      continue;
    if (e.x + e.y >= p.x + p.y)
      continue;
    const ep = screenPos(e.x, e.y);
    if (ep.x >= c.x - size.w / 2 && ep.x <= c.x + size.w / 2 && ep.y >= c.y - size.h && ep.y <= c.y)
      return 0.35;
  }
  return 1;
}
function drawLandmark(p) {
  const c = screenPos(p.x, p.y), { x: cx, y: cy } = c, img = LandmarkAssets.get(p.assetFloor || p.floor), size = landmarkDrawSize(p), alpha = landmarkBehindAlpha(p);
  if (!img) {
    const cfg = ASSET_CONFIG.landmarkLayout[p.assetFloor || p.floor] || {}, gk = p.geometryKind || cfg.geometryKind;
    if (gk === "portal")
      drawCentralPortal(p);
    else
      drawDecor({ x: p.x, y: p.y, kind: gk, label: p.label || p.name });
    return { mode: "geometry", x: cx - size.w / 2, y: cy - size.h, w: size.w, h: size.h, anchorX: cx, anchorY: cy, alpha };
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(0,0,0,.32)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, size.w * 0.34, Math.max(9, size.w * 0.09), 0, 0, 7);
  ctx.fill();
  ctx.drawImage(img, cx - size.w / 2, cy - size.h, size.w, size.h);
  if (p.label || p.name)
    drawLabel(p.label || p.name, cx, cy - size.h - 12, p.kind === "portal" ? "#9fe8ff" : "#fff2d8", 13);
  ctx.restore();
  ctx.textAlign = "left";
  return { mode: "image", x: cx - size.w / 2, y: cy - size.h, w: size.w, h: size.h, anchorX: cx, anchorY: cy, alpha };
}
var TILE_DRAW = { floorW: CONFIG.TILE_W + ASSET_CONFIG.seamPx, floorH: CONFIG.TILE_H + ASSET_CONFIG.seamPx, wallW: 128, wallH: 160, seamPx: ASSET_CONFIG.seamPx };
function drawFloorTile(x, y, color) {
  const s = worldToScreen(x, y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y;
  const img = S.player && S.player.floor ? TileAssets.get(S.player.floor, "floor") : null;
  if (img) {
    ctx.drawImage(img, cx - TILE_DRAW.floorW / 2, cy - TILE_DRAW.floorH / 2, TILE_DRAW.floorW, TILE_DRAW.floorH);
    return "image";
  }
  drawTile(x, y, color);
  return "geometry";
}
function drawPillar(p) {
  const s = worldToScreen(p.x, p.y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y;
  const behind = S.player.x + S.player.y < p.x + p.y && Math.abs(S.player.x - p.x) < 1.2 && Math.abs(S.player.y - p.y) < 1.2;
  const img = S.player && S.player.floor ? TileAssets.get(S.player.floor, "wall") : null;
  ctx.globalAlpha = behind ? 0.35 : 1;
  if (img) {
    ctx.drawImage(img, cx - TILE_DRAW.wallW / 2, cy - TILE_DRAW.wallH, TILE_DRAW.wallW, TILE_DRAW.wallH);
  } else { /* 10-4-7：灰藍直條排查——F4+ 無牆磚圖，改群系石柱（柱礎/凹槽柱身/柱頭/斷柱），純色無逐幀漸層陰影 */
    const _grp1047 = biomeGroup1045(S.player.floor), _broken1047 = Math.floor(hash2(p.x * 3.1, p.y * 1.7) * 3) === 0;
    const _stone1047 = _grp1047 === 3 ? ["#c2c9d4", "#a8b2c0", "#8a94a4"] : _grp1047 === 2 ? ["#6e7e72", "#5a6a5e", "#46544a"] : _grp1047 === 1 ? ["#a8845e", "#8a6a48", "#6e5238"] : ["#9aa4b8", "#7e889e", "#626c80"];
    const _top1047 = cy - (_broken1047 ? 58 : 96);
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(cx, cy, 26, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = _stone1047[2]; ctx.fillRect(cx - 20, cy - 12, 40, 12);
    ctx.fillStyle = _stone1047[1]; ctx.fillRect(cx - 16, cy - 20, 32, 9);
    ctx.fillStyle = _stone1047[0];
    ctx.beginPath(); ctx.moveTo(cx - 13, cy - 20); ctx.lineTo(cx - 11, _top1047 + 10); ctx.lineTo(cx + 11, _top1047 + 10); ctx.lineTo(cx + 13, cy - 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.fillRect(cx + 4, _top1047 + 10, 8, cy - 30 - _top1047);
    ctx.strokeStyle = "rgba(0,0,0,.28)"; ctx.lineWidth = 1.6;
    for (const _fx1047 of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(cx + _fx1047, _top1047 + 14); ctx.lineTo(cx + _fx1047 * 1.15, cy - 24); ctx.stroke(); }
    if (_broken1047) {
      ctx.fillStyle = _stone1047[1];
      ctx.beginPath(); ctx.moveTo(cx - 11, _top1047 + 10); ctx.lineTo(cx - 4, _top1047); ctx.lineTo(cx + 3, _top1047 + 7); ctx.lineTo(cx + 11, _top1047 + 2); ctx.lineTo(cx + 11, _top1047 + 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = _stone1047[2]; ctx.fillRect(cx + 16, cy - 8, 14, 8);
    } else {
      ctx.fillStyle = _stone1047[1]; ctx.fillRect(cx - 16, _top1047 + 2, 32, 9);
      ctx.fillStyle = _stone1047[2]; ctx.fillRect(cx - 19, _top1047 - 6, 38, 9);
    }
    if (_grp1047 === 3) { ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.beginPath(); ctx.ellipse(cx, _top1047 - (_broken1047 ? 1 : 7), 17, 5, 0, 0, 7); ctx.fill(); }
    else if (_grp1047 === 2) { ctx.fillStyle = "rgba(110,255,200,.5)"; for (let _i1047 = 0; _i1047 < 4; _i1047++) { ctx.beginPath(); ctx.ellipse(cx - 12 + _i1047 * 8, _top1047 + 16 + (_i1047 % 2) * 22, 5, 2.6, 0.2, 0, 7); ctx.fill(); } }
    else if (_grp1047 === 1) { ctx.fillStyle = "rgba(232,122,50,.75)"; for (let _i1047 = 0; _i1047 < 4; _i1047++) { ctx.beginPath(); ctx.arc(cx - 14 + _i1047 * 9, cy - 4 - (_i1047 % 2) * 5, 2.8, 0, 7); ctx.fill(); } }
  }
  ctx.globalAlpha = 1;
  return img ? "image" : "geometry";
}
function worldToScreen(x, y) {
  return { x: (x - y) * CONFIG.TILE_W / 2, y: (x + y) * CONFIG.TILE_H / 2 };
}
function screenToWorld(sx, sy) {
  const a = sx / (CONFIG.TILE_W / 2), b = sy / (CONFIG.TILE_H / 2);
  return { x: (a + b) / 2, y: (b - a) / 2 };
}
function mulberry(seed) {
  let t = seed >>> 0;
  return () => {
    t += 1831565813;
    let r = Math.imul(t ^ t >>> 15, 1 | t);
    r ^= r + Math.imul(r ^ r >>> 7, 61 | r);
    return ((r ^ r >>> 14) >>> 0) / 4294967296;
  };
}
var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var angDiff = (a, b) => {
  let d = a - b;
  while (d > Math.PI)
    d -= 2 * Math.PI;
  while (d < -Math.PI)
    d += 2 * Math.PI;
  return Math.abs(d);
};
var keys = {};
var mouse = { x: 0, y: 0 };
function checksum(s) {
  let h = 0;
  for (let i = 0;i < s.length; i++)
    h = h * 31 + s.charCodeAt(i) >>> 0;
  return h;
}
/* 10-3-6 CRC32 存檔校驗：canonical 序列化（物件鍵遞迴排序、陣列保序）＋固定 salt，
   僅涵蓋 player payload（exportedAt/savedAt/tabId 等執行期欄位不入算），
   輸出 8 碼小寫十六進位。舊 ck 數字校驗保留供舊信封/本機舊檔相容。 */
var SAVE_CRC_SALT_1036 = "sao-rpg-save:crc32:v2:";
var _crcTable1036 = null;
function canonicalSaveString(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v === undefined ? null : v);
  if (Array.isArray(v)) return "[" + v.map(canonicalSaveString).join(",") + "]";
  return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonicalSaveString(v[k])).join(",") + "}";
}
function crc32Hex(str) {
  if (!_crcTable1036) {
    _crcTable1036 = new Int32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1; _crcTable1036[n] = c; }
  }
  let bytes;
  if (typeof TextEncoder !== "undefined") bytes = new TextEncoder().encode(str);
  else { const u = unescape(encodeURIComponent(str)); bytes = new Uint8Array(u.length); for (let i = 0; i < u.length; i++) bytes[i] = u.charCodeAt(i); }
  let crc = -1;
  for (let i = 0; i < bytes.length; i++) crc = crc >>> 8 ^ _crcTable1036[(crc ^ bytes[i]) & 255];
  return ((crc ^ -1) >>> 0).toString(16).padStart(8, "0");
}
function saveCrc32(player) { return crc32Hex(SAVE_CRC_SALT_1036 + canonicalSaveString(player)); }
/* ===== 10-3-2 存檔守穩 + 10-3-4 雙端同存檔衝突保護 =====
   存檔 key 不變（sao_stage2_save_v1 / sao_manual_save_v1），信封 v:2 不變，
   ck 仍只算 player（舊版可讀新檔）；信封新增 savedAt/tabId 供衝突判定。
   achievements/titles/achStats/bossMaxHit/charStates 隨 buildSaveData 持久化。 */
var SAVE_KEYS_1032 = [CONFIG.SAVE_KEY, "sao_manual_save_v1"];
/* 存檔字串淨化：匯入他人備份時剝除標記字元，杜絕 playerName/title 經 innerHTML 注入 */
function sanitizeSaveText(v, max) {
  return typeof v === "string" ? v.replace(/[<>&"'`\u0000-\u001f\u007f]/g, "").trim().slice(0, max || 40) : "";
}
function buildSaveData() {
  try { syncCharState(); } catch (e) {}
  try { achEnsure(); } catch (e) {}
  return { level: clamp(Math.floor(+S.player.level) || 1, 1, 999), exp: S.player.exp, col: S.player.col, kills: S.player.kills, floor: S.player.floor, unlocked: S.player.unlocked, equip: S.player.equip, bag: S.player.bag, lost: S.player.lost, cleared: S.player.cleared, hp: Math.ceil(S.player.hp), scene: S.player.scene, poison: S.player.poison || 0, hot: S.player.hot || 0, chestOpened: S.player.chestOpened || {}, bossCleared: S.player.bossCleared || {}, mazeSeeds: S.player.mazeSeeds || {}, stats: S.player.stats, freePoints: S.player.freePoints || 0, upgrades: S.player.upgrades || {}, permHp: S.player.permHp || 0, unlockedChars: S.player.unlockedChars || ["NOVICE"], deadChars: S.player.deadChars || [], leaderId: S.player.leaderId || "NOVICE", partnerId: S.player.partnerId || null, partnerHp: S.partner ? Math.ceil(S.partner.hp) : S.player._partnerHp != null ? S.player._partnerHp : null, partnerDown: S.partner ? !!S.partner.down : !!S.player._partnerDown, switchCd: S.player.switchCd || 0, ultCd: S.player.ultCd || 0, playerName: S.player.playerName || "無名攻略者", capeColor: S.player.capeColor || "deepBlue", hasSeenIntro: !!S.player.hasSeenIntro, hasSeenFieldGuide: !!S.player.hasSeenFieldGuide, dualBlades: !!S.player.dualBlades, argoIntel: S.player.argoIntel || {}, argoQuests: S.player.argoQuests || {}, argoUnlockedFloors: S.player.argoUnlockedFloors || [], argoUnlocked: !!S.player.argoUnlocked, charStates: S.player.charStates || {}, title: S.player.title || null, hasSeenGuide: !!S.player.hasSeenGuide, tutorialQ0: S.player.tutorialQ0 || null, rapierMet: !!S.player.rapierMet, mainQuests: S.player.mainQuests || {}, bondStories: S.player.bondStories || {}, sideQuests: S.player.sideQuests || {}, storyReadFlags: S.player.storyReadFlags || {}, storyFlags: S.player.storyFlags || {}, endingSeen: !!S.player.endingSeen, starburst16: !!S.player.starburst16, elucidatorPlus20: !!S.player.elucidatorPlus20, teamUnlocked: !!S.player.teamUnlocked, medalPity: S.player.medalPity || {}, storyLines: S.player.storyLines || {}, miracleBattleUsed: S.player.miracleBattleUsed || 0, floorDeaths: S.player.floorDeaths || {}, achievements: S.player.achievements || {}, titles: S.player.titles || [], achStats: S.player.achStats || {}, bossMaxHit: S.player.bossMaxHit || {}, _earlySupportGranted: !!S.player._earlySupportGranted, groundDrops: S.groundDrops.filter((d) => rarityOf(d.itemId) === "gold") };
}
function _saveEnvelopeMeta(raw) {
  try {
    const e = JSON.parse(raw || "null");
    if (!e || typeof e !== "object") return null;
    return { savedAt: +e.savedAt || 0, tabId: typeof e.tabId === "string" ? e.tabId : null };
  } catch (err) { return null; }
}
function snapshotKnownSaveAt() {
  S._knownSaveAt = {};
  for (const k of SAVE_KEYS_1032) {
    try {
      const meta = _saveEnvelopeMeta(localStorage.getItem(k));
      S._knownSaveAt[k] = meta ? meta.savedAt : 0;
    } catch (e) { S._knownSaveAt[k] = 0; }
  }
  return S._knownSaveAt;
}
function noteSaveConflict(savedAt) {
  S._staleTab = true;
  if (savedAt && S._conflictNotedAt === savedAt) return;
  S._conflictNotedAt = savedAt || Date.now();
  S.bannerColor = "#ff7b7b";
  S.banner = "⚠ 其他分頁/裝置已有較新存檔，本分頁已暫停自動儲存（選單「讀取」同步，或「儲存」二次確認覆蓋）";
  S.bannerT = 5;
  try { logMsg("system", "存檔衝突保護：偵測到其他分頁較新存檔，本分頁暫停自動儲存，避免覆蓋進度。請由選單讀取同步，或匯出本分頁備份後再處理。"); } catch (e) {}
}
function saveConflictCheck() {
  /* 任一存檔槽被其他分頁寫入較新版本即視為衝突（storage 事件漏接時仍守得住） */
  for (const k of SAVE_KEYS_1032) {
    let raw = null;
    try { raw = localStorage.getItem(k); } catch (e) {}
    if (!raw) continue;
    const meta = _saveEnvelopeMeta(raw);
    if (meta && meta.tabId && meta.tabId !== S._tabId && meta.savedAt > ((S._knownSaveAt || {})[k] || 0)) {
      noteSaveConflict(meta.savedAt);
      return true;
    }
  }
  return false;
}
function save(force, manual) {
  if (typeof S.onboardingActive !== "undefined" && S.onboardingActive)
    return false;
  if (S._staleTab && !window._allowStale)
    return false;
  if (!window._allowStale && saveConflictCheck())
    return false;
  const now = Date.now();
  if (!force && now - S.lastSave < 1000)
    return false;
  S.lastSave = now;
  const _saveT0_107 = performance.now(); /* 10-5-7：存檔序列化分段計時（格式/CRC32 不改） */
  try {
    const data = buildSaveData();
    const body = JSON.stringify(data);
    const key = manual ? "sao_manual_save_v1" : CONFIG.SAVE_KEY;
    const savedAt = Date.now();
    localStorage.setItem(key, JSON.stringify({ v: 2, player: data, ck: checksum(body), crc: saveCrc32(data), savedAt: savedAt, tabId: S._tabId }));
    S._knownSaveAt = S._knownSaveAt || {};
    S._knownSaveAt[key] = savedAt;
    PERF107.push("save", performance.now() - _saveT0_107);
    return true;
  } catch (e) {
    PERF107.push("save", performance.now() - _saveT0_107);
    return false;
  }
}
/* 10-3-2 JSON 匯出/匯入備份（跨端搬移）＋10-3-6 CRC32 校驗：
   匯出信封 kind sao-rpg-save，crc 與 ck 皆為 8 碼十六進位 CRC32
   （canonical＋salt、僅 player payload）；匯入先驗 JSON 結構與 CRC32，
   竄改任一欄位未重算即拒絕。舊信封 {v:2,player,ck 數字}、{player} 與裸
   player 維持相容，meta.legacy/warning 標示「舊格式/無 CRC 校驗」。
   匯入失敗自動還原原存檔，絕不半套覆蓋。 */
function exportSaveData() {
  const data = JSON.parse(JSON.stringify(buildSaveData()));
  const crc = saveCrc32(data);
  return JSON.stringify({ kind: "sao-rpg-save", version: VERSION_INFO.label, exportedAt: new Date().toISOString(), v: 2, player: data, crc: crc, ck: crc }, null, 2);
}
function parseSaveBackup(text) {
  if (typeof text !== "string" || !text.trim()) return { ok: false, error: "檔案內容為空" };
  if (text.length > 2000000) return { ok: false, error: "檔案過大（上限 2MB）" };
  let obj;
  try { obj = JSON.parse(text); } catch (e) { return { ok: false, error: "不是有效的 JSON" }; }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return { ok: false, error: "備份格式不正確" };
  if (obj.kind != null && obj.kind !== "sao-rpg-save") return { ok: false, error: "不是 sao-rpg-save 存檔備份" };
  let player = null, meta = {};
  if (obj.player != null) {
    if (typeof obj.player !== "object" || Array.isArray(obj.player)) return { ok: false, error: "player 資料格式不正確" };
    if (obj.v != null && obj.v !== 2) return { ok: false, error: "不支援的存檔版本 v" + obj.v };
    player = obj.player;
    const crcField = typeof obj.crc === "string" ? obj.crc : typeof obj.ck === "string" ? obj.ck : null;
    if (obj.crc != null && typeof obj.crc !== "string") return { ok: false, error: "CRC32 校驗欄位格式不正確" };
    if (crcField != null) {
      if (!/^[0-9a-f]{8}$/i.test(crcField)) return { ok: false, error: "CRC32 校驗欄位格式不正確（需 8 碼十六進位）" };
      if (saveCrc32(player) !== crcField.toLowerCase()) return { ok: false, error: "CRC32 校驗失敗，備份可能被竄改或損壞，已拒絕匯入" };
      meta = { version: obj.version || null, exportedAt: obj.exportedAt || null, savedAt: +obj.savedAt || 0, crc: crcField.toLowerCase(), legacy: false, warning: null };
    } else {
      if (obj.ck != null && checksum(JSON.stringify(player)) !== obj.ck) return { ok: false, error: "校驗碼不符，備份可能損壞" };
      meta = { version: obj.version || null, exportedAt: obj.exportedAt || null, savedAt: +obj.savedAt || 0, crc: null, legacy: true, warning: "舊格式/無 CRC 校驗：此備份未經 CRC32 完整性驗證，請確認來源可信" };
    }
  } else if (obj.level != null || obj.floor != null || obj.bag != null) {
    player = obj;
    meta = { version: null, exportedAt: null, savedAt: 0, crc: null, legacy: true, warning: "舊格式/無 CRC 校驗：裸 player 資料未經 CRC32 完整性驗證，請確認來源可信" };
  } else {
    return { ok: false, error: "找不到 player 存檔資料" };
  }
  if (!player || !Object.keys(player).length) return { ok: false, error: "player 資料為空" };
  return { ok: true, player: player, meta: meta, summary: {
    playerName: sanitizeSaveText(player.playerName, 12) || "無名攻略者",
    level: clamp(Math.floor(+player.level) || 1, 1, 999),
    floor: clamp(Math.floor(+player.floor) || 1, 1, 20),
    achievements: player.achievements && typeof player.achievements === "object" ? Object.values(player.achievements).filter((r) => r && r.unlockedAt).length : 0
  } };
}
function importSaveData(text) {
  const parsed = parseSaveBackup(text);
  if (!parsed.ok) return parsed;
  const backupRaw = {};
  try {
    for (const k of SAVE_KEYS_1032) backupRaw[k] = localStorage.getItem(k);
    backupRaw[CONFIG.DEATH_KEY] = localStorage.getItem(CONFIG.DEATH_KEY);
    const savedAt = Date.now();
    const envelope = JSON.stringify({ v: 2, player: parsed.player, ck: checksum(JSON.stringify(parsed.player)), crc: saveCrc32(parsed.player), savedAt: savedAt, tabId: S._tabId });
    for (const k of SAVE_KEYS_1032) localStorage.setItem(k, envelope);
    localStorage.removeItem(CONFIG.DEATH_KEY);
    S._staleTab = false;
    S._knownSaveAt = {};
    for (const k of SAVE_KEYS_1032) S._knownSaveAt[k] = savedAt;
    if (!load(true)) throw new Error("load failed");
    return { ok: true, summary: parsed.summary, meta: parsed.meta };
  } catch (e) {
    try {
      for (const k of SAVE_KEYS_1032) {
        if (backupRaw[k] == null) localStorage.removeItem(k);
        else localStorage.setItem(k, backupRaw[k]);
      }
      if (backupRaw[CONFIG.DEATH_KEY] == null) localStorage.removeItem(CONFIG.DEATH_KEY);
      else localStorage.setItem(CONFIG.DEATH_KEY, backupRaw[CONFIG.DEATH_KEY]);
      snapshotKnownSaveAt();
    } catch (e2) {}
    return { ok: false, error: "匯入後讀檔失敗，已還原原存檔" };
  }
}
function downloadSaveBackup() {
  try {
    const text = exportSaveData();
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const name = "sao-save-" + VERSION_INFO.label + "-" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + pad(d.getHours()) + pad(d.getMinutes()) + ".json";
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return name;
  } catch (e) { return null; }
}
function load(manual) {
  try {
    if (localStorage.getItem(CONFIG.DEATH_KEY))
      return false;
    const raw = localStorage.getItem(manual ? "sao_manual_save_v1" : CONFIG.SAVE_KEY) || (manual ? localStorage.getItem(CONFIG.SAVE_KEY) : null);
    const s = JSON.parse(raw || "null");
    if (!s || typeof s !== "object" || !s.player || typeof s.player !== "object" || Array.isArray(s.player) || !Object.keys(s.player).length)
      return false;
    if (!s || s.v !== 2 || checksum(JSON.stringify(s.player)) !== s.ck)
      return false;
    if (s.crc != null && (typeof s.crc !== "string" || saveCrc32(s.player) !== s.crc.toLowerCase()))
      return false; /* 10-3-6 本機信封 CRC32 不符視為損壞；無 crc 舊檔相容 */
    const _hadAch103 = !!(s.player && s.player.achievements);
    const _snap = JSON.stringify(S.player);
    try {
      migratePartnerIds1055(s.player); /* 10-5-5：CRC32 已先驗原檔，再遷移舊搭檔 ID */
      const _known = new Set(Object.keys(newPlayer()));
      Object.assign(S.player, s.player);
      for (const k in S.player)
        if (!_known.has(k) && !["groundDrops", "chestOpened", "bossCleared", "mazeSeeds", "partnerHp", "partnerDown", "_partnerHp", "_partnerDown", "_lastBossHit", "bondStories", "sideQuests", "endingSeen", "starburst16", "elucidatorPlus20"].includes(k))
          delete S.player[k];
      S.player.state = "idle";
      S.player.stun = 0;
      S.player.iframes = 0;
      S.player.dead = false;
      S.player.atkCd = 0;
      S.player.dodgeCd = 0;
      S.player.potionCd = 0;
      S.player.skill1Cd = 0;
      S.player.skill2Cd = 0;
      S.player.buffAtkT = 0;
      S.player.buffCritT = 0;
      S.player.buffShieldT = 0;
      S.player.tauntT = 0;
      S.player.sprintT = 0;
      S.player.sprintCd = 0;
      S.player.powerT = 0;
      S.player.sonicHits = null;
      S.player.swing = 0;
      S.player.poison = clamp(+S.player.poison || 0, 0, 30);
      S.player.hot = clamp(+S.player.hot || 0, 0, 30);
      S.player.stats = Object.assign({ str: 0, agi: 0, vit: 0, dex: 0 }, S.player.stats || {});
      for (const k of ["str", "agi", "vit", "dex"])
        S.player.stats[k] = clamp(Math.floor(+S.player.stats[k]) || 0, 0, 999);
      S.player.freePoints = clamp(Math.floor(+S.player.freePoints) || 0, 0, 9999);
      S.player.upgrades = S.player.upgrades && typeof S.player.upgrades === "object" && !Array.isArray(S.player.upgrades) ? S.player.upgrades : {};
      for (const k in S.player.upgrades) {
        const _iid = k.includes(":") ? k.split(":").slice(2).join(":") : k;
        if (!Object.prototype.hasOwnProperty.call(ITEM_CONFIG, _iid))
          delete S.player.upgrades[k];
        else
          S.player.upgrades[k] = clamp(Math.floor(+S.player.upgrades[k]) || 0, 0, _iid === "WPN_ELUCIDATOR" ? 20 : 15);
      }
      S.player.exp = clamp(Math.floor(+S.player.exp) || 0, 0, 1e7);
      S.player.kills = clamp(Math.floor(+S.player.kills) || 0, 0, 1e9);
      for (const f of ["mazeSeeds", "chestOpened", "bossCleared"]) {
        S.player[f] = S.player[f] && typeof S.player[f] === "object" && !Array.isArray(S.player[f]) ? S.player[f] : {};
        for (const k in S.player[f])
          if (!["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20"].includes(k))
            delete S.player[f][k];
      }
      for (const k in S.player.mazeSeeds)
        S.player.mazeSeeds[k] = clamp(Math.floor(+S.player.mazeSeeds[k]) || 0, 0, 1e9);
      S.player.col = clamp(Math.floor(+S.player.col) || 0, 0, 1e9);
      S.player.miracleBattleUsed = clamp(Math.floor(+S.player.miracleBattleUsed) || 0, 0, 1);
      S.player.floorDeaths = S.player.floorDeaths && typeof S.player.floorDeaths === "object" && !Array.isArray(S.player.floorDeaths) ? S.player.floorDeaths : {};
      for (const k in S.player.floorDeaths) S.player.floorDeaths[k] = clamp(Math.floor(+S.player.floorDeaths[k]) || 0, 0, 999);
      S.player._earlySupportGranted = !!S.player._earlySupportGranted;
      /* 10-3 成就存檔遷移：舊存檔補 achievements/titles/achStats/bossMaxHit，key 不變 */
      achEnsure();
      S.player.achStats.migrated = 1; /* 存讀往返或舊檔遷移成功皆通過 #087（_hadAch103 區分舊檔補欄位） */
      for (const _aid in S.player.achievements) {
        const _def = ACH_DEFS_103.find((d) => d.id === +_aid);
        if (!_def) { delete S.player.achievements[_aid]; continue; }
        const _rec = S.player.achievements[_aid] && typeof S.player.achievements[_aid] === "object" ? S.player.achievements[_aid] : {};
        const _ua = +_rec.unlockedAt;
        S.player.achievements[_aid] = { unlockedAt: Number.isFinite(_ua) && _ua > 0 ? Math.min(_ua, Date.now() + 86400000) : null, progress: clamp(Math.floor(+_rec.progress) || 0, 0, _def.target), claimed: !!_rec.claimed };
      }
      S.player.titles = [...new Set((Array.isArray(S.player.titles) ? S.player.titles : []).map((t) => sanitizeSaveText(t, 40)).filter(Boolean).slice(0, 120))];
      /* 10-3-2 achStats 淨化：數值 clamp、樓層集合只留 1-20、字串只留 nightClearTz，其餘型別刪除 */
      for (const _sk in S.player.achStats) {
        const _sv = S.player.achStats[_sk];
        if (typeof _sv === "number") S.player.achStats[_sk] = Number.isFinite(_sv) ? clamp(_sv, 0, 1e12) : 0;
        else if (_sv && typeof _sv === "object" && !Array.isArray(_sv)) {
          for (const _fk in _sv) {
            if (!(+_fk >= 1 && +_fk <= 20)) delete _sv[_fk];
            else _sv[_fk] = 1;
          }
        } else if (_sk === "nightClearTz" && typeof _sv === "string") S.player.achStats[_sk] = _sv.slice(0, 64);
        else delete S.player.achStats[_sk];
      }
      /* 10-3-2 bossMaxHit 只留 1-20 層、只升不降由 achBossHit 保證，讀檔 clamp */
      for (const _bf in S.player.bossMaxHit) {
        if (!(+_bf >= 1 && +_bf <= 20)) { delete S.player.bossMaxHit[_bf]; continue; }
        S.player.bossMaxHit[_bf] = clamp(Math.floor(+S.player.bossMaxHit[_bf]) || 0, 0, 1e9);
      }
      achCheck("load");
      S._battleActive = S.player.scene === "BOSS";
      S._battleKind = S._battleActive ? "boss" : null;
      if (!S._battleActive) S.player.miracleBattleUsed = 0;
      S.player.permHp = clamp(Math.floor(+S.player.permHp) || 0, 0, 5000);
      S.groundDrops = (Array.isArray(S.player.groundDrops) ? S.player.groundDrops.slice(0, 60) : []).filter((d) => d && Object.prototype.hasOwnProperty.call(ITEM_CONFIG, d.itemId) && Number.isFinite(d.x) && Number.isFinite(d.y) && ["FIELD", "LABYRINTH", "BOSS", "TOWN"].includes(d.scene)).map((d) => ({ itemId: d.itemId, n: clamp(Math.floor(d.n) || 1, 1, 99), x: clamp(d.x, 0.6, (d.scene === "TOWN" ? 28 : d.scene === "FIELD" ? 42 : d.scene === "LABYRINTH" ? 64 : 18) - 0.6), y: clamp(d.y, 0.6, (d.scene === "TOWN" ? 28 : d.scene === "FIELD" ? 42 : d.scene === "LABYRINTH" ? 64 : 18) - 0.6), scene: d.scene, floor: clamp(d.floor || 1, 1, 20) }));
      const hasR = (id) => Object.prototype.hasOwnProperty.call(CHARACTER_ROSTER, id);
      S.player.unlockedChars = [...new Set((Array.isArray(S.player.unlockedChars) ? S.player.unlockedChars : ["NOVICE"]).filter(hasR))];
      if (!S.player.unlockedChars.includes("NOVICE"))
        S.player.unlockedChars.unshift("NOVICE");
      if (S.player.bossCleared && S.player.bossCleared[1] && !S.player.unlockedChars.includes("BLACK_SWORDSMAN"))
        S.player.unlockedChars.push("BLACK_SWORDSMAN");
      S.player.deadChars = [...new Set((Array.isArray(S.player.deadChars) ? S.player.deadChars : []).filter((id) => hasR(id) && id !== "NOVICE"))];
      S.player.leaderId = hasR(S.player.leaderId) && S.player.unlockedChars.includes(S.player.leaderId) && !S.player.deadChars.includes(S.player.leaderId) ? S.player.leaderId : "NOVICE";
      S.player.partnerId = hasR(S.player.partnerId) && S.player.unlockedChars.includes(S.player.partnerId) && S.player.partnerId !== S.player.leaderId && !S.player.deadChars.includes(S.player.partnerId) ? S.player.partnerId : null;
      S.player._partnerHp = S.player.partnerHp == null ? null : clamp(+S.player.partnerHp || 0, 0, 9999);
      S.player._partnerDown = !!S.player.partnerDown;
      S.player.switchCd = clamp(+S.player.switchCd || 0, 0, 12);
      S.player.ultCd = clamp(+S.player.ultCd || 0, 0, 16);
      S.partner = null;
      S.player.equip = S.player.equip && typeof S.player.equip === "object" ? S.player.equip : {};
      S.player.bag = S.player.bag && typeof S.player.bag === "object" ? S.player.bag : {};
      for (const id in S.player.bag) {
        if (!Object.prototype.hasOwnProperty.call(ITEM_CONFIG, id) || !Number.isFinite(+S.player.bag[id]) || +S.player.bag[id] <= 0)
          delete S.player.bag[id];
        else
          S.player.bag[id] = clamp(Math.floor(+S.player.bag[id]), 0, 9999);
      }
      for (const s of ["WEAPON", "OFFHAND", "HELM", "ARMOR", "GLOVES", "BOOTS", "ACCESSORY"]) {
        const eid = S.player.equip[s];
        if (eid && (!Object.prototype.hasOwnProperty.call(ITEM_CONFIG, eid) || ITEM_CONFIG[eid].slot !== s))
          S.player.equip[s] = s === "WEAPON" ? "WPN_TRAINING_SWORD" : null;
        else if (eid === undefined)
          S.player.equip[s] = null;
      }
      if (!S.player.equip.WEAPON)
        S.player.equip.WEAPON = "WPN_TRAINING_SWORD";
      /* 10-3-2 charStates 淨化：只留名冊角色、hpRatio clamp、裝備槽位驗證；
         已解鎖角色全數補齊（雙人裝備不崩），隊長裝備以 player.equip 為準同步 */
      S.player.charStates = S.player.charStates && typeof S.player.charStates === "object" && !Array.isArray(S.player.charStates) ? S.player.charStates : {};
      for (const _cid in S.player.charStates) {
        if (!hasR(_cid)) { delete S.player.charStates[_cid]; continue; }
        const _cs = S.player.charStates[_cid] && typeof S.player.charStates[_cid] === "object" ? S.player.charStates[_cid] : {};
        const _ceq = _cs.equip && typeof _cs.equip === "object" && !Array.isArray(_cs.equip) ? _cs.equip : {};
        const _cleanEq = {};
        for (const _slot of ["WEAPON", "OFFHAND", "HELM", "ARMOR", "GLOVES", "BOOTS", "ACCESSORY"]) {
          const _eid = _ceq[_slot];
          _cleanEq[_slot] = _eid && Object.prototype.hasOwnProperty.call(ITEM_CONFIG, _eid) && ITEM_CONFIG[_eid].slot === _slot ? _eid : null;
        }
        S.player.charStates[_cid] = { hpRatio: Number.isFinite(+_cs.hpRatio) ? clamp(+_cs.hpRatio, 0, 1) : 1, equip: _cleanEq };
      }
      for (const _uid of S.player.unlockedChars)
        if (!S.player.charStates[_uid])
          S.player.charStates[_uid] = { hpRatio: 1, equip: { WEAPON: null, OFFHAND: null, HELM: null, ARMOR: null, GLOVES: null, BOOTS: null, ACCESSORY: null } };
      if (S.player.charStates[S.player.leaderId])
        S.player.charStates[S.player.leaderId].equip = Object.assign({}, S.player.equip);
      S.player.floor = clamp(Math.floor(+S.player.floor) || 1, 1, 20);
      S.player.unlocked = clamp(Math.floor(+S.player.unlocked) || 1, 1, 20);
      S.player.dualBlades = !!S.player.dualBlades || !!(S.player.bossCleared && S.player.bossCleared[5]);
      S.player.argoIntel = S.player.argoIntel && typeof S.player.argoIntel === "object" && !Array.isArray(S.player.argoIntel) ? S.player.argoIntel : {};
      S.player.argoQuests = S.player.argoQuests && typeof S.player.argoQuests === "object" && !Array.isArray(S.player.argoQuests) ? S.player.argoQuests : {};
      S.player.argoUnlockedFloors = Array.isArray(S.player.argoUnlockedFloors) ? [...new Set(S.player.argoUnlockedFloors.map((f) => +f).filter((f) => f >= 1 && f <= 20))] : [];
      for (let f = 1;f <= 20; f++)
        if (S.player.argoIntel[f] && !S.player.argoUnlockedFloors.includes(f))
          S.player.argoUnlockedFloors.push(f);
      S.player.argoUnlocked = !!S.player.argoUnlocked;
      S.player.buffAllT = 0;
      S.player.level = clamp(Math.floor(+S.player.level) || 1, 1, 999); /* 10-3-1 成就專攻修復：原 clamp 99 會在讀檔砍掉 Lv100+，與 #099 Lv150 衝突 */
      if (!["TOWN", "FIELD", "LABYRINTH", "BOSS"].includes(S.player.scene))
        S.player.scene = "TOWN";
      {
        const _mw = S.player.scene === "TOWN" ? 28 : S.player.scene === "FIELD" ? 42 : S.player.scene === "LABYRINTH" ? 64 : 18;
        S.player.x = clamp(+S.player.x || _mw / 2, 0.6, _mw - 0.6);
        S.player.y = clamp(+S.player.y || _mw / 2, 0.6, _mw - 0.6);
        if (S.player.lost && Number.isFinite(+S.player.lost.x)) {
          const _lw = S.player.lost.scene === "TOWN" ? 28 : S.player.lost.scene === "LABYRINTH" ? 64 : 42;
          S.player.lost.x = clamp(+S.player.lost.x, 0.6, _lw - 0.6);
          S.player.lost.y = clamp(+S.player.lost.y, 0.6, _lw - 0.6);
        }
      }
      if (S.player.lost && !Object.prototype.hasOwnProperty.call(ITEM_CONFIG, S.player.lost.itemId))
        S.player.lost = null;
      if (!Number.isFinite(+S.player.hp) || +S.player.hp <= 0) {
        S.player.hp = maxHp();
        S.player.scene = "TOWN";
        S.player.poison = 0;
      } else
        S.player.hp = clamp(+S.player.hp, 1, maxHp());
      S.player.playerName = sanitizeSaveText(S.player.playerName, 12) || "無名攻略者";
      if (!CAPE_COLORS[S.player.capeColor])
        S.player.capeColor = "deepBlue";
      S.player.hasSeenIntro = !!S.player.hasSeenIntro;
      S.player.hasSeenFieldGuide = !!S.player.hasSeenFieldGuide;
      S.player.hasSeenGuide = !!S.player.hasSeenGuide || S.player.hasSeenIntro;
      S.player.title = sanitizeSaveText(S.player.title, 20) || (S.player.bossCleared && S.player.bossCleared[10] ? "前線攻略組英雄" : null);
      S.player.cleared = !!S.player.cleared || !!(S.player.bossCleared && (S.player.bossCleared[20] || S.player.bossCleared[10]));
      S.player.bondStories = S.player.bondStories && typeof S.player.bondStories === "object" && !Array.isArray(S.player.bondStories) ? S.player.bondStories : {};
      S.player.sideQuests = S.player.sideQuests && typeof S.player.sideQuests === "object" && !Array.isArray(S.player.sideQuests) ? S.player.sideQuests : {};
      ensureSideState(); /* 10-3-3：讀檔即正規化已知支線狀態（亂序/舊格式防呆） */
      S.player.endingSeen = !!S.player.endingSeen;
      S.player.starburst16 = !!S.player.starburst16;
      S.player.elucidatorPlus20 = !!S.player.elucidatorPlus20;
      S.player.slowT = 0;
      S.player.mainQuests = S.player.mainQuests && typeof S.player.mainQuests === "object" && !Array.isArray(S.player.mainQuests) ? S.player.mainQuests : {};
      for (let f = 1;f <= 20; f++) {
        const q = S.player.mainQuests[f];
        if (q && !["available", "active", "ready", "done"].includes(q.state))
          delete S.player.mainQuests[f];
        else if (q) {
          q.counts = q.counts && typeof q.counts === "object" ? q.counts : {};
          for (const k in q.counts)
            q.counts[k] = clamp(Math.floor(+q.counts[k]) || 0, 0, 999);
        }
      }
      snapshotKnownSaveAt(); /* 10-3-4：讀檔即同步衝突基準 */
      S._staleTab = false;
      return true;
    } catch (e) {
      try {
        Object.assign(S.player, JSON.parse(_snap));
      } catch (_) {}
      return false;
    }
  } catch (e) {
    return false;
  }
}
function isWall(x, y) {
  if (isWaterCell(x, y))
    return true;
  if (S.player && S.player.scene === "TOWN" && townRiverAt1041(x, y, S.player.floor)) /* 10-4-1：河道擋移動（橋面除外） */
    return true;
  if (S.player && S.player.scene === "TOWN" && S.player.floor === 1 && townRingCanalAt1065(x, y)) /* 10-6-5：環形水道擋移動（橋面除外） */
    return true;
  if (S.player && S.player.scene === "FIELD" && (fieldShapeBlocked1065(S.player.floor, x, y) && !(S.map.labEntrance104 && Math.hypot(x - S.map.labEntrance104.x, y - S.map.labEntrance104.y) <= 3.2) || fieldRiverAt1065(S.player.floor, x, y))) /* 10-6-5：野外山壁邊界＋河道擋移動 */
    return true;
  if (x < 0.6 || y < 0.6 || x > S.map.w - 0.6 || y > S.map.h - 0.6)
    return true;
  if (S.map.walls) {
    const gx = Math.floor(x), gy = Math.floor(y);
    if (gy < 0 || gx < 0 || gy >= S.map.h || gx >= S.map.w || S.map.walls[gy][gx] === 1)
      return true;
  }
  return false;
}
function moveEntity(e, dx, dy) {
  const _solids104 = [...(S.map.pillars || []).map((p) => ({ x: p.x, y: p.y, r: 0.75 })), ...(S.map.obstacles || []), ...(S.map.landmarks || []).map((p) => ({ x: p.x, y: p.y, r: p.collisionR || 0.8 })), ...(S.map.props || []).filter((p) => p.kind === "lab").map((p) => ({ x: p.x, y: p.y, r: 0.65 })), ...(S.map.townSolids1041 || [])]; /* 10-4-1：城鎮物件推擠碰撞 */
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.08));
  const sx = dx / steps, sy = dy / steps;
  for (let i = 0;i < steps; i++) {
    if (!isWall(e.x + sx, e.y))
      e.x += sx;
    if (!isWall(e.x, e.y + sy))
      e.y += sy;
    e.x = clamp(e.x, 0.6, S.map.w - 0.6);
    e.y = clamp(e.y, 0.6, S.map.h - 0.6);
    for (const p of _solids104) { /* 10-4：石柱＋不可穿越物件＋地標＋迷宮入口統一推擠碰撞（玩家/怪物/搭檔皆然） */
      const rr = p.r || 0.75, d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < rr) {
        if (d < 0.001) {
          e.x = p.x + rr;
        } else {
          e.x = p.x + (e.x - p.x) / d * rr;
          e.y = p.y + (e.y - p.y) / d * rr;
        }
      }
    }
    e.x = clamp(e.x, 0.6, S.map.w - 0.6);
    e.y = clamp(e.y, 0.6, S.map.h - 0.6);
  }
}
function mouseWorld() {
  return screenToWorld(mouse.x - S.W / 2 - S.cam.x, mouse.y - S.H / 2 - S.cam.y);
}
function hasLOS(a, b) {
  const steps = 8;
  for (let i = 1;i < steps; i++) {
    const x = a.x + (b.x - a.x) * i / steps, y = a.y + (b.y - a.y) * i / steps;
    if (S.map.walls && S.map.walls[Math.floor(y)] && S.map.walls[Math.floor(y)][Math.floor(x)] === 1)
      return false;
  }
  return true;
}
var joyVec = { x: 0, y: 0 };
function drawTile(x, y, color) {
  const s = worldToScreen(x, y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - CONFIG.TILE_H / 2);
  ctx.lineTo(cx + CONFIG.TILE_W / 2, cy);
  ctx.lineTo(cx, cy + CONFIG.TILE_H / 2);
  ctx.lineTo(cx - CONFIG.TILE_W / 2, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.18)";
  ctx.stroke();
}
function poly(pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath();
  ctx.fill();
}
function circ(x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
}
function ell(x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 7);
  ctx.fill();
}
function line(x1, y1, x2, y2, color, w) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w || 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.lineCap = "butt";
}
function drawWeaponShape(x, y, ang, kind, color, scale, glow) {
  ctx.save();
  if (glow) {
    ctx.shadowBlur = 18;
    ctx.shadowColor = glow;
  }
  const dx = Math.cos(ang), dy = Math.sin(ang) * 0.55, L = (kind === "RAPIER" ? 30 : kind === "AXE" ? 24 : 27) * scale;
  line(x - dx * 7 * scale, y - dy * 7 * scale + 2 * scale, x, y, color === "#fff" ? "#fff" : "#5a3a22", 3.5);
  circ(x - dx * 8 * scale, y - dy * 8 * scale + 2 * scale, 2.5 * scale, color);
  line(x, y, x + dx * L, y + dy * L - (kind === "AXE" ? 4 : 8) * scale, color, kind === "RAPIER" ? 2.5 : 4);
  if (kind === "SWORD")
    line(x, y - 1.5 * scale, x + dx * L, y + dy * L - 9.5 * scale, "rgba(255,255,255,.85)", 1.2);
  if (kind === "AXE") {
    const hx = x + dx * L, hy = y + dy * L - 4 * scale, bw2 = Math.max(6 * scale, Math.abs(dx) * 10 * scale);
    poly([[hx, hy - 11 * scale], [hx + bw2, hy], [hx, hy + 11 * scale], [hx - bw2 * 0.45, hy]], color);
  }
  if (kind === "SWORD" || kind === "KATANA")
    poly([[x + dx * L, y + dy * L - 8 * scale], [x + dx * (L + 7 * scale), y + dy * (L + 7 * scale) - 10 * scale], [x + dx * L, y + dy * L - 3 * scale]], color);
  if (kind === "SWORD")
    line(x - dy * 7 * scale, y + dx * 4 * scale, x + dy * 7 * scale, y - dx * 4 * scale, color, 3);
  if (kind === "RAPIER") {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 5 * scale, 0, 7);
    ctx.stroke();
  }
  ctx.restore();
}
var CHAR_SPRITE_ALIAS = { KLEIN_KATANA: "RED_SAMURAI", SILICA_TAMER: "BEAST_TAMER" };
function charSpriteKey(id) {
  return CHAR_SPRITE_ALIAS[id] || id;
}
function charSpriteConfig(id) {
  return ASSET_CONFIG.CHARS[charSpriteKey(id)] || null;
}
function bossSpriteFloor(e) {
  const m = e && e.cfg && String(e.cfg.id || "").match(/^BOSS_F(\d+)_/);
  return m ? +m[1] : S.player && S.player.floor || 1;
}
function bossSpriteConfig(e) {
  return ASSET_CONFIG.BOSSES[bossSpriteFloor(e)] || null;
}
var SpriteAssets = {
  images: {},
  status: {},
  started: false,
  entries() {
    const out = [];
    for (const k of Object.keys(ASSET_CONFIG.CHARS)) {
      if (!heroArtEnabled106()) continue; /* 10-6 關閉態開頁不載入主角團小圖 */
      out.push(["char:" + k, ASSET_CONFIG.CHARS[k]]);
    }
    for (const k of Object.keys(ASSET_CONFIG.BOSSES))
      out.push(["boss:" + k, ASSET_CONFIG.BOSSES[k]]);
    for (const k of Object.keys(ASSET_CONFIG.NPCS || {}))
      out.push(["npc:" + k, ASSET_CONFIG.NPCS[k]]);
    for (const k of Object.keys(ASSET_CONFIG.BUSTS || {})) {
      if (!heroArtEnabled106() && HERO_BUST_KEYS_106[k]) continue; /* 10-6 關閉態不預載主角半身，NPC 半身照常 */
      out.push(["bust:" + k, ASSET_CONFIG.BUSTS[k]]); /* 10-5 半身預載（對話A/B槽即開即顯，失敗走fallback鏈） */
    }
    for (const k of Object.keys(ASSET_CONFIG.MOBS || {}))
      out.push(["mob:" + k, { src: "./assets/mobs/" + ASSET_CONFIG.MOBS[k] + ".webp", scale: (ASSET_CONFIG.MOB_ART_1068 && ASSET_CONFIG.MOB_ART_1068[k] && ASSET_CONFIG.MOB_ART_1068[k].scale) || 1, offsetY: 0, flipDefault: false }]); /* 10-6-8 怪物scale倍率表 */
    for (const k of Object.keys(ASSET_CONFIG.PROPS || {}))
      out.push(["prop:" + k, { src: ASSET_CONFIG.PROPS[k], scale: 1, offsetY: 0, flipDefault: false }]);
    return out;
  },
  loadAll() {
    if (this.started)
      return false;
    this.started = true;
    for (const [k, cfg] of this.entries())
      this.loadOne(k, cfg);
    return true;
  },
  loadHeroArt106() { /* 10-6 切回開啟：補載主角 char/bust（已 ready/loading 者 loadOne 自行跳過） */
    for (const k of Object.keys(ASSET_CONFIG.CHARS)) this.loadOne("char:" + k, ASSET_CONFIG.CHARS[k]);
    for (const k of Object.keys(ASSET_CONFIG.BUSTS || {}))
      if (HERO_BUST_KEYS_106[k]) this.loadOne("bust:" + k, ASSET_CONFIG.BUSTS[k]);
    return true;
  },
  loadOne(key, cfg) {
    if (!cfg || !cfg.src || this.status[key] === "loading" || this.status[key] === "ready")
      return false;
    this.status[key] = "loading";
    try {
      const img = new Image;
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled && this.status[key] === "loading")
          this.status[key] = "timeout";
      }, ASSET_CONFIG.timeoutMs);
      img.onload = () => {
        settled = true;
        clearTimeout(timer);
        this.images[key] = img;
        this.status[key] = "ready";
      };
      img.onerror = () => {
        /* 10-5-4 預載失敗 cache-bust 重試一次（Pages 快取舊 404/混版），再失敗才標 error */
        if (!img.getAttribute("data-retry1054")) {
          img.setAttribute("data-retry1054", "1");
          img.src = String(cfg.src).split("?")[0] + "?v=10-6-9&r=1";
          return;
        }
        settled = true;
        clearTimeout(timer);
        delete this.images[key];
        this.status[key] = "error";
      };
      img.src = cfg.src;
    } catch (e) {
      this.status[key] = "error";
    }
    return true;
  },
  getChar(id) {
    const k = "char:" + charSpriteKey(id);
    return this.status[k] === "ready" ? this.images[k] || null : null;
  },
  getBoss(e) {
    const k = "boss:" + bossSpriteFloor(e);
    return this.status[k] === "ready" ? this.images[k] || null : null;
  },
  getNpc(kind) {
    const k = "npc:" + kind;
    return this.status[k] === "ready" ? this.images[k] || null : null;
  },
  getBust(key) {
    const k = "bust:" + key;
    return this.status[k] === "ready" ? this.images[k] || null : null;
  },
  getMob(id) {
    const k = "mob:" + id;
    return this.status[k] === "ready" ? this.images[k] || null : null;
  },
  getProp(kind) {
    const k = "prop:" + kind;
    return this.status[k] === "ready" ? this.images[k] || null : null;
  },
  reset() {
    this.images = {};
    this.status = {};
    this.started = false;
  }
};
function spriteFlip(e, cfg) {
  const left = Math.cos(e && e.face || 0) < 0;
  return left !== !!(cfg && cfg.flipDefault);
}
function spriteDrawRect(e, cfg, r, cx, cy, kind) {
  const base = kind === "boss" ? r * 4 : kind === "mob" ? r * 4.2 : r * 4.5, w = base * (cfg && cfg.scale || 1), h = w, anchorY = cy + (cfg && cfg.offsetY || 0);
  return { x: cx - w / 2, y: anchorY - h, w, h, anchorX: cx, anchorY, flip: spriteFlip(e, cfg) };
}
function drawSpriteImage(img, rect, flash, tint) {
  ctx.save();
  if (rect.flip) {
    ctx.translate(rect.anchorX * 2, 0);
    ctx.scale(-1, 1);
  }
  if (tint) {
    try {
      ctx.filter = tint;
    } catch (e) {}
  }
  ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);
  if (flash) {
    try {
      ctx.filter = "brightness(0) invert(1)";
    } catch (e) {}
    ctx.globalAlpha = 0.85;
    ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);
  }
  ctx.restore();
  return rect;
}
function drawSpriteBaseline(rect) {
  if (!S.showSpriteBaseline)
    return false;
  ctx.save();
  ctx.strokeStyle = "#ff2e2e";
  ctx.fillStyle = "#ff2e2e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rect.x, rect.anchorY);
  ctx.lineTo(rect.x + rect.w, rect.anchorY);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rect.anchorX, rect.anchorY, 4, 0, 7);
  ctx.fill();
  ctx.restore();
  return true;
}
function drawHero(e, id, r, isPlayer, cx, cy) {
  const down = e.down || isPlayer && S.player.dead;
  const st0 = CHAR_STYLE[id] || CHAR_STYLE.NOVICE;
  const st = down ? { cape: "#4a4a52", body: "#6a6a72", trim: "#9a9aa2", weapon: "#8a8a92", kind: st0.kind } : isPlayer && CAPE_COLORS[S.player.capeColor] ? Object.assign({}, st0, { cape: CAPE_COLORS[S.player.capeColor].hex }) : st0, flash = e.flash > 0;
  const _scfg = charSpriteConfig(id), _simg = heroArtEnabled106() ? SpriteAssets.getChar(id) : null; /* 10-6 關閉走下方 CHAR_STYLE 幾何繪製 */
  if (_simg && _scfg) {
    const _down = e.down || isPlayer && S.player.dead, _bob = _down ? 0 : Math.sin(S.time * 9 + (e.x + e.y) * 2) * 1.6, _rect = spriteDrawRect(e, _scfg, r, cx, cy - (e.z || 0) * 40 + _bob, "char");
    ctx.save();
    if (_down)
      ctx.globalAlpha = 0.65;
    drawSpriteImage(_simg, _rect, e.flash > 0, _scfg.tint || null);
    ctx.restore();
    drawSpriteBaseline(_rect);
    const _atk = !_down && (isPlayer ? S.player.swing > 0 || S.player.state === "sonicDash" || S.player.state === "sonicWindup" || S.player.state === "sonicStun" : e.swing > 0);
    if (_atk) {
      const _glow = isPlayer ? weaponGlowColor() : null, _arc = _glow || "#dfe8ff";
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.strokeStyle = _arc;
      ctx.shadowBlur = 16;
      ctx.shadowColor = _arc;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 1.1 + _bob, r * 1.9, r * 1.05, 0, e.face - 0.9, e.face + 0.9);
      ctx.stroke();
      if (_glow) {
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.ellipse(cx, cy - r * 1.1 + _bob, r * 1.9, r * 1.05, 0, e.face - 0.9, e.face + 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }
    return _rect;
  }
  const wide = id === "AGIL_AXE" ? 1.25 : 1, bob = down ? 0 : Math.sin(S.time * 9 + (e.x + e.y) * 2) * 1.6, by = cy - r * 1.35 - (e.z || 0) * 40 + bob;
  const fx = Math.cos(e.face), fy = Math.sin(e.face);
  if (id === "FLASH_RAPIER" && !flash && !down)
    for (let i = 1;i <= 3; i++)
      ell(cx - fx * i * 9, by + fy * i * 4, r * 0.8 * wide, r * 0.95, "rgba(255,140,190," + (0.28 - i * 0.07) + ")");
  const sway = Math.sin(S.time * 7 + (e.x - e.y) * 3) * 5 - (e.vx || 0) * 2;
  ctx.strokeStyle = flash ? "#fff" : down ? "rgba(140,140,150,.5)" : "rgba(0,229,255,.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, r * 1.05 * wide, r * 0.42, 0, 0, 7);
  ctx.stroke();
  const cg = ctx.createLinearGradient(cx, by - r, cx, cy + 4);
  cg.addColorStop(0, flash ? "#fff" : st.cape);
  cg.addColorStop(1, flash ? "#fff" : "#0a0f1e");
  poly([[cx - r * wide, by - r * 0.4], [cx + r * wide, by - r * 0.4], [cx + sway - fx * 6, cy + 2]], cg);
  line(cx - r * wide, by - r * 0.4, cx + sway - fx * 6, cy + 2, flash ? "#fff" : st.trim, 1.5);
  line(cx + r * wide, by - r * 0.4, cx + sway - fx * 6, cy + 2, flash ? "#fff" : st.trim, 1.5);
  const bg2 = ctx.createLinearGradient(cx - r * wide, by, cx + r * wide, by);
  bg2.addColorStop(0, flash ? "#fff" : "#101623");
  bg2.addColorStop(0.5, flash ? "#fff" : st.body);
  bg2.addColorStop(1, flash ? "#fff" : "#05070d");
  ell(cx, by, r * wide, r * 1.05, bg2);
  circ(cx - r * wide * 0.82, by - r * 0.55, r * 0.34, flash ? "#fff" : st.trim);
  circ(cx + r * wide * 0.82, by - r * 0.55, r * 0.34, flash ? "#fff" : st.trim);
  line(cx - r * 0.6 * wide, by + r * 0.42, cx + r * 0.6 * wide, by + r * 0.42, flash ? "#fff" : "#3a2a18", 3);
  circ(cx, by + r * 0.42, 2.5, flash ? "#fff" : down ? "#8a8a92" : "#ffd76a");
  line(cx, by - r * 0.7, cx, by + r * 0.4, flash ? "#fff" : "rgba(255,255,255,.35)", 1.2);
  ctx.strokeStyle = flash ? "#fff" : down ? "rgba(140,140,150,.45)" : "rgba(0,229,255,.45)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, by, r * wide, r * 1.05, 0, 0, 7);
  ctx.stroke();
  ell(cx, by - r * 0.18, r * 0.72 * wide, r * 0.78, flash ? "#fff" : st.trim);
  circ(cx, by - r * 1.05, r * 0.52, flash ? "#fff" : down ? "#9a9aa2" : id === "AGIL_AXE" ? "#8a5a34" : "#f2c9a0");
  const hair = down ? "#55555e" : id === "FLASH_RAPIER" ? "#7a4a26" : id === "LISBETH" ? "#d96a8a" : id === "SACHI" ? "#2c3a55" : id === "YUI" ? "#1a1a22" : "#16181f";
  if (id !== "AGIL_AXE") {
    for (let hi2 = -2;hi2 <= 2; hi2++)
      poly([[cx + hi2 * r * 0.22 - r * 0.13, by - r * 1.32], [cx + hi2 * r * 0.22 + r * 0.13, by - r * 1.32], [cx + hi2 * r * 0.3, by - r * (1.72 - Math.abs(hi2) * 0.13)]], flash ? "#fff" : hair);
    ell(cx, by - r * 1.3, r * 0.52, r * 0.3, flash ? "#fff" : hair);
  }
  const gx = cx + fx * r * 0.34, gy = by - r * 1.08 + fy * r * 0.18;
  ell(gx, gy, r * 0.42, r * 0.2, flash ? "#fff" : down ? "#7a7a82" : "#00E5FF");
  line(gx - r * 0.42, gy, gx + r * 0.42, gy, flash ? "#fff" : "#0a2a3a", 2);
  const lv = isPlayer && !down ? weaponUpgradeLv() : 0, glow = isPlayer && !down ? weaponGlowColor() : null;
  const kind = isPlayer ? WEAPON_TYPE_OF[S.player.equip.WEAPON] || st.kind : st.kind;
  const swingA = e.face + (isPlayer && S.player.swing > 0 ? Math.sin((0.18 - S.player.swing) / 0.18 * Math.PI) * 0.9 - 0.45 : 0.5);
  drawWeaponShape(cx + fx * r * 0.7, by + 2, swingA, kind, flash ? "#fff" : glow || st.weapon, r / 15, glow);
  if (id === "BLACK_SWORDSMAN" && isPlayer && S.player.ultCd > 15 && S.player.state === "sonicStun")
    drawWeaponShape(cx - fx * r * 0.7, by + 2, swingA + 2.6, "SWORD", flash ? "#fff" : "#7bc4ff", r / 15, "#3d7bd6");
  if (id === "LISBETH" && !flash) {
    line(cx - r * wide, by - r * 0.5, cx + r * wide, by - r * 0.5, st.trim, 3);
    circ(cx, by - r * 0.1, 4, st.trim);
  }
}
function drawMonsterArt(e, r, cx, cy) {
  const id = e.cfg.id, flash = e.flash > 0, F = (c) => flash ? "#fff" : c, bob = Math.sin(S.time * 8 + e.x * 3 + e.y) * 2;
  if (!e.isBoss && (ASSET_CONFIG.MOBS || {})[id]) {
    const _mi = SpriteAssets.getMob(id);
    if (_mi) {
      const _cfg = { scale: (ASSET_CONFIG.MOB_ART_1068 && ASSET_CONFIG.MOB_ART_1068[id] && ASSET_CONFIG.MOB_ART_1068[id].scale) || 1, offsetY: 0, flipDefault: false }, _rect = spriteDrawRect(e, _cfg, r, cx, cy - (e.z || 0) * 40 + bob * 0.5, "mob"); /* 10-6-8 */
      drawSpriteImage(_mi, _rect, flash);
      if (id === "SMILING_ASSASSIN" && !flash) { /* 10-4-6 B7：紅領巾＋笑臉徽記，雪地/暗地皆可辨識非黑球 */
        ctx.save();
        ctx.fillStyle = "#c22e3a";
        ctx.beginPath(); ctx.moveTo(_rect.x + _rect.w * 0.3, _rect.y + _rect.h * 0.34); ctx.lineTo(_rect.x + _rect.w * 0.7, _rect.y + _rect.h * 0.34); ctx.lineTo(_rect.x + _rect.w * 0.5, _rect.y + _rect.h * 0.52); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(_rect.x + _rect.w * 0.5, _rect.y + _rect.h * 0.4, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.fillStyle = "#ffe9a8"; circ(_rect.x + _rect.w * 0.5 - 4, _rect.y + _rect.h * 0.4 - 3, 1.6, "#ffe9a8"); circ(_rect.x + _rect.w * 0.5 + 4, _rect.y + _rect.h * 0.4 - 3, 1.6, "#ffe9a8");
        ctx.restore();
      }
      if ((id === "ROYAL_KNIGHT" || id === "ROYAL_GUARD") && !flash) { /* 10-4-7：金羽飾＋白盾金十字徽記 */
        ctx.save();
        ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(_rect.x + _rect.w * 0.5, _rect.y + _rect.h * 0.1);
        ctx.quadraticCurveTo(_rect.x + _rect.w * 0.62, _rect.y - _rect.h * 0.06, _rect.x + _rect.w * 0.78, _rect.y + _rect.h * 0.02); ctx.stroke();
        ctx.strokeStyle = "#fff2d8"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(_rect.x + _rect.w * 0.5, _rect.y + _rect.h * 0.1);
        ctx.quadraticCurveTo(_rect.x + _rect.w * 0.4, _rect.y - _rect.h * 0.04, _rect.x + _rect.w * 0.26, _rect.y + _rect.h * 0.04); ctx.stroke();
        const _shx = _rect.x + _rect.w * 0.2, _shy = _rect.y + _rect.h * 0.52;
        ctx.fillStyle = "#f4f0e8"; ctx.strokeStyle = "#c9932e"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(_shx - 11, _shy - 13); ctx.lineTo(_shx + 11, _shy - 13);
        ctx.lineTo(_shx + 11, _shy + 4); ctx.quadraticCurveTo(_shx + 11, _shy + 14, _shx, _shy + 19);
        ctx.quadraticCurveTo(_shx - 11, _shy + 14, _shx - 11, _shy + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#c9932e"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(_shx, _shy - 9); ctx.lineTo(_shx, _shy + 12);
        ctx.moveTo(_shx - 6, _shy - 2); ctx.lineTo(_shx + 6, _shy - 2); ctx.stroke();
        ctx.restore();
      }
      drawSpriteBaseline(_rect);
      return _rect;
    }
  }
  if (e.isBoss) {
    const _bcfg = bossSpriteConfig(e), _bimg = SpriteAssets.getBoss(e);
    if (_bimg && _bcfg) {
      const _rect = spriteDrawRect(e, _bcfg, r, cx, cy - (e.z || 0) * 40, "boss");
      if (e.enraged) {
        ctx.save();
        ctx.shadowBlur = 28;
        ctx.shadowColor = "#ff2e2e";
        ctx.strokeStyle = "rgba(255,46,46,.9)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.65, r * 0.82, 0, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,46,46," + (0.16 + 0.08 * Math.sin(S.time * 8)) + ")";
        ctx.beginPath();
        ctx.ellipse(cx, _rect.y + _rect.h / 2, _rect.w * 0.58, _rect.h * 0.52, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      drawSpriteImage(_bimg, _rect, flash);
      drawSpriteBaseline(_rect);
      return _rect;
    }
  }
  const fx = Math.cos(e.face), fy = Math.sin(e.face), by = cy - r * 1.2 - (e.z || 0) * 40;
  if (e.isBoss) {
    ell(cx, cy, r * 1.5, r * 0.75, "rgba(255,190,60," + (0.13 + 0.06 * Math.sin(S.time * 5)) + ")");
    ctx.strokeStyle = "rgba(255,200,80,.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.5, r * 0.75, 0, 0, 7);
    ctx.stroke();
  }
  if (id === "SLIME") {
    ell(cx, cy - 6 + bob * 0.4, r * 1.05, r * 0.9, F("rgba(95,211,95,.75)"));
    circ(cx, cy - 10 + bob * 0.4, r * 0.38, F("#d8ffd8"));
    circ(cx - 5, cy - 16 + bob * 0.4, 3, F("#123"));
    circ(cx + 5, cy - 16 + bob * 0.4, 3, F("#123"));
  } else if (id === "BOAR") {
    const charging = e.windup && e.windup.sk && e.windup.sk.effect === "CHARGE";
    const pg = ctx.createLinearGradient(cx, by - r, cx, by + r);
    pg.addColorStop(0, F("#8a5f3a"));
    pg.addColorStop(1, F("#3d2817"));
    if (charging && !flash) {
      ctx.save();
      ctx.shadowBlur = 16;
      ctx.shadowColor = "rgba(255,40,40," + (0.6 + 0.4 * Math.sin(S.time * 22)) + ")";
    }
    ell(cx, by + 8, r * 1.3, r * 0.88, pg);
    if (charging && !flash)
      ctx.restore();
    for (let mi = 0;mi < 6; mi++) {
      const mx = cx - r * 1.05 + mi * r * 0.42;
      poly([[mx, by - r * 0.52], [mx + r * 0.2, by - r * 1.02], [mx + r * 0.4, by - r * 0.52]], F("#2e1f12"));
    }
    circ(cx + fx * r * 1.05, by + 4, r * 0.58, F("#7a5230"));
    ell(cx + fx * r * 1.45, by + 8, r * 0.3, r * 0.24, F("#a87a52"));
    circ(cx + fx * r * 1.42, by + 7, 2, F("#2e1f12"));
    circ(cx + fx * r * 1.52, by + 9, 2, F("#2e1f12"));
    ctx.strokeStyle = F("#ffffff");
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx + fx * r * 1.18 - 7, by + 12, 8, 3.4, 5.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + fx * r * 1.18 + 7, by + 12, 8, 3.4, 5.9);
    ctx.stroke();
    ctx.save();
    if (!flash) {
      ctx.shadowBlur = 9;
      ctx.shadowColor = "#ff2e2e";
    }
    circ(cx + fx * r * 0.95 - 5, by - 2, 3, F("#ff2e2e"));
    circ(cx + fx * r * 0.95 + 5, by - 2, 3, F("#ff2e2e"));
    ctx.restore();
    if (charging && !flash)
      ell(cx, by + 8, r * 1.34, r * 0.92, "rgba(255,40,40," + (0.14 + 0.12 * Math.sin(S.time * 22)) + ")");
  } else if (id === "SENTINEL") {
    ctx.fillStyle = F("#8a97ad");
    ctx.fillRect(cx - r, by - r, r * 2, r * 2.1);
    ctx.fillStyle = F("#5a6a82");
    ctx.fillRect(cx - r * 0.7, by - r * 1.35, r * 1.4, r * 0.5);
    ell(cx + fx * r * 1.05, by + 4, r * 0.62, r * 0.95, F("#3d7bd6"));
    ctx.strokeStyle = F("#00E5FF");
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx + fx * r * 1.05, by + 4, r * 0.62, r * 0.95, 0, 0, 7);
    ctx.stroke();
    circ(cx, by - r * 0.55, 4, F("#00E5FF"));
  } else if (id === "WASP") {
    const hz = by - 14 + bob;
    ell(cx - 14, hz - 8, 15, 6, F("rgba(220,240,255,.65)"));
    ell(cx + 14, hz - 8, 15, 6, F("rgba(220,240,255,.65)"));
    poly([[cx, hz - r], [cx + r * 0.85, hz], [cx, hz + r], [cx - r * 0.85, hz]], F("#e8c832"));
    line(cx - r * 0.5, hz - 4, cx + r * 0.5, hz - 4, F("#1a1a22"), 5);
    line(cx - r * 0.62, hz + 6, cx + r * 0.62, hz + 6, F("#1a1a22"), 5);
    poly([[cx - fx * r, hz + 4], [cx - fx * (r + 13), hz + 12], [cx - fx * r * 0.7, hz + 10]], F("#9b4dff"));
  } else if (id === "LIZARDMAN" || id === "GOLDEN_LIZARD") {
    const gold = id === "GOLDEN_LIZARD";
    const tw = Math.sin(S.time * 6 + e.x) * 7;
    line(cx - fx * r, by + 10, cx - fx * r * 2.1 + tw, by + 18, F(gold ? "#c9932e" : "#2e6e46"), 6);
    ell(cx, by, r * 0.95, r * 1.05, F(gold ? "#e8b83d" : "#3f7d52"));
    for (let i = 0;i < 3; i++)
      poly([[cx - 9 + i * 9, by - r * 0.95], [cx - 4 + i * 9, by - r * 1.3], [cx + 1 + i * 9, by - r * 0.95]], F(gold ? "#fff2b0" : "#7bc48a"));
    if (gold)
      poly([[cx, by - r * 0.7], [cx + r * 0.6, by], [cx, by + r * 0.7], [cx - r * 0.6, by]], F("#ffe98a"));
    drawWeaponShape(cx + r * 0.8, by + 4, e.face + 0.7, "SWORD", F("#dfe8ff"), 0.8, null);
    drawWeaponShape(cx - r * 0.8, by + 4, e.face - 0.7, "SWORD", F("#dfe8ff"), 0.8, null);
    circ(cx + fx * 7, by - r * 0.75, 3.5, F("#ffd23d"));
  } else if (id === "GOLEM") {
    const s2 = 1.5;
    poly([[cx - r * s2, cy], [cx - r * 0.8 * s2, by - r * s2], [cx + r * 0.7 * s2, by - r * 1.15 * s2], [cx + r * s2, cy]], F("#6e5c48"));
    line(cx - 12, by - 16, cx - 2, by + 8, F("#ff7b2e"), 3);
    line(cx + 10, by - 22, cx + 16, by + 2, F("#ff7b2e"), 3);
    line(cx - 2, by + 8, cx + 14, by + 16, F("#ffb02e"), 2.5);
    circ(cx - 7, by - r * 0.8, 4, F("#ffb02e"));
    circ(cx + 7, by - r * 0.8, 4, F("#ffb02e"));
  } else if (id === "ASSASSIN") {
    ctx.globalAlpha = flash ? 1 : 0.72;
    poly([[cx - r, cy], [cx, by - r * 1.5], [cx + r, cy]], F("#3a2a5e"));
    ctx.globalAlpha = 1;
    ell(cx + fx * 5, by - r * 0.7, r * 0.4, r * 0.22, F("#9b4dff"));
    drawWeaponShape(cx + r * 0.75, by + 6, e.face + 0.9, "SWORD", F("#cfe0ff"), 0.62, null);
    drawWeaponShape(cx - r * 0.75, by + 6, e.face - 0.9, "SWORD", F("#cfe0ff"), 0.62, null);
  } else if (id === "FALLEN_KNIGHT") {
    poly([[cx - r, by - r * 0.4], [cx + r, by - r * 0.4], [cx + Math.sin(S.time * 6) * 5, cy + 2]], F("#8e1f2e"));
    ell(cx, by, r, r * 1.1, F("#23232e"));
    poly([[cx - r * 0.6, by - r * 1.5], [cx, by - r * 1.95], [cx + r * 0.6, by - r * 1.5]], F("#3a3a4a"));
    circ(cx + fx * 6, by - r * 1.15, 3.5, F("#ff3b30"));
    drawWeaponShape(cx + fx * r * 0.8, by + 4, e.face + 0.5, "SWORD", F("#ff5a4d"), 1.05, "#c22e3a");
  } else if (id === "RAGOUT_RABBIT") {
    ell(cx - 7, by - r * 1.55, 5, 17, F("#fff"));
    ell(cx + 7, by - r * 1.55, 5, 17, F("#fff"));
    ell(cx - 7, by - r * 1.55, 2.4, 11, F("#ffb8cc"));
    ell(cx + 7, by - r * 1.55, 2.4, 11, F("#ffb8cc"));
    circ(cx, by - r * 0.35, r * 0.95, F("#ffffff"));
    circ(cx - 5, by - r * 0.5, 3.2, F("#ff2e4d"));
    circ(cx + 5, by - r * 0.5, 3.2, F("#ff2e4d"));
    for (let i = 0;i < 5; i++) {
      const a = S.time * 3 + i * 1.256, sx = cx + Math.cos(a) * (r + 9), sy = by - r * 0.3 + Math.sin(a) * 10;
      line(sx - 4, sy, sx + 4, sy, F("#ffd76a"), 2);
      line(sx, sy - 4, sx, sy + 4, F("#ffd76a"), 2);
    }
  } else if (id === "MIMIC_CHEST") {
    ctx.fillStyle = F("#8a5f2e");
    ctx.fillRect(cx - r * 1.1, by - r * 0.5, r * 2.2, r * 1.25);
    ctx.fillStyle = F("#6e4a22");
    ctx.fillRect(cx - r * 1.1, by - r * 1.05, r * 2.2, r * 0.6);
    for (let i = 0;i < 6; i++)
      poly([[cx - r + i * 7, by - r * 0.45], [cx - r + 3.5 + i * 7, by - r * 0.1], [cx - r + 7 + i * 7, by - r * 0.45]], F("#fff"));
    circ(cx, by + r * 0.25, 5, F("#ffd76a"));
  } else if (id === "BOSS_F1_ILLFANG") {
    ell(cx, by, r * 0.95, r * 1.1, F("#6e4a2e"));
    poly([[cx - r * 0.62, by - r * 1.35], [cx - r * 0.4, by - r * 1.95], [cx - r * 0.12, by - r * 1.45]], F("#8e5a3a"));
    poly([[cx + r * 0.62, by - r * 1.35], [cx + r * 0.4, by - r * 1.95], [cx + r * 0.12, by - r * 1.45]], F("#8e5a3a"));
    poly([[cx - r * 0.35, by - r * 1.2], [cx + r * 0.35, by - r * 1.2], [cx, by - r * 0.62]], F("#c9a878"));
    circ(cx - 8, by - r * 1.22, 4, F("#ff3b30"));
    circ(cx + 8, by - r * 1.22, 4, F("#ff3b30"));
    if (e.enraged)
      drawWeaponShape(cx + fx * r * 0.85, by + 6, e.face + 0.4, "SWORD", F("#ff6a4d"), 1.9, "#ff3b30");
    else {
      drawWeaponShape(cx + r * 0.9, by + 6, e.face + 0.8, "AXE", F("#c9c9d4"), 1.25, null);
      ell(cx - r * 0.95, by + 6, r * 0.55, r * 0.85, F("#5a6a82"));
    }
  } else if (id === "BOSS_F2_ASTERIUS") {
    const body = e.enraged ? "#c23a22" : "#5a4a6e";
    ell(cx, by, r * 1.1, r * 1.15, F(body));
    circ(cx, by - r * 1.15, r * 0.58, F(e.enraged ? "#e85a32" : "#7a6a8e"));
    ctx.strokeStyle = F("#e8dcc0");
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx - r * 0.72, by - r * 1.35, r * 0.42, 2.6, 5.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + r * 0.72, by - r * 1.35, r * 0.42, 3.8, 6.8);
    ctx.stroke();
    circ(cx - 8, by - r * 1.2, 4, F("#ffd23d"));
    circ(cx + 8, by - r * 1.2, 4, F("#ffd23d"));
    drawWeaponShape(cx + r, by + 8, e.face + 0.9, "AXE", F("#a8a8b8"), 1.35, e.enraged ? "#ff7b2e" : null);
    drawWeaponShape(cx - r, by + 8, e.face - 0.9, "AXE", F("#a8a8b8"), 1.35, e.enraged ? "#ff7b2e" : null);
    if (e.enraged) {
      line(cx - 14, by - 12, cx - 4, by + 14, F("#ffb02e"), 3.5);
      line(cx + 12, by - 18, cx + 18, by + 10, F("#ffb02e"), 3.5);
    }
  } else if (id === "BOSS_F3_GRIM") {
    ell(cx, cy - 4, r * 1.25, r * 0.5, F("rgba(80,40,140,.5)"));
    if (e.enraged) {
      ctx.globalAlpha = 0.4;
      poly([[cx - r * 1.9, cy], [cx - r * 1.45, by - r * 1.5], [cx - r, cy]], F("#2a2a44"));
      poly([[cx + r, cy], [cx + r * 1.45, by - r * 1.5], [cx + r * 1.9, cy]], F("#2a2a44"));
      ctx.globalAlpha = 1;
    }
    poly([[cx - r, cy], [cx, by - r * 1.7], [cx + r, cy]], F("#1c2438"));
    ell(cx, by - r * 0.95, r * 0.45, r * 0.55, F("#bfe8ff"));
    circ(cx - 6, by - r, 4, F("#00E5FF"));
    circ(cx + 6, by - r, 4, F("#00E5FF"));
    ctx.strokeStyle = F("#cfe8ff");
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx + r * 0.95, by - r * 0.55, r * 0.85, -1.9, 0.7);
    ctx.stroke();
    line(cx + r * 0.55, by + r * 0.75, cx + r * 0.95, by - r * 1.25, F("#6e4a2e"), 4);
  } else if (id === "MERMAN") {
    ell(cx, by, r * 0.9, r * 1.05, F("#2e9ec9"));
    poly([[cx - fx * r, by + 10], [cx - fx * r * 2, by + 2], [cx - fx * r * 1.8, by + 18]], F("#1d6e9e"));
    circ(cx + fx * 6, by - r * 0.7, 3.5, F("#e8fbff"));
    drawWeaponShape(cx + r * 0.8, by + 4, e.face + 0.6, "RAPIER", F("#cfeeff"), 0.95, null);
  } else if (id === "SWAMP_FROG") {
    ell(cx, by + 6, r * 1.25, r * 0.85, F("#5a8e3a"));
    circ(cx - 9, by - r * 0.65, 6, F("#a8e063"));
    circ(cx + 9, by - r * 0.65, 6, F("#a8e063"));
    circ(cx - 9, by - r * 0.65, 2.5, F("#123"));
    circ(cx + 9, by - r * 0.65, 2.5, F("#123"));
    if (e.windup)
      line(cx, by, cx + fx * r * 2.6, by + fy * r * 1.4, F("#ff8fab"), 4);
  } else if (id === "GARGOYLE") {
    poly([[cx - r * 1.7, by - r * 0.4], [cx - r * 0.5, by - r * 1.2], [cx - r * 0.4, by]], F("#5a5a72"));
    poly([[cx + r * 1.7, by - r * 0.4], [cx + r * 0.5, by - r * 1.2], [cx + r * 0.4, by]], F("#5a5a72"));
    ell(cx, by, r * 0.95, r * 1.05, F("#7a7a8e"));
    circ(cx - 6, by - r * 0.7, 3.5, F("#ff3b30"));
    circ(cx + 6, by - r * 0.7, 3.5, F("#ff3b30"));
  } else if (id === "CURSED_GHOST") {
    ctx.globalAlpha = flash ? 1 : 0.72;
    poly([[cx - r, cy], [cx, by - r * 1.6], [cx + r, cy], [cx + r * 0.5, cy - 8], [cx, cy], [cx - r * 0.5, cy - 8]], F("#b8c8e8"));
    ctx.globalAlpha = 1;
    circ(cx - 6, by - r * 0.8, 4, F("#2a1a4a"));
    circ(cx + 6, by - r * 0.8, 4, F("#2a1a4a"));
    ell(cx, by - r * 0.35, 5, 8, F("#2a1a4a"));
  } else if (id === "BOSS_F4_WISGE") {
    ell(cx, by, r * 1.05, r * 1.15, F("#1d6e9e"));
    poly([[cx, by - r * 1.9], [cx + r * 0.55, by - r * 1.1], [cx - r * 0.2, by - r * 1.05]], F("#7fd4f2"));
    circ(cx + fx * 8, by - r * 1.05, 4.5, F("#e8fbff"));
    poly([[cx - fx * r, by + 12], [cx - fx * r * 2.1, by + 4], [cx - fx * r * 1.9, by + 20]], F("#155a82"));
    drawWeaponShape(cx + r, by + 8, e.face + 0.7, "RAPIER", F("#cfeeff"), 1.5, "#29b6f6");
  } else if (id === "BOSS_F5_FOSKURUS") {
    poly([[cx - r * 1.4, cy], [cx - r * 0.9, by - r * 1.5], [cx + r * 0.8, by - r * 1.65], [cx + r * 1.4, cy]], F("#4a3a6e"));
    circ(cx, by - r * 0.9, r * 0.42, F("#b8a8ff"));
    circ(cx, by - r * 0.9, r * 0.2, F("#fff"));
    line(cx - 16, by - 10, cx - 4, by + 16, F("#8e6ee8"), 4);
    line(cx + 14, by - 16, cx + 20, by + 12, F("#8e6ee8"), 4);
    circ(cx - r * 1.15, by + 8, r * 0.5, F("#3a2a5e"));
    circ(cx + r * 1.15, by + 8, r * 0.5, F("#3a2a5e"));
  } else if (id === "CLOCKWORK_DOLL") {
    ell(cx, by, r * 0.85, r, F("#c9a227"));
    circ(cx, by - r * 0.85, r * 0.55, F("#e8c95a"));
    circ(cx - 5, by - r * 0.9, 3, F("#ff3b30"));
    circ(cx + 5, by - r * 0.9, 3, F("#ff3b30"));
    line(cx, by - r * 1.4, cx + 10, by - r * 1.75, F("#8a6d1a"), 3);
    circ(cx + 12, by - r * 1.78, 4, F("#ffd76a"));
    if (e.windup) {
      ctx.save();
      ctx.shadowBlur = 18;
      ctx.shadowColor = "#ff3b30";
      ell(cx, by, r * 1.05, r * 1.15, "rgba(255,60,40,.35)");
      ctx.restore();
    }
  } else if (id === "RED_AMBUSHER") {
    ctx.globalAlpha = flash ? 1 : 0.85;
    poly([[cx - r, cy], [cx, by - r * 1.5], [cx + r, cy]], F("#5e1420"));
    ctx.globalAlpha = 1;
    ell(cx + fx * 5, by - r * 0.7, r * 0.42, r * 0.22, F("#ff3b30"));
    drawWeaponShape(cx + r * 0.75, by + 6, e.face + 0.9, "SWORD", F("#ffb8b8"), 0.7, "#ff3b30");
  } else if (id === "GLADIATOR") {
    ell(cx, by, r * 0.95, r * 1.1, F("#8a6d3a"));
    poly([[cx - r * 0.6, by - r * 1.3], [cx, by - r * 1.8], [cx + r * 0.6, by - r * 1.3]], F("#c9932e"));
    ell(cx - fx * r * 0.9, by + 6, r * 0.55, r * 0.85, F("#6e4a22"));
    drawWeaponShape(cx + r * 0.85, by + 4, e.face + 0.6, "SWORD", F("#e8dcc0"), 0.95, null);
    circ(cx + fx * 6, by - r * 0.95, 3.5, F("#ffd23d"));
  } else if (id === "DESERT_SCORPION") {
    ell(cx, by + 6, r * 1.15, r * 0.75, F("#d4a017"));
    line(cx - fx * r, by, cx - fx * r * 1.7, by - r * 1.1, F("#b8860b"), 5);
    poly([[cx - fx * r * 1.7, by - r * 1.1], [cx - fx * r * 2, by - r * 0.7], [cx - fx * r * 1.4, by - r * 0.8]], F("#7a4a9e"));
    circ(cx + fx * r * 0.7, by - r * 0.3, 3, F("#1a1a22"));
    circ(cx + fx * r * 0.4, by - r * 0.45, 3, F("#1a1a22"));
  } else if (id === "FROST_WOLF") {
    ell(cx, by + 4, r * 1.15, r * 0.8, F("#a8d8f0"));
    circ(cx + fx * r * 1.05, by - r * 0.25, r * 0.5, F("#d8f2ff"));
    poly([[cx + fx * r * 0.8, by - r * 0.8], [cx + fx * r * 0.95, by - r * 1.25], [cx + fx * r * 1.1, by - r * 0.75]], F("#a8d8f0"));
    circ(cx + fx * r * 1.15, by - r * 0.35, 3, F("#1d6e9e"));
    line(cx - fx * r, by, cx - fx * r * 1.8, by - r * 0.5, F("#d8f2ff"), 5);
  } else if (id === "SNOW_TROLL") {
    ell(cx, by, r * 1.15, r * 1.25, F("#dfeef8"));
    circ(cx, by - r * 0.95, r * 0.55, F("#b8d8ea"));
    circ(cx - 7, by - r, 4, F("#1d3f8e"));
    circ(cx + 7, by - r, 4, F("#1d3f8e"));
    line(cx - r * 1.1, by - r * 0.2, cx - r * 1.6, by + r * 0.7, F("#b8d8ea"), 9);
    line(cx + r * 1.1, by - r * 0.2, cx + r * 1.6, by + r * 0.7, F("#b8d8ea"), 9);
  } else if (id === "CORRUPTED_TREANT") {
    poly([[cx - r * 0.7, cy], [cx - r * 0.4, by - r * 1.3], [cx + r * 0.4, by - r * 1.3], [cx + r * 0.7, cy]], F("#4a3a26"));
    circ(cx - r * 0.6, by - r * 1.45, r * 0.62, F("#3a5e2a"));
    circ(cx + r * 0.6, by - r * 1.45, r * 0.62, F("#2e4a20"));
    circ(cx, by - r * 1.75, r * 0.7, F("#476e33"));
    circ(cx - 6, by - r * 0.7, 3.5, F("#c77dff"));
    circ(cx + 6, by - r * 0.7, 3.5, F("#c77dff"));
  } else if (id === "ELF_HEAVY_GUARD") {
    ell(cx, by, r * 0.95, r * 1.1, F("#2e7d5b"));
    poly([[cx - r * 0.5, by - r * 1.35], [cx, by - r * 1.85], [cx + r * 0.5, by - r * 1.35]], F("#d8f2e0"));
    ell(cx + fx * r * 0.95, by + 6, r * 0.6, r * 0.95, F("#1d5a40"));
    ctx.strokeStyle = F("#a8e6c0");
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx + fx * r * 0.95, by + 6, r * 0.6, r * 0.95, 0, 0, 7);
    ctx.stroke();
    drawWeaponShape(cx - r * 0.85, by + 4, e.face - 0.6, "SWORD", F("#d8ffe8"), 0.95, null);
  } else if (id === "YOKAI_SAMURAI") {
    poly([[cx - r, cy], [cx, by - r * 1.45], [cx + r, cy]], F("#5e1a3a"));
    ell(cx, by - r * 0.75, r * 0.5, r * 0.55, F("#f2d8e8"));
    circ(cx - 6, by - r * 0.85, 3.5, F("#ff2e88"));
    circ(cx + 6, by - r * 0.85, 3.5, F("#ff2e88"));
    drawWeaponShape(cx + r * 0.85, by + 6, e.face + 0.5, "KATANA", F("#ffb8d8"), 1.1, "#ff2e88");
  } else if (id === "LANTERN_WISP") {
    ell(cx, by - r * 0.4 + bob, r * 0.75, r * 0.95, F("#ff9a3d"));
    ell(cx, by - r * 0.4 + bob, r * 0.45, r * 0.65, F("#ffd76a"));
    circ(cx - 5, by - r * 0.55 + bob, 3, F("#5e2a00"));
    circ(cx + 5, by - r * 0.55 + bob, 3, F("#5e2a00"));
    poly([[cx - r * 0.4, by + r * 0.5 + bob], [cx, by + r * 1.05 + bob], [cx + r * 0.4, by + r * 0.5 + bob]], F("rgba(255,122,40,.7)"));
  } else if (id === "BOSS_F6_BRAG") {
    ell(cx, by, r * 1.15, r * 1.2, F("#6e5e7e"));
    circ(cx - r * 0.55, by - r * 1.15, r * 0.52, F("#7fd4f2"));
    circ(cx + r * 0.55, by - r * 1.15, r * 0.52, F("#ff7b2e"));
    circ(cx - r * 0.62, by - r * 1.2, 4, F("#1d3f8e"));
    circ(cx - r * 0.42, by - r * 1.2, 4, F("#1d3f8e"));
    circ(cx + r * 0.42, by - r * 1.2, 4, F("#5e1400"));
    circ(cx + r * 0.62, by - r * 1.2, 4, F("#5e1400"));
    line(cx - 14, by - 8, cx - 4, by + 16, F("#7fd4f2"), 3);
    line(cx + 12, by - 12, cx + 18, by + 12, F("#ff9a3d"), 3);
  } else if (id === "BOSS_F7_NAJA") {
    ell(cx, by, r * 1.1, r * 1.1, F("#c9932e"));
    circ(cx, by - r * 0.95, r * 0.85, F(e.enraged ? "#e85a32" : "#a8763e"));
    for (let i = 0;i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      poly([[cx + Math.cos(a) * r * 0.75, by - r * 0.95 + Math.sin(a) * r * 0.75], [cx + Math.cos(a) * r * 1.25, by - r * 0.95 + Math.sin(a) * r * 1.25], [cx + Math.cos(a + 0.5) * r * 0.75, by - r * 0.95 + Math.sin(a + 0.5) * r * 0.75]], F("#8a5f1e"));
    }
    circ(cx - 8, by - r * 1.05, 4.5, F("#ff3b30"));
    circ(cx + 8, by - r * 1.05, 4.5, F("#ff3b30"));
  } else if (id === "BOSS_F8_FREYA") {
    poly([[cx - r * 1.1, cy], [cx, by - r * 1.7], [cx + r * 1.1, cy]], F("#b8e6f8"));
    ell(cx, by - r * 0.95, r * 0.5, r * 0.6, F("#f2fbff"));
    poly([[cx - r * 0.5, by - r * 1.55], [cx - r * 0.25, by - r * 2], [cx, by - r * 1.6], [cx + r * 0.25, by - r * 2], [cx + r * 0.5, by - r * 1.55]], F("#7fd4f2"));
    circ(cx - 6, by - r * 1.05, 4, F("#1d6e9e"));
    circ(cx + 6, by - r * 1.05, 4, F("#1d6e9e"));
    drawWeaponShape(cx + r * 0.9, by + 4, e.face + 0.6, "RAPIER", F("#d8f2ff"), 1.4, "#7fd4f2");
  } else if (id === "BOSS_F9_AEL" || id === "BOSS_F9_NOAH") {
    const _ael = id === "BOSS_F9_AEL";
    poly([[cx - r, cy], [cx, by - r * 1.55], [cx + r, cy]], F(_ael ? "#1d5a40" : "#3a5e1d"));
    ell(cx, by - r * 0.85, r * 0.48, r * 0.55, F("#f2e8d8"));
    poly([[cx - r * 0.55, by - r * 1.25], [cx - r * 1.05, by - r * 1.6], [cx - r * 0.3, by - r * 1.05]], F("#d8c8a8"));
    poly([[cx + r * 0.55, by - r * 1.25], [cx + r * 1.05, by - r * 1.6], [cx + r * 0.3, by - r * 1.05]], F("#d8c8a8"));
    circ(cx - 6, by - r * 0.95, 4, F(_ael ? "#3ddc5a" : "#ffd23d"));
    circ(cx + 6, by - r * 0.95, 4, F(_ael ? "#3ddc5a" : "#ffd23d"));
    drawWeaponShape(cx + r * 0.85, by + 5, e.face + 0.5, "SWORD", F("#d8ffe8"), 1.25, _ael ? "#3ddc5a" : "#ffd23d");
  } else if (id === "BOSS_F10_RAIKO") {
    poly([[cx - r * 1.15, cy], [cx, by - r * 1.6], [cx + r * 1.15, cy]], F("#3a1026"));
    ell(cx, by - r * 0.9, r * 0.52, r * 0.6, F("#f2d8e8"));
    poly([[cx - r * 0.6, by - r * 1.4], [cx, by - r * 1.95], [cx + r * 0.6, by - r * 1.4]], F("#8e2e5a"));
    circ(cx - 7, by - r, 4.5, F(e.enraged ? "#ff2e4d" : "#ff8ab0"));
    circ(cx + 7, by - r, 4.5, F(e.enraged ? "#ff2e4d" : "#ff8ab0"));
    drawWeaponShape(cx + r * 0.95, by + 6, e.face + 0.45, "KATANA", F("#ffd8e8"), 1.7, e.enraged ? "#ff2e4d" : "#ff8ab0");
  } else { /* 10-4-6 B7/A1：未知怪物專屬模板（純色身軀/腹甲/雙角/亮眼/描邊，10-4-6R 無逐幀漸層陰影），禁止無臉色球/黑球 */
    const _base1046 = /^#[0-9a-f]{6}$/i.test(e.cfg.color || "") ? e.cfg.color : "#5a6a8a";
    poly([[cx - r * 0.72, by - r * 0.92], [cx - r * 1.02, by - r * 1.5], [cx - r * 0.3, by - r * 1.08]], F(shade1045(_base1046, 70)));
    poly([[cx + r * 0.72, by - r * 0.92], [cx + r * 1.02, by - r * 1.5], [cx + r * 0.3, by - r * 1.08]], F(shade1045(_base1046, 70)));
    ell(cx, by - r * 0.12, r * 0.98, r * 1.08, F(shade1045(_base1046, 8)));
    ctx.strokeStyle = F("rgba(8,10,18,.85)"); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(cx, by - r * 0.12, r * 0.98, r * 1.08, 0, 0, 7); ctx.stroke();
    ell(cx, by + r * 0.34, r * 0.52, r * 0.58, F(shade1045(_base1046, 62)));
    circ(cx - r * 0.34, by - r * 0.52, 3.6, F("#ffd23d")); circ(cx + r * 0.34, by - r * 0.52, 3.6, F("#ffd23d"));
    ctx.strokeStyle = F("#fff"); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(cx, by - r * 0.16, r * 0.34, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    drawWeaponShape(cx + r * 0.92, by + r * 0.3, e.face + 0.8, "SWORD", F("#dfe8ff"), 0.72, null);
  }
}
function drawEntity(e, color, r, label, isPlayer) {
  const s = worldToScreen(e.x, e.y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y;
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r / 2, 0, 0, 7);
  ctx.fill();
  let _heroRect1062 = null;
  if (isPlayer)
    _heroRect1062 = drawHero(e, S.player.leaderId, r, true, cx, cy);
  else if (e.id && CHAR_STYLE[e.id])
    _heroRect1062 = drawHero(e, e.id, r, false, cx, cy);
  else if (e.cfg)
    drawMonsterArt(e, r, cx, cy);
  else {
    const bob = 0;
    ctx.fillStyle = e.flash > 0 ? "#fff" : color;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 1.4 - (e.z || 0) * 40 + bob, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#141a2e";
    ctx.beginPath();
    ctx.arc(cx + Math.cos(e.face) * r * 0.5, cy - r * 1.5 - (e.z || 0) * 40 + Math.sin(e.face) * r * 0.25, r * 0.28, 0, 7);
    ctx.fill();
  }
  if (isPlayer && weaponUpgradeLv() >= 4) {
    const lv = weaponUpgradeLv();
    ctx.save();
    ctx.shadowBlur = 18;
    ctx.shadowColor = weaponGlowColor();
    ctx.strokeStyle = ctx.shadowColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 22, 11, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
  }
  if (isPlayer && (S.player.swing > 0 || S.player.state === "sonicDash")) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const _vc = S.player._vfxCfg;
    ctx.strokeStyle = (S.player.swingKind === "skill2" || S.player.state === "sonicDash") && _vc ? _vc.trailColor : weaponGlowColor() || "#dfe8ff";
    ctx.shadowBlur = 16;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.lineWidth = 4;
    const wt2 = weaponType(), sp2 = S.player.swingKind === "skill2" ? wt2.skill2 : wt2;
    if (S.player.swingKind === "skill2" && WEAPON_TYPE_OF[S.player.equip.WEAPON] === "RAPIER") {
      for (let t2 = 0;t2 < 6; t2++) {
        const a3 = S.player.face + (t2 - 2.5) * 0.09;
        const pp2 = worldToScreen(S.player.x + Math.cos(a3) * sp2.range, S.player.y + Math.sin(a3) * sp2.range);
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.lineTo(pp2.x + S.W / 2 + S.cam.x, pp2.y + S.H / 2 + S.cam.y - r);
        ctx.stroke();
      }
    }
    ctx.beginPath();
    for (let i = 0;i <= 24; i++) {
      const a2 = S.player.face - sp2.angle + 2 * sp2.angle * i / 24;
      const pp = worldToScreen(S.player.x + Math.cos(a2) * sp2.range, S.player.y + Math.sin(a2) * sp2.range);
      const px = pp.x + S.W / 2 + S.cam.x, py = pp.y + S.H / 2 + S.cam.y - r;
      if (i === 0)
        ctx.moveTo(px, py);
      else
        ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }
  if (label) {
    const _isHero1062 = isPlayer || (S.partner && e === S.partner);
    if (_isHero1062) { /* 10-6-2 隊長/搭檔名牌在全身小圖上方、底邊與小圖頂邊留 8px 間距完全不蓋小圖（兩態）；NPC/怪物走原偏移不動 */
      const _spriteTop1062 = _heroRect1062 && typeof _heroRect1062.y === "number" ? _heroRect1062.y : cy - r * 3.07 - 4 - (e.z || 0) * 40; /* 透明圖=sprite rect 頂邊；程式繪圖=髮頂(by-r*1.72,by=cy-r*1.35+bob)再扣 bob/武器最高點保守 4px */
      const _labelCy1062 = _spriteTop1062 - 8 - 4; /* 名牌 Pill 底邊=cy+4，故底邊距小圖頂邊恰 8px（避讓只會再往上） */
      const _drawn1062 = drawLabel(label, cx, _labelCy1062, "#ffffff", 12);
      S._heroLabel1062 = S._heroLabel1062 || {};
      S._heroLabel1062[isPlayer ? "player" : "partner"] = { text: label, spriteTop: _spriteTop1062, labelBottom: _drawn1062 ? _drawn1062.bottom : null, gap: _drawn1062 ? _spriteTop1062 - _drawn1062.bottom : null, mode: _heroRect1062 ? "sprite" : "proc", drawn: !!_drawn1062 };
    } else drawLabel(label, cx, cy - r * 2.6 - (e.z || 0) * 40, "#ffffff", 12); /* 10-4-6 A2：高對比名牌 Pill＋避讓（怪物/NPC 不變） */
  }
}
var NPC_PROP_SPRITE = { questBlack: "BLACK_SWORDSMAN", storyRapier: "FLASH_RAPIER", storyElf: "SACHI", questElf9: "SACHI", storyAxe: "LISBETH", questAxe6: "AGIL_AXE", questSilica: "SILICA_TAMER", questKlein: "KLEIN_KATANA", questRapier: "FLASH_RAPIER", questPaladin: "YUI" };
function npcSpriteFor(p) {
  if (!p)
    return null;
  const npcCfg = (ASSET_CONFIG.NPCS || {})[p.kind];
  if (npcCfg)
    return { cfg: npcCfg, img: SpriteAssets.getNpc(p.kind), source: "npc" };
  const charId = NPC_PROP_SPRITE[p.kind] || (p.kind && p.kind.startsWith("bond_") ? p.kind.slice(5) : null); /* 10-4-6 A1：羈絆 NPC（含艾基爾型）用角色立繪，不退化色球 */
  if (charId && charSpriteConfig(charId)) {
    if (!heroArtEnabled106()) return { cfg: null, img: null, source: "charProc106", charId }; /* 10-6 羈絆主角改程式繪製 */
    return { cfg: charSpriteConfig(charId), img: SpriteAssets.getChar(charId), source: "char", charId };
  }
  return null;
}
function npcDrawRect(p, cfg, cx, cy) {
  const w = 68 * (cfg && cfg.scale || 1), h = w, anchorY = cy + (cfg && cfg.offsetY || 0);
  return { x: cx - w / 2, y: anchorY - h, w, h, anchorX: cx, anchorY, flip: !!(cfg && cfg.flipDefault) };
}
function drawNpcProp(p) {
  const s = worldToScreen(p.x, p.y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y;
  const sp = npcSpriteFor(p);
  if (sp && sp.img && sp.cfg) {
    const rect = npcDrawRect(p, sp.cfg, cx, cy);
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 17, 8.5, 0, 0, 7);
    ctx.fill();
    const bob = p.kind === "argo" ? 0 : Math.sin(S.time * 2.4 + (p.x + p.y) * 1.7) * 1.2;
    rect.y += bob;
    rect.anchorY += bob;
    drawSpriteImage(sp.img, rect, false);
    drawSpriteBaseline(rect);
    if (p.label) drawLabel(p.label, cx, rect.y - 8, "#ffffff", 12); /* 10-4-6 A2：高對比名牌 Pill */
    return { mode: "image", source: sp.source, rect };
  }
  if (sp && sp.source === "charProc106") { /* 10-6 主角羈絆 NPC：既有幾何角色繪製＋名牌 */
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(cx, cy, 17, 8.5, 0, 0, 7); ctx.fill();
    drawHero({ x: p.x, y: p.y, face: Math.PI / 2, flash: 0, down: false, swing: 0 }, sp.charId, 15, false, cx, cy);
    if (p.label) drawLabel(p.label, cx, cy - 76, "#ffffff", 12);
    return { mode: "proc106", source: sp.source, charId: sp.charId };
  }
  if (p.kind === "lost") {
    const _dm = SpriteAssets.getProp("death_marker");
    if (_dm) {
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 17, 8.5, 0, 0, 7);
      ctx.fill();
      ctx.drawImage(_dm, cx - 28, cy - 56, 56, 56);
      if (p.label) {
        ctx.fillStyle = "#fff";
        ctx.font = "12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.label, cx, cy - 62);
        ctx.textAlign = "left";
      }
      return { mode: "image", source: "prop" };
    }
  }
  drawNpcTemplate1046(p, cx, cy); /* 10-4-6 A1：缺圖 NPC 專屬模板繪製，禁止無臉色球 */
  return { mode: "template1046", source: sp ? sp.source : null };
}
var DROP_PARTICLE_MAX = 8;
function dropStyleOf(itemId) {
  const it = ITEM_CONFIG[itemId] || {};
  if (it.slot)
    return { kind: "equip", core: "#ffd76a", glow: "255,183,47", label: "裝備金光" };
  if (/^(MAT_|ORE_)/.test(itemId) || ["SLIME_GEL", "BOAR_TUSK", "VENOM_SAC", "PROTECT_STONE"].includes(itemId))
    return { kind: "material", core: "#4dd0e1", glow: "0,191,255", label: "材料電光藍" };
  return { kind: "consumable", core: "#ffcc80", glow: "255,167,38", label: "消耗品暖黃" };
}
var _dropIconCache = {};
function dropIconImage(itemId) {
  const name = (ASSET_CONFIG.ITEM_ICONS || {})[itemId];
  if (!name)
    return null;
  if (!(itemId in _dropIconCache)) {
    const img = new Image;
    img.src = "./assets/items/" + name + ".webp";
    _dropIconCache[itemId] = img;
  }
  const img = _dropIconCache[itemId];
  return img.complete && img.naturalWidth > 0 ? img : null;
}
function drawGroundDrop(d, cx, cy) {
  const st = dropStyleOf(d.itemId);
  const pd = S.player ? Math.hypot(S.player.x - d.x, S.player.y - d.y) : 99, near = pd < 2.6;
  const speed = near ? 7 : 2.6, pulse = 0.5 + 0.5 * Math.sin(S.time * speed + (d.x * 3.1 + d.y * 1.7));
  const R = near ? 30 + pulse * 7 : 24 + pulse * 4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.5);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, R);
  g.addColorStop(0, "rgba(" + st.glow + "," + (0.55 + 0.3 * pulse) + ")");
  g.addColorStop(0.55, "rgba(" + st.glow + ",0.28)");
  g.addColorStop(1, "rgba(" + st.glow + ",0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, 7);
  ctx.fill();
  ctx.strokeStyle = "rgba(" + st.glow + "," + (0.5 + 0.45 * pulse) + ")";
  ctx.lineWidth = near ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.62, 0, 7);
  ctx.stroke();
  ctx.restore();
  const nP = S.groundDrops.length > 30 ? 3 : DROP_PARTICLE_MAX;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0;i < nP; i++) {
    const ph = (S.time * (near ? 0.9 : 0.45) + i / nP + (d.x * 7 + d.y * 13) % 1) % 1;
    const px = cx + Math.sin(i * 2.4 + d.x) * 13 * (1 - ph * 0.4), py = cy - 4 - ph * 34;
    ctx.globalAlpha = (1 - ph) * (near ? 0.95 : 0.6);
    ctx.fillStyle = st.core;
    ctx.beginPath();
    ctx.arc(px, py, near ? 2.4 : 1.8, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  const bobY = Math.sin(S.time * (near ? 5.2 : 2.8) + (d.x + d.y) * 2) * 3.2, iy = cy - 20 + bobY;
  ctx.save();
  ctx.shadowBlur = near ? 20 : 13;
  ctx.shadowColor = st.core;
  const icon = dropIconImage(d.itemId);
  if (icon) {
    ctx.drawImage(icon, cx - 15, iy - 15, 30, 30);
  } else {
    ctx.fillStyle = st.core;
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, iy - 13);
    ctx.lineTo(cx + 9, iy - 2);
    ctx.lineTo(cx, iy + 13);
    ctx.lineTo(cx - 9, iy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.beginPath();
    ctx.moveTo(cx, iy - 13);
    ctx.lineTo(cx + 4.5, iy - 2);
    ctx.lineTo(cx - 4.5, iy - 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  if (near) {
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(S.time * 7));
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    const label = "E 拾取 " + (ITEM_CONFIG[d.itemId] ? ITEM_CONFIG[d.itemId].name : d.itemId) + (d.n > 1 ? " x" + d.n : "");
    const tw = ctx.measureText(label).width + 16;
    ctx.fillStyle = "rgba(6,18,36,.85)";
    ctx.strokeStyle = st.core;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, iy - 42, tw, 20, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.fillText(label, cx, iy - 28);
    ctx.restore();
    ctx.textAlign = "left";
  }
  return { kind: st.kind, near, pulse };
}
var EXIT_PARTICLE_MAX = 36;
function drawExitPortal(p) {
  const s = worldToScreen(p.x, p.y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y;
  ctx.save();
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.shadowBlur = 16;
  ctx.shadowColor = "#00E5FF";
  for (const [rx, ry, lw, sp] of [[46, 23, 2.6, 1], [30, 15, 2, -1.6]]) {
    ctx.strokeStyle = "rgba(0,229,255,.9)";
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = "rgba(180,245,255,.85)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0;i < 6; i++) {
      const a = S.time * sp + i * Math.PI / 3;
      const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
  const g = ctx.createLinearGradient(cx, cy, cx, cy - 150);
  g.addColorStop(0, "rgba(0,229,255,.55)");
  g.addColorStop(0.6, "rgba(0,229,255,.22)");
  g.addColorStop(1, "rgba(0,229,255,0)");
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy);
  ctx.lineTo(cx - 13, cy - 150);
  ctx.lineTo(cx + 13, cy - 150);
  ctx.lineTo(cx + 24, cy);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(220,250,255,.35)";
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy);
  ctx.lineTo(cx - 4, cy - 150);
  ctx.lineTo(cx + 4, cy - 150);
  ctx.lineTo(cx + 8, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  S.exitParticles = S.exitParticles || [];
  if (S.exitParticles.length < EXIT_PARTICLE_MAX && Math.random() < 0.6)
    S.exitParticles.push({ a: Math.random() * Math.PI * 2, r: 6 + Math.random() * 18, h: Math.random() * 20, v: 26 + Math.random() * 30 });
  S.exitParticles = S.exitParticles.filter((pt) => pt.h < 150).slice(-EXIT_PARTICLE_MAX);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.shadowBlur = 8;
  ctx.shadowColor = "#00E5FF";
  for (const pt of S.exitParticles) {
    pt.h += pt.v * 0.016;
    pt.a += 0.03;
    const px = cx + Math.cos(pt.a) * pt.r * (1 - pt.h / 220), py = cy - pt.h;
    ctx.globalAlpha = Math.max(0, 0.9 * (1 - pt.h / 150));
    ctx.fillStyle = "#bffcff";
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "#dff6ff";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  ctx.shadowBlur = 10;
  ctx.shadowColor = "#00E5FF";
  ctx.fillText(stripKeyHint1011("出城 ➔ 野外 (E)"), cx, cy - 162); /* 10-5-11 */
  ctx.restore();
  ctx.textAlign = "left";
  return { mode: "exitPortal", particles: S.exitParticles.length };
}
function hpColor(p) {
  return p > 0.5 ? "#3ddc5a" : p > 0.2 ? "#ffd23d" : "#ff4d4d";
}
function drawCentralPortal(p) {
  const s = worldToScreen(p.x, p.y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y;
  const behind = S.player.x + S.player.y < p.x + p.y && Math.abs(S.player.x - p.x) < 1.6 && Math.abs(S.player.y - p.y) < 1.6;
  ctx.save();
  ctx.globalAlpha = behind ? 0.35 : 1;
  ctx.fillStyle = "rgba(0,229,255,.18)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 58, 29, 0, 0, 7);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0;i < 3; i++) {
    ctx.strokeStyle = i ? "rgba(0,229,255,.55)" : "rgba(180,245,255,.9)";
    ctx.lineWidth = 3 - i * 0.6;
    ctx.shadowBlur = 16;
    ctx.shadowColor = "#00E5FF";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 58, 26 - i * 6, 44 - i * 9, S.time * (1.6 + i * 0.5), 0, Math.PI * 1.55);
    ctx.stroke();
  }
  ctx.restore();
  for (const side of [-1, 1]) {
    const px = cx + side * 44;
    ctx.fillStyle = "#6b7a94";
    ctx.fillRect(px - 11, cy - 118, 22, 118);
    ctx.fillStyle = "#46536b";
    ctx.fillRect(px + (side < 0 ? 4 : -11), cy - 118, 7, 118);
    ctx.fillStyle = "#8b9ab5";
    ctx.fillRect(px - 14, cy - 126, 28, 10);
    ctx.fillRect(px - 14, cy - 8, 28, 8);
    ctx.strokeStyle = "rgba(0,229,255,.5)";
    ctx.strokeRect(px - 11, cy - 118, 22, 118);
  }
  ctx.fillStyle = "#7d8ca8";
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy - 112);
  ctx.quadraticCurveTo(cx, cy - 162, cx + 58, cy - 112);
  ctx.lineTo(cx + 58, cy - 96);
  ctx.quadraticCurveTo(cx, cy - 140, cx - 58, cy - 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#00E5FF";
  ctx.lineWidth = 2;
  ctx.shadowBlur = 10;
  ctx.shadowColor = "#00E5FF";
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy - 112);
  ctx.quadraticCurveTo(cx, cy - 162, cx + 58, cy - 112);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();
  ctx.textAlign = "left";
}
function fogActive(scene) {
  return !!SCENE_CONFIG.fog[scene || S.player && S.player.scene];
}
var CULL_MARGIN_PX = SCENE_CONFIG.render.cullMarginPx;
var VIEWPORT_LOCK = { cameraZoom: 1, tileW: CONFIG.TILE_W, tileH: CONFIG.TILE_H };
function visibleTileBounds() {
  const m = CULL_MARGIN_PX, corners = [[-m, -m], [S.W + m, -m], [-m, S.H + m], [S.W + m, S.H + m]].map(([px, py]) => screenToWorld(px - S.W / 2 - S.cam.x, py - S.H / 2 - S.cam.y));
  const xs = corners.map((c) => c.x), ys = corners.map((c) => c.y);
  return { x0: Math.max(0, Math.floor(Math.min(...xs)) - 1), x1: Math.min(S.map.w - 1, Math.ceil(Math.max(...xs)) + 1), y0: Math.max(0, Math.floor(Math.min(...ys)) - 1), y1: Math.min(S.map.h - 1, Math.ceil(Math.max(...ys)) + 1) };
}
function screenPos(x, y) {
  const s = worldToScreen(x, y);
  return { x: s.x + S.W / 2 + S.cam.x, y: s.y + S.H / 2 + S.cam.y };
}
function inCullView(x, y, margin) {
  const m = margin == null ? CULL_MARGIN_PX : margin;
  const c = screenPos(x, y);
  return c.x >= -m && c.x <= S.W + m && c.y >= -m && c.y <= S.H + m;
}
function isExploredTile(x, y) {
  return S.fogSeen.has(Math.floor(x) + "," + Math.floor(y));
}
function shouldDrawObject(x, y) {
  if (!fogActive())
    return true;
  return isExploredTile(x, y);
}
function floorTheme(floor) {
  return FLOOR_THEMES[floor || S.player && S.player.floor || 1] || FLOOR_THEMES[1];
}
function weatherKind() {
  if (!S.player)
    return "none";
  if (S.player.scene === "TOWN" && S.player.floor === 10)
    return "sakura";
  if (S.player.scene !== "FIELD")
    return "none";
  return floorTheme().weatherEffect || "none";
}
function weatherCap() {
  const th = floorTheme(), base = th.maxParticles || 0, mode = PERF107.flags.weatherParticles || "LOW";
  if (mode === "OFF") return 0;
  return mode === "LOW" ? Math.ceil(base * 0.35) : base;
}
function updateWeatherParticles(dt) {
  const kind = weatherKind(), cap = weatherCap();
  if (kind === "none" || !cap) {
    if (S.weatherParticles.length)
      S.weatherParticles.length = 0;
    return S.weatherParticles;
  }
  const pool = S.weatherParticles;
  while (pool.length > cap)
    pool.pop();
  const spawn = (init) => ({
    kind,
    x: Math.random() * (S.W + 80) - 40,
    y: init ? Math.random() * S.H : -20 - Math.random() * 40,
    vx: kind === "sand" ? -(90 + Math.random() * 90) : kind === "snow" ? -14 + Math.random() * 28 : -26 + Math.random() * 20,
    vy: kind === "sand" ? 6 + Math.random() * 16 : kind === "snow" ? 34 + Math.random() * 40 : 40 + Math.random() * 36,
    r: kind === "sakura" ? 4 + Math.random() * 4 : kind === "snow" ? 1.6 + Math.random() * 2.6 : 1 + Math.random() * 2,
    rot: Math.random() * 6.28,
    vr: (Math.random() - 0.5) * 3,
    ph: Math.random() * 6.28
  });
  while (pool.length < cap)
    pool.push(spawn(true));
  for (let i = 0;i < pool.length; i++) {
    const p = pool[i];
    if (p.kind !== kind) {
      pool[i] = spawn(true);
      continue;
    }
    p.x += p.vx * dt + Math.sin(S.time * 1.7 + p.ph) * (kind === "sand" ? 6 : 22) * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    if (p.y > S.H + 24 || p.x < -60 || p.x > S.W + 60)
      pool[i] = spawn(false);
  }
  return pool;
}
function drawWeatherParticles() {
  const pool = S.weatherParticles;
  if (!pool.length)
    return;
  ctx.save();
  for (const p of pool) {
    if (p.kind === "snow") {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 7);
      ctx.fill();
    } else if (p.kind === "sand") {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = "#e8c88a";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 2.6, p.r * 0.8, -0.18, 0, 7);
      ctx.fill();
    } else {
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = "#ffb8d8";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.5, p.r * 0.85, p.rot, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}
function drawThemeTileDetail(x, y, zone) {
  const th = floorTheme(), f = S.player.floor, c = scr(x + 0.5, y + 0.5), h = hash2(x, y);
  ctx.save();
  if (S.player.scene === "FIELD") { /* 10-4-5：群系地面細節（草葉/落楓/苔光/雪閃） */
    const grp1045 = biomeGroup1045(f);
    if (grp1045 === 0 && h < 0.3) {
      ctx.strokeStyle = "rgba(140,220,150,.55)"; ctx.lineWidth = 1.6;
      for (let i = -1;i <= 1; i++) { ctx.beginPath(); ctx.moveTo(c.x + i * 7, c.y + 3); ctx.quadraticCurveTo(c.x + i * 8, c.y - 4, c.x + i * 10, c.y - 9); ctx.stroke(); }
    } else if (grp1045 === 1 && h < 0.34) {
      ctx.fillStyle = h < 0.17 ? "rgba(232,122,50,.75)" : "rgba(198,90,46,.75)";
      ctx.beginPath(); ctx.ellipse(c.x + (h - 0.17) * 60, c.y + (h - 0.17) * 22, 4.6, 2.4, h * 6, 0, 7); ctx.fill();
    } else if (grp1045 === 2 && h < 0.3) {
      ctx.fillStyle = h < 0.1 ? "rgba(110,255,200,.85)" : "rgba(90,180,130,.4)";
      ctx.beginPath(); ctx.ellipse(c.x + (h - 0.15) * 70, c.y + (h - 0.15) * 26, h < 0.1 ? 2.4 : 7, h < 0.1 ? 1.6 : 3.4, 0.3, 0, 7); ctx.fill();
    } else if (grp1045 === 3 && h < 0.36) {
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 1.6;
      const sx = c.x + (h - 0.18) * 80, sy = c.y + (h - 0.18) * 30;
      ctx.beginPath(); ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 4, sy); ctx.moveTo(sx, sy - 3); ctx.lineTo(sx, sy + 3); ctx.stroke();
    }
  }
  if (S.player.scene === "FIELD") {
    if (f === 4 && zone === "water") {
      ctx.strokeStyle = "rgba(140,220,255," + (0.35 + 0.25 * Math.sin(S.time * 2.2 + x + y)) + ")";
      ctx.lineWidth = 1.6;
      for (let i = 0;i < 2; i++) {
        ctx.beginPath();
        ctx.ellipse(c.x + (h - 0.5) * 22, c.y - 4 + i * 8, 13 - i * 4, 4.5, 0, 0.2, 2.9);
        ctx.stroke();
      }
    } else if (f === 5 && h < 0.3) {
      ctx.strokeStyle = "rgba(0,0,0,.45)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(c.x - 15, c.y - 2);
      ctx.lineTo(c.x - 2, c.y + 3);
      ctx.lineTo(c.x + 13, c.y - 3);
      ctx.stroke();
    } else if (f === 6) {
      ctx.strokeStyle = "rgba(30,24,16,.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(c.x - 30, c.y);
      ctx.lineTo(c.x + 30, c.y);
      ctx.moveTo(c.x, c.y - 15);
      ctx.lineTo(c.x, c.y + 15);
      ctx.stroke();
      if (h < 0.16)
        drawGear(c.x, c.y, 10, S.time * 0.5 + h * 6, "rgba(255,215,106,.75)");
    } else if (f === 7 && h < 0.35) {
      ctx.fillStyle = "rgba(120,84,40,.5)";
      ctx.beginPath();
      ctx.ellipse(c.x + (h - 0.5) * 30, c.y + (h - 0.5) * 10, 6, 2.6, 0, 0, 7);
      ctx.fill();
    } else if (f === 8) {
      ctx.strokeStyle = "rgba(255,255,255,.75)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(c.x - 18, c.y + 7);
      ctx.lineTo(c.x + 4, c.y - 8);
      ctx.stroke();
      ctx.strokeStyle = "rgba(140,200,240,.5)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(c.x - 2, c.y + 9);
      ctx.lineTo(c.x + 18, c.y - 4);
      ctx.stroke();
    } else if (f === 9 && (x + y) % 7 === 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(255,215,106," + (0.55 + 0.3 * Math.sin(S.time * 2.4 + x)) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(c.x - 30, c.y + 4);
      ctx.quadraticCurveTo(c.x, c.y - 8, c.x + 30, c.y + 4);
      ctx.stroke();
      ctx.restore();
    } else if (f === 10 && zone === "carpet") {
      ctx.strokeStyle = "rgba(255,184,216,.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 11, 5.5, 0, 0, 7);
      ctx.stroke();
    }
  } else if (S.player.scene === "LABYRINTH") {
    if (f === 4 && h < 0.25) {
      ctx.strokeStyle = "rgba(90,200,220,.35)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 12, 4.5, 0, 0.2, 2.9);
      ctx.stroke();
    } else if (f === 6) {
      ctx.strokeStyle = "rgba(24,18,10,.6)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(c.x - 30, c.y);
      ctx.lineTo(c.x + 30, c.y);
      ctx.moveTo(c.x, c.y - 15);
      ctx.lineTo(c.x, c.y + 15);
      ctx.stroke();
      if (h < 0.12)
        drawGear(c.x, c.y, 9, -S.time * 0.45 + h * 6, "rgba(255,200,90,.7)");
    } else if (f === 8) {
      ctx.strokeStyle = "rgba(190,235,255,.55)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(c.x - 15, c.y + 6);
      ctx.lineTo(c.x + 6, c.y - 8);
      ctx.stroke();
    } else if (f === 9 && (x + y) % 8 === 0) {
      ctx.strokeStyle = "rgba(190,150,255,.5)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(c.x - 26, c.y + 3);
      ctx.quadraticCurveTo(c.x, c.y - 7, c.x + 26, c.y + 3);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function drawGear(cx, cy, r, ang, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  for (let i = 0;i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.4, -r - 3, 4.8, 6);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.55;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, 7);
  ctx.fill();
  ctx.restore();
}
function hash2(x, y) {
  let h = x * 374761393 + y * 668265263 ^ 1542469173;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967295;
}
function sceneZoneAt(x, y) {
  const sc = S.player.scene, cx = x + 0.5, cy = y + 0.5, alt = (x + y) % 2 === 0, th = floorTheme(), f = S.player.floor;
  if (sc === "TOWN") {
    const T = townConfig1066(f), th2 = townThemeForFloor(f); /* 10-6-6 F1 x2 */
    if (townBridgeAt1041(cx, cy, f))
      return { zone: "townBridge1041", color: alt ? th2.bridgeStone : th2.bridgeStoneAlt };
    if (townRiverAt1041(cx, cy, f))
      return { zone: "townRiver1041", color: alt ? th2.river[1] : th2.river[2] };
    if (f === 1 && townRingCanalAt1065(cx, cy)) /* 10-6-5 環形水道 */
      return { zone: "townRingCanal1065", color: alt ? th2.river[1] : th2.river[2] };
    if (f === 1 && townRingBridgeAt1065(cx, cy))
      return { zone: "townRingBridge1065", color: alt ? th2.bridgeStone : th2.bridgeStoneAlt };
    if (f === 1 && Math.hypot(cx - RADIAL_TOWN_1065.cx, cy - RADIAL_TOWN_1065.cy) <= 7.6) /* 10-6-6 廣場半徑 x2 */
      return { zone: "radialPlaza1065", color: alt ? "#d8dce6" : "#c2c9d8" };
    if (f === 1 && townRadialRoadAt1065(cx, cy))
      return { zone: "radialRoad1065", color: alt ? th2.road : th2.roadAlt };
    if (Math.hypot(cx - T.plaza.cx, cy - T.plaza.cy) <= T.plaza.r)
      return { zone: "plaza", color: alt ? th2.plaza[0] : th2.plaza[1] };
    if (Math.abs(cx - T.plaza.cx) <= 1.2 * townScale1066(f) || Math.abs(cy - 13 * townScale1066(f)) <= 1.2 * townScale1066(f))
      return { zone: "road", color: alt ? th2.road : th2.roadAlt };
    if (cy <= T.shopStreet.maxY)
      return { zone: "shopStreet", color: alt ? th2.shop : th2.shopAlt };
    if (cx <= T.training.maxX && cy >= T.training.minY)
      return { zone: "training", color: alt ? th2.training : th2.trainingAlt };
    return { zone: "townBase", color: alt ? th2.base : th2.baseAlt };
  }
  if (sc === "FIELD") {
    const F = SCENE_CONFIG.field, bp1045 = biomeForFloor1045(f);
    const _lab104 = S.map && S.map.labEntrance104; /* 10-4：入口前庭石板跟隨隨機入口位置 */
    if (Math.hypot(cx - (_lab104 ? _lab104.x : F.outpost.x), cy - (_lab104 ? _lab104.y : F.outpost.y)) <= 3.6)
      return { zone: "outpost", color: alt ? bp1045.outpost[0] : bp1045.outpost[1] };
    if (Math.hypot(cx - F.start.x, cy - F.start.y) <= F.start.r)
      return { zone: "fieldStart", color: alt ? bp1045.start[0] : bp1045.start[1] };
    if (f !== 4 && fieldShapeBlocked1065(f, cx, cy)) /* 10-6-5 山谷邊界山壁 */
      return { zone: "fieldMountain1065", color: alt ? "#5a5e52" : "#4c5044" };
    if (fieldRiverAt1065(f, cx, cy)) /* 10-6-5 蜿蜒河道 */
      return { zone: "fieldRiver1065", color: alt ? bp1045.river[1] : bp1045.river[2] };
    if (f !== 4 && fieldRiverBridgeAt1065(cx, cy))
      return { zone: "fieldBridge1065", color: alt ? "#b8a888" : "#a89878" };
    if (f === 4) {
      if (Math.abs(cx - 21) <= 1.3 || Math.abs(cy - 21) <= 1.3 || Math.abs(cy - 3) <= 1.3 || Math.abs(cy - 39) <= 1.3 || Math.abs(cx - 39) <= 1.3)
        return { zone: "bridge", color: alt ? th.bridgeColor : th.bridgeAlt };
      return { zone: "water", color: alt ? bp1045.river[1] : bp1045.river[2] };
    }
    if (f === 7) {
      const d = Math.hypot(cx - 21, cy - 21);
      if (d >= 9 && d <= 11)
        return { zone: "arenaRing", color: (x + y) % 2 === 0 ? "#c22e3a" : "#f2ead8" };
      return { zone: "sand", color: alt ? th.tileMainColor : th.tileSubColor };
    }
    if (f === 10 && Math.abs(cx - 21) <= 1.6)
      return { zone: "carpet", color: alt ? th.carpetColor : "#6a1e2e" };
    if (fieldPathAt1065(cx, cy)) /* 10-6-5 蜿蜒土路 */
      return { zone: "fieldPath1065", color: alt ? "#c9b18a" : "#bfa87e" };
    if (f >= 4)
      return { zone: "theme", color: alt ? th.tileMainColor : th.tileSubColor };
    return { zone: "grassland", color: alt ? th.tileMainColor : th.tileSubColor };
  }
  if (sc === "LABYRINTH") {
    const D = SCENE_CONFIG.dungeon;
    if (f === 4 && S.map.water && S.map.water.has(x + "," + y))
      return { zone: "water", color: alt ? biomeForFloor1045(f).river[1] : biomeForFloor1045(f).river[2] };
    if (S.map.chest && Math.hypot(cx - S.map.chest.x, cy - S.map.chest.y) <= 2.3)
      return { zone: "treasure", color: alt ? D.chest.carpetColor : "#5e1c28" };
    return { zone: "dungeon", color: alt ? th.dungeonMainColor : th.dungeonSubColor };
  }
  return { zone: "boss", color: alt ? "#ffffff14" : "#ffffff08" };
}
function trapPhaseAt(trap, time) {
  const T = SCENE_CONFIG.dungeon.trap, cyc = ((time + (trap.phase || 0)) % T.periodSec + T.periodSec) % T.periodSec;
  const warnStart = T.periodSec - T.warnSec;
  if (cyc >= warnStart)
    return { phase: "warn", cycle: Math.floor((time + (trap.phase || 0)) / T.periodSec), t: cyc };
  if (cyc < T.spikeSec)
    return { phase: "spike", cycle: Math.floor((time + (trap.phase || 0)) / T.periodSec), t: cyc };
  return { phase: "idle", cycle: Math.floor((time + (trap.phase || 0)) / T.periodSec), t: cyc };
}
function scr(x, y) {
  const s = worldToScreen(x, y);
  return { x: s.x + S.W / 2 + S.cam.x, y: s.y + S.H / 2 + S.cam.y };
}
/* 10-4-4：橫幅/水印分層避讓——通知橫幅帶 y=[20%H-40,20%H+24]、FLOOR 水印在其下方
   [20%H+40, ~20%H+104]；兩者顯示期間，落入該帶的世界名牌淡出至 0.25 不被壓字，
   迷宮入口/出口標籤改收集至頂層佇列、於橫幅之後繪製（永遠在門框/橫幅之上）。 */
function labelBandAlpha1044(cy) {
  const active = S.bannerT > 0 || Date.now() < (S._wmUntil1044 || 0);
  if (!active) return 1;
  const top = S.H * 0.2 - 44, bot = S.H * 0.2 + 108;
  return cy >= top && cy <= bot ? 0.25 : 1;
}
function stripKeyHint1011(text) { /* 10-5-11：手機直立名牌剝桌機快捷鍵字樣（（E）/(E)/按 E），搖桿底層不再透出 E) 邊角；桌機不變 */
  if (typeof text !== "string" || S.W > 560 || S.H < S.W) return text;
  return text.replace(/（E）/g, "").replace(/\(E\)/g, "").replace(/^按 E /, "互動：");
}
function labelOnScreen1017(cx, cy) { /* 10-5-17：本體離屏名牌不顯示（不 clamp 到左右/上下邊緣）；僅部分入鏡（中心距邊緣<=32px）才顯示並 clamp 進畫面 */
  return cx >= -32 && cx <= S.W + 32 && cy >= -8 && cy <= S.H - 8;
}
function queueTopLabel1044(text, cx, cy, color, size, prompt) {
  if (!labelOnScreen1017(cx, cy)) { (S._labelsSkipped1017 = S._labelsSkipped1017 || []).push(text); return; }
  (S._topLabels1044 = S._topLabels1044 || []).push({ text: stripKeyHint1011(text), cx, cy, color, size, prompt: !!prompt });
}
function drawTopLabels1044() {
  const q = S._topLabels1044 || [];
  S._topLabels1044 = [];
  for (const L of q) {
    if (!labelOnScreen1017(L.cx, L.cy)) { (S._labelsSkipped1017 = S._labelsSkipped1017 || []).push(L.text); continue; }
    (S._labelsDrawn1017 = S._labelsDrawn1017 || []).push(L.text);
    ctx.save();
    ctx.font = "bold " + (L.size || 13) + "px sans-serif";
    const tw = ctx.measureText(L.text).width + 22;
    const x = clamp(L.cx, tw / 2 + 4, Math.max(tw / 2 + 4, S.W - tw / 2 - 4));
    ctx.fillStyle = L.prompt ? "rgba(46,20,80,.88)" : "rgba(8,10,22,.78)";
    ctx.strokeStyle = L.prompt ? "#c77dff" : "rgba(168,110,255,.75)";
    ctx.lineWidth = L.prompt ? 2 : 1.4;
    const bh = (L.size || 13) + 14;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - tw / 2, L.cy - bh + 5, tw, bh, 8); else ctx.rect(x - tw / 2, L.cy - bh + 5, tw, bh);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = L.color || "#fff";
    ctx.textAlign = "center";
    ctx.fillText(L.text, x, L.cy);
    ctx.restore();
  }
  ctx.textAlign = "left";
}

/* ===== 10-4-6R A/B：名牌高對比、邊緣純色填色、迷宮照明、缺圖 NPC 精簡模板（已砍 123 視覺補強） ===== */
function drawEdgeFill1046R() { /* 10-4-6R B4：低成本邊緣填色（單次純色 fillRect，依群系切換；無遠景剪影/瀑布/逐幀漸層），收斂四角與手機底部露底 */
  const sc = S.player.scene, grp = biomeGroup1045(S.player.floor);
  ctx.fillStyle = (sc === "LABYRINTH" || sc === "BOSS") ? (sc === "BOSS" ? "#2a1a2c" : "#26333e") : ["#143322", "#472b18", "#153026", "#5d7fa4"][grp];
  ctx.fillRect(0, 0, S.W, S.H);
}
function drawDungeonLight1046() { /* 10-4-6R B3：迷宮拉亮＋領主門辨識（純色 alpha 圓/梯形，禁止逐幀 CanvasGradient/shadowBlur） */
  if (S.player.scene !== "LABYRINTH" && S.player.scene !== "BOSS") return;
  const ps = worldToScreen(S.player.x, S.player.y), px = ps.x + S.W / 2 + S.cam.x, py = ps.y + S.H / 2 + S.cam.y;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = "rgba(255,190,115,.10)"; ctx.beginPath(); ctx.arc(px, py - 26, 300, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,205,140,.12)"; ctx.beginPath(); ctx.arc(px, py - 26, 170, 0, 7); ctx.fill();
  const bd = S.map.bossDoor;
  if (bd && S.player.scene === "LABYRINTH" && (S.fogSeen.has(Math.floor(bd.x) + "," + Math.floor(bd.y)) || dist(S.player, bd) < 9)) {
    const bs = worldToScreen(bd.x, bd.y), bx = bs.x + S.W / 2 + S.cam.x, by = bs.y + S.H / 2 + S.cam.y;
    const pulse = 0.72 + 0.28 * Math.sin(S.time * 4);
    ctx.fillStyle = "rgba(255,140,90," + 0.22 * pulse + ")";
    ctx.beginPath(); ctx.moveTo(bx - 30, by); ctx.lineTo(bx - 12, by - 190); ctx.lineTo(bx + 12, by - 190); ctx.lineTo(bx + 30, by); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,190,120," + 0.85 * pulse + ")"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(bx, by, 44 + 6 * Math.sin(S.time * 4), 20, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
}
var NPC_TEMPLATE_1046 = {
  sideRemnant: { body: "#3d5a8a", trim: "#ffd76a", skin: "#e8b88a", hat: "helmet", acc: "spearShield", label: "巡邏隊長" },
  sideFisher: { body: "#4a7a5e", trim: "#d8c8a8", skin: "#d8a878", hat: "straw", acc: "rod", label: "釣魚翁" },
  sideFisher10: { body: "#7a5a8a", trim: "#ffb8d8", skin: "#e8b88a", hat: "straw", acc: "rod", label: "釣客" },
  sideRabbitFest: { body: "#c65a2e", trim: "#fff2d8", skin: "#f0c098", hat: "headband", acc: "bell", label: "狩獵祭主辦人" },
  sideBlackCat: { body: "#2e2e3e", trim: "#8a9ab8", skin: "#f0c8a8", hat: "catear", acc: "book", label: "遺物管理人" },
  sideDetective: { body: "#5e4632", trim: "#c8b898", skin: "#e0b088", hat: "cap", acc: "lens", label: "調查員" },
  sideSnowHerbalist: { body: "#e8eef4", trim: "#7ab0d8", skin: "#f0c8a8", hat: "hood", acc: "basket", label: "採藥人" },
  sideBento: { body: "#a84a5e", trim: "#fff2d8", skin: "#f0c098", hat: "scarf", acc: "tray", label: "便當攤" },
  sideLiberation: { body: "#e8e2d2", trim: "#c9a227", skin: "#e8b88a", hat: "none", acc: "book", label: "紀念碑管理人" },
  sideHerbalist: { body: "#5e8a4a", trim: "#fff2d8", skin: "#f0c8a8", hat: "hood", acc: "basket", label: "花丘採藥人" }, /* 10-5：花丘採藥人模板fallback（sprite優先，載入失敗不走通用小劍模板） */
  questPaladin: { body: "#fff2f7", trim: "#d88ab0", skin: "#f0c8a8", hat: "none", acc: "none", label: "結衣" }
};
function drawNpcTemplate1046(p, cx, cy) { /* A1：人形模板（影/腿/袍甲/頭臉/帽飾/專屬配件），依 kind 配色 */
  const cfg = NPC_TEMPLATE_1046[p.kind] || { body: p.color && /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : "#3d7bd6", trim: "#ffd76a", skin: "#eec39a", hat: "hood", acc: "sword" };
  const bob = Math.sin(S.time * 2.4 + (p.x + p.y) * 1.7) * 1.2, top = cy - 62 + bob;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,.38)"; ctx.beginPath(); ctx.ellipse(cx, cy, 18, 9, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(10,12,20,.9)"; ctx.lineWidth = 2.2;
  /* 腿＋靴 */
  ctx.fillStyle = shade1045(cfg.body, -52);
  ctx.fillRect(cx - 11, cy - 20 + bob, 8, 18); ctx.fillRect(cx + 3, cy - 20 + bob, 8, 18);
  ctx.fillStyle = "#2a2018"; ctx.fillRect(cx - 13, cy - 4 + bob, 11, 5); ctx.fillRect(cx + 2, cy - 4 + bob, 11, 5);
  /* 袍甲身軀（10-4-6R：純色＋描邊＋腰帶/領巾，精簡模板不留色球） */
  ctx.fillStyle = shade1045(cfg.body, 12); ctx.beginPath();
  ctx.moveTo(cx - 15, cy - 14 + bob); ctx.lineTo(cx - 11, top + 20); ctx.quadraticCurveTo(cx, top + 13, cx + 11, top + 20); ctx.lineTo(cx + 15, cy - 14 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = cfg.trim; ctx.fillRect(cx - 12, cy - 30 + bob, 24, 5);
  ctx.beginPath(); ctx.moveTo(cx - 8, top + 19); ctx.lineTo(cx + 8, top + 19); ctx.lineTo(cx, top + 30); ctx.closePath(); ctx.fill();
  /* 手臂 */
  ctx.strokeStyle = shade1045(cfg.body, -18); ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx - 12, top + 24); ctx.lineTo(cx - 19, top + 42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 12, top + 24); ctx.lineTo(cx + 19, top + 42); ctx.stroke();
  ctx.fillStyle = cfg.skin; circ(cx - 19, top + 44, 4, cfg.skin); circ(cx + 19, top + 44, 4, cfg.skin);
  /* 頭臉 */
  circ(cx, top + 8, 11, cfg.skin);
  ctx.strokeStyle = "rgba(10,12,20,.75)"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(cx, top + 8, 11, 0, 7); ctx.stroke();
  circ(cx - 4, top + 8, 1.7, "#1a1a22"); circ(cx + 4, top + 8, 1.7, "#1a1a22");
  ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, top + 11, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  /* 帽飾 */
  if (cfg.hat === "helmet") { ctx.fillStyle = "#8a97ad"; ctx.beginPath(); ctx.arc(cx, top + 6, 12.5, Math.PI, 0); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#c22e3a"; ctx.fillRect(cx - 2.5, top - 13, 5, 9); ctx.fillStyle = cfg.trim; ctx.fillRect(cx - 12.5, top + 4, 25, 3.5); }
  else if (cfg.hat === "straw") { ctx.fillStyle = "#d8b878"; ctx.beginPath(); ctx.ellipse(cx, top - 1, 19, 6, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, top - 1, 10, Math.PI, 0); ctx.fill(); }
  else if (cfg.hat === "headband") { ctx.fillStyle = "#c22e3a"; ctx.fillRect(cx - 11.5, top - 4, 23, 6); circ(cx, top - 1, 3.4, "#fff"); ctx.fillStyle = "#3a2a1e"; ctx.beginPath(); ctx.arc(cx, top + 1, 11, Math.PI * 1.08, Math.PI * 1.92); ctx.fill(); }
  else if (cfg.hat === "catear") { ctx.fillStyle = "#2e2e3e"; poly([[cx - 11, top + 2], [cx - 13, top - 11], [cx - 3, top - 4]], "#2e2e3e"); poly([[cx + 11, top + 2], [cx + 13, top - 11], [cx + 3, top - 4]], "#2e2e3e"); ctx.beginPath(); ctx.arc(cx, top + 4, 12, Math.PI, 0); ctx.fill(); }
  else if (cfg.hat === "hood") { ctx.strokeStyle = shade1045(cfg.body, -8); ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, top + 7, 13, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke(); }
  else if (cfg.hat === "cap") { ctx.fillStyle = "#4a3826"; ctx.beginPath(); ctx.arc(cx, top + 3, 12, Math.PI, 0); ctx.fill(); ctx.fillRect(cx - 4, top + 1, 20, 4); }
  else if (cfg.hat === "scarf") { ctx.fillStyle = "#fff2d8"; ctx.beginPath(); ctx.arc(cx, top + 4, 12.5, Math.PI, 0); ctx.fill(); ctx.stroke(); circ(cx + 10, top - 6, 4, "#fff2d8"); }
  else { ctx.fillStyle = "#4a3428"; ctx.beginPath(); ctx.arc(cx, top + 5, 11.5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); }
  /* 專屬配件 */
  if (cfg.acc === "spearShield" || cfg.acc === "shield") {
    ctx.strokeStyle = "#8a6a44"; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(cx + 21, cy - 2); ctx.lineTo(cx + 21, top - 22); ctx.stroke();
    poly([[cx + 21, top - 34], [cx + 16, top - 20], [cx + 26, top - 20]], "#dfe8ff");
    ctx.fillStyle = "#3d5a8a"; ctx.beginPath(); ctx.moveTo(cx - 30, top + 22); ctx.lineTo(cx - 14, top + 22); ctx.lineTo(cx - 15, top + 46); ctx.quadraticCurveTo(cx - 22, top + 54, cx - 29, top + 46); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = cfg.trim; ctx.lineWidth = 2.4; ctx.stroke(); circ(cx - 22, top + 34, 4, cfg.trim);
  } else if (cfg.acc === "rod") {
    ctx.strokeStyle = "#6e5238"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(cx + 17, top + 44); ctx.quadraticCurveTo(cx + 40, top + 6, cx + 52, top - 18); ctx.stroke();
    ctx.strokeStyle = "rgba(230,245,255,.85)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx + 52, top - 18); ctx.lineTo(cx + 52, top + 16 + Math.sin(S.time * 3 + p.x) * 2); ctx.stroke();
    circ(cx + 52, top + 18 + Math.sin(S.time * 3 + p.x) * 2, 2.6, "#ff8ab0");
    ctx.fillStyle = "#8a6a44"; ctx.fillRect(cx - 32, cy - 16 + bob, 15, 12); ctx.strokeStyle = "#5e4632"; ctx.strokeRect(cx - 32, cy - 16 + bob, 15, 12);
  } else if (cfg.acc === "bell") {
    circ(cx + 21, top + 40, 6, "#ffd76a"); ctx.strokeStyle = "#a87a1e"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(cx + 21, top + 40, 6, 0, 7); ctx.stroke();
    ctx.fillStyle = "#fff2d8"; ctx.fillRect(cx - 10, top + 30, 20, 22); ctx.strokeStyle = "rgba(10,12,20,.6)"; ctx.strokeRect(cx - 10, top + 30, 20, 22);
  } else if (cfg.acc === "lens") {
    ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(cx + 24, top + 34, 8, 0, 7); ctx.stroke();
    ctx.fillStyle = "rgba(190,230,255,.4)"; ctx.beginPath(); ctx.arc(cx + 24, top + 34, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = "#6e5238"; ctx.beginPath(); ctx.moveTo(cx + 19, top + 40); ctx.lineTo(cx + 14, top + 50); ctx.stroke();
  } else if (cfg.acc === "basket") {
    ctx.fillStyle = "#a87a4a"; ctx.beginPath(); ctx.moveTo(cx - 34, top + 38); ctx.lineTo(cx - 14, top + 38); ctx.lineTo(cx - 17, top + 56); ctx.lineTo(cx - 31, top + 56); ctx.closePath(); ctx.fill();
    circ(cx - 28, top + 36, 4.5, "#7bc47f"); circ(cx - 20, top + 35, 4.5, "#a8e063"); circ(cx - 24, top + 32, 4, "#ff8ab0");
  } else if (cfg.acc === "tray") {
    ctx.fillStyle = "#5e4632"; ctx.fillRect(cx + 8, top + 40, 30, 5);
    ctx.fillStyle = "#fff"; ctx.fillRect(cx + 13, top + 31, 9, 9); ctx.fillRect(cx + 25, top + 31, 9, 9);
    circ(cx + 17.5, top + 35, 2.6, "#ff8a5e"); circ(cx + 29.5, top + 35, 2.6, "#7bc47f");
  } else if (cfg.acc === "book") {
    ctx.fillStyle = "#6e3a2e"; ctx.fillRect(cx + 10, top + 32, 15, 19); ctx.fillStyle = "#fff8e8"; ctx.fillRect(cx + 12, top + 34, 11, 15);
    ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 1.6; ctx.strokeRect(cx + 10, top + 32, 15, 19);
  } else drawWeaponShape(cx + 21, top + 42, 0.7, "SWORD", "#dfe8ff", 0.78, null);
  ctx.restore();
  if (p.label) drawLabel(p.label, cx, top - 12, "#ffffff", 12);
}
function drawLabel(text, cx, cy, color, size) {
  const _origText1011 = text; text = stripKeyHint1011(text); /* 10-5-11：顯示剝鍵位、查核用原名 */
  if (!labelOnScreen1017(cx, cy)) { (S._labelsSkipped1017 = S._labelsSkipped1017 || []).push(_origText1011); return null; } /* 10-5-17：離屏不畫名牌（城鎮防疊 alpha 邏輯保留於下方） */
  (S._labelsDrawn1017 = S._labelsDrawn1017 || []).push(_origText1011);
  /* 10-4-6 A2/B6：高對比名牌 Pill（深墨底＋亮字＋描邊，依群系切換）＋同幀避讓＋右上小地圖安全區避讓 */
  ctx.save();
  const _sz = size || 12;
  ctx.font = "bold " + _sz + "px sans-serif";
  const _w = ctx.measureText(text).width, _h = _sz + 7;
  const _rects = S._labelRects1045 = S._labelRects1045 || [];
  for (let _try = 0; _try < 5; _try++) /* 10-4-7：群聚名牌避讓加深 */ {
    const hit = _rects.some((r) => Math.abs(r.x - cx) < (r.w + _w) / 2 + 6 && Math.abs(r.y - cy) < (r.h + _h) / 2 + 2);
    if (!hit) break;
    cy -= _h + 3;
  }
  const _mini = S._miniRect1046;
  if (_mini && cx + _w / 2 > _mini.left - 6 && cx - _w / 2 < _mini.right + 6 && cy > _mini.top - 14 && cy < _mini.bottom + 10)
    cy = _mini.bottom + 22; /* 武具商等名牌移至小地圖下方，不被蓋住 */
  cx = clamp(cx, _w / 2 + 6, Math.max(_w / 2 + 6, S.W - _w / 2 - 6));
  _rects.push({ x: cx, y: cy, w: _w, h: _h });
  let _alpha1010 = labelBandAlpha1044(cy);
  if (S.player && S.player.scene === "TOWN" && S.W <= 560 && S._townPropLabels1010 && S._townPropLabels1010[_origText1011]) {
    /* 10-5-10：TOWN 手機名牌防疊——非最近距（或最近但超出互動距 2.9）名牌
       落入右下菱形群區（右 224px × 下 352px）降至 0.15，不穿鈕搶視線；
       最近距且在互動範圍內全亮，配合情境 E 鍵近距浮現。 */
    const _near1010 = S._townNear1010;
    const _isNear1010 = !!_near1010 && _origText1011 === _near1010.label && _near1010.dist <= 2.9;
    const _inDia1010 = cx + _w / 2 > S.W - 224 && cy > S.H - 352;
    if (_inDia1010 && !_isNear1010) _alpha1010 *= 0.15;
    if (S._townLabelAlpha1010) S._townLabelAlpha1010[_origText1011] = _alpha1010;
  }
  ctx.globalAlpha = _alpha1010;
  const _grp = S.player ? biomeGroup1045(S.player.floor) : 0;
  const _pill = _grp === 3 ? "rgba(16,28,48,.88)" : _grp === 2 ? "rgba(8,22,18,.86)" : "rgba(12,16,28,.84)";
  const _edge = _grp === 3 ? "rgba(160,210,255,.9)" : _grp === 1 ? "rgba(255,180,110,.9)" : _grp === 2 ? "rgba(110,255,200,.85)" : "rgba(255,215,106,.85)";
  ctx.fillStyle = _pill; ctx.strokeStyle = _edge; ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(cx - _w / 2 - 7, cy - _sz - 3, _w + 14, _h, 8); else ctx.rect(cx - _w / 2 - 7, cy - _sz - 3, _w + 14, _h);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = color && color !== "#fff" && color !== "#ffffff" ? color : "#fff6da";
  ctx.strokeStyle = "rgba(0,0,0,.9)"; ctx.lineWidth = 3; ctx.lineJoin = "round";
  ctx.textAlign = "center";
  ctx.strokeText(text, cx, cy);
  ctx.fillText(text, cx, cy);
  ctx.restore();
  ctx.textAlign = "left";
  return { cx, cy, w: _w + 14, h: _h, top: cy - _sz - 3, bottom: cy - _sz - 3 + _h }; /* 10-6-2 名牌 Pill 幾何（供隊長/搭檔間距量測） */
}
/* ===== 10-4-1 遮擋半透明（雙平台同一套）=====
   等角投影下物件深度 = x+y；玩家深度較小（在物件後方）且螢幕水平位置
   與物件重疊時，物件目標 alpha 0.45 平滑趨近，離開遮擋區恢復 1。
   僅影響繪製，碰撞（walkable/moveEntity）完全不變。 */
var OCCLUSION_1041 = { boulder: [54, 3.4], giantTree: [70, 4.4], ruins: [60, 4], brokenCart: [64, 3.4], campfire: [36, 2.8], stall: [60, 3.6], workshop: [66, 3.8], furnace: [36, 3.2], building: [60, 3.8], lakeHouse: [60, 3.8], krumlovHouse: [60, 3.8], castleKeep1047: [74, 4.4], castleTower1047: [54, 3.8], harborBoat1047: [62, 3.4], cliffFace1047: [84, 4.6], harborDock1047: [52, 3.2], lamp: [22, 3.4], lantern: [22, 3.4], crystalLamp: [24, 3.4], goldPillar: [26, 3.6], arch1041: [66, 3.6], sakuraTree: [56, 3.8], elfTree: [60, 4], iceCrystal: [30, 3.4], glowShroom: [30, 3.2], torii: [64, 3.8] };
function occlusionAlpha1041(d) {
  const cfg = OCCLUSION_1041[d.kind];
  if (!cfg || !S.player) { d._occA1041 = 1; d._occluding1041 = false; return 1; }
  const depth = (d.x + d.y) - (S.player.x + S.player.y);
  const dx = ((d.x - d.y) - (S.player.x - S.player.y)) * CONFIG.TILE_W / 2;
  const occ = depth > 0.12 && depth < cfg[1] && Math.abs(dx) < cfg[0];
  d._occluding1041 = occ;
  const target = occ ? 0.45 : 1;
  let cur = d._occA1041 == null ? 1 : d._occA1041;
  cur += (target - cur) * 0.5;
  if (Math.abs(target - cur) < 0.02) cur = target;
  d._occA1041 = cur;
  return cur;
}
/* 10-4-1：河道水面（平滑蜿蜒帶＋河岸＋波光）與雙橋橋面/欄杆，畫在地板之上、物件之下 */
function drawTownRiver1041() {
  const tNow = S.time, th2 = townThemeForFloor(S.player.floor), grp1045 = biomeGroup1045(S.player.floor);
  const _k1066 = townScale1066(S.player.floor), _mw1066 = S.map.w; /* 10-6-6 F1 河道 x2 */
  const edge = (off) => {
    const pts = [];
    for (let x = -0.5 * _k1066;x <= _mw1066 + 0.5 * _k1066; x += 0.5 * _k1066) pts.push(scr(x, townRiverCenterY1041(x, S.player.floor) + off));
    return pts;
  };
  const strokePts = (pts, color, w) => {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
    ctx.stroke();
  };
  ctx.save();
  strokePts(edge(-(TOWN_RIVER_1041.halfWidth + 0.16) * _k1066), th2.bank, 7 * _k1066);
  strokePts(edge((TOWN_RIVER_1041.halfWidth + 0.16) * _k1066), th2.bankAlt, 7 * _k1066);
  const north = edge(-TOWN_RIVER_1041.halfWidth * _k1066), south = edge(TOWN_RIVER_1041.halfWidth * _k1066).reverse();
  const grad = ctx.createLinearGradient(0, scr(14 * _k1066, 7 * _k1066).y, 0, scr(14 * _k1066, 12.5 * _k1066).y);
  grad.addColorStop(0, th2.river[0]); grad.addColorStop(0.55, th2.river[1]); grad.addColorStop(1, th2.river[2]);
  ctx.fillStyle = grad;
  ctx.beginPath();
  north.concat(south).forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
  ctx.closePath(); ctx.fill();
  const inN = edge(-0.42 * _k1066), inS = edge(0.42 * _k1066).reverse();
  ctx.fillStyle = rgba1045(th2.river[0], 0.30);
  ctx.beginPath();
  inN.concat(inS).forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba1045(th2.sparkle, 0.55); ctx.lineWidth = 2; ctx.lineCap = "round";
  for (let i = 0;i < 34; i++) {
    const x = (i * 1.73 * _k1066 + tNow * 0.55 * _k1066) % (_mw1066 + 0.5 * _k1066) - 0.25 * _k1066;
    const y = townRiverCenterY1041(x, S.player.floor) + Math.sin(i * 2.3) * 0.45 * _k1066;
    const a = scr(x, y), b = scr(x + 0.55 * _k1066, y + 0.07 * _k1066);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (const br of townRiverBridges1066(S.player.floor)) { /* 10-6-6 橋位/橋寬 x2 */
    const cyC = townRiverCenterY1041(br.x, S.player.floor), stone = br.kind === "stone" || grp1045 >= 1; /* 10-4-5：秋楓石拱橋/沼澤青苔石橋/霜雪白石橋，僅起始溪谷保留木橋 */
    const corners = [[br.x - br.half, cyC - 2.35 * _k1066], [br.x + br.half, cyC - 2.35 * _k1066], [br.x + br.half, cyC + 2.35 * _k1066], [br.x - br.half, cyC + 2.35 * _k1066]].map((q) => scr(q[0], q[1]));
    ctx.fillStyle = "rgba(0,0,0,.30)";
    ctx.beginPath();
    corners.forEach((q, i) => i ? ctx.lineTo(q.x, q.y + 7) : ctx.moveTo(q.x, q.y + 7));
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = stone ? th2.bridgeStone : th2.bridgeWood;
    ctx.beginPath();
    corners.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = stone ? th2.bridgeStoneAlt : th2.bridgeWoodAlt; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = stone ? "rgba(90,78,60,.55)" : "rgba(60,42,26,.6)"; ctx.lineWidth = 1.6;
    for (let yy = cyC - 2.1 * _k1066;yy <= cyC + 2.11 * _k1066; yy += 0.52 * _k1066) {
      const a = scr(br.x - br.half, yy), b = scr(br.x + br.half, yy);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (const side of [-1, 1]) {
      const rx = br.x + side * br.half;
      const a = scr(rx, cyC - 2.35 * _k1066), b = scr(rx, cyC + 2.35 * _k1066);
      ctx.strokeStyle = stone ? th2.bridgeStoneAlt : th2.bridgeWoodAlt; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(a.x, a.y - 17); ctx.lineTo(b.x, b.y - 17); ctx.stroke();
      ctx.lineWidth = 3;
      for (let yy = cyC - 2.35 * _k1066;yy <= cyC + 2.36 * _k1066; yy += 0.78 * _k1066) {
        const q = scr(rx, yy);
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x, q.y - 17); ctx.stroke();
      }
      for (const yy of [cyC - 2.35 * _k1066, cyC + 2.35 * _k1066]) {
        const q = scr(rx, yy);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowBlur = 14; ctx.shadowColor = th2.lampColor;
        ctx.fillStyle = th2.lampColor;
        ctx.beginPath(); ctx.arc(q.x, q.y - 24, 4.5, 0, 7); ctx.fill();
        ctx.restore();
      }
    }
    const lc = scr(br.x, cyC + 2.75 * _k1066);
    drawLabel(grp1045 >= 1 ? br.label.replace("木橋", "石橋") : br.label, lc.x, lc.y + 14, "#dff2ff", 12);
  }
  ctx.restore();
}

/* ===== 10-6-5 放射主城／野外有機地形疊繪（地板之上、物件之下，無柔和陰影）===== */
function drawRadialTown1065() {
  if (!S.player || S.player.floor !== 1) return;
  const th2 = townThemeForFloor(1), R = RADIAL_TOWN_1065;
  ctx.save();
  /* 放射石板大道 */
  ctx.lineCap = "round";
  for (const r of R.roads) {
    const a = scr(r[0], r[1]), b = scr(r[2], r[3]);
    ctx.strokeStyle = "rgba(90,78,60,.55)"; ctx.lineWidth = 54; /* 10-6-6 大道寬跟 x2 尺度 */
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = th2.road; ctx.lineWidth = 46;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = "rgba(255,250,235,.5)"; ctx.lineWidth = 2; ctx.setLineDash([10, 12]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
  }
  /* 環形水道（護城河）＋石岸 */
  const ringPts = (rr) => { const pts = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2; pts.push(scr(R.cx + Math.cos(a) * rr, R.cy + Math.sin(a) * rr)); } return pts; };
  const strokeRing = (rr, color, w) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ringPts(rr).forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.stroke(); };
  strokeRing(R.ringR, th2.bank, 48);
  strokeRing(R.ringR, th2.river[1], 36);
  strokeRing(R.ringR, rgba1045(th2.river[0], 0.45), 16);
  /* 環形水道橋面（五座） */
  for (const ba of R.bridgeAng) {
    const a = scr(R.cx + Math.cos(ba) * (R.ringR - 2.2), R.cy + Math.sin(ba) * (R.ringR - 2.2));
    const b = scr(R.cx + Math.cos(ba) * (R.ringR + 2.2), R.cy + Math.sin(ba) * (R.ringR + 2.2));
    ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 48;
    ctx.beginPath(); ctx.moveTo(a.x, a.y + 5); ctx.lineTo(b.x, b.y + 5); ctx.stroke();
    ctx.strokeStyle = th2.bridgeStone; ctx.lineWidth = 42;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = th2.bridgeStoneAlt; ctx.lineWidth = 2;
    for (let k = -2; k <= 2; k++) { const t = 0.5 + k * 0.16, px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t; ctx.beginPath(); ctx.moveTo(px - 11, py - 6); ctx.lineTo(px + 11, py + 6); ctx.stroke(); }
  }
  /* 中央廣場同心石紋＋噴泉（環繞傳送門） */
  for (const rr of [7.6, 6.0, 4.4]) strokeRing(rr, /* 10-6-6 廣場 x2 */ "rgba(120,128,145,.55)", 3);
  const fc = scr(R.cx, R.cy);
  ctx.fillStyle = "rgba(70,150,200,.5)";
  ctx.beginPath(); ctx.ellipse(fc.x, fc.y + 12, 108, 52, 0, 0, 7); ctx.fill(); /* 10-6-6 噴泉跟 x2 */
  ctx.strokeStyle = "#9aa4b4"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(fc.x, fc.y + 12, 108, 52, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = "rgba(190,230,255,.85)"; ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + S.time * 0.4; ctx.beginPath(); ctx.moveTo(fc.x, fc.y - 42); ctx.quadraticCurveTo(fc.x + Math.cos(a) * 58, fc.y - 52, fc.x + Math.cos(a) * 94, fc.y + 12 + Math.sin(a) * 42); ctx.stroke(); }
  /* 外圍城牆（南門缺口留出城大道） */
  ctx.strokeStyle = "#6e7686"; ctx.lineWidth = 14;
  const wallSeg = (x1, y1, x2, y2) => { const a = scr(x1, y1), b = scr(x2, y2); ctx.beginPath(); ctx.moveTo(a.x, a.y - 14); ctx.lineTo(b.x, b.y - 14); ctx.stroke(); };
  wallSeg(0.8, 0.8, 55.2, 0.8); wallSeg(0.8, 0.8, 0.8, 55.2); wallSeg(55.2, 0.8, 55.2, 55.2); /* 10-6-6 城牆 x2 */
  wallSeg(0.8, 55.2, 28.4, 55.2); wallSeg(35.6, 55.2, 55.2, 55.2);
  ctx.restore();
}
function drawFieldTerrain1065() {
  if (!S.player || S.player.floor === 4) return; /* F4 水都維持既有橋面水域 */
  const bp = biomeForFloor1045(S.player.floor);
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  /* 蜿蜒河道＋石岸 */
  const riverPts = (off) => { const pts = []; for (let y = -0.5; y <= 42.5; y += 0.7) pts.push(scr(fieldRiverCenterX1065(y) + off, y)); return pts; };
  const strokePts = (pts, color, w) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke(); };
  strokePts(riverPts(0), bp.bank || "#8a7a5c", 34);
  strokePts(riverPts(0), bp.river[1], 24);
  strokePts(riverPts(0), rgba1045(bp.river[0], 0.4), 11);
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) { const y = (i * 1.97 + S.time * 0.7) % 42, a = scr(fieldRiverCenterX1065(y) - 0.3, y), b = scr(fieldRiverCenterX1065(y) + 0.25, y + 0.5); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  /* 三座石橋 */
  for (const by of FIELD_SHAPE_1065.riverBridgesY) {
    const cxr = fieldRiverCenterX1065(by), a = scr(cxr - 2.3, by), b = scr(cxr + 2.3, by);
    ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 32; ctx.beginPath(); ctx.moveTo(a.x, a.y + 6); ctx.lineTo(b.x, b.y + 6); ctx.stroke();
    ctx.strokeStyle = "#b8a888"; ctx.lineWidth = 27; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = "rgba(90,78,60,.6)"; ctx.lineWidth = 2;
    for (let k = -3; k <= 3; k++) { const t = 0.5 + k * 0.13, px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t; ctx.beginPath(); ctx.moveTo(px - 8, py - 12); ctx.lineTo(px + 8, py + 12); ctx.stroke(); }
    const lc = scr(cxr, by + 1.7); drawLabel("石橋", lc.x, lc.y + 12, "#dff2ff", 12);
  }
  /* 山谷邊界：沿有機邊界畫岩壁折線＋松樹剪影（碰撞同 fieldShapeBlocked1065） */
  ctx.fillStyle = "rgba(52,56,46,.85)";
  for (let y = 0.5; y <= 41.5; y += 1.6) for (const side of [0, 1]) {
    const x = side ? 41.3 - 1.7 * Math.pow(Math.max(0, Math.sin(y * 0.37 + 4.0)), 2) : 0.7 + 1.7 * Math.pow(Math.max(0, Math.sin(y * 0.42 + 1.3)), 2);
    if (Math.hypot(x - 2, y - 2) <= 3.4) continue;
    const q = scr(side ? x + 0.7 : x - 0.7, y);
    ctx.beginPath(); ctx.moveTo(q.x - 26, q.y + 8); ctx.lineTo(q.x, q.y - 42 - ((y * 7) % 18)); ctx.lineTo(q.x + 26, q.y + 8); ctx.closePath(); ctx.fill();
  }
  for (let x = 0.5; x <= 41.5; x += 1.6) for (const side of [0, 1]) {
    const y = side ? 41.3 - 1.7 * Math.pow(Math.max(0, Math.sin(x * 0.34 + 0.7)), 2) : 0.7 + 1.7 * Math.pow(Math.max(0, Math.sin(x * 0.40 + 2.6)), 2);
    if (Math.hypot(x - 2, y - 2) <= 3.4) continue;
    const q = scr(x, side ? y + 0.7 : y - 0.7);
    ctx.beginPath(); ctx.moveTo(q.x - 26, q.y + 8); ctx.lineTo(q.x, q.y - 42 - ((x * 5) % 18)); ctx.lineTo(q.x + 26, q.y + 8); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawDecor(d) {
  const c = scr(d.x, d.y), { x: cx, y: cy } = c, t = S.time, th2 = townThemeForFloor(S.player && S.player.floor || 1), grp1045 = biomeGroup1045(S.player && S.player.floor || 1);
  ctx.save();
  if (d.scale1066 && d.scale1066 !== 1) { ctx.translate(cx, cy); ctx.scale(d.scale1066, d.scale1066); ctx.translate(-cx, -cy); } /* 10-6-6 F1 建築跟 x2 地圖放大 */
  const _occ1041 = occlusionAlpha1041(d); /* 10-4-1：玩家在物件後方時半透明 */
  ctx.globalAlpha = _occ1041;
  if (d.kind === "cathedral1065" || d.kind === "clockTower1065" || d.kind === "colonnade1065" || d.kind === "cart1065" || d.kind === "barrel1065" || d.kind === "crate1065" || d.kind === "bench1065" || d.kind === "wallTower1065" || d.kind === "cliff1065" || d.kind === "pine1065" || d.kind === "signpost1065" || d.kind === "fence1065") {
    /* 10-6-5 放射主城／野外地形元件（程式繪製、純色幾何、無柔和陰影） */
    const biome1065 = biomeForFloor1045(S.player && S.player.floor || 1);
    ctx.fillStyle = "rgba(0,0,0,.32)";
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, d.kind === "cathedral1065" ? 92 : d.kind === "cliff1065" ? 58 : 30, d.kind === "cathedral1065" ? 20 : 10, 0, 0, 7); ctx.fill();
    if (d.kind === "cathedral1065") {
      /* 黑鋼大聖堂：石基座＋雙尖塔＋中央圓頂＋玫瑰窗 */
      ctx.fillStyle = "#3a3f4a"; ctx.fillRect(cx - 86, cy - 92, 172, 92);
      ctx.fillStyle = "#2c3038"; ctx.fillRect(cx - 86, cy - 92, 34, 92); ctx.fillRect(cx + 52, cy - 92, 34, 92);
      ctx.fillStyle = "#4a505e"; ctx.fillRect(cx - 92, cy - 100, 184, 12);
      for (const sx of [-69, 69]) {
        ctx.fillStyle = "#22262e"; ctx.beginPath(); ctx.moveTo(cx + sx - 20, cy - 98); ctx.lineTo(cx + sx, cy - 178); ctx.lineTo(cx + sx + 20, cy - 98); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffd76a"; ctx.fillRect(cx + sx - 2, cy - 188, 4, 12); ctx.fillRect(cx + sx - 6, cy - 184, 12, 3);
        ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(cx + sx, cy - 66, 7, 0, 7); ctx.fill();
      }
      ctx.fillStyle = "#1f232c"; ctx.beginPath(); ctx.arc(cx, cy - 96, 58, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#343a46"; ctx.beginPath(); ctx.arc(cx - 14, cy - 96, 44, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd76a"; ctx.fillRect(cx - 2, cy - 176, 4, 24); ctx.fillRect(cx - 8, cy - 168, 16, 4);
      ctx.strokeStyle = "#8a94a8"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy - 58, 24, 0, 7); ctx.stroke();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(cx, cy - 58); ctx.lineTo(cx + Math.cos(a) * 24, cy - 58 + Math.sin(a) * 24); ctx.stroke(); }
      ctx.fillStyle = "#7ab8d8"; ctx.beginPath(); ctx.arc(cx, cy - 58, 9, 0, 7); ctx.fill();
      ctx.fillStyle = "#171a20"; ctx.beginPath(); ctx.moveTo(cx - 18, cy); ctx.lineTo(cx - 18, cy - 34); ctx.arc(cx, cy - 34, 18, Math.PI, 0); ctx.lineTo(cx + 18, cy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#c8b88a"; ctx.lineWidth = 3; ctx.stroke();
      for (const wx of [-44, 44]) { ctx.fillStyle = "#ffe9a8"; ctx.fillRect(cx + wx - 6, cy - 44, 12, 26); }
      if (d.label) drawLabel(d.label, cx, cy - 198, "#ffe9c4", 14);
    } else if (d.kind === "clockTower1065") {
      ctx.fillStyle = "#8a7a62"; ctx.fillRect(cx - 24, cy - 132, 48, 132);
      ctx.fillStyle = "#6e5f4c"; ctx.fillRect(cx - 24, cy - 132, 12, 132);
      ctx.fillStyle = "#a89880"; ctx.fillRect(cx - 30, cy - 140, 60, 12);
      ctx.fillStyle = "#7a3a2e"; ctx.beginPath(); ctx.moveTo(cx - 34, cy - 138); ctx.lineTo(cx, cy - 190); ctx.lineTo(cx + 34, cy - 138); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f6f0dc"; ctx.beginPath(); ctx.arc(cx, cy - 108, 19, 0, 7); ctx.fill();
      ctx.strokeStyle = "#4a3a28"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy - 108, 19, 0, 7); ctx.stroke();
      const ha = t * 0.02, ma = t * 0.24;
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy - 108); ctx.lineTo(cx + Math.sin(ha) * 10, cy - 108 - Math.cos(ha) * 10); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - 108); ctx.lineTo(cx + Math.sin(ma) * 15, cy - 108 - Math.cos(ma) * 15); ctx.stroke();
      ctx.fillStyle = "#3a2e20"; ctx.fillRect(cx - 9, cy - 42, 18, 42);
      if (d.label) drawLabel(d.label, cx, cy - 200, "#ffe9c4", 13);
    } else if (d.kind === "colonnade1065") {
      ctx.fillStyle = "#b3a58e"; ctx.fillRect(cx - 15, cy - 8, 30, 8);
      ctx.fillStyle = "#d8cbb2"; ctx.fillRect(cx - 10, cy - 78, 20, 70);
      ctx.fillStyle = "#b3a58e"; ctx.fillRect(cx - 10, cy - 78, 6, 70);
      ctx.strokeStyle = "rgba(110,95,76,.55)"; ctx.lineWidth = 2;
      for (const gx of [-4, 2, 8]) { ctx.beginPath(); ctx.moveTo(cx + gx, cy - 76); ctx.lineTo(cx + gx, cy - 10); ctx.stroke(); }
      ctx.fillStyle = "#c9b896"; ctx.fillRect(cx - 16, cy - 90, 32, 12);
      ctx.fillStyle = "#a89880"; ctx.fillRect(cx - 18, cy - 96, 36, 7);
    } else if (d.kind === "cart1065") {
      ctx.fillStyle = "#6e5238"; ctx.fillRect(cx - 42, cy - 42, 84, 30);
      ctx.fillStyle = "#8a6a44"; ctx.fillRect(cx - 42, cy - 42, 84, 8);
      ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 3;
      for (const px of [-28, -9, 9, 28]) { ctx.beginPath(); ctx.moveTo(cx + px, cy - 42); ctx.lineTo(cx + px, cy - 12); ctx.stroke(); }
      ctx.fillStyle = "rgba(232,220,196,.95)"; ctx.beginPath(); ctx.arc(cx - 8, cy - 42, 30, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#b3a58e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx - 8, cy - 42, 30, Math.PI, 0); ctx.stroke();
      for (const wx of [-28, 28]) {
        ctx.fillStyle = "#4a3428"; ctx.beginPath(); ctx.arc(cx + wx, cy - 10, 15, 0, 7); ctx.fill();
        ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + wx, cy - 10, 11, 0, 7); ctx.stroke();
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(cx + wx - Math.cos(a) * 11, cy - 10 - Math.sin(a) * 11); ctx.lineTo(cx + wx + Math.cos(a) * 11, cy - 10 + Math.sin(a) * 11); ctx.stroke(); }
      }
      ctx.strokeStyle = "#6e5238"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + 42, cy - 26); ctx.lineTo(cx + 66, cy - 8); ctx.stroke();
      if (d.label) drawLabel(d.label, cx, cy - 86, "#ffe9c4", 12);
    } else if (d.kind === "barrel1065") {
      ctx.fillStyle = "#7a5a3a"; ctx.beginPath(); ctx.moveTo(cx - 15, cy); ctx.quadraticCurveTo(cx - 20, cy - 22, cx - 13, cy - 42); ctx.lineTo(cx + 13, cy - 42); ctx.quadraticCurveTo(cx + 20, cy - 22, cx + 15, cy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#9a744a"; ctx.beginPath(); ctx.ellipse(cx, cy - 42, 13, 5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#3a3f4a"; ctx.lineWidth = 4;
      for (const by of [-34, -20, -7]) { ctx.beginPath(); ctx.moveTo(cx - 17, cy + by); ctx.lineTo(cx + 17, cy + by); ctx.stroke(); }
    } else if (d.kind === "crate1065") {
      ctx.fillStyle = "#9a744a"; ctx.fillRect(cx - 22, cy - 40, 44, 40);
      ctx.fillStyle = "#b38a56"; ctx.fillRect(cx - 22, cy - 40, 44, 9);
      ctx.strokeStyle = "#6e5238"; ctx.lineWidth = 4; ctx.strokeRect(cx - 22, cy - 40, 44, 40);
      ctx.beginPath(); ctx.moveTo(cx - 22, cy - 40); ctx.lineTo(cx + 22, cy); ctx.moveTo(cx + 22, cy - 40); ctx.lineTo(cx - 22, cy); ctx.stroke();
    } else if (d.kind === "bench1065") {
      ctx.fillStyle = "#8a6a44"; ctx.fillRect(cx - 34, cy - 24, 68, 8);
      ctx.fillStyle = "#6e5238"; ctx.fillRect(cx - 34, cy - 44, 68, 7); ctx.fillRect(cx - 34, cy - 34, 68, 5);
      ctx.fillStyle = "#4a4a52"; ctx.fillRect(cx - 30, cy - 16, 7, 16); ctx.fillRect(cx + 23, cy - 16, 7, 16);
      ctx.fillRect(cx - 32, cy - 44, 6, 28); ctx.fillRect(cx + 26, cy - 44, 6, 28);
    } else if (d.kind === "wallTower1065") {
      ctx.fillStyle = "#9a8f7c"; ctx.fillRect(cx - 30, cy - 108, 60, 108);
      ctx.fillStyle = "#7c7260"; ctx.fillRect(cx - 30, cy - 108, 16, 108);
      ctx.fillStyle = "#b3a58e";
      for (let i = 0; i < 4; i++) ctx.fillRect(cx - 32 + i * 17, cy - 126, 12, 20);
      ctx.fillStyle = "#a89880"; ctx.fillRect(cx - 34, cy - 110, 68, 10);
      ctx.fillStyle = "#7a3a2e"; ctx.beginPath(); ctx.moveTo(cx - 26, cy - 124); ctx.lineTo(cx, cy - 162); ctx.lineTo(cx + 26, cy - 124); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe9a8"; ctx.fillRect(cx - 6, cy - 88, 12, 20);
      ctx.strokeStyle = "#c63a2e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy - 162); ctx.lineTo(cx, cy - 184); ctx.stroke();
      ctx.fillStyle = "#c63a2e"; ctx.beginPath(); ctx.moveTo(cx, cy - 184); ctx.lineTo(cx + 22, cy - 178 + Math.sin(t * 3 + d.x) * 2); ctx.lineTo(cx, cy - 170); ctx.closePath(); ctx.fill();
      if (d.label) drawLabel(d.label, cx, cy - 196, "#ffe9c4", 12);
    } else if (d.kind === "cliff1065") {
      const rock = biome1065.rock || ["#5d6472", "#6b7280", "#7a8194"];
      ctx.fillStyle = rock[0]; ctx.beginPath(); ctx.moveTo(cx - 56, cy); ctx.lineTo(cx - 40, cy - 66); ctx.lineTo(cx - 12, cy - 96); ctx.lineTo(cx + 22, cy - 78); ctx.lineTo(cx + 52, cy - 34); ctx.lineTo(cx + 56, cy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = rock[1]; ctx.beginPath(); ctx.moveTo(cx - 12, cy - 96); ctx.lineTo(cx + 22, cy - 78); ctx.lineTo(cx + 30, cy); ctx.lineTo(cx - 6, cy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = rock[2]; ctx.beginPath(); ctx.moveTo(cx - 40, cy - 66); ctx.lineTo(cx - 12, cy - 96); ctx.lineTo(cx - 6, cy - 40); ctx.lineTo(cx - 30, cy - 30); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.28)"; ctx.lineWidth = 3;
      for (const ly of [-58, -38, -18]) { ctx.beginPath(); ctx.moveTo(cx - 42, cy + ly + 14); ctx.lineTo(cx + 44, cy + ly); ctx.stroke(); }
      ctx.fillStyle = biome1065.rockMoss || "rgba(90,160,90,.8)";
      ctx.beginPath(); ctx.ellipse(cx - 8, cy - 92, 30, 8, -0.18, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 30, cy - 64, 18, 6, 0.2, 0, 7); ctx.fill();
    } else if (d.kind === "pine1065") {
      const can = biome1065.canopy || ["#2e6e3e", "#3d8a4e", "#57a85e"];
      ctx.fillStyle = biome1065.trunk || "#4a3428"; ctx.fillRect(cx - 6, cy - 34, 12, 34);
      for (let i = 0; i < 3; i++) {
        const w2 = 46 - i * 11, y2 = cy - 26 - i * 30;
        ctx.fillStyle = can[Math.min(i, can.length - 1)];
        ctx.beginPath(); ctx.moveTo(cx - w2, y2); ctx.lineTo(cx, y2 - 48); ctx.lineTo(cx + w2, y2); ctx.closePath(); ctx.fill();
      }
      if ((S.player && S.player.floor || 1) >= 16) { ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.moveTo(cx - 14, cy - 116); ctx.lineTo(cx, cy - 144); ctx.lineTo(cx + 14, cy - 116); ctx.closePath(); ctx.fill(); }
    } else if (d.kind === "signpost1065") {
      ctx.fillStyle = "#6e5238"; ctx.fillRect(cx - 4, cy - 62, 8, 62);
      ctx.fillStyle = "#9a744a"; ctx.beginPath(); ctx.moveTo(cx - 4, cy - 62); ctx.lineTo(cx + 38, cy - 62); ctx.lineTo(cx + 48, cy - 54); ctx.lineTo(cx + 38, cy - 46); ctx.lineTo(cx - 4, cy - 46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#8a6a44"; ctx.beginPath(); ctx.moveTo(cx + 4, cy - 42); ctx.lineTo(cx - 34, cy - 42); ctx.lineTo(cx - 44, cy - 35); ctx.lineTo(cx - 34, cy - 28); ctx.lineTo(cx + 4, cy - 28); ctx.closePath(); ctx.fill();
      if (d.label) drawLabel(d.label, cx, cy - 74, "#ffe9c4", 12);
    } else if (d.kind === "fence1065") {
      ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx - 38, cy - 30); ctx.lineTo(cx + 38, cy - 38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 38, cy - 14); ctx.lineTo(cx + 38, cy - 22); ctx.stroke();
      ctx.lineCap = "butt";
      ctx.fillStyle = "#6e5238";
      for (const px of [-32, 0, 32]) ctx.fillRect(cx + px - 5, cy - 46 + (px === 32 ? -6 : 0), 10, 46);
    }
  } else
 if (d.kind === "stall" || d.kind === "workshop") {
    const w = d.kind === "workshop" ? 104 : 88, h = d.kind === "workshop" ? 86 : 70;
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, w / 2, 15, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = d.kind === "workshop" ? "#5e4632" : "#6e5238";
    ctx.fillRect(cx - w / 2, cy - h, w, h);
    ctx.fillStyle = "#4a3826";
    ctx.fillRect(cx - w / 2, cy - h, w * 0.16, h);
    ctx.fillRect(cx + w / 2 - w * 0.16, cy - h, w * 0.16, h);
    ctx.fillStyle = "#8a6a44";
    ctx.fillRect(cx - w / 2 + 6, cy - 26, w - 12, 10);
    for (let i = 0;i < 5; i++) {
      ctx.fillStyle = i % 2 ? d.awning : "#f2ead8";
      ctx.beginPath();
      const ax = cx - w / 2 - 6 + (w + 12) * i / 5;
      ctx.moveTo(ax, cy - h);
      ctx.lineTo(ax + (w + 12) / 5, cy - h);
      ctx.lineTo(ax + (w + 12) / 5 - 5, cy - h - 22);
      ctx.lineTo(ax + 5, cy - h - 22);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#ffd76a";
    for (let i = 0;i < 4; i++)
      ctx.fillRect(cx - w / 2 + 12 + i * (w - 24) / 3, cy - 38, 7, 9);
    if (d.label)
      drawLabel(d.label, cx, cy - h - 32, "#ffe9c4", 13);
  } else if (d.kind === "furnace") {
    const fl = 0.75 + 0.25 * Math.sin(t * 11 + d.x);
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 30, 11, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#4e4e58";
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy);
    ctx.lineTo(cx - 16, cy - 52);
    ctx.lineTo(cx + 16, cy - 52);
    ctx.lineTo(cx + 24, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#3a3a44";
    ctx.fillRect(cx - 6, cy - 72, 12, 22);
    /* 10-4-2：石造熔爐橘瓦棚，與庫倫諾夫山牆屋一致 */
    ctx.fillStyle = "#c65a2e";
    ctx.beginPath();
    ctx.moveTo(cx - 34, cy - 52); ctx.lineTo(cx, cy - 78); ctx.lineTo(cx + 34, cy - 52);
    ctx.lineTo(cx + 26, cy - 46); ctx.lineTo(cx - 26, cy - 46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(120,50,20,.55)"; ctx.lineWidth = 1.6;
    for (let i = 0;i < 5; i++) {
      const rx = cx - 26 + i * 13;
      ctx.beginPath(); ctx.moveTo(rx, cy - 47); ctx.lineTo(cx + (rx - cx) * 0.3, cy - 72); ctx.stroke();
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 26 * fl;
    ctx.shadowColor = "#ff6a1e";
    ctx.fillStyle = "rgba(255,106,30," + 0.75 * fl + ")";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 24, 13, 17 * fl, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(255,214,106," + 0.9 * fl + ")";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 20, 7, 10 * fl, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  } else if (d.kind === "lamp") {
    const fl = 0.85 + 0.15 * Math.sin(t * 3 + d.x * 2);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy - 64, 2, cx, cy - 64, 52);
    g.addColorStop(0, rgba1045(th2.lampColor, 0.5 * fl));
    g.addColorStop(1, rgba1045(th2.lampColor, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy - 64, 52, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#2c3444";
    ctx.fillRect(cx - 3, cy - 62, 6, 62);
    ctx.fillRect(cx - 11, cy - 4, 22, 5);
    ctx.fillStyle = th2.lampColor;
    ctx.beginPath();
    ctx.arc(cx, cy - 68, 8, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#2c3444";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#2c3444";
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 74);
    ctx.lineTo(cx, cy - 88);
    ctx.lineTo(cx + 12, cy - 74);
    ctx.closePath();
    ctx.fill();
  } else if (d.kind === "flowerbed") {
    ctx.fillStyle = th2.bed;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 15, 0, 0, 7);
    ctx.fill();
    const cols = th2.flowerCols;
    for (let i = 0;i < 9; i++) {
      const a = hash2(d.x * 10 + i, d.y * 10) * 6.28, r = hash2(i, d.x + d.y) * 24;
      ctx.fillStyle = cols[i % 4];
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.42 - 4, 3.2, 0, 7);
      ctx.fill();
    }
  } else if (d.kind === "building" || d.kind === "lakeHouse") {
    const w = 92, h = 64, roof = d.kind === "lakeHouse" ? "#5a4632" : S.player.floor >= 16 ? "#7a2434" : S.player.floor >= 6 ? "#8a3a2e" : "#4a5a7a", wall = d.kind === "lakeHouse" ? "#8a6a44" : S.player.floor >= 16 ? "#f2ead8" : S.player.floor >= 11 ? "#dcecf8" : "#c8b898";
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, w / 2, 14, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = wall;
    ctx.fillRect(cx - w / 2, cy - h, w, h);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 - 8, cy - h);
    ctx.lineTo(cx, cy - h - 34);
    ctx.lineTo(cx + w / 2 + 8, cy - h);
    ctx.closePath();
    ctx.fill();
    if (d.kind === "lakeHouse") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(cx - w / 2 - 8, cy - h);
      ctx.lineTo(cx, cy - h - 34);
      ctx.lineTo(cx + w / 2 + 8, cy - h);
      ctx.lineTo(cx + w / 2 - 6, cy - h - 6);
      ctx.lineTo(cx, cy - h - 26);
      ctx.lineTo(cx - w / 2 + 6, cy - h - 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#ffd98a";
    for (let i = 0;i < 3; i++)
      ctx.fillRect(cx - w / 2 + 14 + i * (w - 36) / 2, cy - h + 16, 12, 14);
    ctx.fillStyle = "#4a3826";
    ctx.fillRect(cx - 9, cy - 30, 18, 30);
  } else if (d.kind === "lantern") {
    const fl = 0.85 + 0.15 * Math.sin(t * 3 + d.x * 2);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy - 58, 2, cx, cy - 58, 50);
    g.addColorStop(0, rgba1045(th2.lanternGlow, 0.5 * fl));
    g.addColorStop(1, rgba1045(th2.lanternGlow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy - 58, 50, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#3a2a1e";
    ctx.fillRect(cx - 3, cy - 56, 6, 56);
    ctx.fillStyle = th2.lanternBody;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 62, 13, 16, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#8a1e14";
    ctx.lineWidth = 1.6;
    for (let i = -1;i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - 62, 13 * Math.abs(Math.cos(i * 0.9)) + 2, 16, 0, 0, 7);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffd76a";
    ctx.fillRect(cx - 6, cy - 80, 12, 5);
    ctx.fillRect(cx - 6, cy - 49, 12, 5);
  } else if (d.kind === "crystalLamp") {
    const fl = 0.85 + 0.15 * Math.sin(t * 2.6 + d.x);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy - 60, 2, cx, cy - 60, 54);
    g.addColorStop(0, rgba1045(th2.lampColor, 0.5 * fl));
    g.addColorStop(1, rgba1045(th2.lampColor, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy - 60, 54, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#5a6a82";
    ctx.fillRect(cx - 4, cy - 46, 8, 46);
    ctx.fillRect(cx - 11, cy - 5, 22, 5);
    ctx.fillStyle = th2.lampColor;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 84);
    ctx.lineTo(cx + 11, cy - 58);
    ctx.lineTo(cx, cy - 46);
    ctx.lineTo(cx - 11, cy - 58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#dff6ff";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (d.kind === "goldPillar") {
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 24, 9, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = grp1045 === 3 ? "#e8e2d4" : "#d8b45e"; /* 10-4-5：霜雪白石柱 */
    ctx.fillRect(cx - 11, cy - 86, 22, 86);
    ctx.fillStyle = grp1045 === 3 ? "#c2b89e" : "#b8923e";
    ctx.fillRect(cx + 2, cy - 86, 9, 86);
    ctx.fillStyle = "#f2d98a";
    ctx.fillRect(cx - 16, cy - 94, 32, 10);
    ctx.fillRect(cx - 16, cy - 8, 32, 8);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#ffd76a";
    ctx.fillStyle = "rgba(255,215,106,.85)";
    ctx.beginPath();
    ctx.arc(cx, cy - 102, 7, 0, 7);
    ctx.fill();
    ctx.restore();
  } else if (d.kind === "krumlovHouse") { /* 10-4-1：庫倫諾夫彩色山牆／橘瓦歐式屋 */
    const walls1041 = th2.walls, roofs1041 = th2.roofs; /* 10-4-5：粉彩山牆/深紅磚/灰綠石/白石依群系 */
    const wall = walls1041[d.palette || 0], roof = roofs1041[d.palette || 0], w = 88, h = 62;
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = wall;
    ctx.fillRect(cx - w / 2, cy - h, w, h);
    ctx.fillStyle = "rgba(0,0,0,.14)";
    ctx.fillRect(cx + w / 2 - 16, cy - h, 16, h);
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.fillRect(cx - w / 2, cy - h, w, 5);
    ctx.fillRect(cx - w / 2, cy - 8, w, 8);
    if (grp1045 === 3) { /* 10-4-7 三大主城③極地雪原半合掌村 F16-20：陡峭覆雪三角茅草屋頂＋千木＋閣樓窗＋冰柱 */
      ctx.fillStyle = "#6e5a3a";
      ctx.beginPath(); ctx.moveTo(cx - w / 2 - 16, cy - h + 8); ctx.lineTo(cx, cy - h - 88); ctx.lineTo(cx + w / 2 + 16, cy - h + 8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(62,46,26,.65)"; ctx.lineWidth = 2;
      for (let i = 1; i <= 4; i++) { const _gy1047 = cy - h + 8 - i * 19, _gw1047 = (w / 2 + 16) * (1 - i * 19 / 96); ctx.beginPath(); ctx.moveTo(cx - _gw1047, _gy1047); ctx.lineTo(cx + _gw1047, _gy1047); ctx.stroke(); }
      ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx - w / 2 - 10, cy - h + 2); ctx.lineTo(cx, cy - h - 86); ctx.lineTo(cx + w / 2 + 10, cy - h + 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - 30, cy - h - 34); ctx.lineTo(cx + 30, cy - h - 34); ctx.stroke();
      ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx - 13, cy - h - 78); ctx.lineTo(cx + 13, cy - h - 98); ctx.moveTo(cx + 13, cy - h - 78); ctx.lineTo(cx - 13, cy - h - 98); ctx.stroke();
      ctx.fillStyle = "#3a2c1c"; ctx.fillRect(cx - 8, cy - h - 52, 16, 18);
      ctx.fillStyle = th2.glass; ctx.fillRect(cx - 5, cy - h - 49, 10, 12);
      ctx.fillStyle = "rgba(210,238,255,.9)";
      for (let i = 0; i < 7; i++) { const _ix1047 = cx - w / 2 - 8 + i * (w + 16) / 6; ctx.beginPath(); ctx.moveTo(_ix1047 - 2.4, cy - h + 8); ctx.lineTo(_ix1047 + 2.4, cy - h + 8); ctx.lineTo(_ix1047, cy - h + 20 + (i % 3) * 4); ctx.closePath(); ctx.fill(); }
    } else {
    /* 山牆：三角／階梯／巴洛克曲線三種輪替 */
    ctx.fillStyle = wall;
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (d.gable === 1) {
      ctx.moveTo(cx - 30, cy - h); ctx.lineTo(cx - 30, cy - h - 12); ctx.lineTo(cx - 18, cy - h - 12);
      ctx.lineTo(cx - 18, cy - h - 24); ctx.lineTo(cx - 8, cy - h - 24); ctx.lineTo(cx - 8, cy - h - 36);
      ctx.lineTo(cx + 8, cy - h - 36); ctx.lineTo(cx + 8, cy - h - 24); ctx.lineTo(cx + 18, cy - h - 24);
      ctx.lineTo(cx + 18, cy - h - 12); ctx.lineTo(cx + 30, cy - h - 12); ctx.lineTo(cx + 30, cy - h);
    } else if (d.gable === 2) {
      ctx.moveTo(cx - 30, cy - h);
      ctx.quadraticCurveTo(cx - 32, cy - h - 22, cx - 14, cy - h - 26);
      ctx.quadraticCurveTo(cx - 8, cy - h - 40, cx, cy - h - 40);
      ctx.quadraticCurveTo(cx + 8, cy - h - 40, cx + 14, cy - h - 26);
      ctx.quadraticCurveTo(cx + 32, cy - h - 22, cx + 30, cy - h);
    } else {
      ctx.moveTo(cx - 30, cy - h); ctx.lineTo(cx, cy - h - 38); ctx.lineTo(cx + 30, cy - h);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#7ab8d8";
    ctx.beginPath(); ctx.arc(cx, cy - h - 16, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    /* 橘瓦屋頂（兩坡＋瓦壟線） */
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 - 9, cy - h + 2); ctx.lineTo(cx - 30, cy - h - 16);
    ctx.lineTo(cx + 30, cy - h - 16); ctx.lineTo(cx + w / 2 + 9, cy - h + 2);
    ctx.lineTo(cx + w / 2 - 4, cy - h + 10); ctx.lineTo(cx - w / 2 + 4, cy - h + 10);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(120,50,20,.55)"; ctx.lineWidth = 1.6;
    for (let i = 0;i < 7; i++) {
      const rx = cx - w / 2 + 4 + i * (w - 8) / 6;
      ctx.beginPath(); ctx.moveTo(rx, cy - h + 9); ctx.lineTo(rx + (cx - rx) * 0.24, cy - h - 12); ctx.stroke();
    }
    if (grp1045 === 3) { /* 10-4-5：霜雪覆雪斜瓦 */
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy - h - 16); ctx.lineTo(cx + 30, cy - h - 16);
      ctx.lineTo(cx + 22, cy - h - 8); ctx.lineTo(cx - 22, cy - h - 8);
      ctx.closePath(); ctx.fill();
    } else if (grp1045 === 2) { /* 青苔屋頂 */
      ctx.fillStyle = "rgba(90,160,110,.55)";
      for (let i = 0;i < 6; i++) { ctx.beginPath(); ctx.ellipse(cx - 34 + i * 14, cy - h - 6 - (i % 2) * 5, 8, 3.4, 0.2, 0, 7); ctx.fill(); }
    } else if (grp1045 === 1) { /* 落楓屋頂 */
      ctx.fillStyle = "rgba(232,122,50,.8)";
      for (let i = 0;i < 7; i++) { ctx.beginPath(); ctx.arc(cx - 36 + i * 12, cy - h - 4 - (i % 3) * 4, 2.6, 0, 7); ctx.fill(); }
    }
    } /* 10-4-7：半合掌屋頂分支結束 */
    /* 窗（白框藍玻璃＋花箱）與拱門 */
    for (const [wx, wy] of [[-28, -46], [16, -46], [-28, -24], [16, -24]]) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(cx + wx - 2, cy + wy - 2, 16, 18);
      ctx.fillStyle = th2.glass;
      ctx.fillRect(cx + wx, cy + wy, 12, 14);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + wx + 6, cy + wy); ctx.lineTo(cx + wx + 6, cy + wy + 14);
      ctx.moveTo(cx + wx, cy + wy + 7); ctx.lineTo(cx + wx + 12, cy + wy + 7);
      ctx.stroke();
      ctx.fillStyle = th2.flower;
      for (let i = 0;i < 3; i++) { ctx.beginPath(); ctx.arc(cx + wx + 2 + i * 5, cy + wy + 17, 2.4, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = "#5e4632";
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy); ctx.lineTo(cx - 9, cy - 24);
    ctx.quadraticCurveTo(cx, cy - 34, cx + 9, cy - 24);
    ctx.lineTo(cx + 9, cy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath(); ctx.arc(cx + 5, cy - 13, 2, 0, 7); ctx.fill();
    if (grp1045 <= 1) { /* 10-4-7 河橋城堡城鎮：山牆旗幟＋石基 */
      ctx.fillStyle = "rgba(90,78,60,.55)"; ctx.fillRect(cx - w / 2, cy - 10, w, 10);
      ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, cy - h - 36); ctx.lineTo(cx, cy - h - 58); ctx.stroke();
      ctx.fillStyle = roof;
      ctx.beginPath(); ctx.moveTo(cx, cy - h - 58); ctx.lineTo(cx + 20, cy - h - 52); ctx.lineTo(cx, cy - h - 46); ctx.closePath(); ctx.fill();
    } else if (grp1045 === 2) { /* 10-4-7 懸崖港灣高腳屋：木台＋樁柱＋圓窗 */
      ctx.fillStyle = "#5e5244"; ctx.fillRect(cx - w / 2 - 6, cy - 3, w + 12, 7);
      ctx.fillStyle = "#4a4238";
      for (const _px1047 of [-38, -14, 14, 38]) ctx.fillRect(cx + _px1047 - 3, cy + 4, 6, 13);
      ctx.fillStyle = "#2e4234"; ctx.beginPath(); ctx.arc(cx, cy - 38, 8, 0, 7); ctx.fill();
      ctx.strokeStyle = "#d8c8a8"; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = th2.glass; ctx.beginPath(); ctx.arc(cx, cy - 38, 5, 0, 7); ctx.fill();
    }
    if (d.label) drawLabel(d.label, cx, cy - h - (grp1045 === 3 ? 104 : 48), "#ffe9c4", 13); /* 10-4-2：道具店/武具店/石造鍛造工坊標籤 */
  } else if (d.kind === "arch1041") { /* 10-4-1：主石橋南端橋頭拱門（雙柱碰撞、中央可通行） */
    const lp = scr(d.x - 0.95, d.y), rp = scr(d.x + 0.95, d.y);
    for (const q of [lp, rp]) {
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath(); ctx.ellipse(q.x, q.y, 20, 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = th2.bridgeStone;
      ctx.fillRect(q.x - 11, q.y - 92, 22, 92);
      ctx.fillStyle = th2.bridgeStoneAlt;
      ctx.fillRect(q.x + 3, q.y - 92, 8, 92);
      ctx.fillStyle = "#c4b49a";
      ctx.fillRect(q.x - 15, q.y - 100, 30, 10);
      ctx.fillRect(q.x - 15, q.y - 10, 30, 10);
      ctx.strokeStyle = "rgba(80,68,50,.6)"; ctx.lineWidth = 1.6;
      for (let i = 1;i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(q.x - 11, q.y - 92 + i * 23); ctx.lineTo(q.x + 11, q.y - 92 + i * 23); ctx.stroke();
      }
    }
    ctx.strokeStyle = th2.bridgeStone; ctx.lineWidth = 15; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lp.x, lp.y - 96);
    ctx.quadraticCurveTo(cx, cy - 148, rp.x, rp.y - 96);
    ctx.stroke();
    ctx.strokeStyle = th2.roofs[0]; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lp.x, lp.y - 104);
    ctx.quadraticCurveTo(cx, cy - 156, rp.x, rp.y - 104);
    ctx.stroke();
    ctx.fillStyle = "#8a7a62";
    ctx.fillRect(cx - 6, cy - 140, 12, 18);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 16; ctx.shadowColor = th2.lampColor;
    ctx.fillStyle = th2.lampColor;
    ctx.beginPath(); ctx.arc(cx, cy - 112, 6, 0, 7); ctx.fill();
    ctx.restore();
    if (d.label) drawLabel(d.label, cx, cy - 166, "#ffe9c4", 13);
  } else if (d.kind === "castleKeep1047" || d.kind === "castleTower1047") { /* 10-4-7 河橋城堡主樓/哨塔（純色幾何，無逐幀漸層陰影） */
    const _keep1047 = d.kind === "castleKeep1047", _w1047 = _keep1047 ? 104 : 56, _h1047 = _keep1047 ? 96 : 104;
    const _stone1047 = grp1045 === 1 ? "#b09878" : "#c4b49a", _stoneD1047 = grp1045 === 1 ? "#8a7254" : "#9a8a6e";
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(cx, cy, _w1047 / 2 + 8, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = _stone1047; ctx.fillRect(cx - _w1047 / 2, cy - _h1047, _w1047, _h1047);
    ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(cx + _w1047 / 2 - 18, cy - _h1047, 18, _h1047);
    ctx.strokeStyle = "rgba(80,68,50,.5)"; ctx.lineWidth = 1.6;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(cx - _w1047 / 2, cy - _h1047 + i * _h1047 / 5); ctx.lineTo(cx + _w1047 / 2, cy - _h1047 + i * _h1047 / 5); ctx.stroke(); }
    for (let i = 0; i < Math.floor(_w1047 / 16); i++) { ctx.fillStyle = _stoneD1047; ctx.fillRect(cx - _w1047 / 2 + 3 + i * 16, cy - _h1047 - 12, 10, 12); }
    const _towers1047 = _keep1047 ? [-_w1047 / 2 + 4, _w1047 / 2 - 4] : [0];
    for (const _tx1047 of _towers1047) {
      ctx.fillStyle = _stone1047; ctx.fillRect(cx + _tx1047 - 15, cy - _h1047 - 34, 30, 40);
      ctx.fillStyle = th2.roofs[0];
      ctx.beginPath(); ctx.moveTo(cx + _tx1047 - 20, cy - _h1047 - 32); ctx.lineTo(cx + _tx1047, cy - _h1047 - 72); ctx.lineTo(cx + _tx1047 + 20, cy - _h1047 - 32); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx + _tx1047, cy - _h1047 - 70); ctx.lineTo(cx + _tx1047, cy - _h1047 - 88); ctx.stroke();
      ctx.fillStyle = "#c22e3a";
      ctx.beginPath(); ctx.moveTo(cx + _tx1047, cy - _h1047 - 88); ctx.lineTo(cx + _tx1047 + 18, cy - _h1047 - 82); ctx.lineTo(cx + _tx1047, cy - _h1047 - 76); ctx.closePath(); ctx.fill();
      ctx.fillStyle = th2.glass; ctx.fillRect(cx + _tx1047 - 4, cy - _h1047 - 24, 8, 12);
    }
    if (_keep1047) {
      ctx.fillStyle = "#4a3826";
      ctx.beginPath(); ctx.moveTo(cx - 13, cy); ctx.lineTo(cx - 13, cy - 30); ctx.quadraticCurveTo(cx, cy - 44, cx + 13, cy - 30); ctx.lineTo(cx + 13, cy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c22e3a"; ctx.fillRect(cx - 7, cy - _h1047 + 12, 14, 30);
      ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(cx, cy - _h1047 + 22, 4.4, 0, 7); ctx.fill();
      for (const _wx1047 of [-34, 34]) { ctx.fillStyle = "#fff"; ctx.fillRect(cx + _wx1047 - 7, cy - 58, 14, 18); ctx.fillStyle = th2.glass; ctx.fillRect(cx + _wx1047 - 5, cy - 56, 10, 14); }
    }
    if (d.label) drawLabel(d.label, cx, cy - _h1047 - 96, "#ffe9c4", 13);
  } else if (d.kind === "cliffFace1047") { /* 10-4-7 懸崖港灣岩壁：層理＋苔頂＋細瀑（靜態純色） */
    ctx.fillStyle = "#4e5e54";
    ctx.beginPath(); ctx.moveTo(cx - 86, cy + 16); ctx.lineTo(cx - 62, cy - 150); ctx.lineTo(cx - 20, cy - 178); ctx.lineTo(cx + 34, cy - 162); ctx.lineTo(cx + 70, cy - 104); ctx.lineTo(cx + 88, cy + 16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(20,32,26,.55)"; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx - 74 + i * 8, cy - 24 - i * 36); ctx.lineTo(cx + 78 - i * 10, cy - 38 - i * 34); ctx.stroke(); }
    ctx.fillStyle = "#3a7a58";
    ctx.beginPath(); ctx.ellipse(cx - 16, cy - 170, 44, 11, -0.08, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(110,255,200,.55)";
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(cx - 48 + i * 22, cy - 156 - (i % 2) * 10, 7, 3.4, 0.2, 0, 7); ctx.fill(); }
    ctx.strokeStyle = "rgba(168,255,216,.8)"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx + 42, cy - 148); ctx.quadraticCurveTo(cx + 50, cy - 60, cx + 44, cy + 12); ctx.stroke();
  } else if (d.kind === "harborBoat1047") { /* 10-4-7 港灣帆船 */
    ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(cx, cy + 8, 44, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#6e5238";
    ctx.beginPath(); ctx.moveTo(cx - 42, cy - 8); ctx.lineTo(cx + 42, cy - 8); ctx.lineTo(cx + 30, cy + 8); ctx.lineTo(cx - 28, cy + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a6a44"; ctx.fillRect(cx - 44, cy - 14, 88, 7);
    ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy - 76); ctx.stroke();
    ctx.fillStyle = "#f2ead8";
    ctx.beginPath(); ctx.moveTo(cx + 3, cy - 74); ctx.lineTo(cx + 3, cy - 20); ctx.lineTo(cx + 34, cy - 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#d8c8a8";
    ctx.beginPath(); ctx.moveTo(cx - 3, cy - 68); ctx.lineTo(cx - 3, cy - 20); ctx.lineTo(cx - 26, cy - 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(cx + 38, cy - 22, 4.4, 0, 7); ctx.fill();
    ctx.fillStyle = "#c22e3a";
    ctx.beginPath(); ctx.moveTo(cx, cy - 76); ctx.lineTo(cx + 15, cy - 71); ctx.lineTo(cx, cy - 66); ctx.closePath(); ctx.fill();
  } else if (d.kind === "harborDock1047") { /* 10-4-7 港灣碼頭：木台/樁柱/木箱酒桶 */
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(cx, cy + 12, 52, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#7a6248"; ctx.fillRect(cx - 50, cy - 8, 100, 12);
    ctx.strokeStyle = "rgba(58,44,30,.7)"; ctx.lineWidth = 1.8;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(cx - 50 + i * 16, cy - 8); ctx.lineTo(cx - 50 + i * 16, cy + 4); ctx.stroke(); }
    ctx.fillStyle = "#5e4a34";
    for (const _px1047 of [-42, -14, 14, 42]) ctx.fillRect(cx + _px1047 - 3, cy + 4, 6, 16);
    ctx.fillStyle = "#8a6a44"; ctx.fillRect(cx - 38, cy - 28, 22, 20); ctx.fillRect(cx - 14, cy - 24, 18, 16);
    ctx.strokeStyle = "#5e4632"; ctx.lineWidth = 2; ctx.strokeRect(cx - 38, cy - 28, 22, 20); ctx.strokeRect(cx - 14, cy - 24, 18, 16);
    ctx.fillStyle = "#6e5238"; ctx.beginPath(); ctx.ellipse(cx + 26, cy - 16, 11, 13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#3e2e20"; ctx.beginPath(); ctx.ellipse(cx + 26, cy - 16, 11, 13, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 15, cy - 20); ctx.lineTo(cx + 37, cy - 20); ctx.moveTo(cx + 15, cy - 12); ctx.lineTo(cx + 37, cy - 12); ctx.stroke();
    ctx.strokeStyle = "#d8c8a8"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(cx + 42, cy - 10, 7, 0, 7); ctx.stroke();
    if (d.label) drawLabel(d.label, cx, cy - 44, "#ffe9c4", 13);
  } else if (d.kind === "signpost") {
    ctx.fillStyle = "#6e5238";
    ctx.fillRect(cx - 3, cy - 52, 6, 52);
    ctx.fillStyle = "#8a6a44";
    ctx.fillRect(cx - 4, cy - 56, 52, 15);
    ctx.strokeStyle = "#4a3826";
    ctx.strokeRect(cx - 4, cy - 56, 52, 15);
    drawLabel(d.label || "路標", cx + 22, cy - 44, "#fff2d8", 11);
  } else if (d.kind === "grass") {
    ctx.strokeStyle = biomeForFloor1045(S.player.floor).grass;
    ctx.lineWidth = 2;
    for (let i = -2;i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 4, cy);
      ctx.quadraticCurveTo(cx + i * 5, cy - 12, cx + i * 7, cy - 17 - Math.abs(i) * 2);
      ctx.stroke();
    }
  } else if (d.kind === "flower") {
    ctx.strokeStyle = "#4caf6e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - 11);
    ctx.stroke();
    ctx.fillStyle = d.color || "#ff8ab0";
    for (let i = 0;i < 5; i++) {
      const a = i / 5 * 6.28;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 4.5, cy - 14 + Math.sin(a) * 4.5, 3.4, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 2.8, 0, 7);
    ctx.fill();
  } else if (d.kind === "rubble") {
    ctx.fillStyle = "#7a7a86";
    for (let i = 0;i < 4; i++) {
      const rx = cx + (hash2(d.x + i, d.y) - 0.5) * 30, ry = cy + (hash2(d.y, d.x + i) - 0.5) * 10;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 5 + hash2(i, d.x) * 6, 3.5, 0, 0, 7);
      ctx.fill();
    }
  } else if (d.kind === "brokenPillar") {
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 22, 8, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#6a6a78";
    ctx.fillRect(cx - 11, cy - 44, 22, 44);
    ctx.fillStyle = "#55555f";
    ctx.fillRect(cx + 3, cy - 44, 8, 44);
    ctx.fillStyle = "#7d7d8c";
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 44);
    ctx.lineTo(cx - 3, cy - 54);
    ctx.lineTo(cx + 6, cy - 46);
    ctx.lineTo(cx + 11, cy - 52);
    ctx.lineTo(cx + 11, cy - 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.4)";
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 40);
    ctx.lineTo(cx + 2, cy - 22);
    ctx.lineTo(cx - 4, cy - 6);
    ctx.stroke();
  } else if (d.kind === "torch") {
    const fl = 0.8 + 0.2 * Math.sin(t * 13 + d.x * 3 + d.y);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy - 46, 2, cx, cy - 46, 58);
    g.addColorStop(0, "rgba(255,150,50," + 0.42 * fl + ")");
    g.addColorStop(1, "rgba(255,150,50,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy - 46, 58, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#5e4632";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx, cy - 40);
    ctx.stroke();
    ctx.fillStyle = "#ff8a2e";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 50, 7, 13 * fl, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 47, 3.6, 7 * fl, 0, 0, 7);
    ctx.fill();
  } else if (d.kind === "blueLamp") {
    const fl = 0.85 + 0.15 * Math.sin(t * 2.6 + d.x);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy - 52, 2, cx, cy - 52, 50);
    g.addColorStop(0, "rgba(90,200,255," + 0.45 * fl + ")");
    g.addColorStop(1, "rgba(90,200,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy - 52, 50, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#3a4258";
    ctx.fillRect(cx - 5, cy - 48, 10, 48);
    ctx.fillRect(cx - 12, cy - 6, 24, 6);
    ctx.fillStyle = "#9fe4ff";
    ctx.beginPath();
    ctx.arc(cx, cy - 56, 8, 0, 7);
    ctx.fill();
  } else if (d.kind === "gondola") {
    const bob = Math.sin(t * 1.8 + d.x * 2) * 3;
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 42, 10, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#2a2a34";
    ctx.beginPath();
    ctx.moveTo(cx - 44, cy - 6 + bob);
    ctx.quadraticCurveTo(cx, cy + 12 + bob, cx + 44, cy - 6 + bob);
    ctx.lineTo(cx + 34, cy - 14 + bob);
    ctx.quadraticCurveTo(cx, cy + 2 + bob, cx - 34, cy - 14 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c22e3a";
    ctx.fillRect(cx - 16, cy - 18 + bob, 32, 9);
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 30, cy - 14 + bob);
    ctx.lineTo(cx + 38, cy + 8 + bob);
    ctx.stroke();
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath();
    ctx.arc(cx - 40, cy - 16 + bob, 4, 0, 7);
    ctx.fill();
    if (d.label)
      drawLabel(d.label, cx, cy - 34 + bob, "#bfe8ff", 12);
  } else if (d.kind === "flagAltar") {
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 40, 14, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#5a506e";
    ctx.fillRect(cx - 30, cy - 20, 60, 20);
    ctx.fillStyle = "#6e6284";
    ctx.fillRect(cx - 22, cy - 34, 44, 14);
    ctx.strokeStyle = "#3a3448";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx, cy - 108);
    ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#5a8aff";
    ctx.fillStyle = "#2e5ad6";
    const wv = Math.sin(t * 3.2) * 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 108);
    ctx.quadraticCurveTo(cx + 24, cy - 102 + wv, cx + 46, cy - 96 + wv);
    ctx.quadraticCurveTo(cx + 24, cy - 88 + wv, cx, cy - 84);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath();
    ctx.arc(cx, cy - 112, 5, 0, 7);
    ctx.fill();
    if (d.label)
      drawLabel(d.label, cx, cy - 128, "#bcd2ff", 13);
  } else if (d.kind === "brokenColumn") {
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 30, 10, 0, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(cx, cy - 6);
    ctx.rotate(0.5);
    ctx.fillStyle = "#6e6284";
    ctx.fillRect(-13, -58, 26, 58);
    ctx.fillStyle = "#574e6e";
    ctx.fillRect(4, -58, 9, 58);
    ctx.strokeStyle = "rgba(0,0,0,.45)";
    for (let i = 0;i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-13, -46 + i * 13);
      ctx.lineTo(13, -46 + i * 13);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#7d7296";
    ctx.beginPath();
    ctx.ellipse(cx + 22, cy - 2, 13, 6, 0.3, 0, 7);
    ctx.fill();
  } else if (d.kind === "gearFloor") {
    drawGear(cx, cy, 26, t * 0.45 + d.x, "rgba(255,200,90,.9)");
    drawGear(cx + 30, cy + 8, 15, -t * 0.7 + d.y, "rgba(200,150,60,.8)");
  } else if (d.kind === "weaponRack") {
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 36, 11, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#5e4632";
    ctx.fillRect(cx - 32, cy - 46, 7, 46);
    ctx.fillRect(cx + 25, cy - 46, 7, 46);
    ctx.fillRect(cx - 34, cy - 50, 68, 7);
    ctx.fillRect(cx - 34, cy - 14, 68, 6);
    for (let i = 0;i < 4; i++) {
      const wx = cx - 20 + i * 13;
      ctx.strokeStyle = i % 2 ? "#c8ccd8" : "#e8c98a";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(wx, cy - 8);
      ctx.lineTo(wx + (i % 2 ? 5 : -5), cy - 44);
      ctx.stroke();
      ctx.fillStyle = "#8a6a44";
      ctx.fillRect(wx - 4, cy - 16, 8, 4);
    }
    if (d.label)
      drawLabel(d.label, cx, cy - 62, "#ffe9c4", 12);
  } else if (d.kind === "glowShroom") { /* 10-4-5：沼澤發光蕈岩 */
    const pu = 0.75 + 0.25 * Math.sin(t * 2.2 + d.x * 2);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy - 34, 2, cx, cy - 34, 52);
    g.addColorStop(0, "rgba(110,255,200," + 0.42 * pu + ")");
    g.addColorStop(1, "rgba(110,255,200,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy - 34, 52, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#4a5a52";
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy); ctx.lineTo(cx - 10, cy - 34); ctx.lineTo(cx + 6, cy - 44); ctx.lineTo(cx + 20, cy - 18); ctx.lineTo(cx + 24, cy);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(90,160,110,.7)";
    ctx.beginPath(); ctx.ellipse(cx - 4, cy - 30, 12, 5, 0.3, 0, 7); ctx.fill();
    for (const [ox, oy, r] of [[-14, -30, 11], [8, -42, 14], [20, -20, 8]]) {
      ctx.fillStyle = "#d8e8d0";
      ctx.fillRect(cx + ox - 2.4, cy + oy, 4.8, 12);
      ctx.fillStyle = "#2ee6a8";
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, r, r * 0.55, 0, Math.PI, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.85)";
      ctx.beginPath(); ctx.arc(cx + ox - r * 0.3, cy + oy - r * 0.28, 1.8, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + ox + r * 0.35, cy + oy - r * 0.18, 1.4, 0, 7); ctx.fill();
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "rgba(168,255,216,.9)";
    for (let i = 0;i < 6; i++) {
      const px = cx + Math.sin(t * 1.4 + i * 2.1 + d.x) * 20, py = cy - 18 - ((t * 9 + i * 13) % 44);
      ctx.beginPath(); ctx.arc(px, py, 1.7, 0, 7); ctx.fill();
    }
    ctx.restore();
  } else if (d.kind === "iceCrystal") {
    const pu = 0.75 + 0.25 * Math.sin(t * 2 + d.x);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy - 40, 2, cx, cy - 40, 54);
    g.addColorStop(0, "rgba(160,225,255," + 0.4 * pu + ")");
    g.addColorStop(1, "rgba(160,225,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy - 40, 54, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = _occ1041 * 0.78;
    ctx.fillStyle = "#a8dcf8";
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy);
    ctx.lineTo(cx - 5, cy - 78);
    ctx.lineTo(cx + 4, cy - 96);
    ctx.lineTo(cx + 15, cy);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = _occ1041 * 0.55;
    ctx.fillStyle = "#e8f8ff";
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy);
    ctx.lineTo(cx - 5, cy - 78);
    ctx.lineTo(cx + 4, cy - 96);
    ctx.lineTo(cx + 6, cy);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = _occ1041;
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 78);
    ctx.lineTo(cx + 4, cy - 96);
    ctx.lineTo(cx + 15, cy);
    ctx.stroke();
  } else if (d.kind === "twinSwords") {
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 38, 13, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#4a5a4e";
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy);
    ctx.lineTo(cx - 18, cy - 52);
    ctx.lineTo(cx + 18, cy - 52);
    ctx.lineTo(cx + 26, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#3a4a3e";
    ctx.fillRect(cx - 18, cy - 52, 36, 8);
    for (const [dx, col] of [[-11, "#16161e"], [11, "#f4f8ff"]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - 46);
      ctx.lineTo(cx + dx * 1.5, cy - 102);
      ctx.stroke();
      ctx.strokeStyle = "#ffd76a";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(cx + dx - 8, cy - 52);
      ctx.lineTo(cx + dx + 8, cy - 52);
      ctx.stroke();
      ctx.fillStyle = "#ffd76a";
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 42, 3.6, 0, 7);
      ctx.fill();
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = "rgba(255,215,106,.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, 34, 12, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
    if (d.label)
      drawLabel(d.label, cx, cy - 122, "#d8ffd8", 13);
  } else if (d.kind === "torii") {
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 64, 16, 0, 0, 7);
    ctx.fill();
    for (const side of [-1, 1]) {
      ctx.fillStyle = "#c22e2e";
      ctx.fillRect(cx + side * 44 - 8, cy - 118, 16, 118);
      ctx.fillStyle = "#9e2222";
      ctx.fillRect(cx + side * 44 + 2, cy - 118, 6, 118);
      ctx.fillStyle = "#3a3a44";
      ctx.fillRect(cx + side * 44 - 11, cy - 10, 22, 10);
    }
    ctx.fillStyle = "#d63a3a";
    ctx.beginPath();
    ctx.moveTo(cx - 72, cy - 132);
    ctx.quadraticCurveTo(cx, cy - 146, cx + 72, cy - 132);
    ctx.lineTo(cx + 68, cy - 118);
    ctx.quadraticCurveTo(cx, cy - 130, cx - 68, cy - 118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c22e2e";
    ctx.fillRect(cx - 56, cy - 104, 112, 11);
    ctx.fillRect(cx - 5, cy - 118, 10, 34);
    if (d.label)
      drawLabel(d.label, cx, cy - 158, "#ffd8d8", 13);
  } else if (d.kind === "sakuraTree") {
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 40, 13, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#4a3428";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx - 6, cy - 44, cx - 16, cy - 70);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 48);
    ctx.quadraticCurveTo(cx + 14, cy - 62, cx + 28, cy - 78);
    ctx.stroke();
    const cols = grp1045 === 1 ? ["#c65a2e", "#d97a32", "#e89a3a", "#b84a2e"] : ["#ffb8d8", "#ff9ec8", "#ffd8e8", "#ff8ab8"]; /* 10-4-5：秋楓群系楓紅樹冠 */
    for (let i = 0;i < 14; i++) {
      const a = hash2(d.x * 7 + i, d.y * 3) * 6.28, r = 14 + hash2(i, d.x) * 38;
      ctx.fillStyle = cols[i % 4];
      ctx.globalAlpha = _occ1041 * 0.92;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy - 92 + Math.sin(a) * r * 0.45, 15 + hash2(i * 3, d.y) * 10, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = _occ1041;
  } else if (d.kind === "canyonTotem") {
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 12, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#7a5c38";
    ctx.fillRect(cx - 13, cy - 118, 26, 118);
    ctx.fillStyle = "#8a6a44";
    ctx.fillRect(cx - 13, cy - 118, 9, 118);
    ctx.fillStyle = "#c22e3a";
    ctx.fillRect(cx - 13, cy - 96, 26, 12);
    ctx.fillRect(cx - 13, cy - 58, 26, 12);
    for (const side of [-1, 1]) {
      ctx.strokeStyle = "#d8dde8";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx + side * 12, cy - 104);
      ctx.lineTo(cx + side * 42, cy - 132);
      ctx.stroke();
      ctx.fillStyle = "#aeb8cc";
      ctx.beginPath();
      ctx.moveTo(cx + side * 42, cy - 146);
      ctx.quadraticCurveTo(cx + side * 64, cy - 126, cx + side * 42, cy - 106);
      ctx.quadraticCurveTo(cx + side * 34, cy - 126, cx + side * 42, cy - 146);
      ctx.fill();
    }
    if (d.label)
      drawLabel(d.label, cx, cy - 160, "#ffe9c4", 13);
  } else if (d.kind === "elfTree") {
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 14, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#4a3826";
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx - 8, cy - 58, cx - 4, cy - 96);
    ctx.stroke();
    ctx.lineWidth = 8;
    for (const [dx, dy] of [[-42, -122], [36, -128], [0, -142]]) {
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - 88);
      ctx.quadraticCurveTo(cx + dx / 2, cy - 108, cx + dx, cy + dy);
      ctx.stroke();
    }
    const cols = ["#2e7d5b", "#3da06e", "#57c88a", "#8ae8b8"];
    for (let i = 0;i < 16; i++) {
      const a = hash2(d.x * 7 + i, d.y * 3) * 6.28, r = 16 + hash2(i, d.x) * 46;
      ctx.fillStyle = cols[i % 4];
      ctx.globalAlpha = _occ1041 * 0.92;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy - 128 + Math.sin(a) * r * 0.42, 17 + hash2(i * 3, d.y) * 11, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = _occ1041;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#8ae8b8";
    ctx.fillStyle = "#d8ffe8";
    ctx.beginPath();
    ctx.arc(cx, cy - 72, 6, 0, 7);
    ctx.fill();
    ctx.restore();
    if (d.label)
      drawLabel(d.label, cx, cy - 178, "#d8ffe8", 13);
  } else if (d.kind === "gearTower") {
    ctx.fillStyle = "rgba(0,0,0,.38)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 14, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#5e4e2e";
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy);
    ctx.lineTo(cx - 18, cy - 104);
    ctx.lineTo(cx + 18, cy - 104);
    ctx.lineTo(cx + 30, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#8a6a34";
    ctx.fillRect(cx - 24, cy - 118, 48, 16);
    drawGear(cx, cy - 72, 27, t * 0.5 + d.x, "rgba(255,200,90,.95)");
    drawGear(cx + 24, cy - 38, 16, -t * 0.75 + d.y, "rgba(200,150,60,.9)");
    ctx.strokeStyle = "#a86a3a";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 18);
    ctx.lineTo(cx - 38, cy - 86);
    ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 16;
    ctx.shadowColor = "#ff4a2e";
    ctx.fillStyle = "rgba(255,74,46,.9)";
    ctx.beginPath();
    ctx.arc(cx - 38, cy - 90, 6, 0, 7);
    ctx.fill();
    ctx.restore();
    if (d.label)
      drawLabel(d.label, cx, cy - 134, "#ffe9a8", 13);
  } else if (d.kind === "steamPipe") {
    const fl = 0.7 + 0.3 * Math.sin(t * 6 + d.x * 3);
    ctx.strokeStyle = "#8a6a34";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 58);
    ctx.lineTo(cx + 20, cy - 58);
    ctx.stroke();
    ctx.strokeStyle = "#5e4a24";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 62);
    ctx.lineTo(cx + 20, cy - 62);
    ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 16 * fl;
    ctx.shadowColor = "#ff4a2e";
    ctx.fillStyle = "rgba(255,74,46," + 0.85 * fl + ")";
    ctx.beginPath();
    ctx.arc(cx, cy - 58, 6, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath();
    ctx.ellipse(cx + 16, cy - 72 - Math.sin(t * 4 + d.y) * 3, 7, 4.4, 0, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}
function drawDummy(p) {
  const c = scr(p.x, p.y), wob = p.wobbleT > 0 ? Math.sin(S.time * 34) * 0.16 * Math.min(1, p.wobbleT / 0.45) : 0;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath();
  ctx.ellipse(c.x, c.y, 24, 10, 0, 0, 7);
  ctx.fill();
  ctx.translate(c.x, c.y);
  ctx.rotate(wob);
  ctx.fillStyle = "#6e5238";
  ctx.fillRect(-4, -58, 8, 58);
  ctx.fillStyle = "#8a6a44";
  ctx.fillRect(-26, -50, 52, 9);
  ctx.fillStyle = "#c9a86a";
  ctx.beginPath();
  ctx.ellipse(0, -34, 15, 21, 0, 0, 7);
  ctx.fill();
  ctx.strokeStyle = "#a8843e";
  ctx.lineWidth = 2;
  for (let i = -2;i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 6, -52);
    ctx.lineTo(i * 6, -16);
    ctx.stroke();
  }
  ctx.strokeStyle = "#8e2e3a";
  ctx.beginPath();
  ctx.ellipse(0, -34, 8, 11, 0, 0, 7);
  ctx.stroke();
  ctx.fillStyle = "#8e2e3a";
  ctx.beginPath();
  ctx.arc(0, -34, 3, 0, 7);
  ctx.fill();
  ctx.restore();
  drawLabel("訓練木樁", c.x, c.y - 70, "#ffe9c4", 12);
}
function drawObstacle104(d) { /* 10-4：巨石/巨樹/遺跡/壞馬車/篝火（不可穿越，碰撞半徑 d.r）；10-4-1 玩家在後方時半透明；10-4-5 依群系重繪（赭紅巨岩/枯木楓紅/發光蕈岩與古木樹根/冰晶巨石與覆雪松） */
  const c = scr(d.x, d.y), { x: cx, y: cy } = c, t = S.time, BP1045 = biomeForFloor1045(S.player.floor), grp1045 = biomeGroup1045(S.player.floor);
  ctx.save();
  const _occ1041 = occlusionAlpha1041(d);
  ctx.globalAlpha = _occ1041;
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 44, 15, 0, 0, 7);
  ctx.fill();
  if (d.kind === "boulder") {
    const rock = (ox, oy, w, h, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(cx + ox - w / 2, cy + oy);
      ctx.lineTo(cx + ox - w * 0.32, cy + oy - h * 0.72);
      ctx.lineTo(cx + ox - w * 0.05, cy + oy - h);
      ctx.lineTo(cx + ox + w * 0.34, cy + oy - h * 0.8);
      ctx.lineTo(cx + ox + w / 2, cy + oy - h * 0.3);
      ctx.lineTo(cx + ox + w * 0.4, cy + oy);
      ctx.closePath();
      ctx.fill();
    };
    rock(-24, 2, 52, 44, BP1045.rock[0]);
    rock(22, 3, 48, 36, BP1045.rock[1]);
    rock(0, 0, 72, 76, BP1045.rock[2]);
    ctx.fillStyle = "rgba(255,255,255,.28)";
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 76);
    ctx.lineTo(cx + 24, cy - 61);
    ctx.lineTo(cx + 6, cy - 30);
    ctx.lineTo(cx - 14, cy - 52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(20,24,34,.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 58);
    ctx.lineTo(cx - 4, cy - 34);
    ctx.lineTo(cx - 12, cy - 12);
    ctx.moveTo(cx + 16, cy - 46);
    ctx.lineTo(cx + 8, cy - 22);
    ctx.stroke();
    ctx.fillStyle = BP1045.rockMoss;
    for (let i = 0;i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(cx - 24 + i * 12, cy - 8 - (i % 2) * 7, 7, 3.4, 0.3, 0, 7);
      ctx.fill();
    }
    if (grp1045 === 3) { /* 冰晶巨石雪帽 */
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.beginPath(); ctx.ellipse(cx, cy - 72, 20, 7, -0.15, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - 24, cy - 42, 13, 5, 0.1, 0, 7); ctx.fill();
    } else if (grp1045 === 2) { /* 發光蕈岩光點 */
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(110,255,200,.9)";
      for (let i = 0;i < 6; i++) { ctx.beginPath(); ctx.arc(cx - 26 + i * 11, cy - 18 - (i % 3) * 14, 2.2, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  } else if (d.kind === "giantTree") {
    ctx.strokeStyle = BP1045.trunk;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx - 7, cy - 52, cx - 3, cy - 96);
    ctx.stroke();
    ctx.lineWidth = 10;
    for (const [dx, dy] of [[-48, -128], [42, -134], [2, -150]]) {
      ctx.beginPath();
      ctx.moveTo(cx - 3, cy - 88);
      ctx.quadraticCurveTo(cx + dx / 2, cy - 112, cx + dx, cy + dy);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(30,20,14,.6)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 6);
    ctx.quadraticCurveTo(cx - 10, cy - 46, cx - 7, cy - 84);
    ctx.stroke();
    if (grp1045 === 3) { /* 覆雪松樹：三層針葉錐＋雪緣 */
      for (let i = 0;i < 3; i++) {
        const w1045 = 96 - i * 24, y1045 = cy - 62 - i * 44;
        ctx.fillStyle = BP1045.canopy[i % 4];
        ctx.beginPath();
        ctx.moveTo(cx - w1045 / 2, y1045); ctx.lineTo(cx, y1045 - 62); ctx.lineTo(cx + w1045 / 2, y1045);
        ctx.quadraticCurveTo(cx, y1045 + 14, cx - w1045 / 2, y1045);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.88)";
        ctx.beginPath();
        ctx.moveTo(cx - w1045 / 2 + 8, y1045 - 4); ctx.lineTo(cx, y1045 - 62); ctx.lineTo(cx + w1045 / 2 - 8, y1045 - 4);
        ctx.quadraticCurveTo(cx, y1045 - 16, cx - w1045 / 2 + 8, y1045 - 4);
        ctx.closePath(); ctx.fill();
      }
    } else {
      const cols = BP1045.canopy;
      for (let i = 0;i < 17; i++) {
        const a = hash2(d.x * 7 + i, d.y * 3) * 6.28, r = 16 + hash2(i, d.x) * 50;
        ctx.fillStyle = cols[i % 4];
        ctx.globalAlpha = _occ1041 * 0.94;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy - 132 + Math.sin(a) * r * 0.42, 18 + hash2(i * 3, d.y) * 12, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = _occ1041;
      if (grp1045 === 2) { /* 古木樹根＋垂苔 */
        ctx.strokeStyle = BP1045.trunk; ctx.lineWidth = 7; ctx.lineCap = "round";
        for (const dx of [-38, -18, 20, 40]) {
          ctx.beginPath(); ctx.moveTo(cx, cy - 8);
          ctx.quadraticCurveTo(cx + dx * 0.6, cy - 2, cx + dx, cy + 5); ctx.stroke();
        }
        ctx.strokeStyle = "rgba(90,180,130,.65)"; ctx.lineWidth = 2.4;
        for (let i = 0;i < 7; i++) {
          const mx = cx - 44 + i * 15;
          ctx.beginPath(); ctx.moveTo(mx, cy - 118 + (i % 3) * 9);
          ctx.quadraticCurveTo(mx + 3, cy - 96, mx - 2, cy - 78 - (i % 2) * 12); ctx.stroke();
        }
      } else if (grp1045 === 1) { /* 枯枝探出楓紅樹冠 */
        ctx.strokeStyle = BP1045.trunk; ctx.lineWidth = 5; ctx.lineCap = "round";
        for (const [dx, dy] of [[-62, -158], [58, -164], [6, -178]]) {
          ctx.beginPath(); ctx.moveTo(cx - 3, cy - 104);
          ctx.quadraticCurveTo(cx + dx / 2, cy - 132, cx + dx, cy + dy); ctx.stroke();
        }
      }
    }
  } else if (d.kind === "ruins") {
    for (const [ox, h, tilt] of [[-34, 86, -0.04], [34, 64, 0.07]]) {
      ctx.save();
      ctx.translate(cx + ox, cy);
      ctx.rotate(tilt);
      ctx.fillStyle = BP1045.ruin[0];
      ctx.fillRect(-13, -h, 26, h);
      ctx.fillStyle = BP1045.ruin[1];
      ctx.fillRect(4, -h, 9, h);
      ctx.fillStyle = BP1045.ruin[2];
      ctx.fillRect(-17, -h - 9, 34, 10);
      ctx.fillRect(-17, -9, 34, 9);
      ctx.strokeStyle = "rgba(0,0,0,.4)";
      ctx.lineWidth = 2;
      for (let i = 1;i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-13, -h * i / 4);
        ctx.lineTo(13, -h * i / 4);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.translate(cx, cy - 96);
    ctx.rotate(-0.06);
    ctx.fillStyle = BP1045.ruin[2];
    ctx.fillRect(-52, -11, 104, 20);
    ctx.fillStyle = BP1045.ruin[1];
    ctx.fillRect(-52, 3, 104, 6);
    ctx.restore();
    ctx.fillStyle = BP1045.ruin[1];
    ctx.fillRect(cx - 44, cy - 16, 88, 16);
    ctx.fillStyle = BP1045.ruin[0];
    for (let i = 0;i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(cx - 38 + i * 15, cy - 3 - (i % 2) * 5, 8, 4.4, 0.2, 0, 7);
      ctx.fill();
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 14;
    ctx.shadowColor = BP1045.ruinGlow;
    ctx.fillStyle = rgba1045(BP1045.ruinGlow, 0.55 + 0.3 * Math.sin(t * 2.4 + d.x));
    ctx.beginPath();
    ctx.arc(cx, cy - 58, 5, 0, 7);
    ctx.fill();
    ctx.restore();
    if (grp1045 === 3) { /* 白石斷柱雪頂 */
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.fillRect(cx - 54, cy - 110, 108, 7);
      ctx.beginPath(); ctx.ellipse(cx - 34, cy - 94, 18, 5, 0, 0, 7); ctx.fill();
    } else if (grp1045 === 2) { /* 青苔石碑苔痕 */
      ctx.fillStyle = "rgba(90,180,130,.6)";
      for (let i = 0;i < 6; i++) { ctx.beginPath(); ctx.ellipse(cx - 40 + i * 16, cy - 100 + (i % 2) * 8, 9, 3.6, 0.2, 0, 7); ctx.fill(); }
    }
  } else if (d.kind === "brokenCart") {
    ctx.save();
    ctx.translate(cx, cy - 16);
    ctx.rotate(grp1045 === 2 ? -0.16 : grp1045 === 3 ? -0.03 : -0.09); /* 沼澤沉沒車架傾斜更深 */
    ctx.fillStyle = BP1045.cart[0];
    ctx.fillRect(-52, -34, 104, 34);
    ctx.fillStyle = BP1045.cart[1];
    for (let i = 0;i < 4; i++)
      ctx.fillRect(-52, -34 + i * 9, 104, 4);
    ctx.fillStyle = "#5e4632";
    ctx.fillRect(-52, -52, 9, 52);
    ctx.fillRect(43, -44, 9, 44);
    ctx.fillStyle = BP1045.cart[2];
    ctx.beginPath();
    ctx.moveTo(-52, -52);
    ctx.quadraticCurveTo(-16, -74, 24, -58);
    ctx.lineTo(43, -44);
    ctx.quadraticCurveTo(0, -54, -43, -44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#4a3826";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(48, -8);
    ctx.lineTo(84, 10);
    ctx.stroke();
    ctx.restore();
    for (const [ox, oy, r] of [[-34, -6, 19], [36, -2, 15]]) {
      ctx.strokeStyle = "#4a3826";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, r, 0, 7);
      ctx.stroke();
      ctx.lineWidth = 3;
      for (let i = 0;i < 4; i++) {
        const a = i * Math.PI / 4 + 0.4;
        ctx.beginPath();
        ctx.moveTo(cx + ox - Math.cos(a) * r, cy + oy - Math.sin(a) * r);
        ctx.lineTo(cx + ox + Math.cos(a) * r, cy + oy + Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.fillStyle = "#8a6a44";
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, 4.5, 0, 7);
      ctx.fill();
    }
    if (grp1045 === 3) { /* 結霜雪橇：雙滑橇＋霜面 */
      ctx.strokeStyle = "#5e768e"; ctx.lineWidth = 5; ctx.lineCap = "round";
      for (const oy of [8, 16]) {
        ctx.beginPath(); ctx.moveTo(cx - 58, cy + oy); ctx.lineTo(cx + 52, cy + oy);
        ctx.quadraticCurveTo(cx + 68, cy + oy - 2, cx + 72, cy + oy - 14); ctx.stroke();
      }
      ctx.fillStyle = "rgba(255,255,255,.85)";
      ctx.beginPath(); ctx.ellipse(cx - 8, cy - 62, 42, 8, -0.06, 0, 7); ctx.fill();
    } else if (grp1045 === 2) { /* 沉沒車架水窪 */
      ctx.fillStyle = "rgba(30,110,90,.55)";
      ctx.beginPath(); ctx.ellipse(cx, cy + 8, 62, 13, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(168,255,216,.5)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(cx - 12, cy + 8, 30, 6, 0, 0.2, 2.9); ctx.stroke();
    }
    ctx.fillStyle = "#7a5c38";
    ctx.fillRect(cx + 44, cy - 24, 24, 24);
    ctx.strokeStyle = "#4a3826";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx + 44, cy - 24, 24, 24);
    ctx.beginPath();
    ctx.moveTo(cx + 44, cy - 24);
    ctx.lineTo(cx + 68, cy);
    ctx.moveTo(cx + 68, cy - 24);
    ctx.lineTo(cx + 44, cy);
    ctx.stroke();
  } else if (d.kind === "campfire") {
    const fl = 0.8 + 0.2 * Math.sin(t * 11 + d.x * 3);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy - 22, 2, cx, cy - 22, 66);
    g.addColorStop(0, "rgba(255,150,50," + 0.5 * fl + ")");
    g.addColorStop(1, "rgba(255,150,50,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 66, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = BP1045.campStone;
    for (let i = 0;i < 9; i++) {
      const a = i / 9 * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 27, cy + Math.sin(a) * 11, 7, 4.6, a, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = "#4a3428";
    ctx.lineWidth = 7;
    for (const a of [0.5, 2.2, 4.1]) {
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * 17, cy - 2 - Math.sin(a) * 5);
      ctx.lineTo(cx + Math.cos(a) * 17, cy - 8 + Math.sin(a) * 5);
      ctx.stroke();
    }
    ctx.fillStyle = "#ff8a2e";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 26, 13, 24 * fl, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath();
    ctx.ellipse(cx, cy - 20, 7, 14 * fl, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.4)";
    ctx.beginPath();
    ctx.ellipse(cx + 8 + Math.sin(t * 2.2 + d.x) * 5, cy - 58 - (t * 9 + d.x * 7) % 22, 8, 5, 0, 0, 7);
    ctx.fill();
  }
  if (d.campId != null && S.player && Math.hypot(S.player.x - d.x, S.player.y - d.y) < 7.5)
    drawLabel(d.label + "據點", cx, cy - (d.kind === "campfire" ? 84 : 122), "#ffe9c4", 12);
  ctx.restore();
}
function drawDungeonEntrance(p) { /* 10-4：放大華麗化（符文圈/雙火盆/光柱/浮游粒子），位置為本次隨機生成點 */
  const c = scr(p.x, p.y), { x: cx, y: cy } = c, fl = 0.8 + 0.2 * Math.sin(S.time * 2.8), t = S.time, E1045 = biomeForFloor1045(S.player.floor).ent; /* 10-4-5：入口外框隨群系微調 */
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,.42)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 84, 32, 0, 0, 7);
  ctx.fill();
  ctx.save(); /* 地面符文圈 */
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = rgba1045(E1045.glow, .75);
  ctx.lineWidth = 2.5;
  ctx.shadowBlur = 14;
  ctx.shadowColor = E1045.glow;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 76, 29, 0, 0, 7);
  ctx.stroke();
  ctx.strokeStyle = rgba1045(E1045.glow2, .55);
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 60, 22, 0, 0, 7);
  ctx.stroke();
  for (let i = 0;i < 12; i++) {
    const a = t * 0.5 + i / 12 * Math.PI * 2;
    const rx = cx + Math.cos(a) * 68, ry = cy - 2 + Math.sin(a) * 26;
    ctx.fillStyle = i % 2 ? rgba1045(E1045.flame, .95) : rgba1045(E1045.glow2, .95);
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillRect(-1.6, -5, 3.2, 10);
    ctx.restore();
  }
  ctx.restore();
  for (let i = 0;i < 3; i++) { /* 石階 */
    ctx.fillStyle = [E1045.stone, shade1045(E1045.stone, -10), E1045.stoneDark][i];
    ctx.fillRect(cx - 52 + i * 7, cy - 6 - i * 9, 104 - i * 14, 9);
  }
  ctx.fillStyle = "#14101f"; /* 門洞 */
  ctx.fillRect(cx - 40, cy - 118, 80, 96);
  const pg = ctx.createRadialGradient(cx, cy - 66, 4, cx, cy - 66, 72);
  pg.addColorStop(0, rgba1045(E1045.glow, 0.5 * fl));
  pg.addColorStop(0.55, rgba1045(E1045.glow, .32));
  pg.addColorStop(1, "rgba(10,6,24,0)");
  ctx.fillStyle = pg;
  ctx.fillRect(cx - 40, cy - 118, 80, 96);
  for (let i = 0;i < 5; i++) { /* 門內下行階影 */
    ctx.fillStyle = i % 2 ? rgba1045(E1045.stoneDark, .9) : rgba1045(E1045.stone, .75);
    ctx.fillRect(cx - 36 + i * 3, cy - 34 - i * 15, 72 - i * 6, 10);
  }
  for (const side of [-1, 1]) { /* 雙柱＋柱頭＋符文 */
    ctx.fillStyle = E1045.stoneDark;
    ctx.fillRect(cx + side * 58 - 15, cy - 128, 30, 128);
    ctx.fillStyle = E1045.stone;
    ctx.fillRect(cx + side * 58 - 15, cy - 128, 11, 128);
    ctx.fillStyle = shade1045(E1045.stone, 14);
    ctx.fillRect(cx + side * 58 - 21, cy - 142, 42, 16);
    ctx.fillRect(cx + side * 58 - 21, cy - 14, 42, 14);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 12;
    for (let i = 0;i < 4; i++) {
      const ry = cy - 112 + i * 27, on = Math.sin(t * 3 + i * 1.4 + side) > -0.2;
      ctx.shadowColor = i % 2 ? E1045.glow2 : E1045.flame;
      ctx.fillStyle = on ? i % 2 ? rgba1045(E1045.glow2, .95) : rgba1045(E1045.flame, .95) : "rgba(120,110,160,.4)";
      ctx.fillRect(cx + side * 58 - 2, ry, 4, 15);
      ctx.fillRect(cx + side * 58 - 7, ry + 4, 14, 3);
    }
    ctx.restore();
  }
  ctx.fillStyle = E1045.stone; /* 門楣＋三角楣 */
  ctx.fillRect(cx - 82, cy - 152, 164, 22);
  ctx.fillStyle = E1045.stoneDark;
  ctx.beginPath();
  ctx.moveTo(cx - 72, cy - 152);
  ctx.lineTo(cx, cy - 186);
  ctx.lineTo(cx + 72, cy - 152);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba1045(E1045.flame, .8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 72, cy - 152);
  ctx.lineTo(cx, cy - 186);
  ctx.lineTo(cx + 72, cy - 152);
  ctx.stroke();
  ctx.save(); /* 楣心水晶＋光柱 */
  ctx.globalCompositeOperation = "lighter";
  const beam = ctx.createLinearGradient(cx, cy - 300, cx, cy - 160);
  beam.addColorStop(0, rgba1045(E1045.glow, 0));
  beam.addColorStop(1, rgba1045(E1045.glow, 0.34 * fl));
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(cx - 13, cy - 164);
  ctx.lineTo(cx - 30, cy - 300);
  ctx.lineTo(cx + 30, cy - 300);
  ctx.lineTo(cx + 13, cy - 164);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 24;
  ctx.shadowColor = E1045.flame;
  ctx.fillStyle = E1045.crystal;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 182);
  ctx.lineTo(cx + 13, cy - 162);
  ctx.lineTo(cx, cy - 142);
  ctx.lineTo(cx - 13, cy - 162);
  ctx.closePath();
  ctx.fill();
  for (let i = 0;i < 14; i++) { /* 浮游粒子 */
    const px = cx + (hash2(i, 7) - 0.5) * 150, py = cy - 14 - (t * (14 + i % 5 * 4) + i * 37) % 170;
    ctx.fillStyle = i % 2 ? rgba1045(E1045.flame, .8) : rgba1045(E1045.glow2, .8);
    ctx.beginPath();
    ctx.arc(px + Math.sin(t * 2 + i) * 6, py, 2.2, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  for (const side of [-1, 1]) { /* 雙火盆 */
    const bx = cx + side * 92, bfl = 0.8 + 0.2 * Math.sin(t * 12 + side * 2);
    ctx.fillStyle = E1045.stoneDark;
    ctx.fillRect(bx - 4, cy - 42, 8, 42);
    ctx.beginPath();
    ctx.moveTo(bx - 17, cy - 42);
    ctx.lineTo(bx + 17, cy - 42);
    ctx.lineTo(bx + 10, cy - 58);
    ctx.lineTo(bx - 10, cy - 58);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 22;
    ctx.shadowColor = E1045.glow;
    ctx.fillStyle = rgba1045(E1045.glow, .9);
    ctx.beginPath();
    ctx.ellipse(bx, cy - 72, 10, 18 * bfl, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = rgba1045(E1045.crystal, .95);
    ctx.beginPath();
    ctx.ellipse(bx, cy - 66, 5, 10 * bfl, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  queueTopLabel1044(p.label, cx, cy - 200, biomeForFloor1045(S.player.floor).ent.crystal, 15); /* 10-4-4 入口標籤頂層 */
  ctx.restore();
}
function drawReturnCircle(p) {
  const c = scr(p.x, p.y), { x: cx, y: cy } = c;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,.3)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 52, 24, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#8b95ab";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 4, 50, 23, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#a7b1c4";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 7, 42, 19, 0, 0, 7);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = "rgba(80,210,255,.9)";
  ctx.lineWidth = 2.5;
  ctx.shadowBlur = 12;
  ctx.shadowColor = "#50d2ff";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 32, 15, 0, 0, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 20, 9.5, S.time * 1.4, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  drawLabel(p.label, cx, cy - 44, "#cfeaff", 13);
  ctx.restore();
}
function drawExitStairs(p) {
  const c = scr(p.x, p.y), { x: cx, y: cy } = c;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 42, 18, 0, 0, 7);
  ctx.fill();
  for (let i = 0;i < 4; i++) {
    ctx.fillStyle = i % 2 ? "#55556a" : "#62627a";
    ctx.fillRect(cx - 30 + i * 3, cy - 8 - i * 11, 60 - i * 6, 10);
  }
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = "rgba(120,220,255,.75)";
  ctx.lineWidth = 2;
  ctx.shadowBlur = 10;
  ctx.shadowColor = "#78dcff";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 4, 38, 17, 0, 0, 7);
  ctx.stroke();
  ctx.restore();
  queueTopLabel1044(p.label, cx, cy - 64, "#cfeaff", 13); /* 10-4-4 出口標籤頂層（按 E 返回野外） */
  ctx.restore();
}
function drawTreasureChest(ch) {
  const c = scr(ch.x, ch.y), { x: cx, y: cy } = c, fl = 0.8 + 0.2 * Math.sin(S.time * 3.4);
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 30, 12, 0, 0, 7);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(cx, cy - 22, 2, cx, cy - 22, 52);
  g.addColorStop(0, "rgba(255,215,106," + 0.42 * fl + ")");
  g.addColorStop(1, "rgba(255,215,106,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy - 22, 52, 0, 7);
  ctx.fill();
  ctx.restore();
  const _chImg = SpriteAssets.getProp(ch.opened ? "chest_open" : "chest_closed");
  if (_chImg) {
    ctx.drawImage(_chImg, cx - 32, cy - 64, 64, 64);
    drawLabel(ch.opened ? "寶箱（已開啟）" : "寶箱（E）", cx, cy - 72, "#ffe9a8", 13);
    ctx.restore();
    return;
  }
  ctx.fillStyle = "#6e4a22";
  ctx.fillRect(cx - 24, cy - 30, 48, 30);
  ctx.fillStyle = "#7d5628";
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy - 30);
  ctx.quadraticCurveTo(cx, cy - 52, cx + 24, cy - 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffd76a";
  ctx.lineWidth = 3;
  ctx.shadowBlur = 10;
  ctx.shadowColor = "#ffd76a";
  ctx.strokeRect(cx - 24, cy - 30, 48, 30);
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy - 30);
  ctx.quadraticCurveTo(cx, cy - 52, cx + 24, cy - 30);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffd76a";
  ctx.fillRect(cx - 4, cy - 34, 8, 14);
  ctx.fillStyle = "#8a6a1e";
  ctx.beginPath();
  ctx.arc(cx, cy - 26, 3, 0, 7);
  ctx.fill();
  drawLabel("寶箱（E）", cx, cy - 62, "#ffe9a8", 13);
  ctx.restore();
}
function drawBossGate(bd) {
  const c = scr(bd.x, bd.y), { x: cx, y: cy } = c;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,.45)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 78, 28, 0, 0, 7);
  ctx.fill();
  for (const side of [-1, 1]) {
    const dx = cx + side * 31;
    ctx.fillStyle = side < 0 ? "#6e5a34" : "#7d683c";
    ctx.fillRect(dx - 30, cy - 118, 60, 118);
    ctx.strokeStyle = "#3e3220";
    ctx.lineWidth = 3;
    ctx.strokeRect(dx - 30, cy - 118, 60, 118);
    ctx.strokeStyle = "rgba(255,190,90,.65)";
    ctx.lineWidth = 2;
    for (let i = 0;i < 3; i++) {
      ctx.beginPath();
      ctx.arc(dx, cy - 92 + i * 34, 13, 0, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(dx - 9, cy - 92 + i * 34);
      ctx.lineTo(dx + 9, cy - 92 + i * 34);
      ctx.moveTo(dx, cy - 101 + i * 34);
      ctx.lineTo(dx, cy - 83 + i * 34);
      ctx.stroke();
    }
    ctx.fillStyle = "#c9932e";
    ctx.beginPath();
    ctx.arc(cx + side * 7, cy - 58, 6, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = "#4c3f26";
  ctx.fillRect(cx - 70, cy - 134, 140, 18);
  ctx.strokeStyle = "rgba(255,120,80,.8)";
  ctx.lineWidth = 2;
  ctx.shadowBlur = 12;
  ctx.shadowColor = "#ff5c3a";
  ctx.strokeRect(cx - 70, cy - 134, 140, 18);
  ctx.shadowBlur = 0;
  for (const side of [-1, 1]) {
    const bx = cx + side * 82, fl = 0.8 + 0.2 * Math.sin(S.time * 9 + side * 2);
    ctx.fillStyle = "#3a3a44";
    ctx.fillRect(bx - 4, cy - 30, 8, 30);
    ctx.beginPath();
    ctx.ellipse(bx, cy - 32, 15, 6, 0, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.shadowBlur = 22 * fl;
    ctx.shadowColor = "#c22e3a";
    ctx.fillStyle = "rgba(194,46,58," + 0.85 * fl + ")";
    ctx.beginPath();
    ctx.ellipse(bx, cy - 46, 10, 17 * fl, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(255,150,90," + 0.9 * fl + ")";
    ctx.beginPath();
    ctx.ellipse(bx, cy - 42, 5.5, 10 * fl, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  drawLabel(SCENE_CONFIG.dungeon.bossGate.label, cx, cy - 150, "#ffd9a8", 14);
  ctx.restore();
}
function draw() {
  const _drawT0_107 = performance.now(); /* 10-5-7 分段量測起點 */
  let _segBg107 = 0, _segDecor107 = 0, _segEnt107 = 0, _mark107 = _drawT0_107;
  const _lap107 = (seg) => { const n = performance.now(); if (seg === "bg") _segBg107 += n - _mark107; else if (seg === "entities") _segEnt107 += n - _mark107; else _segDecor107 += n - _mark107; _mark107 = n; };
  S._labelRects1045 = []; /* 10-4-5：名牌避讓矩形每幀重置 */
  S._labelsDrawn1017 = []; S._labelsSkipped1017 = []; /* 10-5-17：名牌繪製/離屏略過紀錄（DV 量測） */
  { /* 10-5-10 城鎮防疊：每幀算最近距可互動 prop 名牌，非最近名牌穿右下菱形區時 drawLabel 降透明 */
    S._townLabelAlpha1010 = {};
    S._townNear1010 = null;
    S._townPropLabels1010 = {};
    if (S.player && S.player.scene === "TOWN") {
      for (const p of S.map.props || []) {
        if (!p.label) continue;
        S._townPropLabels1010[p.label] = 1;
        const _d1010 = dist(S.player, p);
        if (!S._townNear1010 || _d1010 < S._townNear1010.dist) S._townNear1010 = { label: p.label, kind: p.kind, dist: _d1010 };
      }
    }
  }
  { const _mm1046 = document.getElementById("miniMap"); S._miniRect1046 = (_mm1046 && S.player.scene !== "BOSS" && !document.body.classList.contains("miniBig1062") && !document.body.classList.contains("miniIcon1062")) ? _mm1046.getBoundingClientRect() : null; } /* 10-4-6 B6：名牌避小地圖；10-5-17 首領房不避讓；10-6-2 大地圖置中/小圖示段不避讓（不把名牌推到大地圖下方） */
  if (canvas.width !== Math.round(innerWidth) || canvas.height !== Math.round(innerHeight))
    resize();
  ctx.fillStyle = S.player.scene === "TOWN" ? townThemeForFloor(S.player.floor).bg : S.player.scene === "BOSS" ? "#1e1226" : floorTheme().fieldBgColor;
  ctx.fillRect(0, 0, S.W, S.H);
  /* 10-5-7：底圖層（邊緣填色＋地磚底圖）可離屏快取；動畫 detail/河道/罩色逐幀疊上，
     地標/props 維持 drawable Y-sort 不入快取（遮擋半透明不變）。旗標關閉時與開啟走同一繪製路徑，A/B 只差快取。 */
  { /* 10-5-13 大地圖相機跟隨：每幀更新（不可放進底圖快取重建——快取命中不重建、
       key 以 S.cam 量化、miss 時 finally 還原，三者使 S.cam 凍結大地圖靜止）。
       一般移動 0.08 lerp 平滑跟隨；傳送/換場/換樓層等大位移直接 snap 重定位不長距離平移。 */
    const _focus1013 = S.guideActive && S.camFocus ? S.camFocus : S.player;
    const _ps1013 = worldToScreen(_focus1013.x, _focus1013.y);
    const _tx1013 = -_ps1013.x, _ty1013 = -_ps1013.y;
    if (Math.hypot(_tx1013 - S.cam.x, _ty1013 - S.cam.y) > 360) { S.cam.x = _tx1013; S.cam.y = _ty1013; }
    else { S.cam.x += (_tx1013 - S.cam.x) * 0.08; S.cam.y += (_ty1013 - S.cam.y) * 0.08; }
  }
  const _renderBgBase107 = () => {
    drawEdgeFill1046R(); /* 10-4-6R B4：純色邊緣填色，消除深藍露底（無剪影層） */
    /* 10-5-13：此函式只繪底圖，不再更新相機（快取重建時 S.cam 為量化值、繪完還原） */
    const shx = S.shake > 0 ? (Math.random() - 0.5) * 10 : 0, shy = S.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
    ctx.save();
    ctx.translate(shx, shy);
    {
      const _vb = visibleTileBounds();
      for (let y = _vb.y0;y <= _vb.y1; y++)
        for (let x = _vb.x0;x <= _vb.x1; x++) {
          if (!inCullView(x + 0.5, y + 0.5))
            continue;
          const wall = S.map.walls && S.map.walls[y][x] === 1;
          if (wall) {
            drawTile(x + 0.5, y + 0.5, S.player.scene === "LABYRINTH" ? floorTheme().wallColor : "#2c2c3e");
            if (S.player.scene === "LABYRINTH") {
              const _wc = scr(x + 0.5, y + 0.5);
              ctx.save();
              ctx.strokeStyle = "rgba(255,255,255,.95)";
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(_wc.x - CONFIG.TILE_W / 2, _wc.y);
              ctx.lineTo(_wc.x, _wc.y - CONFIG.TILE_H / 2);
              ctx.lineTo(_wc.x + CONFIG.TILE_W / 2, _wc.y);
              ctx.stroke();
              ctx.restore();
            }
            if (S.player.scene === "LABYRINTH" && S.player.floor === 10) {
              const c0 = scr(x + 0.5, y + 0.5);
              ctx.save();
              ctx.strokeStyle = "rgba(60,40,24,.8)";
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(c0.x - 22, c0.y - 6);
              ctx.lineTo(c0.x + 22, c0.y - 6);
              ctx.moveTo(c0.x - 11, c0.y - 13);
              ctx.lineTo(c0.x - 11, c0.y + 6);
              ctx.moveTo(c0.x + 11, c0.y - 13);
              ctx.lineTo(c0.x + 11, c0.y + 6);
              ctx.stroke();
              ctx.restore();
            } else if (S.player.scene === "LABYRINTH" && S.player.floor === 7) {
              const c0 = scr(x + 0.5, y + 0.5);
              ctx.save();
              ctx.strokeStyle = "rgba(20,14,12,.75)";
              ctx.lineWidth = 2.2;
              for (let i = -1;i <= 1; i++) {
                ctx.beginPath();
                ctx.moveTo(c0.x + i * 13, c0.y - 13);
                ctx.lineTo(c0.x + i * 13, c0.y + 9);
                ctx.stroke();
              }
              ctx.restore();
            }
          } else {
            const zn = sceneZoneAt(x, y);
            if (S.player.scene === "LABYRINTH") {
              drawTile(x + 0.5, y + 0.5, zn.color);
              const hc = hash2(x, y);
              if (hc < 0.22) {
                const c0 = scr(x + 0.5, y + 0.5);
                ctx.save();
                ctx.strokeStyle = "rgba(0,0,0,.5)";
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(c0.x - 14, c0.y - 3);
                ctx.lineTo(c0.x - 3, c0.y + 2);
                ctx.lineTo(c0.x + 8, c0.y - 2);
                ctx.lineTo(c0.x + 16, c0.y + 4);
                ctx.stroke();
                ctx.restore();
              } else if (hc > 0.86) {
                const c0 = scr(x + 0.5, y + 0.5);
                ctx.fillStyle = "rgba(255,255,255,.14)";
                ctx.beginPath();
                ctx.ellipse(c0.x + 8, c0.y + 3, 6, 3, 0, 0, 7);
                ctx.fill();
              }
            } else {
              drawFloorTile(x + 0.5, y + 0.5, zn.color);
              if (S.player.scene === "TOWN" || S.player.scene === "FIELD") {
                ctx.save();
                ctx.globalAlpha = S.player.floor >= 4 && S.player.scene === "FIELD" ? 0.85 : 0.42;
                drawTile(x + 0.5, y + 0.5, zn.color);
                ctx.restore();
              }
              }
          }
        }
    }
  };
  if (PERF107.flags.offscreenBgCache) {
    const _M107 = 128, _qx107 = Math.round(S.cam.x / _M107) * _M107, _qy107 = Math.round(S.cam.y / _M107) * _M107;
    if (!S.map._perfId107) S.map._perfId107 = Math.random().toString(36).slice(2);
    const _key107 = [S.player.scene, S.player.floor, S.W, S.H, S.map._perfId107, _qx107, _qy107].join("|");
    if (PERF107.cache.key !== _key107 || !PERF107.cache.canvas) {
      PERF107.cache.misses++;
      if (!PERF107.cache.canvas) PERF107.cache.canvas = document.createElement("canvas");
      const _oc107 = PERF107.cache.canvas;
      _oc107.width = S.W + _M107 * 2; _oc107.height = S.H + _M107 * 2;
      const _octx107 = _oc107.getContext("2d"); installShadowGuard107(_octx107);
      const _mainCtx107 = ctx, _camX107 = S.cam.x, _camY107 = S.cam.y, _w107 = S.W, _h107 = S.H;
      ctx = _octx107; S.cam.x = _qx107; S.cam.y = _qy107; S.W = _w107 + _M107 * 2; S.H = _h107 + _M107 * 2;
      try { _renderBgBase107(); } finally { ctx = _mainCtx107; S.cam.x = _camX107; S.cam.y = _camY107; S.W = _w107; S.H = _h107; }
      PERF107.cache.key = _key107;
    } else PERF107.cache.hits++;
    ctx.drawImage(PERF107.cache.canvas, -_M107 - (_qx107 - S.cam.x), -_M107 - (_qy107 - S.cam.y));
  } else {
    _renderBgBase107();
  }
  { /* 動畫 detail pass（迷宮/野外 theme detail，逐幀） */
    const _vbD107 = visibleTileBounds();
    for (let y = _vbD107.y0; y <= _vbD107.y1; y++)
      for (let x = _vbD107.x0; x <= _vbD107.x1; x++) {
        if (!inCullView(x + 0.5, y + 0.5)) continue;
        if (S.map.walls && S.map.walls[y][x] === 1) continue;
        if (S.player.scene === "LABYRINTH" || S.player.scene === "FIELD")
          drawThemeTileDetail(x, y, sceneZoneAt(x, y).zone);
      }
  }
  if (S.player.scene === "TOWN") { drawTownRiver1041(); drawRadialTown1065(); } /* 10-4-1 河道/橋面；10-6-5 放射主城（F1）地板之上、物件之下 */
  if (S.player.scene === "FIELD") drawFieldTerrain1065(); /* 10-6-5 野外河道石橋/山谷邊界 */
  if (S.player.scene === "TOWN" || S.player.scene === "FIELD") { /* 10-4-5：群系氛圍罩色 */
    ctx.fillStyle = biomeForFloor1045(S.player.floor).wash;
    ctx.fillRect(-16, -16, S.W + 32, S.H + 32);
  }
  _lap107("bg");
  const drawables = [];
  for (const d of S.groundDrops)
    if (d.scene === S.player.scene && d.floor === S.player.floor)
      drawables.push({ seg: "decor", x: d.x, y: d.y, d: d.x + d.y - 0.1, fn: () => {
        const s = worldToScreen(d.x, d.y);
        drawGroundDrop(d, s.x + S.W / 2 + S.cam.x, s.y + S.H / 2 + S.cam.y);
      } });
  for (const p of S.map.pillars)
    drawables.push({ seg: "bg", x: p.x, y: p.y, d: p.x + p.y, fn: () => drawPillar(p) });
  for (const d of S.map.decor || [])
    drawables.push({ seg: "decor", x: d.x, y: d.y, d: d.x + d.y - 0.05, fn: () => drawDecor(d) });
  for (const o of S.map.obstacles || []) /* 10-4：不可穿越物件（10-6-5 decorOnly 只碰撞不重複繪製） */
    if (!o.decorOnly1065) drawables.push({ seg: "decor", x: o.x, y: o.y, d: o.x + o.y, fn: () => drawObstacle104(o) });
  for (const tr of S.map.traps || [])
    drawables.push({ seg: "decor", x: tr.x, y: tr.y, d: tr.x + tr.y - 0.2, fn: () => {
      const c0 = scr(tr.x, tr.y), ph = trapPhaseAt(tr, S.time);
      ctx.save();
      ctx.fillStyle = "#3f3f4e";
      ctx.beginPath();
      ctx.ellipse(c0.x, c0.y, 27, 13, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#17171f";
      for (let i = -1;i <= 1; i++)
        for (let j = -1;j <= 1; j++) {
          ctx.beginPath();
          ctx.arc(c0.x + i * 13, c0.y + j * 6, 2.6, 0, 7);
          ctx.fill();
        }
      if (ph.phase === "warn") {
        ctx.globalAlpha = 0.45 + 0.4 * Math.abs(Math.sin(S.time * 10));
        ctx.fillStyle = "#ff2e2e";
        ctx.beginPath();
        ctx.ellipse(c0.x, c0.y, 29, 14, 0, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
        drawLabel("⚠", c0.x, c0.y - 22, "#ff6a6a", 16);
      }
      if (ph.phase === "spike") {
        ctx.fillStyle = "#c8ccd8";
        for (let i = -1;i <= 1; i++)
          for (let j = -1;j <= 1; j++) {
            const sx = c0.x + i * 13, sy = c0.y + j * 6;
            ctx.beginPath();
            ctx.moveTo(sx - 4, sy);
            ctx.lineTo(sx, sy - 26);
            ctx.lineTo(sx + 4, sy);
            ctx.closePath();
            ctx.fill();
          }
      }
      ctx.restore();
    } });
  for (const p of S.map.landmarks || [])
    if (p.kind === "landmark")
      drawables.push({ seg: "bg", x: p.x, y: p.y, d: p.x + p.y, fn: () => drawLandmark(p) });
  for (const p of S.map.props)
    drawables.push({ seg: "bg", x: p.x, y: p.y, d: p.x + p.y, fn: () => {
      if (p.kind === "portal") {
        drawLandmark(p);
      } else if (p.kind === "dummy") {
        drawDummy(p);
      } else if (p.kind === "lab") {
        drawDungeonEntrance(p);
      } else if (p.kind === "town") {
        drawReturnCircle(p);
      } else if (p.kind === "field") {
        drawExitStairs(p);
      } else if (p.kind === "exit") {
        drawExitPortal(p);
      } else
        drawNpcProp(p);
      if (p.questMark) {
        const s = worldToScreen(p.x, p.y), mx = s.x + S.W / 2 + S.cam.x;
        const _big = p.questMark === "!" || p.kind === "forge" && p.questMark === "?";
        const _rm = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        const my = s.y + S.H / 2 + S.cam.y - (_big ? 104 : 92) + (_rm ? 0 : Math.sin(S.time * 5) * (_big ? 6 : 4));
        ctx.save();
        ctx.font = "bold " + (_big ? 34 : 24) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.shadowBlur = 12;
        const mc = _big ? "#FFD700" : p.questMark === "★" ? "#3ddc5a" : "#9aa4b2";
        ctx.shadowColor = mc;
        ctx.fillStyle = mc;
        ctx.strokeStyle = "#1a1206";
        ctx.lineWidth = _big ? 6 : 4;
        ctx.lineJoin = "round";
        if (p.questMark === "!")
          ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(S.time * 4));
        ctx.strokeText(p.questMark, mx, my);
        ctx.fillText(p.questMark, mx, my);
        ctx.restore();
        ctx.textAlign = "left";
      }
      if (S.guideActive && S.guideTargetKind && p.kind === S.guideTargetKind) {
        const s = worldToScreen(p.x, p.y), gx = s.x + S.W / 2 + S.cam.x, gy = s.y + S.H / 2 + S.cam.y;
        ctx.save();
        ctx.globalAlpha = 0.45 + 0.4 * Math.sin(S.time * 7);
        ctx.shadowBlur = 26;
        ctx.shadowColor = "#ffd76a";
        ctx.strokeStyle = "#ffd76a";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(gx, gy, 34, 17, 0, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "#ffd76a";
        ctx.font = "bold 26px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("▼", gx, gy - 74 + Math.sin(S.time * 5) * 6);
        ctx.restore();
        ctx.textAlign = "left";
      }
    } });
  if (S.map.chest && !S.map.chest.opened)
    drawables.push({ seg: "bg", x: S.map.chest.x, y: S.map.chest.y, d: S.map.chest.x + S.map.chest.y, fn: () => drawTreasureChest(S.map.chest) });
  if (S.map.bossDoor)
    drawables.push({ seg: "bg", x: S.map.bossDoor.x, y: S.map.bossDoor.y, d: S.map.bossDoor.x + S.map.bossDoor.y, fn: () => drawBossGate(S.map.bossDoor) });
  for (const m of S.monsters)
    if (m.hp > 0)
      drawables.push({ seg: "entities", x: m.x, y: m.y, d: m.x + m.y, fn: () => { /* 10-4-7：群聚名牌血條防疊——普通怪群聚只留最近名牌，血條階梯錯位 */
        const _nb1047 = S.monsters.filter((o) => o !== m && o.hp > 0 && Math.hypot(o.x - m.x, o.y - m.y) < 2.3);
        const _rank1047 = _nb1047.filter((o) => dist(o, S.player) < dist(m, S.player)).length;
        const _showName1047 = m.isBoss || m.cfg.isElite || m.windup || _rank1047 === 0;
        drawEntity(m, m.cfg.color, m.isBoss ? 33 : m.cfg.isElite ? 20 : 15, _showName1047 ? m.cfg.name + (m.enraged ? "【狂暴】" : "") : null, false);
        if (m.hp < m.cfg.stats.maxHp || m.windup || m.isBoss || _rank1047 === 0) {
          const s = worldToScreen(m.x, m.y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y - 58 - (_rank1047 % 3) * 10, p = m.hp / m.cfg.stats.maxHp;
          ctx.fillStyle = "#000a";
          ctx.fillRect(cx - 26, cy, 52, 6);
          ctx.fillStyle = hpColor(p);
          ctx.fillRect(cx - 26, cy, 52 * clamp(p, 0, 1), 6);
        }
      } });
  if (S.partner)
    drawables.push({ seg: "entities", d: S.partner.x + S.partner.y, fn: () => drawEntity(S.partner, S.partner.down ? "#888" : CHARACTER_ROSTER[S.partner.id].color, 15, CHARACTER_ROSTER[S.partner.id].name + (S.partner.down ? "（力竭）" : " 搭檔"), false) });
  drawables.push({ seg: "entities", d: S.player.x + S.player.y, fn: () => drawEntity(S.player, S.player.dead ? "#7bc4ff" : "#2e2e3e", 16, "Lv" + S.player.level + " 你", true) });
  for (const tr of S.sprintTrail) {
    const s = worldToScreen(tr.x, tr.y);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = Math.max(0, 0.55 * (1 - tr.t / 0.45));
    ctx.shadowBlur = 14;
    ctx.shadowColor = "#29B6F6";
    ctx.fillStyle = "#4dd0e1";
    ctx.beginPath();
    ctx.ellipse(s.x + S.W / 2 + S.cam.x, s.y + S.H / 2 + S.cam.y + 6, 20, 8, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  if (S.player.scene === "FIELD" && S.player.floor === 1 && !S.player.hasSeenFieldGuide) {
    const s0 = worldToScreen(S.player.x, S.player.y), wx = s0.x + S.W / 2 + S.cam.x, wy = s0.y + S.H / 2 + S.cam.y + 46;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#dff6ff";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("WASD 移動　F 閃避", wx, wy);
    ctx.fillText("Space 普攻　Y / R 劍技", wx, wy + 22);
    ctx.restore();
    ctx.textAlign = "left";
  }
  if (S.player.scene === "TOWN" && !S.player.hasSeenFieldGuide) {
    const g = S.map.props.find((q) => q.kind === "gate");
    if (g) {
      const s0 = worldToScreen(g.x, g.y), gx = s0.x + S.W / 2 + S.cam.x, gy = s0.y + S.H / 2 + S.cam.y - 92 + Math.sin(S.time * 5) * 6;
      ctx.save();
      ctx.fillStyle = "#ffd76a";
      ctx.font = "bold 26px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("▼", gx, gy);
      ctx.font = "bold 12px sans-serif";
      ctx.fillText("轉移門 → 第 1 層野外", gx, gy - 24);
      ctx.restore();
      ctx.textAlign = "left";
    }
  }
  _lap107("decor"); /* drawable 建構/排序計入 decor */
  drawables.filter((o) => o.x == null || shouldDrawObject(o.x, o.y) && inCullView(o.x, o.y)).sort((a, b) => a.d - b.d).forEach((o) => { o.fn(); _lap107(o.seg || "decor"); });
  if (fogActive()) {
    ctx.save();
    const _vb2 = visibleTileBounds();
    for (let y = _vb2.y0;y <= _vb2.y1; y++)
      for (let x = _vb2.x0;x <= _vb2.x1; x++) {
        if (!inCullView(x + 0.5, y + 0.5))
          continue;
        if (S.fogSeen.has(x + "," + y))
          continue;
        ctx.globalAlpha = 0.9; /* 10-4-6 B3：迷霧未探索格拉亮，不再死黑 */
        drawTile(x + 0.5, y + 0.5, "#16202e");
      }
    ctx.restore();
  }
  if (!PERF107.flags.disableSoftShadowInDraw) drawDungeonLight1046(); /* 10-4-6 B3 迷宮照明；10-5-7 降陰影旗標跳過重型疊層（霧效保留） */
  if (S.sakuraRainT > 0 && !PERF107.flags.disableSoftShadowInDraw) { /* 10-5-7 降陰影跳過櫻花雨疊層 */
    ctx.save();
    for (let i = 0;i < 70; i++) {
      const _sx = (i * 137.5 + S.time * 36 * (1 + i % 5 * 0.22)) % (S.W + 40) - 20, _sy = (i * 89.3 + S.time * 62 * (1 + i % 4 * 0.3)) % (S.H + 30) - 15;
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(S.time * 3 + i);
      ctx.fillStyle = i % 3 ? "#ffb8d8" : "#ffd8e8";
      ctx.beginPath();
      ctx.ellipse(_sx, _sy, 7, 4, S.time * 2 + i, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }
  if (PERF107.flags.weatherParticles !== "OFF") drawWeatherParticles(); /* 10-5-8 天氣粒子獨立檔位 */
  const _tg1047 = S.monsters.filter((m) => m.windup && shouldDrawObject(m.x, m.y)).sort((a, b) => dist(a, S.player) - dist(b, S.player)); /* 10-4-7：紅框/AOE 疊加收斂——依距離優先序 */
  for (const m of S.monsters) {
    if (m.windup && shouldDrawObject(m.x, m.y)) {
      const sk = m.windup.sk, s = worldToScreen(m.x, m.y), cx = s.x + S.W / 2 + S.cam.x, cy = s.y + S.H / 2 + S.cam.y;
      const prog = clamp(1 - m.windup.t / (sk.windupTime || 1), 0, 1);
      const _tgIdx1047 = _tg1047.indexOf(m), _tgDup1047 = _tg1047.some((o, i) => i < _tgIdx1047 && Math.hypot(o.x - m.x, o.y - m.y) < 1.1);
      const _fillA1047 = _tgIdx1047 >= 6 ? 0 : _tgDup1047 ? 0.1 : 0.2; /* 10-4-7：填色 .45→.20、重疊去重 .10、逾6只留淡框 */
      const pathOf = (sc) => {
        ctx.beginPath();
        if (sk.telegraphType === "CIRCLE" || sk.telegraphType === "RING") {
          const base = sk.telegraphType === "RING" ? sk.innerSafeRadius + (sk.outerDangerRadius - sk.innerSafeRadius) * sc : sk.telegraphRadius * sc;
          const r = base * CONFIG.TILE_W / 2 * 1.414;
          ctx.ellipse(cx, cy, r, r / 2, 0, 0, 7);
        } else if (sk.telegraphType === "CONE") {
          ctx.moveTo(cx, cy);
          for (let i = 0;i <= 24; i++) {
            const a = m.face - sk.telegraphAngle * Math.PI / 360 + sk.telegraphAngle * Math.PI / 180 * i / 24;
            const pt = worldToScreen(m.x + Math.cos(a) * sk.telegraphRadius * sc, m.y + Math.sin(a) * sk.telegraphRadius * sc);
            ctx.lineTo(pt.x + S.W / 2 + S.cam.x, pt.y + S.H / 2 + S.cam.y);
          }
          ctx.closePath();
        } else if (sk.telegraphType === "LINE") {
          const fx = Math.cos(m.face), fy = Math.sin(m.face), px = -fy * sk.telegraphWidth / 2, py = fx * sk.telegraphWidth / 2, L = sk.telegraphLength * sc;
          for (const [qx, qy] of [[m.x + px, m.y + py], [m.x + fx * L + px, m.y + fy * L + py], [m.x + fx * L - px, m.y + fy * L - py], [m.x - px, m.y - py]]) {
            const s2 = worldToScreen(qx, qy);
            ctx.lineTo(s2.x + S.W / 2 + S.cam.x, s2.y + S.H / 2 + S.cam.y);
          }
          ctx.closePath();
        }
      };
      if (sk.telegraphType === "FULL") {
        ctx.fillStyle = "rgba(255,0,0," + (0.05 + 0.25 * prog) + ")";
        ctx.fillRect(-S.W, -S.H, S.W * 3, S.H * 3);
        ctx.strokeStyle = "rgba(255,30,30,.95)";
        ctx.lineWidth = 3;
        ctx.strokeRect(4, 4, S.W - 8, S.H - 8);
        ctx.lineWidth = 1;
        if (m.safeZone) {
          const zs = worldToScreen(m.safeZone.x, m.safeZone.y);
          ctx.fillStyle = "rgba(60,255,140,.4)";
          ctx.beginPath();
          ctx.ellipse(zs.x + S.W / 2 + S.cam.x, zs.y + S.H / 2 + S.cam.y, sk.safeZoneRadius * CONFIG.TILE_W / 2 * 1.414, sk.safeZoneRadius * CONFIG.TILE_H / 2 * 1.414, 0, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#fff";
          ctx.setLineDash([6, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#fff";
          ctx.font = "bold 18px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("✓安全區", zs.x + S.W / 2 + S.cam.x, zs.y + S.H / 2 + S.cam.y + 6);
        }
      } else {
        if (sk.telegraphType === "RING") {
          pathOf(prog);
          const ir2 = sk.innerSafeRadius * CONFIG.TILE_W / 2 * 1.414;
          ctx.ellipse(cx, cy, ir2, ir2 / 2, 0, 0, 7, true);
          ctx.fillStyle = "rgba(255,40,40," + _fillA1047 + ")";
          ctx.fill("evenodd");
        } else {
          pathOf(prog);
          ctx.fillStyle = "rgba(255,40,40," + _fillA1047 + ")";
          ctx.fill();
        }
        pathOf(1);
        ctx.strokeStyle = "rgba(255,30,30," + (_tgIdx1047 >= 6 ? 0.4 : 0.8) + ")"; /* 10-4-7：描邊收斂 */
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.lineWidth = 1;
        if (sk.telegraphType === "RING") {
          ctx.fillStyle = "rgba(60,220,120,.35)";
          const ir = sk.innerSafeRadius * CONFIG.TILE_W / 2 * 1.414;
          ctx.beginPath();
          ctx.ellipse(cx, cy, ir, ir / 2, 0, 0, 7);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.font = "bold 18px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("✓安全", cx, cy + 6);
          ctx.fillText("⚠", cx, cy - ir / 2 - 6);
        }
      }
    }
  }
  if (document.getElementById("debug").checked) {
    ctx.strokeStyle = "#0f0";
    for (const e of [S.player, ...S.monsters]) {
      const s = worldToScreen(e.x, e.y);
      ctx.beginPath();
      ctx.ellipse(s.x + S.W / 2 + S.cam.x, s.y + S.H / 2 + S.cam.y, 20, 10, 0, 0, 7);
      ctx.stroke();
    }
    const mw = mouseWorld(), ms = worldToScreen(mw.x, mw.y);
    ctx.fillStyle = "#0f0";
    ctx.fillRect(ms.x + S.W / 2 + S.cam.x - 3, ms.y + S.H / 2 + S.cam.y - 3, 6, 6);
  }
  for (const f of S.floaters) { /* 10-4-3：三色跳字描邊/字級/尾段淡出，雙端同一套 canvas 繪製 */
    if (!shouldDrawObject(f.x, f.y))
      continue;
    const s = worldToScreen(f.x, f.y);
    const _life1043 = f.life || 1.2;
    ctx.save();
    ctx.globalAlpha = f.t > _life1043 - 0.35 ? Math.max(0, (_life1043 - f.t) / 0.35) : 1;
    ctx.font = "bold " + (f.size || 14) + "px sans-serif";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.strokeStyle = f.kind === "hurt" ? "rgba(60,0,0,.9)" : f.kind === "crit" ? "rgba(80,50,0,.9)" : "rgba(0,0,0,.78)";
    ctx.lineWidth = f.kind === "crit" ? 4.5 : 3.2;
    const _fx1043 = s.x + S.W / 2 + S.cam.x + (f.ox || 0), _fy1043 = s.y + S.H / 2 + S.cam.y - 50 - f.t * 34 - (f.z || 1.6) * 14;
    ctx.strokeText(f.text, _fx1043, _fy1043);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, _fx1043, _fy1043);
    ctx.restore();
  }
  drawSkillVfx();
  {
    const rabbit = S.monsters.find((m) => m.isRabbit && m.hp > 0);
    if (rabbit) {
      const ps2 = worldToScreen(S.player.x, S.player.y), rs = worldToScreen(rabbit.x, rabbit.y);
      const px = ps2.x + S.W / 2 + S.cam.x, py = ps2.y + S.H / 2 + S.cam.y, rx = rs.x + S.W / 2 + S.cam.x, ry = rs.y + S.H / 2 + S.cam.y;
      const ang = Math.atan2(ry - py, rx - px);
      ctx.save();
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(S.time * 8);
      ctx.strokeStyle = "#f5d67a";
      ctx.fillStyle = "#f5d67a";
      ctx.lineWidth = 3;
      const ax = px + Math.cos(ang) * 34, ay = py + 18 + Math.sin(ang) * 18, bx = px + Math.cos(ang) * 62, by = py + 18 + Math.sin(ang) * 34;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(ang) * 14, by + Math.sin(ang) * 14);
      ctx.lineTo(bx + Math.cos(ang + 2.6) * 10, by + Math.sin(ang + 2.6) * 10);
      ctx.lineTo(bx + Math.cos(ang - 2.6) * 10, by + Math.sin(ang - 2.6) * 10);
      ctx.closePath();
      ctx.fill();
      if (rx < 0 || rx > S.W || ry < 0 || ry > S.H) {
        const ex = clamp(rx, 36, S.W - 36), ey = clamp(ry, 36, S.H - 36);
        ctx.beginPath();
        ctx.moveTo(ex + Math.cos(ang) * 16, ey + Math.sin(ang) * 16);
        ctx.lineTo(ex + Math.cos(ang + 2.6) * 12, ey + Math.sin(ang + 2.6) * 12);
        ctx.lineTo(ex + Math.cos(ang - 2.6) * 12, ey + Math.sin(ang - 2.6) * 12);
        ctx.closePath();
        ctx.fill();
      }
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("\uD83D\uDC07 " + Math.round(dist(S.player, rabbit)) + "格", px, py + 52);
      ctx.restore();
      ctx.textAlign = "left";
    }
  }
  ctx.restore();
  /* 10-4-4：通知橫幅改置中膠囊帶（寬依文字、手機自動縮字不溢出），先於搭檔列/
     領主血條繪製，HUD 永遠壓在橫幅之上不被黑條蓋住；水印在帶下方安全區。 */
  if (S.bannerT > 0 && S.banner) {
    ctx.save();
    let _bs1044 = 22, _bt1046 = S.banner; /* 10-4-6 B6：長橫幅自適應縮字＋省略截斷，右端不被裁 */
    ctx.font = "bold " + _bs1044 + "px sans-serif";
    const _bw1044 = ctx.measureText(_bt1046).width;
    if (_bw1044 > S.W - 56) { _bs1044 = Math.max(11, Math.floor(22 * (S.W - 56) / _bw1044)); ctx.font = "bold " + _bs1044 + "px sans-serif"; }
    while (_bt1046.length > 4 && ctx.measureText(_bt1046).width > S.W - 56) _bt1046 = _bt1046.slice(0, -2).trimEnd() + "…";
    const _pw1044 = Math.min(S.W - 24, ctx.measureText(_bt1046).width + 44);
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(S.W / 2 - _pw1044 / 2, S.H * 0.2 - 40, _pw1044, 64, 10); else ctx.rect(S.W / 2 - _pw1044 / 2, S.H * 0.2 - 40, _pw1044, 64);
    ctx.fill();
    ctx.fillStyle = S.bannerColor || "#ffd76a";
    ctx.textAlign = "center";
    ctx.fillText(_bt1046, S.W / 2, S.H * 0.2);
    ctx.restore();
    ctx.textAlign = "left";
  }
  ctx.save(); /* 10-5-17：搭檔血條改左側 DOM 短條（#partnerBar1017，ui_core updatePatch6UI），不再 canvas 橫跨 */
  const lab = S.map.props.find((q) => q.kind === "lab");
  if (lab && S.player.scene === "FIELD") {
    const dd = Math.round(dist(S.player, lab));
    const ang = Math.atan2(lab.y - S.player.y, lab.x - S.player.x);
    const dirs = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
    ctx.fillStyle = "#fff"; ctx.font = "11px sans-serif"; ctx.fillText("🧭 迷宮入口 " + dirs[Math.round((ang + Math.PI * 2) % (Math.PI * 2) / (Math.PI / 4)) % 8] + " " + dd + " 格", 16, 196); /* 10-4：方向/距離同步隨機入口 prop */
  }
  ctx.restore();
  /* 10-5-17：王血條改右側 DOM 多段條（#bossBars1017，ui_core updatePatch6UI），有幾條放幾條 */
  /* 10-4-4：迷宮入口/出口靠近提示（3.4 格內、360 度）＋頂層標籤於橫幅/HUD 之後繪製 */
  for (const _pp1044 of S.map.props || []) {
    if ((_pp1044.kind === "lab" || _pp1044.kind === "field") && dist(S.player, _pp1044) < 3.4 && !S.paused && !S.player.dead) {
      const _ps1044 = scr(_pp1044.x, _pp1044.y);
      queueTopLabel1044(_pp1044.kind === "lab" ? "按 E 進入迷宮" : "按 E 返回野外", _ps1044.x, _ps1044.y - (_pp1044.kind === "lab" ? 232 : 96), "#ffe9a8", 15, true);
    }
  }
  drawTopLabels1044();
  drawMiniMap();
  const cs2 = getComputedStats();
  _lap107("decor"); /* 霧/天氣/預警/浮字/VFX/橫幅/血條/小地圖計入 decor */
  PERF107.push("bg", _segBg107); PERF107.push("decor", _segDecor107);
  PERF107.push("entities", _segEnt107); PERF107.push("draw", performance.now() - _drawT0_107);
  document.getElementById("dvInfo").textContent = "FPS " + Math.round(S.fps) + " 怪物 " + S.monsters.filter((m) => m.hp > 0).length + " 攻" + cs2.atk + " 速" + cs2.moveSpeed.toFixed(2) + " 硬直" + cs2.recovery.toFixed(2) + "s 自由點" + (S.player.freePoints || 0);
}
var SOUND_SETTING_KEY = "sao_sound_enabled_v1";
function _soundSettingLoad() {
  try {
    const v = localStorage.getItem(SOUND_SETTING_KEY);
    return v === null ? true : v === "1";
  } catch (e) {
    return true;
  }
}
var SoundSynth = {
  enabled: _soundSettingLoad(),
  _last: {},
  _noiseBuf: null,
  get ctx() {
    return S.audioCtx;
  },
  unlock() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC)
        return false;
      if (!S.audioCtx)
        S.audioCtx = new AC;
      if (S.audioCtx.state === "suspended" && S.audioCtx.resume) {
        const pr = S.audioCtx.resume();
        if (pr && pr.catch)
          pr.catch(() => {});
      }
      return true;
    } catch (e) {
      return false;
    }
  },
  setEnabled(v) {
    this.enabled = !!v;
    try {
      localStorage.setItem(SOUND_SETTING_KEY, this.enabled ? "1" : "0");
    } catch (e) {}
    return this.enabled;
  },
  toggle() {
    return this.setEnabled(!this.enabled);
  },
  _gate(name, minMs) {
    if (!this.enabled)
      return false;
    const now = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    if (now - (this._last[name] || -1e9) < minMs)
      return false;
    this._last[name] = now;
    return true;
  },
  _ready(name, minMs) {
    if (!this._gate(name, minMs))
      return null;
    try {
      if (!S.audioCtx && !this.unlock())
        return null;
      const ctx = S.audioCtx;
      if (ctx.state === "suspended" && ctx.resume) {
        const pr = ctx.resume();
        if (pr && pr.catch)
          pr.catch(() => {});
      }
      return ctx;
    } catch (e) {
      return null;
    }
  },
  _tone(ctx, o) {
    const t0 = ctx.currentTime + (o.delay || 0), osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(Math.max(20, o.f0), t0);
    if (o.f1)
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t0 + o.dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.1, t0 + Math.min(0.012, o.dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    let node = osc;
    if (o.filterFreq) {
      const fl = ctx.createBiquadFilter();
      fl.type = o.filterType || "lowpass";
      fl.frequency.setValueAtTime(o.filterFreq, t0);
      osc.connect(fl);
      node = fl;
    }
    node.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.05);
  },
  _noise(ctx, o) {
    const t0 = ctx.currentTime + (o.delay || 0);
    if (!this._noiseBuf) {
      const len = Math.max(1, Math.floor(ctx.sampleRate * 1));
      this._noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this._noiseBuf.getChannelData(0);
      for (let i = 0;i < len; i++)
        d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    src.loop = true;
    const fl = ctx.createBiquadFilter();
    fl.type = o.filterType || "bandpass";
    fl.Q.value = o.q || 1;
    fl.frequency.setValueAtTime(o.f0, t0);
    if (o.f1)
      fl.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1), t0 + o.dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.12, t0 + Math.min(0.015, o.dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(fl);
    fl.connect(g);
    g.connect(ctx.destination);
    src.start(t0);
    src.stop(t0 + o.dur + 0.05);
  },
  playUiClick() {
    const ctx = this._ready("ui", 40);
    if (!ctx)
      return false;
    try {
      this._tone(ctx, { type: "sine", f0: 1320, f1: 1760, dur: 0.07, vol: 0.08 });
      return true;
    } catch (e) {
      return false;
    }
  },
  playSlash() {
    const ctx = this._ready("slash", 60);
    if (!ctx)
      return false;
    try {
      this._noise(ctx, { f0: 3400, f1: 650, dur: 0.16, vol: 0.16, q: 1.2 });
      return true;
    } catch (e) {
      return false;
    }
  },
  playSkill() {
    const ctx = this._ready("skill", 120);
    if (!ctx)
      return false;
    try {
      this._tone(ctx, { type: "sawtooth", f0: 440, f1: 1560, dur: 0.26, vol: 0.06, filterFreq: 3200 });
      this._tone(ctx, { type: "sine", f0: 880, f1: 1760, dur: 0.22, vol: 0.07, delay: 0.05 });
      this._noise(ctx, { f0: 900, f1: 3800, dur: 0.3, vol: 0.1, q: 0.8, delay: 0.08 });
      return true;
    } catch (e) {
      return false;
    }
  },
  playHit(isCrit) {
    const ctx = this._ready("hit", 45);
    if (!ctx)
      return false;
    try {
      this._tone(ctx, { type: "triangle", f0: 170, f1: 52, dur: 0.16, vol: 0.22 });
      this._noise(ctx, { f0: 900, f1: 220, dur: 0.1, vol: 0.1, filterType: "lowpass" });
      if (isCrit)
        this._tone(ctx, { type: "sine", f0: 2093, f1: 1568, dur: 0.24, vol: 0.09, delay: 0.01 });
      return true;
    } catch (e) {
      return false;
    }
  },
  playDodge() {
    const ctx = this._ready("dodge", 120);
    if (!ctx)
      return false;
    try {
      this._noise(ctx, { f0: 550, f1: 1900, dur: 0.22, vol: 0.1, q: 0.7 });
      return true;
    } catch (e) {
      return false;
    }
  },
  playSwitch() {
    const ctx = this._ready("switch", 150);
    if (!ctx)
      return false;
    try {
      this._tone(ctx, { type: "sine", f0: 784, dur: 0.11, vol: 0.1 });
      this._tone(ctx, { type: "sine", f0: 1175, dur: 0.16, vol: 0.1, delay: 0.09 });
      return true;
    } catch (e) {
      return false;
    }
  },
  playLevelUp() {
    const ctx = this._ready("levelup", 400);
    if (!ctx)
      return false;
    try {
      [523.25, 659.25, 783.99].forEach((f, i) => this._tone(ctx, { type: "triangle", f0: f, dur: 0.32, vol: 0.11, delay: i * 0.11 }));
      return true;
    } catch (e) {
      return false;
    }
  },
  playHeal() {
    const ctx = this._ready("heal", 300);
    if (!ctx)
      return false;
    try {
      [659.25, 783.99, 1046.5].forEach((f, i) => this._tone(ctx, { type: "sine", f0: f, dur: 0.28, vol: 0.09, delay: i * 0.09 }));
      return true;
    } catch (e) {
      return false;
    }
  },
  playBossWarning() {
    const ctx = this._ready("boss", 1000);
    if (!ctx)
      return false;
    try {
      for (let i = 0;i < 3; i++)
        this._tone(ctx, { type: "sawtooth", f0: i % 2 ? 98 : 110, dur: 0.34, vol: 0.13, delay: i * 0.38, filterFreq: 520 });
      return true;
    } catch (e) {
      return false;
    }
  }
};
function unlockAudio() {
  const ok = SoundSynth.unlock();
  if (ok)
    SoundSynth.playUiClick();
  return ok;
}
function peekSave() {
  try {
    if (localStorage.getItem(CONFIG.DEATH_KEY))
      return null;
    const raw = localStorage.getItem(CONFIG.SAVE_KEY) || localStorage.getItem("sao_manual_save_v1");
    if (!raw)
      return null;
    const s = JSON.parse(raw);
    if (!s || s.v !== 2 || !s.player || checksum(JSON.stringify(s.player)) !== s.ck)
      return null;
    if (s.crc != null && (typeof s.crc !== "string" || saveCrc32(s.player) !== s.crc.toLowerCase()))
      return null;
    return { floor: clamp(Math.floor(+s.player.floor) || 1, 1, 20), level: clamp(Math.floor(+s.player.level) || 1, 1, 999), playerName: sanitizeSaveText(s.player.playerName, 12) || "無名攻略者" };
  } catch (e) {
    return null;
  }
}
function clearAllSaves() {
  try {
    localStorage.removeItem(CONFIG.SAVE_KEY);
    localStorage.removeItem(CONFIG.DEATH_KEY);
    localStorage.removeItem("sao_manual_save_v1");
  } catch (e) {}
  S._staleTab = false;
  S._knownSaveAt = {};
  S._conflictNotedAt = 0;
}
function initEngine() {
  addEventListener("resize", resize);
  addEventListener("orientationchange", () => setTimeout(resize, 60));
  if (window.visualViewport)
    visualViewport.addEventListener("resize", resize);
  resize();
  AssetLoader.load();
  TileAssets.loadAll();
  LandmarkAssets.loadAll();
  SpriteAssets.loadAll();
  snapshotKnownSaveAt(); /* 10-3-4：開頁先建立衝突基準，之後其他分頁寫入才判定衝突 */
  /* 10-4-4：visibilitychange/blur 暫停、focus/visible 重置 dt 基準並清輸入 */
  const _bgPause1044 = () => { S._bgPaused1044 = true; for (const k in keys) keys[k] = false; joyVec.x = 0; joyVec.y = 0; };
  const _bgResume1044 = () => { S._bgPaused1044 = false; S.last = performance.now(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) _bgPause1044(); else _bgResume1044(); });
  window.addEventListener("blur", _bgPause1044);
  window.addEventListener("focus", _bgResume1044);
  /* 10-4-4：觸控指標首次按下自動顯示觸控鈕（混合裝置）；10-4-5 使用者以鍵盤鈕隱藏時不覆蓋 */
  window.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch" && !document.body.classList.contains("hideTouch1045")) { document.body.classList.add("showTouch1044"); syncKbdFab1045(); } }, { passive: true });
  initKbdFab1045(); /* 10-4-5：鍵盤控制器切換鈕初始化（讀偏好/綁點擊） */
  window.addEventListener("storage", (e) => {
    if (e.key !== CONFIG.SAVE_KEY && e.key !== "sao_manual_save_v1")
      return;
    if (!e.newValue) { noteSaveConflict(Date.now()); return; }
    const meta = _saveEnvelopeMeta(e.newValue);
    if (meta && meta.tabId === S._tabId) return;
    noteSaveConflict(meta ? meta.savedAt : Date.now());
  });
}

export { S, HERO_ART_KEY_106, HERO_ART_106, heroArtEnabled106, isHeroArtId106, setHeroArt106, PERF107, setPerfFlag107, drawSkillVfx, isWaterCell, walkable, canvas, ctx, resize, AssetLoader, TileAssets, LandmarkAssets, landmarkDrawSize, landmarkBehindAlpha, drawLandmark, TILE_DRAW, drawFloorTile, drawPillar, worldToScreen, screenToWorld, mulberry, clamp, dist, angDiff, keys, mouse, checksum, SAVE_CRC_SALT_1036, _crcTable1036, canonicalSaveString, crc32Hex, saveCrc32, SAVE_KEYS_1032, sanitizeSaveText, buildSaveData, _saveEnvelopeMeta, snapshotKnownSaveAt, noteSaveConflict, saveConflictCheck, save, exportSaveData, parseSaveBackup, importSaveData, downloadSaveBackup, load, isWall, moveEntity, mouseWorld, hasLOS, joyVec, drawTile, poly, circ, ell, line, drawWeaponShape, CHAR_SPRITE_ALIAS, charSpriteKey, charSpriteConfig, bossSpriteFloor, bossSpriteConfig, SpriteAssets, spriteFlip, spriteDrawRect, drawSpriteImage, drawSpriteBaseline, drawHero, drawMonsterArt, drawEntity, NPC_PROP_SPRITE, npcSpriteFor, npcDrawRect, drawNpcProp, DROP_PARTICLE_MAX, dropStyleOf, _dropIconCache, dropIconImage, drawGroundDrop, EXIT_PARTICLE_MAX, drawExitPortal, hpColor, drawCentralPortal, fogActive, CULL_MARGIN_PX, VIEWPORT_LOCK, visibleTileBounds, screenPos, inCullView, isExploredTile, shouldDrawObject, floorTheme, weatherKind, weatherCap, updateWeatherParticles, drawWeatherParticles, drawThemeTileDetail, drawGear, hash2, sceneZoneAt, trapPhaseAt, scr, labelBandAlpha1044, labelOnScreen1017, queueTopLabel1044, drawTopLabels1044, drawEdgeFill1046R, drawDungeonLight1046, NPC_TEMPLATE_1046, drawNpcTemplate1046, drawLabel, OCCLUSION_1041, occlusionAlpha1041, drawTownRiver1041, drawRadialTown1065, drawFieldTerrain1065, drawDecor, drawDummy, drawObstacle104, drawDungeonEntrance, drawReturnCircle, drawExitStairs, drawTreasureChest, drawBossGate, draw, SOUND_SETTING_KEY, _soundSettingLoad, SoundSynth, unlockAudio, peekSave, clearAllSaves, initEngine };
