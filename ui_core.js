// 10-5-7（承接 10-5-6；原 10-5-3R）
// ui_core.js — 介面系統（根目錄）：LINK START、頭像選單、編隊、商店鐵匠、VN 對話 A/B 槽、觸控鍵盤（由 10-5-3 託管單檔 bundle ui_core 區段拆出，數值不改）。

import { ASSET_CONFIG, BOSS_CONFIG, CAPE_COLORS, CHARACTER_ROSTER, CHAR_STYLE, CHARACTER_STORIES, CHARACTER_STORY_LINES, CHAT_CONFIG, CONFIG, DIALOGUE_PORTRAITS, DIALOGUE_PORTRAIT_ALIASES, EQUIP_SLOTS, EQUIP_SLOT_NAMES, FLOOR_CONFIG, FLOOR_STORY_THEMES, FLOOR_THEMES, INITIAL_QUEST_GUIDE, ITEM_CONFIG, KAYABA_GUIDE_STEPS, KAYABA_OPENING_FOCUS, KAYABA_OPENING_LINES, LOOT_TABLES, MAIN_QUESTS, MEDAL_CONFIG, MONSTER_CONFIG, NPC_CONFIG, ONBOARDING_FLOW, POTION_TIERS_1023, RARITY_TIERS, SHOP_CONFIG, SIDE_QUESTS, SIGNATURE_GEAR, STORY_SCRIPTS, TOWN_RIVER_1041, UPGRADE_CONFIG, VERSION_INFO, WEAPON_TYPES, WEAPON_TYPE_OF, forgeTierFor, getUpgradeLv, isDuplicateOrLowGold, openAchievements, questRewardCol, rarityOfItem, salvageYieldText, sellPriceFor, townRiverCenterY1041, townScale1066, townRiverBridges1066, RADIAL_TOWN_1065, FIELD_SHAPE_1065, fieldRiverCenterX1065, fieldShapeBlocked1065 } from './data/index.js?v=10-6-9';
import { S, SoundSynth, canvas, charSpriteConfig, heroArtEnabled106, isHeroArtId106, setHeroArt106, clamp, clearAllSaves, dist, downloadSaveBackup, fogActive, hasLOS, hpColor, importSaveData, joyVec, keys, line, load, mouse, mulberry, parseSaveBackup, peekSave, sanitizeSaveText, save, unlockAudio, walkable, worldToScreen } from './engine_core.js?v=10-6-9';
import { TEAM_LOCK_TEXT, activeSignatures, addItem, alchemy, argoUnlocked, bossDropText, buyItem, cancelAutoPath, currentQuest, damagePlayer, ensureCharStates, ensureQuestState, ensureSideState, ensureTeamState, enterScene, equipOfChar, equipPower, exchangeMedal, forgeEquipOf, forgeMaxLv, forgeUpgradeSlot, getComputedStats, gmAdvanceQuestStep, gmCompleteQuest, gmFullClear, gmKillAll, interact, isUpgradeEquip, itemDesc, leader, makeMonster, maxHp, medalStatus, newPlayer, openStoryLine, partnerMaxHp, playerAtk, playerDef, questMonsterTargetIds, questStepText, revealFog, salvageEquip, sellItem, sideQuestAvailable, skipTutorialQ0, spawnRabbit, startAutoPath, startTutorialQ0, storyLineAvailable, storyLineLockReason, syncCharState, syncPartner, toggleGodMode, tryAttack, tryDodge, trySkill2, trySonic, trySprint, trySwitch, tryUlt, tutorialOnEquip, tutorialQ0Text, updateQuestMarkers, useAntidote, useCrystal, usePotion, usePowerPotion, weaponType } from './gameplay_core.js?v=10-6-9';


/* ===== 10-6 主角團程式繪製圖（關閉態）=====
   程序 SVG：披風/身體（CHAR_STYLE 職業色）＋頭/髮色＋武器形（劍/細劍/斧/太刀）
   ＋名稱首字徽記，可辨識誰是誰；opacity1/brightness(1)，不載入主角圖檔。 */
var HERO_HAIR_106 = { NOVICE:"#4a3421", BLACK_SWORDSMAN:"#15151c", FLASH_RAPIER:"#e8b06a", LISBETH:"#e88aa8", SACHI:"#2c3448", AGIL_AXE:"#241a12", KLEIN_KATANA:"#c23a22", SILICA_TAMER:"#a85a3a", YUI:"#1c1c26" };
function heroCanonId106(id) { return { RED_SAMURAI:"KLEIN_KATANA", BEAST_TAMER:"SILICA_TAMER" }[id] || id; }
function heroProcHtml106(id, kind) {
  const cid = heroCanonId106(id);
  const c = CHARACTER_ROSTER[cid] || { name: String(id || "?") };
  const st = CHAR_STYLE[cid] || CHAR_STYLE.NOVICE;
  const hair = HERO_HAIR_106[cid] || "#333a4a";
  const initial = String(c.name || id || "?").charAt(0);
  const weapon = st.kind === "AXE"
    ? '<line x1="78" y1="38" x2="88" y2="86" stroke="#8a6a42" stroke-width="4" stroke-linecap="round"/><path d="M78 34 Q98 40 94 58 Q84 52 76 50 Z" fill="' + st.weapon + '" stroke="#5a4a2a" stroke-width="1.5"/>'
    : st.kind === "RAPIER"
    ? '<line x1="72" y1="70" x2="94" y2="30" stroke="' + st.weapon + '" stroke-width="2.5" stroke-linecap="round"/><circle cx="71" cy="71" r="4" fill="none" stroke="' + st.trim + '" stroke-width="2"/>'
    : st.kind === "KATANA"
    ? '<path d="M68 78 Q88 62 96 34" fill="none" stroke="' + st.weapon + '" stroke-width="3.5" stroke-linecap="round"/><line x1="62" y1="84" x2="70" y2="74" stroke="#3a2a1a" stroke-width="4" stroke-linecap="round"/>'
    : '<line x1="70" y1="74" x2="92" y2="34" stroke="' + st.weapon + '" stroke-width="4" stroke-linecap="round"/><line x1="64" y1="68" x2="76" y2="80" stroke="' + st.trim + '" stroke-width="3" stroke-linecap="round"/>';
  const longHair = ["FLASH_RAPIER","LISBETH","SACHI","SILICA_TAMER","YUI"].includes(cid)
    ? '<path d="M34 30 Q30 62 36 78 L44 78 Q40 52 42 34 Z" fill="' + hair + '"/><path d="M66 30 Q70 62 64 78 L56 78 Q60 52 58 34 Z" fill="' + hair + '"/>' : "";
  return '<div class="heroProc106 heroProc' + (kind === "small" ? "Small" : "Bust") + '106" data-hero-proc="' + cid + '" role="img" aria-label="' + c.name + '（程式繪製）" style="opacity:1;filter:brightness(1)">'
    + '<svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">'
    + '<path d="M50 34 L16 118 L84 118 Z" fill="' + st.cape + '"/>'
    + '<path d="M34 62 Q50 52 66 62 L72 118 L28 118 Z" fill="' + st.body + '" stroke="' + st.trim + '" stroke-width="2"/>'
    + '<path d="M42 60 L50 76 L58 60 L54 118 L46 118 Z" fill="' + st.trim + '" opacity=".85"/>'
    + longHair
    + '<circle cx="50" cy="36" r="17" fill="#f2c9a4"/>'
    + '<path d="M33 36 Q34 17 50 16 Q66 17 67 36 Q60 25 50 25 Q40 25 33 36 Z" fill="' + hair + '"/>'
    + '<circle cx="44" cy="38" r="1.8" fill="#2a2a33"/><circle cx="56" cy="38" r="1.8" fill="#2a2a33"/>'
    + '<path d="M45 46 Q50 49 55 46" fill="none" stroke="#9a6a4a" stroke-width="1.6" stroke-linecap="round"/>'
    + weapon
    + '<circle cx="20" cy="102" r="11" fill="#fff" stroke="' + st.cape + '" stroke-width="2.5"/>'
    + '<text x="20" y="107" text-anchor="middle" font-size="12" font-weight="800" fill="#23272f">' + initial + '</text>'
    + '</svg></div>';
}
function syncHeroArtMenu106() {
  const b = document.getElementById("menuHeroArt106");
  const on = heroArtEnabled106();
  if (b) { b.textContent = on ? "🖼️ 主角團圖：開啟（半身／小圖）" : "🎨 主角團圖：關閉（程式繪製）"; b.setAttribute("aria-pressed", on ? "true" : "false"); }
  if (document.body) document.body.classList.toggle("heroArtOff106", !on);
  return on;
}
function refreshHeroArtDom106() {
  /* 切換即時生效：已開啟的 VN/編隊/裝備/HUD 就地換圖，不重整、不丟面板狀態 */
  document.querySelectorAll("[data-hero-slot106]").forEach((box) => {
    const id = box.getAttribute("data-hero-slot106"), kind = box.getAttribute("data-hero-kind106") || "bust";
    const badge = box.querySelector(".dlgNameBadge");
    const badgeHtml = badge ? badge.outerHTML : "";
    if (!heroArtEnabled106()) { box.innerHTML = heroProcHtml106(id, kind) + badgeHtml; return; }
    const cid = heroCanonId106(id);
    if (kind === "small") { box.innerHTML = charAvatarHtmlInner106(cid); return; }
    const p = charPortrait105(cid, (CHARACTER_ROSTER[cid] || {}).name || cid);
    const src = p.bust || p.src;
    box.innerHTML = '<img class="' + (box.getAttribute("data-hero-imgclass106") || "vnBustImg105") + '" src="' + src + '" data-bust-src="' + src + '" data-fallback-src="' + p.src + '" alt="" onload="this.classList.add(\'vnImgOk105\')" onerror="return window.__vnImgFallback105&&window.__vnImgFallback105(this)">' + badgeHtml;
  });
  const af = document.getElementById("avatarFace");
  if (af) delete af.dataset.spriteSrc;
  if (typeof updatePatch6UI === "function") updatePatch6UI();
  syncHeroArtMenu106();
}
function charAvatarHtmlInner106(id) {
  const cfg = charSpriteConfig(id), c = CHARACTER_ROSTER[id] || { name: id, color: "#3a4a7a" };
  const fb = '<span class="charAvatarFallback" style="background:' + c.color + '" aria-hidden="true">' + String(c.name || id).charAt(0) + "</span>";
  if (!cfg) return fb;
  return fb + '<img class="charAvatarThumb" src="' + cfg.src + '" alt="' + c.name + '" loading="eager" decoding="async" onload="this.previousElementSibling.style.display=\'none\'" onerror="if(!this.dataset.retry){this.dataset.retry=1;this.src=\'' + cfg.src + '?v=66\';}else{this.style.display=\'none\';}">';
}
function toggleHeroArt106(force) {
  const on = setHeroArt106(force !== undefined ? !!force : !heroArtEnabled106());
  refreshHeroArtDom106();
  return on;
}
function charAvatarHtml(id, cls) {
  const cfg = charSpriteConfig(id), c = CHARACTER_ROSTER[id] || { name: id, color: "#3a4a7a" };
  const fb = '<span class="charAvatarFallback" style="background:' + c.color + '" aria-hidden="true">' + String(c.name || id).charAt(0) + "</span>";
  if (!heroArtEnabled106() && isHeroArtId106(id))
    return '<span class="charAvatarFrame" data-avatar="' + id + '" data-hero-slot106="' + id + '" data-hero-kind106="small">' + heroProcHtml106(id, "small") + "</span>";
  if (!cfg)
    return '<span class="charAvatarFrame" data-avatar="' + id + '">' + fb + "</span>";
  return '<span class="charAvatarFrame" data-avatar="' + id + '" data-hero-slot106="' + id + '" data-hero-kind106="small">' + fb + '<img class="' + (cls || "charAvatarThumb") + '" src="' + cfg.src + '" alt="' + c.name + `" loading="eager" decoding="async" onload="this.previousElementSibling.style.display='none'" onerror="if(!this.dataset.retry){this.dataset.retry=1;this.src='` + cfg.src + `?v=66';}else{this.style.display='none';}"></span>`;
}
var NPC_HEAD_LINES = { shopItem: "歡迎光臨！藥水與水晶都備齊了，活著回來最重要。", shopEquip: "挑把順手的傢伙吧，裝備可是第二條命。", forge: "爐火正旺！把武器交給我，敲出它的極限。", squad: "攻略者，編隊與情報都在這裡——活著攻下下一層。", argo: "喲，情報可是要收費的喔。", gate: "轉移門運作正常，選擇你要前往的樓層。" };
function npcHeadHtml(kind) {
  const p = DIALOGUE_PORTRAITS[kind] || DIALOGUE_PORTRAITS[{ argo: "ARGO", admin: "ADMIN" }[kind]];
  if (!p)
    return "";
  const headSrc = p.bust || p.src; /* 10-5 希爾薇商店頭像用半身（失敗退小圖、再失敗隱藏不破圖） */
  return '<div class="npcHead"><img class="npcHeadAvatar" src="' + headSrc + '" data-fallback-src="' + p.src + '" alt=""' + (p.filter ? ' style="filter:' + p.filter + '"' : "") + ` onerror="if(this.dataset.fallbackSrc&&!this.dataset.tried){this.dataset.tried=1;this.src=this.dataset.fallbackSrc}else{this.style.display='none'}"><div><div class="npcHeadName">` + p.name + '</div><div class="npcHeadLine">「' + (NPC_HEAD_LINES[kind] || "歡迎，攻略者。") + "」</div></div></div>";
}
function openSquad() {
  if (S.player.scene !== "TOWN") {
    S.bannerColor = null;
    S.banner = "小隊編制所只能在城鎮使用（P或編隊鈕）";
    S.bannerT = 2;
    return;
  }
  const _bc = S.player.bossCleared || {}, _tf = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((f) => !_bc[f]) || 10;
  const _pc = S.player.partnerId ? CHARACTER_ROSTER[S.player.partnerId] : null;
  let h = '<div class="squadWrap1014"><div class="squadScroll1014">' + npcHeadHtml("squad") + "<h2>攻略組情報官 — 小隊編制所</h2><p>情報：" + (_bc[10] ? "前十層領主已全破，《前線攻略組英雄》！" : "下一目標第 " + _tf + " 層領主「" + BOSS_CONFIG[_tf].name + "」，血量剩 25% 進入狂暴，注意紅色預警範圍與安全區提示。") + "</p><p>隊長主控、搭檔AI自動戰鬥（普攻40%）。Q 真雙人控制權互換+連攜（冷卻10秒，硬直中不可切換），T奧義。搭檔力竭回城復活，不掉裝不陣亡。</p>";
  const _teamOk = ensureTeamState();
  if (!_teamOk)
    h += "<p>\uD83D\uDD12 " + TEAM_LOCK_TEXT + "</p>";
  h += '<div class="squadTop"><div class="squadTopCard leaderCard"><div class="role">\uD83D\uDC51 主控隊長</div><b>' + leader().name + "</b>" + (leader().badge ? '<span class="badge charBadge">' + leader().badge + "</span>" : "") + (leader().origin ? '<div class="charOrigin">' + leader().origin + "</div>" : "") + "被動：" + leader().passive + '</div><div class="squadTopCard partnerCard"><div class="role">⚔️ AI 搭檔</div><b>' + (_pc ? _pc.name : "（單人出戰）") + "</b>" + (_pc && _pc.badge ? '<span class="badge charBadge">' + _pc.badge + "</span>" : "") + (_pc && _pc.origin ? '<div class="charOrigin">' + _pc.origin + "</div>" : "<br>") + (_pc ? "被動：" + _pc.passive : "尚未編入搭檔") + "</div></div>";
  h += '<div class="squadGrid">';
  for (const id of Object.keys(CHARACTER_ROSTER)) {
    const c = CHARACTER_ROSTER[id], dead = (S.player.deadChars || []).includes(id), un = (S.player.unlockedChars || []).includes(id);
    const sel = id === S.player.leaderId ? " selLeader" : id === S.player.partnerId ? " selPartner" : "";
    const badge = id === S.player.leaderId ? '<span class="badge badgeLeader">\uD83D\uDC51 隊長</span>' : id === S.player.partnerId ? '<span class="badge badgePartner">⚔️ 搭檔</span>' : "";
    h += '<div class="charCard' + sel + '" data-char="' + id + '"' + (dead ? ' style="filter:grayscale(1);opacity:.65"' : "") + ">" + charAvatarHtml(id) + "<b>" + c.name + "</b>" + badge + (c.badge ? '<span class="badge charBadge" data-char-badge="' + id + '">' + c.badge + "</span>" : "") + (c.origin ? '<div class="charOrigin" data-char-origin="' + id + '">' + c.origin + "</div>" : "") + '<span class="charLine1056">被動：' + c.passive + '</span><span class="charLine1056 charSub1056">（' + c.passiveDesc + '）</span><span class="charLine1056">擅長' + WEAPON_TYPES[c.preferredWeapon].name + '｜奧義：' + c.ult.name + '</span><span class="charLine1056 charSub1056">冷卻' + c.ult.cd + '秒｜Switch：' + c.switchSkill.name + '</span>' + (dead ? "<br>【已陣亡】" : un ? "" : "<br>【未解鎖：" + c.unlock + "】");
    if (dead)
      h += '<button data-revive="' + id + '">\uD83D\uDC8E 高級復活水晶復活（持有 x' + (S.player.bag.REVIVE_CRYSTAL_ADVANCED || 0) + "）</button>";
    if (un && !dead)
      h += '<button data-leader="' + id + '">設為隊長</button>' + (_teamOk && (S.player.unlockedChars || []).length > 1 ? '<button data-partner="' + id + '">設為搭檔</button>' : _teamOk ? "" : "<span>\uD83D\uDD12 搭檔鎖定（F3 黑貓團後開放）</span>");
    h += "</div>";
  }
  h += '</div></div><div class="squadFoot1014"><button data-partner="">單人出戰</button><button data-close="1">離開</button></div></div>';
  showPanel(h);
  document.querySelectorAll("[data-leader]").forEach((b) => b.onclick = () => {
    if (b.dataset.leader === S.player.partnerId)
      S.player.partnerId = null;
    S.player.leaderId = b.dataset.leader;
    S.player.hp = Math.min(S.player.hp, maxHp());
    S.partner = null;
    syncPartner();
    save(true);
    openSquad();
  });
  document.querySelectorAll("[data-partner]").forEach((b) => b.onclick = () => {
    const id = b.dataset.partner || null;
    if (id && !ensureTeamState()) {
      S.bannerColor = null;
      S.banner = "\uD83D\uDD12 " + TEAM_LOCK_TEXT;
      S.bannerT = 3.5;
      return;
    }
    if (id && id === S.player.leaderId) {
      S.bannerColor = null;
      S.banner = "同一角色不能同時為隊長與搭檔";
      S.bannerT = 2;
      return;
    }
    S.player.partnerId = id;
    S.partner = null;
    S.player._partnerHp = null;
    S.player._partnerDown = false;
    syncPartner();
    save(true);
    openSquad();
  });
  document.querySelectorAll("[data-revive]").forEach((b) => b.onclick = () => {
    const id = b.dataset.revive;
    if (!(S.player.bag.REVIVE_CRYSTAL_ADVANCED > 0)) {
      S.bannerColor = "#ff7b7b";
      S.banner = "沒有高級復活水晶（希爾薇商店 200,000 Col）";
      S.bannerT = 3;
      return;
    }
    showPanel("<h2>\uD83D\uDC8E 高級復活水晶</h2><p>消耗 1 顆高級復活水晶（持有 x" + S.player.bag.REVIVE_CRYSTAL_ADVANCED + "），將已陣亡的 " + CHARACTER_ROSTER[id].name + ' 滿血復活回歸隊伍？</p><button id="reviveAdvYes">確認消耗並復活</button><button id="reviveAdvNo">取消</button>');
    document.getElementById("reviveAdvYes").onclick = () => {
      addItem("REVIVE_CRYSTAL_ADVANCED", -1);
      S.player.deadChars = (S.player.deadChars || []).filter((x) => x !== id);
      S.player.charStates = S.player.charStates || {};
      if (S.player.charStates[id])
        S.player.charStates[id].hpRatio = 1;
      S.bannerColor = "#7be495";
      S.banner = CHARACTER_ROSTER[id].name + " 已復活回歸隊伍！";
      S.bannerT = 3.5;
      logMsg("system", CHARACTER_ROSTER[id].name + " 以高級復活水晶復活");
      save(true);
      openSquad();
    };
    document.getElementById("reviveAdvNo").onclick = () => openSquad();
  });
  { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
}
function rarityOf(id) {
  return rarityOfItem(id);
}
function rarityTierOf(id) {
  return { white: "common", blue: "fine", purple: "rare", gold: "legend" }[rarityOfItem(id)] || "common";
}
var RARITY_TIER_NAME = { common: "普通", fine: "精良", rare: "稀有", legend: "傳說" };
function itemIconKind(id) {
  const it = ITEM_CONFIG[id] || {};
  if (WEAPON_TYPE_OF[id])
    return WEAPON_TYPE_OF[id].toLowerCase();
  if (["ARMOR", "OFFHAND", "HELM", "GLOVES", "BOOTS"].includes(it.slot))
    return "armor";
  if (it.slot === "ACCESSORY")
    return "accessory";
  if (/^POTION/.test(id))
    return "potion";
  if (/CRYSTAL/.test(id))
    return "crystal";
  if (/^ORE_/.test(id))
    return "ore";
  if (id === "RAGOUT_RABBIT_MEAT")
    return "meat";
  if (id === "PROTECT_STONE")
    return "crystal";
  return "material";
}
var _SVG_PATHS = {
  sword: '<path d="M6 26 L22 10 M22 10 l4-4 -1 5 M22 10 l-5 1 M9 19 l4 4 M7 25 l-2 2"/>',
  rapier: '<path d="M7 25 L25 7 M25 7 l3-3 M10 22 a4.5 4.5 0 1 0 4 4 M7 25 l-2 2"/>',
  axe: '<path d="M9 27 L23 9 M23 9 q7 1 6 8 q-5-3-9-2 M23 9 q-1-5 4-6 q1 5-4 6"/>',
  katana: '<path d="M5 27 Q18 18 27 5 M27 5 l1-2 M9 21 l3 3 M6 26 l-2 2"/>',
  armor: '<path d="M16 4 l9 3 v8 q0 9-9 13 q-9-4-9-13 V7 Z M16 9 v13"/>',
  accessory: '<circle cx="16" cy="19" r="8"/><path d="M11 11 L16 4 L21 11 L16 14 Z"/>',
  potion: '<path d="M13 5 h6 M14 5 v6 l-5 8 a7 7 0 0 0 14 0 l-5-8 V5 M10 20 q6-3 12 0"/>',
  crystal: '<path d="M16 3 L25 13 L16 29 L7 13 Z M7 13 h18 M16 3 l-4 10 4 16 4-16"/>',
  ore: '<path d="M6 24 L11 10 L21 7 L27 17 L23 25 Z M11 10 l6 7 10 0 M17 17 l-2 8"/>',
  meat: '<path d="M10 22 a8 8 0 1 1 9-11 l6 6 M25 17 l3 3 M28 20 a2.5 2.5 0 1 1-3-3"/>',
  material: '<path d="M9 12 q7-6 14 0 l2 14 q-9 4-18 0 Z M9 12 q7 4 14 0"/>'
};
function itemIconHtml(id) {
  const tier = rarityTierOf(id), kind = itemIconKind(id);
  const _ic = typeof ASSET_CONFIG !== "undefined" && ASSET_CONFIG.ITEM_ICONS ? ASSET_CONFIG.ITEM_ICONS[id] : null;
  if (_ic)
    return '<span class="itemIcon rarity-' + tier + '" title="' + RARITY_TIER_NAME[tier] + '" aria-hidden="true"><img class="itemIconImg" src="./assets/items/' + _ic + '.webp" alt="" onerror="this.remove()"></span>';
  return '<span class="itemIcon rarity-' + tier + '" title="' + RARITY_TIER_NAME[tier] + '" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (_SVG_PATHS[kind] || _SVG_PATHS.material) + "</svg></span>";
}
var _logSeen = {};
var chatFilter = { npc: true, monster: true, system: true };
var chatRows = 6, chatDocked = false, _chatDockSig = ""; /* 10-3-1 */
var questExpanded = false; /* 10-3-7 任務欄預設收合為左側「<」鈕 */
var hudCollapsed = typeof matchMedia === "function" && matchMedia("(max-width:560px) and (orientation:portrait)").matches; /* 10-3-8R 手機直立頭像卡預設上收僅留血條 */
function logMsg(kind, text) {
  const _fk = kind === "drop" ? "system" : kind;
  if (kind !== "player" && kind !== "gm" && chatFilter[_fk] === false)
    return;
  const now = Date.now(), key = kind + "|" + text;
  if (kind !== "player" && kind !== "gm" && _logSeen[key] && now - _logSeen[key] < 4000)
    return;
  _logSeen[key] = now;
  const box = document.getElementById("chatLines");
  if (!box)
    return;
  const div = document.createElement("div");
  div.className = "log-" + kind;
  div.textContent = ({ npc: "[NPC] ", monster: "[怪物/領主] ", system: "[系統] ", drop: "[掉落] ", player: "[玩家] ", gm: "[GM] " }[kind] || "") + text;
  box.appendChild(div);
  while (box.children.length > 50)
    box.removeChild(box.firstChild);
  if (Object.keys(_logSeen).length > 200) {
    for (const k in _logSeen)
      if (now - _logSeen[k] > 4000)
        delete _logSeen[k];
  }
  box.scrollTop = box.scrollHeight;
  if (typeof S !== "undefined" && S && !S.isChatExpanded) { const _fd = document.getElementById("chatFabDot"); if (_fd) _fd.style.display = "block"; } /* 10-3-7 收合時未讀紅點 */
}
function questText() {
  const bc = S.player.bossCleared || {};
  const sceneName = { TOWN: "城鎮", FIELD: "野外", LABYRINTH: "迷宮", BOSS: "領主房" }[S.player.scene] || S.player.scene;
  let main;
  ensureQuestState();
  const _tut = tutorialQ0Text();
  if (_tut)
    main = _tut;
  const q = currentQuest();
  const qst = q ? S.player.mainQuests[q.floor].state : null;
  if (_tut) {} else if (q && qst === "available")
    main = q.floor === INITIAL_QUEST_GUIDE.floor ? INITIAL_QUEST_GUIDE.text : "【主線導引】尋找「" + q.npcName + "」接取第 " + q.floor + " 層任務";
  else if (q && qst === "active")
    main = "【主線】《" + q.title + "》" + questStepText(q);
  else if (q && qst === "ready")
    main = "【主線】《" + q.title + "》目標完成，回去找「" + (q.returnName || q.npcName) + "」回報領獎";
  else {
    const tf = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((f) => !bc[f]);
    if (!tf)
      main = "【前十層全破】《前線攻略組英雄》自由探索、打寶強化或重刷領主";
    else
      main = "【第 " + tf + " 層目標】擊敗" + BOSS_CONFIG[tf].name + " → " + (tf < 10 ? "挑戰迷宮領主、解鎖第 " + (tf + 1) + " 層" : "完成前十層攻略、獲得《前線攻略組英雄》稱號");
  }
  return "<b>任務追蹤</b> " + main + '<br><span style="color:#ffd76a">\uD83E\uDDED 點擊此面板自動尋路（再點取消）</span><br>目前：第 ' + S.player.floor + " 層・" + sceneName + "・累計擊殺 " + (S.player.kills || 0) + "・已解鎖至第 " + S.player.unlocked + " 層";
}
function nearInteractable() {
  if (S.player.dead || S.paused)
    return false;
  for (const p of S.map.props) {
    const _gate1044 = p.kind === "lab" || p.kind === "field" || p.kind === "portal"; /* 10-4-6 B2：傳送門 2.9 格 360 度免視線，與 interact 同步 */
    if (dist(S.player, p) < (p.kind === "portal" ? 2.9 : _gate1044 ? 2.6 : p.kind === "questSilica" || p.kind === "storyRapier" ? 2.2 : 1.6) && (_gate1044 || hasLOS(S.player, p)))
      return true;
  }
  if (S.map.chest && !S.map.chest.opened && dist(S.player, S.map.chest) < 1.4)
    return true;
  if (S.map.bossDoor && dist(S.player, S.map.bossDoor) < 1.6)
    return true;
  return false;
}
var npcLines = {};
var _uiCache = {};
function _setText(id, v) {
  if (_uiCache[id] !== v) {
    _uiCache[id] = v;
    const el = document.getElementById(id);
    if (el)
      el.textContent = v;
  }
}
function barName1062(charId) { /* 10-6-2 血條名字：原創新手=玩家自訂名（照現行資料不寫死），其餘=主角名；Switch 後 leaderId/partner.id 互換，名字自然跟著換 */
  if (!charId) return "";
  if (charId === "NOVICE") return S.player.playerName || CHARACTER_ROSTER.NOVICE.name;
  return (CHARACTER_ROSTER[charId] || {}).name || charId;
}
function updatePatch6UI() {
  document.body.classList.toggle("guideOn1044", !!S.guideActive); /* 10-4-4 導覽期間顯示觸控輪盤供高亮 */
  { /* 10-4-4 存檔鎖定視覺與場景/死亡狀態同步（僅變化時重算） */
    const _sig1044 = S.player.scene + "|" + (S.player.dead ? 1 : 0);
    if (S._lockSig1044 !== _sig1044) { S._lockSig1044 = _sig1044; if (typeof syncSaoMenuLocks === "function") syncSaoMenuLocks(); }
  }
  if (typeof syncChatDock === "function") syncChatDock(); /* 10-3-1 城鎮判定/離城自動縮回 */
  const p = clamp(S.player.hp / maxHp(), 0, 1);
  const fill = document.getElementById("hpFill");
  if (fill) {
    fill.style.width = p * 100 + "%";
    fill.style.background = hpColor(p);
  }
  const ef = document.getElementById("expFill");
  if (ef)
    ef.style.width = clamp(S.player.exp / (500 * S.player.level), 0, 1) * 100 + "%";
  {
    const _af = document.getElementById("avatarFace"), _acfg = charSpriteConfig(S.player.leaderId);
    if (_af) {
      if (!heroArtEnabled106()) { /* 10-6 HUD 小頭像程式繪製 */
        const _akey = S.player.leaderId + "|proc106";
        if (_af.dataset.spriteSrc !== _akey) { _af.dataset.spriteSrc = _akey; _af.innerHTML = heroProcHtml106(S.player.leaderId, "small"); }
      } else if (_acfg) {
        const _akey = S.player.leaderId + "|" + _acfg.src;
        if (_af.dataset.spriteSrc !== _akey) {
          _af.dataset.spriteSrc = _akey;
          _af.innerHTML = '<img class="hudAvatarThumb" src="' + _acfg.src + '" alt=""' + (_acfg.tint ? ' style="filter:' + _acfg.tint + '" data-tint="1"' : "") + ` onerror="this.parentNode.textContent='` + String(leader().name).charAt(0) + `'">`;
        }
      } else {
        if (_af.dataset.spriteSrc) {
          delete _af.dataset.spriteSrc;
          _af.textContent = "";
        }
        _setText("avatarFace", (S.player.playerName || leader().name || "新").charAt(0));
      }
    }
  }
  _setText("hudName", (S.player.title ? "《" + S.player.title + "》" : "") + (S.player.playerName || "無名攻略者") + "・" + leader().name + " Lv" + S.player.level + (S.player.poison > 0 ? "  ☠中毒" : "") + (S.player.slowT > 0 ? "  ❄減速" : "") + (S.godMode ? "  \uD83D\uDEE1️無敵" : ""));
  _setText("hpName1062", barName1062(S.player.leaderId)); /* 10-6-2 隊長名字寫在血條上（左名） */
  _setText("hpNum1062", "HP " + Math.ceil(S.player.hp) + "/" + maxHp()); /* 右 HP 數字，與名字並存不互蓋 */
  { /* 10-5-17：隊長（上方 #hpBarWrap 短條）＋搭檔左側直排短條；無搭檔只顯示隊長 */
    const _pb1017 = document.getElementById("partnerBar1017");
    if (_pb1017) {
      if (S.partner) {
        _pb1017.hidden = false;
        const _pmax1017 = partnerMaxHp(), _pp1017 = clamp(S.partner.hp / _pmax1017, 0, 1);
        const _swOk1017 = (S.player.switchCd || 0) <= 0 && !S.partner.down && S.player.scene !== "TOWN" && !S.player.dead && S.player.stun <= 0 && S.player.state === "idle" && !S.paused && walkable(S.partner.x, S.partner.y) && walkable(S.player.x, S.player.y) && hasLOS(S.player, S.partner);
        _setText("partnerName1062", barName1062(S.partner.id)); /* 10-6-2 搭檔名字寫在血條上（左名） */
        _setText("partnerNum1062", "HP " + Math.ceil(S.partner.hp) + "/" + _pmax1017);
        _setText("partnerLabel1017", S.partner.down ? "力竭" : _swOk1017 ? "SW READY" : (S.player.switchCd || 0) > 0 ? "SW " + S.player.switchCd.toFixed(0) + "s" : ""); /* SW 狀態保留條下小字 */
        const _pf1017 = document.getElementById("partnerFill1017");
        if (_pf1017) { _pf1017.style.width = _pp1017 * 100 + "%"; _pf1017.style.background = S.partner.down ? "#888" : hpColor(_pp1017); }
      } else _pb1017.hidden = true;
    }
    /* 10-5-17：首領房小地圖關閉、王血條右側多段（hpBars 有幾條放幾條，雙子每單位各一組） */
    document.body.classList.toggle("bossRoom1017", S.player.scene === "BOSS");
    const _bb1017 = document.getElementById("bossBars1017");
    if (_bb1017) {
      const _bosses1017 = S.player.scene === "BOSS" ? S.monsters.filter((m) => m.isBoss && m.hp > 0).slice(0, 2) : [];
      const _sig1017 = _bosses1017.map((b) => b.cfg.name + ":" + Math.ceil(b.hp) + "/" + b.cfg.stats.maxHp + ":" + (b.cfg.hpBars || 3) + ":" + (b._twinReviveT > 0 ? b._twinReviveT.toFixed(1) : "")).join("|");
      if (_uiCache.bossBars1017 !== _sig1017) {
        _uiCache.bossBars1017 = _sig1017;
        _bb1017.hidden = !_bosses1017.length;
        _bb1017.innerHTML = _bosses1017.map((b) => {
          const _n1017 = b.cfg.hpBars || 3, _rem1017 = clamp(b.hp / b.cfg.stats.maxHp, 0, 1) * _n1017;
          let _segs1017 = "";
          for (let _i1017 = 0; _i1017 < _n1017; _i1017++) { /* 上段先耗：段 i 填充 = clamp(rem-(n-1-i),0,1) */
            const _f1017 = clamp(_rem1017 - (_n1017 - 1 - _i1017), 0, 1);
            _segs1017 += '<div class="bossSeg1017"><div class="bossSegFill1017" style="width:' + (_f1017 * 100) + '%"></div></div>';
          }
          return '<div class="bossUnit1017" data-boss="' + b.cfg.name + '" data-bars="' + _n1017 + '"><div class="bossName1017">' + b.cfg.name + " x" + Math.ceil(_rem1017) + "條 " + Math.ceil(b.hp) + "/" + b.cfg.stats.maxHp + (b._twinReviveT > 0 ? " ⚠雙子復活 " + b._twinReviveT.toFixed(1) + "s" : "") + "</div>" + _segs1017 + "</div>";
        }).join("");
      }
    }
  }
  _setText("hudSub", "第 " + S.player.floor + " 層・" + { TOWN: "城鎮", FIELD: "野外", LABYRINTH: "迷宮", BOSS: "領主房" }[S.player.scene] + "・Col " + S.player.col + "・EXP " + S.player.exp + "/" + 500 * S.player.level);
  { /* 10-6-7 HUD 收合樣板：名字左、血條右、SAFE AREA/EQUIPPED 行、HP/LV、搭檔小列（Switch 後 leaderId/partner 互換名字自然更新） */
    if (document.getElementById("hudMini1067")) {
      _setText("hudMiniName1067", barName1062(S.player.leaderId));
      const _mf1067 = document.getElementById("hudMiniFill1067");
      if (_mf1067) _mf1067.style.width = (p * 100) + "%";
      const _place1067 = String((LOCATION_NAMES[S.player.scene] && LOCATION_NAMES[S.player.scene][S.player.floor]) || (FLOOR_CONFIG[S.player.floor] ? FLOOR_CONFIG[S.player.floor].name : S.player.scene)).replace(/（.*）$/, "");
      const _wpn1067 = (ITEM_CONFIG[S.player.equip && S.player.equip.WEAPON] || {}).name || "未裝備";
      _setText("hudMiniSub1067", (S.player.scene === "TOWN" ? "◆ SAFE AREA・" : "◆ ") + _place1067 + "    EQUIPPED・" + _wpn1067);
      _setText("hudMiniHp1067", "HP " + Math.ceil(S.player.hp) + "/" + maxHp() + "  LV:" + S.player.level);
      const _mp1067 = document.getElementById("hudMiniPartner1067");
      if (_mp1067) {
        if (S.partner) {
          _mp1067.hidden = false;
          _setText("hudMiniPartnerName1067", barName1062(S.partner.id));
          const _pm1067 = partnerMaxHp();
          const _mpf1067 = document.getElementById("hudMiniPartnerFill1067");
          if (_mpf1067) _mpf1067.style.width = (clamp(S.partner.hp / _pm1067, 0, 1) * 100) + "%";
          _setText("hudMiniPartnerHp1067", "HP " + Math.ceil(S.partner.hp) + "/" + _pm1067);
        } else _mp1067.hidden = true;
      }
    }
  }
  const dot = document.getElementById("freeDot");
  if (dot) {
    const fp = S.player.freePoints || 0;
    dot.style.display = fp > 0 ? "block" : "none";
    if (fp > 0)
      _setText("freeDot", String(fp));
    const md = document.getElementById("menuDot");
    if (md)
      md.style.display = fp > 0 ? "block" : "none";
    const mds = document.getElementById("menuDotSub");
    if (mds)
      mds.style.display = fp > 0 ? "block" : "none";
  }
  const qp = document.getElementById("questPanel");
  const qt = questText();
  if (qp && _uiCache.quest !== qt) {
    _uiCache.quest = qt;
    qp.innerHTML = qt;
  }
  updateItemBarCounts1063(); syncEquipUpgradeDots1064(); /* 10-6-4 紅點（400ms節流）／10-6-3 依快捷列格位更新數量/藥水冷卻 */
  const ib = document.querySelector("#combat button[data-act=interact]");
  if (ib)
    ib.classList.toggle("ready", nearInteractable());
  document.body.classList.toggle("inCombat109", S.player.scene !== "TOWN" && !S.player.dead); /* 10-5-9 戰鬥場景底部系統鈕低干擾 */
  document.body.classList.toggle("inTown1010", S.player.scene === "TOWN"); /* 10-5-10 城鎮防疊情境標記 */
  {
    const _wt = weaponType(), _sig = S.player.leaderId + "|" + _wt.name + "|" + leader().ult.name;
    if (_uiCache.skillSig !== _sig) {
      _uiCache.skillSig = _sig;
      const setBtn = (act, top, name) => { /* 10-5-9 菱形內部回正層，手機隱藏快捷鍵字樣 */
        document.querySelectorAll("button[data-act=" + act + "]").forEach((b) => {
          b.innerHTML = '<span class="diaInner109"><span class="diaTop109">' + top + '</span><span class="diaName109">' + name + "</span></span>";
          b.title = top + " " + name;
        });
      };
      setBtn("sonic", "技能1", _wt.skill1.name);
      setBtn("skill2", "技能2", _wt.skill2.name);
      setBtn("ult", "奧義", leader().ult.name);
    }
  }
  if (S.banner && S.bannerT > 0 && S.banner !== S._lastBannerLogged) {
    S._lastBannerLogged = S.banner;
    logMsg(/雜燴兔|警告|狂暴/.test(S.banner) ? "monster" : "system", S.banner);
  }
  if (S.bannerT <= 0)
    S._lastBannerLogged = "";
  for (const _n of NPC_CONFIG.TOWN_NPCS)
    npcLines[_n.kind] = _n.name + "：" + _n.greeting;
  npcLines.storyRapier = "受困的閃光細劍使：救命……先清光周圍的怪物！";
  npcLines.questSilica = "馴獸使少女：小龍受傷了，幫幫我……";
  npcLines.storyAxe = "莉茲貝特：暗影刺客太快了，幫我一把！";
  npcLines.storyElf = "幸：水都的運河很安靜，我們一起走吧。";
  npcLines.questBlack = "黑衣劍士：跟緊我的劍。";
  npcLines.questElf9 = "幸：前面的路，我們一起走。";
  for (const pr of S.map.props) {
    if (npcLines[pr.kind] && dist(S.player, pr) < 2.4 && hasLOS(S.player, pr)) {
      const now = Date.now();
      if (!S._npcLogAt[pr.kind] || now - S._npcLogAt[pr.kind] > 20000) {
        S._npcLogAt[pr.kind] = now;
        logMsg("npc", npcLines[pr.kind]);
      }
      break;
    }
  }
}
/* 10-5 獨立紅色商店視窗：z-index45 分層於對話面板(40)之上、確認(80)/Toast(90)之下；
   對話進行中點「開啟商店」跳出，不擠 A/B 立繪，關閉回對話（paused 維持）。 */
function shopWindowEl105() {
  let el = document.getElementById("shopWindow105");
  if (!el) {
    el = document.createElement("div");
    el.id = "shopWindow105";
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "商店");
    el.innerHTML = '<div class="shopWin105Card"><button type="button" class="shopWin105Close" aria-label="關閉商店">✕</button><div class="shopWin105Body"></div></div>';
    document.body.appendChild(el);
    el.querySelector(".shopWin105Close").onclick = () => closeShopWindow105();
    el.addEventListener("click", (e) => {
      if (e.target === el)
        closeShopWindow105();
    });
  }
  return el;
}
function isShopHtml105(html) {
  return /data-tab="(itemBuy|equipBuy|alchemy|sell)"/.test(html || "");
}
function shopWindowOpen105() {
  const el = document.getElementById("shopWindow105");
  return !!(el && !el.hidden);
}
function openShopWindow105(html) {
  const el = shopWindowEl105(), body = el.querySelector(".shopWin105Body");
  body.innerHTML = html;
  el.hidden = false;
  el.classList.add("open105");
  S.paused = true;
  body.scrollTop = 0;
  const card = el.querySelector(".shopWin105Card");
  if (card)
    card.scrollTop = 0;
  syncDlgTouch1051(); /* 10-5-1 紅色商店開啟期間觸控鍵盤暫時收合 */
  return true;
}
function closeShopWindow105() {
  const el = document.getElementById("shopWindow105");
  if (el) {
    el.hidden = true;
    el.classList.remove("open105");
    const body = el.querySelector(".shopWin105Body");
    if (body)
      body.innerHTML = "";
  }
  syncDlgTouch1051(); /* 10-5-1 商店關閉：仍在對話則維持收合、對話已關則恢復 */
  return true;
}
function sylviWink105() { /* 10-5 希爾薇成交切 wink（A槽＋商店頭像，1.8秒回 idle） */
  try {
    const aImg = document.querySelector('img[data-bust-key="sylvi"]');
    if (!aImg)
      return false;
    const wink = "./assets/busts/bust_sylvi_wink.webp", idle = "./assets/busts/bust_sylvi_idle.webp";
    aImg.classList.add("vnImgOk105");
    aImg.src = wink; /* 10-5-1 wink 切換不閃名稱保底 */
    const head = document.querySelector("#shopWindow105 .npcHeadAvatar");
    if (head)
      head.src = wink;
    if (S._sylviWinkTimer105)
      clearTimeout(S._sylviWinkTimer105);
    S._sylviWinkTimer105 = setTimeout(() => {
      const cur = document.querySelector('img[data-bust-key="sylvi"]');
      if (cur && String(cur.src).includes("bust_sylvi_wink"))
        cur.src = idle;
      const curHead = document.querySelector("#shopWindow105 .npcHeadAvatar");
      if (curHead && String(curHead.src).includes("bust_sylvi_wink"))
        curHead.src = idle;
    }, 1800);
    return true;
  } catch (e) {
    return false;
  }
}

/* ===== 10-6-7 Information 對話模板（董事長圖4）=====
   白標題條＋淺灰內容區＋白底按鈕列；選中按鈕藍色膠囊，←/→（及 hover/點選）切換、藍色跟著跑，Enter 確認、Esc 取消（有取消鈕時）。
   套用：返回 LINK 確認（main.js）、入場歡迎回來/角色建立、一般確認框（__saoConfirm）、
   面板型確認（高樓層傳送警告/兔肉/高級復活水晶，showPanel 偵測裝飾）。
   VN 立繪對話/Congratulations 結算/商店購買結構不同，維持原流程（選項膠囊化見 CSS），DV 註明判讀。 */
function bindInfo1067(container, buttons, defaultIdx) {
  const btns = (buttons || []).filter((b) => b && !b.disabled);
  if (!container || !btns.length) return null;
  let idx = Math.max(0, Math.min(btns.length - 1, defaultIdx || 0));
  const paint = () => btns.forEach((b, i) => {
    b.classList.toggle("saoInfoSel1067", i === idx);
    b.setAttribute("aria-selected", String(i === idx));
  });
  btns.forEach((b, i) => {
    b.classList.add("saoInfoBtn1067");
    b.addEventListener("mouseenter", () => { idx = i; paint(); });
    b.addEventListener("focus", () => { idx = i; paint(); });
    b.addEventListener("click", () => { idx = i; paint(); });
  });
  paint();
  const stack = (window.__saoInfoStack1067 = window.__saoInfoStack1067 || []);
  const token = { container, btns };
  stack.push(token);
  const alive = () => container.isConnected && btns.some((b) => b.isConnected) && container.getClientRects().length > 0;
  const onKey = (e) => {
    while (stack.length && !(stack[stack.length - 1].container.isConnected && stack[stack.length - 1].btns.some((b) => b.isConnected) && stack[stack.length - 1].container.getClientRects().length > 0)) stack.pop();
    if (!alive()) { cleanup(); return; }
    if (stack[stack.length - 1] !== token) return; /* 只最上層模板吃方向鍵（確認框疊在歡迎回來上時） */
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Enter" && e.key !== "Escape") return;
    /* 輸入框打字時不攔截（角色建立代號輸入） */
    const ae = document.activeElement;
    if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.tagName === "SELECT")) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (e.key === "ArrowLeft") { idx = (idx - 1 + btns.length) % btns.length; paint(); }
    else if (e.key === "ArrowRight") { idx = (idx + 1) % btns.length; paint(); }
    else if (e.key === "Enter") { const b = btns[idx]; if (b && b.isConnected) b.click(); }
    else if (e.key === "Escape") {
      const cancel = btns.find((b) => /取消|留在原地|關閉/.test(b.textContent || ""));
      if (cancel && cancel.isConnected) cancel.click();
    }
  };
  const cleanup = () => { document.removeEventListener("keydown", onKey, true); const i = stack.indexOf(token); if (i >= 0) stack.splice(i, 1); };
  document.addEventListener("keydown", onKey, true);
  return { paint, cleanup, get index() { return idx; } };
}
function decorateInfoPanel1067(panel) {
  /* 面板型確認框裝飾成 Information 模板：h2=白標題條、p=灰內容、按鈕併入白底按鈕列 */
  if (!panel) return false;
  const yes = panel.querySelector("#gateWarnYes,#eatMeat,#reviveAdvYes");
  if (!yes) return false;
  panel.classList.add("saoInfoPanel1067");
  const h2 = panel.querySelector("h2");
  if (h2) { h2.classList.add("saoInfoTitle1067"); if (!/^Information/.test(h2.textContent)) h2.dataset.origTitle1067 = h2.textContent; }
  panel.querySelectorAll(":scope > p").forEach((p) => p.classList.add("saoInfoBody1067"));
  let row = panel.querySelector(".saoInfoBtnRow1067");
  if (!row) {
    row = document.createElement("div"); row.className = "saoInfoBtnRow1067";
    const btns = Array.from(panel.querySelectorAll(":scope > button"));
    btns.forEach((b) => row.appendChild(b));
    panel.appendChild(row);
  }
  const btns = Array.from(row.querySelectorAll("button"));
  /* 預設選取消（安全），左右切換藍色跟跑 */
  const cancelIdx = btns.findIndex((b) => /取消|留在原地/.test(b.textContent || ""));
  bindInfo1067(panel, btns, cancelIdx >= 0 ? cancelIdx : 0);
  return true;
}
function showPanel(html) {
  S._panelSeq = (S._panelSeq || 0) + 1;
  S.paused = true;
  const _pn0 = document.getElementById("panel");
  if (isShopHtml105(html) && _pn0 && _pn0.querySelector(".vnStage")) {
    openShopWindow105(html); /* 10-5：對話中開啟商店→紅色獨立視窗，不覆蓋 A/B 立繪 */
    return;
  }
  closeShopWindow105();
  const o = document.getElementById("overlay");
  o.style.display = "flex";
  const _pn = document.getElementById("panel");
  _pn.innerHTML = html;
  _pn.classList.toggle("storyCenter", html.includes("storyModal"));
  vnImgSweep1051(_pn); /* 10-5-1 對話半身圖保底掃描（A希爾薇/B桐人亞絲娜） */
  syncDlgTouch1051(); /* 10-5-1 對話/商店開啟期間觸控鍵盤暫時收合防擋 */
  decorateInfoPanel1067(_pn); /* 10-6-7 面板型確認框套 Information 模板 */
}
function closePanel() {
  VN_STATE.advanceFn = null;
  if (S.player.dead && S._deathPanelShown)
    return;
  closeShopWindow105();
  S.paused = false;
  document.getElementById("overlay").style.display = "none";
  syncDlgTouch1051(); /* 10-5-1 對話關閉後觸控鍵盤恢復顯示（依手動偏好） */
}
var _shopSel = {};
/* ===== 10-6-6 道具商店數量選擇（董事長指令）=====
   範圍：道具商店「購買」分頁的消耗品（無 slot）每個可買物品在詳情區有 －／數量／＋；
   武具商店裝備為單件自動裝備、鍛造為強化/拆解、煉金為固定配方，皆不適用數量（維持原流程）。
   數量下限 1、上限 min(99, floor(持有Col/單價))；即時總價與買後餘額/不足提示；
   買不起/未解鎖時確認購買 disabled 且不扣款不入帳；關閉重開（及切換物品/購買後重繪）重置 1。 */
var _shopQty1066 = 1;
function shopQtyMax1066(it) { return Math.max(0, Math.min(99, Math.floor(S.player.col / Math.max(1, it.price)))); }
function shopQtyState1066(cfg, id) {
  const it = ITEM_CONFIG[id], e = cfg.itemsForSale.find((x) => x.itemId === id);
  const locked = !!(e && S.player.unlocked < e.unlockFloor), equipped = !!(it.slot && S.player.equip[it.slot] === id);
  const max = shopQtyMax1066(it);
  if (max >= 1) _shopQty1066 = Math.max(1, Math.min(max, _shopQty1066));
  else _shopQty1066 = 1;
  const total = it.price * _shopQty1066, afford = S.player.col >= total;
  return { it, locked, equipped, max, qty: _shopQty1066, total, afford, canBuy: !locked && !equipped && afford };
}
function shopDetailHtml(cfg, id) {
  const it = ITEM_CONFIG[id];
  if (!it)
    return "";
  const e = cfg.itemsForSale.find((x) => x.itemId === id), locked = e && S.player.unlocked < e.unlockFloor;
  const equipped = it.slot && S.player.equip[it.slot] === id;
  const useQty1066 = cfg.shopId === "ITEM_SHOP" && !it.slot; /* 10-6-6 僅道具商店消耗品 */
  const st1066 = useQty1066 ? shopQtyState1066(cfg, id) : null;
  const qty1066 = st1066 ? st1066.qty : 1, total1066 = it.price * qty1066, afford = S.player.col >= total1066;
  const canBuy = !locked && !equipped && afford;
  let h = '<div class="shopDetail"><div class="shopDetailName">' + itemIconHtml(id) + "<b>" + it.name + "</b>" + (isUpgradeEquip(id) ? ' <span class="upArrow">⬆</span>' : "") + "</div>";
  h += "<p>" + itemDesc(id) + "</p><p>持有 x" + (S.player.bag[id] || 0) + (equipped ? "（已裝備）" : "") + "／單價 " + it.price + " Col（持有 " + S.player.col + " Col）" + (locked ? "／第 " + e.unlockFloor + " 層解鎖" : "") + "</p>";
  if (useQty1066) {
    h += '<div class="shopQty1066" data-shop-qty="' + id + '"><span class="shopQtyLabel1066">數量</span>'
      + '<button type="button" data-qty-minus="' + id + '" aria-label="減少數量"' + (qty1066 <= 1 || locked ? " disabled" : "") + ">－</button>"
      + '<span class="shopQtyVal1066" data-qty-val aria-live="polite">' + qty1066 + "</span>"
      + '<button type="button" data-qty-plus="' + id + '" aria-label="增加數量"' + (qty1066 >= st1066.max || locked ? " disabled" : "") + ">＋</button>"
      + '<span class="shopQtyMax1066">上限 ' + st1066.max + "（99 與可負擔取小）</span></div>";
    h += '<p class="shopQtyTotal1066" data-qty-total>總價 ' + total1066 + " Col（" + it.price + " x " + qty1066 + "）／" + (afford ? "買後餘額 " + (S.player.col - total1066) + " Col" : "柯爾不足，還差 " + (total1066 - S.player.col) + " Col") + "</p>";
  }
  h += '<button data-confirm-buy="' + id + '" data-buy-qty="' + qty1066 + '"' + (canBuy ? "" : ' disabled class="buyGrey"') + ">\uD83D\uDCB0確認購買" + (useQty1066 ? " x" + qty1066 : "") + "（" + total1066 + " Col）" + (!afford ? "（柯爾不足）" : equipped ? "（已裝備）" : locked ? "（未解鎖）" : "") + "</button></div>";
  return h;
}
function shopStockHtml(cfg, after) {
  let h = "";
  const sel = _shopSel[cfg.shopId] && cfg.itemsForSale.some((e) => e.itemId === _shopSel[cfg.shopId]) ? _shopSel[cfg.shopId] : cfg.itemsForSale[0].itemId;
  _shopSel[cfg.shopId] = sel;
  for (const e of cfg.itemsForSale) {
    const it = ITEM_CONFIG[e.itemId], locked = S.player.unlocked < e.unlockFloor, equipped = it.slot && S.player.equip[it.slot] === e.itemId;
    h += '<button data-select="' + e.itemId + '" data-shop="' + cfg.shopId + '" class="' + (e.itemId === sel ? "shopSel" : "") + '"' + (locked ? ' style="opacity:.55"' : "") + ">" + itemIconHtml(e.itemId) + it.name + (isUpgradeEquip(e.itemId) ? ' <span class="upArrow">⬆</span>' : "") + (equipped ? "（已裝備）" : locked ? "（第 " + e.unlockFloor + " 層解鎖）" : "") + " — " + it.price + " Col" + (it.atk ? "（ATK " + it.atk + "）" : "") + (it.def ? "（DEF " + it.def + "）" : "") + (S.player.bag[e.itemId] ? " 持有 x" + S.player.bag[e.itemId] : "") + "</button>";
  }
  h += shopDetailHtml(cfg, sel);
  return h;
}
function bindShopButtons(after) {
  const _root105 = shopWindowOpen105() ? document.getElementById("shopWindow105") : document; /* 10-5 商店視窗內按鈕只綁視窗範圍 */
  _root105.querySelectorAll("[data-select]").forEach((b) => b.onclick = () => {
    _shopSel[b.dataset.shop] = b.dataset.select;
    _shopQty1066 = 1; /* 10-6-6 切換物品數量重置 */
    if (after)
      after();
  });
  _root105.querySelectorAll("[data-qty-plus],[data-qty-minus]").forEach((b) => b.onclick = () => {
    const _id1066 = b.dataset.qtyPlus || b.dataset.qtyMinus, _cfg1066 = SHOP_CONFIG.ITEM_SHOP;
    const _st0 = shopQtyState1066(_cfg1066, _id1066);
    _shopQty1066 = Math.max(1, Math.min(Math.max(1, _st0.max), _shopQty1066 + (b.dataset.qtyPlus ? 1 : -1)));
    const st = shopQtyState1066(_cfg1066, _id1066), root = b.closest(".shopDetail") || _root105;
    const val = root.querySelector("[data-qty-val]"), tot = root.querySelector("[data-qty-total]"), buy = root.querySelector("[data-confirm-buy]");
    const minus = root.querySelector("[data-qty-minus]"), plus = root.querySelector("[data-qty-plus]");
    if (val) val.textContent = String(st.qty);
    if (tot) tot.textContent = "總價 " + st.total + " Col（" + st.it.price + " x " + st.qty + "）／" + (st.afford ? "買後餘額 " + (S.player.col - st.total) + " Col" : "柯爾不足，還差 " + (st.total - S.player.col) + " Col");
    if (minus) minus.disabled = st.qty <= 1 || st.locked;
    if (plus) plus.disabled = st.qty >= st.max || st.locked;
    if (buy) { buy.dataset.buyQty = String(st.qty); buy.disabled = !st.canBuy; buy.classList.toggle("buyGrey", !st.canBuy);
      buy.textContent = "\uD83D\uDCB0確認購買 x" + st.qty + "（" + st.total + " Col）" + (!st.afford ? "（柯爾不足）" : st.locked ? "（未解鎖）" : ""); }
  });
  _root105.querySelectorAll("[data-confirm-buy]").forEach((b) => b.onclick = () => {
    if (b.disabled)
      return;
    b.disabled = true;
    buyItem(b.dataset.confirmBuy, after, Math.max(1, parseInt(b.dataset.buyQty || "1", 10) || 1)); /* 10-6-6 一次扣總價入帳數量 */
  });
  _root105.querySelectorAll("[data-sell]").forEach((b) => b.onclick = () => sellItem(b.dataset.sell, after));
  _root105.querySelectorAll("[data-alchemy]").forEach((b) => b.onclick = () => alchemy(+b.dataset.alchemy));
  _root105.querySelectorAll("[data-salvage]").forEach((b) => b.onclick = () => salvageEquip(b.dataset.salvage));
  _root105.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => {
    const tb = b.dataset.tab;
    if (tb === "itemBuy")
      openItemShop("buy");
    else if (tb === "alchemy")
      openItemShop("alchemy");
    else if (tb === "equipBuy")
      openEquipShop("buy");
    else if (tb === "sell")
      openEquipShop("sell");
    else if (tb === "upgrade")
      openForge("upgrade");
    else if (tb === "salvage")
      openForge("salvage");
  });
  const c = _root105.querySelector("[data-close]");
  if (c)
    c.onclick = shopWindowOpen105() ? () => closeShopWindow105() : closePanel; /* 10-5 紅窗離開只關商店回對話 */
}
function openItemShop(tab) {
  _shopQty1066 = 1; /* 10-6-6 關閉重開/切分頁/購買後重繪數量重置 1 */
  tab = tab || "buy";
  const cfg = SHOP_CONFIG.ITEM_SHOP;
  let h = npcHeadHtml("shopItem") + "<h2>" + cfg.npc + " — " + cfg.name + "（持有 " + S.player.col + ' Col）</h2><button data-tab="itemBuy">購買</button><button data-tab="alchemy">素材煉金</button>';
  if (tab === "buy")
    h += shopStockHtml(cfg);
  else
    for (let i = 0;i < cfg.alchemyRecipes.length; i++) {
      const r = cfg.alchemyRecipes[i];
      h += '<button data-alchemy="' + i + '">' + itemIconHtml(r.outputItemId) + "煉金：" + ITEM_CONFIG[r.reqMat].name + " x" + r.reqCount + "（持有 " + (S.player.bag[r.reqMat] || 0) + "）+ " + r.colCost + " Col → " + ITEM_CONFIG[r.outputItemId].name + " x" + r.outputCount + "</button>";
    }
  h += '<button data-close="1">離開</button>';
  showPanel(h);
  bindShopButtons(() => openItemShop(tab));
}
function openEquipShop(tab) {
  tab = tab || "buy";
  const cfg = SHOP_CONFIG.EQUIP_SHOP;
  let h = npcHeadHtml("shopEquip") + "<h2>" + cfg.npc + " — " + cfg.name + "（持有 " + S.player.col + ' Col）</h2><button data-tab="equipBuy">購買裝備</button><button data-tab="sell">出售道具</button>';
  if (tab === "buy")
    h += shopStockHtml(cfg);
  else {
    h += "<h3>出售（素材半價，S級雜燴兔肉 2,000 Col 全價）</h3>";
    let any = false;
    for (const id in S.player.bag) {
      const it = ITEM_CONFIG[id];
      if (it && S.player.bag[id] > 0) {
        any = true;
        h += '<button data-sell="' + id + '">' + itemIconHtml(id) + "賣 " + it.name + " x" + S.player.bag[id] + "（" + sellPriceFor(id) + " Col/個）</button>";
      }
    }
    if (!any)
      h += "<p>背包沒有可出售的物品</p>";
  }
  h += '<button data-close="1">離開</button>';
  showPanel(h);
  bindShopButtons(() => openEquipShop(tab));
}
function openShop() {
  openItemShop("buy");
}
function openGate(tab) {
  tab = tab === "field" ? "field" : "town";
  let h = "<h2>轉移門管理員 — 轉移門廣場</h2><p>選擇目的地（僅顯示已解鎖樓層，已解鎖至第 " + S.player.unlocked + " 層）</p>";
  h += '<div style="display:flex;gap:8px;margin:8px 0"><button data-gate-tab="town" style="flex:1;' + (tab === "town" ? "background:#2e5ad6;color:#fff;font-weight:bold" : "opacity:.75") + '">\uD83C\uDFF0 城鎮</button><button data-gate-tab="field" style="flex:1;' + (tab === "field" ? "background:#2e7d32;color:#fff;font-weight:bold" : "opacity:.75") + '">⚔️ 野外</button></div>';
  for (let f = 1;f <= Math.min(CONFIG.MAX_FLOOR, S.player.unlocked); f++) {
    const rule = CONFIG.FLOOR_RULES[f], fc = FLOOR_CONFIG[f];
    if (!fc.playable)
      continue;
    const warn = f >= 18 ? " ☠️永久陣亡" : f >= 15 ? " ⚠️掉裝" : "";
    h += '<button data-floor="' + f + '" data-dest="' + (tab === "town" ? "TOWN" : "FIELD") + '"' + (f >= 18 ? ' style="border-color:#ff3b30;color:#ffb3ae"' : f >= 15 ? ' style="border-color:#ff9a3d"' : "") + ">" + (tab === "town" ? "\uD83C\uDFF0" : "⚔️") + " 第 " + f + " 層 " + fc.name + (tab === "town" ? "・城鎮廣場" : "・野外起點安全陣") + " — " + (rule === "SAFE" ? "零懲罰" : rule === "DROP_EQUIP" ? "死亡掉一件裝備" : "主控永久陣亡") + warn + "<br><small>" + (argoUnlocked(f) ? bossDropText(f) : "領主情報：？？？情報未解鎖（找阿爾戈接情報委託）") + "</small></button>";
  }
  h += '<button data-close="1">取消</button>';
  showPanel(h);
  document.querySelectorAll("[data-gate-tab]").forEach((b) => b.onclick = () => openGate(b.dataset.gateTab));
  document.querySelectorAll("[data-floor]").forEach((b) => b.onclick = () => {
    const f = +b.dataset.floor, dest = b.dataset.dest;
    closePanel();
    requestFloor(f, dest);
  });
  { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
}
function requestFloor(f, dest, opts) {
  dest = dest === "TOWN" ? "TOWN" : "FIELD";
  if (!FLOOR_CONFIG[f] || f < 1 || f > CONFIG.MAX_FLOOR) {
    S.bannerColor = null;
    S.banner = "樓層不存在（1~20 層）";
    S.bannerT = 3;
    return false;
  }
  if (f > S.player.unlocked) {
    S.bannerColor = null;
    S.banner = "尚未解鎖第 " + f + " 層";
    S.bannerT = 2;
    return false;
  }
  if (f >= 15 && !(opts && opts.confirmed)) {
    const perma = f >= 18;
    const title = perma ? "☠️ 永久陣亡警告" : "⚠️ 掉裝警告";
    const body = perma ? "第 " + f + " 層 " + FLOOR_CONFIG[f].name + "：HP 歸零將<b>永久陣亡</b>（主控角色抹除、列入陣亡名單；原創新手不永久陣亡）。奇蹟復活水晶自動 20% 復活（單場上限1次）、一般復活水晶死亡當下彈窗滿血復活。目前持有一般復活水晶 x" + (S.player.bag.REVIVE_CRYSTAL_NORMAL || 0) + "、奇跡復活水晶 x" + (S.player.bag.REVIVE_CRYSTAL || 0) + "。強烈建議先至道具店購買「一般復活水晶（10,000 Col）」保命！" : "第 " + f + " 層 " + FLOOR_CONFIG[f].name + "：死亡將<b>隨機掉落一件穿戴裝備</b>（死亡地點遺失光點可重返撿回一次，訓練劍保底不卡關）。建議攜帶復活水晶：目前持有一般復活水晶 x" + (S.player.bag.REVIVE_CRYSTAL_NORMAL || 0) + "、奇跡復活水晶 x" + (S.player.bag.REVIVE_CRYSTAL || 0) + "。";
    S.gateWarnOpen = true;
    showPanel('<h2 class="warn"' + (perma ? ' style="color:#ff3b30"' : ' style="color:#ff9a3d"') + ">" + title + " — 前往第 " + f + " 層" + (dest === "TOWN" ? "城鎮" : "野外") + "</h2><p>" + body + '</p><button id="gateWarnYes"' + (perma ? ' style="background:#7a1410;color:#ffe8e8;border-color:#ff3b30"' : "") + '>確認傳送</button><button id="gateWarnNo">取消（留在原地）</button>');
    document.getElementById("gateWarnYes").onclick = () => {
      S.gateWarnOpen = false;
      closePanel();
      requestFloor(f, dest, { confirmed: true });
    };
    document.getElementById("gateWarnNo").onclick = () => {
      S.gateWarnOpen = false;
      closePanel();
      S.bannerColor = null;
      S.banner = "已取消傳送，留在原地";
      S.bannerT = 2;
    };
    return true;
  }
  enterScene(dest, f, dest === "TOWN" ? { spawn: "plaza" } : null);
  return true;
}

/* ===== 10-6-3 右側快捷列設定（董事長指令）＋10-6-6 第四欄預設力量藥水 =====
   右側 #itemBar 只顯示圖示+x數量（名稱在 title/aria-label）；下拉選單「物品→⚡ 快捷列設定」
   四格可選 回復藥水（合計）/解毒水晶/轉移水晶/狂暴力量藥劑（董事長稱力量藥水，ID POTION_ATK_BUFF）/S級雜燴兔肉/（不顯示），
   選到別格已有物品互換不重複。10-6-6 預設改藥水/解毒/轉移水晶/狂暴力量藥劑，偏好改新 key
   sao_item_bar_1066 一次性重置（舊 sao_item_bar_1063 不讀不刪、回退舊版保留），之後自訂寫新 key
   重整保留、不每次重置；不寫存檔本體。手機直立只露前2格、桌面4格；鍵盤1~4維持固定物品
   （1藥水/2解毒/3轉移水晶/4兔肉）不隨快捷列改派（守鍵位不改，面板文案明示）。 */
var ITEM_BAR_KEY_1063 = "sao_item_bar_1066";
var ITEM_BAR_DEFAULT_1063 = ["potion", "antidote", "crystal", "power"];
var ITEM_BAR_DEFS_1063 = {
  potion: { name: "回復藥水（合計）", icon: "./assets/items/icon_potion_hp.webp", cntId: "cntPotion" },
  antidote: { name: "解毒水晶", icon: "./assets/items/icon_crystal_anti.webp", cntId: "cntAntidote" },
  crystal: { name: "轉移水晶", icon: "./assets/items/icon_crystal_tp.webp", cntId: "cntCrystal" },
  power: { name: "狂暴力量藥劑", icon: "./assets/items/icon_potion_atk.webp", cntId: "cntPower1063" },
  meat: { name: "S級雜燴兔肉", icon: "./assets/items/icon_rabbit_meat.webp", cntId: "cntMeat" },
  none: { name: "（不顯示）", icon: "", cntId: "" }
};
function _validItemBar1063(v) {
  if (!Array.isArray(v) || v.length !== 4) return null;
  const seen = {};
  for (const k of v) {
    if (!ITEM_BAR_DEFS_1063[k]) return null;
    if (k !== "none") { if (seen[k]) return null; seen[k] = 1; }
  }
  return v.slice();
}
var itemBarSlots1063 = (function () {
  try { return _validItemBar1063(JSON.parse(localStorage.getItem(ITEM_BAR_KEY_1063))) || ITEM_BAR_DEFAULT_1063.slice(); }
  catch (e) { return ITEM_BAR_DEFAULT_1063.slice(); }
})();
function getItemBarSlots1063() { return itemBarSlots1063.slice(); }
function itemBarCount1063(kind) {
  if (!S.player || !S.player.bag) return 0;
  if (kind === "potion") return POTION_TIERS_1023.reduce((a, id) => a + (S.player.bag[id] || 0), 0);
  if (kind === "antidote") return S.player.bag.CRYSTAL_ANTIDOTE || 0;
  if (kind === "crystal") return S.player.bag.CRYSTAL_TELEPORT || 0;
  if (kind === "power") return S.player.bag.POTION_ATK_BUFF || 0;
  if (kind === "meat") return S.player.bag.RAGOUT_RABBIT_MEAT || 0;
  return 0;
}
function applyItemBar1063() {
  document.querySelectorAll("#itemBar button").forEach((b, i) => {
    const kind = itemBarSlots1063[i] || "none", def = ITEM_BAR_DEFS_1063[kind];
    b.dataset.item = kind; b.dataset.slot = String(i + 1);
    b.classList.toggle("slotNone1063", kind === "none");
    if (kind === "none") { b.title = "（不顯示）"; b.setAttribute("aria-label", "（不顯示）"); b.innerHTML = '<span class="key">' + (i + 1) + '</span>'; return; }
    b.title = def.name + "（快捷列第" + (i + 1) + "格）";
    b.setAttribute("aria-label", def.name);
    b.innerHTML = '<span class="key">' + (i + 1) + '</span><img class="barIcon" src="' + def.icon + '" alt="" onerror="this.remove()"><span class="cnt" id="' + def.cntId + '">x' + itemBarCount1063(kind) + '</span>';
  });
  updateItemBarCounts1063();
  return getItemBarSlots1063();
}
function updateItemBarCounts1063() {
  document.querySelectorAll("#itemBar button").forEach((b) => {
    const kind = b.dataset.item, c = b.querySelector(".cnt");
    if (c && kind && kind !== "none") { const txt = "x" + itemBarCount1063(kind); if (c.textContent !== txt) c.textContent = txt; }
    if (kind === "potion")
      b.style.background = S.player && S.player.potionCd > 0 ? "conic-gradient(rgba(0,60,100,.85) " + Math.min(1, S.player.potionCd / 8) * 360 + "deg, rgba(10,15,25,.82) 0deg)" : "rgba(10,15,25,.82)";
    else if (b.style.background) b.style.background = "";
  });
}
function _saveItemBar1063() { try { localStorage.setItem(ITEM_BAR_KEY_1063, JSON.stringify(itemBarSlots1063)); } catch (e) {} }
function setItemBarSlot1063(idx, kind) {
  idx = Number(idx);
  if (!(idx >= 0 && idx < 4) || !ITEM_BAR_DEFS_1063[kind]) return getItemBarSlots1063();
  if (kind !== "none") {
    const other = itemBarSlots1063.indexOf(kind);
    if (other >= 0 && other !== idx) itemBarSlots1063[other] = itemBarSlots1063[idx]; /* 互換，不重複 */
  }
  itemBarSlots1063[idx] = kind;
  _saveItemBar1063(); applyItemBar1063();
  return getItemBarSlots1063();
}
function resetItemBar1063() { itemBarSlots1063 = ITEM_BAR_DEFAULT_1063.slice(); _saveItemBar1063(); applyItemBar1063(); return getItemBarSlots1063(); }
function openShortcut1063() {
  const opts = ["potion", "antidote", "crystal", "power", "meat", "none"];
  let h = '<div class="shortcut1063"><h2>⚡ 快捷列設定</h2>'
    + '<p>右側快捷列只顯示圖示＋數量，名稱在此設定。四格對應右側由上到下；手機直立顯示前2格、桌面顯示4格。預設為藥水／解毒／轉移水晶／狂暴力量藥劑。選到已在別格的物品會與該格互換；選（不顯示）該格隱藏。桌面鍵盤 1~4 維持固定物品（1 藥水／2 解毒／3 轉移水晶／4 兔肉），不隨此設定改派。</p>';
  for (let i = 0; i < 4; i++) {
    h += '<div class="shortcutRow1063"><label for="shortcutSel1063_' + i + '">第' + (i + 1) + '格</label>'
      + '<select id="shortcutSel1063_' + i + '" data-shortcut-slot="' + i + '" aria-label="快捷列第' + (i + 1) + '格">'
      + opts.map((k) => '<option value="' + k + '"' + (itemBarSlots1063[i] === k ? " selected" : "") + '>' + ITEM_BAR_DEFS_1063[k].name + '</option>').join("")
      + '</select></div>';
  }
  h += '<div class="shortcutFoot1063"><button id="shortcutReset1063">恢復預設</button><button data-close="1">關閉</button></div></div>';
  showPanel(h);
  const syncSels = () => document.querySelectorAll("[data-shortcut-slot]").forEach((s) => { s.value = itemBarSlots1063[Number(s.dataset.shortcutSlot)]; });
  document.querySelectorAll("[data-shortcut-slot]").forEach((s) => s.addEventListener("change", () => { setItemBarSlot1063(Number(s.dataset.shortcutSlot), s.value); syncSels(); }));
  const rb = document.getElementById("shortcutReset1063");
  if (rb) rb.onclick = () => { resetItemBar1063(); syncSels(); };
  const cb = document.querySelector("[data-close]");
  if (cb) cb.onclick = closePanel;
}
function confirmMeat() {
  if ((S.player.bag.RAGOUT_RABBIT_MEAT || 0) <= 0) {
    S.bannerColor = null;
    S.banner = "沒有S級雜燴兔肉";
    S.bannerT = 2;
    return;
  }
  showPanel('<h2>S級雜燴兔肉</h2><p>確定要直接食用（永久 HP+50）嗎？若想換取 2000 Col 請前往城鎮商店出售區出售</p><button id="eatMeat">確定食用</button><button id="cancelMeat">取消</button>');
  document.getElementById("eatMeat").onclick = () => {
    if ((S.player.bag.RAGOUT_RABBIT_MEAT || 0) <= 0) {
      closePanel();
      return;
    }
    addItem("RAGOUT_RABBIT_MEAT", -1);
    S.player.permHp = Math.min(5000, (S.player.permHp || 0) + 50);
    S.player.hp = Math.min(maxHp(), S.player.hp + 50);
    S.bannerColor = null;
    S.banner = "食用S級雜燴兔肉：最大HP永久+50";
    S.bannerT = 3;
    save(true);
    closePanel();
  };
  document.getElementById("cancelMeat").onclick = closePanel;
}
var EQUIP_SLOTS2 = ["WEAPON", "OFFHAND", "HELM", "ARMOR", "GLOVES", "BOOTS", "ACCESSORY"];
var EQUIP_SLOT_NAME = { WEAPON: "主武器", OFFHAND: "副手/盾牌", HELM: "頭盔", ARMOR: "胸甲", GLOVES: "護手/手套", BOOTS: "靴子/護腿", ACCESSORY: "飾品" };
function equipCharId(who) {
  return who === "partner" ? S.player.partnerId : S.player.leaderId;
}
function equipCompareText(id, who) {
  const charId = equipCharId(who);
  const label = who === "partner" ? "搭檔" : "隊長";
  if (!charId)
    return label + "：（無搭檔）";
  const cur = equipOfChar(charId)[ITEM_CONFIG[id].slot];
  const diff = equipPower(id) - (cur ? equipPower(cur) : 0);
  return label + " " + CHARACTER_ROSTER[charId].name + " 目前：" + (cur ? ITEM_CONFIG[cur].name + "（戰力 " + equipPower(cur) + "）" : "（無）") + " → 戰力 " + (diff > 0 ? "+" + diff + " ⬆" : diff < 0 ? String(diff) : "±0");
}
function bagDetailHtml(id) {
  const it = ITEM_CONFIG[id];
  if (!it)
    return "";
  let h = '<div class="bagDetail"><div class="shopDetailName">' + itemIconHtml(id) + "<b>" + it.name + "</b> x" + (S.player.bag[id] || 0) + "</div><p>" + itemDesc(id) + "</p>";
  if (it.slot) {
    h += "<p>" + equipCompareText(id, "leader") + "<br>" + equipCompareText(id, "partner") + "</p>";
    for (const who of ["leader", "partner"]) {
      const cid = equipCharId(who), sig = cid && SIGNATURE_GEAR[cid];
      if (sig && sig.itemId === id)
        h += '<p><span class="sigBadge">✨ ' + CHARACTER_ROSTER[cid].name + "專屬共鳴【" + sig.name + "】</span> " + sig.desc + "</p>";
    }
    h += '<p>\uD83C\uDF92 背包僅供檢視，不會在此穿戴。請至 ⚔️ 雙人裝備（G 鍵／頭像選單）換裝。</p><button data-open-equip="1">⚔️ 開啟雙人裝備</button>';
  }
  return h + "</div>";
}
function openBag(detailId) {
  let h = "<h2>\uD83C\uDF92 道具背包</h2><p>Lv" + S.player.level + " HP " + Math.ceil(S.player.hp) + "/" + maxHp() + " ATK " + playerAtk() + " DEF " + playerDef() + " 柯爾 " + S.player.col + "</p>";
  h += "<p>背包純檢視＋消耗品使用；點裝備只顯示說明與戰力比較，不穿戴。換裝請至 ⚔️ 雙人裝備（G）。</p>";
  for (const who of ["leader", "partner"]) {
    const cid = equipCharId(who);
    h += "<p>" + (who === "leader" ? "\uD83D\uDC51 隊長" : "⚔️ 搭檔") + "：" + (cid ? CHARACTER_ROSTER[cid].name + "｜" + EQUIP_SLOTS2.map((slot) => {
      const eid = equipOfChar(cid)[slot];
      return EQUIP_SLOT_NAME[slot] + " " + (eid ? ITEM_CONFIG[eid].name : "（無）");
    }).join("／") : "（無搭檔）") + "</p>";
  }
  if (detailId && ITEM_CONFIG[detailId] && (S.player.bag[detailId] || 0) > 0)
    h += bagDetailHtml(detailId);
  for (const id in S.player.bag) {
    if (S.player.bag[id] > 0) {
      const it = ITEM_CONFIG[id];
      if (!it)
        continue;
      h += '<button data-eq="' + id + '">' + itemIconHtml(id) + it.name + (it.slot && (isUpgradeEquip(id, S.player.leaderId) || S.player.partnerId && isUpgradeEquip(id, S.player.partnerId)) ? ' <span class="upArrow">⬆</span>' : "") + " x" + S.player.bag[id] + (it.slot ? "（點看說明）" : id === "RAGOUT_RABBIT_MEAT" ? "（點擊食用：永久HP+50；或商店賣2000）" : "") + "</button>";
    }
  }
  h += '<button data-open-equip="1">⚔️ 雙人裝備（G）</button><p>快捷鍵：Y 劍技一／R 劍技二／T 奧義／Q 切換／F 閃避／Shift 疾跑／1 藥水／2 解毒水晶／3 轉移水晶（Boss房禁用）／C 選單／E 互動／B 背包／G 雙人裝備</p><button data-close="1">關閉</button>';
  showPanel(h);
  document.querySelectorAll("[data-eq]").forEach((b) => b.onclick = () => {
    const it = ITEM_CONFIG[b.dataset.eq];
    if (POTION_TIERS_1023.includes(it.id)) {
      closePanel();
      usePotion(it.id);
      return;
    }
    if (it.id === "CRYSTAL_ANTIDOTE") {
      closePanel();
      useAntidote();
      return;
    }
    if (it.id === "POTION_ATK_BUFF") {
      closePanel();
      usePowerPotion();
      return;
    }
    if (it.id === "REVIVE_CRYSTAL") {
      S.bannerColor = null;
      S.banner = "奇蹟復活水晶：死亡時自動消耗並以 20% HP 復活（單場戰鬥上限1次）";
      S.bannerT = 2.5;
      return;
    }
    if (it.id === "REVIVE_CRYSTAL_NORMAL") {
      S.bannerColor = null;
      S.banner = "一般復活水晶：7層以上死亡當下彈窗使用，滿血復活";
      S.bannerT = 2.5;
      return;
    }
    if (it.id === "REVIVE_CRYSTAL_ADVANCED") {
      S.bannerColor = null;
      S.banner = "高級復活水晶：城鎮小隊編制所點擊已陣亡夥伴事後復活";
      S.bannerT = 2.5;
      return;
    }
    if (it.id === "RAGOUT_RABBIT_MEAT") {
      showPanel('<h2>S級雜燴兔肉</h2><p>確定要直接食用（永久 HP+50）嗎？若想換取 2000 Col 請前往城鎮商店出售區出售</p><button id="eatMeat">確定食用</button><button id="cancelMeat">取消</button>');
      document.getElementById("eatMeat").onclick = () => {
        if ((S.player.bag.RAGOUT_RABBIT_MEAT || 0) <= 0) {
          openBag();
          return;
        }
        addItem("RAGOUT_RABBIT_MEAT", -1);
        S.player.permHp = Math.min(5000, (S.player.permHp || 0) + 50);
        S.player.hp = Math.min(maxHp(), S.player.hp + 50);
        S.bannerColor = null;
        S.banner = "食用S級雜燴兔肉：最大HP永久+50";
        S.bannerT = 3;
        save(true);
        openBag();
      };
      document.getElementById("cancelMeat").onclick = () => openBag();
      return;
    }
    openBag(it.id);
  });
  document.querySelectorAll("[data-open-equip]").forEach((b) => b.onclick = () => openEquip());
  { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
  return true;
}

/* ===== 10-6-4 更好裝備提示（董事長指令）=====
   背包有比目前已裝備戰力更高的可換裝備時：雙人裝備對應格綠色向上箭頭 ↑，
   下拉選單「🎒 物品」父項與「⚔️ 雙人裝備 (G)」子項帶紅點（比照 chatFabDot）。
   判定用既有 equipPower 戰力比較（同候選列 diff 口徑）；隊長/搭檔各自判定，
   空槽有可穿裝備也算更好；換上最好裝備後箭頭與紅點消失。不改數值。 */
function bestBagPower1064(slot) {
  let best = -1;
  if (!S.player || !S.player.bag) return best;
  for (const id in S.player.bag) {
    const it = ITEM_CONFIG[id];
    if (!it || it.slot !== slot || (S.player.bag[id] || 0) <= 0) continue;
    const p = equipPower(id);
    if (p > best) best = p;
  }
  return best; /* -1 = 背包無此槽可穿裝備 */
}
function hasBetterEquip1064(who, slot) {
  const cid = equipCharId(who);
  if (!cid) return false;
  const best = bestBagPower1064(slot);
  if (best < 0) return false;
  const cur = equipOfChar(cid)[slot];
  if (!cur) return true; /* 空槽有可穿裝備也算更好 */
  return best > equipPower(cur);
}
function anyBetterEquip1064() {
  if (!S.player) return false;
  const slots = EQUIP_SLOTS.concat(["ACCESSORY"]);
  for (const who of ["leader", "partner"])
    for (const slot of slots)
      if (hasBetterEquip1064(who, slot)) return true;
  return false;
}
var _equipDotLast1064 = 0;
function syncEquipUpgradeDots1064(force) {
  const now = Date.now();
  if (!force && now - _equipDotLast1064 < 400) return anyBetterEquip1064._last || false;
  _equipDotLast1064 = now;
  const on = anyBetterEquip1064();
  anyBetterEquip1064._last = on;
  for (const id of ["equipDotParent1064", "equipDotChild1064"]) {
    const el = document.getElementById(id);
    if (el) el.style.display = on ? "block" : "none";
  }
  return on;
}
function equipSlotHtml(who, slot, sel) {
  const cid = equipCharId(who);
  if (!cid)
    return '<button class="equipSlot equipEmpty" data-equip-slot="' + who + ":" + slot + '" disabled>' + EQUIP_SLOT_NAME[slot] + "：（無搭檔）</button>";
  const eid = equipOfChar(cid)[slot];
  const sig = eid && SIGNATURE_GEAR[cid] && SIGNATURE_GEAR[cid].itemId === eid ? SIGNATURE_GEAR[cid] : null;
  const on = sel && sel.who === who && sel.slot === slot;
  const better1064 = hasBetterEquip1064(who, slot); /* 10-6-4 綠色向上箭頭 */
  return '<button class="equipSlot' + (on ? " shopSel" : "") + '" data-equip-slot="' + who + ":" + slot + '" aria-pressed="' + !!on + '"' + (better1064 ? ' title="背包有戰力更高的可換裝備"' : "") + '>' + EQUIP_SLOT_NAME[slot] + "：" + (eid ? itemIconHtml(eid) + ITEM_CONFIG[eid].name + "（戰力 " + equipPower(eid) + "）" : "（無）") + (better1064 ? ' <span class="betterArrow1064" aria-label="有更好裝備">↑</span>' : "") + (sig ? ' <span class="sigBadge">✨共鳴【' + sig.name + "】</span>" : "") + "</button>";
}
function applyEquipChange(who, slot, itemId) {
  const cid = equipCharId(who);
  const it = ITEM_CONFIG[itemId];
  if (!cid || !it || it.slot !== slot || (S.player.bag[itemId] || 0) <= 0)
    return false;
  ensureCharStates();
  const eq = who === "leader" ? S.player.equip : S.player.charStates[cid].equip;
  addItem(itemId, -1);
  const old = eq[slot];
  if (old)
    addItem(old, 1);
  eq[slot] = itemId;
  if (who === "leader")
    S.player.hp = Math.min(S.player.hp, maxHp());
  syncCharState();
  tutorialOnEquip();
  save(true);
  return true;
}
function applyEquipUnequip(who, slot) {
  const cid = equipCharId(who);
  if (!cid)
    return false;
  ensureCharStates();
  const eq = who === "leader" ? S.player.equip : S.player.charStates[cid].equip;
  const old = eq[slot];
  if (!old)
    return false;
  eq[slot] = null;
  addItem(old, 1);
  if (who === "leader")
    S.player.hp = Math.min(S.player.hp, maxHp());
  syncCharState();
  save(true);
  return true;
}
function applyEquipSwap(slot) {
  if (!S.player.partnerId)
    return false;
  ensureCharStates();
  const peq = S.player.charStates[S.player.partnerId].equip;
  const tmp = S.player.equip[slot];
  S.player.equip[slot] = peq[slot] || null;
  peq[slot] = tmp || null;
  S.player.hp = Math.min(S.player.hp, maxHp());
  syncCharState();
  tutorialOnEquip();
  save(true);
  return true;
}
function equipBustHtml1018(who) {
  const cid = equipCharId(who);
  const label = who === "leader" ? "\uD83D\uDC51 隊長" : "⚔️ 搭檔";
  if (!cid)
    return '<aside class="equipBust1018 equipBustEmptyWrap1018" data-equip-bust="' + who + '" data-char=""><div class="equipBustLabel1018">' + label + '</div><div class="equipBustFrame1018 equipBustEmpty1018">（無搭檔）<small>單人出戰</small></div><div class="equipBustName1018">（無搭檔）</div><p class="equipHint">回城至小隊編制（P）編入搭檔。</p></aside>';
  const name = CHARACTER_ROSTER[cid].name;
  const portrait = charPortrait105(cid, name);
  const src = portrait.bust || portrait.src;
  const bustKey = { YUI: "yui", SACHI: "sachi", LISBETH: "lisbeth" }[cid] || "";
  const frameInner = heroArtEnabled106()
    ? '<img class="equipBustImg1018" src="' + src + '" data-fallback-src="' + portrait.src + '" alt="' + name + '半身圖" loading="eager" decoding="async" onerror="if(this.dataset.fallbackSrc&&!this.dataset.tried){this.dataset.tried=1;this.src=this.dataset.fallbackSrc}else{this.style.display=\'none\'}">'
    : heroProcHtml106(cid, "bust"); /* 10-6 關閉態程式繪製半身 */
  return '<aside class="equipBust1018" data-equip-bust="' + who + '" data-char="' + cid + '"><div class="equipBustLabel1018">' + label + '</div><div class="equipBustFrame1018" data-hero-slot106="' + cid + '" data-hero-kind106="bust" data-hero-imgclass106="equipBustImg1018"' + (bustKey ? ' data-bust1015="' + bustKey + '"' : "") + '>' + frameInner + '</div><div class="equipBustName1018">' + name + "</div></aside>";
}
function openEquip(sel) {
  ensureCharStates();
  syncCharState();
  let h = '<div class="equipWrap1018"><div class="equipScroll1018"><h2>⚔️ 雙人裝備</h2><p class="equipIntro1018">左邊隊長半身圖・中間裝備 2×6（左欄隊長／右欄搭檔）・右邊搭檔半身圖；點裝備格列出可替換該部位的背包裝備，點選即換裝（舊裝備回背包）。飾品為第 7 槽，列於 2×6 下方。</p>';
  const sigs = activeSignatures();
  if (sigs.length)
    h += sigs.map((x) => '<p><span class="sigBadge">✨專屬技能已啟動【' + x.name + "】</span> " + x.charName + "：" + x.desc + "</p>").join("");
  h += '<div class="equip3col1018">' + equipBustHtml1018("leader") + '<div class="equipMid1018"><div class="equipGridHead1018"><span>\uD83D\uDC51 隊長裝備</span><span>⚔️ 搭檔裝備</span></div><div class="equipGrid2x6_1018">';
  for (const slot of EQUIP_SLOTS) {
    h += equipSlotHtml("leader", slot, sel);
    h += equipSlotHtml("partner", slot, sel);
  }
  h += '</div><div class="equipAccLabel1018">飾品（第 7 槽）</div><div class="equipAccRow1018">' + equipSlotHtml("leader", "ACCESSORY", sel) + equipSlotHtml("partner", "ACCESSORY", sel) + "</div></div>" + equipBustHtml1018("partner") + "</div>";
  if (sel && equipCharId(sel.who)) {
    const cid = equipCharId(sel.who), cur = equipOfChar(cid)[sel.slot];
    h += "<h3>" + (sel.who === "leader" ? "隊長" : "搭檔") + "・" + EQUIP_SLOT_NAME[sel.slot] + "可替換裝備</h3>";
    let any = false;
    for (const id in S.player.bag) {
      const it = ITEM_CONFIG[id];
      if (!it || it.slot !== sel.slot || (S.player.bag[id] || 0) <= 0)
        continue;
      any = true;
      const diff = equipPower(id) - (cur ? equipPower(cur) : 0);
      const sig = SIGNATURE_GEAR[cid] && SIGNATURE_GEAR[cid].itemId === id;
      h += '<button data-equip-candidate="' + id + '">' + itemIconHtml(id) + it.name + " x" + S.player.bag[id] + "（戰力 " + equipPower(id) + "，" + (diff > 0 ? "+" + diff : diff < 0 ? String(diff) : "±0") + "）" + (diff > 0 ? ' <span class="upArrow">⬆</span>' : "") + (sig ? ' <span class="sigBadge">✨共鳴【' + SIGNATURE_GEAR[cid].name + "】</span>" : "") + "<br><small>" + itemDesc(id) + "</small></button>";
    }
    if (!any)
      h += "<p>背包沒有可替換的" + EQUIP_SLOT_NAME[sel.slot] + "。</p>";
    const otherWho = sel.who === "leader" ? "partner" : "leader", ocid = equipCharId(otherWho);
    if (ocid) {
      const oid = equipOfChar(ocid)[sel.slot];
      if (oid !== cur)
        h += '<button data-equip-swap="1">\uD83D\uDD01 與' + (otherWho === "leader" ? "隊長" : "搭檔") + "互換" + EQUIP_SLOT_NAME[sel.slot] + "（對方：" + (oid ? ITEM_CONFIG[oid].name + "，戰力 " + equipPower(oid) : "（無）") + "）</button>";
    }
    if (cur)
      h += '<button data-equip-unequip="1">卸下' + ITEM_CONFIG[cur].name + "（回背包）</button>";
  }
  h += '</div><div class="equipFoot1018"><button data-open-bag="1">\uD83C\uDF92 道具背包（B）</button><button data-close="1">關閉</button></div></div>';
  showPanel(h);
  syncEquipUpgradeDots1064(true); /* 10-6-4 */
  document.querySelectorAll("[data-equip-slot]").forEach((b) => b.onclick = () => {
    const [who, slot] = b.dataset.equipSlot.split(":");
    openEquip({ who, slot });
  });
  document.querySelectorAll("[data-equip-candidate]").forEach((b) => b.onclick = () => {
    if (sel && applyEquipChange(sel.who, sel.slot, b.dataset.equipCandidate))
      openEquip(sel);
  });
  const sw = document.querySelector("[data-equip-swap]");
  if (sw)
    sw.onclick = () => {
      if (sel && applyEquipSwap(sel.slot))
        openEquip(sel);
    };
  const un = document.querySelector("[data-equip-unequip]");
  if (un)
    un.onclick = () => {
      if (sel && applyEquipUnequip(sel.who, sel.slot))
        openEquip(sel);
    };
  document.querySelector("[data-open-bag]").onclick = () => openBag();
  { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
  return true;
}
function openStats() {
  const st = S.player.stats, cs = getComputedStats();
  let h = "<h2>四維素質（自由點 " + (S.player.freePoints || 0) + "）</h2>" + activeSignatures().map((x) => '<p><span class="sigBadge">✨專屬技能已啟動【' + x.name + "】</span> " + x.charName + "：" + x.desc + "</p>").join("") + "<p>攻擊 " + cs.atk + " 防禦 " + cs.def + " HP上限 " + cs.maxHp + " 暴擊 " + Math.round(cs.crit * 100) + "% 跑速 " + cs.moveSpeed.toFixed(2) + " 硬直 " + cs.recovery.toFixed(2) + "s</p>";
  for (const k of ["str", "agi", "vit", "dex"])
    h += '<button data-stat="' + k + '">' + { str: "STR 力量（+2攻）", agi: "AGI 敏捷（+1.5%暴擊/跑速）", vit: "VIT 體力（+20HP/+1防）", dex: "DEX 靈巧（-0.02s硬直）" }[k] + "：" + st[k] + " ＋</button>";
  h += '<p>配點不可逆（可洗點重置）；DEX23達硬直下限、AGI暴擊/跑速有上限，封頂後再點無收益。</p><button id="respec">洗點（500柯爾，退回全部點數）</button><button data-close="1">關閉（C）</button>';
  showPanel(h);
  document.getElementById("respec").onclick = () => {
    if (S.player.col < 500) {
      S.bannerColor = null;
      S.banner = "柯爾不足";
      S.bannerT = 2;
      return;
    }
    S.player.col -= 500;
    S.player.freePoints = (S.player.freePoints || 0) + st.str + st.agi + st.vit + st.dex;
    S.player.stats = { str: 0, agi: 0, vit: 0, dex: 0 };
    S.player.hp = Math.min(S.player.hp, maxHp());
    save(true);
    openStats();
  };
  document.querySelectorAll("[data-stat]").forEach((b) => b.onclick = () => {
    if ((S.player.freePoints || 0) <= 0) {
      S.bannerColor = null;
      S.banner = "自由點不足";
      S.bannerT = 1.5;
      return;
    }
    S.player.freePoints--;
    S.player.stats[b.dataset.stat]++;
    save(true);
    openStats();
  });
  { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
}
function upgradeTier(nextLv) {
  return UPGRADE_CONFIG.tiers.find((x) => nextLv >= x.minLv && nextLv <= x.maxLv) || UPGRADE_CONFIG.tiers[UPGRADE_CONFIG.tiers.length - 1];
}
function openForge(tab, sel) {
  tab = tab || "upgrade";
  if (tab === "salvage") {
    let h2 = npcHeadHtml("forge") + "<h2>" + SHOP_CONFIG.BLACKSMITH.npc + " — " + SHOP_CONFIG.BLACKSMITH.name + "（持有 " + S.player.col + ' Col）</h2><button data-tab="upgrade">裝備強化</button><button data-tab="salvage">裝備拆解</button><h3>拆解多餘裝備（白→野豬獠牙x2／藍→精鋼礦x2／紫→秘銀結晶x2／金→傳說核心x1；重複或低裝等金裝另得重鑄胚子x1，可代保護石）</h3>';
    let any = false;
    for (const id in S.player.bag) {
      const it = ITEM_CONFIG[id];
      if (it && it.slot && !it.undroppable && S.player.bag[id] > 0) {
        any = true;
        h2 += '<button data-salvage="' + id + '">' + itemIconHtml(id) + "拆解 " + it.name + " x" + S.player.bag[id] + (isDuplicateOrLowGold(id) ? "（重複／低裝等金裝）" : "") + " → " + salvageYieldText(id) + "</button>";
      }
    }
    if (!any)
      h2 += "<p>背包沒有可拆解的裝備（已裝備的不在此列）</p>";
    h2 += '<button data-close="1">離開</button>';
    showPanel(h2);
    bindShopButtons(() => openForge("salvage"));
    return;
  }
  ensureCharStates();
  let who = sel && sel.who || window._forgeWho || "leader";
  if (who === "partner" && !S.player.partnerId)
    who = "leader";
  let slot = sel && sel.slot || window._forgeSlot || "WEAPON";
  if (!EQUIP_SLOTS.includes(slot))
    slot = "WEAPON";
  window._forgeWho = who;
  window._forgeSlot = slot;
  const leaderName = CHARACTER_ROSTER[S.player.leaderId].name;
  const partnerName = S.player.partnerId ? CHARACTER_ROSTER[S.player.partnerId].name : null;
  const eq = forgeEquipOf(who) || {};
  S.player.upgrades = S.player.upgrades || {};
  let h = '<div class="forgePanel">' + npcHeadHtml("forge") + "<h2>" + SHOP_CONFIG.BLACKSMITH.npc + " — " + SHOP_CONFIG.BLACKSMITH.name + "（持有 " + S.player.col + ' Col）</h2><button data-tab="upgrade">裝備強化</button><button data-tab="salvage">裝備拆解</button>' + (window._forgeMsg ? '<p class="gold">' + window._forgeMsg + "</p>" : "") + '<div class="forgeWhoRow"><button data-forge-who="leader" class="' + (who === "leader" ? "shopSel" : "") + '" aria-pressed="' + (who === "leader") + '">\uD83D\uDC51 隊長 ' + leaderName + "</button>" + '<button data-forge-who="partner" class="' + (who === "partner" ? "shopSel" : "") + '" aria-pressed="' + (who === "partner") + '"' + (partnerName ? "" : " disabled") + ">⚔️ 搭檔 " + (partnerName || "（無搭檔，未上陣）") + "</button></div>" + "<p>分材強化：白裝吃野豬獠牙／藍裝吃精鋼礦（F2+）／紫裝吃秘銀結晶（F3+，F11+ 穩定）／金裝吃傳說核心（F16+）；各樓層皆有材料掉落。主武器上限一般 +10／聖潔細劍 +15，其餘部位依顏色 白+5／藍+8／紫+12／金+15；雙人 12 槽強化各自獨立</p>" + '<div class="forgeSlots">';
  for (const sl of EQUIP_SLOTS) {
    const eid = eq[sl], on = sl === slot;
    if (eid) {
      const rt = RARITY_TIERS[rarityOfItem(eid)], lv = getUpgradeLv(who, sl, eid);
      h += '<button data-forge-slot="' + sl + '" class="forgeSlot' + (on ? " shopSel" : "") + '" aria-pressed="' + on + '" style="border-color:' + rt.color + '">' + EQUIP_SLOT_NAMES[sl] + "：" + itemIconHtml(eid) + ITEM_CONFIG[eid].name + " +" + lv + ' <span class="forgeBadge" style="color:' + rt.color + ";border-color:" + rt.color + '">' + rt.name + "</span></button>";
    } else
      h += '<button data-forge-slot="' + sl + '" class="forgeSlot forgeEmpty' + (on ? " shopSel" : "") + '" aria-pressed="' + on + '">' + EQUIP_SLOT_NAMES[sl] + "：（無裝備）</button>";
  }
  h += "</div>";
  const id = eq[slot];
  if (!id) {
    h += '<div class="forgeDetail"><p>' + EQUIP_SLOT_NAMES[slot] + '：（無裝備），此槽不可強化。</p><button id="doUpgrade" disabled>強化</button></div>';
  } else {
    const rt = RARITY_TIERS[rarityOfItem(id)], lv = getUpgradeLv(who, slot, id), max = forgeMaxLv(slot, id);
    h += '<div class="forgeDetail"><p><span class="forgeBadge" style="color:' + rt.color + ";border-color:" + rt.color + '">' + rt.name + "</span> " + ITEM_CONFIG[id].name + " +" + lv + "／上限 +" + max + (who === "leader" && slot === "WEAPON" ? "（攻擊 " + playerAtk() + "）" : "") + "</p>";
    if (lv >= max)
      h += "<p>已達最高強化 +" + max + '</p><button id="doUpgrade" disabled>強化（已滿級）</button>';
    else {
      const tier = forgeTierFor(id, lv + 1), haveMat = S.player.bag[tier.reqMat] || 0, haveStone = (S.player.bag.PROTECT_STONE || 0) + (S.player.bag.MAT_REFORGE_EMBRYO || 0);
      const lackCol = S.player.col < tier.colCost, lackMat = haveMat < tier.matCount;
      h += "<p>下一級 +" + (lv + 1) + "：成功率 " + Math.round(tier.successRate * 100) + "%／" + tier.colCost + " 柯爾（持有 " + S.player.col + "）／" + ITEM_CONFIG[tier.reqMat].name + " x" + tier.matCount + "（持有 " + haveMat + "）" + (tier.successRate < 1 ? tier.noDowngrade ? "，失敗不降級" : "，失敗倒扣1級" : "") + "</p>";
      if (lackCol)
        h += '<p class="forgeWarn">⚠️ Col 不足：還差 ' + (tier.colCost - S.player.col) + " Col，不會扣除任何資源。</p>";
      if (lackMat)
        h += '<p class="forgeWarn">⚠️ 材料不足：' + ITEM_CONFIG[tier.reqMat].name + " 還差 " + (tier.matCount - haveMat) + " 個，不會扣除任何資源。</p>";
      h += '<label><input type="checkbox" id="useProtect"' + (haveStone <= 0 ? " disabled" : "") + "> 使用保護石／重鑄胚子（合計持有 " + haveStone + "，失敗不降級" + (haveStone <= 0 ? "，無保護素材不可勾選" : "") + "）</label>" + '<button id="doUpgrade"' + (lackCol || lackMat ? " disabled" : "") + ">強化" + (lackCol || lackMat ? "（資源不足）" : "") + "</button>";
    }
    h += "</div>";
  }
  h += '<button data-close="1">離開</button></div>';
  showPanel(h);
  document.querySelectorAll("[data-forge-who]").forEach((b) => b.onclick = () => {
    if (!b.disabled)
      openForge("upgrade", { who: b.dataset.forgeWho, slot });
  });
  document.querySelectorAll("[data-forge-slot]").forEach((b) => b.onclick = () => openForge("upgrade", { who, slot: b.dataset.forgeSlot }));
  const btn = document.getElementById("doUpgrade");
  if (btn && !btn.disabled)
    btn.onclick = () => {
      const chk = document.getElementById("useProtect");
      const r = forgeUpgradeSlot(who, slot, !!(chk && chk.checked));
      if (!r.ok)
        window._forgeMsg = { "empty-slot": "此槽無裝備，不可強化", max: "已達強化上限", col: "Col 不足，未扣除任何資源", mat: "材料不足，未扣除任何資源", protect: "保護石不足，未扣除任何資源", "no-char": "無搭檔，未上陣" }[r.reason] || "無法強化";
      openForge("upgrade", { who, slot });
    };
  bindShopButtons(() => openForge("upgrade", { who, slot }));
}
var touchCdBtns = {};
function updateTouchCd() { /* 10-4：技能可用亮黃高亮、冷卻中灰色遮罩＋進度＋秒數（雙端同一套）；10-4-2 疾跑/閃避納入亮黃集合 */
  const map2 = { sonic: [S.player.skill1Cd || 0, weaponType().skill1.cd], skill2: [S.player.skill2Cd || 0, weaponType().skill2.cd], switch: [S.player.switchCd || 0, 10], ult: [S.player.ultCd || 0, leader().ult.cd], dodge: [Math.max(0, S.player.dodgeCd || 0), 0.9], sprint: [Math.max(0, S.player.sprintCd || 0), 3], atk: [Math.max(0, S.player.atkCd || 0), weaponType().atkCd] };
  const skillKeys104 = { sonic: 1, skill2: 1, ult: 1, switch: 1, dodge: 1, sprint: 1 }; /* 10-4-2：疾跑 Shift／閃避 F 同步可用亮黃（冷卻灰遮罩＋秒數原已共用） */
  for (const k in map2) {
    const b = touchCdBtns[k];
    if (!b)
      continue;
    const cd = map2[k][0], mx = map2[k][1], ready = cd <= 0;
    b.dataset.cdState = ready ? "ready" : "cooling";
    b.classList.toggle("cdReady104", ready && !!skillKeys104[k]);
    b.classList.toggle("cdCooling104", !ready);
    if (ready) {
      b.style.background = skillKeys104[k] ? "radial-gradient(circle at 50% 42%,rgba(255,240,120,.5),rgba(90,70,0,.88) 72%)" : "rgba(10,15,25,.8)";
      b.style.boxShadow = "";
    } else {
      b.style.background = "conic-gradient(rgba(88,94,106,.94) " + Math.min(1, cd / mx) * 360 + "deg, rgba(26,30,40,.9) 0deg)";
      b.style.boxShadow = "none";
    }
    let sec = b.querySelector(".cdSec104");
    if (!ready) {
      if (!sec) {
        sec = document.createElement("span");
        sec.className = "cdSec104";
        b.appendChild(sec);
      }
      const txt = cd >= 10 ? String(Math.ceil(cd)) : cd.toFixed(1);
      if (sec.textContent !== txt)
        sec.textContent = txt;
      sec.style.display = "flex";
    } else if (sec)
      sec.style.display = "none";
    b.title = ready ? "就緒" : "冷卻中 " + cd.toFixed(1) + "s";
    const _al104 = k + (ready ? " 可用" : " 冷卻中 " + cd.toFixed(1) + " 秒");
    if (b.getAttribute("aria-label") !== _al104)
      b.setAttribute("aria-label", _al104);
  }
}
var joy = document.getElementById("joy");
var joyKnob = document.getElementById("joyKnob");
/* 10-5-12 搖桿修復：knob 置中依實際尺寸動態計算（舊寫死29px＋margin-12px
   使蘑菇頭偏離中心）；pointer＋touch 雙通道、window 層追蹤 move/up，
   不依賴 setPointerCapture 成功（真機 Safari/iframe 捕捉失敗或手勢接管
   pointercancel 時 touch 通道仍可拖動），放開/取消/失焦一律回中停止。 */
function joyKnobCenter() {
  const r = joy.getBoundingClientRect(), k = joyKnob.getBoundingClientRect();
  return { left: (r.width - k.width) / 2, top: (r.height - k.height) / 2, travel: Math.max(12, r.width / 2 - k.width / 2 - 1) };
}
function joyReset() {
  S.joyId = null;
  S._joyTouchId = null;
  joyVec.x = 0;
  joyVec.y = 0;
  const c = joyKnobCenter();
  joyKnob.style.left = c.left + "px";
  joyKnob.style.top = c.top + "px";
}
function joyUpdate(e) {
  const r = joy.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), l = Math.hypot(dx, dy);
  const c = joyKnobCenter();
  if (l < 4) { joyVec.x = 0; joyVec.y = 0; joyKnob.style.left = c.left + "px"; joyKnob.style.top = c.top + "px"; return; }
  const mag = Math.min(l, 29) / 29, off = Math.min(l, c.travel);
  joyVec.x = dx / l * mag;
  joyVec.y = dy / l * mag;
  if (mag > 0.25 && S.autoPath)
    cancelAutoPath("manual");
  joyKnob.style.left = c.left + dx / l * off + "px";
  joyKnob.style.top = c.top + dy / l * off + "px";
}
var joyEnd = (e) => {
  if (e && e.pointerId !== undefined && S.joyId !== null && e.pointerId !== S.joyId)
    return;
  if (e && e.stopPropagation)
    e.stopPropagation();
  joyReset();
};
function syncJoyKnob() {
  if (S.joyId !== null || S._joyTouchId != null)
    return;
  const dx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0), dy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0), l = Math.hypot(dx, dy) || 1;
  const c = joyKnobCenter(), off = dx || dy ? Math.min(20, c.travel) : 0;
  joyKnob.style.left = c.left + dx / l * off + "px";
  joyKnob.style.top = c.top + dy / l * off + "px";
}
function ensureSprintButton() { /* 10-5-10：疾跑移出菱形群，歸左下搖桿旁 #joySide1010 緊湊圓鈕 */
  const c = document.getElementById("joySide1010");
  if (!c)
    return null;
  let b = c.querySelector("button[data-act=sprint]");
  if (!b) {
    b = document.createElement("button");
    b.dataset.act = "sprint";
    b.innerHTML = '疾跑<small>Shift</small>';
    c.prepend(b);
  }
  b.style.display = "block";
  b.style.visibility = "visible";
  b.style.opacity = "1";
  b.style.right = "auto"; /* 10-5-10：清舊菱形群 inline 座標，位置全由 #joySide1010 容器決定 */
  b.style.bottom = "auto";
  b.style.left = "auto";
  b.style.top = "auto";
  b.style.width = "";
  b.style.height = "";
  if (!b.dataset.bound) {
    b.dataset.bound = "1";
    b.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      b.blur();
      if (S.player.dead || S.paused)
        return;
      trySprint();
    });
  }
  return b;
}
function syncSwitchBox() {
  const set = (id, v) => {
    const el = document.getElementById(id);
    if (el)
      el.setAttribute("aria-pressed", String(!!v));
  };
  set("swExpand", S.isChatExpanded);
  set("swNpc", chatFilter.npc);
  set("swMonster", chatFilter.monster);
  set("swSystem", chatFilter.system);
}
function applyChatExpanded() {
  const _log = document.getElementById("chatLog");
  _log.classList.toggle("collapsed", !S.isChatExpanded);
  _log.classList.toggle("chatHidden", !S.isChatExpanded && !chatDocked); /* 10-3-7 收合只留💬鈕 */
  const _fab = document.getElementById("chatFab");
  if (_fab) {
    _fab.setAttribute("aria-expanded", String(!!S.isChatExpanded));
    _fab.title = S.isChatExpanded ? "收合世界／系統頻道" : "展開世界／系統頻道";
    _fab.setAttribute("aria-label", _fab.title);
  }
  if (S.isChatExpanded) { const _fd = document.getElementById("chatFabDot"); if (_fd) _fd.style.display = "none"; }
  const box = document.getElementById("chatLines");
  box.scrollTop = box.scrollHeight;
  syncSwitchBox();
}
function setChatExpanded(on) { /* 10-3-7 */
  S.isChatExpanded = !!on;
  if (!S.isChatExpanded && chatDocked) setChatDocked(false);
  applyChatExpanded();
  return S.isChatExpanded;
}
function setQuestExpanded(on) { /* 10-3-7 任務欄折疊：收合「<」／展開「>」 */
  questExpanded = !!on;
  const _qp = document.getElementById("questPanel"), _qt = document.getElementById("questToggle");
  if (_qp) _qp.classList.toggle("questHidden", !questExpanded);
  if (_qt) {
    _qt.textContent = questExpanded ? ">" : "<";
    _qt.setAttribute("aria-expanded", String(questExpanded));
    _qt.title = questExpanded ? "收合任務追蹤" : "展開任務追蹤";
    _qt.setAttribute("aria-label", _qt.title);
  }
  return questExpanded;
}
function toggleQuestExpanded() { return setQuestExpanded(!questExpanded); }
/* 10-4-5：鍵盤控制器切換鈕——點一下切換虛擬搖桿/觸控按鈕顯示，
   桌機（pointer:fine）預設隱藏、手機預設顯示，偏好記 localStorage；
   不再依賴系統選單「觸控按鈕」開關。 */
function touchVisible1045() {
  /* 10-5-1 觸控鍵盤預設顯示（反轉桌機 pointer:fine 預設隱藏）：
     僅手動切換（hideTouch1045）才隱藏，kbdFab icon 隨時可切回。 */
  return !document.body.classList.contains("hideTouch1045");
}
function syncDlgTouch1051() {
  /* 10-5-1 對話（vnStage）/商店（紅窗或面板商店分頁）開啟期間暫時收合
     觸控鍵盤防擋操作鈕；關閉後移除暫收合、依手動偏好恢復顯示。
     不改 hideTouch1045/showTouch1044 與偏好，桌機 HUD 幾何不變。 */
  try {
    const overlay = document.getElementById("overlay");
    const panel = document.getElementById("panel");
    const panelOpen = !!(overlay && overlay.style.display !== "none" && panel &&
      panel.querySelector('.vnStage,[data-tab="itemBuy"],[data-tab="equipBuy"],[data-tab="alchemy"],[data-tab="sell"]'));
    const shopOpen = typeof shopWindowOpen105 === "function" && shopWindowOpen105();
    document.body.classList.toggle("dlgTouchHide1051", !!(panelOpen || shopOpen));
  } catch (e) {}
  return document.body.classList.contains("dlgTouchHide1051");
}
function syncKbdFab1045() {
  const b = document.getElementById("kbdFab"), on = touchVisible1045();
  if (b) {
    b.setAttribute("aria-pressed", String(on));
    b.title = on ? "隱藏虛擬搖桿與觸控按鈕" : "顯示虛擬搖桿與觸控按鈕";
    b.setAttribute("aria-label", b.title);
  }
  return on;
}
function applyTouchUi1045(show, save) {
  document.body.classList.toggle("showTouch1044", !!show);
  document.body.classList.toggle("hideTouch1045", !show);
  if (save) { try { localStorage.setItem("sao_touch_ui_1051", show ? "show" : "hide"); } catch (e) {} }
  return syncKbdFab1045();
}
function toggleTouchUi1045() { return applyTouchUi1045(!touchVisible1045(), true); }
function initKbdFab1045() {
  let pref = null;
  /* 10-5-1 新偏好 key：不繼承舊 sao_touch_ui_1045 的隱藏偏好，預設顯示 */
  try { pref = localStorage.getItem("sao_touch_ui_1051"); } catch (e) {}
  if (pref === "show" || pref === "hide") applyTouchUi1045(pref === "show", false);
  else applyTouchUi1045(true, false);
  const b = document.getElementById("kbdFab");
  if (b) b.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleTouchUi1045();
    if (typeof SoundSynth !== "undefined" && SoundSynth.playUiClick) SoundSynth.playUiClick();
    b.blur();
  });
}
function setHudCollapsed(on) { /* 10-3-8R 頭像卡上收/展開（僅留血條） */
  hudCollapsed = !!on;
  const _c = document.getElementById("hudTL");
  if (_c) {
    _c.classList.toggle("hudCollapsed", hudCollapsed);
    _c.title = hudCollapsed ? "點擊展開角色卡" : "點擊收合角色卡（僅留血條）";
    _c.setAttribute("aria-expanded", String(!hudCollapsed));
  }
  const _f = document.getElementById("hudFold");
  if (_f) _f.textContent = hudCollapsed ? "▾" : "▴";
  return hudCollapsed;
}
function toggleHudCollapsed() { return setHudCollapsed(!hudCollapsed); }
/* 10-3-1 對話框行數 3/6/9 + 城鎮放大右側全高 */
function setChatRows(n) {
  n = [3, 6, 9].includes(+n) ? +n : 6;
  chatRows = n;
  const log = document.getElementById("chatLog");
  if (log) log.dataset.rows = String(n);
  document.querySelectorAll("#switchBox .sbRowBtn[data-rows]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.rows === n)));
  const box = document.getElementById("chatLines");
  if (box) box.scrollTop = box.scrollHeight;
  return chatRows;
}
function syncChatDock() {
  const inTown = !!(S.player && S.player.scene === "TOWN");
  if (chatDocked && !inTown) chatDocked = false;
  const sig = (inTown ? "T" : "-") + (chatDocked ? "D" : "-") + chatRows;
  if (sig === _chatDockSig) return chatDocked;
  _chatDockSig = sig;
  const log = document.getElementById("chatLog");
  if (!log) return chatDocked;
  log.classList.toggle("dockedRight", chatDocked);
  log.classList.toggle("townClickable", inTown && !chatDocked);
  const hint = document.getElementById("chatDockHint");
  if (hint) hint.textContent = chatDocked ? "（點標題縮回）" : inTown ? "（點對話框放大）" : "";
  const btn = document.getElementById("chatDockBtn");
  if (btn) {
    btn.hidden = !inTown;
    btn.textContent = chatDocked ? "✕" : "⤢";
    btn.title = chatDocked ? "縮回對話框" : "放大對話框（城鎮）";
    btn.setAttribute("aria-label", btn.title);
    btn.setAttribute("aria-expanded", String(chatDocked));
  }
  const box = document.getElementById("chatLines");
  if (box) box.scrollTop = box.scrollHeight;
  return chatDocked;
}
function setChatDocked(on) {
  const inTown = !!(S.player && S.player.scene === "TOWN");
  chatDocked = !!on && inTown;
  if (chatDocked) {
    S.isChatExpanded = true;
    applyChatExpanded(); /* 10-3-7 同步💬鈕與 chatHidden */
  }
  document.getElementById("switchBox").classList.remove("open");
  _chatDockSig = "";
  syncChatDock();
  syncSwitchBox();
  return chatDocked;
}
function toggleChatDock() { return setChatDocked(!chatDocked); }
var _swBind = (id, fn) => document.getElementById(id).addEventListener("click", (e) => {
  e.stopPropagation();
  e.preventDefault();
  fn();
  syncSwitchBox();
  e.currentTarget.blur();
});
function syncMenuDot() {
  const on = (S.player.freePoints || 0) > 0;
  for (const id of ["menuDot", "menuDotSub"]) {
    const md = document.getElementById(id);
    if (md)
      md.style.display = on ? "block" : "none";
  }
  return on;
}
function toggleSaoMenuGroup(name) {
  let opened = null;
  document.querySelectorAll("#saoMenu .menuGroup").forEach((g) => {
    const on = g.dataset.group === name && g.querySelector(".menuChildren").hidden;
    g.querySelector(".menuChildren").hidden = !on;
    const p = g.querySelector(".menuParent");
    p.setAttribute("aria-expanded", String(on));
    const ar = p.querySelector(".menuArrow");
    if (ar)
      ar.textContent = on ? "▾" : "▸";
    if (on)
      opened = name;
  });
  syncMenuDot();
  return opened;
}
function syncSoundMenuItem() {
  const b = document.getElementById("menuSound");
  if (b)
    b.innerHTML = '<span class="menuIco1065" aria-hidden="true">' + (SoundSynth.enabled ? "\uD83D\uDD0A" : "\uD83D\uDD07") + '</span>' + (SoundSynth.enabled ? "系統音效：開啟" : "系統音效：靜音"); /* 10-6-5 白框選單圖示保留 */
  return SoundSynth.enabled;
}
function toggleSaoMenu(force) {
  S.saoMenuOpen = force !== undefined ? !!force : !S.saoMenuOpen;
  document.getElementById("saoMenu").classList.toggle("open", S.saoMenuOpen);
  if (S.saoMenuOpen) {
    syncMenuDot();
    syncSaoMenuLocks();
    syncSoundMenuItem();
    syncHeroArtMenu106(); /* 10-6 */
  }
  return S.saoMenuOpen;
}
function closeSaoMenu() {
  if (S.saoMenuOpen)
    toggleSaoMenu(false);
}
function openRename() {
  showPanel('<h2>✏️ 修改角色代號</h2><p>原創主角（NOVICE）代號，1~10 字</p><input id="renameInput" maxlength="10"><button id="renameOk">確認修改</button><button data-close="1">取消</button>');
  const inp = document.getElementById("renameInput");
  inp.value = S.player.playerName || "無名攻略者";
  document.getElementById("renameOk").onclick = () => {
    const name = (inp.value || "").replace(/[<>&"']/g, "").trim().slice(0, 10);
    if (!name) {
      S.bannerColor = "#ff7b7b";
      S.banner = "代號不可空白（1~10 字）";
      S.bannerT = 2.5;
      return;
    }
    S.player.playerName = name;
    save(true);
    closePanel();
    S.bannerColor = null;
    S.banner = "角色代號已修改為「" + name + "」";
    S.bannerT = 3;
    logMsg("system", "角色代號修改為 " + name);
    updatePatch6UI();
  };
  { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
  return true;
}
function returnToLinkStart() {
  if (!window.__saoConfirm("確定要登出並返回 LINK START 畫面嗎？（未儲存的迷宮進度將會遺失）"))
    return false;
  closeSaoMenu();
  S.partner = null;
  S.monsters = [];
  S.floaters = [];
  S.banner = "";
  S.bannerT = 0;
  S.introWarnOpen = false;
  S.guideActive = false;
  S.camFocus = null;
  S.guideTargetKind = null;
  S.godMode = false;
  S.gmUnlocked = false;
  S.showSpriteBaseline = false;
  const _sbb = document.getElementById("spriteBaseline");
  if (_sbb)
    _sbb.checked = false;
  closeChatInput(true);
  const _dv2 = document.getElementById("dv");
  if (_dv2)
    _dv2.style.display = "none";
  const _gb = document.getElementById("guideBox"), _gs = document.getElementById("guideSkip");
  if (_gb) {
    _gb.hidden = true;
    _gb.classList.remove("kayabaOpening");
  }
  if (_gs)
    _gs.hidden = true;
  S.guidePhase = "opening";
  document.getElementById("introWarn").hidden = true;
  document.getElementById("overlay").style.display = "none";
  S.player = newPlayer();
  showLinkStart();
  return true;
}

/* ===== 10-6-4 擊殺首領恭喜對話視窗（董事長指令）=====
   結算（掉落/成就/金幣行）完成後才跳；秀隊長＋搭檔半身圖
   （主角團圖開=透明半身圖、關=程式繪圖，沿用 equipBustHtml1018；無搭檔只秀隊長）。
   確認後進入下一層照既有 requestFloor 流程（F15+ 警告照舊）；
   F20 照既有結局回城結算、不進 F21。雙子兩隻都死才會走到這裡（killMonster 守門）。 */
function showBossClear1064(info) {
  /* 10-6-5（董事長圖）：Congratulations!! Boss Battle Result 結算（深色底/白條/數據列/半身圖置底/OK） */
  const floor = (info && info.floor) || S.player.floor || 1;
  const bossName = (info && info.bossName) || "";
  const isFinal = floor >= CONFIG.PLAYABLE_FLOOR;
  const hasPartner = !!S.player.partnerId && S.player.partnerId !== S.player.leaderId;
  const st = (info && info.stats1065) || {};
  const sec = Math.max(0, Math.round(st.battleSec || 0));
  const timeStr = String(Math.floor(sec / 3600)).padStart(2, "0") + ":" + String(Math.floor(sec % 3600 / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  const row = (k, v, cls) => '<div class="bossRow1065' + (cls ? " " + cls : "") + '"><span class="bossRowK1065">' + k + '</span><span class="bossRowV1065">' + v + "</span></div>";
  let h = '<div id="bossClear1064" class="bossClear1064 bossClear1065">';
  h += '<div class="bossCongrats1065">Congratulations!!</div>';
  h += '<div class="bossResultBar1065">Boss Battle Result</div>';
  h += '<div class="bossDefeat1065">BOSS \u201C' + bossName + '\u201D Defeat!!</div>';
  h += '<div class="bossRows1065">'
    + row("Battle Time", timeStr)
    + row("Max Damage", (st.maxDamage || 0).toLocaleString())
    + row("Battle Member", st.member || (hasPartner ? 2 : 1))
    + row("Dead", st.dead || 0)
    + row("MVP", st.mvp || S.player.playerName || "無名攻略者")
    + row("Last Attack", st.lastAttack || S.player.playerName || "無名攻略者")
    + row("Clear Rank", st.rank || "C", "bossRankRow1065")
    + "</div>";
  h += '<div class="bossClearBusts1064 bossClearBusts1065' + (hasPartner ? "" : " bossClearSolo1064") + '">'
    + equipBustHtml1018("leader")
    + (hasPartner ? equipBustHtml1018("partner") : "")
    + "</div>";
  h += '<button id="bossClearNext1064" class="bossOk1065">' + (isFinal ? "OK（回城結算）" : "OK（進入第 " + (floor + 1) + " 層）") + "</button></div>";
  showPanel(h);
  const btn = document.getElementById("bossClearNext1064");
  if (btn) btn.onclick = () => {
    closePanel();
    if (isFinal) { enterScene("TOWN", floor); return; }
    requestFloor(floor + 1, "TOWN");
  };
  return true;
}
function openVersion() {
  /* 10-6-4（董事長指令）：版本與更新日誌每版只留一顆按鈕、點開展開再點收合、預設全收合；
     專攻全破報告與首領最大單擊各藏一顆按鈕在此面板。內容不刪（summary/highlights/硬編三節/changelog 全併入對應版本）。 */
  const entries = [], byKey = {};
  const addEntry = (ver, html) => {
    const key = String(ver).trim();
    if (!byKey[key]) { byKey[key] = { ver: key, html: "" }; entries.push(byKey[key]); }
    byKey[key].html += html;
  };
  /* summary 依「X：…承接Y：…」切段歸版 */
  const sum = String(VERSION_INFO.summary || "");
  const segRe = /(^|承接)(10-[0-9]+(?:-[0-9]+)?[A-Z]?)：/g;
  let m, segs = [];
  while ((m = segRe.exec(sum))) segs.push({ ver: m[2], start: m.index + m[1].length, bodyStart: segRe.lastIndex });
  if (!segs.length && sum) addEntry(VERSION_INFO.label, "<p>" + sum + "</p>");
  segs.forEach((sg, i) => {
    const end = i + 1 < segs.length ? segs[i + 1].start - 2 : sum.length; /* 扣掉「承接」二字 */
    addEntry(sg.ver, "<p>" + sum.slice(sg.start, Math.max(sg.start, end)) + "</p>");
  });
  /* highlights 依開頭版號歸版（無版號歸最新版） */
  for (const t of VERSION_INFO.highlights || []) {
    const hm = String(t).match(/^([0-9]+-[0-9]+(?:-[0-9]+)?[A-Z]?)/);
    addEntry(hm ? hm[1] : VERSION_INFO.label, '<ul style="margin:6px 0 10px 18px;line-height:1.7"><li>' + t + "</li></ul>");
  }
  /* 硬編三節（10-5 / 10-4-7 / 10-4-6R，內容照舊） */
  addEntry("10-5", "<h3>🖼️ 10-5 接圖與對話視窗</h3><ul style=\"margin:6px 0 10px 18px;line-height:1.7\">"
    + "<li>D區17怪＋A區10支線NPC拆圖去背192x192全接線（花丘採藥人優先），F11–F20怪物消通用模板；半身512x640希爾薇idle/wink、桐人、亞絲娜。</li>"
    + "<li>對話A槽左NPC半身（希爾薇成交切wink）、B槽右隊長/雙人半身發言者提亮；點開啟商店跳出獨立紅色商店視窗（z45分層、關閉回對話）。</li>"
    + "<li>缺圖fallback：A槽專屬→小圖置中→名稱徽章禁破圖、B槽搭檔缺圖收合單人/雙缺退純文字保留商店按鈕、640x768比例容器鎖定。守穩CRC32／#itemBar直排／Y鍵／核心數值，驗收見 DV_CHECKLIST_10_5.md。</li></ul>");
  addEntry("10-4-7", "<h3>🏰 10-4-7 修補＋三大主城</h3><ul style=\"margin:6px 0 10px 18px;line-height:1.7\">"
    + "<li>皇家近衛劍士補圖消淡紫橢圓；灰藍直條改群系石柱；紅框 AOE 疊加收斂；群聚名牌血條防疊。</li>"
    + "<li>三大主城：F1–10 河橋城堡、F11–15 懸崖港灣、F16–20 極地雪原半合掌村（陡峭覆雪三角屋頂）。守穩 42×42／CRC32／Y 鍵／E 不誤放 R。</li>"
    + "<li>20+10 玩家真引擎實跑 10-4-6R：全破 22/30（桌面 15/20、手機 7/10）、成就平均 51.9、pageerror 0；F6/F11/F16 雙端截圖、CRC32 三條、幀率量測見 REPORT_30_PLAYERS_10_4_6R.md。</li></ul>");
  addEntry("10-4-6R", "<h3>🧪 10-4-6R 修補（承接 10-4-5 雙平台實測問題，砍 123 保流暢）</h3><ul style=\"margin:6px 0 10px 18px;line-height:1.7\">"
    + "<li>雙玩家皆跑完城鎮→野外→迷宮→領主房；F11/F16 城鎮/野外/迷宮截圖抽驗完成（assets/test1045/）；CRC32 三條匯入（合法往返/竄改拒收/舊格式相容）全過。</li>"
    + "<li>10-4-6R 已根治：E 無目標不再 fallback 放 R（加防連發鎖）；傳送門判定 1.6→2.9 格 360°，光暈邊緣按 E 只進門；迷宮底色拉亮＋玩家暖光＋領主門導引光柱；邊緣純色填色收斂露底；領主門面板空值守門（pageerror=0）；缺圖 NPC/怪物補圖、名牌高對比；右下技能鍵 K 改 Y。</li>"
    + "<li>正常項：迷宮入口門後 2.4 格 E 可進（360° 判定）、傳送門 1.0 格選單與管理員入口、城鎮北岸自動尋路經橋、T 奧義與冷卻橫幅、領主門等級守門與推門進房。</li>"
    + "<li>點地走路：左鍵為普攻、無點地移動（設計如此）。完整證據見 REPORT_10_4_5_DUAL_PLATFORM.md。</li></ul>");
  /* changelog 依 build 歸版（同版多筆併入同一顆按鈕） */
  for (const c of VERSION_INFO.changelog || [])
    addEntry(String(c.build).replace(/^Build\s+/, "Build "), "<p style=\"margin:10px 0;line-height:1.65\"><b>" + c.build + "</b><br>" + String(c.note).split("；").join("；<br>") + "</p>");
  const p = S.player || {}, bmh = p.bossMaxHit || {};
  let h = '<div class="verWrap1064" style="max-height:76vh;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding-right:4px">';
  h += "<h2>ℹ️ 版本與更新日誌</h2><p>當前版本：<b>" + VERSION_INFO.label + "</b>（每版一顆按鈕，點開看更新內容、再點收合；預設全收合）</p>";
  h += '<button id="verR20Btn1064">📊 專攻全破＋30人統計</button>';
  h += '<button id="verBossHitBtn1064" aria-expanded="false">🏆 首領最大單擊（逐層，只升不降）</button>';
  h += '<div id="verBossHit1064" hidden><h3>首領最大單擊（逐層，只升不降）</h3><p>' + Array.from({ length: 20 }, function (_, i) { return "F" + (i + 1) + " " + (bmh[i + 1] || "—"); }).join("　") + "</p></div>";
  entries.forEach((e, i) => {
    h += '<button class="verBtn1064" data-ver-idx1064="' + i + '" aria-expanded="false">▸ ' + e.ver + '</button>'
      + '<div class="verBody1064" data-ver-body1064="' + i + '" hidden>' + e.html + "</div>";
  });
  h += "</div>";
  h += '<button id="verClose">關閉</button>';
  showPanel(h);
  document.getElementById("verClose").onclick = () => closePanel();
  document.getElementById("verR20Btn1064").onclick = () => { const _rp = document.getElementById("r20panel"); if (_rp) _rp.classList.add("open"); };
  const bhBtn = document.getElementById("verBossHitBtn1064"), bhBox = document.getElementById("verBossHit1064");
  bhBtn.onclick = () => { const open = bhBox.hidden; bhBox.hidden = !open; bhBtn.setAttribute("aria-expanded", String(open)); };
  document.querySelectorAll("[data-ver-idx1064]").forEach((b) => b.onclick = () => {
    const body = document.querySelector('[data-ver-body1064="' + b.dataset.verIdx1064 + '"]');
    if (!body) return;
    const open = body.hidden;
    body.hidden = !open;
    b.setAttribute("aria-expanded", String(open));
    b.textContent = (open ? "▾ " : "▸ ") + entries[+b.dataset.verIdx1064].ver;
  });
  return entries.length;
}

function obEl(tag, text, cls) {
  const e = document.createElement(tag);
  if (text != null)
    e.textContent = text;
  if (cls)
    e.className = cls;
  return e;
}
var bsSplashDismissed = false;
function dismissBsSplash() {
  if (bsSplashDismissed)
    return false;
  const sp = document.getElementById("bs-splash-screen");
  if (!sp || sp.hidden)
    return false;
  bsSplashDismissed = true;
  unlockAudio();
  sp.classList.add("bsSplashFade");
  sp.setAttribute("aria-hidden", "true");
  setTimeout(() => {
    sp.hidden = true;
    sp.classList.remove("bsSplashFade");
  }, 600);
  return true;
}
function initBsSplash() {
  const sp = document.getElementById("bs-splash-screen");
  if (!sp || sp.dataset.bsBound)
    return false;
  sp.dataset.bsBound = "1";
  const go = (e) => {
    if (e)
      e.preventDefault();
    dismissBsSplash();
  };
  sp.addEventListener("click", go);
  sp.addEventListener("touchstart", go, { passive: false });
  sp.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.code === "Space" || e.key === " ") {
      e.preventDefault();
      if (!e.repeat)
        dismissBsSplash();
    }
  });
  return true;
}
function showLinkStart() {
  document.body.classList.add("linkGate1044"); /* 10-4-4 讀檔決定前隱藏 HUD，防閃 Lv1 */
  S.onboardingActive = true;
  S.paused = true;
  const ob = document.getElementById("onboard"), body = document.getElementById("onboardBody");
  ob.hidden = false;
  ob.classList.remove("beam");
  body.innerHTML = "";
  const btn = obEl("button", "LINK START");
  btn.id = "linkStartBtn";
  btn.dataset.beamMs = String(ONBOARDING_FLOW.beamMs);
  btn.onclick = () => {
    btn.disabled = true;
    unlockAudio();
    ob.classList.add("beam");
    body.innerHTML = "";
    const seq = obEl("div", null, "linkSeq");
    seq.id = "linkSeq";
    body.appendChild(seq);
    const steps = ["[ SYSTEM: NERVE GEAR LINKING... ]", "[ SYNC RATE: 100% ]", "[ WELCOME TO AINCRAD ]"];
    const total = ONBOARDING_FLOW.beamMs;
    steps.forEach((s, i) => setTimeout(() => {
      seq.textContent = s;
      seq.dataset.step = String(i + 1);
    }, Math.floor(total * i / steps.length)));
    setTimeout(() => {
      ob.classList.remove("beam");
      showOnboardBranch();
    }, total);
  };
  body.appendChild(btn);
  const sub = obEl("div", "點擊啟動 — 解鎖音效並登入艾恩葛朗特");
  sub.style.color = "#8fd8ff";
  body.appendChild(sub);
}
function showOnboardBranch() {
  const body = document.getElementById("onboardBody");
  body.innerHTML = "";
  const info = peekSave();
  const panel = obEl("div", null, "obPanel saoInfo1067");
  if (info) {
    /* 10-6-7 入場歡迎回來套 Information 模板：白標題條＋灰內容＋白按鈕列、藍膠囊左右跟跑 */
    const _t1067 = obEl("div", "Information", "saoInfoTitle1067"); panel.appendChild(_t1067);
    const _b1067 = obEl("div", null, "saoInfoBody1067");
    _b1067.appendChild(obEl("h2", "歡迎回來，" + info.playerName));
    _b1067.appendChild(obEl("p", "存檔進度：第 " + info.floor + " 層 / Lv" + info.level + "。左右方向鍵選擇選項，Enter 確認。"));
    panel.appendChild(_b1067);
    const _row1067 = obEl("div", null, "saoInfoBtnRow1067");
    const cont = obEl("button", "繼續攻略（第 " + info.floor + " 層 / Lv" + info.level + "）");
    cont.id = "obContinue";
    cont.onclick = () => continueGame();
    _row1067.appendChild(cont);
    const re = obEl("button", "重新開始");
    re.id = "obRestart";
    re.onclick = () => {
      if (window.__saoConfirm("確定刪除現有存檔並重新開始？此動作無法復原。")) {
        clearAllSaves();
        showCreatePanel();
      }
    };
    _row1067.appendChild(re);
    panel.appendChild(_row1067);
    body.appendChild(panel);
    bindInfo1067(panel, [cont, re], 0);
    return;
  } else {
    body.appendChild(panel);
    showCreatePanel();
    return;
  }
  body.appendChild(panel);
}
function showCreatePanel() {
  const body = document.getElementById("onboardBody");
  body.innerHTML = "";
  const panel = obEl("div", null, "obPanel saoInfo1067"); /* 10-6-7 入場模板（白標題/灰內容/白按鈕列，輸入框打字不攔截方向鍵） */
  panel.appendChild(obEl("h2", "角色建立"));
  panel.appendChild(obEl("p", "輸入玩家代號，選擇披風外觀色系"));
  const input = document.createElement("input");
  input.id = "obName";
  input.maxLength = ONBOARDING_FLOW.maxNameLen;
  input.value = ONBOARDING_FLOW.defaultName;
  panel.appendChild(input);
  let cape = "deepBlue";
  const row = obEl("div", null, "capeRow");
  for (const k of ONBOARDING_FLOW.capeColors) {
    const b = obEl("button", CAPE_COLORS[k].name);
    b.dataset.cape = k;
    b.style.background = CAPE_COLORS[k].hex;
    if (k === cape)
      b.classList.add("sel");
    b.onclick = () => {
      cape = k;
      row.querySelectorAll("button").forEach((x) => x.classList.toggle("sel", x.dataset.cape === k));
    };
    row.appendChild(b);
  }
  panel.appendChild(row);
  const ok = obEl("button", "進入世界");
  ok.id = "obCreate";
  ok.onclick = () => createCharacter(input.value, cape);
  panel.appendChild(ok);
  body.appendChild(panel);
}
function finishOnboarding() {
  S.onboardingActive = false;
  document.getElementById("onboard").hidden = true;
  S.paused = false;
  /* 10-4-4：閘門不在此解除——等 enterScene 完成後 revealHud1044 先刷新再揭示 */
}
function revealHud1044() {
  if (typeof updatePatch6UI === "function") updatePatch6UI(); /* 先以存檔值寫入 HUD，避免露出 Lv1 初始值 */
  document.body.classList.remove("linkGate1044");
}
function createCharacter(name, cape) {
  clearAllSaves();
  S.player = newPlayer();
  S.player.playerName = sanitizeSaveText(name, ONBOARDING_FLOW.maxNameLen) || ONBOARDING_FLOW.defaultName;
  S.player.capeColor = CAPE_COLORS[cape] ? cape : "deepBlue";
  S.player.leaderId = "NOVICE";
  S.player.unlockedChars = ["NOVICE"];
  S.player.equip.WEAPON = "WPN_TRAINING_SWORD";
  S.player.col = ONBOARDING_FLOW.initial.col;
  S.player.bag.POTION_HP_SMALL = ONBOARDING_FLOW.initial.potions;
  finishOnboarding();
  enterScene("TOWN", 1);
  revealHud1044(); /* 10-4-4 */
  save(true);
  S.bannerColor = null;
  S.banner = "歡迎來到艾恩葛朗特，" + S.player.playerName;
  S.bannerT = 3;
  startKayabaGuide();
  return true;
}
function continueGame() {
  const ok = load();
  finishOnboarding();
  if (!ok) {
    S.player = newPlayer();
    enterScene("TOWN", 1);
    revealHud1044(); /* 10-4-4 */
    save(true);
    showIntroWarning();
    return false;
  }
  if (!S.player.hasSeenIntro && (S.player.level > 1 || (S.player.kills || 0) > 0 || S.player.floor > 1))
    S.player.hasSeenIntro = true;
  const sc = S.player.scene && S.player.scene !== "TOWN" && S.player.scene !== "BOSS" ? S.player.scene : "TOWN";
  const hp0 = S.player.hp;
  enterScene(sc, S.player.floor || 1);
  S.player.hp = clamp(hp0, 1, maxHp());
  revealHud1044(); /* 10-4-4 存檔狀態確定後才揭示 HUD */
  S.bannerColor = null;
  S.banner = "讀取存檔：Lv" + S.player.level + " 第" + S.player.floor + "層";
  S.bannerT = 3;
  if (sc === "TOWN" && S.player.floor === 1 && !S.player.hasSeenIntro)
    startKayabaGuide();
  return true;
}
function clearSaveToLinkStart() {
  if (!window.__saoConfirm("一鍵清除全部存檔（主存檔＋手動槽）並重返 LINK START？"))
    return false;
  clearAllSaves();
  S.player = newPlayer();
  S.partner = null;
  S.monsters = [];
  closeSaoMenu();
  document.getElementById("overlay").style.display = "none";
  S.introWarnOpen = false;
  document.getElementById("introWarn").hidden = true;
  S.banner = "";
  S.bannerT = 0;
  showLinkStart();
  return true;
}
function showIntroWarning() {
  if (S.player.hasSeenIntro)
    return false;
  if (!S.player.hasSeenGuide && !S.guideActive)
    return startKayabaGuide();
  S.introWarnOpen = true;
  S.paused = true;
  document.getElementById("introWarn").hidden = false;
  S.bannerColor = "#ff3b30";
  S.banner = "⚠ 茅場晶彥宣告：1~14層零懲罰／15~17層掉裝／18~20層永久陣亡";
  S.bannerT = 5;
  return true;
}
function startKayabaGuide() {
  if (S.player.hasSeenIntro || S.player.hasSeenGuide || S.guideActive || S.onboardingActive)
    return false;
  if (S.player.scene !== "TOWN" || S.player.floor !== 1)
    return false;
  S.guideActive = true;
  S.guidePhase = "opening";
  S.guideStep = 0;
  S.paused = true;
  for (const k in keys)
    keys[k] = false;
  const box = document.getElementById("guideBox"), skip = document.getElementById("guideSkip");
  if (box)
    box.hidden = false;
  if (skip)
    skip.hidden = false;
  updateQuestMarkers();
  updatePatch6UI();
  applyGuideStep();
  return true;
}
function applyOpeningStep() {
  document.querySelectorAll(".guideHighlight").forEach((el) => el.classList.remove("guideHighlight"));
  const box = document.getElementById("guideBox");
  if (box)
    box.hidden = true;
  S.guideTargetKind = null;
  S.camFocus = { x: KAYABA_OPENING_FOCUS.x, y: KAYABA_OPENING_FOCUS.y };
  const ps = worldToScreen(S.camFocus.x, S.camFocus.y);
  S.cam.x = -ps.x;
  S.cam.y = -ps.y;
  for (const line of KAYABA_OPENING_LINES)
    logMsg("system", "茅場晶彥：「" + line + "」");
  drawMiniMap(true);
  return openStoryModal("系統管理員・茅場晶彥", KAYABA_OPENING_LINES.map((l) => "茅場晶彥：「" + l + "」").join("<br>"), [{ label: "✨ 接取任務 Q0_1", fn: () => finishOpeningToTutorial() }], "ADMIN", {
    extraButtons: [{ label: "⏭️ 跳過教學", fn: () => skipGuide() }],
    commission: { name: "Q0_1【補給的準備】", objective: "找道具商．希爾薇，親手購買 1 瓶「初級回復藥水」（系統贈送 200 Col 啟動資金）", reward: "新手實戰任務鏈開啟" }
  });
}
function applyGuideStep() {
  if (S.guidePhase === "opening")
    return applyOpeningStep();
  const _box = document.getElementById("guideBox");
  if (_box)
    _box.classList.remove("kayabaOpening");
  setGuidePortrait("ADMIN");
  const step = KAYABA_GUIDE_STEPS[S.guideStep];
  if (!step)
    return finishGuide();
  document.querySelectorAll(".guideHighlight").forEach((el) => el.classList.remove("guideHighlight"));
  const title = document.getElementById("guideTitle"), text = document.getElementById("guideText"), next = document.getElementById("guideNext");
  if (title)
    title.textContent = "茅場晶彥導覽（" + (S.guideStep + 1) + "/" + KAYABA_GUIDE_STEPS.length + "）" + step.title;
  if (text)
    text.textContent = step.text;
  if (next)
    next.textContent = S.guideStep >= KAYABA_GUIDE_STEPS.length - 1 ? "完成導覽" : "下一步 ▶";
  if (step.kind) {
    const prop = S.map.props.find((q) => q.kind === step.kind);
    S.guideTargetKind = step.kind;
    S.camFocus = prop ? { x: prop.x, y: prop.y } : null;
  } else {
    S.guideTargetKind = null;
    S.camFocus = null;
    for (const sel of step.selectors || []) {
      if (sel === "#questPanel" && typeof setQuestExpanded === "function") setQuestExpanded(true); /* 10-3-7 導覽時展開任務卡 */
      if (sel === "#avatarBtn" && typeof setHudCollapsed === "function") setHudCollapsed(false); /* 10-3-8R 導覽頭像步驟展開角色卡 */
      const el = document.querySelector(sel);
      if (el)
        el.classList.add("guideHighlight");
    }
  }
  drawMiniMap(true);
  return true;
}
function nextGuideStep() {
  if (!S.guideActive)
    return false;
  S.guideStep++;
  if (S.guidePhase === "opening" && S.guideStep >= KAYABA_OPENING_LINES.length) {
    return finishOpeningToTutorial();
  }
  if (S.guidePhase !== "opening" && S.guideStep >= KAYABA_GUIDE_STEPS.length)
    return finishGuide();
  return applyGuideStep();
}
function skipGuide() {
  if (S.guideActive) {
    closePanel();
    S.guideActive = false;
    S.guidePhase = "tour";
    S.camFocus = null;
    const box = document.getElementById("guideBox");
    if (box) {
      box.hidden = true;
      box.classList.remove("kayabaOpening");
    }
    S.player.hasSeenGuide = true;
    S.paused = false;
    skipTutorialQ0();
    if (!S.player.hasSeenIntro)
      showIntroWarning();
    drawMiniMap(true);
    return true;
  }
  return skipTutorialQ0();
}
function finishOpeningToTutorial() {
  S.guideActive = false;
  S.guidePhase = "tour";
  S.camFocus = null;
  const box = document.getElementById("guideBox");
  if (box) {
    box.hidden = true;
    box.classList.remove("kayabaOpening");
  }
  S.player.hasSeenGuide = true;
  S.paused = false;
  startTutorialQ0();
  if (!S.player.hasSeenIntro)
    showIntroWarning();
  drawMiniMap(true);
  return true;
}
function finishGuide() {
  if (!S.guideActive)
    return false;
  S.guideActive = false;
  S.guidePhase = "tour";
  S.guideTargetKind = null;
  S.camFocus = null;
  const _ob = document.getElementById("guideBox");
  if (_ob)
    _ob.classList.remove("kayabaOpening");
  updateQuestMarkers();
  updatePatch6UI();
  document.querySelectorAll(".guideHighlight").forEach((el) => el.classList.remove("guideHighlight"));
  const box = document.getElementById("guideBox"), skip = document.getElementById("guideSkip");
  if (box)
    box.hidden = true;
  if (skip)
    skip.hidden = true;
  S.player.hasSeenGuide = true;
  save(true);
  if (!showIntroWarning()) {
    S.paused = false;
  }
  drawMiniMap(true);
  return true;
}
function openChatInput() {
  if (S.onboardingActive || S.introWarnOpen || S.guideActive || S.paused || S.player.dead)
    return false;
  if (!S.isChatExpanded) setChatExpanded(true); /* 10-3-7 Enter 自動展開頻道 */
  const wrap = document.getElementById("chatInputWrap"), inp = document.getElementById("chatInput");
  if (!wrap || !inp)
    return false;
  wrap.hidden = false;
  S.chatInputOpen = true;
  for (const k in keys)
    keys[k] = false;
  joyVec.x = 0;
  joyVec.y = 0;
  inp.focus();
  return true;
}
function closeChatInput(clear) {
  const wrap = document.getElementById("chatInputWrap"), inp = document.getElementById("chatInput");
  if (wrap)
    wrap.hidden = true;
  S.chatInputOpen = false;
  if (inp) {
    if (clear)
      inp.value = "";
    inp.blur();
  }
  for (const k in keys)
    keys[k] = false;
  return true;
}
function activateGM() {
  const dv = document.getElementById("dv");
  S.gmUnlocked = true;
  if (dv) {
    dv.style.display = "block";
    dv.removeAttribute("aria-hidden");
  }
  S.bannerColor = null;
  S.banner = "【GM 權限已啟動】";
  S.bannerT = 4;
  logMsg("gm", "【GM 權限已啟動】DV 面板已顯示");
  return true;
}
function sendChatMessage(raw) {
  const inp = document.getElementById("chatInput");
  const text = String(raw != null ? raw : inp ? inp.value : "").trim().slice(0, CHAT_CONFIG.maxLen);
  closeChatInput(true);
  if (!text)
    return false;
  const _seedM = text.match(/^\/seed\s+(\d{1,10})$/i);
  if (_seedM) {
    S._seedRunSeed = +_seedM[1];
    Math.random = mulberry(S._seedRunSeed);
    S.bannerColor = "#ffd76a";
    S.banner = "🎲 指定 RNG 種子 " + S._seedRunSeed + " 已啟用，通關 F20 解鎖成就 #096 種子旅人";
    S.bannerT = 4;
    logMsg("system", "指定 RNG 種子 " + S._seedRunSeed + " 已啟用（本場隨機序列固定；通關 F20 解鎖 #096 種子旅人）");
    return true;
  }
  if (text.toLowerCase() === CHAT_CONFIG.gmCode.toLowerCase())
    return activateGM();
  logMsg("player", (S.player.playerName || "無名攻略者") + "：" + text);
  return true;
}
function dismissIntroWarning() {
  if (!S.introWarnOpen)
    return false;
  S.introWarnOpen = false;
  document.getElementById("introWarn").hidden = true;
  S.player.hasSeenIntro = true;
  S.paused = false;
  save(true);
  return true;
}
function syncSaoMenuLocks() {
  /* 10-4-4：儲存/讀取/匯出/匯入四者同一鎖定條件（非城鎮安全區或死亡）與同一視覺/文案 */
  const locked = S.player.scene !== "TOWN" || S.player.dead;
  document.querySelectorAll("#saoMenu button[data-menu]").forEach((b) => {
    if (!["save", "load", "exportSave", "importSave"].includes(b.dataset.menu))
      return;
    if (!b.dataset.baseText)
      b.dataset.baseText = b.textContent;
    b.classList.toggle("locked", locked);
    b.setAttribute("aria-disabled", String(locked));
    b.title = locked ? "僅限城鎮安全區使用" : "";
    b.textContent = b.dataset.baseText + (locked ? " \uD83D\uDD12 僅限城鎮安全區使用" : "");
  });
  return locked;
}
/* ===== 10-6-2 右上小地圖三段切換（董事長指令）=====
   點按循環：小地圖（現行右上）→ 大地圖（邊長約小地圖x3、置中、長寬鎖）→ 小圖示（右上44px鈕）→ 小地圖。
   偏好不記憶（不寫 localStorage），每次載入預設小地圖。首領房 CSS 隱藏地圖與圖示鈕（不遮王血條），
   段位狀態保留、離開首領房恢復切換前段位。遊戲不暫停（照現行小地圖行為），大地圖點本身即切段縮小。 */
var miniMapMode1062 = "small";
function setMiniMapMode1062(mode) {
  miniMapMode1062 = ["small", "big", "icon"].includes(mode) ? mode : "small";
  document.body.classList.toggle("miniBig1062", miniMapMode1062 === "big");
  document.body.classList.toggle("miniIcon1062", miniMapMode1062 === "icon");
  const cv = document.getElementById("miniMap");
  if (cv) { cv.dataset.mode1062 = miniMapMode1062; cv.title = miniMapMode1062 === "big" ? "大地圖（點按切小圖示）" : "點按切換：小地圖→大地圖→小圖示"; }
  if (miniMapMode1062 !== "icon") drawMiniMap(true);
  return miniMapMode1062;
}
function cycleMiniMap1062() { return setMiniMapMode1062(miniMapMode1062 === "small" ? "big" : miniMapMode1062 === "big" ? "icon" : "small"); }
function getMiniMapMode1062() { return miniMapMode1062; }
function drawMiniMap(force) {
  if (typeof document !== "undefined" && document.body.classList.contains("miniIcon1062")) return; /* 10-6-2 小圖示段不繪地圖 */
  if (S.player && S.player.scene === "BOSS") return; /* 10-5-17：近首領房小地圖關閉（CSS 同步隱藏，離開恢復） */
  const cv = document.getElementById("miniMap");
  if (!cv || !cv.getContext)
    return;
  const now = performance.now();
  if (!force && now - S._lastMiniDraw < 90)
    return;
  S._lastMiniDraw = now;
  const g = cv.getContext("2d");
  if (!g)
    return;
  const SZ = cv.width;
  g.fillStyle = "#000";
  g.fillRect(0, 0, SZ, SZ);
  const sc = SZ / Math.max(S.map.w, S.map.h), ox = (SZ - S.map.w * sc) / 2, oy = (SZ - S.map.h * sc) / 2;
  const fog = fogActive() && !(document.getElementById("minimap") && document.getElementById("minimap").checked);
  if (fog)
    revealFog();
  const seen = (x, y) => !fog || S.fogSeen.has(Math.floor(x) + "," + Math.floor(y));
  for (let y = 0;y < S.map.h; y++)
    for (let x = 0;x < S.map.w; x++) {
      if (fog && !S.fogSeen.has(x + "," + y))
        continue;
      const wall = S.map.walls && S.map.walls[y][x] === 1;
      g.fillStyle = wall ? "#4a4a66" : S.player.scene === "TOWN" ? "#1d3461" : S.player.scene === "FIELD" ? (FLOOR_THEMES[S.player.floor] || {}).tileMainColor || "#1c4429" : S.player.scene === "BOSS" ? "#3a1c4d" : (FLOOR_THEMES[S.player.floor] || {}).dungeonMainColor || "#26324f";
      g.fillRect(ox + x * sc, oy + y * sc, Math.ceil(sc), Math.ceil(sc));
    }
  if (S.player.scene === "TOWN" && S.player.floor === 1) { /* 10-6-5：起始之鎮圓形放射小地圖 */
    g.save();
    const R1065 = RADIAL_TOWN_1065, ccx = ox + R1065.cx * sc, ccy = oy + R1065.cy * sc;
    g.beginPath(); g.rect(0, 0, SZ, SZ); g.arc(ccx, ccy, 26.8 * sc, 0, 7, true); /* 10-6-6 圓形輪廓 x2 世界單位 */
    g.fillStyle = "rgba(4,6,10,.88)"; g.fill("evenodd");
    g.strokeStyle = "#c9b18a"; g.lineWidth = Math.max(2, sc * 0.55); g.lineCap = "round";
    for (const r of R1065.roads) { g.beginPath(); g.moveTo(ox + r[0] * sc, oy + r[1] * sc); g.lineTo(ox + r[2] * sc, oy + r[3] * sc); g.stroke(); }
    g.strokeStyle = "#2e9fd8"; g.lineWidth = Math.max(3, sc * 1.1);
    g.beginPath(); g.arc(ccx, ccy, R1065.ringR * sc, 0, 7); g.stroke();
    g.fillStyle = "#d8c49a";
    for (const ba of R1065.bridgeAng) { g.beginPath(); g.arc(ccx + Math.cos(ba) * R1065.ringR * sc, ccy + Math.sin(ba) * R1065.ringR * sc, Math.max(2.5, sc * 0.5), 0, 7); g.fill(); }
    g.strokeStyle = "rgba(230,238,248,.85)"; g.lineWidth = 2;
    g.beginPath(); g.arc(ccx, ccy, 7.6 * sc, 0, 7); g.stroke();
    g.beginPath(); g.arc(ccx, ccy, 26.8 * sc, 0, 7); g.stroke();
    g.fillStyle = "#2c3038"; g.beginPath(); g.arc(ox + 28 * sc, oy + 4 * sc, Math.max(4, sc * 0.9), 0, 7); g.fill();
    g.strokeStyle = "#ffd76a"; g.lineWidth = 1.6; g.beginPath(); g.arc(ox + 28 * sc, oy + 4 * sc, Math.max(4, sc * 0.9), 0, 7); g.stroke();
    g.restore();
  }
  if (S.player.scene === "FIELD" && S.player.floor !== 4) { /* 10-6-5：野外不規則輪廓＋蜿蜒河道/石橋/土路小地圖 */
    g.save();
    g.fillStyle = "rgba(6,8,6,.9)";
    for (let y = 0; y < S.map.h; y++) for (let x = 0; x < S.map.w; x++)
      if (fieldShapeBlocked1065(S.player.floor, x + 0.5, y + 0.5)) g.fillRect(ox + x * sc, oy + y * sc, Math.ceil(sc), Math.ceil(sc));
    g.strokeStyle = "rgba(201,177,138,.75)"; g.lineWidth = Math.max(2, sc * 0.7); g.setLineDash([5, 4]); g.beginPath();
    for (let x = 2; x <= 40; x += 2) { const py = x + 2.5 * Math.sin(x * 0.30); if (x === 2) g.moveTo(ox + x * sc, oy + py * sc); else g.lineTo(ox + x * sc, oy + py * sc); }
    g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#2e9fd8"; g.lineWidth = Math.max(3, sc * 1.5); g.lineCap = "round"; g.beginPath();
    for (let y = 0; y <= 42; y += 1.5) { const px = fieldRiverCenterX1065(y); if (y === 0) g.moveTo(ox + px * sc, oy + y * sc); else g.lineTo(ox + px * sc, oy + y * sc); }
    g.stroke();
    g.fillStyle = "#d8c49a";
    for (const by of FIELD_SHAPE_1065.riverBridgesY) g.fillRect(ox + (fieldRiverCenterX1065(by) - 2.3) * sc, oy + (by - 0.8) * sc, 4.6 * sc, 1.6 * sc);
    g.restore();
  }
  if (S.player.scene === "TOWN") { /* 10-4-1：小地圖河道藍帶＋橋面＋橘屋點（任務黃光在後續 prop 層保留） */
    g.save();
    g.strokeStyle = "#2e9fd8";
    g.lineWidth = Math.max(4, sc * 1.9);
    g.lineCap = "round";
    g.beginPath();
    for (let _rx = 0;_rx <= S.map.w; _rx += 1) {
      const _px = ox + _rx * sc, _py = oy + townRiverCenterY1041(_rx, S.player.floor) * sc;
      if (_rx === 0) g.moveTo(_px, _py); else g.lineTo(_px, _py);
    }
    g.stroke();
    g.fillStyle = "#d8c49a";
    for (const _b of townRiverBridges1066(S.player.floor))
      g.fillRect(ox + (_b.x - _b.half) * sc, oy + (townRiverCenterY1041(_b.x, S.player.floor) - 2.2 * townScale1066(S.player.floor)) * sc, _b.half * 2 * sc, 4.4 * townScale1066(S.player.floor) * sc);
    g.fillStyle = "#e07f3a";
    for (const _d of S.map.decor || [])
      if (_d.kind === "krumlovHouse") { g.beginPath(); g.arc(ox + _d.x * sc, oy + _d.y * sc, 3, 0, 7); g.fill(); }
    g.restore();
  }
  const dot = (x, y, color, r) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(ox + x * sc, oy + y * sc, r, 0, 7);
    g.fill();
  };
  for (const o of S.map.obstacles || []) { /* 10-4：不可穿越物件小地圖灰點、據點橘點 */
    if (!seen(o.x, o.y))
      continue;
    if (o.campId != null)
      dot(o.x, o.y, o.kind === "campfire" ? "#ff9a3d" : "#ffb86b", 4);
    else
      dot(o.x, o.y, "rgba(200,205,215,.75)", 2.6);
  }
  for (const p of S.map.props) {
    if (!seen(p.x, p.y))
      continue;
    const _qm1038r = p.questMark === "!" || p.questMark === "★"; /* 10-3-8R 可接/可回報任務 NPC 黃光 */
    if (p.kind === "lab") { /* 10-4：隨機迷宮入口紫光脈衝圈（與距離提示同步同一 prop） */
      const _ph104 = Date.now() % 1400 / 1400;
      g.save();
      g.strokeStyle = "#c77dff";
      g.lineWidth = 2.5;
      g.globalAlpha = 0.95 - _ph104 * 0.7;
      g.beginPath();
      g.arc(ox + p.x * sc, oy + p.y * sc, 7 + _ph104 * 12, 0, 7);
      g.stroke();
      g.restore();
    }
    if (S.guideActive && S.guideTargetKind && p.kind === S.guideTargetKind) {
      const _bl = Math.floor(Date.now() / 350) % 2 === 0;
      dot(p.x, p.y, _bl ? "#ff3b30" : "#ffd76a", _bl ? 10 : 7);
    } else if (_qm1038r)
      dot(p.x, p.y, "#FFD700", Math.floor(Date.now() / 350) % 2 === 0 ? 8 : 6);
    else
      dot(p.x, p.y, p.kind === "lab" ? "#c77dff" : p.kind === "town" || p.kind === "exit" ? "#ffd76a" : p.kind === "lost" ? "#ffd76a" : "#5cff7a", p.kind === "lab" || p.kind === "exit" ? 6 : 5);
    if (_qm1038r || p.kind === "forge" && p.questMark) {
      const _ph = Date.now() % 1200 / 1200, _cx = ox + p.x * sc, _cy = oy + p.y * sc;
      g.save();
      g.strokeStyle = "#FFD700";
      g.lineWidth = 2.5;
      g.globalAlpha = 0.95 - _ph * 0.75;
      g.beginPath();
      g.arc(_cx, _cy, 7 + _ph * 13, 0, 7);
      g.stroke();
      g.globalAlpha = Math.floor(Date.now() / 350) % 2 === 0 ? 1 : 0.35;
      g.beginPath();
      g.arc(_cx, _cy, 8, 0, 7);
      g.stroke();
      if (_qm1038r) { /* 10-3-8R 字形標記與一般點位區分 */
        g.globalAlpha = 1;
        g.font = "bold 20px sans-serif";
        g.textAlign = "center";
        g.lineWidth = 4;
        g.strokeStyle = "#1a1206";
        g.strokeText(p.questMark, _cx, _cy - 12);
        g.fillStyle = "#FFD700";
        g.fillText(p.questMark, _cx, _cy - 12);
        g.textAlign = "left";
      }
      g.restore();
    }
  }
  if (S.map.chest && !S.map.chest.opened && seen(S.map.chest.x, S.map.chest.y))
    dot(S.map.chest.x, S.map.chest.y, "#ffd76a", 5);
  if (S.map.bossDoor && seen(S.map.bossDoor.x, S.map.bossDoor.y))
    dot(S.map.bossDoor.x, S.map.bossDoor.y, "#ff3b30", 7);
  {
    const _qids = questMonsterTargetIds();
    for (const m of S.monsters) {
      if (m.hp <= 0 || !seen(m.x, m.y))
        continue;
      if (m.cfg && _qids.includes(m.cfg.id)) {
        const _ph = Date.now() % 900, _blink = Math.floor(Date.now() / 350) % 2 === 0;
        g.strokeStyle = "rgba(255,215,0," + (0.9 - _ph / 900 * 0.7) + ")";
        g.lineWidth = 2;
        g.beginPath();
        g.arc(ox + m.x * sc, oy + m.y * sc, 6 + _ph / 900 * 14, 0, 7);
        g.stroke();
        dot(m.x, m.y, "#FFD700", _blink ? 7 : 5);
        continue;
      }
      const rare = m.isRabbit || m.cfg && m.cfg.isElite;
      dot(m.x, m.y, rare ? "#ffd76a" : "#ff5c5c", rare ? 6 : 4);
    }
  }
  if (S.partner)
    dot(S.partner.x, S.partner.y, "#4db8ff", 5);
  dot(S.player.x, S.player.y, "#fff", 6);
  g.strokeStyle = "#00E5FF";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(ox + S.player.x * sc, oy + S.player.y * sc, 8, 0, 7);
  g.stroke();
  g.fillStyle = "rgba(223,246,255,.9)";
  g.font = "bold 17px sans-serif";
  const _fc1065 = FLOOR_CONFIG[S.player.floor] || {};
  g.fillText("第" + S.player.floor + "層・" + (S.player.scene === "TOWN" ? (_fc1065.town || "城鎮") : S.player.scene === "FIELD" ? (_fc1065.field || "野外") : { LABYRINTH: "迷宮", BOSS: "領主房" }[S.player.scene]), 8, 20);
}
function initUi() {
  { /* 10-6-2 小地圖/圖示鈕點按三段循環（stopPropagation 不觸發遊戲畫布點擊） */
    const _mm1062 = document.getElementById("miniMap"), _mi1062 = document.getElementById("miniMapIcon1062");
    if (_mm1062) { _mm1062.addEventListener("pointerdown", (e) => e.stopPropagation()); _mm1062.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); cycleMiniMap1062(); }); }
    if (_mi1062) { _mi1062.addEventListener("pointerdown", (e) => e.stopPropagation()); _mi1062.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); cycleMiniMap1062(); _mi1062.blur(); }); }
    setMiniMapMode1062("small");
  }
  syncHeroArtMenu106(); /* 10-6 依偏好同步系統開關文案/body class */
  initBsSplash();
  {
    const _qp = document.getElementById("questPanel");
    if (_qp) {
      _qp.style.cursor = "pointer";
      _qp.title = "點擊自動尋路（再點取消，WASD/搖桿中斷）";
      _qp.addEventListener("click", () => {
        if (!S.paused && !S.player.dead)
          startAutoPath();
      });
    }
    const _qt = document.getElementById("questToggle"); /* 10-3-7 */
    if (_qt) {
      _qt.addEventListener("pointerdown", (e) => e.stopPropagation());
      _qt.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); toggleQuestExpanded(); _qt.blur(); });
    }
    setQuestExpanded(questExpanded);
    const _hud = document.getElementById("hudTL"); /* 10-3-8R 點卡上收/展開，頭像鈕除外 */
    if (_hud) {
      _hud.addEventListener("pointerdown", (e) => { if (!e.target.closest("#avatarBtn")) e.stopPropagation(); });
      _hud.addEventListener("click", (e) => {
        if (e.target.closest("#avatarBtn")) return;
        e.stopPropagation(); e.preventDefault(); toggleHudCollapsed();
      });
    }
    setHudCollapsed(hudCollapsed);
    const _fab = document.getElementById("chatFab"); /* 10-3-7 */
    if (_fab) {
      _fab.addEventListener("pointerdown", (e) => e.stopPropagation());
      _fab.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); setChatExpanded(!S.isChatExpanded); _fab.blur(); });
    }
    applyChatExpanded();
  }
  addEventListener("keydown", (e) => {
    const _tag = e.target && e.target.tagName;
    if (_tag === "INPUT" || _tag === "TEXTAREA" || _tag === "SELECT")
      return;
    if (VN_STATE.advanceFn && (e.key === "Enter" || e.code === "Space" || e.key === " ")) {
      e.preventDefault();
      if (!e.repeat)
        VN_STATE.advanceFn();
      return;
    }
    if (S.guideActive) {
      if (e.key === "Enter" || e.code === "Space" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat)
          nextGuideStep();
      } else if (e.key === "Escape") {
        e.preventDefault();
        skipGuide();
      }
      return;
    }
    if (typeof S.introWarnOpen !== "undefined" && S.introWarnOpen) {
      if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        dismissIntroWarning();
      }
      return;
    }
    if (typeof S.onboardingActive !== "undefined" && S.onboardingActive)
      return;
    if (e.key === "Enter" && !e.repeat) {
      e.preventDefault();
      openChatInput();
      return;
    }
    keys[e.key.toLowerCase()] = true;
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase()) && S.autoPath)
      cancelAutoPath("manual");
    if (e.code === "Space" || e.key === " ") {
      e.preventDefault();
      if (!S.paused && !S.player.dead && !e.repeat)
        tryAttack(true);
    }
    if (e.key === "1")
      usePotion();
    if (e.key === "2")
      useAntidote();
    if (e.key === "3")
      useCrystal();
    if (e.key === "4" && !S.player.dead)
      confirmMeat();
    if (e.key.toLowerCase() === "c" && !S.player.dead && !e.repeat) {
      if (S.paused)
        closePanel();
      else
        toggleSaoMenu();
    }
    if (e.key.toLowerCase() === "i" && !S.player.dead) {
      S.paused ? closePanel() : openBag();
    }
    if (e.key.toLowerCase() === "f" && !S.paused && !S.player.dead && !e.repeat)
      tryDodge();
    if (e.key === "Shift" && !S.paused && !S.player.dead && !e.repeat)
      trySprint();
    if (e.key.toLowerCase() === "j" && !S.paused && !S.player.dead)
      tryAttack(true);
    if ((e.code === "KeyY" || e.key.toLowerCase() === "y") && !S.paused && !S.player.dead)
      trySonic(true); /* 10-4-6：劍技一 K 改 Y（KeyY/y/Y），冷卻/防連發沿用 trySonic */
    if (e.key.toLowerCase() === "e" && !S.paused && !S.player.dead && !e.repeat) {
      /* 10-4-6 B1：移除無互動目標 fallback 放 R；加 260ms 防連發鎖，長按不連發 */
      const _nowE1046 = Date.now();
      if (!S._eLockUntil1046 || _nowE1046 >= S._eLockUntil1046) {
        S._eLockUntil1046 = _nowE1046 + 260;
        interact();
      }
    }
    if (e.key.toLowerCase() === "r" && !S.paused && !S.player.dead)
      trySkill2(true);
    if (e.key.toLowerCase() === "q" && !S.paused && !S.player.dead)
      trySwitch();
    if (e.key.toLowerCase() === "t" && !S.paused && !S.player.dead)
      tryUlt(true);
    if (e.key.toLowerCase() === "p" && !S.player.dead) {
      S.paused ? closePanel() : openSquad();
    }
    if (e.key.toLowerCase() === "b" && !S.player.dead) {
      S.paused ? closePanel() : openBag();
    }
    if (e.key.toLowerCase() === "g" && !S.player.dead) {
      S.paused ? closePanel() : openEquip();
    }
    if (e.key.toLowerCase() === "m") {
      const c = document.getElementById("minimap");
      c.checked = !c.checked;
    }
    if (e.key === "Escape" && !S.player.dead && !e.repeat) {
      if (S.saoMenuOpen)
        closeSaoMenu();
      else if (S.paused)
        closePanel();
      else
        toggleSaoMenu(true);
    }
  });
  addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);
  addEventListener("beforeunload", () => save(true));
  addEventListener("blur", () => {
    for (const k in keys)
      keys[k] = false;
    joyReset();
  });
  canvas.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("mousedown", (e) => {
    if (S.paused || S.player.dead)
      return;
    if (e.button === 0)
      tryAttack();
    if (e.button === 2)
      trySonic();
  });
  document.querySelectorAll("#touch button,#combat button,#joySide1010 button").forEach((b) => touchCdBtns[b.dataset.act] = b); /* 10-5-10：疾跑/閃避冷卻鈕改登記搖桿旁容器（最後登記覆蓋#touch隱藏複本） */
  document.getElementById("stun").oninput = (e) => document.getElementById("stunVal").textContent = e.target.value;
  /* 10-5-12：pointer 主通道＋touch 備援通道，move/up 綁 window 追蹤 */
  joy.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    S.joyId = e.pointerId;
    try { joy.setPointerCapture(e.pointerId); } catch (_) {}
    joyUpdate(e);
  });
  addEventListener("pointermove", (e) => {
    if (S.joyId === null || e.pointerId !== S.joyId)
      return;
    joyUpdate(e);
  }, { passive: false });
  addEventListener("pointerup", joyEnd);
  addEventListener("pointercancel", joyEnd);
  joy.addEventListener("lostpointercapture", () => { if (S._joyTouchId == null) joyReset(); });
  const _joyTouch = (e) => {
    for (const tc of e.changedTouches || [])
      if (S._joyTouchId == null || tc.identifier === S._joyTouchId)
        return tc;
    return null;
  };
  joy.addEventListener("touchstart", (e) => {
    e.stopPropagation();
    e.preventDefault();
    const tc = _joyTouch(e);
    if (!tc)
      return;
    S._joyTouchId = tc.identifier;
    joyUpdate(tc);
  }, { passive: false });
  addEventListener("touchmove", (e) => {
    if (S._joyTouchId == null)
      return;
    const tc = _joyTouch(e);
    if (!tc)
      return;
    e.preventDefault();
    joyUpdate(tc);
  }, { passive: false });
  const _joyTouchEnd = (e) => {
    if (S._joyTouchId == null)
      return;
    for (const tc of e.changedTouches || [])
      if (tc.identifier === S._joyTouchId) { joyReset(); return; }
  };
  addEventListener("touchend", _joyTouchEnd, { passive: false });
  addEventListener("touchcancel", _joyTouchEnd, { passive: false });
  joyReset();
  document.querySelectorAll("#touch button").forEach((b) => b.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (S.player.dead)
      return;
    if (S.paused && !["bag", "stats", "squad", "equip"].includes(b.dataset.act))
      return;
    const a = b.dataset.act;
    if (a === "atk")
      tryAttack(true);
    if (a === "sonic")
      trySonic(true);
    if (a === "skill2")
      trySkill2(true);
    if (a === "dodge")
      tryDodge();
    if (a === "interact")
      interact();
    if (a === "potion")
      usePotion();
    if (a === "bag")
      S.paused ? closePanel() : openBag();
    if (a === "stats")
      S.paused ? closePanel() : openStats();
    if (a === "antidote")
      useAntidote();
    if (a === "crystal")
      useCrystal();
    if (a === "switch")
      trySwitch();
    if (a === "ult")
      tryUlt(true);
    if (a === "squad")
      S.paused ? closePanel() : openSquad();
    if (a === "menu") {
      if (S.paused)
        closePanel();
      else {
        showPanel('<h2>功能選單</h2><button id="mPotion">藥水</button><button id="mInteract">互動</button><button id="mBag">背包</button><button id="mEquip">雙人裝備</button><button id="mStats">配點</button><button id="mSquad">編隊（城鎮）</button><button id="mAnti">解毒</button><button id="mCrystal">轉移水晶</button><button id="mClose">關閉</button>');
        document.getElementById("mPotion").onclick = () => {
          closePanel();
          usePotion();
        };
        document.getElementById("mInteract").onclick = () => {
          closePanel();
          interact();
        };
        document.getElementById("mBag").onclick = () => openBag();
        document.getElementById("mEquip").onclick = () => openEquip();
        document.getElementById("mStats").onclick = openStats;
        document.getElementById("mSquad").onclick = () => {
          closePanel();
          openSquad();
        };
        document.getElementById("mAnti").onclick = () => {
          closePanel();
          useAntidote();
        };
        document.getElementById("mCrystal").onclick = () => {
          closePanel();
          useCrystal();
        };
        document.getElementById("mClose").onclick = closePanel;
      }
    }
  }));
  const _sb = document.getElementById("spriteBaseline");
  if (_sb) {
    _sb.checked = !!S.showSpriteBaseline;
    _sb.onchange = () => {
      S.showSpriteBaseline = !!_sb.checked;
    };
  }
  document.getElementById("dvToggle").onclick = (e) => {
    e.stopPropagation();
    const b = document.getElementById("dvBody");
    b.style.display = b.style.display === "none" ? "" : "none";
  };
  document.querySelectorAll("[data-dv]").forEach((b) => b.onclick = () => {
    const a = b.dataset.dv;
    if (a === "spawn15") {
      const pool = Object.values(MONSTER_CONFIG).filter((m) => m.floor === S.player.floor);
      for (let i = 0;i < 15 && S.monsters.length < 60; i++)
        S.monsters.push(makeMonster(pool[i % pool.length], S.player.x + 3 + Math.random() * 4, S.player.y + Math.random() * 4 - 2));
    }
    if (a === "heal")
      S.player.hp = maxHp();
    if (a === "questdone")
      gmCompleteQuest();
    if (a === "queststep")
      gmAdvanceQuestStep();
    if (a === "weapons") {
      addItem("WPN_STEEL_SWORD", 1);
      addItem("WPN_KNIGHT_RAPIER", 1);
      addItem("WPN_HEAVY_BATTLEAXE", 1);
      S.bannerColor = null;
      S.banner = "三武器已發放（背包切換）";
      S.bannerT = 2;
    }
    if (a === "rabbit")
      spawnRabbit(S.player.x + 3, S.player.y);
    if (a === "loot100") {
      const stat = {};
      for (let i = 0;i < 100; i++)
        for (const k in LOOT_TABLES)
          for (const l of LOOT_TABLES[k])
            if (Math.random() < l.chance)
              stat[l.itemId] = (stat[l.itemId] || 0) + 1;
      S.bannerColor = null;
      S.banner = "掉落模擬100輪：" + Object.entries(stat).map(([k, v]) => ITEM_CONFIG[k].name + v).join("、");
      S.bannerT = 6;
    }
    if (a === "unlockall") {
      S.player.unlockedChars = Object.keys(CHARACTER_ROSTER);
      S.bannerColor = null;
      S.banner = "全角色已解鎖（城鎮P編隊）";
      S.bannerT = 2;
      save(true);
    }
    if (a === "reviveall") {
      S.player.deadChars = [];
      S.bannerColor = null;
      S.banner = "全隊已復活";
      S.bannerT = 2;
      save(true);
    }
    if (a === "partnerdown" && S.partner) {
      S.partner.down = !S.partner.down;
      S.partner.hp = S.partner.down ? 0 : partnerMaxHp();
      S.bannerColor = null;
      S.banner = "搭檔" + (S.partner.down ? "力竭" : "已復活");
      S.bannerT = 2;
    }
    if (a === "points30") {
      S.player.freePoints = (S.player.freePoints || 0) + 30;
      S.bannerColor = null;
      S.banner = "自由點 +30";
      S.bannerT = 2;
    }
    if (a === "godgear") {
      S.player.equip.WEAPON = "WPN_HEAVY_BATTLEAXE";
      addItem("ORE_STEEL", 50);
      addItem("ORE_MITHRIL", 50);
      addItem("BOAR_TUSK", 50);
      addItem("PROTECT_STONE", 10);
      S.player.col += 5000;
      save(true);
      S.bannerColor = null;
      S.banner = "測試神裝已發放";
      S.bannerT = 2;
    }
    if (/^f(10|[1-9])$/.test(a)) {
      const _f = +a.slice(1);
      S.bannerColor = null;
      S.banner = "DV面板傳送：本輪成績不計入競速";
      S.bannerT = 2;
      S.player.unlocked = Math.max(S.player.unlocked, _f);
      requestFloor(_f);
    }
    if (a === "gmfull")
      gmFullClear();
    if (a === "godmode") {
      const _on = toggleGodMode();
      b.textContent = _on ? "\uD83D\uDEE1️無敵模式：ON" : "\uD83D\uDEE1️無敵模式開關";
      b.classList.toggle("gmOn", _on);
    }
    if (a === "killall")
      gmKillAll();
    if (a === "suicide" && S.player.scene !== "TOWN") {
      S.player.hp = 1;
      damagePlayer(9999, null);
    }
    if (a === "town")
      enterScene("TOWN");
    if (a === "linkstart") {
      clearSaveToLinkStart();
    }
    if (a === "wipe" && window.__saoConfirm("確定刪除存檔重新開始？")) {
      try {
        localStorage.removeItem(CONFIG.SAVE_KEY);
        localStorage.removeItem(CONFIG.DEATH_KEY);
        localStorage.removeItem("sao_manual_save_v1");
      } catch (e) {}
      S.player = newPlayer();
      enterScene("TOWN");
    }
  });
  document.querySelectorAll("#combat button,#joySide1010 button").forEach((b) => { /* 10-5-10：菱形群＋搖桿旁副鍵同一套 pointerdown 綁定 */
    b.dataset.bound = "1";
    b.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      b.blur();
      if (S.player.dead || S.paused)
        return;
      const a = b.dataset.act;
      if (a === "atk")
        tryAttack(true);
      if (a === "sonic")
        trySonic(true);
      if (a === "skill2")
        trySkill2(true);
      if (a === "dodge")
        tryDodge();
      if (a === "sprint")
        trySprint();
      if (a === "switch")
        trySwitch();
      if (a === "ult")
        tryUlt(true);
      if (a === "interact")
        interact();
    });
  });
  document.getElementById("overlay").addEventListener("pointerdown", (e) => e.stopPropagation());
  document.getElementById("panel").addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("avatarBtn").addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.blur();
    if (S.player.dead)
      return;
    if (S.paused)
      closePanel();
    else
      toggleSaoMenu();
  });
  applyItemBar1063(); /* 10-6-3 套用快捷列偏好（圖示+x數量） */
  document.querySelectorAll("#itemBar button").forEach((b) => b.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    b.blur();
    if (S.player.dead)
      return;
    const a = b.dataset.item;
    if (a === "potion")
      usePotion();
    if (a === "antidote")
      useAntidote();
    if (a === "crystal")
      useCrystal();
    if (a === "power")
      usePowerPotion();
    if (a === "meat")
      confirmMeat();
  }));
  document.getElementById("chatGear").addEventListener("pointerdown", (e) => e.stopPropagation());
  document.getElementById("chatGear").addEventListener("click", (e) => {
    e.stopPropagation();
    e.preventDefault();
    document.getElementById("switchBox").classList.toggle("open");
    syncSwitchBox();
    e.currentTarget.blur();
  });
  document.getElementById("switchBox").addEventListener("pointerdown", (e) => e.stopPropagation());
  /* 10-3-1 齒輪行數 + 城鎮點對話框放大/縮回（拖曳捲動不誤觸） */
  document.querySelectorAll("#switchBox .sbRowBtn[data-rows]").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation(); e.preventDefault();
    setChatRows(+b.dataset.rows);
    b.blur();
  }));
  {
    const _log = document.getElementById("chatLog");
    let _down = null;
    _log.addEventListener("pointerdown", (e) => {
      _down = { x: e.clientX, y: e.clientY };
      if (chatDocked || (S.player && S.player.scene === "TOWN")) e.stopPropagation();
    });
    _log.addEventListener("click", (e) => {
      if (e.target.closest("button,input,#switchBox,#chatInputWrap")) return;
      if (_down && Math.hypot(e.clientX - _down.x, e.clientY - _down.y) > 8) return;
      if (chatDocked) {
        if (e.target.closest(".chatTitle")) { e.stopPropagation(); setChatDocked(false); }
        return;
      }
      if (S.player && S.player.scene === "TOWN") { e.stopPropagation(); setChatDocked(true); }
    });
    const _dockBtn = document.getElementById("chatDockBtn");
    _dockBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    _dockBtn.addEventListener("click", (e) => {
      e.stopPropagation(); e.preventDefault();
      toggleChatDock();
      _dockBtn.blur();
    });
    setChatRows(chatRows);
    syncChatDock();
  }
  _swBind("swExpand", () => {
    S.isChatExpanded = !S.isChatExpanded;
    if (!S.isChatExpanded && chatDocked) setChatDocked(false);
    applyChatExpanded();
  });
  _swBind("swNpc", () => {
    chatFilter.npc = !chatFilter.npc;
  });
  _swBind("swMonster", () => {
    chatFilter.monster = !chatFilter.monster;
  });
  _swBind("swSystem", () => {
    chatFilter.system = !chatFilter.system;
  });
  syncSwitchBox();
  logMsg("system", "歡迎來到艾恩葛朗特。點左上頭像展開 SAO 系統選單（" + VERSION_INFO.label + "），右側直排是消耗品，左側「<」展開任務追蹤、左下💬展開世界／系統頻道；點左上角色卡可上收僅留血條，小地圖黃光閃爍處是可接／可回報的任務 NPC。技能與疾跑（Shift）／閃避（F）亮黃代表可用、灰色遮罩顯示冷卻秒數；野外迷宮入口每次隨機生成（看小地圖紫光圈與左上距離提示），巨石/巨樹/遺跡/壞馬車不可穿越，怪物會在篝火/遺跡/壞馬車據點群聚。城鎮是庫倫諾夫河橋風格：道具店、武具店與石造鍛造工坊都是彩色山牆橘瓦屋，河道不可穿越，過西木橋、主石橋或東木橋到北岸找商店與鍛造；劇情與支線 NPC 在西側廣場，右下是傳送門與出城光柱；走到建築、巨樹等物件後方時物件會自動半透明。");
  document.addEventListener("pointerdown", (e) => {
    if (!S.saoMenuOpen)
      return;
    const m = document.getElementById("saoMenu"), av = document.getElementById("avatarBtn");
    if (m.contains(e.target) || av.contains(e.target))
      return;
    closeSaoMenu();
  }, true);
  document.querySelectorAll("#saoMenu button[data-parent]").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    e.preventDefault();
    b.blur();
    SoundSynth.playUiClick();
    toggleSaoMenuGroup(b.dataset.parent);
  }));
  document.querySelectorAll("#saoMenu button[data-menu]").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    e.preventDefault();
    b.blur();
    const a = b.dataset.menu;
    if (a === "sound") {
      const on = SoundSynth.toggle();
      syncSoundMenuItem();
      if (on)
        SoundSynth.playUiClick();
      return;
    }
    /* 10-6-4：主角團圖開關已移入效能與自動存檔面板（main.js perfPanel108），系統選單不再有此鈕 */
    if (a === "touchUi") { /* 10-4-5：改由左下鍵盤鈕切換（選單開關已移除，此為相容路徑） */
      toggleTouchUi1045();
      SoundSynth.playUiClick();
      return;
    }
    SoundSynth.playUiClick();
    closeSaoMenu();
    if (a === "bag" && !S.player.dead)
      openBag();
    if (a === "equip" && !S.player.dead)
      openEquip();
    if (a === "shortcut1063" && !S.player.dead)
      openShortcut1063();
    if (a === "stats" && !S.player.dead)
      openStats();
    if (a === "squad" && !S.player.dead)
      openSquad();
    if (a === "version" && !S.player.dead)
      openVersion();
    /* 10-6-4：專攻全破報告已藏版本資訊面板按鈕，系統選單不再有此鈕 */
    if (a === "achievements" && !S.player.dead)
      openAchievements();
    if (a === "storylog" && !S.player.dead)
      openStoryLog(S.player.floor || 1);
    if (a === "rename" && !S.player.dead)
      openRename();
    if (a === "logout" && !S.player.dead)
      returnToLinkStart();
    if (a === "save") {
      if (S.player.scene !== "TOWN" || S.player.dead) { /* 10-4-4 四者一致鎖定 */
        S.bannerColor = "#ff7b7b";
        S.banner = "\uD83D\uDD12 儲存僅限城鎮安全區使用";
        S.bannerT = 3;
        return;
      }
      if (S._staleTab && !window._allowStale) {
        /* 10-3-4：衝突時不靜默覆蓋，玩家二次確認才以本分頁進度覆蓋 */
        if (!window.__saoConfirm("其他分頁已有較新存檔，確定以本分頁進度覆蓋？（建議先匯出備份）")) {
          S.banner = "⚠ 存檔衝突：已暫停儲存，請先讀取同步或匯出備份";
          S.bannerColor = "#ff7b7b";
          S.bannerT = 4;
          return;
        }
        window._allowStale = true;
        const okForce = save(true, true) && save(true);
        window._allowStale = false;
        if (okForce) S._staleTab = false;
        S.banner = okForce ? "[ 系統通知：已覆蓋儲存（衝突已解除） ]" : "儲存失敗（儲存空間不足）";
        S.bannerColor = okForce ? "#3ddc5a" : "#ff7b7b";
        S.bannerT = 3;
        return;
      }
      const okS = save(true, true);
      S.banner = okS ? "[ 系統通知：進度已安全儲存！ ]" : S._staleTab ? "⚠ 存檔衝突：其他分頁已有較新存檔" : "儲存失敗（儲存空間不足）";
      S.bannerColor = okS ? "#3ddc5a" : "#ff7b7b";
      S.bannerT = 3;
    }
    if (a === "exportSave") {
      if (S.player.scene !== "TOWN" || S.player.dead) {
        S.bannerColor = "#ff7b7b";
        S.banner = "🔒 匯出備份僅限城鎮安全區使用";
        S.bannerT = 3;
        return;
      }
      const fname = downloadSaveBackup();
      S.banner = fname ? "[ 系統通知：存檔備份已匯出 " + fname + " ]" : "匯出失敗（瀏覽器阻擋下載）";
      S.bannerColor = fname ? "#3ddc5a" : "#ff7b7b";
      S.bannerT = 4;
      if (fname) logMsg("system", "存檔備份已匯出：" + fname + "（含 CRC32 校驗、成就/稱號/統計/首領最大單擊/角色狀態，可跨端匯入）");
    }
    if (a === "importSave") {
      if (S.player.scene !== "TOWN" || S.player.dead) {
        S.bannerColor = "#ff7b7b";
        S.banner = "🔒 匯入備份僅限城鎮安全區使用";
        S.bannerT = 3;
        return;
      }
      const fi = document.getElementById("importSaveFile");
      if (fi) { fi.value = ""; fi.click(); }
    }
    if (a === "load") {
      if (S.player.scene !== "TOWN" || S.player.dead) { /* 10-4-4 四者一致鎖定 */
        S.bannerColor = "#ff7b7b";
        S.banner = "\uD83D\uDD12 載入僅限城鎮安全區使用";
        S.bannerT = 3;
        return;
      }
      if (!localStorage.getItem("sao_manual_save_v1") && !localStorage.getItem(CONFIG.SAVE_KEY)) {
        S.bannerColor = null;
        S.banner = "尚無存檔紀錄";
        S.bannerColor = "#ff7b7b";
        S.bannerT = 3;
        return;
      }
      const ok = load(true);
      if (ok) {
        S._staleTab = false;
        S.player.dead = false;
        S.paused = false;
        document.getElementById("overlay").style.display = "none";
        const sc = S.player.scene && S.player.scene !== "TOWN" && S.player.scene !== "BOSS" ? S.player.scene : "TOWN";
        const hp0 = S.player.hp;
        enterScene(sc, S.player.floor || 1);
        S.player.hp = clamp(hp0, 1, maxHp());
        S.banner = "[ 系統通知：存檔載入完成！ ]";
        S.bannerColor = "#3ddc5a";
        S.bannerT = 3;
      } else {
        S.bannerColor = null;
        S.banner = "存檔損壞或不存在，載入失敗";
        S.bannerColor = "#ff7b7b";
        S.bannerT = 3;
      }
    }
  }));
  { /* 10-3-2 匯入備份：先解析預覽、確認後才覆蓋，失敗還原原存檔 */
    const _fi = document.getElementById("importSaveFile");
    if (_fi) _fi.addEventListener("change", () => {
      const file = _fi.files && _fi.files[0];
      if (!file) return;
      if (S.player.scene !== "TOWN" || S.player.dead) { /* 10-4-4 匯入套用同一鎖定 */
        S.bannerColor = "#ff7b7b"; S.banner = "🔒 匯入備份僅限城鎮安全區使用"; S.bannerT = 3; return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || "");
        const parsed = parseSaveBackup(text);
        if (!parsed.ok) {
          S.bannerColor = "#ff7b7b";
          S.banner = "匯入失敗：" + parsed.error;
          S.bannerT = 4;
          logMsg("system", "存檔匯入失敗：" + parsed.error + "（原存檔未更動）");
          return;
        }
        const cur = peekSave();
        const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
        showPanel("<h2>⬆️ 匯入存檔備份</h2><p>備份內容：<b>" + esc(parsed.summary.playerName) + "</b>・Lv" + parsed.summary.level + "・第 " + parsed.summary.floor + " 層・成就 " + parsed.summary.achievements + "/100" +
          (parsed.meta.version ? "・版本 " + esc(parsed.meta.version) : "") +
          (parsed.meta.exportedAt ? "<br>匯出時間：" + esc(parsed.meta.exportedAt) : "") +
          (parsed.meta.crc ? "<br>✅ CRC32 校驗通過（" + esc(parsed.meta.crc) + "）" : "<br>⚠️ " + esc(parsed.meta.warning || "舊格式/無 CRC 校驗")) +
          "</p><p>目前存檔：" + (cur ? esc(cur.playerName) + "・Lv" + cur.level + "・第 " + cur.floor + " 層" : "（無）") +
          "</p><p>匯入將覆蓋目前主存檔與手動槽，建議先匯出目前備份。</p>" +
          '<button id="importSaveOk">確認匯入並覆蓋</button><button id="importSaveCancel">取消</button>');
        document.getElementById("importSaveCancel").onclick = () => closePanel();
        document.getElementById("importSaveOk").onclick = () => {
          const res = importSaveData(text);
          closePanel();
          if (!res.ok) {
            S.bannerColor = "#ff7b7b";
            S.banner = "匯入失敗：" + res.error;
            S.bannerT = 4;
            return;
          }
          S.player.dead = false;
          S.paused = false;
          document.getElementById("overlay").style.display = "none";
          const sc = S.player.scene && S.player.scene !== "TOWN" && S.player.scene !== "BOSS" ? S.player.scene : "TOWN";
          const hp0 = S.player.hp;
          enterScene(sc, S.player.floor || 1);
          S.player.hp = clamp(hp0, 1, maxHp());
          S.banner = "[ 系統通知：存檔備份匯入完成！Lv" + res.summary.level + " 第" + res.summary.floor + "層 ]";
          S.bannerColor = "#3ddc5a";
          S.bannerT = 4;
          logMsg("system", "存檔備份匯入完成：" + res.summary.playerName + " Lv" + res.summary.level + " 第" + res.summary.floor + " 層");
        };
      };
      reader.onerror = () => {
        S.bannerColor = "#ff7b7b";
        S.banner = "匯入失敗：無法讀取檔案";
        S.bannerT = 4;
      };
      reader.readAsText(file);
    });
  }
  document.getElementById("introWarnBtn").onclick = () => dismissIntroWarning();
  const _dv = document.getElementById("dv");
  if (_dv && !S.gmUnlocked) {
    _dv.style.display = "none";
    _dv.setAttribute("aria-hidden", "true");
  }
  const _chatBtn = document.getElementById("chatEnterBtn");
  if (_chatBtn) {
    _chatBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    _chatBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      openChatInput();
      e.currentTarget.blur();
    });
  }
  const _chatInp = document.getElementById("chatInput");
  if (_chatInp) {
    _chatInp.addEventListener("pointerdown", (e) => e.stopPropagation());
    _chatInp.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        sendChatMessage();
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeChatInput(true);
      }
    });
    _chatInp.addEventListener("keyup", (e) => e.stopPropagation());
  }
  const _chatSend = document.getElementById("chatSendBtn");
  if (_chatSend) {
    _chatSend.addEventListener("pointerdown", (e) => e.stopPropagation());
    _chatSend.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      sendChatMessage();
    });
  }
  const _gNext = document.getElementById("guideNext");
  if (_gNext)
    _gNext.onclick = (e) => {
      e.stopPropagation();
      nextGuideStep();
    };
  const _gSkip = document.getElementById("guideSkip");
  if (_gSkip)
    _gSkip.onclick = (e) => {
      e.stopPropagation();
      skipGuide();
    };
  window.__openBag = () => openBag();
  window.__openEquip = () => openEquip();
}
var LOCATION_NAMES = { TOWN: { 1: "起始之鎮（城鎮安全區）", 2: "烏爾巴斯（城鎮安全區）", 3: "茲穆弗特（城鎮安全區）", 4: "水都羅維亞（城鎮安全區）", 5: "遺跡都市（城鎮安全區）", 6: "機關之城（城鎮安全區）", 7: "鬥技士之鎮（城鎮安全區）", 8: "雪原驛站鎮（城鎮安全區）", 9: "精靈前哨營地（城鎮安全區）", 10: "櫻花城（城鎮安全區）" }, FIELD: { 1: "起始草原（野外練功區）", 2: "西部草原（野外練功區）", 3: "迷霧森林（野外練功區）", 4: "貢多拉運河（野外練功區）", 5: "遺跡荒原（野外練功區）", 6: "齒輪迴廊（野外練功區）", 7: "沙漠鬥技場（野外練功區）", 8: "冰雪凍原（野外練功區）", 9: "腐化精靈之森（野外練功區）", 10: "櫻花古道（野外練功區）" }, LABYRINTH: { 1: "第1層迷宮區", 2: "第2層迷宮區", 3: "第3層迷宮區", 4: "第4層迷宮區", 5: "第5層迷宮區", 6: "第6層迷宮區", 7: "第7層迷宮區", 8: "第8層迷宮區", 9: "第9層迷宮區", 10: "第10層迷宮區" }, BOSS: { 1: "守護者房間（領主房）", 2: "守護者房間（領主房）", 3: "守護者房間（領主房）", 4: "守護者房間（領主房）", 5: "守護者房間（領主房）", 6: "守護者房間（領主房）", 7: "守護者房間（領主房）", 8: "守護者房間（領主房）", 9: "雙子守護者房間（領主房）", 10: "守護者房間（領主房）" } };
var _locTimer = null;
function locationLabel(scene, floor) {
  const f = Math.min(CONFIG.MAX_FLOOR, Math.max(1, floor || 1));
  const name = LOCATION_NAMES[scene] && LOCATION_NAMES[scene][f] || (FLOOR_CONFIG[f] ? FLOOR_CONFIG[f].name : scene);
  return "FLOOR " + String(f).padStart(2, "0") + "｜" + name;
}
function showLocationWatermark(scene, floor) {
  const el = document.getElementById("locWatermark");
  if (!el)
    return false;
  el.textContent = locationLabel(scene || S.player.scene, floor || S.player.floor);
  el.classList.add("show");
  if (_locTimer)
    clearTimeout(_locTimer);
  S._wmUntil1044 = Date.now() + 2500; /* 10-4-4 名牌避讓水印顯示期間 */
  _locTimer = setTimeout(() => el.classList.remove("show"), 2500);
  return true;
}
function resolveDialoguePortrait(speaker, title, bodyHtml) {
  const norm = { argo: "ARGO", admin: "ADMIN" }[speaker] || speaker;
  if (norm && DIALOGUE_PORTRAITS[norm])
    return Object.assign({ key: norm }, DIALOGUE_PORTRAITS[norm]);
  const text = String(title || "") + " " + String(bodyHtml || "").replace(/<[^>]*>/g, " ");
  const boss = text.match(/第\s*(20|1[0-9]|[1-9])\s*層領主|領主房|BOSS/i);
  for (const pair of DIALOGUE_PORTRAIT_ALIASES) {
    if (text.includes(pair[0]))
      return Object.assign({ key: pair[1] }, DIALOGUE_PORTRAITS[pair[1]]);
  }
  if (boss && boss[1])
    return { key: "BOSS" + boss[1], src: "./assets/bosses/boss_f" + boss[1] + ".webp", name: "第 " + boss[1] + " 層領主" };
  return null;
}
function dialoguePortraitHtml(speaker, title, bodyHtml) {
  const p = resolveDialoguePortrait(speaker, title, bodyHtml);
  if (!p)
    return "";
  const dlgSrc = p.bust || p.src; /* 10-5 半身優先，失敗退小圖→隱藏（禁破圖） */
  const bust1015 = String(dlgSrc).includes("bust_yui") ? "yui" : String(dlgSrc).includes("bust_sachi") ? "sachi" : String(dlgSrc).includes("bust_lisbeth") ? "lisbeth" : ""; /* 10-5-15 */
  const hero106 = isHeroArtId106(p.key);
  const inner106 = hero106 && !heroArtEnabled106()
    ? heroProcHtml106(p.key, "bust") /* 10-6 主角對話半身程式繪製，NPC 不變 */
    : '<img class="dlgPortrait" src="' + dlgSrc + '" data-bust-src="' + dlgSrc + '" data-fallback-src="' + p.src + '" alt=""' + (p.filter ? ' style="--charTint:' + p.filter + '" data-tint="1"' : "") + ' onerror="return window.__vnImgFallback105&&window.__vnImgFallback105(this)">';
  return '<div class="dlgPortraitWrap' + (p.warn ? " warn" : "") + '"' + (bust1015 ? ' data-bust1015="' + bust1015 + '"' : "") + (hero106 ? ' data-hero-slot106="' + p.key + '" data-hero-kind106="bust" data-hero-imgclass106="dlgPortrait"' : "") + '>' + inner106 + '<div class="dlgNameBadge">' + p.name + "</div></div>"; /* 10-5-4 分段重試同 A/B 槽 */
}
function setGuidePortrait(speaker) {
  const box = document.getElementById("guideBox");
  if (!box)
    return false;
  let wrap = document.getElementById("guidePortrait");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.id = "guidePortrait";
    box.insertBefore(wrap, box.firstChild);
  }
  wrap.innerHTML = dialoguePortraitHtml(speaker, "", "");
  return true;
}
var VN_STATE = { mode: null, step: 0, lines: [], buttons: [], commission: null, npcKey: null, extraButtons: [], advanceFn: null };
/* 10-5 B槽隊長/搭檔半身＋發言者判定；缺圖fallback硬規則見 vnImgFallback105 */
var CHAR_BUST_105 = { BLACK_SWORDSMAN: "./assets/busts/bust_kirito.webp", FLASH_RAPIER: "./assets/busts/bust_asuna.webp", NOVICE: "./assets/busts/bust_novice.webp", SILICA_TAMER: "./assets/busts/bust_silica.webp", BEAST_TAMER: "./assets/busts/bust_silica.webp", KLEIN_KATANA: "./assets/busts/bust_klein.webp", RED_SAMURAI: "./assets/busts/bust_klein.webp", LISBETH: "./assets/busts/bust_lisbeth.webp", YUI: "./assets/busts/bust_yui.webp", SACHI: "./assets/busts/bust_sachi.webp", AGIL_AXE: "./assets/busts/bust_agil.webp" }; /* 10-6-8 艾基爾B槽/裝備半身 */ /* 10-5-3 B區搭檔映射：克萊因/莉茲貝特/結衣/幸 */
var CHAR_SPEAKER_NAMES_105 = { BLACK_SWORDSMAN: ["黑衣劍士", "桐人"], FLASH_RAPIER: ["閃光細劍使", "亞絲娜"], KLEIN_KATANA: ["紅髮太刀使．克萊因型", "克萊因"], SILICA_TAMER: ["馴獸使．西莉卡型", "西莉卡"], LISBETH: ["莉茲貝特"], YUI: ["結衣"], SACHI: ["幸"], AGIL_AXE: ["重裝巨斧使．艾基爾型", "艾基爾"] }; /* 10-5-3 */
function charPortrait105(charId, displayName) {
  const alias = { SILICA_TAMER: "BEAST_TAMER" }[charId] || charId; /* 10-5-3 克萊因專屬半身，不再共用RED_SAMURAI */
  const p = DIALOGUE_PORTRAITS[alias], cfg = charSpriteConfig(charId);
  let base;
  if (p)
    base = { key: charId, src: p.src, filter: p.filter || null, name: displayName };
  else if (cfg)
    base = { key: charId, src: cfg.src, filter: cfg.tint || null, name: displayName };
  else
    base = { key: charId, src: "./assets/chars/char_novice.webp", name: displayName };
  if (CHAR_BUST_105[charId])
    base.bust = CHAR_BUST_105[charId];
  else if (p && p.bust)
    base.bust = p.bust;
  return base;
}
function heroPortrait() {
  return charPortrait105(S.player.leaderId, (S.player.playerName || "無名攻略者") + "・" + leader().name);
}
function partnerPortrait105() {
  const id = S.player.partnerId;
  if (!id || id === S.player.leaderId)
    return null;
  const c = CHARACTER_ROSTER[id];
  return charPortrait105(id, c ? c.name : id);
}
function vnSpeaker105(line) {
  const sp = typeof line === "object" && line ? line.speaker : null;
  if (sp === "partner")
    return "partner";
  if (sp === "hero" || sp === "player" || sp === "leader")
    return "leader";
  if (sp === "npc")
    return "npc";
  const text = typeof line === "object" && line ? String(line.text || "") : String(line || "");
  const namesFor = (id, extra) => {
    const c = CHARACTER_ROSTER[id];
    return [c && c.name].concat(CHAR_SPEAKER_NAMES_105[id] || [], extra || []).filter(Boolean);
  };
  const pid = S.player.partnerId;
  if (pid && pid !== S.player.leaderId)
    for (const n of namesFor(pid))
      if (text.startsWith(n + "：") || text.startsWith(n + ":"))
        return "partner";
  for (const n of namesFor(S.player.leaderId, [S.player.playerName, "隊長", "我"]))
    if (text.startsWith(n + "：") || text.startsWith(n + ":"))
      return "leader";
  return "npc";
}
function vnBustRetryUrl1054(src, stage) {
  /* 10-5-4 cache-bust 重試 URL：繞過 GitHub Pages/瀏覽器快取的舊 404 與混版快取 */
  return String(src || "").split("?")[0] + "?v=10-6-9&r=" + stage;
}
function vnImgFallback105(img) {
  /* 10-5-4 GitHub Pages bust 空白根治。舊版 bust 失敗時 inline onerror 與
     sweep 的 error 監聽同事件雙觸發：第一觸發切小圖、第二觸發直接隱藏
     立繪框（A 槽框消失、B 槽退純文字，如情報官截圖），小圖沒機會顯示。
     本版：同 src 防重入＋分段重試 bust→bust cache-bust→小圖→小圖
     cache-bust→才隱藏；A/B 槽禁破圖、禁整塊留黑規則不變。 */
  try {
    const cur = img.getAttribute("src") || "";
    if (cur && img.getAttribute("data-vn-handled1054") === cur)
      return false;
    img.setAttribute("data-vn-handled1054", cur);
    const stage = +(img.getAttribute("data-vn-stage1054") || 0);
    const bustSrc = img.getAttribute("data-bust-src");
    const fb = img.getAttribute("data-fallback-src");
    if (stage === 0 && bustSrc) {
      img.setAttribute("data-vn-stage1054", "1");
      img.classList.remove("vnImgOk105");
      img.src = vnBustRetryUrl1054(bustSrc, 1);
      return false;
    }
    if (stage <= 1 && fb && fb !== bustSrc) {
      img.setAttribute("data-vn-stage1054", "2");
      if (img.classList.contains("vnBustImg105") || (img.closest && img.closest(".vnFigure105"))) {
        img.classList.remove("vnBustImg105", "vnImgOk105");
        img.classList.add("vnSmallImg105");
      } else
        img.classList.remove("vnImgOk105");
      img.removeAttribute("data-bust-key");
      img.src = fb;
      return false;
    }
    if (stage <= 2 && fb) {
      img.setAttribute("data-vn-stage1054", "3");
      img.classList.remove("vnImgOk105");
      img.src = vnBustRetryUrl1054(fb, 2);
      return false;
    }
    img.style.display = "none";
    const fig = img.closest ? img.closest(".vnFigure105") : null;
    if (fig) {
      fig.classList.add("vnFigureGone105");
      const slot = fig.closest ? fig.closest(".vnSlot105") : null;
      if (slot) {
        const remain = slot.querySelectorAll(".vnFigure105:not(.vnFigureGone105)").length;
        if (remain === 0)
          slot.classList.add("vnTextOnly105");
        else if (remain === 1 && slot.classList.contains("vnSlotB105")) {
          slot.classList.remove("vnDual105");
          slot.classList.add("vnSingle105");
        }
      }
    } else if (img.parentNode)
      img.parentNode.style.display = "none";
  } catch (e) {}
  return false;
}
if (typeof window !== "undefined")
  window.__vnImgFallback105 = vnImgFallback105;
function vnImgSweep1051(root) {
  /* 10-5-1 保底掃描＋10-5-4 延遲複查：渲染同幀不判死
     complete+naturalWidth=0（GitHub Pages 慢速/快取競態下圖可能尚未
     真正開始載入），改掛 load/error 監聽＋400/2500ms 複查；error 與
     inline onerror 雙觸發由 vnImgFallback105 同 src 防重入吸收。 */
  try {
    const scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll(".vnBustImg105,.vnSmallImg105").forEach((img) => {
      if (img.complete && img.naturalWidth > 0) {
        img.classList.add("vnImgOk105");
        return;
      }
      if (!img.getAttribute("data-sweep1051")) {
        img.setAttribute("data-sweep1051", "1");
        img.addEventListener("load", () => img.classList.add("vnImgOk105"));
        /* 10-5-4 不再另掛 error 監聽：與 inline onerror 同事件雙觸發會連跳兩段；inline＋延遲複查已覆蓋 */
      }
      const check1054 = () => {
        if (!img.isConnected)
          return;
        if (img.complete && img.naturalWidth > 0)
          img.classList.add("vnImgOk105");
        else if (img.complete && !img.classList.contains("vnImgOk105"))
          vnImgFallback105(img);
      };
      setTimeout(check1054, 400);
      setTimeout(check1054, 2500);
    });
  } catch (e) {}
  return true;
}
if (typeof window !== "undefined")
  window.__vnImgSweep1051 = vnImgSweep1051;
function vnFigureHtml105(p, active, role) {
  if (!p)
    return "";
  const bustKey = p.key === "shopItem" || p.bust && String(p.bust).includes("bust_sylvi") ? "sylvi" : "";
  const bust1015 = p.bust && String(p.bust).includes("bust_yui") ? "yui" : p.bust && String(p.bust).includes("bust_sachi") ? "sachi" : p.bust && String(p.bust).includes("bust_lisbeth") ? "lisbeth" : ""; /* 10-5-15 留白補償標記 */
  let img = "";
  const hero106 = isHeroArtId106(p.key) || role === "leader" || role === "partner";
  if (hero106 && !heroArtEnabled106())
    img = heroProcHtml106(p.key, "bust"); /* 10-6 A/B 槽主角半身程式繪製，NPC A 槽不變 */
  else if (p.bust)
    img = '<img class="vnBustImg105" alt="" data-bust-src="' + p.bust + '"' + (bustKey ? ' data-bust-key="' + bustKey + '"' : "") + (p.src ? ' data-fallback-src="' + p.src + '"' : "") + (p.filter ? ' style="--charTint:' + p.filter + '" data-tint="1"' : "") + ' onload="this.classList.add(\'vnImgOk105\')" onerror="return window.__vnImgFallback105&&window.__vnImgFallback105(this)" src="' + p.bust + '">';
  else if (p.src)
    img = '<img class="vnSmallImg105" alt="" data-bust-src="' + p.src + '" data-fallback-src="' + p.src + '"' + (p.filter ? ' style="--charTint:' + p.filter + '" data-tint="1"' : "") + ' onload="this.classList.add(\'vnImgOk105\')" onerror="return window.__vnImgFallback105&&window.__vnImgFallback105(this)" src="' + p.src + '">';
  /* 10-5-2 框內零疊字：立繪框只放純立繪，名稱僅框外下方膠囊 */
  return '<figure class="vnFigure105 ' + (active ? "vnActive" : "vnDim") + '" data-role="' + role + '"' + (bust1015 ? ' data-bust1015="' + bust1015 + '"' : "") + '><div class="vnBustBox105"' + (hero106 ? ' data-hero-slot106="' + p.key + '" data-hero-kind106="bust" data-hero-imgclass106="vnBustImg105"' : "") + '>' + img + '</div><figcaption class="dlgNameBadge vnNameCapsule105">' + p.name + "</figcaption></figure>";
}
function _vnRightHtml105(who) {
  const hero = heroPortrait(), partner = partnerPortrait105();
  let h = '<div class="vnSide vnRight vnSlot105 vnSlotB105 ' + (partner ? "vnDual105" : "vnSingle105") + '">';
  h += vnFigureHtml105(hero, who === "leader", "leader");
  if (partner)
    h += vnFigureHtml105(partner, who === "partner", "partner");
  h += '<div class="vnTextFallback105">' + hero.name + (partner ? "／" + partner.name : "") + "</div></div>";
  return h;
}
function _vnSideHtml(p, side, active) {
  if (side !== "Left")
    return _vnRightHtml105(active ? "leader" : "npc");
  if (!p)
    return '<div class="vnSide vnLeft vnSlot105 vnSlotA105 vnTextOnly105"><figure class="vnFigure105 vnActive" data-role="npc"><figcaption class="dlgNameBadge vnNameCapsule105">？？？</figcaption></figure></div>'; /* 10-5-2 無立繪只留下方膠囊 */
  return '<div class="vnSide vnLeft vnSlot105 vnSlotA105" data-portrait="' + (p.key || "") + '">' + vnFigureHtml105(p, active, "npc") + "</div>";
}
function vnLineSpeaker(line, npc) {
  return vnSpeaker105(line) === "npc" ? "npc" : "hero";
}
function _vnRender(title, opts) {
  const npc = opts.npcPortrait || resolveDialoguePortrait(opts.speaker, title, "");
  const hero = heroPortrait();
  const mode = VN_STATE.mode;
  const line = VN_STATE.lines[VN_STATE.step];
  const who = mode === "chat" ? vnSpeaker105(line) : "npc"; /* 10-5 發言者：npc/leader/partner */
  const right = _vnRightHtml105(who); /* 10-5 B槽恆為隊長單人/雙人半身（hub/dispatch 按鈕移至下方） */
  let bottom = "";
  if (mode === "hub") {
    bottom = '<p class="vnLine">' + (opts.greeting || "") + '</p><div class="vnHubBtns105">' + '<button class="vnHubBtn' + (opts.hasQuest ? " vnQuestGlow" : "") + '" id="vnQuestBtn">\uD83D\uDCDC 任務' + (opts.hasQuest ? ' <span class="vnBang">[!]</span>' : "") + "</button>" + (opts.hasStory ? '<button class="vnHubBtn vnQuestGlow" id="vnStoryBtn">' + (opts.storyLabel || "\uD83D\uDCD6 劇情") + "</button>" : "") + '<button class="vnHubBtn" id="vnShopBtn">' + opts.shopLabel + "</button>" + '<button class="vnHubBtn vnLeave" id="vnLeaveBtn">離開</button></div>';
  } else if (mode === "dispatch" && VN_STATE.commission) {
    const c = VN_STATE.commission;
    bottom = '<div class="vnCommission"><div class="vnCommTitle">\uD83D\uDCCB 任務委託單</div>' + "<div><b>任務名稱：</b>" + c.name + "</div><div><b>達成目標：</b>" + c.objective + "</div><div><b>任務獎勵：</b>" + c.reward + "</div></div>" + '<div id="storyBtns" class="vnChatBtns"></div>';
  } else {
    const text = typeof line === "object" && line ? line.text : line;
    bottom = '<p class="vnLine">' + (text || opts.greeting || "") + "</p>";
  }
  const warn = npc && npc.warn ? " warnFrame" : "";
  showPanel('<div class="storyModal vnStage vn-' + mode + warn + '"><h2 class="vnTitle">' + title + "</h2>" + '<div class="vnTop">' + _vnSideHtml(npc, "Left", mode !== "chat" || who === "npc") + right + "</div>" + '<div class="vnBottom">' + bottom + (mode === "chat" ? '<div id="storyBtns" class="vnChatBtns"></div>' : "") + "</div></div>");
  S.paused = true;
  const wrap = document.getElementById("storyBtns");
  let fired = false;
  VN_STATE.advanceFn = null;
  const fire = (b) => {
    if (fired)
      return;
    fired = true;
    if (wrap)
      wrap.querySelectorAll("button").forEach((x) => x.disabled = true);
    closePanel();
    if (b && b.fn)
      b.fn();
  };
  if (mode === "hub") {
    document.getElementById("vnQuestBtn").onclick = (e) => {
      e.stopPropagation();
      if (opts.onQuest)
        opts.onQuest();
    };
    const _sb = document.getElementById("vnStoryBtn");
    if (_sb)
      _sb.onclick = (e) => {
        e.stopPropagation();
        closePanel();
        if (opts.onStory)
          opts.onStory();
      };
    document.getElementById("vnShopBtn").onclick = (e) => {
      e.stopPropagation();
      if (opts.shopWindow) {
        if (opts.onShop)
          opts.onShop(); /* 10-5 開啟商店→紅色獨立視窗，對話 A/B 立繪保留 */
      } else {
        closePanel();
        if (opts.onShop)
          opts.onShop();
      }
    };
    document.getElementById("vnLeaveBtn").onclick = (e) => {
      e.stopPropagation();
      closePanel();
    };
  } else if (mode === "chat") {
    const last = VN_STATE.step >= VN_STATE.lines.length - 1;
    if (!last) {
      let _advDone = false;
      const adv = () => {
        if (_advDone)
          return;
        _advDone = true;
        VN_STATE.advanceFn = null;
        VN_STATE.step++;
        _vnRender(title, opts);
      };
      VN_STATE.advanceFn = adv;
      const tri = document.createElement("button");
      tri.className = "vnTriBtn";
      tri.type = "button";
      tri.setAttribute("aria-label", "下一步");
      tri.innerHTML = '<span class="vnTriShape"></span>';
      tri.onclick = (e) => {
        e.stopPropagation();
        adv();
      };
      const _vb = document.querySelector(".vnBottom");
      if (_vb) {
        _vb.appendChild(tri);
        _vb.classList.add("vnAdvance");
        _vb.onclick = (e) => {
          if (e.target.closest("button"))
            return;
          adv();
        };
      }
      for (const b of VN_STATE.extraButtons || []) {
        const eb = document.createElement("button");
        eb.textContent = b.label;
        eb.onclick = (e) => {
          e.stopPropagation();
          fire(b);
        };
        wrap.appendChild(eb);
      }
    } else if (VN_STATE.commission) {
      const db = document.createElement("button");
      db.className = "vnGoldBtn";
      db.textContent = "查看任務委託單 ▶";
      db.onclick = (e) => {
        e.stopPropagation();
        VN_STATE.mode = "dispatch";
        _vnRender(title, opts);
      };
      wrap.appendChild(db);
    } else {
      for (const b of VN_STATE.buttons) {
        const btn = document.createElement("button");
        btn.textContent = b.label;
        btn.onclick = (e) => {
          e.stopPropagation();
          fire(b);
        };
        wrap.appendChild(btn);
      }
      const close = document.createElement("button");
      close.textContent = "離開";
      close.onclick = (e) => {
        e.stopPropagation();
        if (fired)
          return;
        fired = true;
        closePanel();
      };
      wrap.appendChild(close);
    }
  } else if (mode === "dispatch") {
    for (const b of VN_STATE.buttons) {
      const btn = document.createElement("button");
      btn.className = /接取|領獎|領取|完成教學/.test(b.label) ? "vnGoldBtn" : "";
      btn.textContent = b.label;
      btn.onclick = (e) => {
        e.stopPropagation();
        fire(b);
      };
      wrap.appendChild(btn);
    }
    const close = document.createElement("button");
    close.textContent = "離開";
    close.onclick = (e) => {
      e.stopPropagation();
      if (fired)
        return;
      fired = true;
      closePanel();
    };
    wrap.appendChild(close);
  }
  return true;
}
function openNpcHub(kind, opts) {
  opts = opts || {};
  VN_STATE.mode = "hub";
  VN_STATE.step = 0;
  VN_STATE.lines = [];
  VN_STATE.buttons = [];
  VN_STATE.commission = null;
  VN_STATE.npcKey = kind;
  const npc = resolveDialoguePortrait(kind, "", "");
  const name = npc ? npc.name : kind;
  return _vnRender(name, {
    speaker: kind,
    npcPortrait: npc ? Object.assign({ key: kind }, npc) : null,
    hasQuest: !!opts.hasQuest,
    shopLabel: opts.shopLabel || "\uD83C\uDFEA 開啟商店",
    shopWindow: !!opts.shopWindow,
    greeting: opts.greeting || (NPC_HEAD_LINES[kind] || "歡迎，攻略者。"),
    onQuest: opts.onQuest,
    onShop: opts.onShop,
    hasStory: !!opts.hasStory,
    storyLabel: opts.storyLabel,
    onStory: opts.onStory
  });
}
function openStoryModal(title, bodyHtml, buttons, speaker, opts) {
  opts = opts || {};
  let lines = opts.lines && opts.lines.length ? opts.lines.slice() : String(bodyHtml || "").split(/<br\s*\/?>/i).map((s) => s.trim()).filter(Boolean);
  if (!lines.length)
    lines = [""];
  VN_STATE.lines = lines;
  VN_STATE.step = 0;
  VN_STATE.buttons = buttons || [];
  VN_STATE.commission = opts.commission || null;
  VN_STATE.npcKey = speaker || null;
  VN_STATE.extraButtons = opts.extraButtons || [];
  const npc = resolveDialoguePortrait(speaker, title, bodyHtml);
  const renderOpts = { speaker, npcPortrait: npc };
  if (VN_STATE.commission && lines.length <= 1) {
    VN_STATE.mode = "dispatch";
    return _vnRender(title, renderOpts);
  }
  VN_STATE.mode = "chat";
  return _vnRender(title, renderOpts);
}
function storyChapterStatus(q, idx) {
  ensureQuestState();
  const st = S.player.mainQuests[q.floor];
  if (!st)
    return "lock";
  if (st.state === "done" || st.state === "ready")
    return "done";
  if (st.state === "active")
    return idx < st.step ? "done" : idx === st.step ? "now" : "lock";
  return "lock";
}
function openStoryLog(floor, tab) {
  ensureQuestState();
  tab = tab || "main";
  const f = Math.min(20, Math.max(1, floor || 1));
  const tabs = '<div class="storyLogTabs handbookTabs"><button data-handtab="main" class="' + (tab === "main" ? "sel" : "") + '">⚔️ 主線</button><button data-handtab="bond" class="' + (tab === "bond" ? "sel" : "") + '">\uD83D\uDC9E 人物</button><button data-handtab="side" class="' + (tab === "side" ? "sel" : "") + '">\uD83C\uDFA3 支線</button><button data-handtab="story" class="' + (tab === "story" ? "sel" : "") + '">\uD83D\uDCD6 劇情</button></div>';
  let h = "<h2>\uD83D\uDCD6 冒險手冊（Adventure Log）</h2>" + tabs;
  if (tab === "bond") {
    const bs = S.player.bondStories || {};
    h += "<p>7 位夥伴個人羈絆線：通關指定樓層後駐守該層城鎮（\uD83D\uDC9E），以指定角色為主控隊長對話推進 3 幕獲得永久加成；非指定隊長只會閒聊。</p>";
    for (const s of CHARACTER_STORIES) {
      const st = bs[s.charId] || { act: 0, done: false };
      h += '<div class="storyChapter"><h3>\uD83D\uDC9E ' + s.name + "《" + s.title + "》 " + (st.done ? '<span class="stDone">✅ 已完成</span>' : st.act > 0 ? '<span class="stNow">▶ 第 ' + (st.act + 1) + "/3 幕</span>" : '<span class="stLock">\uD83D\uDD12 未開始</span>') + "</h3>" + "<p>駐守：第 " + s.floor + " 層城鎮｜所需主控隊長：" + s.requiredLeaders.map((id) => CHARACTER_ROSTER[id].name).join(" 或 ") + "</p><p>獎勵：" + s.rewardDesc + "</p></div>";
    }
    h += "<h3>\uD83D\uDCD6 9 角故事線（接取/續接，不卡主線）</h3>";
    for (const seg of CHARACTER_STORY_LINES) {
      const _done = !!(S.player.storyLines && S.player.storyLines[seg.id]);
      const _avail = storyLineAvailable(seg);
      h += '<div class="storyChapter"><h3>' + CHARACTER_ROSTER[seg.charId].name + "《" + seg.title + "》 " + (_done ? '<span class="stDone">✅ 已完成</span>' : _avail ? '<span class="stNow">▶ 可接取</span>' : '<span class="stLock">\uD83D\uDD12 ' + storyLineLockReason(seg) + "</span>") + "</h3>" + "<p>接取：第 " + seg.floor + " 層" + (seg.requireBoss ? "｜續接條件：通關第 " + seg.requireBoss + " 層" : "") + (seg.requireTeam ? "｜續接條件：F3 組隊開放" : "") + "</p>" + (_avail ? '<button data-storyline="' + seg.id + '">接取故事線</button>' : "") + "</div>";
    }
  } else if (tab === "side") {
    const sq = ensureSideState() || {};
    h += "<p>特定樓層城鎮觸發的奇遇支線。</p>";
    for (const q of SIDE_QUESTS) {
      const st = sq[q.id] || { state: "available" };
      h += '<div class="storyChapter"><h3>\uD83C\uDFA3 第 ' + q.floor + " 層《" + q.title + "》 " + (st.state === "done" ? '<span class="stDone">✅ 已完成</span>' : st.state === "active" ? '<span class="stNow">▶ 進行中</span>' : '<span class="stLock">未接取</span>') + "</h3>" + "<p>" + q.desc + "</p><p>目標：" + q.objective.label + "｜獎勵：" + questRewardCol(q) + " Col＋" + ITEM_CONFIG[q.rewardItem].name + (q.requireBoss ? "｜接取條件：通關第 " + q.requireBoss + " 層" + (sideQuestAvailable(q) ? "（已達成）" : "（未達成）") : "") + "</p></div>";
    }
  } else if (tab === "story") {
    const read = S.player.storyReadFlags || {};
    const catName = { main: "主線事件", resident: "駐守NPC", partner: "夥伴個人線", side: "支線", npc: "NPC過場（莉茲貝特/結衣/幸）" };
    h += "<p>結構化劇情節點 " + STORY_SCRIPTS.length + " 個（主線8/駐守4/夥伴7/支線3/NPC過場3），已讀 " + Object.keys(read).length + "；城鎮NPC頭上✦表示有未讀劇情，功能NPC於對話選單點「\uD83D\uDCD6 劇情」，已讀不重播。</p>";
    for (const s of STORY_SCRIPTS) {
      const done = !!read[s.id];
      h += '<div class="storyChapter"><h3>\uD83D\uDCD6 ' + catName[s.cat] + "《" + s.title + "》 " + (done ? '<span class="stDone">✅ 已讀</span>' : '<span class="stLock">未讀</span>') + "</h3>" + "<p>觸發：第 " + s.trigger.floorId + " 層" + (s.trigger.floorMode === "min" ? "起" : "") + "・" + (s.trigger.scene || "任意場景") + "・NPC " + s.trigger.targetId + "</p></div>";
    }
  } else {
    const q = MAIN_QUESTS.find((x) => x.floor === f);
    h += "<p>第 1~20 層主線共 240 章（每層 12 章：城鎮對話/野外討伐/材料/迷宮推進/紀念章/轉折交報/領主）" + (S.player.bossCleared && S.player.bossCleared[10] ? "｜紅袍神秘人已宣告上層試煉開始" : "") + "</p>";
    h += '<div class="storyLogTabs">' + MAIN_QUESTS.map((x) => '<button data-storyfloor="' + x.floor + '" class="' + (x.floor === f ? "sel" : "") + '">第 ' + x.floor + " 層</button>").join("") + "</div>";
    const _med = medalStatus(f);
    h += '<div class="storyChapter"><h3>\uD83C\uDFC5 第 ' + f + " 層紀念章（" + FLOOR_STORY_THEMES[f] + "） " + (_med.owned ? '<span class="stDone">✅ 已收集 x' + _med.count + "</span>" : '<span class="stLock">未收集</span>') + "</h3>" + "<p>迷宮菁英掉率 " + Math.round(_med.rate * 100) + "%｜累計保底 " + _med.pity + "/" + _med.pityMax + " 擊｜手冊兌換 " + _med.exchangeCol + " Col（持有 " + S.player.col + " Col）｜全層收集 " + Object.keys(MEDAL_CONFIG).filter((x) => (S.player.bag[MEDAL_CONFIG[x].itemId] || 0) > 0).length + "/20</p>" + (_med.owned ? "" : '<button data-medal-exchange="' + f + '">兌換紀念章（' + _med.exchangeCol + " Col）</button>") + "</div>";
    h += "<h3>第 " + f + " 層《" + q.title + "》</h3>";
    q.steps.forEach((st, i) => {
      const status = storyChapterStatus(q, i);
      const badge = status === "done" ? '<span class="stDone">✅ 已完成</span>' : status === "now" ? '<span class="stNow">▶ 進行中</span>' : '<span class="stLock">\uD83D\uDD12 未解鎖</span>';
      h += '<div class="storyChapter"><h3>' + st.id + "【" + st.title + "】 " + badge + "</h3>";
      h += '<p class="dlgKind">目標</p><p>' + st.label + "</p>";
      const intro = st.introDialogue || st.dialogue || [];
      if (intro.length)
        h += '<p class="dlgKind">章節對白</p>' + intro.map((l) => "<p>" + l + "</p>").join("");
      if (st.completeDialogue && st.completeDialogue.length)
        h += '<p class="dlgKind">完成對白</p>' + st.completeDialogue.map((l) => "<p>" + l + "</p>").join("");
      h += "</div>";
    });
  }
  h += '<button data-close="1">離開</button>';
  showPanel(h);
  document.querySelectorAll("[data-storyfloor]").forEach((b) => b.onclick = () => openStoryLog(+b.dataset.storyfloor, "main"));
  document.querySelectorAll("[data-handtab]").forEach((b) => b.onclick = () => openStoryLog(f, b.dataset.handtab));
  document.querySelectorAll("[data-medal-exchange]").forEach((b) => b.onclick = () => {
    if (exchangeMedal(+b.dataset.medalExchange))
      openStoryLog(f, "main");
  });
  document.querySelectorAll("[data-storyline]").forEach((b) => b.onclick = () => openStoryLine(b.dataset.storyline));
  { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
  return true;
}

export { bindInfo1067, decorateInfoPanel1067, showBossClear1064, hasBetterEquip1064, anyBetterEquip1064, syncEquipUpgradeDots1064, bestBagPower1064, heroProcHtml106, syncHeroArtMenu106, refreshHeroArtDom106, toggleHeroArt106, charAvatarHtml, NPC_HEAD_LINES, npcHeadHtml, openSquad, rarityOf, rarityTierOf, RARITY_TIER_NAME, itemIconKind, _SVG_PATHS, itemIconHtml, _logSeen, chatFilter, chatRows, questExpanded, hudCollapsed, logMsg, questText, nearInteractable, npcLines, _uiCache, _setText, updatePatch6UI, shopWindowEl105, isShopHtml105, shopWindowOpen105, openShopWindow105, closeShopWindow105, sylviWink105, showPanel, closePanel, _shopSel, shopDetailHtml, shopStockHtml, bindShopButtons, openItemShop, openEquipShop, openShop, openGate, requestFloor, confirmMeat, EQUIP_SLOTS2, EQUIP_SLOT_NAME, equipCharId, equipCompareText, bagDetailHtml, openBag, equipSlotHtml, equipBustHtml1018, applyEquipChange, applyEquipUnequip, applyEquipSwap, openEquip, openStats, upgradeTier, openForge, touchCdBtns, updateTouchCd, joy, joyKnob, joyUpdate, joyEnd, syncJoyKnob, ensureSprintButton, syncSwitchBox, applyChatExpanded, setChatExpanded, setQuestExpanded, toggleQuestExpanded, touchVisible1045, syncDlgTouch1051, syncKbdFab1045, applyTouchUi1045, toggleTouchUi1045, initKbdFab1045, setHudCollapsed, toggleHudCollapsed, setChatRows, syncChatDock, setChatDocked, toggleChatDock, _swBind, syncMenuDot, toggleSaoMenuGroup, syncSoundMenuItem, toggleSaoMenu, closeSaoMenu, openRename, returnToLinkStart, openVersion, obEl, bsSplashDismissed, dismissBsSplash, initBsSplash, showLinkStart, showOnboardBranch, showCreatePanel, finishOnboarding, revealHud1044, createCharacter, continueGame, clearSaveToLinkStart, showIntroWarning, startKayabaGuide, applyOpeningStep, applyGuideStep, nextGuideStep, skipGuide, finishOpeningToTutorial, finishGuide, openChatInput, closeChatInput, activateGM, sendChatMessage, dismissIntroWarning, syncSaoMenuLocks, drawMiniMap, miniMapMode1062, setMiniMapMode1062, cycleMiniMap1062, getMiniMapMode1062, barName1062, ITEM_BAR_KEY_1063, getItemBarSlots1063, setItemBarSlot1063, resetItemBar1063, applyItemBar1063, openShortcut1063, initUi, LOCATION_NAMES, _locTimer, locationLabel, showLocationWatermark, resolveDialoguePortrait, dialoguePortraitHtml, setGuidePortrait, VN_STATE, CHAR_BUST_105, CHAR_SPEAKER_NAMES_105, charPortrait105, heroPortrait, partnerPortrait105, vnSpeaker105, vnImgFallback105, vnImgSweep1051, vnFigureHtml105, _vnRightHtml105, _vnSideHtml, vnLineSpeaker, _vnRender, openNpcHub, openStoryModal, storyChapterStatus, openStoryLog, chatDocked, _chatDockSig };
