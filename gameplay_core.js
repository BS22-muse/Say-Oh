// 10-5-7（承接 10-5-6；原 10-5-3R）
// gameplay_core.js — 玩法系統（根目錄）：移動/劍技/怪物領主 AI/Switch/任務/經濟/鍛造/GM（由 10-5-3 託管單檔 bundle gameplay_core 區段拆出，數值不改）。

import { ARGO_QUEST_CONFIG, BALANCE_1026, BOSS_CONFIG, BOSS_DROPS, CHARACTER_ROSTER, CHARACTER_STORIES, CHARACTER_STORY_LINES, CONFIG, FLOOR_THEMES, ITEM_CONFIG, LANDMARK_LAYOUT, LOOT_TABLES, MAIN_QUESTS, MAX_MOVE_SPEED, MEDAL_CONFIG, MIN_RECOVERY_TIME, MONSTER_CONFIG, NPC_CONFIG, POTION_TIERS_1023, RABBIT_CFG, RARITY_TIERS, SCENE_CONFIG, SHOP_CONFIG, SIDE_QUESTS, SIGNATURE_GEAR, SPEED_MULT, STORY_SCRIPTS, TOWN_RIVER_1041, townConfig1066, townScale1066, townRiverBridges1066, TUTORIAL_Q0, UPGRADE_CONFIG, VFX_CONFIG, VFX_SKILL_OF, VFX_ULT_OF, WEAPON_TYPES, WEAPON_TYPE_OF, achBossHit, achEvent, beginBattle, biomeForFloor1045, bossExtraGuaranteeCount, bossGuaranteeDowngrades, bossLastAttackItemFor, capGuaranteedRarityItem, downgradeGuaranteedItem, endBattle, equipmentDropChance, forgeMatDropsForFloor, forgeTierFor, getUpgradeLv, grantQuestRewardItem, noteBattleAggro, questRewardCol, questStateOf, rarityOfItem, rarityWeightsFor, rollEquipmentDrop, salvageYieldFor, salvageYieldText, scaledCol, sellPriceFor, setUpgradeLv, townRiverCenterY1041, townSolidRadius1041, fieldRiverAt1065, fieldShapeBlocked1065, FIELD_SHAPE_1065, fieldRiverCenterX1065, townThemeForFloor, uniqueGuaranteedItem } from './data/index.js?v=10-6-7';
import { S, SoundSynth, TileAssets, angDiff, clamp, dist, fogActive, hasLOS, hash2, joyVec, keys, line, mouseWorld, moveEntity, mulberry, save, screenToWorld, trapPhaseAt, walkable } from './engine_core.js?v=10-6-7';
import { closePanel, ensureSprintButton, logMsg, npcLines, openEquipShop, openForge, openGate, openItemShop, openNpcHub, openShop, openSquad, openStoryModal, rarityOf, requestFloor, showLocationWatermark, showPanel, startKayabaGuide, sylviWink105, syncSaoMenuLocks, updatePatch6UI, showBossClear1064 } from './ui_core.js?v=10-6-7';

function vfxForSkill(slot) {
  const wt = WEAPON_TYPE_OF[S.player.equip.WEAPON] || "SWORD";
  return VFX_CONFIG.SKILL_VFX[VFX_SKILL_OF[wt][slot - 1]];
}
function spawnSkillVfx(cfg) {
  if (!cfg)
    return;
  S.player._vfxCfg = cfg;
  S.vfxFx.push({ x: S.player.x, y: S.player.y, face: S.player.face, cfg, t: 0, dur: 0.38 });
  if (S.vfxFx.length > 24)
    S.vfxFx.shift();
}
function weaponGlowColor() {
  const lv = weaponUpgradeLv(), g = VFX_CONFIG.SYSTEM_VFX.WEAPON_GLOW_TIERS;
  return lv >= 13 ? "#ffd76a" : lv >= 10 ? g.TIER_10 : lv >= 7 ? g.TIER_7 : lv >= 4 ? g.TIER_4 : null;
}
function weaponMaxUpgradeLv(wid) {
  if (wid === "WPN_ELUCIDATOR" && S.player && S.player.elucidatorPlus20)
    return 20;
  return wid === UPGRADE_CONFIG.holyWeaponId ? UPGRADE_CONFIG.holyMaxLevel : UPGRADE_CONFIG.maxLevel;
}
function updateVfx(dt) {
  for (const f of S.vfxFx)
    f.t += dt;
  S.vfxFx = S.vfxFx.filter((f) => f.t < f.dur);
  S.switchFlashT = Math.max(0, S.switchFlashT - dt);
}
function weaponType() {
  return WEAPON_TYPES[WEAPON_TYPE_OF[S.player.equip.WEAPON] || "SWORD"];
}
function leader() {
  return CHARACTER_ROSTER[S.player.leaderId] || CHARACTER_ROSTER.NOVICE;
}
function equipOfChar(charId) {
  if (!charId || !S.player)
    return { WEAPON: null, ARMOR: null, ACCESSORY: null };
  if (charId === S.player.leaderId)
    return S.player.equip;
  const cs = S.player.charStates && S.player.charStates[charId];
  return cs && cs.equip || { WEAPON: null, ARMOR: null, ACCESSORY: null };
}
function signatureActive(charId) {
  const sig = SIGNATURE_GEAR[charId];
  if (!sig || !S.player)
    return false;
  if (charId !== S.player.leaderId && charId !== S.player.partnerId)
    return false;
  return equipOfChar(charId)[sig.slot] === sig.itemId;
}
function activeSignatures() {
  return [S.player.leaderId, S.player.partnerId].filter((id) => id && signatureActive(id)).map((id) => ({ charId: id, charName: CHARACTER_ROSTER[id].name, ...SIGNATURE_GEAR[id] }));
}
function skillDamageMult() {
  return signatureActive("BLACK_SWORDSMAN") ? 1.25 : 1;
}
function equipPower(id) {
  const it = ITEM_CONFIG[id];
  if (!it || !it.slot)
    return 0;
  if (it.slot === "WEAPON")
    return Math.round((it.atk || 0) * (1 + UPGRADE_CONFIG.atkPerLevelPct * getUpgradeLv("leader", "WEAPON", id)));
  if (it.slot !== "ACCESSORY")
    return Math.round((it.def || 0) * 8 + (it.hpBonus || 0) / 10 + (it.str || 0) * 6);
  return Math.round((it.str || 0) * 6 + ({ ACC_WIND_BOOTS: 30, ACC_SHADOW_EMBLEM: 40, ACC_PINA_AMULET: 50 }[id] || 0));
}
function isUpgradeEquip(id, charId) {
  const it = ITEM_CONFIG[id];
  if (!it || !it.slot)
    return false;
  const cur = equipOfChar(charId || S.player.leaderId)[it.slot];
  if (cur === id)
    return false;
  return equipPower(id) > (cur ? equipPower(cur) : 0);
}
function itemDesc(id) {
  const it = ITEM_CONFIG[id];
  if (!it)
    return "";
  const special = { ACC_WIND_BOOTS: "移動速度+10%", ACC_SHADOW_EMBLEM: "暴擊率+20%", ACC_BERSERKER_CHARM: "攻擊+10%", ARMOR_COAT_OF_MIDNIGHT: "暴擊率+8%", POTION_HP_SMALL: "固定回復 200 HP（搭檔力竭時改為復活搭檔50% HP）", POTION_HP_MID: "固定回復 1200 HP（搭檔力竭時改為復活搭檔50% HP）", POTION_HP_LARGE: "固定回復 2500 HP（搭檔力竭時改為復活搭檔50% HP）", POTION_HP_ELIXIR: "固定回復 4000 HP（搭檔力竭時改為復活搭檔50% HP）", MAT_LEGEND_CORE: "金色（傳說）裝備強化材料，F16–F20 掉落／拆解金裝取得；重複或低裝等金裝另得重鑄胚子", CRYSTAL_TELEPORT: "傳送回城鎮（領主房禁用）", CRYSTAL_ANTIDOTE: "解除中毒", POTION_ATK_BUFF: "攻擊+25%，持續30秒", REVIVE_CRYSTAL: "死亡時自動消耗，以20% HP復活（單場戰鬥上限1次）", REVIVE_CRYSTAL_NORMAL: "7層以上死亡當下彈窗使用，滿血復活", REVIVE_CRYSTAL_ADVANCED: "城鎮編隊所事後復活已陣亡夥伴", RAGOUT_RABBIT_MEAT: "食用永久HP+50，或商店出售2000 Col", PROTECT_STONE: "武器強化失敗時抵銷降級", MAT_REFORGE_EMBRYO: "重複／低裝等金裝拆解取得；鍛造勾選保護時可代保護石抵銷降級" };
  let d = [];
  if (it.atk)
    d.push("ATK " + it.atk);
  if (it.def)
    d.push("DEF " + it.def);
  if (it.hpBonus)
    d.push("HP上限+" + it.hpBonus);
  if (it.str)
    d.push("STR+" + it.str);
  if (special[id])
    d.push(special[id]);
  for (const cid in SIGNATURE_GEAR)
    if (SIGNATURE_GEAR[cid].itemId === id)
      d.push("【" + CHARACTER_ROSTER[cid].name + "專屬・" + SIGNATURE_GEAR[cid].name + "】" + SIGNATURE_GEAR[cid].desc);
  if (it.slot)
    d.push("綜合戰力 " + equipPower(id));
  return d.join("／") || "素材／消耗品";
}
function healFullParty(reason) {
  if (!S.player)
    return false;
  syncPartner();
  S.player.hp = maxHp();
  S.player.poison = 0;
  S.player.stun = 0;
  S.player.slowT = 0;
  if (S.partner) {
    S.partner.hp = partnerMaxHp();
    S.partner.down = false;
    S.player._partnerHp = S.partner.hp;
    S.player._partnerDown = false;
  }
  if (S.player.charStates) {
    for (const id in S.player.charStates)
      S.player.charStates[id].hpRatio = 1;
  }
  floater(S.player, "✚ FULL HEAL", FLOATER_1043.colors.heal, "heal"); /* 10-4-3：回血翠綠 */
  if (S.partner)
    floater(S.partner, "✚ FULL HEAL", FLOATER_1043.colors.heal, "heal");
  spawnSkillVfx({ trailColor: "#3ddc5a", coreColor: "#bfffc9", hitstopSec: 0, shakeIntensity: 0 });
  if (SoundSynth.playHeal)
    SoundSynth.playHeal();
  return true;
}
function bossReqLevel(floor) {
  return floor * 4 - 2;
}
function partnerMaxHp() {
  const c = CHARACTER_ROSTER[S.player.partnerId];
  return c ? Math.ceil((c.baseHp + (S.player.level - 1) * 30) * 2.5) : 0;
}
function ensureTeamState() {
  const p = S.player;
  if (!p)
    return false;
  if (p.teamUnlocked == null)
    p.teamUnlocked = !!(p.partnerId || p.bossCleared && p.bossCleared[3] || (p.unlocked || 1) > 3 || p.mainQuests && p.mainQuests[3] && p.mainQuests[3].state === "done");
  if (!p.teamUnlocked && (p.bossCleared && p.bossCleared[3] || p.mainQuests && p.mainQuests[3] && p.mainQuests[3].state === "done"))
    p.teamUnlocked = true;
  return !!p.teamUnlocked;
}
var TEAM_LOCK_TEXT = "組隊/Switch 將於第 3 層黑貓團事件後開放（F1-F2 單人攻略；閃光細劍使 FLASH_RAPIER 於 F2 迷宮相遇、莉茲貝特 LISBETH 於 F3 野外相遇，F3 後正式編隊）";
function unlockChar(id, msg) {
  if (!CHARACTER_ROSTER[id])
    return false;
  S.player.unlockedChars = S.player.unlockedChars || ["NOVICE"];
  if (S.player.unlockedChars.includes(id))
    return false;
  S.player.unlockedChars.push(id);
  /* 10-3-1 成就專攻修復：新解鎖角色立即初始化 charStates，編入搭檔後雙人裝備不崩 */
  S.player.charStates = S.player.charStates || {};
  if (!S.player.charStates[id])
    S.player.charStates[id] = { hpRatio: 1, equip: { WEAPON: null, OFFHAND: null, HELM: null, ARMOR: null, GLOVES: null, BOOTS: null, ACCESSORY: null } };
  S.bannerColor = null;
  S.banner = "【劇情】" + msg + " 解鎖角色：" + CHARACTER_ROSTER[id].name + "！" + (ensureTeamState() ? "回城按P或編隊鈕編隊" : "（" + TEAM_LOCK_TEXT + "）");
  S.bannerT = 6;
  save(true);
  return true;
}
function syncPartner() {
  if (!ensureTeamState()) {
    S.partner = null;
    return;
  }
  if (!S.player.partnerId || S.player.partnerId === S.player.leaderId || (S.player.deadChars || []).includes(S.player.partnerId)) {
    if (S.player.partnerId === S.player.leaderId)
      S.player.partnerId = null;
    S.partner = null;
    return;
  }
  if (!S.partner || S.partner.id !== S.player.partnerId)
    S.partner = { id: S.player.partnerId, x: S.player.x + 1, y: S.player.y, hp: S.player._partnerHp != null ? clamp(S.player._partnerHp, 0, partnerMaxHp()) : partnerMaxHp(), face: 0, atkCd: 0, flash: 0, down: !!S.player._partnerDown, z: 0, stuckT: 0 };
  if (S.player.scene === "TOWN") {
    S.partner.hp = partnerMaxHp();
    S.partner.down = false;
    S.player._partnerHp = S.partner.hp;
    S.player._partnerDown = false;
  }
}
function ensureCharStates() {
  const p = S.player;
  p.charStates = p.charStates || {};
  for (const id of [p.leaderId, p.partnerId]) {
    if (!id)
      continue;
    if (!p.charStates[id])
      p.charStates[id] = { hpRatio: 1, equip: id === p.leaderId ? Object.assign({}, p.equip) : { WEAPON: null, ARMOR: null, ACCESSORY: null } };
    if (!p.charStates[id].equip)
      p.charStates[id].equip = id === p.leaderId ? Object.assign({}, p.equip) : { WEAPON: null, ARMOR: null, ACCESSORY: null };
  }
  return p.charStates;
}
function syncCharState() {
  const p = S.player;
  ensureCharStates();
  p.charStates[p.leaderId] = { hpRatio: clamp(p.hp / maxHp(), 0, 1), equip: Object.assign({}, p.equip) };
  if (p.partnerId)
    p.charStates[p.partnerId] = { hpRatio: S.partner ? clamp(S.partner.hp / Math.max(1, partnerMaxHp()), 0, 1) : (p.charStates[p.partnerId] && p.charStates[p.partnerId].hpRatio) != null ? p.charStates[p.partnerId].hpRatio : 1, equip: p.charStates[p.partnerId] && p.charStates[p.partnerId].equip || { WEAPON: null, ARMOR: null, ACCESSORY: null } };
  return p.charStates;
}
function _preferredWeaponId(charId) {
  const wt = CHARACTER_ROSTER[charId].preferredWeapon;
  const owned = Object.keys(WEAPON_TYPE_OF).filter((id) => WEAPON_TYPE_OF[id] === wt && S.player.bag[id] > 0);
  if (owned.length)
    return owned.sort((a, b) => (ITEM_CONFIG[b].atk || 0) - (ITEM_CONFIG[a].atk || 0))[0];
  return { SWORD: "WPN_TRAINING_SWORD", RAPIER: "WPN_KNIGHT_RAPIER", AXE: "WPN_HEAVY_BATTLEAXE", KATANA: "WPN_YOKAI_KATANA" }[wt] || "WPN_TRAINING_SWORD";
}
function trySwitch() {
  const rej = (m) => {
    S.bannerColor = null;
    S.banner = m;
    S.bannerT = 2;
    return false;
  };
  if (S.player.dead || S.paused)
    return false;
  if (S.player.scene === "TOWN")
    return rej("Switch只能在野外/迷宮/領主房使用");
  if (!ensureTeamState())
    return rej("\uD83D\uDD12 " + TEAM_LOCK_TEXT);
  if (!S.player.partnerId)
    return rej("尚無搭檔：解鎖角色後回城按P或編隊鈕編隊");
  if (!S.partner || S.partner.down || S.partner.hp <= 0)
    return rej("搭檔力竭中，回城或使用回復藥水可復活（Q 已鎖定）");
  if ((S.player.switchCd || 0) > 0)
    return rej("Switch冷卻中 " + S.player.switchCd.toFixed(1) + "秒");
  if (S.player.stun > 0 || S.player.state !== "idle")
    return rej("劍技硬直中無法 Switch（防取消硬直）");
  if (!walkable(S.partner.x, S.partner.y) || !walkable(S.player.x, S.player.y) || !hasLOS(S.player, S.partner))
    return rej("Switch失敗：目標位置不可站立或隔牆");
  syncCharState();
  const oldLeader = S.player.leaderId, newLeader = S.player.partnerId;
  const oldHpRatio = clamp(S.player.hp / maxHp(), 0, 1), newHpRatio = clamp(S.partner.hp / Math.max(1, partnerMaxHp()), 0, 1);
  const px = S.player.x, py = S.player.y, pf = S.player.face;
  S.player.x = S.partner.x;
  S.player.y = S.partner.y;
  S.player.face = S.partner.face;
  S.partner.x = px;
  S.partner.y = py;
  S.partner.face = pf;
  S.player.leaderId = newLeader;
  S.player.partnerId = oldLeader;
  S.partner.id = oldLeader;
  const cs = ensureCharStates();
  S.player.equip = Object.assign({ WEAPON: null, ARMOR: null, ACCESSORY: null }, cs[newLeader] && cs[newLeader].equip || {});
  if (WEAPON_TYPE_OF[S.player.equip.WEAPON] !== CHARACTER_ROSTER[newLeader].preferredWeapon) {
    const wid = _preferredWeaponId(newLeader);
    if (S.player.bag[wid] > 0) {
      addItem(wid, -1);
      if (S.player.equip.WEAPON)
        addItem(S.player.equip.WEAPON, 1);
      S.player.equip.WEAPON = wid;
    }
  }
  S.player.hp = Math.max(1, Math.round(maxHp() * newHpRatio));
  S.partner.hp = Math.max(1, Math.round(partnerMaxHp() * oldHpRatio));
  S.partner.down = false;
  S.player._partnerHp = S.partner.hp;
  S.player._partnerDown = false;
  S.player.switchCd = 10;
  achEvent("switch", {});
  SoundSynth.playSwitch();
  S.player.iframes = Math.max(S.player.iframes, 1.2);
  S.partner.iframes = 1.2;
  S.player.swing = 0.4;
  S.player.swingKind = "skill2";
  const c = CHARACTER_ROSTER[newLeader], sk = c.switchSkill;
  S.switchFlashT = VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.duration;
  floater(S.player, "SWITCH!! " + sk.name, VFX_CONFIG.SYSTEM_VFX.SWITCH_FLASH.color);
  floater(S.partner, "✦", "#ffd76a");
  S.bannerColor = null;
  S.banner = "SWITCH! 控制權互換 → " + c.name + " " + sk.name;
  S.bannerT = 2.5;
  for (const m of [...S.monsters])
    if (m.hp > 0 && dist(S.player, m) <= 2.6 && hasLOS(S.player, m))
      hitMonster(m, Math.round(playerAtk() * sk.mult * 0.4), true, 0.3);
  if (sk.buff === "atk")
    S.player.buffAtkT = 5;
  if (sk.buff === "crit")
    S.player.buffCritT = 5;
  if (sk.buff === "shield") {
    S.player.buffShieldT = 4;
    S.player.tauntT = 4;
  }
  if (sk.buff === "allStats") {
    S.player.buffAllT = 8;
    floater(S.player, "全屬性 +15%（8秒）", "#b8a8ff");
  }
  if (sk.buff === "heal") { const _hb1043 = S.player.hp; S.player.hp = Math.min(maxHp(), S.player.hp + maxHp() * (signatureActive("SILICA_TAMER") ? 0.3 : 0.15)); healFloater1043(S.player, S.player.hp - _hb1043); } /* 10-4-3 */
  if (sk.buff === "flame") {
    S.player.buffAtkT = 6;
    for (const m of [...S.monsters])
      if (m.hp > 0 && dist(S.player, m) <= 3.2)
        m.burnT = 3;
    floater(S.player, "火炎太刀斬！灼燒周圍敵人", "#ff9a3d");
  }
  if (sk.buff === "dragonHeal") {
    const _dbl = signatureActive("SILICA_TAMER");
    S.player.hot = Math.max(S.player.hot || 0, (_dbl ? 4 : 2) * (bondDone("SILICA_TAMER") ? 1.25 : 1));
    floater(S.player, "小龍噴火！持續回復 HP" + (_dbl ? "（畢娜的祝福：治療翻倍）" : ""), "#7be495");
  }
  S.player._kleinFirstStrike = newLeader === "KLEIN_KATANA" && signatureActive("KLEIN_KATANA");
  if (S.player._kleinFirstStrike)
    floater(S.player, "【極速居合】首擊必暴2.5倍", "#ffd76a");
  syncCharState();
  updatePatch6UI();
  save(true);
  return true;
}
function tryUlt(keyboard) {
  const rej = (m) => {
    S.bannerColor = null;
    S.banner = m;
    S.bannerT = 2;
    return false;
  };
  if (S.player.dead || S.paused)
    return false;
  if ((S.player.ultCd || 0) > 0)
    return rej("奧義冷卻中 " + S.player.ultCd.toFixed(1) + "秒");
  if (S.player.stun > 0 || S.player.state !== "idle")
    return rej("目前狀態無法施放奧義");
  const u0 = leader().ult;
  let u = S.player.leaderId === "BLACK_SWORDSMAN" && S.player.starburst16 ? Object.assign({}, u0, { hits: 16, name: "星爆氣流斬（16連斬完全體）" }) : S.player.leaderId === "BLACK_SWORDSMAN" && S.player.dualBlades ? Object.assign({}, u0, { hits: 12, name: "雙刀流奧義．星光連流擊" }) : Object.assign({}, u0);
  if (signatureActive("BLACK_SWORDSMAN"))
    u.hits += 2;
  S.player.ultCd = u.cd;
  achEvent("ult", {});
  SoundSynth.playSkill();
  if (keyboard)
    aimNearest();
  spawnSkillVfx(VFX_CONFIG.SKILL_VFX[VFX_ULT_OF[S.player.leaderId] || "ULT_STARBURST_STREAM"]);
  S.player.swing = 0.4;
  S.player.swingKind = "skill2";
  S.player.state = "sonicStun";
  S.player.t = getComputedStats().recovery;
  floater(S.player, u.name + "!", "#ffd76a");
  let hitAny = false;
  for (let h = 0;h < u.hits; h++)
    for (const m of [...S.monsters])
      if (m.hp > 0 && dist(S.player, m) <= u.range + 0.000000001 && hasLOS(S.player, m) && angDiff(Math.atan2(m.y - S.player.y, m.x - S.player.x), S.player.face) <= u.angle + 0.000000001) {
        hitAny = true;
        hitMonster(m, Math.round(playerAtk() * u.mult * (u.crit ? 1.5 : 1)), true, h === u.hits - 1 ? weaponType().knockback : 0, !!u.crit, h === u.hits - 1);
        if (u.stun && !m.isBoss)
          m.stunT = Math.max(m.stunT || 0, u.stun);
      }
  for (let h = 0;h < u.hits; h++)
    for (const d of dummiesInArc(u.range, u.angle)) {
      hitAny = true;
      hitDummy(d, Math.round(playerAtk() * u.mult * (u.crit ? 1.5 : 1)), true);
    }
  if (u.heal && hitAny) { const _hb1043 = S.player.hp; S.player.hp = Math.min(maxHp(), S.player.hp + maxHp() * u.heal); healFloater1043(S.player, S.player.hp - _hb1043); } /* 10-4-3 */
  save(true);
  return true;
}
function partnerPathStep(dt) {
  if (!S.map.walls)
    return false;
  const sx = Math.floor(S.partner.x), sy = Math.floor(S.partner.y), tx = Math.floor(S.player.x), ty = Math.floor(S.player.y);
  if (sx === tx && sy === ty)
    return false;
  const prev = {}, q = [[sx, sy]];
  prev[sx + "," + sy] = null;
  while (q.length) {
    const [x, y] = q.shift();
    if (x === tx && y === ty)
      break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + "," + ny;
      if (nx >= 0 && ny >= 0 && ny < S.map.h && nx < S.map.w && S.map.walls[ny][nx] === 0 && !(k in prev)) {
        prev[k] = [x, y];
        q.push([nx, ny]);
      }
    }
  }
  if (!(tx + "," + ty in prev))
    return false;
  let cur = [tx, ty], path = [cur];
  while (prev[cur[0] + "," + cur[1]]) {
    cur = prev[cur[0] + "," + cur[1]];
    path.push(cur);
  }
  path.reverse();
  const nxt = path[Math.min(1, path.length - 1)], gx = nxt[0] + 0.5, gy = nxt[1] + 0.5, a = Math.atan2(gy - S.partner.y, gx - S.partner.x);
  S.partner.face = a;
  moveEntity(S.partner, Math.cos(a) * 5.1 * dt, Math.sin(a) * 5.1 * dt);
  return true;
}
function updatePartner(dt) {
  syncPartner();
  if (!S.partner)
    return;
  S.partner.flash = Math.max(0, (S.partner.flash || 0) - dt);
  S.partner.atkCd -= dt;
  S.partner.swing = Math.max(0, (S.partner.swing || 0) - dt);
  S.partner.iframes = Math.max(0, (S.partner.iframes || 0) - dt);
  if (S.partner.down || S.player.dead)
    return;
  const d = dist(S.player, S.partner);
  if (d > 8) {
    S.partner.x = S.player.x + 1;
    S.partner.y = S.player.y;
    if (!walkable(S.partner.x, S.partner.y)) {
      S.partner.x = S.player.x;
      S.partner.y = S.player.y;
    }
    S.partner.stuckT = 0;
    return;
  }
  const bossWind = S.monsters.find((m) => m.hp > 0 && m.isBoss && m.windup);
  if (bossWind && S.player.scene !== "TOWN" && dist(S.partner, bossWind) < 7.5) {
    const sk = bossWind.windup.sk;
    if (sk.telegraphType === "FULL" && bossWind.safeZone) {
      const a = Math.atan2(bossWind.safeZone.y - S.partner.y, bossWind.safeZone.x - S.partner.x);
      moveEntity(S.partner, Math.cos(a) * 5.7 * dt, Math.sin(a) * 5.7 * dt);
    } else {
      const base = Math.atan2(S.partner.y - bossWind.y, S.partner.x - bossWind.x);
      const a = base + 0.6;
      moveEntity(S.partner, Math.cos(a) * 5.7 * dt, Math.sin(a) * 5.7 * dt);
    }
    S.player._partnerHp = S.partner.hp;
    return;
  }
  const danger = S.monsters.find((m) => m.hp > 0 && m.windup && partnerInTelegraph(m, m.windup.sk));
  if (danger && S.player.scene !== "TOWN") {
    const sk = danger.windup.sk;
    if (sk.telegraphType === "FULL" && danger.safeZone) {
      const a = Math.atan2(danger.safeZone.y - S.partner.y, danger.safeZone.x - S.partner.x);
      S.partner.face = a;
      moveEntity(S.partner, Math.cos(a) * 5.7 * dt, Math.sin(a) * 5.7 * dt);
    } else {
      const base = Math.atan2(S.partner.y - danger.y, S.partner.x - danger.x);
      const a = sk.telegraphType === "CONE" ? base + Math.PI / 2 : base;
      moveEntity(S.partner, Math.cos(a) * 5.7 * dt, Math.sin(a) * 5.7 * dt);
    }
    S.player._partnerHp = S.partner.hp;
    return;
  }
  const wt = WEAPON_TYPES[CHARACTER_ROSTER[S.partner.id].preferredWeapon];
  const target = S.monsters.filter((m) => m.hp > 0 && !m.isRabbit && hasLOS(S.partner, m) && dist(m, S.player) <= 5.5 && !(m.isBoss && S.time - (S.player._lastBossHit || -99) > 6)).sort((a, b) => dist(S.partner, a) - dist(S.partner, b))[0];
  if (S.player.scene !== "TOWN" && target && dist(S.partner, target) < 6 && d <= 5) {
    S.partner.face = Math.atan2(target.y - S.partner.y, target.x - S.partner.x);
    if (dist(S.partner, target) > wt.range * 0.85)
      moveEntity(S.partner, Math.cos(S.partner.face) * 4.8 * dt, Math.sin(S.partner.face) * 4.8 * dt);
    else if (S.partner.atkCd <= 0) {
      S.partner.atkCd = wt.atkCd;
      S.partner.swing = 0.18;
      for (const m of [...S.monsters])
        if (m.hp > 0 && !m.isRabbit && !(m.isBoss && S.time - (S.player._lastBossHit || -99) > 6) && dist(S.partner, m) <= wt.range + 0.000000001 && hasLOS(S.partner, m) && angDiff(Math.atan2(m.y - S.partner.y, m.x - S.partner.x), S.partner.face) <= wt.angle + 0.000000001)
          hitMonster(m, Math.max(1, Math.round(playerAtk() * 0.4 * (wt.normalCoef || 1) * (m.isBoss && S.time - (S.player._lastBossHit || -99) > 6 ? 0.2 : 1))), false, wt.knockback, true);
    }
  } else if (d > 1.4) {
    const ox = S.partner.x, oy = S.partner.y;
    const _bank1041 = (e) => Math.sign(e.y - townRiverCenterY1041(e.x, S.player.floor)); /* 10-6-6 F1 河道 x2 */
    if (S.player.scene === "TOWN" && _bank1041(S.partner) !== _bank1041(S.player) && Math.abs(S.partner.y - townRiverCenterY1041(S.partner.x, S.player.floor)) > 0.4 * townScale1066(S.player.floor)) { /* 10-4-1：搭檔跨岸先走橋面路點，不涉水不卡岸 */
      const _b1041 = townRiverBridges1066(S.player.floor).slice().sort((a, b) => Math.abs(a.x - S.partner.x) + Math.abs(a.x - S.player.x) - (Math.abs(b.x - S.partner.x) + Math.abs(b.x - S.player.x)))[0];
      const _a1041 = Math.atan2(townRiverCenterY1041(_b1041.x, S.player.floor) - S.partner.y, _b1041.x - S.partner.x);
      S.partner.face = _a1041;
      moveEntity(S.partner, Math.cos(_a1041) * 5.1 * dt, Math.sin(_a1041) * 5.1 * dt);
    } else if (!partnerPathStep(dt)) {
      const a = Math.atan2(S.player.y - S.partner.y, S.player.x - S.partner.x);
      S.partner.face = a;
      moveEntity(S.partner, Math.cos(a) * 5.1 * dt, Math.sin(a) * 5.1 * dt);
      if (Math.hypot(S.partner.x - ox, S.partner.y - oy) < 3.4 * dt * 0.3)
        moveEntity(S.partner, -Math.sin(a) * 5.1 * dt, Math.cos(a) * 5.1 * dt);
    }
    if (Math.hypot(S.partner.x - ox, S.partner.y - oy) < 0.01 && d > 3) {
      S.partner.stuckT = (S.partner.stuckT || 0) + dt;
      if (S.partner.stuckT > 3) {
        S.partner.x = S.player.x + 1;
        S.partner.y = S.player.y;
        if (!walkable(S.partner.x, S.partner.y)) {
          S.partner.x = S.player.x;
          S.partner.y = S.player.y;
        }
        S.partner.stuckT = 0;
      }
    } else
      S.partner.stuckT = 0;
  }
  if (S.player.scene !== "TOWN" && !(S.partner.iframes > 0)) {
    for (const m of S.monsters)
      if (m.hp > 0 && !m.isRabbit && dist(S.partner, m) < 1.1) {
        const _cd1043 = m.cfg.svda.str * 1.2 * dt;
        S.partner.hp -= _cd1043;
        S.partner._hurtAcc1043 = (S.partner._hurtAcc1043 || 0) + _cd1043; /* 10-4-3：接觸持續傷害每0.6秒聚合一筆受擊跳字，不逐幀爆量 */
        S.partner._hurtAccT1043 = (S.partner._hurtAccT1043 || 0) + dt;
        if (S.partner._hurtAccT1043 >= 0.6) { hurtFloater1043(S.partner, S.partner._hurtAcc1043); S.partner._hurtAcc1043 = 0; S.partner._hurtAccT1043 = 0; }
        S.partner.flash = 0.1;
        if (S.partner.hp <= 0) {
          S.partner.hp = 0;
          S.partner.down = true; achEvent("partnerDown", {});
    if (S.player.scene === "BOSS" && S._bossBattle1065) S._bossBattle1065.dead++; /* 10-6-5 Dead 統計 */
          S.player._partnerHp = 0;
          S.player._partnerDown = true;
          S.bannerColor = null;
          S.banner = CHARACTER_ROSTER[S.partner.id].name + " 力竭倒地！回城自動復活";
          S.bannerT = 3;
          save(true);
        }
        break;
      }
  }
  S.player._partnerHp = S.partner.hp;
  S.player._partnerDown = S.partner.down;
}
function partnerInTelegraph(m, sk) {
  if (!S.partner)
    return false;
  const px = S.player.x, py = S.player.y;
  S.player.x = S.partner.x;
  S.player.y = S.partner.y;
  const r = telegraphHit(m, sk);
  S.player.x = px;
  S.player.y = py;
  return r;
}
function damagePartner(dmg) {
  if (S.godMode)
    return;
  if (!S.partner || S.partner.down || S.partner.iframes > 0 || S.player.scene === "TOWN")
    return;
  const _pd1043 = Math.max(1, Math.round(dmg * 0.6));
  S.partner.hp -= _pd1043;
  hurtFloater1043(S.partner, _pd1043); /* 10-4-3：搭檔受擊鮮紅跳字（原無跳字） */
  S.partner.flash = 0.15;
  if (S.partner.hp <= 0) {
    S.partner.hp = 0;
    S.partner.down = true; achEvent("partnerDown", {});
    S.bannerColor = null;
    S.banner = CHARACTER_ROSTER[S.partner.id].name + " 力竭倒地！回城自動復活";
    S.bannerT = 3;
  }
  S.player._partnerHp = S.partner.hp;
  S.player._partnerDown = S.partner.down;
  save(true);
}
function newPlayer() {
  return {
    x: 14,
    y: 22,
    z: 0,
    hp: 150,
    level: 1,
    exp: 0,
    col: 100,
    playerName: "無名攻略者",
    capeColor: "deepBlue",
    hasSeenIntro: false,
    hasSeenFieldGuide: false,
    kills: 0,
    floor: 1,
    unlocked: 1,
    scene: "TOWN",
    equip: { WEAPON: "WPN_TRAINING_SWORD", ARMOR: null, ACCESSORY: null },
    bag: { POTION_HP_SMALL: 3, CRYSTAL_TELEPORT: 1 },
    stats: { str: 0, agi: 0, vit: 0, dex: 0 },
    freePoints: 0,
    upgrades: {},
    permHp: 0,
    skill1Cd: 0,
    skill2Cd: 0,
    state: "idle",
    t: 0,
    face: 0,
    atkCd: 0,
    dodgeCd: 0,
    potionCd: 0,
    iframes: 0,
    stun: 0,
    poison: 0,
    hot: 0,
    sonicHits: null,
    dead: false,
    lost: null,
    cleared: false,
    unlockedChars: ["NOVICE"],
    deadChars: [],
    leaderId: "NOVICE",
    partnerId: null,
    switchCd: 0,
    ultCd: 0,
    buffAtkT: 0,
    buffCritT: 0,
    buffShieldT: 0,
    buffAllT: 0,
    tauntT: 0,
    sprintT: 0,
    sprintCd: 0,
    powerT: 0,
    dualBlades: false,
    argoIntel: {},
    argoQuests: {},
    argoUnlockedFloors: [],
    argoUnlocked: false,
    slowT: 0,
    title: null,
    hasSeenGuide: false,
    mainQuests: {},
    tutorialQ0: null,
    charStates: {},
    rapierMet: false,
    chestOpened: {},
    bossCleared: {},
    mazeSeeds: {},
    bondStories: {},
    sideQuests: {},
    storyReadFlags: {},
    storyFlags: {},
    endingSeen: false,
    starburst16: false,
    elucidatorPlus20: false,
    teamUnlocked: false,
    medalPity: {},
    storyLines: {},
    miracleBattleUsed: 0,
    achievements: {},
    titles: [],
    achStats: {},
    bossMaxHit: {},
    floorDeaths: {},
    _earlySupportGranted: false
  };
}
function weaponUpgradeLv() {
  return S.player.equip.WEAPON ? getUpgradeLv("leader", "WEAPON", S.player.equip.WEAPON) : 0;
}
function getComputedStats() {
  const st = S.player.stats || { str: 0, agi: 0, vit: 0, dex: 0 };
  const w = S.player.equip.WEAPON ? ITEM_CONFIG[S.player.equip.WEAPON] : null;
  const a = S.player.equip.ARMOR ? ITEM_CONFIG[S.player.equip.ARMOR] : null;
  const acc = S.player.equip.ACCESSORY ? ITEM_CONFIG[S.player.equip.ACCESSORY] : null;
  const _extra = ["OFFHAND", "HELM", "GLOVES", "BOOTS"].map((sl) => S.player.equip[sl] ? ITEM_CONFIG[S.player.equip[sl]] : null).filter(Boolean);
  const _exDef = _extra.reduce((s, x) => s + (x.def || 0), 0), _exHp = _extra.reduce((s, x) => s + (x.hpBonus || 0), 0), _exStr = _extra.reduce((s, x) => s + (x.str || 0), 0);
  let atk = 8 + Math.round((w ? w.atk : 0) * (1 + UPGRADE_CONFIG.atkPerLevelPct * weaponUpgradeLv())) + (S.player.level - 1) * 3 + (acc ? acc.str || 0 : 0) + _exStr + st.str * 2;
  if (S.player.equip.ACCESSORY === "ACC_BERSERKER_CHARM")
    atk = Math.round(atk * 1.1);
  const ld = typeof leader === "function" ? leader() : CHARACTER_ROSTER.NOVICE;
  atk += ld.baseSvda.str - 8 + Math.round((ld.growthPerLv.str - 2) * (S.player.level - 1) * 0.5);
  if (S.player.leaderId === "BLACK_SWORDSMAN" && bondDone("BLACK_SWORDSMAN"))
    atk += 15;
  if (S.player.buffAtkT > 0)
    atk = Math.round(atk * 1.3);
  if (S.player.powerT > 0)
    atk = Math.round(atk * 1.25);
  let crit = st.agi * 0.015;
  if (S.player.leaderId === "FLASH_RAPIER" && bondDone("FLASH_RAPIER"))
    crit += 0.1;
  if (signatureActive("FLASH_RAPIER"))
    crit += 0.2;
  if (S.player.equip.ACCESSORY === "ACC_SHADOW_EMBLEM")
    crit += 0.2;
  if (S.player.equip.ARMOR === "ARMOR_COAT_OF_MIDNIGHT")
    crit += 0.08;
  crit += (ld.baseSvda.agi - 8) * 0.005 + (ld.growthPerLv.agi - 2) * (S.player.level - 1) * 0.002;
  if (S.player.buffCritT > 0)
    crit += 0.4;
  crit = Math.min(0.75, crit + (typeof weaponType === "function" ? weaponType().critBonus : 0));
  const slider = parseFloat((document.getElementById("stun") || { value: 0.6 }).value);
  const _bondAll = S.player.leaderId === "SACHI" && bondDone("SACHI") ? 1.05 : 1;
  const _all = (S.player.buffAllT > 0 ? 1.15 : 1) * (signatureActive("SACHI") ? 1.15 : 1) * _bondAll;
  return {
    atk: Math.round(atk * _all),
    def: Math.round(((a ? a.def || 0 : 0) + _exDef + st.vit + Math.max(0, ld.baseSvda.vit - 10) + (S.player.leaderId === "LISBETH" ? 4 : S.player.leaderId === "AGIL_AXE" ? 7 : 0)) * _all * (signatureActive("LISBETH") ? 1.2 : 1)) + (S.player.leaderId === "YUI" && bondDone("YUI") ? 25 : 0),
    maxHp: Math.round((ld.baseHp + (S.player.permHp || 0) + (S.player.level - 1) * 20 + (ld.growthPerLv.vit - 2) * (S.player.level - 1) * 6 + (a ? a.hpBonus || 0 : 0) + _exHp + st.vit * 20 + (S.player.leaderId === "AGIL_AXE" && bondDone("AGIL_AXE") ? 150 : 0)) * _all),
    crit: Math.min(0.85, crit * _all),
    moveSpeed: Math.min(MAX_MOVE_SPEED, ld.moveSpeed * SPEED_MULT * _all * (S.player.slowT > 0 && !S.godMode ? 0.55 : 1) * (S.player.buffCritT > 0 ? 1.15 : 1) * (S.player.equip.ACCESSORY === "ACC_WIND_BOOTS" ? 1.1 : 1) * (1 + st.agi * 0.01)),
    recovery: Math.max(MIN_RECOVERY_TIME, (slider - st.dex * 0.02 - (ld.baseSvda.dex - 8) * 0.005 - (ld.growthPerLv.dex - 2) * (S.player.level - 1) * 0.004) * (S.player.leaderId === "BLACK_SWORDSMAN" ? 0.85 : 1))
  };
}
function maxHp() {
  return getComputedStats().maxHp;
}
function playerAtk() {
  return getComputedStats().atk;
}
function critRate() {
  return getComputedStats().crit;
}
function playerDef() {
  return getComputedStats().def;
}
function addItem(id, n) {
  S.player.bag[id] = (S.player.bag[id] || 0) + (n || 1);
}
function gainExp(n) {
  logMsg("system", "獲得經驗值 +" + n);
  S.player.exp += n;
  let need = 500 * S.player.level, _lvUp = false;
  while (S.player.exp >= need && S.player.level < 999) { /* 10-3-2：Lv999 上限 clamp */
    S.player.exp -= need;
    S.player.level++;
    _lvUp = true;
    S.player.freePoints = (S.player.freePoints || 0) + 3;
    floater(S.player, "LEVEL UP! Lv" + S.player.level + " 自由點+3（C配點）", "#ffd76a");
    S.bannerColor = null;
    S.banner = "升級！獲得3點自由屬性點，按C配點";
    S.bannerT = 3;
    logMsg("system", "升級！Lv" + S.player.level + "，獲得 3 點自由屬性點（點頭像或按 C 配點）");
    need = 500 * S.player.level;
  }
  if (S.player.level >= 999) { S.player.level = 999; S.player.exp = Math.min(S.player.exp, 500 * 999 - 1); }
  if (_lvUp) {
    SoundSynth.playLevelUp();
    healFullParty("levelup");
    logMsg("system", "升級全回復：隊長與搭檔 HP 100% 回滿、力竭解除");
  }
}
/* 10-4-3：三色跳字（玩家輸出亮白/技能金黃/暴擊亮金加大描邊、玩家與搭檔受擊鮮紅橘紅、回血翠綠）＋共用上限淘汰（全域24、單體6，低優先舊字先淘汰，連擊/圍毆不爆量堆疊） */
var FLOATER_1043 = { max: 24, perEntity: 6, life: 1.2,
  colors: { out: "#ffffff", skill: "#ffd76a", crit: "#ffd21f", hurt: "#ff2e1f", heal: "#2ee66b" },
  sizes: { out: 15, skill: 16, crit: 21, hurt: 18, heal: 16, misc: 14 },
  prio: { crit: 5, hurt: 4, heal: 3, skill: 2, out: 2, misc: 1 } };
function floaterKind1043(color, kind) {
  if (kind && FLOATER_1043.sizes[kind]) return kind;
  var c = String(color || "").toLowerCase();
  if (c === "#ff7b7b" || c === "#ff5c5c" || c === "#ff2e1f" || c === "#ff5a1f") return "hurt";
  if (c === "#7be495" || c === "#3ddc5a" || c === "#2ee66b") return "heal";
  return "misc";
}
function floaterEvict1043(list) { /* 淘汰最低優先、最舊的一筆（list 為 S.floaters 的子集參考） */
  var worst = null;
  for (const f of list) if (!worst || f.prio < worst.prio || (f.prio === worst.prio && f.t > worst.t)) worst = f;
  if (worst) S.floaters.splice(S.floaters.indexOf(worst), 1);
  return worst;
}
function floater(e, text, color, kind) {
  if (!e || !S.floaters) return null;
  kind = floaterKind1043(color, kind);
  var same = S.floaters.filter((f) => f.ent === e);
  while (same.length >= FLOATER_1043.perEntity) { floaterEvict1043(same); same = S.floaters.filter((f) => f.ent === e); }
  while (S.floaters.length >= FLOATER_1043.max) floaterEvict1043(S.floaters);
  var slot = same.length % 4; /* 同體錯位輪替，避免連擊/圍毆完全重疊 */
  var f = { ent: e, x: e.x, y: e.y, z: 1.6 + slot * 0.55, ox: (slot % 2 ? 1 : -1) * (6 + slot * 5) + (Math.random() * 10 - 5),
    text: String(text), color: FLOATER_1043.colors[kind] || color || "#fff", kind: kind,
    size: FLOATER_1043.sizes[kind] || 14, prio: FLOATER_1043.prio[kind] || 1, t: 0, life: FLOATER_1043.life };
  S.floaters.push(f);
  return f;
}
function outFloater1043(e, amt, crit, isSkill) { /* 玩家輸出：普攻亮白、技能金黃、暴擊亮金加大字 */
  return floater(e, (crit ? "暴擊 -" : "-") + amt, crit ? FLOATER_1043.colors.crit : isSkill ? FLOATER_1043.colors.skill : FLOATER_1043.colors.out, crit ? "crit" : isSkill ? "skill" : "out");
}
function hurtFloater1043(e, amt, label) { /* 怪物傷害（玩家/搭檔受擊）：鮮紅 */
  if (!(amt > 0)) return null;
  return floater(e, (label || "") + "-" + Math.max(1, Math.round(amt)), FLOATER_1043.colors.hurt, "hurt");
}
function healFloater1043(e, amt, prefix) { /* 回血/恢復：翠綠 */
  if (!(amt > 0)) return null;
  return floater(e, (prefix || "✚ +") + Math.round(amt) + " HP", FLOATER_1043.colors.heal, "heal");
}
function makeMonster(cfg, x, y) {
  return { cfg, x, y, home: { x, y }, hp: cfg.stats.maxHp, state: "roam", t: Math.random() * 2, tx: x, ty: y, cd: 0, cds: {}, windup: null, face: 0, z: 0, flash: 0, stunT: 0, enraged: false, charge: null };
}
function genMaze(seed) {
  const rnd = mulberry(seed), W2 = 64, H2 = 64, g = Array.from({ length: H2 }, () => Array(W2).fill(1)), rooms = [];
  for (let i = 0;i < 16; i++) {
    const rw = 5 + Math.floor(rnd() * 5), rh = 5 + Math.floor(rnd() * 5), rx = 1 + Math.floor(rnd() * (W2 - rw - 2)), ry = 1 + Math.floor(rnd() * (H2 - rh - 2));
    for (let y = ry;y < ry + rh; y++)
      for (let x = rx;x < rx + rw; x++)
        g[y][x] = 0;
    rooms.push({ x: rx + rw / 2, y: ry + rh / 2, rx, ry, rw, rh });
  }
  for (let i = 1;i < rooms.length; i++) {
    let x = Math.floor(rooms[i - 1].x), y = Math.floor(rooms[i - 1].y);
    const tx = Math.floor(rooms[i].x), ty = Math.floor(rooms[i].y);
    while (x !== tx) {
      g[y][x] = 0;
      x += Math.sign(tx - x);
    }
    while (y !== ty) {
      g[y][x] = 0;
      y += Math.sign(ty - y);
    }
    g[y][x] = 0;
  }
  const start = { x: Math.floor(rooms[0].x), y: Math.floor(rooms[0].y) };
  let far = rooms[0], fd = -1;
  for (const r of rooms) {
    const d = Math.hypot(r.x - start.x, r.y - start.y);
    if (d > fd) {
      fd = d;
      far = r;
    }
  }
  const bossDoor = { x: Math.floor(far.x), y: Math.floor(far.y) };
  let chest = rooms[1], cd = 1e9;
  for (const r of rooms.slice(1)) {
    const d = Math.abs(Math.hypot(r.x - start.x, r.y - start.y) - fd / 2);
    if (d < cd) {
      cd = d;
      chest = r;
    }
  }
  const chestPos = { x: Math.floor(chest.x), y: Math.floor(chest.y) };
  return { grid: g, w: W2, h: H2, start, bossDoor, chest: chestPos, rooms, mimic: rnd() < SCENE_CONFIG.dungeon.chest.mimicChance };
}
function bfsReachable(g, sx, sy, tx, ty) {
  if (g[ty][tx] !== 0 || g[sy][sx] !== 0)
    return false;
  const seen = new Set([sx + "," + sy]), q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === tx && y === ty)
      return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + "," + ny;
      if (nx >= 0 && ny >= 0 && ny < g.length && nx < g[0].length && g[ny][nx] === 0 && !seen.has(k)) {
        seen.add(k);
        q.push([nx, ny]);
      }
    }
  }
  return false;
}
function mazeConnected(m) {
  return bfsReachable(m.grid, m.start.x, m.start.y, m.chest.x, m.chest.y) && bfsReachable(m.grid, m.start.x, m.start.y, m.bossDoor.x, m.bossDoor.y);
}
/* ===== 10-4 野外佈局：不可穿越物件／據點群聚／隨機迷宮入口 =====
   每次進入野外重新生成：迷宮入口隨機挑合法位置（距出生點 >=24 格、
   避開回城陣/石柱/地標/劇情 NPC/阻擋物，F4 水都只落在橋面）；
   8 個據點（篝火x3/遺跡x3/壞馬車x2）＋巨石x5/巨樹x5 共 18 個
   不可穿越物件；生成後以 BFS 連通性驗證（出生點可達入口與每個
   據點），不過就整組重擲，杜絕入口/據點被圍死卡死。42x42 不變。 */
var FIELD_OBSTACLE_104 = {
  boulder: { r: 0.85, label: "巨石" },
  giantTree: { r: 0.72, label: "巨樹" },
  ruins: { r: 1, label: "遺跡" },
  brokenCart: { r: 0.92, label: "壞馬車" },
  campfire: { r: 0.46, label: "篝火營地" }
};
function _fieldReserved104(floor) {
  const pts = [{ x: 2, y: 2, r: 3.4 }, { x: 3, y: 3, r: 3.4 }, { x: 3.6, y: 1.6, r: 1.4 }];
  for (const q of SCENE_CONFIG.field.pillars)
    pts.push({ x: q.x, y: q.y, r: 1.7 });
  const lm = LANDMARK_LAYOUT[floor];
  if (lm && lm.scene === "FIELD")
    pts.push({ x: lm.x, y: lm.y, r: (lm.collisionR || 0.8) + 1.3 });
  if (floor === 3)
    pts.push({ x: 35, y: 24.5, r: 2.2 });
  if (floor === 8)
    pts.push({ x: 21, y: 21, r: 2.2 });
  return pts;
}
function _fieldWater104(floor, x, y, lab) { /* F4 水都：橋面＋出生台＋入口前庭以外皆水域（與 sceneZoneAt 同口徑） */
  if (floor !== 4)
    return false;
  if (Math.hypot(x - 2, y - 2) <= 2.6)
    return false;
  if (lab && Math.hypot(x - lab.x, y - lab.y) <= 3.6)
    return false;
  return !(Math.abs(x - 21) <= 1.3 || Math.abs(y - 21) <= 1.3 || Math.abs(y - 3) <= 1.3 || Math.abs(y - 39) <= 1.3 || Math.abs(x - 39) <= 1.3);
}
function _sampleFieldPoint104(floor) {
  if (floor === 4) { /* 水都只沿橋面取樣，偏橋緣留出通路 */
    const segs = [["v", 21], ["h", 21], ["h", 3], ["h", 39], ["v", 39]];
    const sg = segs[Math.floor(Math.random() * segs.length)];
    const t = 3 + Math.random() * 36, off = (Math.random() < 0.5 ? -1 : 1) * (0.55 + Math.random() * 0.35);
    return sg[0] === "v" ? { x: sg[1] + off, y: t } : { x: t, y: sg[1] + off };
  }
  return { x: 3.2 + Math.random() * 35.6, y: 3.2 + Math.random() * 35.6 };
}
function _fieldLayoutConnected104(floor, lab, obstacles, camps) {
  const lm = LANDMARK_LAYOUT[floor];
  const blocked = (cx, cy) => {
    const x = cx + 0.5, y = cy + 0.5;
    if (_fieldWater104(floor, x, y, lab))
      return true;
    if (fieldRiverAt1065(floor, x, y)) /* 10-6-5：蜿蜒河道僅石橋可過 */
      return true;
    if (fieldShapeBlocked1065(floor, x, y) && Math.hypot(x - lab.x, y - lab.y) > 3.2) /* 10-6-5：有機邊界山壁（入口前庭豁免同 walkable） */
      return true;
    for (const o of obstacles)
      if (Math.hypot(x - o.x, y - o.y) < o.r + 0.32)
        return true;
    for (const q of SCENE_CONFIG.field.pillars)
      if (Math.hypot(x - q.x, y - q.y) < 1.07)
        return true;
    if (lm && lm.scene === "FIELD" && Math.hypot(x - lm.x, y - lm.y) < (lm.collisionR || 0.8) + 0.32)
      return true;
    return false;
  };
  const seen = new Set(["3,3"]), q = [[3, 3]];
  while (q.length) {
    const [cx, cy] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, k = nx + "," + ny;
      if (nx < 0 || ny < 0 || nx >= 42 || ny >= 42 || seen.has(k) || blocked(nx, ny))
        continue;
      seen.add(k);
      q.push([nx, ny]);
    }
  }
  const reachNear = (pt, r) => {
    for (let cy = 0;cy < 42; cy++)
      for (let cx = 0;cx < 42; cx++)
        if (seen.has(cx + "," + cy) && Math.hypot(cx + 0.5 - pt.x, cy + 0.5 - pt.y) <= r)
          return true;
    return false;
  };
  if (!reachNear(lab, 1.8))
    return false;
  for (const c of camps)
    if (!reachNear(c, 3.4))
      return false;
  return true;
}
function genFieldLayout104(floor) {
  floor = +floor || 1;
  const reserved = _fieldReserved104(floor);
  const campKinds = ["campfire", "ruins", "brokenCart", "campfire", "ruins", "campfire", "brokenCart", "ruins"];
  const pureKinds = ["boulder", "giantTree", "boulder", "giantTree", "boulder", "giantTree", "boulder", "giantTree", "boulder", "giantTree"];
  for (let attempt = 0;attempt < 90; attempt++) {
    const relax = attempt >= 45 ? 0.82 : 1;
    let lab = null;
    for (let k = 0;k < 320 && !lab; k++) {
      const p = floor === 4 ? _sampleFieldPoint104(4) : { x: 4.5 + Math.random() * 33, y: 4.5 + Math.random() * 33 };
      if (Math.hypot(p.x - 3, p.y - 3) < 24 * relax)
        continue;
      if (reserved.some((r) => Math.hypot(p.x - r.x, p.y - r.y) < r.r + 1.2))
        continue;
      if (_fieldWater104(floor, p.x, p.y, null))
        continue;
      if (fieldRiverAt1065(floor, p.x, p.y) || fieldShapeBlocked1065(floor, p.x, p.y)) /* 10-6-5：入口不落河道/山壁邊界 */
        continue;
      if (floor !== 4 && FIELD_SHAPE_1065.riverBridgesY.some((by) => Math.hypot(p.x - fieldRiverCenterX1065(by), p.y - by) < 2.2)) /* 10-6-5：入口不壓石橋 */
        continue;
      lab = { x: +p.x.toFixed(2), y: +p.y.toFixed(2) };
    }
    if (!lab)
      continue;
    const obstacles = [], camps = [];
    const place = (kind, isCamp) => {
      const base = FIELD_OBSTACLE_104[kind];
      const r = floor === 4 ? Math.min(base.r, 0.58) : base.r;
      for (let k = 0;k < 280; k++) {
        const p = _sampleFieldPoint104(floor);
        if (p.x < 2.6 || p.y < 2.6 || p.x > 39.4 || p.y > 39.4)
          continue;
        if (Math.hypot(p.x - 3, p.y - 3) < (isCamp ? 9 : 5.5) * relax)
          continue;
        if (Math.hypot(p.x - lab.x, p.y - lab.y) < (isCamp ? 5 : 3.2) * relax)
          continue;
        if (reserved.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < q.r + r * 0.6))
          continue;
        if (_fieldWater104(floor, p.x, p.y, lab))
          continue;
        if (fieldRiverAt1065(floor, p.x, p.y) || fieldShapeBlocked1065(floor, p.x, p.y)) /* 10-6-5：據點/障礙不落河道/山壁邊界 */
          continue;
        if (floor !== 4 && FIELD_SHAPE_1065.riverBridgesY.some((by) => Math.hypot(p.x - fieldRiverCenterX1065(by), p.y - by) < r + 1.7)) /* 10-6-5：據點/障礙不壓石橋橋面 */
          continue;
        if (obstacles.some((o) => Math.hypot(p.x - o.x, p.y - o.y) < (isCamp && o.campId != null ? 8 * relax : Math.max(3.1 * relax, (o.r + r) * 1.7))))
          continue;
        const ob = { x: +p.x.toFixed(2), y: +p.y.toFixed(2), kind, r, label: base.label, campId: isCamp ? camps.length : null };
        obstacles.push(ob);
        if (isCamp)
          camps.push({ id: camps.length, x: ob.x, y: ob.y, kind, label: base.label + "據點" });
        return true;
      }
      return false;
    };
    let ok = true;
    for (const kind of campKinds)
      if (!place(kind, true)) { ok = false; break; }
    if (ok)
      for (const kind of pureKinds)
        if (!place(kind, false)) { ok = false; break; }
    if (!ok)
      continue;
    if (!_fieldLayoutConnected104(floor, lab, obstacles, camps))
      continue;
    return { lab, obstacles, camps, attempts: attempt + 1, fallback: false };
  }
  /* 保底佈局：90 次重擲仍失敗時使用（固定分散、避開出生點與中央地標，F4 沿橋面） */
  const fbCamps = floor === 4 ? [[21.7, 10, "campfire"], [10, 21.7, "ruins"], [32, 20.3, "brokenCart"], [20.3, 32, "campfire"], [38.3, 12, "ruins"], [12, 38.3, "campfire"], [30, 38.3, "brokenCart"], [38.3, 30, "ruins"]] : [[12, 8, "campfire"], [30, 10, "ruins"], [10, 24, "brokenCart"], [25, 19, "campfire"], [34, 28, "ruins"], [16, 34, "campfire"], [28, 36, "brokenCart"], [36, 16, "ruins"]];
  const fbPure = floor === 4 ? [[20.3, 15, "boulder"], [15, 20.3, "giantTree"], [26, 21.7, "boulder"], [21.7, 27, "giantTree"], [38.3, 21, "boulder"]] : [[18, 12, "boulder"], [8, 16, "giantTree"], [32, 20, "boulder"], [20, 28, "giantTree"], [12, 31, "boulder"]];
  const obstacles = [], camps = [];
  for (const [x, y, kind] of fbCamps) {
    const ob = { x, y, kind, r: floor === 4 ? Math.min(FIELD_OBSTACLE_104[kind].r, 0.58) : FIELD_OBSTACLE_104[kind].r, label: FIELD_OBSTACLE_104[kind].label, campId: camps.length };
    obstacles.push(ob);
    camps.push({ id: camps.length, x, y, kind, label: FIELD_OBSTACLE_104[kind].label + "據點" });
  }
  for (const [x, y, kind] of fbPure)
    obstacles.push({ x, y, kind, r: floor === 4 ? Math.min(FIELD_OBSTACLE_104[kind].r, 0.58) : FIELD_OBSTACLE_104[kind].r, label: FIELD_OBSTACLE_104[kind].label, campId: null });
  return { lab: { x: 38, y: 38 }, obstacles, camps, attempts: 90, fallback: true };
}
function spawnFieldMonsters() { /* 10-4：以據點為中心群聚刷新（8 據點 x 3 隻，總數/組成不變） */
  S.monsters = [];
  const pool = Object.values(MONSTER_CONFIG).filter((m) => m.floor === S.player.floor && (m.zone === "FIELD" || m.zone === "BOTH"));
  if (!pool.length)
    return;
  const camps = S.map.camps && S.map.camps.length ? S.map.camps : null;
  const lab = S.map.labEntrance104 || { x: 38, y: 38 };
  for (let i = 0;i < 24; i++) {
    const cfg = pool[i % pool.length];
    let x = 21, y = 21, ok = false, camp = null;
    if (camps) {
      camp = camps[i % camps.length];
      const slot = Math.floor(i / camps.length), perCamp = Math.ceil(24 / camps.length);
      for (let k = 0;k < 180 && !ok; k++) {
        const ang = slot / perCamp * Math.PI * 2 + camp.id * 0.7 + (Math.random() * 2 - 1) * 0.75;
        const rad = 1.7 + Math.random() * 1.7;
        x = camp.x + Math.cos(ang) * rad;
        y = camp.y + Math.sin(ang) * rad;
        if (Math.hypot(x - 3, y - 3) < 6 || Math.hypot(x - lab.x, y - lab.y) < 3)
          continue;
        if (S.monsters.some((m) => Math.hypot(m.x - x, m.y - y) < 0.85))
          continue;
        if (walkable(x, y))
          ok = true;
      }
      for (let k = 0;k < 180 && !ok; k++) { /* 據點周邊擴大半徑找合法點（F4 橋面等窄地形） */
        const ang = Math.random() * Math.PI * 2, rad = 1.4 + Math.random() * 3.4;
        x = camp.x + Math.cos(ang) * rad;
        y = camp.y + Math.sin(ang) * rad;
        if (Math.hypot(x - 3, y - 3) >= 6 && walkable(x, y))
          ok = true;
      }
    }
    if (!ok) {
      for (let k = 0;k < 240; k++) {
        x = 3.5 + Math.random() * 35;
        y = 3.5 + Math.random() * 35;
        if (Math.hypot(x - 3, y - 3) < 6 || Math.hypot(x - lab.x, y - lab.y) < 3.5)
          continue;
        if (walkable(x, y)) {
          ok = true;
          break;
        }
      }
    }
    if (!ok) {
      x = 21;
      y = 6 + i * 1.3;
      if (!walkable(x, y)) {
        x = 6 + i * 1.3;
        y = 21;
      }
    }
    const m = makeMonster(cfg, x, y); /* home=出生點，仇恨/脫戰 leash 沿用既有 AI */
    if (camp) {
      m.campId = camp.id;
      m.campKind = camp.kind;
      m.campLabel = camp.label;
    }
    S.monsters.push(m);
  }
}
function revealFog() {
  if (!fogActive() || !S.map.walls)
    return;
  const cx = Math.floor(S.player.x), cy = Math.floor(S.player.y);
  for (let dy = -4;dy <= 4; dy++)
    for (let dx = -4;dx <= 4; dx++) {
      if (Math.hypot(dx, dy) <= 4) {
        const x = cx + dx, y = cy + dy;
        if (x >= 0 && y >= 0 && x < S.map.w && y < S.map.h)
          S.fogSeen.add(x + "," + y);
      }
    }
  S.lastFogCell = cx + "," + cy;
}
function townDecor(floor) {
  const T = SCENE_CONFIG.town, th = townThemeForFloor(floor || S.player && S.player.floor || 1), f = +floor || S.player && S.player.floor || 1;
  /* 10-4-1 庫倫諾夫彩色山牆／橘瓦屋：上方一排填補留白＋北岸河畔一排＋南岸兩棟，
     避開攤位/NPC/橋面引道，保留北岸沿河步道與 NPC 互動空間 */
  const houses1041 = [{ x: 3, y: 2.2 }, { x: 11, y: 2.2 }, { x: 19, y: 2.2 }, { x: 26, y: 2.2 }, { x: 4.6, y: 7 }, { x: 9.8, y: 7.6 }, { x: 12.6, y: 7.4 }, { x: 18.4, y: 6.2 }, { x: 20.9, y: 5.9 }, { x: 2.3, y: 12.8 }, { x: 25.9, y: 13.8 }].map((h, i) => ({ ...h, kind: "krumlovHouse", palette: i % 6, gable: i % 3 }));
  if (f <= 10) { /* 10-4-7 三大主城①河橋城堡 F1-10：北排兩棟改城堡主樓＋哨塔（碰撞同房屋） */
    houses1041[4] = { x: 4.6, y: 7, kind: "castleTower1047", label: "河橋城堡哨塔" };
    houses1041[7] = { x: 18.4, y: 6.2, kind: "castleKeep1047", label: "河橋城堡" };
  }
  const out = [
    ...T.stalls.map((s) => ({ ...s })),
    { ...T.furnace },
    ...T.buildings.map((b, i) => ({ x: b.x, y: b.y, kind: "krumlovHouse", palette: (i + 1) % 6, gable: i % 3 })), /* 10-4-2：城鎮建築全面庫倫諾夫化，不再產生 building/lakeHouse 灰屋 */
    ...houses1041,
    { x: 15.8, y: 12.35, kind: "arch1041", label: "河橋拱門" },
    ...T.lamps.map((l) => ({ x: l.x, y: l.y, kind: th.lampKind })),
    ...T.flowerbeds.map((fl) => ({ x: fl.x, y: fl.y, kind: "flowerbed" }))
  ];
  if (f >= 6 && f <= 10) { /* 10-4-5：秋楓城鎮落葉花圃＋楓樹（sakuraTree 依群系改楓紅） */
    out.push({ x: 11, y: 13.8, kind: "flowerbed" }, { x: 20, y: 13.8, kind: "flowerbed" }, { x: 16, y: 24.5, kind: "flowerbed" }, { x: 5, y: 16, kind: "sakuraTree" }, { x: 27, y: 16, kind: "sakuraTree" }, { x: 9, y: 25, kind: "sakuraTree" }, { x: 23, y: 25, kind: "sakuraTree" });
  }
  if (f >= 11 && f <= 15) { /* 10-4-5：沼澤城鎮發光蕈岩取代冰晶 */
    out.push({ x: 11, y: 8, kind: "glowShroom" }, { x: 19.5, y: 13.2, kind: "glowShroom" }, { x: 6, y: 17, kind: "glowShroom" }, { x: 26, y: 17, kind: "glowShroom" });
    /* 10-4-7 三大主城②懸崖港灣 F11-15：北岸岩壁＋河面帆船＋南岸碼頭 */
    out.push({ x: 7, y: 1.1, kind: "cliffFace1047" }, { x: 15, y: 1.1, kind: "cliffFace1047" }, { x: 23, y: 1.1, kind: "cliffFace1047" },
      { x: 8.6, y: 10.4, kind: "harborBoat1047" }, { x: 20.4, y: 9.0, kind: "harborBoat1047" },
      { x: 8.6, y: 12.3, kind: "harborDock1047", label: "懸崖港灣碼頭" }, { x: 20.4, y: 12.6, kind: "harborDock1047" });
  }
  if (f >= 16) {
    out.push({ x: 11.5, y: 14, kind: "goldPillar" }, { x: 20.5, y: 14, kind: "goldPillar" }, { x: 11.5, y: 21, kind: "goldPillar" }, { x: 20.5, y: 21, kind: "goldPillar" });
  }
  if (f === 1) { /* 10-6-5 起始之鎮放射圓形主城元件（僅 F1；碰撞走 townSolids1041 半徑表） */
    out.push({ x: 14, y: 2.0, kind: "cathedral1065", label: "黑鋼大聖堂" });
    out.push({ x: 24, y: 4.2, kind: "clockTower1065", label: "鐘樓" });
    for (let i = 0; i <= 8; i++) { /* 半圓柱廊 r3.6 南半，正南大道留缺口 */
      const a = i * Math.PI / 8;
      if (Math.abs(a - Math.PI / 2) < 0.01) continue;
      out.push({ x: +(16 + Math.cos(a) * 3.6).toFixed(2), y: +(17.5 + Math.sin(a) * 3.6).toFixed(2), kind: "colonnade1065" });
    }
    out.push(
      { x: 3.2, y: 18.6, kind: "krumlovHouse", palette: 0, gable: 1 },
      { x: 25.5, y: 19, kind: "krumlovHouse", palette: 1, gable: 2 },
      { x: 22.6, y: 23.6, kind: "krumlovHouse", palette: 2, gable: 0 },
      { x: 8, y: 25.8, kind: "krumlovHouse", palette: 3, gable: 1 },
      { x: 20, y: 25.8, kind: "krumlovHouse", palette: 4, gable: 2 },
      { x: 26.2, y: 11.2, kind: "krumlovHouse", palette: 5, gable: 0 },
      { x: 12.8, y: 23.8, kind: "stall", awning: "#c63a2e", label: "露天市集" },
      { x: 19.2, y: 23.8, kind: "stall", awning: "#2e6e8a", label: "露天市集" },
      { x: 21.8, y: 20.8, kind: "cart1065", label: "貨運馬車" },
      { x: 13.9, y: 24.9, kind: "barrel1065" },
      { x: 11.6, y: 24.6, kind: "crate1065" },
      { x: 18.6, y: 20.9, kind: "bench1065" },
      { x: 13.4, y: 20.9, kind: "bench1065" },
      { x: 12.9, y: 16.1, kind: "barrel1065" },
      { x: 19.1, y: 15.9, kind: "crate1065" },
      { x: 17.4, y: 23.6, kind: "signpost1065", label: "中央廣場" },
      { x: 9.8, y: 17.2, kind: "fence1065" },
      { x: 1.6, y: 1.6, kind: "wallTower1065", label: "城牆塔樓" },
      { x: 26.4, y: 1.6, kind: "wallTower1065", label: "城牆塔樓" },
      { x: 1.6, y: 26.4, kind: "wallTower1065", label: "城牆塔樓" },
      { x: 26.4, y: 26.4, kind: "wallTower1065", label: "城牆塔樓" }
    );
  }
  if (f === 1) { /* 10-6-6：F1 主城地圖 x2，全部街區元件座標 x2；繪製/碰撞依元件放大填補（角色本體不放大） */
    const _ds1066 = { cathedral1065: 1.7, clockTower1065: 1.6, colonnade1065: 1.6, wallTower1065: 1.6, krumlovHouse: 1.5, stall: 1.5, furnace: 1.5, castleKeep1047: 1.5, castleTower1047: 1.5, arch1041: 1.6 };
    for (const d of out) { d.x *= 2; d.y *= 2; d.scale1066 = _ds1066[d.kind] || 1.35; }
  }
  return out;
}
function fieldDecor(floor) {
  const F = SCENE_CONFIG.field, rnd = mulberry(9000 + floor * 131), out = [{ ...F.signpost }];
  const kinds = floor >= 4 ? ["rubble", "flower", "rubble"] : ["grass", "grass", "flower", "rubble"];
  for (let i = 0;i < F.decorCount; i++) {
    const x = 1.2 + rnd() * 39.6, y = 1.2 + rnd() * 39.6;
    if (Math.hypot(x - 2, y - 2) < 2.4 || Math.hypot(x - 38, y - 38) < 2.6)
      continue;
    if (fieldRiverAt1065(floor, x, y) || fieldShapeBlocked1065(floor, x, y)) /* 10-6-5：裝飾不落河道/山壁 */
      continue;
    const k = kinds[Math.floor(rnd() * kinds.length)];
    out.push({ x, y, kind: k, color: biomeForFloor1045(floor).flowerCols[i % 4] });
  }
  out.push({ x: 32.5, y: 34, kind: "brokenPillar" }, { x: 34.5, y: 31, kind: "brokenPillar" }, { x: 30.5, y: 36, kind: "brokenPillar" }, { x: 28, y: 33, kind: "brokenPillar" }, { x: 35, y: 27, kind: "brokenPillar" });
  if (floor !== 4) { /* 10-6-5 野外非正方形地形元件（F4 水都維持既有橋面水域不疊加；碰撞由 enterScene 依剩餘 decor 登記） */
    out.push(
      { x: 1.2, y: 10, kind: "cliff1065" }, { x: 1.4, y: 22, kind: "cliff1065" }, { x: 1.2, y: 34, kind: "cliff1065" },
      { x: 40.8, y: 12, kind: "cliff1065" }, { x: 40.6, y: 26, kind: "cliff1065" },
      { x: 12, y: 1.2, kind: "cliff1065" }, { x: 26, y: 1.4, kind: "cliff1065" },
      { x: 14, y: 40.8, kind: "cliff1065" }, { x: 30, y: 40.6, kind: "cliff1065" },
      { x: 3.4, y: 14, kind: "pine1065" }, { x: 36, y: 6, kind: "pine1065" }, { x: 6, y: 36, kind: "pine1065" },
      { x: 38, y: 34, kind: "pine1065" }, { x: 10, y: 4.6, kind: "pine1065" },
      { x: 10.5, y: 12.8, kind: "cart1065", label: "停放馬車" },
      { x: 31.5, y: 35.8, kind: "cart1065", label: "停放馬車" },
      { x: 13.2, y: 11.4, kind: "crate1065" }, { x: 14.1, y: 12.2, kind: "barrel1065" },
      { x: 6.5, y: 8.2, kind: "signpost1065", label: "山谷土路" },
      { x: 28.5, y: 28.6, kind: "fence1065" }
    );
  }
  const lm = (FLOOR_THEMES[floor] || {}).landmark;
  if (lm === "gondola")
    out.push({ x: 29, y: 14, kind: "gondola", label: "貢多拉小船" }, { x: 26, y: 28, kind: "gondola" });
  else if (lm === "flagAltar")
    out.push({ x: 12, y: 14, kind: "brokenColumn" }, { x: 30, y: 16, kind: "brokenColumn" }, { x: 14, y: 30, kind: "brokenColumn" }, { x: 28, y: 28, kind: "brokenColumn" });
  else if (lm === "gear")
    out.push({ x: 12, y: 14, kind: "gearFloor" }, { x: 30, y: 28, kind: "gearFloor" }, { x: 28, y: 12, kind: "gearFloor" });
  else if (lm === "weaponRack")
    out.push({ x: 12, y: 12, kind: "weaponRack", label: "武器架" }, { x: 30, y: 14, kind: "weaponRack", label: "武器架" }, { x: 14, y: 30, kind: "weaponRack" }, { x: 28, y: 28, kind: "weaponRack" });
  else if (lm === "iceCrystal")
    out.push({ x: 12, y: 25, kind: "iceCrystal" }, { x: 30, y: 18, kind: "iceCrystal" }, { x: 16, y: 32, kind: "iceCrystal" }, { x: 28, y: 30, kind: "iceCrystal" });
  else if (lm === "twinSwords")
    out.push({ x: 12, y: 14, kind: "brokenColumn" }, { x: 30, y: 28, kind: "brokenColumn" });
  else if (lm === "torii")
    out.push({ x: 14, y: 26, kind: "sakuraTree" }, { x: 28, y: 14, kind: "sakuraTree" }, { x: 30, y: 28, kind: "sakuraTree" }, { x: 12, y: 16, kind: "sakuraTree" });
  return out;
}
function dungeonDecor(m, floor) {
  const out = [], D = SCENE_CONFIG.dungeon;
  floor = floor || S.player && S.player.floor || 1;
  for (let y = 1;y < m.h - 1; y++)
    for (let x = 1;x < m.w - 1; x++) {
      if (m.grid[y][x] !== 1)
        continue;
      const open = m.grid[y + 1][x] === 0 || m.grid[y - 1][x] === 0 || m.grid[y][x + 1] === 0 || m.grid[y][x - 1] === 0;
      if (open && Math.floor(hash2(x, y) * D.torchEvery) === 0)
        out.push({ x: x + 0.5, y: y + 0.5, kind: "torch" });
    }
  out.push({ x: m.start.x - 1.5, y: m.start.y + 0.5, kind: "blueLamp" }, { x: m.start.x + 2.5, y: m.start.y + 0.5, kind: "blueLamp" });
  if (floor === 6) {
    let _p = 0;
    for (let y = 1;y < m.h - 1 && _p < 10; y++)
      for (let x = 1;x < m.w - 1 && _p < 10; x++) {
        if (m.grid[y][x] !== 1)
          continue;
        const open = m.grid[y + 1][x] === 0 || m.grid[y - 1][x] === 0;
        if (open && Math.floor(hash2(x * 3, y * 7) * 7) === 0) {
          out.push({ x: x + 0.5, y: y + 0.5, kind: "steamPipe" });
          _p++;
        }
      }
  }
  return out.filter((d) => d.x > 0.6 && d.y > 0.6 && d.x < m.w - 0.6 && d.y < m.h - 0.6);
}
function dungeonTraps(m) {
  const T = SCENE_CONFIG.dungeon.trap, cands = [];
  for (let y = 1;y < m.h - 1; y++)
    for (let x = 1;x < m.w - 1; x++) {
      if (m.grid[y][x] !== 0)
        continue;
      const corridor = m.grid[y][x - 1] === 1 && m.grid[y][x + 1] === 1 || m.grid[y - 1][x] === 1 && m.grid[y + 1][x] === 1;
      if (!corridor)
        continue;
      if (Math.hypot(x - m.start.x, y - m.start.y) < 4 || Math.hypot(x - m.chest.x, y - m.chest.y) < 3 || Math.hypot(x - m.bossDoor.x, y - m.bossDoor.y) < 3)
        continue;
      cands.push({ x: x + 0.5, y: y + 0.5, phase: hash2(x * 3, y * 7) * T.periodSec, lastHitCycle: -1 });
    }
  cands.sort((a, b) => hash2(a.x, a.y) - hash2(b.x, b.y));
  const picked = [];
  for (const c of cands) {
    if (picked.length >= T.maxTraps)
      break;
    if (picked.some((q) => Math.hypot(q.x - c.x, q.y - c.y) < 3))
      continue;
    picked.push(c);
  }
  return picked;
}
function hitDummy(d, dmg, isSkill) {
  const crit = Math.random() < critRate();
  const real = Math.max(1, Math.round(dmg * (crit ? S.player.equip.WEAPON === "WPN_KNIGHT_RAPIER" ? 1.75 : 1.5 : 1)));
  d.hp = Infinity;
  SoundSynth.playHit(crit);
  d.wobbleT = 0.45;
  d.hits = (d.hits || 0) + 1;
  d.lastDamage = real;
  d.totalDamage = (d.totalDamage || 0) + real;
  outFloater1043(d, real, crit, isSkill); /* 10-4-3：輸出三色（白/金/暴擊亮金） */
  return real;
}
function dummiesInArc(range, angle) {
  return (S.map.props || []).filter((q) => q.kind === "dummy" && dist(S.player, q) <= range + 0.000000001 && hasLOS(S.player, q) && angDiff(Math.atan2(q.y - S.player.y, q.x - S.player.x), S.player.face) <= angle + 0.000000001);
}
function updateTraps(dt) {
  if (S.player.scene !== "LABYRINTH" || !S.map.traps || S.player.dead)
    return 0;
  let hits = 0;
  const T = SCENE_CONFIG.dungeon.trap;
  for (const tr of S.map.traps) {
    const ph = trapPhaseAt(tr, S.time);
    tr.phaseNow = ph.phase;
    if (ph.phase !== "spike" || tr.lastHitCycle === ph.cycle)
      continue;
    if (Math.floor(S.player.x) !== Math.floor(tr.x) || Math.floor(S.player.y) !== Math.floor(tr.y))
      continue;
    tr.lastHitCycle = ph.cycle;
    if (S.godMode || S.player.state === "dodge" || (S.player.sprintT || 0) > 0 || S.player.iframes > 0)
      continue;
    const dmg = Math.max(1, Math.round(maxHp() * T.damagePct));
    S.player.hp = Math.max(0, S.player.hp - dmg);
    S.player.slowT = Math.max(S.player.slowT || 0, T.slowSec);
    S.player.iframes = Math.max(S.player.iframes || 0, 0.35);
    S.shake = Math.max(S.shake, 0.25);
    hurtFloater1043(S.player, dmg, "地刺 "); /* 10-4-3：受擊鮮紅跳字 */
    hits++;
    if (S.player.hp <= 0)
      onPlayerDeath();
    else
      save(true);
  }
  return hits;
}
function landmarkForFloor(floor, scene) {
  const f = +floor || 1;
  if (scene === "TOWN") {
    const P = townConfig1066(f).portal; /* 10-6-6 F1 傳送門 (32,35) */
    return { floor: f, assetFloor: 1, scene, x: P.x, y: P.y, width: 160, scale: 1, collisionR: 0.8, name: "第 " + f + " 層城鎮中央轉移門", geometryKind: "portal", kind: "portal", label: "第 " + f + " 層中央傳送門（E）", color: "#00E5FF" };
  }
  const cfg = LANDMARK_LAYOUT[f];
  if (!cfg || cfg.scene !== scene)
    return null;
  return { floor: f, scene, x: cfg.x, y: cfg.y, width: cfg.width, scale: cfg.scale, collisionR: cfg.collisionR, name: cfg.name, geometryKind: cfg.geometryKind, kind: "landmark", label: cfg.name, color: "#00E5FF" };
}
function enterScene(scene, floor, opts) {
  endBattle();
  S.autoPath = null;
  const _prevScene = S.player.scene;
  if (_prevScene === "FIELD" && S.player.floor === 1 && scene !== "FIELD" && !S.player.hasSeenFieldGuide) {
    S.player.hasSeenFieldGuide = true;
  }
  S.player.scene = scene;
  if (floor)
    S.player.floor = floor;
  achEvent("scene", { scene: scene, floor: S.player.floor });
  S.monsters = [];
  S.floaters = [];
  S.sprintTrail = [];
  if (scene === "TOWN") {
    if (!S.player.equip.WEAPON)
      S.player.equip.WEAPON = "WPN_TRAINING_SWORD";
    S.player.poison = 0;
    const T = townConfig1066(S.player.floor); /* 10-6-6：F1 56x56、出生/傳送門/出口/木樁/劇情點 x2 */
    S.map = { w: T.map.w, h: T.map.h, walls: null, pillars: [], decor: townDecor(S.player.floor), traps: [], landmarks: [landmarkForFloor(S.player.floor, "TOWN")], props: [landmarkForFloor(S.player.floor, "TOWN"), ...T.dummies.map((d) => ({ x: d.x, y: d.y, label: "訓練木樁", kind: "dummy", hp: Infinity, wobbleT: 0, hits: 0, totalDamage: 0 })), ...NPC_CONFIG.TOWN_NPCS.filter((n) => (!n.requiresBossClear || S.player.bossCleared && S.player.bossCleared[n.requiresBossClear]) && (n.kind !== "argo" || S.player.floor >= 2)).map((n) => ({ x: n.gridPos.x * townScale1066(S.player.floor), y: n.gridPos.y * townScale1066(S.player.floor), /* 10-6-6 NPC/商店位置 x2 */ label: n.name + "（E）", kind: n.kind, color: n.indicatorColor, resident: n.kind === "argo" })), { x: T.exit.x, y: T.exit.y, label: "出城光柱 → 野外（E）", kind: "exit" }] };
    /* 10-4-1：城鎮物件統一碰撞（建築/山牆屋/攤位/熔爐/路燈/拱門雙柱不可穿越，拱門中央可通行） */
    S.map.townSolids1041 = [...(S.map.decor || []).filter((d) => townSolidRadius1041(d.kind) > 0).map((d) => ({ x: d.x, y: d.y, r: townSolidRadius1041(d.kind) * (d.scale1066 || 1), kind: d.kind })), { x: 14.85 * townScale1066(S.player.floor), y: 12.35 * townScale1066(S.player.floor), r: 0.34 * (S.player.floor === 1 ? 1.6 : 1), kind: "archPillar" }, { x: 16.75 * townScale1066(S.player.floor), y: 12.35 * townScale1066(S.player.floor), r: 0.34 * (S.player.floor === 1 ? 1.6 : 1), kind: "archPillar" }]; /* 10-6-6 碰撞實體跟新尺度 */
    if (S.player.floor === 1)
      S.map.props.push({ x: 45, y: 27.6, label: "攻略組情報官・情報代理（E）" /* 10-6-6 x2 */ /* 10-4-2：同阿爾戈新分區 */, kind: "argo", color: "#FFD76A", resident: true, proxy: true });
    if (S.player.floor === 8) /* 10-3-1 成就專攻修復：解鎖後仍駐守，駐守劇情不永久錯過 */
      S.map.props.push({ x: T.storySpots.story.x, y: T.storySpots.story.y, label: "馴獸使少女（E）", kind: "questSilica", color: "#e88ab0", resident: true, charId: "SILICA_TAMER" });
    if ([1, 3, 5, 9, 10].includes(S.player.floor))
      S.map.props.push({ x: T.storySpots.questBlack.x, y: T.storySpots.questBlack.y, label: "黑衣劍士（E）", kind: "questBlack", color: "#8a9ac2" });
    if (S.player.floor === 4) /* 10-3-1 成就專攻修復：同上 */
      S.map.props.push({ x: T.storySpots.story.x, y: T.storySpots.story.y, label: "幸（E）", kind: "storyElf", color: "#8aa8d8", resident: true, charId: "SACHI" });
    if (S.player.floor === 9)
      S.map.props.push({ x: T.storySpots.story.x, y: T.storySpots.story.y, label: "幸（E）", kind: "questElf9", color: "#8aa8d8" });
    if (S.player.floor === 6)
      S.map.props.push({ x: T.storySpots.story.x, y: T.storySpots.story.y, label: "重裝巨斧使．艾基爾型（E）", kind: "questAxe6", color: "#e8c98a" });
    if (S.player.floor === 7)
      S.map.props.push({ x: T.storySpots.story.x, y: T.storySpots.story.y, label: "紅髮太刀使（E）", kind: "questKlein", color: "#ff8a65" });
    if ([9, 10].includes(S.player.floor))
      S.map.props.push({ x: T.storySpots.story.x + 3 * townScale1066(S.player.floor), y: T.storySpots.story.y - 2.8 * townScale1066(S.player.floor), label: "閃光細劍使（E）" /* 10-4-2：西側廣場分區 */, kind: "questRapier", color: "#FF4081" });
    if (S.player.floor === 10)
      S.map.props.push({ x: T.storySpots.story.x, y: T.storySpots.story.y, label: "重裝巨斧使．艾基爾型（E）", kind: "questAxe6", color: "#e8c98a" });
    for (const _bs of CHARACTER_STORIES) {
      if (S.player.floor === _bs.floor && (S.player.bossCleared && S.player.bossCleared[_bs.floor]) && (S.player.unlockedChars || []).includes(_bs.charId))
        S.map.props.push({ x: T.storySpots.story.x - 3.2 * townScale1066(S.player.floor), y: T.storySpots.story.y - 3.4 * townScale1066(S.player.floor), label: "\uD83D\uDC9E " /* 10-4-2：羈絆 NPC 西側分區，不擠右下 */ + _bs.name + "（E）", kind: "bond_" + _bs.charId, color: "#ff7ab8", bondCharId: _bs.charId });
    }
    { let _sqi = 0; /* 10-3-3：同層多支線 NPC 固定錯開座標（不貼地圖邊緣），其後再做全域避讓 */
      const _sqOff = [[-2.8, -2.2], [2.8, -2.6], [-3, 1.8], [0, -4.2]]; /* 10-4-2：支線 NPC 西/中分區錯開，右下不留標籤 */
      for (const _sq of SIDE_QUESTS) {
        if (S.player.floor === _sq.floor && sideQuestAvailable(_sq)) {
          const _o = _sqOff[Math.min(_sqi++, _sqOff.length - 1)];
          S.map.props.push({ x: T.storySpots.story.x + _o[0] * townScale1066(S.player.floor), y: T.storySpots.story.y + _o[1] * townScale1066(S.player.floor), label: _sq.npcName + "（E）", kind: _sq.npcKind, color: "#7be495", sideQuestId: _sq.id });
        }
      } }
    if (S.player.floor === 17) /* 10-3-1 成就專攻修復：同上 */
      S.map.props.push({ x: T.storySpots.story.x, y: T.storySpots.story.y, label: "結衣（E）", kind: "questPaladin", color: "#f2b8d0", resident: true, charId: "YUI" });
    {
      const _q = currentQuest();
      const _tgt = _q && _q.floor === S.player.floor ? questTarget(_q) : null;
      if (_tgt && _tgt.scene === "TOWN" && !S.map.props.some((p) => p.kind === _tgt.kind))
        S.map.props.push({ x: T.storySpots.story.x, y: T.storySpots.story.y - 2.5 * townScale1066(S.player.floor), label: (_q.npcName || "任務NPC") + "（E）", kind: _tgt.kind, color: "#ffd76a", questEnsure: true });
    }
    { /* 10-3-3 NPC 座標錯開回歸鎖定：支線/羈絆/駐守/劇情 NPC 與所有城鎮 prop 間距 >=1.15，
         重疊時以確定性偏移環避讓（功能 NPC/傳送門/木樁不移動）；解鎖後駐守 NPC 不消失（resident） */
      const _movable = S.map.props.filter((p) => p.sideQuestId || p.bondCharId || p.resident || /^(quest|story|bond_)/.test(p.kind || ""));
      const _ring = [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4], [-1.4, -1.4], [2.8, 0], [-2.8, 0], [0, 2.8], [0, -2.8], [2.8, 1.4], [-2.8, 1.4], [2.8, -1.4], [-2.8, -1.4]];
      for (const _p of _movable) {
        const _minD = (x, y) => Math.min(...S.map.props.filter((q) => q !== _p).map((q) => Math.hypot(q.x - x, q.y - y)));
        if (_minD(_p.x, _p.y) >= 1.15 && walkable(_p.x, _p.y)) continue; /* 10-4-1：NPC 不落河道/建築碰撞圈 */
        for (const [_dx, _dy] of _ring) {
          const _nx = clamp(_p.x + _dx, 1, T.map.w - 1), _ny = clamp(_p.y + _dy, 1, T.map.h - 1);
          if (_minD(_nx, _ny) >= 1.15 && walkable(_nx, _ny)) { _p.x = _nx; _p.y = _ny; break; }
        }
      }
    }
    if (opts && opts.spawn === "plaza") {
      S.player.x = T.portal.x;
      S.player.y = T.portal.y + 3.5 * townScale1066(S.player.floor); /* 10-6-6 廣場落點 x2 */
    } else {
      S.player.x = T.spawn.x;
      S.player.y = T.spawn.y;
    }
  } else if (scene === "FIELD") {
    const _lm = landmarkForFloor(S.player.floor, "FIELD");
    const _layout104 = genFieldLayout104(S.player.floor); /* 10-4：隨機迷宮入口＋不可穿越物件＋據點群聚（每次生成重擲） */
    const _decor104 = fieldDecor(S.player.floor).filter((d) => d.kind === "signpost" || Math.hypot(d.x - _layout104.lab.x, d.y - _layout104.lab.y) > 2.4 && !_layout104.obstacles.some((o) => Math.hypot(d.x - o.x, d.y - o.y) < o.r + 0.9));
    const _sign104 = _decor104.find((d) => d.kind === "signpost");
    if (_sign104) { /* 路標方向同步本次隨機入口 */
      const _a104 = Math.atan2(_layout104.lab.y - _sign104.y, _layout104.lab.x - _sign104.x);
      _sign104.label = "路標：迷宮 " + ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"][Math.round((_a104 + Math.PI * 2) % (Math.PI * 2) / (Math.PI / 4)) % 8];
    }
    S.map = { w: 42, h: 42, walls: null, pillars: SCENE_CONFIG.field.pillars.map((p) => ({ ...p })), decor: _decor104, traps: [], landmarks: _lm ? [_lm] : [], obstacles: _layout104.obstacles, camps: _layout104.camps, labEntrance104: _layout104.lab, fieldLayout104: _layout104, props: [{ x: 2, y: 2, label: "回城鎮傳送陣（E）", kind: "town" }, { x: _layout104.lab.x, y: _layout104.lab.y, label: "迷宮入口（E）", kind: "lab" }] };
    /* 10-6-5：野外地形元件碰撞（山壁/松樹/馬車/木箱/酒桶/路碑/柵欄不可穿越；decorOnly 不重複繪製） */
    for (const _d1065 of _decor104) {
      const _r1065 = townSolidRadius1041(_d1065.kind);
      if (_r1065 > 0) S.map.obstacles.push({ x: _d1065.x, y: _d1065.y, r: _r1065, kind: _d1065.kind, label: _d1065.label || "", campId: null, decorOnly1065: true });
    }
    S.lastLabEntrance = { floor: S.player.floor, x: _layout104.lab.x, y: _layout104.lab.y };
    if (S.player.floor === 3)
      S.map.props.push({ x: 35, y: 24.5, label: "孤軍奮戰的巨斧戰士（E）", kind: "storyAxe", color: "#FF9100" });
    if (S.player.floor === 8) /* 10-3-1 成就專攻修復：同上 */
      S.map.props.push({ x: 21, y: 21, label: "馴獸使少女（E）", kind: "questSilica", color: "#e88ab0" });
    S.player.x = 3;
    S.player.y = 3;
    if (opts && opts.spawn === "labEntrance") { /* 10-4：入口每次生成隨機，撤退石階返回本次入口旁合法點（不卡進阻擋物） */
      let _placed104 = false;
      for (const [_dx104, _dy104] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7], [0, -2.3], [0, 2.3], [-2.3, 0], [2.3, 0]]) {
        const _nx104 = clamp(_layout104.lab.x + _dx104, 0.7, 41.3), _ny104 = clamp(_layout104.lab.y + _dy104, 0.7, 41.3);
        if (walkable(_nx104, _ny104)) {
          S.player.x = _nx104;
          S.player.y = _ny104;
          _placed104 = true;
          break;
        }
      }
      if (!_placed104) {
        S.player.x = 3;
        S.player.y = 3;
      }
    }
    spawnFieldMonsters();
    maybeSpawnLost();
  } else if (scene === "LABYRINTH") {
    S.fogSeen = new Set;
    S.lastFogCell = "";
    const _labProp = S.map.props.find((q) => q.kind === "lab");
    if (_labProp)
      S.lastLabEntrance = { floor: S.player.floor, x: _labProp.x, y: _labProp.y };
    S.player.mazeSeeds = S.player.mazeSeeds || {};
    if (S.player.mazeSeeds[S.player.floor] == null)
      S.player.mazeSeeds[S.player.floor] = Date.now() % 1e5;
    let m, tries = 0;
    do {
      m = genMaze(S.player.mazeSeeds[S.player.floor] + tries * 7919);
      tries++;
    } while (!mazeConnected(m) && tries < 50);
    S.map = { w: m.w, h: m.h, walls: m.grid, pillars: [], decor: dungeonDecor(m, S.player.floor), traps: dungeonTraps(m), landmarks: [], stairsArmed: false, props: [{ x: m.start.x + 0.5, y: m.start.y + 0.5, label: "撤退石階（按 E 返回野外）", kind: "field" }], chest: { x: m.chest.x + 0.5, y: m.chest.y + 0.5, opened: !!(S.player.chestOpened && S.player.chestOpened[S.player.floor]), mimic: !!m.mimic }, water: new Set, bossDoor: { x: m.bossDoor.x + 0.5, y: m.bossDoor.y + 0.5 }, seed: m };
    S.player.x = m.start.x + 0.5;
    S.player.y = m.start.y + 0.5;
    if (S.player.floor === 4) {
      const _keep = new Set([m.start.x + "," + m.start.y, m.chest.x + "," + m.chest.y, m.bossDoor.x + "," + m.bossDoor.y, ...m.rooms.map((r) => Math.floor(r.x) + "," + Math.floor(r.y))]);
      const _reach = () => {
        const seen = new Set([m.start.x + "," + m.start.y]), q = [[m.start.x, m.start.y]];
        while (q.length) {
          const [cx, cy] = q.shift();
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = cx + dx, ny = cy + dy, k = nx + "," + ny;
            if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || seen.has(k) || m.grid[ny][nx] === 1 || S.map.water.has(k))
              continue;
            seen.add(k);
            q.push([nx, ny]);
          }
        }
        return seen.has(m.chest.x + "," + m.chest.y) && seen.has(m.bossDoor.x + "," + m.bossDoor.y);
      };
      for (let y = 1;y < m.h - 1; y++)
        for (let x = 1;x < m.w - 1; x++) {
          if (m.grid[y][x] !== 0 || _keep.has(x + "," + y))
            continue;
          if (hash2(x * 7 + 4, y * 13 + 4) < 0.16) {
            S.map.water.add(x + "," + y);
            if (!_reach())
              S.map.water.delete(x + "," + y);
          }
        }
    }
    revealFog();
    const pool = Object.values(MONSTER_CONFIG).filter((c) => c.floor === S.player.floor && (c.zone === "DUNGEON" || c.zone === "BOTH"));
    {
      let _spawned = 0;
      const _rooms = m.rooms.slice(2);
      for (let ri = 0;ri < _rooms.length && _spawned < 23; ri++) {
        const r = _rooms[ri], cnt = ri < 9 ? 2 : 1;
        for (let k = 0;k < cnt && _spawned < 23; k++) {
          let { x: mx, y: my } = r;
          for (let tr = 0;tr < 30; tr++) {
            const ox = (Math.random() * 2 - 1) * 1.6, oy = (Math.random() * 2 - 1) * 1.6;
            if (walkable(r.x + ox, r.y + oy)) {
              mx = r.x + ox;
              my = r.y + oy;
              break;
            }
          }
          if (pool.length && walkable(mx, my)) {
            S.monsters.push(makeMonster(pool[Math.floor(Math.random() * pool.length)], mx, my));
            _spawned++;
          }
        }
      }
    }
    if (pool.length) {
      const _elite = pool.find((c) => c.isElite) || pool[0];
      const _gc = JSON.parse(JSON.stringify(_elite));
      _gc.isElite = true;
      _gc.name = _elite.name + "（寶藏守衛）";
      _gc.stats.maxHp = Math.round(_elite.stats.maxHp * 1.4);
      let _gx = m.chest.x + 2.5, _gy = m.chest.y + 0.5;
      if (!walkable(_gx, _gy)) {
        _gx = m.chest.x + 0.5;
        _gy = m.chest.y + 2.5;
      }
      if (!walkable(_gx, _gy)) {
        _gx = m.chest.x + 0.5;
        _gy = m.chest.y + 0.5;
      }
      const _guard = makeMonster(_gc, _gx, _gy);
      _guard.isChestGuard = true;
      S.monsters.push(_guard);
    }
    if (S.player.floor === 2) {
      const _bd = S.map.bossDoor;
      const _cands = m.rooms.slice(1).filter((r) => Math.hypot(r.x - _bd.x, r.y - _bd.y) > 4 && Math.hypot(r.x - S.map.chest.x, r.y - S.map.chest.y) > 3);
      const _room = (_cands.length ? _cands : m.rooms.slice(1)).sort((a, b) => Math.hypot(b.x - _bd.x, b.y - _bd.y) - Math.hypot(a.x - _bd.x, a.y - _bd.y))[0];
      if (_room) {
        let { x: _ax, y: _ay } = _room;
        for (const [_dx, _dy] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [0, 0]]) {
          if (walkable(_room.x + _dx, _room.y + _dy) && Math.hypot(_room.x + _dx - _bd.x, _room.y + _dy - _bd.y) > 3.5) {
            _ax = _room.x + _dx;
            _ay = _room.y + _dy;
            break;
          }
        }
        S.map.props.push({ x: _ax, y: _ay, label: "受困的閃光細劍使（E）", kind: "storyRapier", color: "#FF4081" });
      }
    }
    if (S.player.floor === 3 && m.rooms[2])
      S.map.props.push({ x: m.rooms[2].x, y: m.rooms[2].y, label: "黑精靈女騎士（E）", kind: "storyElf", color: "#b8a8ff" });
    if (S.player.floor === 6 && m.rooms[1])
      S.map.props.push({ x: m.rooms[1].x, y: m.rooms[1].y, label: "重裝巨斧使．艾基爾型（E）", kind: "questAxe6", color: "#e8c98a" });
    maybeSpawnLost();
  } else if (scene === "BOSS") {
    if (!BOSS_CONFIG[S.player.floor]) {
      S.bannerColor = null;
      S.banner = "第 " + S.player.floor + " 層領主不存在（1~20 層）";
      S.bannerT = 3;
      enterScene("TOWN", Math.min(S.player.floor, CONFIG.PLAYABLE_FLOOR));
      return;
    }
    S.map = { w: 18, h: 18, walls: null, pillars: [{ x: 5, y: 5 }, { x: 13, y: 5 }, { x: 5, y: 13 }, { x: 13, y: 13 }], decor: [], traps: [], landmarks: [], props: [] };
    S.player.x = 9;
    S.player.y = 15;
    const _bcfg = BOSS_CONFIG[S.player.floor];
    beginBattle("boss");
    /* 10-6-5 Congratulations 結算統計（進房起算；Dead=隊長陣亡次數+搭檔力竭次數） */
    S._bossBattle1065 = { start: performance.now(), maxHit: 0, dead: 0, lastAttacker: null, mvp: null };
    const b = makeMonster(_bcfg, 7.5, 6);
    if (S.player.floor === 2 && !S.player.partnerId) { b.hp = Math.round(b.hp * BALANCE_1026.earlySoloBoss.f2HpMult); b.cfg = JSON.parse(JSON.stringify(b.cfg)); b.cfg.stats.maxHp = b.hp; }
    b.isBoss = true;
    S.monsters = [b];
    if (_bcfg.twin) {
      const b2 = makeMonster(_bcfg.twin, 10.5, 6);
      b2.isBoss = true;
      S.monsters.push(b2);
    }
    S.bannerColor = null;
    S.banner = _bcfg.twin ? _bcfg.name + " 與 " + _bcfg.twin.name + " — 雙子領主：須在 10 秒內先後擊殺，否則互復活！" : _bcfg.name + " — " + _bcfg.title;
    S.bannerT = 3.5;
    SoundSynth.playBossWarning();
    if (S.player.partnerId) {
      for (const b2 of S.monsters) {
        b2.hp = Math.round(b2.hp * ({ 1: 1.2, 2: 1.35, 3: 1.7, 4: 1.8, 5: 2, 6: 2, 7: 2, 8: 2, 9: 1.6, 10: 2 }[S.player.floor] || 1.5));
        b2.cfg = JSON.parse(JSON.stringify(b2.cfg));
        b2.cfg.stats.maxHp = b2.hp;
      }
    }
  }
  {
    const _q2 = currentQuest();
    const _t2 = _q2 && _q2.floor === S.player.floor ? questTarget(_q2) : null;
    if (_t2 && _t2.scene === scene && scene !== "TOWN" && !S.map.props.some((p) => p.kind === _t2.kind)) {
      let _px = S.player.x + 1.5, _py = S.player.y;
      if (scene === "LABYRINTH" && S.map.seed && S.map.seed.rooms[1]) {
        _px = S.map.seed.rooms[1].x;
        _py = S.map.seed.rooms[1].y;
      }
      if (!walkable(_px, _py)) {
        _px = S.player.x;
        _py = S.player.y;
      }
      S.map.props.push({ x: _px, y: _py, label: (_q2.npcName || "任務NPC") + "（E）", kind: _t2.kind, color: "#ffd76a", questEnsure: true });
    }
  }
  S.player.x = clamp(S.player.x, 0.6, S.map.w - 0.6);
  S.player.y = clamp(S.player.y, 0.6, S.map.h - 0.6);
  syncPartner();
  if (S.partner) {
    S.partner.x = S.player.x + 1;
    S.partner.y = S.player.y;
    if (!walkable(S.partner.x, S.partner.y)) {
      let placed = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) {
        if (walkable(S.player.x + dx, S.player.y + dy)) {
          S.partner.x = S.player.x + dx;
          S.partner.y = S.player.y + dy;
          placed = true;
          break;
        }
      }
      if (!placed) {
        S.partner.x = S.player.x;
        S.partner.y = S.player.y;
      }
    }
    if (scene === "TOWN") {
      S.partner.hp = partnerMaxHp();
      S.partner.down = false;
      S.player._partnerHp = S.partner.hp;
      S.player._partnerDown = false;
    }
  }
  if (scene === "TOWN")
    healFullParty("town");
  TileAssets.loadFloor(S.player.floor);
  ensureQuestState();
  updateQuestMarkers();
  if (typeof ensureSprintButton === "function")
    ensureSprintButton();
  if (typeof syncSaoMenuLocks === "function")
    syncSaoMenuLocks();
  if (!S.onboardingActive)
    showLocationWatermark(scene, S.player.floor);
  save(true);
  if (scene === "TOWN" && S.player.floor === 1 && !S.onboardingActive && !S.player.hasSeenIntro && typeof startKayabaGuide === "function")
    startKayabaGuide();
}
function maybeSpawnLost() {
  if (S.player.lost && S.player.lost.floor === S.player.floor && S.player.lost.scene === S.player.scene) {
    let lx = S.player.lost.x, ly = S.player.lost.y;
    if (S.map.walls) {
      let best = null, bd = 1e9;
      for (let y = 0;y < S.map.h; y++)
        for (let x = 0;x < S.map.w; x++)
          if (S.map.walls[y][x] === 0) {
            const d = (x + 0.5 - lx) ** 2 + (y + 0.5 - ly) ** 2;
            if (d < bd) {
              bd = d;
              best = { x: x + 0.5, y: y + 0.5 };
            }
          }
      if (best) {
        lx = best.x;
        ly = best.y;
      }
    }
    S.map.props.push({ x: lx, y: ly, label: "遺失光點：" + ITEM_CONFIG[S.player.lost.itemId].name, kind: "lost" });
  }
}
function buyItem(id, after, qty1066) { /* 10-6-6：道具商店數量（消耗品 1~99；裝備單件 qty 恆 1） */
  qty1066 = qty1066 == null ? 1 : qty1066;
  const it = ITEM_CONFIG[id];
  if (!it)
    return false;
  const _now = Date.now();
  if (S._buyLockUntil && _now < S._buyLockUntil)
    return false;
  let unlock = 1;
  for (const k in SHOP_CONFIG) {
    const list = SHOP_CONFIG[k].itemsForSale || [];
    const e = list.find((x) => x.itemId === id);
    if (e)
      unlock = e.unlockFloor;
  }
  if (S.player.unlocked < unlock) {
    S.bannerColor = null;
    S.banner = it.name + " 需解鎖第 " + unlock + " 層";
    S.bannerT = 2;
    return false;
  }
  if (it.slot && S.player.equip[it.slot] === id) {
    S.bannerColor = null;
    S.banner = "已裝備 " + it.name;
    S.bannerT = 1.5;
    return false;
  }
  if (!Number.isInteger(qty1066) || qty1066 < 1 || qty1066 > 99 || (it.slot && qty1066 !== 1)) {
    S.bannerColor = null;
    S.banner = "購買數量不合法";
    S.bannerT = 1.5;
    return false;
  }
  const _total1066 = it.price * qty1066;
  if (S.player.col < _total1066) {
    S.bannerColor = null;
    S.banner = "柯爾不足";
    S.bannerT = 1.5;
    return false;
  }
  S._buyLockUntil = _now + 350;
  S.player.col -= _total1066;
  achEvent("buy", { id: id, price: _total1066, qty: qty1066 });
  if (it.slot) {
    const old = S.player.equip[it.slot];
    if (old)
      addItem(old, 1);
    S.player.equip[it.slot] = id;
    S.player.hp = Math.min(S.player.hp, maxHp());
  } else
    addItem(id, qty1066);
  S.bannerColor = null;
  S.banner = "已購買 " + it.name + (qty1066 > 1 ? " x" + qty1066 : "") + (it.slot ? "（已自動裝備，舊裝備回背包）" : "");
  S.bannerT = 2.5;
  logMsg("system", "購買 " + it.name + (qty1066 > 1 ? " x" + qty1066 : "") + "，-" + _total1066 + " Col");
  tutorialOnBuy(id);
  save(true);
  (after || openShop)();
  sylviWink105(); /* 10-5 成交：希爾薇 A槽切 wink */
  return true;
}
function sellItem(id, after) {
  const it = ITEM_CONFIG[id];
  if (!it || (S.player.bag[id] || 0) <= 0) {
    S.bannerColor = null;
    S.banner = "沒有可出售的 " + (it ? it.name : id);
    S.bannerT = 1.5;
    return false;
  }
  const price = sellPriceFor(id);
  addItem(id, -1);
  S.player.col += price;
  achEvent("sell", { col: price });
  S.bannerColor = null;
  S.banner = "出售 " + it.name + "，+" + price + " Col";
  S.bannerT = 2;
  logMsg("system", "出售 " + it.name + "，+" + price + " Col");
  save(true);
  (after || (() => openEquipShop("sell")))();
  return true;
}
function alchemy(i) {
  const r = SHOP_CONFIG.ITEM_SHOP.alchemyRecipes[i];
  if (!r)
    return false;
  if ((S.player.bag[r.reqMat] || 0) < r.reqCount || S.player.col < r.colCost) {
    S.bannerColor = null;
    S.banner = "煉金材料或 Col 不足（需 " + ITEM_CONFIG[r.reqMat].name + " x" + r.reqCount + " + " + r.colCost + " Col）";
    S.bannerT = 2;
    return false;
  }
  addItem(r.reqMat, -r.reqCount);
  S.player.col -= r.colCost;
  addItem(r.outputItemId, r.outputCount);
  S.bannerColor = null;
  S.banner = "煉金成功：" + ITEM_CONFIG[r.outputItemId].name + " x" + r.outputCount;
  S.bannerT = 2.5;
  logMsg("system", "素材煉金：獲得 " + ITEM_CONFIG[r.outputItemId].name + " x" + r.outputCount);
  save(true);
  openItemShop("alchemy");
  sylviWink105(); /* 10-5 煉金成交同切 wink */
  return true;
}
function salvageEquip(id) {
  const it = ITEM_CONFIG[id];
  if (!it || !it.slot || it.undroppable || (S.player.bag[id] || 0) <= 0) {
    S.bannerColor = null;
    S.banner = "此物品無法拆解";
    S.bannerT = 1.5;
    return false;
  }
  const yields = salvageYieldFor(id);
  addItem(id, -1);
  achEvent("salvage", { id: id });
  for (const y of yields) addItem(y.matId, y.count);
  S.bannerColor = null;
  S.banner = "拆解 " + it.name + " → " + salvageYieldText(id);
  S.bannerT = 2.5;
  logMsg("system", "裝備拆解：" + it.name + " → " + salvageYieldText(id));
  save(true);
  openForge("salvage");
  return true;
}
function tryUpgrade(useProtect) {
  const wid = S.player.equip.WEAPON;
  if (!wid)
    return false;
  const lv = weaponUpgradeLv();
  if (lv >= weaponMaxUpgradeLv(wid))
    return false;
  const tier = forgeTierFor(wid, lv + 1);
  if (!tier)
    return false;
  if (S.player.col < tier.colCost || (S.player.bag[tier.reqMat] || 0) < tier.matCount) {
    S.bannerColor = null;
    S.banner = "柯爾或材料不足";
    S.bannerT = 2;
    return false;
  }
  if (useProtect && (S.player.bag.PROTECT_STONE || 0) <= 0) {
    S.bannerColor = null;
    S.banner = "保護石不足";
    S.bannerT = 2;
    return false;
  }
  S.player.col -= tier.colCost;
  addItem(tier.reqMat, -tier.matCount);
  S.player.upgrades = S.player.upgrades || {};
  if (Math.random() < tier.successRate) {
    setUpgradeLv("leader", "WEAPON", wid, lv + 1);
    S.bannerColor = null;
    S.banner = "強化成功！" + ITEM_CONFIG[wid].name + " +" + (lv + 1);
  } else {
    if (useProtect && !tier.noDowngrade) {
      addItem("PROTECT_STONE", -1);
      S.bannerColor = null;
      S.banner = "強化失敗，保護石抵銷降級（維持 +" + lv + "）";
    } else if (useProtect && tier.noDowngrade) {
      S.bannerColor = null;
      S.banner = "強化失敗，維持 +" + lv + "（高階不降級，保護石未消耗）";
    } else if (tier.noDowngrade) {
      S.bannerColor = null;
      S.banner = "強化失敗，維持 +" + lv + "（高階不降級）";
    } else {
      setUpgradeLv("leader", "WEAPON", wid, Math.max(0, lv - 1));
      S.bannerColor = null;
      S.banner = "強化失敗，降至 +" + getUpgradeLv("leader", "WEAPON", wid);
    }
  }
  S.bannerT = 3;
  window._forgeMsg = S.banner;
  questOnUpgrade();
  tutorialOnUpgrade();
  save(true);
  if (localStorage.getItem("sao_manual_save_v1"))
    save(true, true);
  openForge("upgrade");
  return true;
}
function usePowerPotion() {
  if (S.player.dead || S.paused || (S.player.bag.POTION_ATK_BUFF || 0) <= 0)
    return false;
  addItem("POTION_ATK_BUFF", -1);
  S.player.powerT = 30;
  save(true);
  floater(S.player, "力量藥劑 ATK+25%（30秒）", "#ffab40");
  logMsg("system", "使用狂暴力量藥劑：攻擊 +25%，持續 30 秒");
  return true;
}
function useAntidote() {
  if (S.player.dead || S.paused || !S.player.bag.CRYSTAL_ANTIDOTE || !(S.player.poison > 0))
    return false;
  addItem("CRYSTAL_ANTIDOTE", -1);
  S.player.poison = 0;
  save(true);
  floater(S.player, "解毒", "#7be495");
  return true;
}
function npcHasQuest(kind) {
  const tut = tutorialQ0Step();
  if (tut && tut.kind === kind)
    return true;
  ensureQuestState();
  const q = currentQuest();
  if (!q || S.player.floor !== q.floor)
    return false;
  const tgt = questTarget(q);
  return !!(tgt && tgt.kind === kind && S.player.scene === tgt.scene);
}
function openFunctionalNpc(p) {
  const kind = p.kind === "shop" ? "shopItem" : p.kind;
  const shopMap = {
    shopItem: ["\uD83C\uDFEA 開啟商店", () => openItemShop("buy")],
    shopEquip: ["\uD83C\uDFEA 開啟商店", () => openEquipShop("buy")],
    forge: ["\uD83D\uDD28 進入鍛造", () => openForge("upgrade")],
    squad: ["\uD83D\uDC65 進入編隊", () => openSquad()],
    gate: ["\uD83C\uDF00 進入傳送", () => openGate()],
    argo: ["\uD83D\uDDDE️ 情報委託 / 購買情報", () => openArgoIntel()]
  };
  const sm = shopMap[kind];
  if (!sm)
    return false;
  logMsg("npc", npcLines[kind] || npcLines.shopItem || "");
  const _story = findStoryScriptForProp(p);
  return openNpcHub(kind, {
    hasQuest: npcHasQuest(kind),
    shopLabel: sm[0],
    shopWindow: kind === "shopItem" || kind === "shopEquip", /* 10-5 道具/武具商店走紅色獨立視窗 */
    onShop: sm[1],
    hasStory: !!_story,
    storyLabel: _story ? "\uD83D\uDCD6 劇情《" + _story.title + "》" : null,
    onStory: _story ? () => playStoryScript(_story.id, p) : null,
    onQuest: () => {
      if (tutorialInteract(p))
        return;
      if (questInteract(p))
        return;
      openStoryModal("任務", "目前沒有與我相關的未完成任務。需要補給或裝備的話，隨時歡迎。", [{ label: "\uD83C\uDFEA " + sm[0].replace(/^[^ ]+ /, ""), fn: sm[1] }, { label: "返回", fn: () => openFunctionalNpc(p) }], kind);
    }
  });
}
function openBlackSwordsman(p) {
  const chat = () => openStoryModal("黑衣劍士", "黑衣劍士：「跟緊我的劍。活下來，我們再談以後的事。」<br>隊長：「攻略組必須團結——我不會讓任何人白白送死。」<br>黑衣劍士：「情報我會分享，練功點也一樣。準備好就接下任務吧。」", [{ label: "✨ 接取任務", fn: () => {
    if (!questInteract(p))
      openBlackSwordsman(p);
  } }], "BLACK_SWORDSMAN", { commission: { name: "黑衣劍士的委託", objective: "與黑衣劍士確認當前主線任務（無相關任務時返回選單）", reward: "主線劇情推進／夥伴情報" } });
  return openNpcHub("BLACK_SWORDSMAN", {
    hasQuest: npcHasQuest("questBlack"),
    shopLabel: "\uD83D\uDCAC 聊天 / 情報",
    greeting: "黑衣劍士：「跟緊我的劍。活下來，我們再談以後的事。」",
    onShop: chat,
    onQuest: () => {
      if (questInteract(p))
        return;
      chat();
    }
  });
}
function interact() {
  if (S.player.dead || S.paused)
    return false;
  const sorted = [...S.map.props].sort((a, b) => dist(S.player, a) - dist(S.player, b));
  for (const p of sorted) {
    /* 10-4-4：迷宮入口(lab)/出口(field)放寬至 2.6 格、360 度觸發且不要求視線
       （門前/門上/門後皆可按 E）；其餘互動維持原範圍與 LOS。 */
    const _gate1044 = p.kind === "lab" || p.kind === "field" || p.kind === "portal"; /* 10-4-6 B2：傳送門光暈邊緣 2.9 格內按 E 只進門 */
    const _range = p.kind === "portal" ? 2.9 : _gate1044 ? 2.6 : p.kind === "questSilica" || p.kind === "storyRapier" ? 2.2 : 1.6;
    if (dist(S.player, p) < _range && (_gate1044 || hasLOS(S.player, p))) {
      if (p.kind === "portal") {
        logMsg("npc", "中央轉移門：選擇要傳送的樓層。");
        openGate();
      } else if (["shop", "shopItem", "shopEquip", "forge", "squad", "gate", "argo"].includes(p.kind)) {
        openFunctionalNpc(p);
      } else if (tutorialInteract(p)) {} else if (questInteract(p)) {} else if (tryStoryScript(p)) {} else if (p.kind && p.kind.startsWith("bond_")) {
        openBondStory(p.bondCharId);
      } else if (p.sideQuestId) {
        openSideQuest(p.sideQuestId);
      } else if (p.kind === "questPaladin") {
        logMsg("npc", "結衣：「守護重要的人，就是我的力量。」");
        S.bannerColor = null;
        S.banner = "結衣：「我會一直陪著你。」";
        S.bannerT = 2.5;
      } else if (p.kind === "storyRapier") {
        const _near = S.monsters.filter((m) => m.hp > 0 && dist(p, m) < 6);
        if (_near.length) {
          S.bannerColor = "#ff5c5c";
          S.banner = "閃光細劍使：「先清光周圍的怪物（剩 " + _near.length + " 隻），再來救我！」";
          S.bannerT = 3;
          logMsg("npc", "受困的閃光細劍使：先清光周圍怪物！");
        } else {
          const ev = NPC_CONFIG.EVENT_NPCS.STORY_UNLOCK_RAPIER;
          S.player.rapierMet = true;
          for (const line of ev.dialogue)
            logMsg("npc", ev.name + "：" + line);
          const already = (S.player.unlockedChars || []).includes("FLASH_RAPIER");
          const bossDone = !!(S.player.bossCleared && S.player.bossCleared[2]);
          showPanel("<h2>" + ev.name + "</h2>" + ev.dialogue.map((d) => "<p>" + d + "</p>").join("") + (already ? "<p>（已是你的隊友）</p>" : bossDone ? '<button id="storyYes">邀請組隊（解鎖 閃光細劍使）</button>' : "<p>討伐第 2 層領主後，閃光細劍使將正式加入小隊。</p>") + '<button data-close="1">離開</button>');
          const yb = document.getElementById("storyYes");
          if (yb)
            yb.onclick = () => {
              closePanel();
              unlockChar("FLASH_RAPIER", "第2層迷宮救援");
            };
          { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
          save(true);
        }
      } else if (p.kind === "questSilica") {
        if (questInteract(p)) {} else {
          const _done = !!(S.player.bossCleared && S.player.bossCleared[8]);
          const already = (S.player.unlockedChars || []).includes("SILICA_TAMER");
          openStoryModal("馴獸使少女", "馴獸使少女：「嗚……小龍受傷了，我一個人走不出雪原。」<br>隊長：「跟著我。討伐寒冰女王之後，你就正式入隊。」", [already ? { label: "（已是你的隊友）", fn: () => {} } : _done ? { label: "邀請組隊（解鎖 馴獸使少女）", fn: () => unlockChar("SILICA_TAMER", "雪原營地救援") } : { label: "知道了，繼續攻略", fn: () => {} }], "BEAST_TAMER");
        }
      } else if (p.kind === "storyAxe" || p.kind === "storyElf") {
        const ev = p.kind === "storyRapier" ? NPC_CONFIG.EVENT_NPCS.STORY_UNLOCK_RAPIER : p.kind === "storyAxe" ? NPC_CONFIG.EVENT_NPCS.STORY_UNLOCK_AXE : NPC_CONFIG.EVENT_NPCS.STORY_UNLOCK_ELF;
        for (const line of ev.dialogue)
          logMsg("npc", ev.name + "：" + line);
        const already = (S.player.unlockedChars || []).includes(ev.rewardAction.charId);
        showPanel("<h2>" + ev.name + "</h2>" + ev.dialogue.map((d) => "<p>" + d + "</p>").join("") + (already ? "<p>（已是你的隊友）</p>" : '<button id="storyYes">邀請組隊（解鎖 ' + CHARACTER_ROSTER[ev.rewardAction.charId].name + "）</button>") + '<button data-close="1">離開</button>');
        const yb = document.getElementById("storyYes");
        if (yb)
          yb.onclick = () => {
            closePanel();
            unlockChar(ev.rewardAction.charId, ev.name + " 加入隊伍");
          };
        { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
      } else if (p.kind === "questBlack") {
        openBlackSwordsman(p);
      } else if (p.kind === "questElf9") {
        logMsg("npc", "幸：「前面的路，我們一起走。」");
        S.bannerColor = null;
        S.banner = "幸：「不要丟下我喔。」";
        S.bannerT = 2.5;
      } else if (p.kind === "exit") {
        const _now = Date.now();
        if (S._exitLockUntil && _now < S._exitLockUntil)
          return true;
        S._exitLockUntil = _now + 900;
        requestFloor(S.player.floor);
      } else if (p.kind === "town")
        enterScene("TOWN");
      else if (p.kind === "lab")
        enterScene("LABYRINTH");
      else if (p.kind === "field")
        enterScene("FIELD", null, { spawn: "labEntrance" });
      else if (p.kind === "quest") {
        const bc = S.player.bossCleared || {};
        const tf = Array.from({ length: 20 }, (_, i) => i + 1).find((f) => !bc[f]);
        S.bannerColor = null;
        S.banner = tf ? "任務：擊敗第 " + tf + " 層領主「" + BOSS_CONFIG[tf].name + "」" + (tf < 20 ? "，解鎖第 " + (tf + 1) + " 層" : "，完成最終決戰、獲得《艾恩葛朗特解放者》稱號") : "任務完成：艾恩葛朗特解放！《艾恩葛朗特解放者》自由探索、打寶強化或重刷領主";
        S.bannerT = 2.5;
      } else if (p.kind === "lost" && S.player.lost) {
        addItem(S.player.lost.itemId, 1);
        S.bannerColor = null;
        S.banner = "撿回 " + ITEM_CONFIG[S.player.lost.itemId].name;
        S.bannerT = 2;
        S.player.lost = null;
        S.map.props = S.map.props.filter((q) => q !== p);
        save();
      }
      return true;
    }
  }
  if (S.map.chest && !S.map.chest.opened && dist(S.player, S.map.chest) < 1.4) {
    S.map.chest.opened = true;
    S.player.chestOpened = S.player.chestOpened || {};
    if (S.player.chestOpened[S.player.floor]) {
      S.bannerColor = null;
      S.banner = "寶箱已開過";
      S.bannerT = 1.5;
      return true;
    }
    S.player.chestOpened[S.player.floor] = true;
    achEvent("chest", {});
    if (S.map.chest.mimic) {
      const _pool = Object.values(MONSTER_CONFIG).filter((c) => c.floor === S.player.floor && (c.zone === "DUNGEON" || c.zone === "BOTH"));
      const _base = _pool.find((c) => c.isElite) || _pool[0];
      if (_base) {
        const _mc = JSON.parse(JSON.stringify(_base));
        _mc.id = "MIMIC_CHEST";
        _mc.name = "迷宮擬態寶箱怪";
        _mc.isElite = true;
        _mc.color = "#c9932e";
        _mc.stats.maxHp = Math.round(_base.stats.maxHp * 1.2);
        const _mm = makeMonster(_mc, S.map.chest.x, S.map.chest.y);
        _mm.isMimic = true;
        S.monsters.push(_mm);
      }
      S.bannerColor = "#ff5c5c";
      S.banner = "⚠ 寶箱是擬態怪！迷宮擬態寶箱怪現身！";
      S.bannerT = 3.5;
      logMsg("monster", "寶箱擬態怪現身（12% 機率）");
      save(true);
      return true;
    }
    const col = scaledCol(150 * S.player.floor, S.player.floor, "chest");
    S.player.col += col;
    addItem("POTION_HP_SMALL", 2);
    S.bannerColor = null;
    S.banner = "寶箱！柯爾 +" + col + "、藥水 x2";
    S.bannerT = 2.5;
    save();
    return true;
  }
  if (S.map.bossDoor && dist(S.player, S.map.bossDoor) < 1.6) {
    const _req = bossReqLevel(S.player.floor);
    if (!S.godMode && S.player.level < _req) {
      S.bannerColor = "#ff3b30";
      S.banner = "【戰力不足】需達到 Lv." + _req + " 才可挑戰本層領主！";
      S.bannerT = 3.5;
      logMsg("system", "【戰力不足】需達到 Lv." + _req + " 才可挑戰本層領主！（目前 Lv" + S.player.level + "）");
      showPanel('<h2 class="warn">【戰力不足】需達到 Lv.' + _req + " 才可挑戰本層領主！</h2><p>目前等級 Lv" + S.player.level + '，領主前哨大門鎖定。先練功升級再來挑戰（GM 無敵模式可無視）。</p><button data-close="1">離開</button>');
      { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
      return true;
    }
    showPanel('<h2 class="warn">樓層領主之門</h2><p>' + argoIntelText(S.player.floor) + "</p><p>" + BOSS_CONFIG[S.player.floor].name + " 就在門後。最低挑戰等級 Lv" + _req + "（目前 Lv" + S.player.level + "），備妥藥水；轉移水晶在 Boss 房內禁用。死亡後果：" + (CONFIG.FLOOR_RULES[S.player.floor] === "SAFE" ? "零損失滿血回城" : CONFIG.FLOOR_RULES[S.player.floor] === "DROP_EQUIP" ? "隨機掉一件穿戴裝備（可重返撿回一次，訓練劍保底）" : "主控角色永久陣亡（原創新手不永久陣亡，復活水晶可救）") + '。</p><button id="bossYes">推開大門</button><button id="bossNo" data-close="1">再準備一下</button>');
    document.getElementById("bossYes").onclick = () => {
      closePanel();
      enterScene("BOSS");
    };
    { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
    return true;
  }
  if (pickupNearestDrop())
    return true;
  return false;
}
function pickupNearestDrop(range) {
  if (!S.player || S.player.dead)
    return false;
  const r = range || 2.6;
  let best = null, bd = 1e9;
  for (const d of S.groundDrops) {
    if (d.scene !== S.player.scene || d.floor !== S.player.floor)
      continue;
    const dd = dist(S.player, d);
    if (dd < r && dd < bd) {
      bd = dd;
      best = d;
    }
  }
  if (!best)
    return false;
  addItem(best.itemId, best.n);
  logMsg("drop", "獲得 " + ITEM_CONFIG[best.itemId].name + " x" + best.n);
  floater(S.player, "獲得 " + ITEM_CONFIG[best.itemId].name + " x" + best.n, "#ffd76a");
  S.groundDrops = S.groundDrops.filter((x) => x !== best);
  save();
  return true;
}
function ensureBondState() {
  const p = S.player;
  if (!p)
    return;
  p.bondStories = p.bondStories && typeof p.bondStories === "object" ? p.bondStories : {};
  for (const s of CHARACTER_STORIES)
    if (!p.bondStories[s.charId])
      p.bondStories[s.charId] = { act: 0, done: false };
  return p.bondStories;
}
function bondDone(charId) {
  ensureBondState();
  return !!(S.player.bondStories[charId] && S.player.bondStories[charId].done);
}
function openBondStory(charId) {
  ensureBondState();
  const story = CHARACTER_STORIES.find((s) => s.charId === charId);
  if (!story)
    return false;
  const st = S.player.bondStories[charId];
  if (st.done) {
    openStoryModal(story.name, "\uD83D\uDC9E《" + story.title + "》已完成。" + story.rewardDesc + "。", [{ label: "離開", fn: () => {} }]);
    return true;
  }
  if (!story.requiredLeaders.includes(S.player.leaderId)) {
    const chat = story.casualChats[Math.floor(Math.random() * story.casualChats.length)];
    openStoryModal(story.name, chat + "<br><small>（羈絆《" + story.title + "》需以 " + story.requiredLeaders.map((id) => CHARACTER_ROSTER[id].name).join(" 或 ") + " 為主控隊長對話推進，目前第 " + (st.act + 1) + "/3 幕）</small>", [{ label: "離開", fn: () => {} }]);
    return true;
  }
  const act = story.acts[st.act];
  st.act++;
  if (st.act >= 3) {
    st.done = true;
    logMsg("system", "羈絆完成《" + story.title + "》：" + story.rewardDesc);
    SoundSynth.playLevelUp();
  }
  openStoryModal(story.name + " \uD83D\uDC9E《" + story.title + "》第 " + st.act + "/3 幕", act.join("<br>") + (st.done ? "<br><b>✨ " + story.rewardDesc + "</b>" : ""), [{ label: st.done ? "完成羈絆" : "繼續", fn: () => {} }]);
  save(true);
  return true;
}
function sideQuestAvailable(q) {
  if (!q)
    return false;
  if (q.requireBoss && !(S.player.bossCleared && S.player.bossCleared[q.requireBoss]))
    return false;
  return true;
}
function ensureStoryLineState() {
  const p = S.player;
  if (!p)
    return {};
  p.storyLines = p.storyLines && typeof p.storyLines === "object" && !Array.isArray(p.storyLines) ? p.storyLines : {};
  return p.storyLines;
}
function storyLineAvailable(seg) {
  if (!seg || !S.player)
    return false;
  ensureStoryLineState();
  if (S.player.storyLines[seg.id])
    return false;
  if ((S.player.unlocked || 1) < seg.floor)
    return false;
  if (seg.requireBoss && !(S.player.bossCleared && S.player.bossCleared[seg.requireBoss]))
    return false;
  if (seg.requireTeam && !ensureTeamState())
    return false;
  const prev = CHARACTER_STORY_LINES.filter((s) => s.charId === seg.charId && s.id !== seg.id);
  const idx = CHARACTER_STORY_LINES.filter((s) => s.charId === seg.charId).indexOf(seg);
  if (idx > 0 && !S.player.storyLines[CHARACTER_STORY_LINES.filter((s) => s.charId === seg.charId)[idx - 1].id])
    return false;
  return true;
}
function storyLineLockReason(seg) {
  ensureStoryLineState();
  if (S.player.storyLines[seg.id])
    return "已完成";
  if ((S.player.unlocked || 1) < seg.floor)
    return "需解鎖第 " + seg.floor + " 層";
  if (seg.requireBoss && !(S.player.bossCleared && S.player.bossCleared[seg.requireBoss]))
    return "需通關第 " + seg.requireBoss + " 層";
  if (seg.requireTeam && !ensureTeamState())
    return "需 F3 黑貓團後組隊開放";
  return "需完成前一段故事線";
}
function openStoryLine(id) {
  const seg = CHARACTER_STORY_LINES.find((s) => s.id === id);
  if (!seg)
    return false;
  if (!storyLineAvailable(seg)) {
    S.bannerColor = null;
    S.banner = "\uD83D\uDD12 故事線《" + seg.title + "》：" + storyLineLockReason(seg);
    S.bannerT = 3;
    return false;
  }
  const c = CHARACTER_ROSTER[seg.charId];
  openStoryModal(c.name + " \uD83D\uDCD6《" + seg.title + "》", seg.lines.join("<br>"), [{ label: "完成故事線", fn: () => {
    ensureStoryLineState();
    S.player.storyLines[seg.id] = true;
    logMsg("system", "故事線完成《" + seg.title + "》");
    save(true);
  } }], seg.charId, { lines: seg.lines });
  return true;
}
function ensureMedalState() {
  const p = S.player;
  if (!p)
    return {};
  p.medalPity = p.medalPity && typeof p.medalPity === "object" && !Array.isArray(p.medalPity) ? p.medalPity : {};
  return p.medalPity;
}
function medalStatus(floor) {
  const cfg = MEDAL_CONFIG[floor];
  ensureMedalState();
  return { floor, owned: (S.player.bag[cfg.itemId] || 0) > 0, count: S.player.bag[cfg.itemId] || 0, rate: cfg.rate, pity: S.player.medalPity[floor] || 0, pityMax: cfg.pity, exchangeCol: cfg.exchangeCol, name: cfg.name };
}
function medalOnEliteKill(cfg, scene) {
  if (!cfg || !cfg.isElite || cfg.isBoss)
    return false;
  const f = cfg.floor;
  if (!MEDAL_CONFIG[f])
    return false;
  ensureMedalState();
  const mc = MEDAL_CONFIG[f];
  if ((S.player.bag[mc.itemId] || 0) > 0) {
    S.player.medalPity[f] = 0;
    return false;
  }
  S.player.medalPity[f] = (S.player.medalPity[f] || 0) + 1;
  const pityHit = S.player.medalPity[f] >= mc.pity;
  if (pityHit || Math.random() < mc.rate) {
    addItem(mc.itemId, 1);
    S.player.medalPity[f] = 0;
    S.bannerColor = "#ffd76a";
    S.banner = "\uD83C\uDFC5 紀念章入手：" + mc.name + (pityHit ? "（累計保底）" : "（菁英掉落）");
    S.bannerT = 4;
    logMsg("drop", "紀念章：" + mc.name + (pityHit ? "（累計 " + mc.pity + " 擊保底）" : "（掉率 " + Math.round(mc.rate * 100) + "%）"));
    save(true);
    return true;
  }
  return false;
}
function exchangeMedal(floor) {
  const cfg = MEDAL_CONFIG[floor];
  if (!cfg)
    return false;
  if ((S.player.bag[cfg.itemId] || 0) > 0) {
    S.bannerColor = null;
    S.banner = "已持有 " + cfg.name;
    S.bannerT = 2;
    return false;
  }
  if (S.player.col < cfg.exchangeCol) {
    S.bannerColor = "#ff7b7b";
    S.banner = "兌換 " + cfg.name + " 需 " + cfg.exchangeCol + " Col（持有 " + S.player.col + "）";
    S.bannerT = 3;
    return false;
  }
  S.player.col -= cfg.exchangeCol;
  addItem(cfg.itemId, 1);
  ensureMedalState();
  S.player.medalPity[floor] = 0;
  S.bannerColor = "#ffd76a";
  S.banner = "\uD83C\uDFC5 兌換入手：" + cfg.name;
  S.bannerT = 3.5;
  logMsg("drop", "手冊兌換紀念章：" + cfg.name + "（-" + cfg.exchangeCol + " Col）");
  save(true);
  return true;
}
function ensureSideState() {
  const p = S.player;
  if (!p)
    return;
  p.sideQuests = p.sideQuests && typeof p.sideQuests === "object" && !Array.isArray(p.sideQuests) ? p.sideQuests : {};
  /* 10-3-3：已知支線狀態正規化（舊 done/accepted 布林、無效值 -> available），未知 ID 保留不計數 */
  for (const q of SIDE_QUESTS)
    p.sideQuests[q.id] = { state: questStateOf(p.sideQuests[q.id]) || "available" };
  return p.sideQuests;
}
function openSideQuest(id) {
  ensureSideState();
  const q = SIDE_QUESTS.find((x) => x.id === id);
  if (!q)
    return false;
  const st = S.player.sideQuests[id];
  if (!sideQuestAvailable(q)) {
    openStoryModal(q.npcName, "\uD83D\uDD12《" + q.title + "》尚未開放：需通關第 " + q.requireBoss + " 層後再來。", [{ label: "離開", fn: () => {} }], q.npcKind); /* 10-5 A槽支線NPC小圖 */
    return true;
  }
  const have = S.player.bag[q.objective.id] || 0;
  if (st.state === "done") {
    openStoryModal(q.npcName, "\uD83C\uDFA3《" + q.title + "》已完成，謝謝你，攻略者。", [{ label: "離開", fn: () => {} }], q.npcKind); /* 10-5 A槽支線NPC小圖 */
    return true;
  }
  if (st.state === "available") {
    openStoryModal(q.npcName, "\uD83C\uDFA3《" + q.title + "》<br>" + q.desc + "<br>目標：" + q.objective.label, [{ label: "接取支線", fn: () => {
      st.state = "active";
      logMsg("system", "接取支線《" + q.title + "》");
      save(true);
    } }, { label: "離開", fn: () => {} }], q.npcKind); /* 10-5 A槽支線NPC小圖 */
    return true;
  }
  if (have >= q.objective.n) {
    addItem(q.objective.id, -q.objective.n);
    st.state = "done";
    const _rewardCol = questRewardCol(q);
    S.player.col += _rewardCol;
    const _rewardItem = grantQuestRewardItem(q.rewardItem, "支線《" + q.title + "》");
    SoundSynth.playLevelUp();
    logMsg("system", "支線《" + q.title + "》完成：+" + _rewardCol + " Col、" + _rewardItem.text);
    openStoryModal(q.npcName, "\uD83C\uDFA3《" + q.title + "》完成！獎勵 " + _rewardCol + " Col＋" + _rewardItem.text + "。", [{ label: "收下獎勵", fn: () => {} }], q.npcKind); /* 10-5 A槽支線NPC小圖 */
    save(true);
    return true;
  }
  openStoryModal(q.npcName, "\uD83C\uDFA3《" + q.title + "》進行中：" + q.objective.label + "（目前 " + have + "/" + q.objective.n + "）", [{ label: "離開", fn: () => {} }], q.npcKind); /* 10-5 A槽支線NPC小圖 */
  return true;
}
function ensureArgoState() {
  const p = S.player;
  if (!p)
    return;
  p.argoIntel = p.argoIntel && typeof p.argoIntel === "object" && !Array.isArray(p.argoIntel) ? p.argoIntel : {};
  p.argoQuests = p.argoQuests && typeof p.argoQuests === "object" && !Array.isArray(p.argoQuests) ? p.argoQuests : {};
  p.argoUnlockedFloors = Array.isArray(p.argoUnlockedFloors) ? [...new Set(p.argoUnlockedFloors.map((f) => +f).filter((f) => f >= 1 && f <= 20))] : [];
  for (let f = 1;f <= 20; f++)
    if (p.argoIntel[f] && !p.argoUnlockedFloors.includes(f))
      p.argoUnlockedFloors.push(f);
  for (const f of p.argoUnlockedFloors) {
    p.argoIntel[f] = true;
    if (!p.argoQuests[f] || p.argoQuests[f].state !== "done")
      p.argoQuests[f] = { state: "done", stage: argoStages(f).length, counts: p.argoQuests[f] && p.argoQuests[f].counts || { field: 0, elite: 0 } };
  }
}
function argoStages(floor) {
  const mat = ARGO_QUEST_CONFIG.materialByFloor[floor];
  const st = [{ type: "field", need: ARGO_QUEST_CONFIG.fieldKills, label: "清第 " + floor + " 層野外小怪 " + ARGO_QUEST_CONFIG.fieldKills + " 隻" }];
  if (floor % 2 === 1)
    st.push({ type: "collect", need: ARGO_QUEST_CONFIG.collectCount, itemId: mat, label: "收集 " + ITEM_CONFIG[mat].name + " x" + ARGO_QUEST_CONFIG.collectCount + "（持有即計、不消耗）" });
  st.push({ type: "elite", need: ARGO_QUEST_CONFIG.eliteKills, label: "迷宮擊敗菁英怪 " + ARGO_QUEST_CONFIG.eliteKills + " 隻" });
  return st;
}
function argoUnlocked(floor) {
  ensureArgoState();
  return S.player.argoUnlockedFloors.includes(+floor);
}
function bossDropText(floor) {
  const d = BOSS_DROPS[floor];
  if (!d)
    return "";
  const pc = (c) => Math.round(c * 100) + "%";
  const _w = rarityWeightsFor(floor, "boss");
  const _extra = bossExtraGuaranteeCount(floor);
  const _down = bossGuaranteeDowngrades(floor);
  const _sigName = _down ? ITEM_CONFIG[downgradeGuaranteedItem(d.signature.itemId, floor)].name + "（保底降階；招牌【" + ITEM_CONFIG[d.signature.itemId].name + "】" + pc(d.signature.chance) + "機率）" : ITEM_CONFIG[d.signature.itemId].name;
  const _extraNames = ["S級裝【" + ITEM_CONFIG[uniqueGuaranteedItem(downgradeGuaranteedItem(d.sGear.itemId, floor), floor, [downgradeGuaranteedItem(d.signature.itemId, floor)])].name + "】", "稀有度裝1件（白" + _w.white.toFixed(1) + "% 藍" + _w.blue.toFixed(1) + "% 紫" + _w.purple.toFixed(1) + "% 金" + _w.gold.toFixed(1) + "%" + (_down ? "，保底金降紫" : "") + "）", "最後一擊裝【" + ITEM_CONFIG[bossLastAttackItemFor(floor, [downgradeGuaranteedItem(d.signature.itemId, floor), downgradeGuaranteedItem(d.sGear.itemId, floor)])].name + "】"];
  return "領主掉落：專屬【" + _sigName + "】" + (_down ? "" : pc(d.signature.chance)) + "／稀有材料【" + ITEM_CONFIG[d.rareMat.itemId].name + "】x" + d.rareMat.count + " " + pc(d.rareMat.chance) + "／額外三件分段開放 " + _extra + "/3" + (_extra ? "（首通保底：" + _extraNames.slice(0, _extra).join("＋") + "；重打擲機率）" : "（F11 起分段開放）") + (_extra < 3 ? "；未開放類別不掉落" : "");
}
function argoStageProgress(floor) {
  ensureArgoState();
  const q = S.player.argoQuests[floor];
  if (!q)
    return null;
  const stages = argoStages(floor), st = stages[q.stage];
  if (!st)
    return { done: true, label: "情報已解鎖" };
  let cur = 0;
  if (st.type === "collect")
    cur = Math.min(st.need, S.player.bag[st.itemId] || 0);
  else
    cur = Math.min(st.need, q.counts && q.counts[st.type] || 0);
  return { stage: q.stage + 1, total: stages.length, label: st.label, cur, need: st.need, done: false };
}
function argoAcceptQuest(floor) {
  floor = +floor || S.player.floor;
  ensureArgoState();
  if (argoUnlocked(floor)) {
    S.bannerColor = null;
    S.banner = "第 " + floor + " 層情報已解鎖";
    S.bannerT = 2;
    return false;
  }
  const q = S.player.argoQuests[floor];
  if (q && q.state === "active")
    return false;
  S.player.argoQuests[floor] = { state: "active", stage: 0, counts: { field: 0, elite: 0 } };
  logMsg("npc", "情報販子．阿爾戈：接下第 " + floor + " 層情報委託——" + argoStages(floor).map((x) => x.label).join(" → "));
  S.bannerColor = null;
  S.banner = "接下阿爾戈第 " + floor + " 層情報委託";
  S.bannerT = 3;
  save(true);
  argoSync();
  return true;
}
function _argoUnlock(floor, how) {
  ensureArgoState();
  if (!S.player.argoUnlockedFloors.includes(floor))
    S.player.argoUnlockedFloors.push(floor);
  S.player.argoIntel[floor] = true;
  S.player.argoQuests[floor] = { state: "done", stage: argoStages(floor).length, counts: S.player.argoQuests[floor] && S.player.argoQuests[floor].counts || { field: 0, elite: 0 } };
  S.bannerColor = "#ffd76a";
  S.banner = "\uD83D\uDDDE️ 第 " + floor + " 層領主情報解鎖！弱點/狂暴/精準掉率已公開（" + how + "）";
  S.bannerT = 4;
  logMsg("npc", argoIntelText(floor));
  save(true);
}
function argoSync() {
  if (!S.player || !S.player.argoQuests)
    return false;
  ensureArgoState();
  let changed = false;
  for (let f = 1;f <= 20; f++) {
    const q = S.player.argoQuests[f];
    if (!q || q.state !== "active")
      continue;
    const stages = argoStages(f);
    let guard = 0;
    while (q.stage < stages.length && guard++ < 5) {
      const st = stages[q.stage];
      const cur = st.type === "collect" ? S.player.bag[st.itemId] || 0 : q.counts && q.counts[st.type] || 0;
      if (cur >= st.need) {
        q.stage++;
        changed = true;
        logMsg("system", "阿爾戈委託（第 " + f + " 層）階段完成：" + st.label + (q.stage < stages.length ? "，下一階段：" + stages[q.stage].label : ""));
      } else
        break;
    }
    if (q.stage >= stages.length) {
      _argoUnlock(f, "委託完成");
      changed = true;
    }
  }
  if (changed)
    save(true);
  return changed;
}
function argoOnKill(cfg, scene) {
  if (!cfg || cfg.floor == null)
    return;
  ensureArgoState();
  const f = cfg.floor, q = S.player.argoQuests[f];
  if (!q || q.state !== "active")
    return;
  const st = argoStages(f)[q.stage];
  if (!st)
    return;
  q.counts = q.counts || { field: 0, elite: 0 };
  if (st.type === "field" && scene === "FIELD" && !cfg.isElite)
    q.counts.field = (q.counts.field || 0) + 1;
  if (st.type === "elite" && scene === "LABYRINTH" && cfg.isElite)
    q.counts.elite = (q.counts.elite || 0) + 1;
  argoSync();
}
function argoIntelText(tf) {
  const b = BOSS_CONFIG[tf];
  if (!b)
    return null;
  if (!argoUnlocked(tf))
    return "【阿爾戈情報】第 " + tf + " 層領主「" + b.name + "」弱點：？？？情報未解鎖／狂暴：？？？情報未解鎖／掉率：？？？情報未解鎖（找城鎮阿爾戈接情報委託免費解鎖，或300 Col購買）";
  const weak = { 1: "弱點：狂暴後改持野太刀，居合突進後有硬直，繞背輸出。", 2: "弱點：內環重擊與外環震波交替，站位在內外環之間的安全帶。", 3: "弱點：全屏審判有安全區，先看地面提示再輸出；毒霧圈勿久站。", 4: "弱點：水柱噴發有地面預警圈，海浪推擠時貼近內環可減少位移；狂暴衝鋒後硬直。", 5: "弱點：落石與地震波皆為範圍預警，保留閃避給砸地；幽靈小怪須用劍技打全額。", 6: "弱點：布拉格冰火吐息交替，冰後必火、火後必冰，依序預判站位。", 7: "弱點：納賈咆哮會暈眩，聽到蓄力立刻拉開距離；爪擊後繞背輸出。", 8: "弱點：芙蕾雅追蹤冰錐會鎖定，保留閃避無敵幀躲；結冰減速時勿貪刀。", 9: "弱點：雙子艾爾與諾亞須在 10 秒內先後擊殺，否則互復活（50% HP）；先壓低兩者血量再收尾。", 10: "弱點：雷光櫻花劍氣風暴站內圈安全區；紅血極速拔刀前搖極短，貼身走位勿直線後退。" }[tf] || "弱點：觀察紅色預警範圍，狂暴後保留閃避。";
  return "【阿爾戈情報】第 " + tf + " 層領主「" + b.name + "」（" + b.title + "）HP " + b.stats.maxHp + "，血量剩 25%（約 " + Math.round(b.stats.maxHp * 0.25) + "）進入狂暴：" + b.enrage.bannerText + " " + weak + " " + bossDropText(tf);
}
function argoPanelHeadHtml() {
  return `<div class="argoPanelHead"><img class="argoPanelPortrait" src="./assets/npcs/npc_argo.webp" alt="情報販子．阿爾戈" onerror="this.style.display='none'"><div><h2>情報販子．阿爾戈</h2><p>喲，攻略者。情報可是要收費的喔——接委託免費，童叟無欺。</p></div></div>`;
}
function buyArgoIntel(floor) {
  const tf = +floor || S.player.floor;
  ensureArgoState();
  if (argoUnlocked(tf)) {
    showPanel(argoPanelHeadHtml() + "<h2>情報販子．阿爾戈</h2><p>" + argoIntelText(tf) + '</p><p>（已解鎖情報，免費重看）</p><button data-close="1">離開</button>');
    { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
    return true;
  }
  if (S.player.col < ARGO_QUEST_CONFIG.price) {
    S.bannerColor = null;
    S.banner = "情報需 " + ARGO_QUEST_CONFIG.price + " Col，柯爾不足（或接委託免費解鎖）";
    S.bannerT = 2.5;
    logMsg("npc", "情報販子．阿爾戈：300 Col，少一枚都不行喔。接委託倒是免費。");
    return false;
  }
  S.player.col -= ARGO_QUEST_CONFIG.price;
  _argoUnlock(tf, "300 Col購買");
  showPanel(argoPanelHeadHtml() + "<h2>情報販子．阿爾戈</h2><p>" + argoIntelText(tf) + "</p><p>（已支付 300 Col，持有 " + S.player.col + ' Col）</p><button data-close="1">離開</button>');
  { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
  return true;
}
function openArgoIntel() {
  ensureArgoState();
  argoSync();
  const tf = S.player.floor;
  const q = S.player.argoQuests[tf], prog = argoStageProgress(tf), unlocked = argoUnlocked(tf);
  let h = argoPanelHeadHtml() + "<h2>情報販子．阿爾戈</h2><p>喲，攻略者。本層（第 " + tf + " 層）領主情報：" + (unlocked ? "已解鎖。" : "？？？情報未解鎖——接委託免費解鎖，或300 Col直接買。") + "（持有 " + S.player.col + " Col）</p>";
  if (unlocked)
    h += "<p>" + argoIntelText(tf) + "</p>";
  else if (q && q.state === "active" && prog)
    h += "<p>委託進行中（階段 " + prog.stage + "/" + prog.total + "）：" + prog.label + "（" + prog.cur + "/" + prog.need + "）</p><p>全部階段：" + argoStages(tf).map((x) => x.label).join(" → ") + "</p>";
  else
    h += "<p>委託（" + argoStages(tf).length + "階段）：" + argoStages(tf).map((x) => x.label).join(" → ") + '</p><button id="argoAccept">\uD83D\uDCDC 接取情報委託（免費）</button>';
  if (!unlocked)
    h += '<button id="argoBuy">購買情報（300 Col）</button>';
  h += "<h3>各層情報狀態</h3>";
  for (let f = 1;f <= 20; f++)
    h += "<p>第 " + f + " 層「" + BOSS_CONFIG[f].name + "」：" + (argoUnlocked(f) ? bossDropText(f) : "？？？情報未解鎖") + "</p>";
  h += '<button data-close="1">離開</button>';
  showPanel(h);
  const ab = document.getElementById("argoAccept");
  if (ab)
    ab.onclick = () => {
      argoAcceptQuest(tf);
      openArgoIntel();
    };
  const bb = document.getElementById("argoBuy");
  if (bb)
    bb.onclick = () => buyArgoIntel(tf);
  { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
}
function rollBossDrops(floor, firstClear, rng) {
  const d = BOSS_DROPS[floor];
  if (!d)
    return [];
  const _rng = rng || Math.random;
  const out = [];
  const push = (itemId, count, chance, extra) => out.push(Object.assign({ itemId, count: count || 1, chance }, extra || {}));
  const rollChance = (e, count, extra) => { if (_rng() < e.chance) push(e.itemId, count, e.chance, extra); };
  if (firstClear && bossGuaranteeDowngrades(floor)) {
    push(downgradeGuaranteedItem(d.signature.itemId, floor), 1, 1, { guarantee: "signature-downgraded" });
    rollChance(d.signature, 1, { signatureChance: true });
  } else if (firstClear) push(d.signature.itemId, 1, 1, { guarantee: "signature" });
  else rollChance(d.signature, 1, { signatureChance: true });
  if (firstClear) push(d.rareMat.itemId, d.rareMat.count, 1, { guarantee: "rareMat" });
  else rollChance(d.rareMat, d.rareMat.count);
  const _extra = bossExtraGuaranteeCount(floor);
  // 額外保底三件順序：1=S裝、2=稀有度裝、3=最後一擊裝（最後一擊裝由 killMonster 依同一開放數發放）
  if (_extra >= 1) {
    if (firstClear) push(uniqueGuaranteedItem(downgradeGuaranteedItem(d.sGear.itemId, floor), floor, out.map((x) => x.itemId)), 1, 1, { guarantee: "extra1-sGear" });
    else rollChance({ itemId: downgradeGuaranteedItem(d.sGear.itemId, floor), chance: d.sGear.chance }, 1, { extra: "sGear-chance" });
  }
  if (_extra >= 2) {
    if (firstClear) push(uniqueGuaranteedItem(capGuaranteedRarityItem(rollEquipmentDrop(floor, "boss", _rng), floor), floor, out.map((x) => x.itemId)), 1, 1, { rarityRoll: true, guarantee: "extra2-rarity" });
    else if (_rng() < 0.35) push(rollEquipmentDrop(floor, "boss", _rng), 1, 0.35, { rarityRoll: true, extra: "rarity-chance" });
  }
  const merged = [];
  for (const e of out) {
    const ex = merged.find((x) => x.itemId === e.itemId);
    if (ex) {
      ex.count += e.count;
      if (e.rarityRoll)
        ex.rarityRoll = true;
    }
    else
      merged.push(Object.assign({}, e));
  }
  return merged;
}
function pickPotionId(forceId) {
  if (forceId)
    return POTION_TIERS_1023.includes(forceId) && (S.player.bag[forceId] || 0) > 0 ? forceId : null;
  const owned = POTION_TIERS_1023.filter((id) => (S.player.bag[id] || 0) > 0);
  if (!owned.length)
    return null;
  if (S.partner && S.partner.down)
    return owned[0];
  const missing = Math.max(0, maxHp() - S.player.hp);
  return owned.find((id) => ITEM_CONFIG[id].heal >= missing) || owned[owned.length - 1];
}
function usePotion(forceId) {
  if (S.player.dead || S.paused || S.player.potionCd > 0)
    return false;
  const pid = pickPotionId(forceId);
  if (!pid)
    return false;
  if (S.partner && S.partner.down) {
    addItem(pid, -1);
    S.player.potionCd = 8;
    S.partner.down = false;
    S.partner.hp = Math.ceil(partnerMaxHp() * 0.5);
    healFloater1043(S.partner, S.partner.hp, "復活 +"); /* 10-4-3 */
    S.player._partnerHp = S.partner.hp;
    S.player._partnerDown = false;
    S.bannerColor = "#7be495";
    achEvent("rescue", { id: pid });
    S.banner = CHARACTER_ROSTER[S.partner.id].name + " 以" + ITEM_CONFIG[pid].name + "復活（50% HP）";
    S.bannerT = 3;
    save(true);
    return true;
  }
  if (S.player.hp >= maxHp())
    return false;
  const heal = ITEM_CONFIG[pid].heal || 200, before = S.player.hp;
  addItem(pid, -1);
  S.player.hp = Math.min(maxHp(), S.player.hp + heal);
  S.player.potionCd = 8;
  achEvent("potion", { id: pid });
  save(true);
  healFloater1043(S.player, Math.ceil(S.player.hp - before), ITEM_CONFIG[pid].name + " +"); /* 10-4-3：藥水回血翠綠 +HP */
  return true;
}
function useCrystal() {
  if (S.player.dead || S.paused)
    return false;
  if (S.player.scene === "BOSS") {
    S.bannerColor = null;
    S.banner = "Boss 房內禁用轉移水晶！";
    S.bannerT = 2;
    return false;
  }
  if (!S.player.bag.CRYSTAL_TELEPORT)
    return false;
  addItem("CRYSTAL_TELEPORT", -1);
  enterScene("TOWN");
  return true;
}
function damagePlayer(dmg, src) {
  if (S.godMode || S._revivePrompt)
    return;
  if (S.player.iframes > 0 || S.player.dead || S.player.scene === "TOWN")
    return;
  noteBattleAggro();
  let real = Math.max(1, Math.round(dmg - playerDef()));
  if (S.player.scene === "BOSS" && S.player.floor <= BALANCE_1026.earlySoloBoss.maxFloor && !S.player.partnerId)
    real = Math.max(1, Math.round(real * BALANCE_1026.earlySoloBoss.damageMult));
  if (S.player.buffShieldT > 0)
    real = Math.max(1, Math.round(real * 0.5));
  if (S.player.leaderId === "NOVICE" && S.player.hp < maxHp() * 0.3)
    real = Math.max(1, Math.round(real * 0.8));
  S.player.hp = Math.max(0, S.player.hp - real);
  if (S.player.scene === "BOSS") achBossHit(real);
  S.player.iframes = Math.max(S.player.iframes || 0, 0.35);
  if (S.player.hp > 0)
    save(true);
  S.shake = 0.25;
  hurtFloater1043(S.player, real); /* 10-4-3：玩家被怪物命中鮮紅 -HP 跳字（野外/迷宮/領主一致，城鎮無怪不觸發） */
  if (S.player.hp <= 0)
    onPlayerDeath();
}
function onPlayerDeath() {
  if (S.godMode) {
    S.player.hp = maxHp();
    S.player.dead = false;
    return;
  }
  if (S.player.dead || S._revivePrompt)
    return;
  if (!S._battleActive) beginBattle(S.player.scene === "BOSS" ? "boss" : "field");
  if ((S.player.bag.REVIVE_CRYSTAL || 0) > 0 && (S.player.miracleBattleUsed || 0) < BALANCE_1026.miracle.perBattle) {
    addItem("REVIVE_CRYSTAL", -1);
    S.player.miracleBattleUsed = (S.player.miracleBattleUsed || 0) + 1;
    achEvent("miracle", {});
    S.player.hp = Math.ceil(maxHp() * BALANCE_1026.miracle.hpRatio);
    S.player.iframes = Math.max(S.player.iframes || 0, 2);
    S.player.poison = 0;
    S.bannerColor = null;
    S.banner = "奇蹟復活水晶發動！以 20% HP 復活（本場 " + S.player.miracleBattleUsed + "/1，剩 " + (S.player.bag.REVIVE_CRYSTAL || 0) + " 顆）";
    S.bannerT = 3.5;
    logMsg("system", "奇蹟復活水晶發動（20% HP，單場上限1次），免於死亡");
    floater(S.player, "REVIVE!", "#ffd76a");
    save(true);
    return;
  }
  if ((S.player.bag.REVIVE_CRYSTAL || 0) > 0 && (S.player.miracleBattleUsed || 0) >= BALANCE_1026.miracle.perBattle)
    logMsg("system", "奇蹟復活水晶本場已觸發 1 次，上限已達，不再消耗");
  if (S.player.scene === "BOSS" && S._bossBattle1065) S._bossBattle1065.dead++; /* 10-6-5 Dead 統計（奇蹟復活不計） */
  const rule = CONFIG.FLOOR_RULES[S.player.floor];
  if (rule === "PERMADEATH" && S.player.leaderId !== "NOVICE" && (S.player.bag.REVIVE_CRYSTAL_NORMAL || 0) > 0) {
    S._revivePrompt = true;
    S.player.hp = 0;
    S.player.iframes = 999;
    S.paused = true;
    showPanel('<h2 class="warn">\uD83D\uDC80 ' + leader().name + " HP 歸零！</h2><p>永久陣亡樓層：使用「一般復活水晶」（持有 x" + S.player.bag.REVIVE_CRYSTAL_NORMAL + '）可原地滿血復活；放棄則正式永久陣亡。</p><button id="reviveUse">使用一般復活水晶（滿血復活）</button><button id="reviveGiveUp">放棄（永久陣亡）</button>');
    document.getElementById("reviveUse").onclick = () => {
      addItem("REVIVE_CRYSTAL_NORMAL", -1);
      S._revivePrompt = false;
      S.player.dead = false;
      S.player.hp = maxHp();
      S.player.iframes = 2;
      S.player.poison = 0;
      S.paused = false;
      document.getElementById("overlay").style.display = "none";
      S.bannerColor = "#7be495";
      S.banner = "一般復活水晶發動！" + leader().name + " 滿血復活（剩 " + (S.player.bag.REVIVE_CRYSTAL_NORMAL || 0) + " 顆）";
      S.bannerT = 3.5;
      logMsg("system", "一般復活水晶發動，滿血復活");
      floater(S.player, "REVIVE!", "#ffd76a");
      save(true);
    };
    document.getElementById("reviveGiveUp").onclick = () => {
      S._revivePrompt = false;
      document.getElementById("overlay").style.display = "none";
      finalizeDeath();
    };
    return;
  }
  finalizeDeath();
}
function finalizeDeath() {
  const rule = CONFIG.FLOOR_RULES[S.player.floor];
  endBattle();
  S.player.floorDeaths = S.player.floorDeaths || {};
  S.player.floorDeaths[S.player.floor] = (S.player.floorDeaths[S.player.floor] || 0) + 1;
  S.player.dead = true;
  window._allowStale = true;
  let deadCharName = null;
  if (rule === "PERMADEATH" && S.player.leaderId !== "NOVICE") {
    deadCharName = leader().name;
    S.player.deadChars = S.player.deadChars || [];
    if (!S.player.deadChars.includes(S.player.leaderId))
      S.player.deadChars.push(S.player.leaderId);
    if (S.player.partnerId === S.player.leaderId)
      S.player.partnerId = null;
    S.player.leaderId = "NOVICE";
    if (S.player.partnerId === "NOVICE")
      S.player.partnerId = null;
    if (S.partner && S.partner.id !== S.player.partnerId)
      S.partner = null;
  }
  save(true);
  let lostName = "（無裝備可掉）";
  S.player.lost = null;
  if (rule === "DROP_EQUIP") {
    const droppable = ["WEAPON", "ARMOR", "ACCESSORY"].filter((s) => S.player.equip[s] && !ITEM_CONFIG[S.player.equip[s]].undroppable);
    if (droppable.length) {
      const slot = droppable[Math.floor(Math.random() * droppable.length)];
      const id = S.player.equip[slot];
      S.player.equip[slot] = null;
      S.player.lost = { itemId: id, floor: S.player.floor, scene: S.player.scene === "BOSS" ? "FIELD" : S.player.scene, x: clamp(S.player.x, 2, S.map.w - 2), y: clamp(S.player.y, 2, S.map.h - 2) };
      lostName = ITEM_CONFIG[id].name;
    }
    if (!S.player.equip.WEAPON)
      S.player.equip.WEAPON = "WPN_TRAINING_SWORD";
  }
  syncCharState();
  save(true);
  try {
    if (localStorage.getItem("sao_manual_save_v1"))
      save(true, true);
  } catch (e) {}
  window._allowStale = false;
  const _deathSeq = S._panelSeq || 0;
  const _showDeath = () => {
    if (!S.player.dead)
      return;
    const _ov = document.getElementById("overlay");
    if ((S._panelSeq || 0) !== _deathSeq && _ov && _ov.style.display !== "none") {
      setTimeout(_showDeath, 400);
      return;
    }
    S._deathPanelShown = true;
    if (rule === "SAFE") {
      showPanel("<h2>【第 " + S.player.floor + ' 層新手保護生效】</h2><p>零損失返回城鎮，滿血回城。</p><button id="ok">返回城鎮</button>');
      document.getElementById("ok").onclick = () => {
        closePanel();
        respawnTown();
      };
    } else if (rule === "DROP_EQUIP") {
      showPanel('<h2 class="gold">【第 ' + S.player.floor + " 層懲罰】裝備遺失</h2><p>遺失了：" + lostName + (S.player.lost ? "（死亡地點有遺失光點，可重返撿回一次）" : "") + "</p>" + (S.player.equip.WEAPON === "WPN_TRAINING_SWORD" ? "<p>回城已配發訓練用鐵劍，不會卡關。</p>" : "") + '<button id="ok">返回城鎮</button>');
      document.getElementById("ok").onclick = () => {
        closePanel();
        respawnTown();
      };
    } else {
      showPanel('<h2 class="warn">YOU ARE DEAD</h2><p>' + (deadCharName ? deadCharName + " 在第 " + S.player.floor + " 層永久陣亡，已列入陣亡名單。主控切回原創新手。" : "原創新手主角光環：重傷回城，不永久陣亡。") + '</p><button id="ok">返回城鎮</button>');
      document.getElementById("ok").onclick = () => {
        closePanel();
        respawnTown();
      };
    }
  };
  setTimeout(_showDeath, 900);
}
function respawnTown() {
  endBattle();
  if (S.player.floor <= 2 && S.player.floorDeaths && S.player.floorDeaths[S.player.floor] >= 2 && !S.player._earlySupportGranted) {
    S.player._earlySupportGranted = true;
    addItem("POTION_HP_SMALL", 5);
    logMsg("system", "攻略組支援：F1–F2 單人連續倒地，補給初級回復藥水 x5；領主傷害支援持續生效");
  }
  S._deathPanelShown = false;
  if (!S.player.equip.WEAPON)
    S.player.equip.WEAPON = "WPN_TRAINING_SWORD";
  S.player.dead = false;
  S.paused = false;
  document.getElementById("overlay").style.display = "none";
  S.player.hp = maxHp();
  S.player.poison = 0;
  S.player.hot = 0;
  enterScene("TOWN");
}
function spawnRabbit(x, y) {
  const _ex = S.monsters.find((m) => m.cfg.id === "RAGOUT_RABBIT" && m.hp > 0);
  if (_ex)
    return _ex;
  x = clamp(x, 2, S.map.w - 2);
  y = clamp(y, 2, S.map.h - 2);
  if (S.map.walls && S.map.walls[Math.floor(y)] && S.map.walls[Math.floor(y)][Math.floor(x)] === 1) {
    let best = null, bd = 1e9;
    for (let yy = 0;yy < S.map.h; yy++)
      for (let xx = 0;xx < S.map.w; xx++)
        if (S.map.walls[yy][xx] === 0) {
          const d = (xx + 0.5 - x) ** 2 + (yy + 0.5 - y) ** 2;
          if (d < bd) {
            bd = d;
            best = { x: xx + 0.5, y: yy + 0.5 };
          }
        }
    if (best) {
      x = best.x;
      y = best.y;
    }
  }
  const r = makeMonster(RABBIT_CFG, x, y);
  r.isRabbit = true;
  r.fleeT = 8;
  S.monsters.push(r);
  S.bannerColor = null;
  S.banner = "✨ 稀有奇遇怪「雜燴兔」出現！8秒內用劍技追上牠";
  S.bannerT = 3;
  return r;
}
function killMonster(m) {
  S.player.kills++;
  achEvent("kill", { cfg: m.cfg, isBoss: m.isBoss });
  const cfg = m.cfg;
  questOnKill(cfg.id);
  if (!m.isBoss && !m.isRabbit)
    medalOnEliteKill(cfg, S.player.scene);
  if (!m.isBoss && !m.isRabbit)
    argoOnKill(cfg, S.player.scene);
  if (m.isBoss) {
    const _floorCfg = BOSS_CONFIG[S.player.floor] || cfg;
    if (cfg.twinGroup) {
      const _other = S.monsters.find((x) => x !== m && x.isBoss && x.cfg.twinGroup === cfg.twinGroup);
      if (_other && _other.hp > 0) {
        _other._twinReviveT = 10;
        _other._fallenTwin = m;
        S.bannerColor = "#ff5c5c";
        S.banner = "【雙子領主】" + cfg.name + " 倒下！10 秒內擊殺 " + _other.cfg.name + "，否則雙子互復活！";
        S.bannerT = 4;
        logMsg("monster", "雙子領主：10 秒內擊殺另一位，否則互復活");
        return;
      }
      if (_other)
        _other._twinReviveT = 0;
    }
    S.player.bossCleared = S.player.bossCleared || {};
    const firstClear = !S.player.bossCleared[S.player.floor];
    S.player.bossCleared[S.player.floor] = true;
    achEvent("bossClear", { floor: S.player.floor, firstClear: firstClear });
    ensureQuestState();
    updateQuestMarkers();
    const _bonus = _floorCfg.lastAttackBonus;
    const _bossCol = scaledCol(_floorCfg.stats.colReward * (firstClear ? 1 : 0.25), S.player.floor, "boss");
    const _bonusCol = firstClear ? scaledCol(_bonus.bonusCol, S.player.floor, "boss") : 0;
    S.player.col += _bossCol + _bonusCol;
    const _extraGuarantees = bossExtraGuaranteeCount(S.player.floor);
    const _drops = rollBossDrops(S.player.floor, firstClear);
    const _bonusItemId = bossLastAttackItemFor(S.player.floor, _drops.map((_d) => _d.itemId));
    let _bonusItemGranted = false;
    if (firstClear && _extraGuarantees >= 3) { addItem(_bonusItemId, 1); _bonusItemGranted = true; }
    for (const _d of _drops) {
      addItem(_d.itemId, _d.count);
      logMsg("drop", "領主掉落：" + ITEM_CONFIG[_d.itemId].name + " x" + _d.count + (firstClear ? "（首通保底）" : "（掉率" + Math.round(_d.chance * 100) + "%）"));
    }
    if (_drops.length)
      floater(S.player, "掉落：" + _drops.map((_d) => ITEM_CONFIG[_d.itemId].name).join("、"), "#ffd76a");
    gainExp(_floorCfg.stats.exp + (_floorCfg.twin ? _floorCfg.twin.stats.exp : 0));
    if (_bossCol + _bonusCol > 0) logMsg("drop", "金幣 Col +" + (_bossCol + _bonusCol)); /* 10-6-4 擊殺首領掉落金幣行（實際入帳總額） */
    if (S.player.floor < CONFIG.PLAYABLE_FLOOR)
      S.player.unlocked = Math.max(S.player.unlocked, S.player.floor + 1);
    if (S.player.floor === 5 && firstClear && !S.player.dualBlades) {
      S.player.dualBlades = true;
      setTimeout(() => {
        S.bannerColor = null;
        S.banner = "【通關獎勵】黑衣劍士「雙刀流奧義」解鎖：T 奧義段數 8 → 12 段！";
        S.bannerT = 5;
        logMsg("system", "雙刀流奧義解鎖：黑衣劍士奧義 12 段");
        save(true);
      }, 2800);
    }
    if (S.player.floor === 9 && firstClear) {
      grantQuestRewardItem("WPN_HOLY_RAPIER", "F9 領主擊殺");
      setTimeout(() => {
        S.bannerColor = null;
        S.banner = "【通關獎勵】聖潔細劍入手！強化上限提升至 +15（其他武器 +10）";
        S.bannerT = 5;
        logMsg("system", "聖潔細劍入手，強化上限 +15");
        save(true);
      }, 2800);
    }
    if (S.player.floor === 10 && firstClear) {
      S.sakuraRainT = 8;
      setTimeout(() => {
        S.bannerColor = null;
        S.banner = "紅袍神秘人再度現身：「上層試煉，開始了。」第 11 層已解鎖！";
        S.bannerT = 6;
        logMsg("system", "紅袍神秘人宣告上層試煉開始，第 11 層解鎖");
        save(true);
      }, 2800);
    }
    if (S.player.floor === 17 && firstClear)
      setTimeout(() => unlockChar("YUI", "F17試煉後結衣加入"), 2600);
    if (S.player.floor === 20 && firstClear) {
      S.player.cleared = true;
      S.sakuraRainT = 12;
      setTimeout(() => {
        S.bannerColor = null;
        S.banner = "\uD83C\uDF38\uD83C\uDF86 紅袍神秘人微笑宣告通關，世界恢復和平！回城結算最終主線";
        S.bannerT = 7;
        logMsg("system", "擊敗希茲克利夫，艾恩葛朗特解放");
        save(true);
      }, 2800);
    }
    const _unlockMap = { 1: "BLACK_SWORDSMAN", 6: "AGIL_AXE", 7: "KLEIN_KATANA", 8: "SILICA_TAMER" };
    if (S.player.floor === 2 && S.player.rapierMet && firstClear)
      setTimeout(() => unlockChar("FLASH_RAPIER", "第2層迷宮救援＋討伐領主"), 2600);
    if (_unlockMap[S.player.floor] && firstClear)
      setTimeout(() => unlockChar(_unlockMap[S.player.floor], "擊敗" + cfg.name + "後並肩作戰"), 2600);
    if (S.player.floor === 3 && firstClear) {
      S.player.teamUnlocked = true;
      setTimeout(() => {
        S.bannerColor = "#7be495";
        S.banner = "\uD83D\uDC65 黑貓團事件完成：組隊/Switch 正式開放！回城按P或編隊鈕編入搭檔（閃光細劍使 FLASH_RAPIER／莉茲貝特 LISBETH）";
        S.bannerT = 6;
        logMsg("system", "F3 黑貓團後組隊/Switch 開放");
        save(true);
      }, 2800);
    }
    if (S.player.floor === 1 && firstClear)
      logMsg("system", "黑衣劍士「封弊者宣言」：沒錯，我就是封弊者。仇恨就衝著我來——你們，活下去！");
    S.bannerColor = null;
    S.banner = (S.player.floor === 1 && firstClear ? "【封弊者宣言】黑衣劍士把仇恨全攬到自己身上！擊敗 " + cfg.name + "，回城結算主線" : S.player.floor >= CONFIG.PLAYABLE_FLOOR ? "\uD83C\uDF38\uD83C\uDF86 艾恩葛朗特解放！擊敗 " + cfg.name + "，世界恢復和平！" : "擊敗 " + cfg.name + "！" + (firstClear ? "已解鎖第 " + (S.player.floor + 1) + " 層，回城後由轉移門前往" + (S.player.floor === 2 ? "；城鎮情報販子．阿爾戈已解鎖" : "") : "重刷獎勵已入帳")) + (firstClear ? " 首殺獎勵：" + (_bonusItemGranted ? ITEM_CONFIG[_bonusItemId].name + "＋" : "額外三件未開放最後一擊裝（" + _extraGuarantees + "/3），") + _bonusCol + "柯爾已入包" : "");
    S.bannerT = 5;
    endBattle();
    save(true);
    /* 10-6-4：結算完成後跳恭喜視窗（半身圖），確認後進入下一層；
       原 2.5 秒自動回城改由視窗確認承接（F20 回城結算）；玩家已死則照舊回城流程不跳窗。 */
    const _clearFloor1064 = S.player.floor, _clearBoss1064 = cfg.name;
    const _bb1065 = S._bossBattle1065 || { start: performance.now(), maxHit: 0, dead: 0, lastAttacker: null, mvp: null };
    const _battleSec1065 = Math.max(0, Math.round((performance.now() - _bb1065.start) / 1000));
    const _rank1065 = _battleSec1065 <= 180 && _bb1065.dead === 0 ? "S" : _battleSec1065 <= 360 ? "A" : _battleSec1065 <= 600 ? "B" : "C"; /* 本作評級口徑（用時+死亡），非數值改動 */
    const _stats1065 = { battleSec: _battleSec1065, maxDamage: _bb1065.maxHit || 0, member: S.player.partnerId && S.player.partnerId !== S.player.leaderId ? 2 : 1, dead: _bb1065.dead || 0, mvp: _bb1065.mvp || _bb1065.lastAttacker || (S.player.playerName || "無名攻略者"), lastAttack: _bb1065.lastAttacker || (S.player.playerName || "無名攻略者"), rank: _rank1065 };
    setTimeout(() => {
      if (S.player.dead) return;
      if (typeof showBossClear1064 === "function") showBossClear1064({ floor: _clearFloor1064, bossName: _clearBoss1064, firstClear: firstClear, stats1065: _stats1065 });
      else if (S.player.scene === "BOSS") enterScene("TOWN");
    }, 900);
    return;
  }
  const col = scaledCol(cfg.stats.colMin + Math.random() * (cfg.stats.colMax - cfg.stats.colMin), S.player.floor, "monster");
  S.player.col += col;
  gainExp(cfg.stats.exp);
  floater(m, "EXP+" + cfg.stats.exp + " 柯爾+" + col, "#ffd76a");
  for (const l of LOOT_TABLES[cfg.id] || cfg.lootTable || [])
    if (Math.random() < l.chance) {
      const n = l.min + Math.floor(Math.random() * (l.max - l.min + 1));
      if (S.groundDrops.length < 60)
        S.groundDrops.push({ itemId: l.itemId, n, x: m.x + (Math.random() - 0.5), y: m.y + (Math.random() - 0.5), scene: S.player.scene, floor: S.player.floor });
      else
        addItem(l.itemId, n);
      if (rarityOf(l.itemId) === "gold")
        save(true);
    }
  if (!m.isBoss && cfg.id !== "RAGOUT_RABBIT")
    for (const l of forgeMatDropsForFloor(S.player.floor))
      if (Math.random() < l.chance) {
        const n = l.min + Math.floor(Math.random() * (l.max - l.min + 1));
        if (S.groundDrops.length < 60)
          S.groundDrops.push({ itemId: l.itemId, n, x: m.x + (Math.random() - 0.5), y: m.y + (Math.random() - 0.5), scene: S.player.scene, floor: S.player.floor });
        else
          addItem(l.itemId, n);
      }
  if (cfg.id !== "RAGOUT_RABBIT" && (S.player.scene === "FIELD" || S.player.scene === "LABYRINTH") && Math.random() < equipmentDropChance(cfg, S.player.scene)) {
    const _gid = rollEquipmentDrop(S.player.floor, S.player.scene === "LABYRINTH" ? "dungeon" : "field");
    if (S.groundDrops.length < 60)
      S.groundDrops.push({ itemId: _gid, n: 1, x: m.x + (Math.random() - 0.5), y: m.y + (Math.random() - 0.5), scene: S.player.scene, floor: S.player.floor });
    else
      addItem(_gid, 1);
    logMsg("drop", "裝備掉落：" + ITEM_CONFIG[_gid].name + "（" + RARITY_TIERS[rarityOfItem(_gid)].name + "）");
  }
  if (cfg.id !== "RAGOUT_RABBIT" && (S.player.scene === "FIELD" || S.player.scene === "LABYRINTH") && !S.monsters.some((x) => x.cfg.id === "RAGOUT_RABBIT" && x.hp > 0) && Math.random() < 0.005)
    spawnRabbit(m.x + 2, m.y);
  if (col > 0) logMsg("drop", "金幣 Col +" + col); /* 10-6-4 擊殺怪物掉落金幣行（實際入帳數，經驗/掉落訊息下方） */
  save();
}
function hitMonster(m, dmg, isSonic, kb, noCrit, finalHit) {
  if (m.hp <= 0)
    return;
  if (m.isBoss && !noCrit)
    S.player._lastBossHit = S.time;
  let real = m.isRabbit ? isSonic ? 999 : 1 : dmg, critHit = false;
  if (S.player._kleinFirstStrike && !noCrit && !m.isRabbit) {
    S.player._kleinFirstStrike = false;
    critHit = true;
    real = Math.round(real * 2.5);
    floater(m, "【極速居合】必暴2.5倍!", "#ffd76a");
  } else if (!noCrit && !m.isRabbit && Math.random() < critRate()) {
    critHit = true;
    real = Math.round(real * (S.player.equip.WEAPON === "WPN_KNIGHT_RAPIER" ? 1.75 : 1.5)); /* 10-4-3：暴擊併入亮金大字跳字，不另堆一筆 */
  }
  if (m.cfg.passive && m.cfg.passive.ghostReduction && !isSonic)
    real = Math.max(1, Math.round(real * (1 - m.cfg.passive.ghostReduction)));
  if (m.cfg.passive && m.cfg.passive.frontBlockReduction && !isSonic && angDiff(Math.atan2(S.player.y - m.y, S.player.x - m.x), m.face) < Math.PI / 4)
    real = Math.round(dmg * (1 - m.cfg.passive.frontBlockReduction));
  m.hp -= real;
  if (m.isBoss && S._bossBattle1065) { /* 10-6-5：Max Damage/Last Attack/MVP（MVP=打出最大單擊者） */
    const _atkName1065 = S.player.leaderId === "NOVICE" || !CHARACTER_ROSTER[S.player.leaderId] ? (S.player.playerName || "無名攻略者") : CHARACTER_ROSTER[S.player.leaderId].name;
    S._bossBattle1065.lastAttacker = _atkName1065;
    if (real > S._bossBattle1065.maxHit) { S._bossBattle1065.maxHit = real; S._bossBattle1065.mvp = _atkName1065; }
  }
  achEvent("damage", { dmg: real });
  m.flash = 0.1;
  SoundSynth.playHit(critHit);
  if (finalHit || critHit || isSonic) {
    const _vc2 = S.player._vfxCfg;
    S.hitstopT = Math.max(S.hitstopT, isSonic && _vc2 ? _vc2.hitstopSec : 0.04);
    S.shake = Math.max(S.shake, isSonic && _vc2 ? Math.min(0.3, _vc2.shakeIntensity / 50) : 0.12);
  }
  outFloater1043(m, real, critHit, isSonic); /* 10-4-3：普攻亮白/技能金黃/暴擊亮金大字描邊 */
  if (!m.isBoss) {
    const a = Math.atan2(m.y - S.player.y, m.x - S.player.x);
    const k = kb == null ? Math.max(0.08, weaponType().knockback) : kb;
    moveEntity(m, Math.cos(a) * k, Math.sin(a) * k);
  }
  if (m.hp <= 0)
    killMonster(m);
  else if (m.isBoss && !m.enraged && m.hp <= m.cfg.stats.maxHp * 0.25) {
    m.enraged = true;
    S.bannerColor = null;
    S.banner = m.cfg.enrage.bannerText;
    S.bannerT = 3.5;
    S.shake = 0.5;
  }
}
function telegraphHit(m, sk) {
  const d = dist(m, S.player), a = Math.atan2(S.player.y - m.y, S.player.x - m.x);
  if (sk.telegraphType === "CIRCLE")
    return d <= sk.telegraphRadius;
  if (sk.telegraphType === "CONE")
    return d <= sk.telegraphRadius && angDiff(a, m.face) <= sk.telegraphAngle * Math.PI / 360;
  if (sk.telegraphType === "LINE") {
    const along = Math.cos(a - m.face) * d, perp = Math.abs(Math.sin(a - m.face) * d);
    return along > 0 && along <= sk.telegraphLength && perp <= sk.telegraphWidth / 2 + 0.000000001;
  }
  if (sk.telegraphType === "RING")
    return d > sk.innerSafeRadius && d <= sk.outerDangerRadius;
  if (sk.telegraphType === "FULL")
    return !(m.safeZone && dist(S.player, m.safeZone) <= sk.safeZoneRadius);
  return false;
}
function updateMonster(m, dt) {
  if (m.hp <= 0)
    return;
  m.flash = Math.max(0, m.flash - dt);
  m.cd -= dt;
  if (m._twinReviveT > 0) {
    m._twinReviveT -= dt;
    if (m._twinReviveT <= 0 && m._fallenTwin && m._fallenTwin.hp <= 0) {
      const _f = m._fallenTwin;
      _f.hp = Math.round(_f.cfg.stats.maxHp * 0.5);
      _f.enraged = false;
      _f.windup = null;
      _f.charge = null;
      _f.stunT = 0;
      m._fallenTwin = null;
      S.bannerColor = "#ff5c5c";
      S.banner = "【雙子領主】" + _f.cfg.name + " 被雙子羈絆復活（50% HP）！";
      S.bannerT = 4;
      logMsg("monster", _f.cfg.name + " 互復活（50% HP）");
    }
  }
  if (m.burnT > 0) {
    m.burnT -= dt;
    const _bd1043 = Math.max(1, Math.round(m.cfg.stats.maxHp * 0.02)) * dt * 3;
    m.hp -= _bd1043;
    m._burnAcc1043 = (m._burnAcc1043 || 0) + _bd1043; /* 10-4-3：灼燒每1秒聚合一筆金黃輸出跳字 */
    m._burnAccT1043 = (m._burnAccT1043 || 0) + dt;
    if (m._burnAccT1043 >= 1) { floater(m, "灼燒 -" + Math.max(1, Math.round(m._burnAcc1043)), FLOATER_1043.colors.skill, "skill"); m._burnAcc1043 = 0; m._burnAccT1043 = 0; }
    if (m.hp <= 0) {
      killMonster(m);
      return;
    }
  }
  if (!m.isBoss && !m.isRabbit && S.player && dist(m, S.player) > 18) {
    m.sleeping = true;
    m.windup = null;
    m.charge = null;
    return;
  }
  m.sleeping = false;
  if (m.isRabbit) {
    m.fleeT -= dt;
    if (m.fleeT <= 0) {
      m.hp = 0;
      floater(m, "\uD83D\uDCA8 雜燴兔逃走了", "#ccc");
      logMsg("monster", "雜燴兔逃走了……下次用劍技追上牠！");
      S.monsters = S.monsters.filter((x) => x !== m);
      return;
    }
    const a = Math.atan2(m.y - S.player.y, m.x - S.player.x);
    for (const off of [0, 1.05, -1.05, 2.1, -2.1, 3.14]) {
      const { x: ox, y: oy } = m, aa = a + off;
      if (!walkable(m.x + Math.cos(aa) * 0.5, m.y + Math.sin(aa) * 0.5))
        continue;
      moveEntity(m, Math.cos(aa) * m.cfg.stats.moveSpeed * SPEED_MULT * dt, Math.sin(aa) * m.cfg.stats.moveSpeed * SPEED_MULT * dt);
      if (Math.hypot(m.x - ox, m.y - oy) >= m.cfg.stats.moveSpeed * SPEED_MULT * dt * 0.3)
        break;
    }
    return;
  }
  if (m.charge) {
    const c = m.charge;
    c.t -= dt;
    moveEntity(m, c.dx * 13.5 * dt, c.dy * 13.5 * dt);
    if (!c.hit && dist(m, S.player) < 0.9) {
      c.hit = true;
      damagePlayer(m.cfg.svda.str * 3 * c.sk.dmgMultiplier, m);
    }
    if (S.partner && !c.hitP && dist(m, S.partner) < 0.9) {
      c.hitP = true;
      damagePartner(m.cfg.svda.str * 3 * c.sk.dmgMultiplier);
    }
    if (c.t <= 0) {
      m.charge = null;
      if (c.sk.postRecoveryStun)
        m.stunT = c.sk.postRecoveryStun;
    }
    return;
  }
  if (m.stunT > 0) {
    m.stunT -= dt;
    return;
  }
  if (m.cfg.id === "RED_AMBUSHER" && m.hp < m.cfg.stats.maxHp * 0.4 && (m._potions || 0) < 2 && (m._potionCd || 0) <= 0) {
    m._potions = (m._potions || 0) + 1;
    m._potionCd = 6;
    m.hp = Math.min(m.cfg.stats.maxHp, m.hp + m.cfg.stats.maxHp * 0.25);
    floater(m, "\uD83E\uDDEA 紅名伏擊者喝藥水（" + m._potions + "/2）", "#7be495");
    logMsg("monster", "紅名伏擊者喝下回復藥水（剩 " + (2 - m._potions) + " 瓶）");
  }
  if (m._potionCd > 0)
    m._potionCd -= dt;
  const d = dist(m, S.player), skills = m.isBoss ? m.enraged ? m.cfg.enrage.skills : m.cfg.normal.skills : m.cfg.skills;
  for (const k in m.cds)
    m.cds[k] -= dt;
  if (m.windup) {
    m.windup.t -= dt;
    if (m.windup.t <= 0) {
      const sk = m.windup.sk;
      m.windup = null;
      m.cds[sk.id] = sk.cooldown;
      if (m.cfg.alternateElements && sk.element)
        m._elem = sk.element === "ICE" ? "FIRE" : "ICE";
      if (sk.effect === "SELF_DESTRUCT") {
        if (telegraphHit(m, sk))
          damagePlayer(m.cfg.svda.str * 3 * sk.dmgMultiplier, m);
        floater(m, "\uD83D\uDCA5 機關自爆！", "#ff9a3d");
        logMsg("monster", "機關自爆人偶自爆了！");
        m.hp = 0;
        m.windup = null;
        return;
      } else if (sk.effect === "HOMING_ICE") {
        if (dist(m, S.player) <= 9) {
          damagePlayer(m.cfg.svda.str * 3 * sk.dmgMultiplier, m);
          if (!S.godMode && !(S.player.iframes > 0)) {
            S.player.slowT = Math.max(S.player.slowT || 0, 2.5);
            floater(S.player, "❄ 追蹤冰錐命中！結冰減速", "#a8d8f0");
          }
        }
      } else if (sk.effect === "SUMMON") {
        for (let i = 0;i < 2; i++)
          S.monsters.push(makeMonster(MONSTER_CONFIG.SLIME, m.x + 1 - i * 2, m.y + 1));
      } else if (sk.effect === "CHARGE") {
        const a = m.face;
        m.charge = { dx: Math.cos(a), dy: Math.sin(a), t: sk.telegraphLength / 13.5, sk, hit: false };
      } else if (sk.effect === "TELEPORT_BEHIND") {
        m.x = S.player.x - Math.cos(S.player.face) * 1;
        m.y = S.player.y - Math.sin(S.player.face) * 1;
        m.face = S.player.face;
        if (dist(m, S.player) < 1.8)
          damagePlayer(m.cfg.svda.str * 3 * sk.dmgMultiplier, m);
      } else {
        if (S.partner && partnerInTelegraph(m, sk))
          damagePartner(m.cfg.svda.str * 3 * sk.dmgMultiplier);
        if (telegraphHit(m, sk)) {
          damagePlayer(m.cfg.svda.str * 3 * sk.dmgMultiplier, m);
          if (!(S.player.iframes > 0) && !S.godMode) {
            if (sk.effect === "POISON")
              S.player.poison = 5;
            if (sk.effect === "BURN") {
              S.player.poison = Math.max(S.player.poison || 0, 4);
              floater(S.player, "\uD83D\uDD25 灼燒！", "#ff9a3d");
            }
            if (sk.effect === "FREEZE") {
              S.player.slowT = Math.max(S.player.slowT || 0, 2.5);
              floater(S.player, "❄ 結冰減速！", "#a8d8f0");
            }
            if (sk.effect === "ROAR") {
              S.player.stun = Math.max(S.player.stun, 1.1);
              floater(S.player, "\uD83E\uDD81 咆哮暈眩！", "#ffd76a");
            }
            if (sk.effect === "STUN" && !(S.player.leaderId === "LISBETH" && S.player.state !== "idle" && S.player.leaderId !== "AGIL_AXE"))
              S.player.stun = Math.max(S.player.stun, 0.8);
            if (sk.effect === "KNOCKBACK" || sk.effect === "WAVE" || sk.effect === "QUAKE" || sk.effect === "PILLAR" || sk.effect === "ROCKFALL") {
              const a = Math.atan2(S.player.y - m.y, S.player.x - m.x);
              const kb2 = sk.effect === "WAVE" ? 2.2 : sk.effect === "QUAKE" ? 1.8 : sk.effect === "KNOCKBACK" ? 1.2 : 0.8;
              moveEntity(S.player, Math.cos(a) * kb2, Math.sin(a) * kb2);
              if (sk.effect === "QUAKE")
                S.player.stun = Math.max(S.player.stun, 0.7);
              if (sk.effect === "PILLAR" || sk.effect === "ROCKFALL")
                S.shake = Math.max(S.shake, 0.45);
            }
            if (sk.effect === "PULL") {
              const a = Math.atan2(m.y - S.player.y, m.x - S.player.x);
              moveEntity(S.player, Math.cos(a) * 2.2, Math.sin(a) * 2.2);
              floater(S.player, "被長舌拉近!", "#a8e063");
            }
          }
        }
      }
      if (sk.postRecoveryStun && sk.effect !== "CHARGE")
        m.stunT = sk.postRecoveryStun;
    }
    return;
  }
  const aggro = m.isBoss ? 99 : m.cfg.aiRanges.aggroRadius;
  if (d < aggro && S.player.scene !== "TOWN") {
    noteBattleAggro();
    const tgt = S.player.tauntT > 0 && S.partner && !S.partner.down ? S.partner : S.player;
    m.face = Math.atan2(tgt.y - m.y, tgt.x - m.x);
    const _pool = m.isBoss && m.cfg.alternateElements ? skills.filter((s) => !s.element || s.element === (m._elem || "ICE")) : skills;
    const sk = _pool.find((s) => d <= s.triggerRange && (m.cds[s.id] || 0) <= 0);
    if (sk) {
      if (sk.id === "SAVAGE_CHARGE")
        logMsg("monster", "狂暴野豬刨著地面，準備衝鋒！");
      m.windup = { sk, t: sk.windupTime };
      if (sk.telegraphType === "FULL")
        m.safeZone = { x: 2 + Math.random() * (S.map.w - 4), y: 2 + Math.random() * (S.map.h - 4) };
      return;
    }
    const pref = m.cfg.aiRanges && m.cfg.aiRanges.preferredCombatDist;
    const speed = m.cfg.stats.moveSpeed * SPEED_MULT * (m.enraged ? m.cfg.enrage.speedMultiplier || 1 : 1);
    if (pref && d < pref - 0.5) {
      if (dist(m, m.home) >= m.cfg.aiRanges.leashRadius * 0.8) {
        const od = m.orbitDir || (m.orbitDir = (m.home.x + m.home.y) % 2 < 1 ? 1 : -1);
        moveEntity(m, -Math.sin(m.face) * od * speed * dt, Math.cos(m.face) * od * speed * dt);
      } else
        moveEntity(m, -Math.cos(m.face) * speed * dt, -Math.sin(m.face) * speed * dt);
    } else if (d > (skills[0] ? Math.min(skills[0].triggerRange, 2) : 1.2)) {
      const { x: _ox, y: _oy } = m;
      moveEntity(m, Math.cos(m.face) * speed * dt, Math.sin(m.face) * speed * dt);
      if (Math.hypot(m.x - _ox, m.y - _oy) < speed * dt * 0.3) { /* 10-4：被巨石/巨樹等阻擋時側移繞行（原僅領主），不穿模不卡死 */
        const _ad104 = m._avoidDir104 || (m._avoidDir104 = (m.home.x + m.home.y) % 2 < 1 ? 1 : -1);
        moveEntity(m, -Math.sin(m.face) * _ad104 * speed * dt, Math.cos(m.face) * _ad104 * speed * dt);
      }
    }
    if (!m.isBoss && dist(m, m.home) > m.cfg.aiRanges.leashRadius) {
      const ha = Math.atan2(m.home.y - m.y, m.home.x - m.x);
      moveEntity(m, Math.cos(ha) * speed * dt, Math.sin(ha) * speed * dt);
      m.hp = Math.min(m.cfg.stats.maxHp, m.hp + m.cfg.stats.maxHp * 0.02 * dt);
    }
  } else {
    m.t -= dt;
    if (m.t <= 0) {
      m.t = 1 + Math.random() * 2;
      const r = m.cfg.aiRanges ? m.cfg.aiRanges.roamRadius : 2;
      for (let _rk104 = 0;_rk104 < 6; _rk104++) { /* 10-4：巡邏目標避開不可穿越物件/水域 */
        m.tx = m.home.x + (Math.random() * 2 - 1) * r;
        m.ty = m.home.y + (Math.random() * 2 - 1) * r;
        if (walkable(m.tx, m.ty))
          break;
      }
    }
    const dd = Math.hypot(m.tx - m.x, m.ty - m.y);
    if (dd > 0.2) {
      m.face = Math.atan2(m.ty - m.y, m.tx - m.x);
      moveEntity(m, Math.cos(m.face) * m.cfg.stats.moveSpeed * SPEED_MULT * 0.4 * dt, Math.sin(m.face) * m.cfg.stats.moveSpeed * SPEED_MULT * 0.4 * dt);
    }
  }
}
function tryDodge() {
  if (S.paused || S.player.dead)
    return;
  if (S.player.dodgeCd > 0 || S.player.state !== "idle" || S.player.stun > 0)
    return;
  S.player.state = "dodge";
  SoundSynth.playDodge();
  if (signatureActive("FLASH_RAPIER")) {
    floater(S.player, "【閃光流星】傷害光影!", "#ff8ab0");
    for (const m of [...S.monsters])
      if (m.hp > 0 && dist(S.player, m) <= 2.2 && hasLOS(S.player, m))
        hitMonster(m, Math.round(playerAtk() * 0.3), true, 0, true);
  }
  spawnSkillVfx({ trailColor: VFX_CONFIG.SYSTEM_VFX.DODGE_AFTERIMAGE.color, coreColor: "#00E5FF", hitstopSec: 0.04, shakeIntensity: 6 });
  S.player.t = 0.22;
  S.player.iframes = 0.3;
  S.player.dodgeCd = 0.9;
  let dx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0) + joyVec.x, dy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0) + joyVec.y;
  if (!dx && !dy) {
    dx = Math.cos(S.player.face);
    dy = Math.sin(S.player.face);
    const iso0 = { x: dx, y: dy };
    S.player.dodgeDir = iso0;
    return;
  }
  const iso = screenToWorld(dx, dy * 2), l = Math.hypot(iso.x, iso.y) || 1;
  S.player.dodgeDir = { x: iso.x / l, y: iso.y / l };
}
function trySprint() {
  if (S.paused || S.player.dead)
    return false;
  if (S.player.scene === "TOWN")
    return true;
  if ((S.player.sprintCd || 0) > 0 || S.player.stun > 0)
    return false;
  S.player.sprintT = 1;
  S.player.sprintCd = 3;
  SoundSynth.playDodge();
  floater(S.player, "疾跑!", "#4dd0e1");
  return true;
}
function aimNearest() {
  let best = null, bd = 3.5;
  for (const m of S.monsters) {
    if (m.hp <= 0 || !hasLOS(S.player, m))
      continue;
    const d = dist(S.player, m);
    if (d <= bd) {
      bd = d;
      best = m;
    }
  }
  if (!best)
    for (const q of S.map.props || []) {
      if (q.kind !== "dummy")
        continue;
      const d = dist(S.player, q);
      if (d <= bd) {
        bd = d;
        best = q;
      }
    }
  if (best)
    S.player.face = Math.atan2(best.y - S.player.y, best.x - S.player.x);
  return best;
}
function tryAttack(keyboard) {
  if (S.player.atkCd > 0 || S.player.state !== "idle" || S.player.stun > 0)
    return;
  const wt = weaponType();
  S.player.atkCd = wt.atkCd;
  SoundSynth.playSlash();
  if (keyboard)
    aimNearest();
  else {
    const mw = mouseWorld();
    S.player.face = Math.atan2(mw.y - S.player.y, mw.x - S.player.x);
  }
  S.player.swing = 0.18;
  S.player.swingKind = "atk";
  for (const m of [...S.monsters]) {
    if (m.hp > 0 && dist(S.player, m) <= wt.range + 0.000000001 && hasLOS(S.player, m) && angDiff(Math.atan2(m.y - S.player.y, m.x - S.player.x), S.player.face) <= wt.angle + 0.000000001) {
      hitMonster(m, Math.round(playerAtk() * (wt.normalCoef || 1)), false);
      if (S.player.leaderId === "FLASH_RAPIER" && m.hp > 0 && Math.random() < 0.2)
        hitMonster(m, Math.round(playerAtk() * 0.5), false);
    }
  }
  for (const d of dummiesInArc(wt.range, wt.angle)) {
    hitDummy(d, Math.round(playerAtk() * (wt.normalCoef || 1)), false);
    if (S.player.leaderId === "FLASH_RAPIER" && Math.random() < 0.2)
      hitDummy(d, Math.round(playerAtk() * 0.5), false);
  }
  if (signatureActive("LISBETH") && Math.random() < 0.3) {
    floater(S.player, "【大地粉碎】範圍震波!", "#e8c98a");
    spawnSkillVfx({ trailColor: "#e8c98a", coreColor: "#fff2d8", hitstopSec: 0.03, shakeIntensity: 8, shape: "SPIN_RING_360" });
    for (const m of [...S.monsters])
      if (m.hp > 0 && dist(S.player, m) <= 2.6 && hasLOS(S.player, m))
        hitMonster(m, Math.round(playerAtk() * 0.5), true, 0.4, true);
  }
}
function trySonic(keyboard) {
  if (S.player.state !== "idle" || S.player.stun > 0 || (S.player.skill1Cd || 0) > 0)
    return;
  S.player.skill1Cd = weaponType().skill1.cd * (S.player.leaderId === "KLEIN_KATANA" && bondDone("KLEIN_KATANA") ? 0.9 : 1);
  achEvent("skill", {});
  if (keyboard)
    aimNearest();
  else {
    const mw = mouseWorld();
    S.player.face = Math.atan2(mw.y - S.player.y, mw.x - S.player.x);
  }
  S.player.swingKind = "atk";
  SoundSynth.playSkill();
  spawnSkillVfx(vfxForSkill(1));
  S.player.state = "sonicWindup";
  S.player.t = weaponType().skill1.windup;
  S.player.sonicHits = new Set;
}
function trySkill2(keyboard) {
  if (S.player.state !== "idle" || S.player.stun > 0 || (S.player.skill2Cd || 0) > 0)
    return false;
  const sk = weaponType().skill2;
  S.player.skill2Cd = sk.cd;
  achEvent("skill", {});
  SoundSynth.playSkill();
  if (keyboard)
    aimNearest();
  spawnSkillVfx(vfxForSkill(2));
  S.player.swing = 0.3;
  S.player.swingKind = "skill2";
  S.player.state = "sonicStun";
  S.player.t = getComputedStats().recovery;
  floater(S.player, sk.name + "!", "#ffd76a");
  for (let h = 0;h < sk.hits; h++)
    for (const m of [...S.monsters]) {
      if (m.hp > 0 && dist(S.player, m) <= sk.range + 0.000000001 && hasLOS(S.player, m) && angDiff(Math.atan2(m.y - S.player.y, m.x - S.player.x), S.player.face) <= sk.angle + 0.000000001) {
        hitMonster(m, Math.round(playerAtk() * sk.mult * skillDamageMult()), true, h === sk.hits - 1 ? weaponType().knockback : 0, false, h === sk.hits - 1);
        if (sk.stun && !m.isBoss)
          m.stunT = Math.max(m.stunT || 0, sk.stun);
      }
    }
  for (let h = 0;h < sk.hits; h++)
    for (const d of dummiesInArc(sk.range, sk.angle))
      hitDummy(d, Math.round(playerAtk() * sk.mult * skillDamageMult()), true);
  return true;
}
function updatePlayer(dt) {
  const _dtR = Math.min(Math.max(+dt || 0, 0), 0.25);
  if (!S.player.dead && S.player.hp > 0 && isFinite(S.player.hp)) {
    const _mh = maxHp();
    if (isFinite(_mh) && _mh > 0)
      S.player.hp = Math.min(_mh, S.player.hp + _mh * 0.001 * _dtR);
  }
  if (S.partner && !S.partner.down && S.partner.hp > 0 && isFinite(S.partner.hp)) {
    const _pm = partnerMaxHp();
    if (isFinite(_pm) && _pm > 0)
      S.partner.hp = Math.min(_pm, S.partner.hp + _pm * 0.001 * _dtR);
  }
  S.player.slowT = Math.max(0, (S.player.slowT || 0) - dt);
  for (const q of S.map.props || [])
    if (q.kind === "dummy" && q.wobbleT > 0)
      q.wobbleT = Math.max(0, q.wobbleT - dt);
  updateTraps(dt);
  if (S.godMode) {
    S.player.hp = maxHp();
    S.player.poison = 0;
    S.player.stun = 0;
    S.player.slowT = 0;
    if (S.partner && !S.partner.down)
      S.partner.hp = partnerMaxHp();
  }
  if (S.player.scene !== "TOWN")
    S.player.sprintT = Math.max(0, (S.player.sprintT || 0) - dt);
  S.player.sprintCd = Math.max(0, (S.player.sprintCd || 0) - dt);
  S.player.powerT = Math.max(0, (S.player.powerT || 0) - dt);
  for (const tr of S.sprintTrail)
    tr.t += dt;
  S.sprintTrail = S.sprintTrail.filter((tr) => tr.t < 0.45);
  S.player.switchCd = Math.max(0, (S.player.switchCd || 0) - dt);
  S.player.ultCd = Math.max(0, (S.player.ultCd || 0) - dt);
  S.player.buffAtkT = Math.max(0, (S.player.buffAtkT || 0) - dt);
  S.player.buffCritT = Math.max(0, (S.player.buffCritT || 0) - dt);
  S.player.buffShieldT = Math.max(0, (S.player.buffShieldT || 0) - dt);
  S.player.buffAllT = Math.max(0, (S.player.buffAllT || 0) - dt);
  S.player.tauntT = Math.max(0, (S.player.tauntT || 0) - dt);
  updatePartner(dt);
  S.player.skill1Cd = Math.max(0, (S.player.skill1Cd || 0) - dt);
  S.player.skill2Cd = Math.max(0, (S.player.skill2Cd || 0) - dt);
  S.player.atkCd -= dt;
  S.player.dodgeCd -= dt;
  S.player.potionCd = Math.max(0, (S.player.potionCd || 0) - dt);
  S.player.iframes -= dt;
  S.player.swing = Math.max(0, (S.player.swing || 0) - dt);
  for (const d of [...S.groundDrops]) {
    if (!S.player.dead && d.scene === S.player.scene && d.floor === S.player.floor && dist(S.player, d) < 3 && dist(S.player, d) >= 1.2) {
      const a = Math.atan2(S.player.y - d.y, S.player.x - d.x);
      d.x += Math.cos(a) * 6 * dt;
      d.y += Math.sin(a) * 6 * dt;
    }
    if (!S.player.dead && d.scene === S.player.scene && d.floor === S.player.floor && dist(S.player, d) < 1.2) {
      addItem(d.itemId, d.n);
      logMsg("drop", "獲得 " + ITEM_CONFIG[d.itemId].name + " x" + d.n);
      floater(S.player, "獲得 " + ITEM_CONFIG[d.itemId].name + " x" + d.n, rarityOf(d.itemId) === "gold" ? "#ffd76a" : rarityOf(d.itemId) === "blue" ? "#7bc4ff" : "#fff");
      S.groundDrops = S.groundDrops.filter((x) => x !== d);
      save();
    }
  }
  if (signatureActive("SILICA_TAMER") && !S.player.dead && S.player.scene !== "TOWN") {
    S._pinaRegenT = (S._pinaRegenT || 0) + dt;
    if (S._pinaRegenT >= 5) {
      S._pinaRegenT = 0;
      if (S.player.hp < maxHp()) {
        const _h = Math.max(1, Math.round(maxHp() * 0.02)), _hb1043 = S.player.hp;
        S.player.hp = Math.min(maxHp(), S.player.hp + _h);
        healFloater1043(S.player, S.player.hp - _hb1043, "【畢娜的祝福】+"); /* 10-4-3：回血翠綠（實際回復量） */
      }
    }
  }
  argoSync();
  if (S.player.poison > 0 && !S.godMode && !S.player.dead && S.player.scene !== "TOWN") {
    S.player.poison -= dt;
    const _po1043 = maxHp() * 0.04 * dt;
    S.player.hp = Math.max(0, S.player.hp - _po1043);
    S._poisonAcc1043 = (S._poisonAcc1043 || 0) + _po1043; /* 10-4-3：中毒持續傷害每0.8秒聚合鮮紅跳字 */
    S._poisonAccT1043 = (S._poisonAccT1043 || 0) + dt;
    if (S._poisonAccT1043 >= 0.8) { hurtFloater1043(S.player, S._poisonAcc1043, "中毒 "); S._poisonAcc1043 = 0; S._poisonAccT1043 = 0; }
    if (S.player.hp <= 0)
      onPlayerDeath();
  }
  if (S.player.hot > 0) {
    S.player.hot -= dt;
    const _hb1043 = S.player.hp;
    S.player.hp = Math.min(maxHp(), S.player.hp + maxHp() * 0.5 / 3 * dt);
    S._hotAcc1043 = (S._hotAcc1043 || 0) + (S.player.hp - _hb1043); /* 10-4-3：持續回復每0.8秒聚合翠綠跳字 */
    S._hotAccT1043 = (S._hotAccT1043 || 0) + dt;
    if (S._hotAccT1043 >= 0.8) { healFloater1043(S.player, S._hotAcc1043); S._hotAcc1043 = 0; S._hotAccT1043 = 0; }
  }
  if (S.player.dead)
    return;
  if (S.player.stun > 0) {
    S.player.stun -= dt;
    return;
  }
  if (S.player.state === "dodge") {
    S.player.t -= dt;
    moveEntity(S.player, S.player.dodgeDir.x * 7 * dt, S.player.dodgeDir.y * 7 * dt);
    if (S.player.t <= 0)
      S.player.state = "idle";
    return;
  }
  if (S.player.state === "sonicWindup") {
    S.player.t -= dt;
    if (S.player.t <= 0) {
      S.player.state = "sonicDash";
      S.player.t = weaponType().skill1.dashTime;
      S.player.dashTotal = S.player.t;
    }
    return;
  }
  if (S.player.state === "sonicDash") {
    S.player.t -= dt;
    S.player.z = Math.sin(((S.player.dashTotal || 0.2) - S.player.t) / (S.player.dashTotal || 0.2) * Math.PI) * 0.7;
    moveEntity(S.player, Math.cos(S.player.face) * weaponType().skill1.speed * dt, Math.sin(S.player.face) * weaponType().skill1.speed * dt);
    for (const m of S.monsters)
      if (m.hp > 0 && dist(S.player, m) <= (weaponType().skill1.aoe ? 2.2 : 1.2) && hasLOS(S.player, m) && !S.player.sonicHits.has(m)) {
        S.player.sonicHits.add(m);
        hitMonster(m, Math.round(playerAtk() * weaponType().skill1.mult * skillDamageMult()), true, null, false, true);
      }
    for (const d of S.map.props || [])
      if (d.kind === "dummy" && dist(S.player, d) <= (weaponType().skill1.aoe ? 2.2 : 1.2) && !S.player.sonicHits.has(d)) {
        S.player.sonicHits.add(d);
        hitDummy(d, Math.round(playerAtk() * weaponType().skill1.mult * skillDamageMult()), true);
      }
    if (S.player.t <= 0) {
      S.player.z = 0;
      S.player.state = "sonicStun";
      S.player.t = getComputedStats().recovery;
    }
    return;
  }
  if (S.player.state === "sonicStun") {
    S.player.t -= dt;
    if (S.player.t <= 0)
      S.player.state = "idle";
    return;
  }
  let sx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0) + joyVec.x, sy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0) + joyVec.y;
  if (Math.abs(sx) + Math.abs(sy) > 0.15) {
    if (S.autoPath)
      cancelAutoPath("manual");
  } else if (S.autoPath) {
    S.iceVel.x = 0;
    S.iceVel.y = 0;
    updateAutoPath(dt);
    return;
  }
  const _sp = getComputedStats().moveSpeed * (S.player.sprintT > 0 || S.player.scene === "TOWN" ? 2 : 1);
  const _ice = S.player.scene === "FIELD" && !!(FLOOR_THEMES[S.player.floor] && FLOOR_THEMES[S.player.floor].iceSlide);
  if (_ice) {
    let tx = 0, ty = 0;
    if (sx || sy) {
      const iso = screenToWorld(sx, sy * 2), l = Math.hypot(iso.x, iso.y) || 1;
      tx = iso.x / l * _sp;
      ty = iso.y / l * _sp;
      S.player.face = Math.atan2(iso.y, iso.x);
      if (S.player.sprintT > 0) {
        S.sprintTrail.push({ x: S.player.x, y: S.player.y, t: 0 });
        if (S.sprintTrail.length > 24)
          S.sprintTrail.shift();
      }
    }
    const k = Math.min(1, dt * (sx || sy ? 4.2 : 3.6));
    S.iceVel.x += (tx - S.iceVel.x) * k;
    S.iceVel.y += (ty - S.iceVel.y) * k;
    const _vl = Math.hypot(S.iceVel.x, S.iceVel.y), _cap = _sp * 1.05;
    if (_vl > _cap) {
      S.iceVel.x *= _cap / _vl;
      S.iceVel.y *= _cap / _vl;
    }
    if (_vl < 0.04 && !(sx || sy)) {
      S.iceVel.x = 0;
      S.iceVel.y = 0;
    } else
      moveEntity(S.player, S.iceVel.x * dt, S.iceVel.y * dt);
  } else {
    S.iceVel.x = 0;
    S.iceVel.y = 0;
    if (sx || sy) {
      const iso = screenToWorld(sx, sy * 2), l = Math.hypot(iso.x, iso.y), sp = _sp;
      if (S.player.sprintT > 0) {
        S.sprintTrail.push({ x: S.player.x, y: S.player.y, t: 0 });
        if (S.sprintTrail.length > 24)
          S.sprintTrail.shift();
      }
      moveEntity(S.player, iso.x / l * sp * dt, iso.y / l * sp * dt);
      S.player.face = Math.atan2(iso.y, iso.x);
    }
  }
}
function gmFullClear() {
  const p = S.player;
  ensureQuestState();
  for (const q of MAIN_QUESTS) {
    p.mainQuests[q.floor] = { state: "done", counts: {} };
  }
  p.unlocked = CONFIG.MAX_FLOOR;
  p.bossCleared = p.bossCleared || {};
  for (let f = 1;f <= CONFIG.MAX_FLOOR; f++)
    p.bossCleared[f] = true;
  p.cleared = true;
  p.dualBlades = true;
  p.title = "前線攻略組英雄";
  ensureArgoState();
  for (let f = 1;f <= 20; f++) {
    if (!p.argoUnlockedFloors.includes(f))
      p.argoUnlockedFloors.push(f);
    p.argoIntel[f] = true;
    p.argoQuests[f] = { state: "done", stage: argoStages(f).length, counts: { field: 99, elite: 99 } };
  }
  for (const cid in SIGNATURE_GEAR)
    addItem(SIGNATURE_GEAR[cid].itemId, 1);
  p.unlockedChars = Object.keys(CHARACTER_ROSTER);
  p.deadChars = [];
  p.teamUnlocked = true;
  p.level = Math.max(p.level, 50);
  p.freePoints = (p.freePoints || 0) + 100;
  addItem("WPN_HOLY_RAPIER", 1);
  addItem("WPN_YOKAI_KATANA", 1);
  addItem("ARMOR_SAKURA_HAORI", 1);
  addItem("ACC_SAKURA_CREST", 1);
  p.equip.WEAPON = "WPN_HOLY_RAPIER";
  p.equip.ARMOR = "ARMOR_SAKURA_HAORI";
  p.equip.ACCESSORY = "ACC_SAKURA_CREST";
  p.upgrades = p.upgrades || {};
  p.upgrades.WPN_HOLY_RAPIER = 15;
  p.upgrades.WPN_YOKAI_KATANA = 10;
  addItem("ORE_MITHRIL", 999);
  addItem("ORE_STEEL", 999);
  addItem("ORE_IRON", 999);
  addItem("PROTECT_STONE", 99);
  addItem("POTION_HP_SMALL", 99);
  addItem("CRYSTAL_TELEPORT", 99);
  addItem("REVIVE_CRYSTAL", 9);
  p.col += 999999;
  p.hp = maxHp();
  if (S.partner) {
    S.partner.hp = partnerMaxHp();
    S.partner.down = false;
  }
  S.bannerColor = null;
  S.banner = "\uD83C\uDFC6 GM 一鍵假設全破關：1~20 傳送門、全角色（" + Object.keys(CHARACTER_ROSTER).length + " 位）、頂級神裝與大量礦石已發放";
  S.bannerT = 5;
  logMsg("gm", "\uD83C\uDFC6 一鍵假設全破關完成");
  save(true);
  return true;
}
function toggleGodMode() {
  S.godMode = !S.godMode;
  if (S.godMode) {
    S.player.hp = maxHp();
    S.player.poison = 0;
    S.player.stun = 0;
    S.player.slowT = 0;
    if (S.partner) {
      S.partner.hp = partnerMaxHp();
      S.partner.down = false;
    }
  }
  S.bannerColor = null;
  S.banner = S.godMode ? "\uD83D\uDEE1️ 無敵模式 ON：主角+搭檔鎖血霸體、免疫傷害與異常（不寫存檔）" : "\uD83D\uDEE1️ 無敵模式 OFF";
  S.bannerT = 3.5;
  logMsg("gm", "\uD83D\uDEE1️ 無敵模式 " + (S.godMode ? "ON" : "OFF"));
  return S.godMode;
}
function gmKillAll() {
  let killed = 0, enraged = 0;
  for (const m of [...S.monsters]) {
    if (m.hp <= 0)
      continue;
    if (m.isBoss) {
      const cap = Math.round(m.cfg.stats.maxHp * 0.25);
      if (m.hp > cap)
        m.hp = cap;
      if (!m.enraged) {
        m.enraged = true;
        enraged++;
      }
      floater(m, "⚡ 狂暴！", "#ff5c5c");
    } else {
      hitMonster(m, 9999999, true, 0, true);
      killed++;
    }
  }
  S.bannerColor = null;
  S.banner = "⚡ 秒殺全場：清空小怪 " + killed + " 隻" + (enraged ? "，領主打入狂暴（25% HP）" : "");
  S.bannerT = 4;
  logMsg("gm", "⚡ 秒殺全場：小怪 " + killed + " 隻" + (enraged ? "、領主狂暴" : ""));
  save(true);
  return { killed, enraged };
}
function questSteps(q) {
  return q.steps || [];
}
function currentStep(q) {
  if (!q)
    return null;
  const st = S.player.mainQuests[q.floor];
  if (!st || st.state !== "active")
    return null;
  return questSteps(q)[st.step] || null;
}
function _stepObjDone(q, si) {
  const s = questSteps(q)[si];
  if (!s)
    return true;
  return s.objectives.every((o, oi) => questObjectiveProgress(q, o, oi, si) >= questObjectiveTarget(o));
}
function questObjectiveProgress(q, o, i, si) {
  const st = S.player.mainQuests[q.floor];
  const key = (si == null ? st.step : si) + ":" + i;
  if (o.type === "TALK_TO_NPC")
    return Math.min(1, st.counts && st.counts[key] || 0);
  if (o.type === "kill" || o.type === "upgrade")
    return Math.min(o.n, st.counts && st.counts[key] || 0);
  if (o.type === "collect")
    return Math.min(o.n, S.player.bag[o.id] || 0);
  if (o.type === "boss")
    return S.player.bossCleared && S.player.bossCleared[o.floor] ? 1 : 0;
  return 0;
}
function questObjectiveTarget(o) {
  return o.type === "boss" || o.type === "TALK_TO_NPC" ? 1 : o.n;
}
function questStepText(q) {
  const st = S.player.mainQuests[q.floor];
  const s = currentStep(q);
  if (!s)
    return questProgressText(q);
  const prog = s.objectives.map((o, oi) => o.label + " (" + questObjectiveProgress(q, o, oi, st.step) + "/" + questObjectiveTarget(o) + ")").join("、");
  return "步驟 " + (st.step + 1) + "/" + questSteps(q).length + "【" + s.title + "】" + prog;
}
function questProgressText(q) {
  const st = S.player.mainQuests[q.floor];
  if (st.state === "ready")
    return "目標完成，回去找「" + (q.returnName || q.npcName) + "」回報領獎";
  if (st.state === "done")
    return "主線已完成";
  if (st.state === "active")
    return questStepText(q);
  return "尋找「" + q.npcName + "」接取任務";
}
function syncQuestProgress(q, notify) {
  const st = S.player.mainQuests[q.floor];
  if (!st || st.state !== "active")
    return false;
  const _syncCid = () => {
    const _cs = currentStep(q);
    st.chapterId = _cs ? _cs.id : null;
  };
  if (S.player.bossCleared && S.player.bossCleared[q.floor]) {
    st.step = questSteps(q).length;
    st.state = "ready";
    if (notify) {
      S.bannerColor = "#3ddc5a";
      S.banner = "【主線】《" + q.title + "》領主已討伐，回去找 " + (q.returnName || q.npcName) + " 結算！";
      S.bannerT = 4;
    }
    _syncCid();
    updateQuestMarkers();
    return true;
  }
  let moved = false;
  const _doneSteps = [];
  while (st.step < questSteps(q).length && _stepObjDone(q, st.step)) {
    _doneSteps.push(questSteps(q)[st.step]);
    st.step++;
    moved = true;
  }
  if (moved && notify)
    for (const _ds of _doneSteps)
      for (const _l of _ds.completeDialogue || [])
        logMsg("npc", _l);
  if (st.step >= questSteps(q).length) {
    st.state = "ready";
    moved = true;
    if (notify) {
      S.bannerColor = "#3ddc5a";
      S.banner = "【主線】《" + q.title + "》目標完成，回去找 " + (q.returnName || q.npcName) + " 回報！";
      S.bannerT = 4;
      logMsg("system", "主線《" + q.title + "》可回報領獎");
    }
  } else if (moved && notify) {
    const s = currentStep(q);
    S.bannerColor = "#ffd76a";
    S.banner = "【主線推進】《" + q.title + "》步驟 " + (st.step + 1) + "/" + questSteps(q).length + "【" + s.title + "】" + s.label;
    S.bannerT = 4;
    logMsg("system", "主線《" + q.title + "》推進至【" + s.title + "】");
  }
  _syncCid();
  if (moved) {
    updateQuestMarkers();
    updatePatch6UI();
    save(true);
  }
  return moved;
}
function ensureQuestState() {
  const p = S.player;
  if (!p)
    return;
  p.mainQuests = p.mainQuests && typeof p.mainQuests === "object" ? p.mainQuests : {};
  for (const q of MAIN_QUESTS) {
    const cleared = !!(p.bossCleared && p.bossCleared[q.floor]);
    let st = p.mainQuests[q.floor];
    if (!st) {
      st = p.mainQuests[q.floor] = { state: cleared ? "ready" : "available", step: cleared ? questSteps(q).length : 0, counts: {}, rewarded: false, _v: q.floor <= 5 ? 3 : q.floor <= 10 ? 4 : 5 };
    }
    st.counts = st.counts && typeof st.counts === "object" ? st.counts : {};
    if (q.floor >= 11 && (st._v || 0) < 6) {
      const _oldIds = ["Q" + q.floor + "_1", "Q" + q.floor + "_2", "Q" + q.floor + "_3", "Q" + q.floor + "_4", "Q" + q.floor + "_5"];
      const _newIdx = (id) => id === "Q" + q.floor + "_5" ? 11 : questSteps(q).findIndex((s) => s.id === id);
      const _oldCounts = st.counts;
      st.counts = {};
      for (const k of Object.keys(_oldCounts)) {
        const _si = +k.split(":")[0], _oi = k.split(":")[1];
        const _ni = _newIdx(_oldIds[_si]);
        if (_ni >= 0)
          st.counts[_ni + ":" + _oi] = _oldCounts[k];
      }
      if (st.state === "done") {
        st.step = 12;
        st.rewarded = true;
      } else if (st.state === "ready" || cleared) {
        st.step = 12;
        st.state = "ready";
      } else if (st.state === "active") {
        const _doneOld = Math.min(5, Math.max(0, Math.floor(st.step) || 0));
        for (let _oi2 = 0;_oi2 < _doneOld; _oi2++) {
          const _ni2 = _newIdx(_oldIds[_oi2]);
          const _s2 = questSteps(q)[_ni2];
          if (_s2)
            _s2.objectives.forEach((o, oi) => {
              st.counts[_ni2 + ":" + oi] = o.type === "TALK_TO_NPC" ? 1 : o.n || 1;
            });
        }
        st.step = 0;
        while (st.step < questSteps(q).length && _stepObjDone(q, st.step))
          st.step++;
        if (st.step >= questSteps(q).length)
          st.state = "ready";
      } else {
        st.step = 0;
        st.state = cleared ? "ready" : "available";
        if (cleared)
          st.step = 12;
      }
      st._v = 6;
    }
    if (st.chapterId) {
      const _ci = questSteps(q).findIndex((s) => s.id === st.chapterId);
      if (_ci >= 0 && st.state === "active")
        st.step = _ci;
    }
    if (q.floor >= 6 && q.floor <= 10 && (st._v || 0) < 4 && st.step != null) {
      const _oldLen6 = { 6: 3, 7: 3, 8: 3, 9: 2, 10: 2 }[q.floor] || 3;
      if (st.state === "done") {
        st.step = 12;
        st.rewarded = true;
      } else if (st.state === "ready" || cleared) {
        st.step = 12;
        st.state = "ready";
      } else if (st.state === "active") {
        st.step = Math.max(0, Math.min(11, Math.round((st.step || 0) / _oldLen6 * 12)));
        st.counts = {};
      } else {
        st.step = 0;
        st.state = cleared ? "ready" : "available";
        if (cleared)
          st.step = 12;
      }
      st._v = 4;
    }
    if (q.floor <= 5 && (st._v || 0) < 3) {
      const _oldLen = { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3 }[q.floor] || 3;
      if (st.state === "done") {
        st.step = 12;
        st.rewarded = true;
      } else if (st.state === "ready" || cleared) {
        st.step = 12;
        st.state = "ready";
      } else if (st.state === "active") {
        st.step = Math.max(0, Math.min(11, Math.round((st.step || 0) / _oldLen * 12)));
        st.counts = {};
      } else {
        st.step = 0;
        st.state = cleared ? "ready" : "available";
        if (cleared)
          st.step = 12;
      }
      st._v = 3;
    }
    if (st.step == null) {
      const old = st.counts;
      st.counts = {};
      let ai = 0;
      questSteps(q).forEach((s, si) => s.objectives.forEach((o, oi) => {
        if (o.type === "TALK_TO_NPC")
          return;
        if (old[ai] != null)
          st.counts[si + ":" + oi] = old[ai];
        ai++;
      }));
      if (st.state === "done") {
        st.step = questSteps(q).length;
        st.rewarded = true;
      } else if (st.state === "ready" || cleared) {
        st.step = questSteps(q).length;
        st.state = "ready";
      } else if (st.state === "active") {
        st.step = 0;
        while (st.step < questSteps(q).length && _stepObjDone(q, st.step))
          st.step++;
        if (st.step >= questSteps(q).length)
          st.state = "ready";
      } else {
        st.step = 0;
        st.state = cleared ? "ready" : "available";
        if (cleared)
          st.step = questSteps(q).length;
      }
      st._v = 2;
    }
    st.step = Math.max(0, Math.min(questSteps(q).length, Math.floor(st.step) || 0));
    if (st.state === "done") {
      st.step = questSteps(q).length;
      st.rewarded = true;
    } else if (st.state === "ready")
      st.step = questSteps(q).length;
    else if (st.state === "active")
      syncQuestProgress(q, false);
    else if (cleared) {
      st.state = "ready";
      st.step = questSteps(q).length;
    }
    {
      const _cs2 = questSteps(q)[st.step];
      st.chapterId = st.state === "active" && _cs2 ? _cs2.id : null;
    }
  }
  return p.mainQuests;
}
function currentQuest() {
  ensureQuestState();
  return MAIN_QUESTS.find((q) => S.player.mainQuests[q.floor].state !== "done") || null;
}
function questBump(type, id) {
  ensureQuestState();
  const q = currentQuest();
  if (!q)
    return;
  const st = S.player.mainQuests[q.floor];
  if (st.state !== "active")
    return;
  const s = currentStep(q);
  if (!s)
    return;
  let changed = false;
  s.objectives.forEach((o, oi) => {
    if (o.type === type && (!id || o.id === id)) {
      const k = st.step + ":" + oi;
      st.counts[k] = Math.min(o.n, (st.counts[k] || 0) + 1);
      changed = true;
    }
  });
  if (changed) {
    if (!syncQuestProgress(q, true)) {
      updateQuestMarkers();
      save(true);
    }
  }
}
function questOnKill(id) {
  ensureQuestState();
  const q = currentQuest();
  if (q && S.player.mainQuests[q.floor].state === "active") {
    const s = currentStep(q);
    if (s) {
      for (const o of s.objectives)
        if (o.type === "collect" && o.from === id && !String(o.id).startsWith("MEDAL_F") && (S.player.bag[o.id] || 0) < o.n) {
          addItem(o.id, 1);
          logMsg("drop", "任務材料：" + ITEM_CONFIG[o.id].name + " (" + Math.min(o.n, S.player.bag[o.id]) + "/" + o.n + ")");
        }
    }
  }
  ensureSideState();
  for (const _sq of SIDE_QUESTS) {
    const _ss = S.player.sideQuests[_sq.id];
    if (_ss && _ss.state === "active" && _sq.objective.from === id && (S.player.bag[_sq.objective.id] || 0) < _sq.objective.n) {
      addItem(_sq.objective.id, 1);
      logMsg("drop", "支線材料：" + ITEM_CONFIG[_sq.objective.id].name);
    }
  }
  questBump("kill", id);
  if (q)
    syncQuestProgress(q, true);
}
function questOnUpgrade() {
  questBump("upgrade", null);
}
function questMonsterTargetIds() {
  const ids = new Set;
  if (!S.player)
    return [];
  try {
    ensureQuestState();
    const q = currentQuest();
    if (q && S.player.mainQuests[q.floor].state === "active") {
      const s = currentStep(q);
      if (s)
        s.objectives.forEach((o, oi) => {
          if (questObjectiveProgress(q, o, oi) >= questObjectiveTarget(o))
            return;
          if (o.type === "kill" && o.id)
            ids.add(o.id);
          if (o.type === "collect" && o.from)
            ids.add(o.from);
        });
    }
    ensureArgoState();
    for (let f = 1;f <= 20; f++) {
      const aq = S.player.argoQuests && S.player.argoQuests[f];
      if (aq && aq.state === "active") {
        const st = argoStages(f)[aq.stage];
        if (!st)
          continue;
        for (const c of Object.values(MONSTER_CONFIG)) {
          if (c.floor !== f)
            continue;
          if (st.type === "field" && (c.zone === "FIELD" || c.zone === "BOTH") && !c.isElite)
            ids.add(c.id);
          if (st.type === "elite" && (c.zone === "DUNGEON" || c.zone === "BOTH") && c.isElite)
            ids.add(c.id);
          if (st.type === "collect" && (c.zone === "FIELD" || c.zone === "BOTH"))
            ids.add(c.id);
        }
      }
    }
    ensureSideState();
    for (const sq of SIDE_QUESTS) {
      const ss = S.player.sideQuests[sq.id];
      if (ss && ss.state === "active" && (S.player.bag[sq.objective.id] || 0) < sq.objective.n && sq.objective.from)
        ids.add(sq.objective.from);
    }
  } catch (e) {}
  return [...ids];
}
function isQuestTargetMonster(m) {
  if (!m || m.hp <= 0 || !m.cfg)
    return false;
  return questMonsterTargetIds().includes(m.cfg.id);
}
function questGuideTarget() {
  if (!S.player)
    return null;
  const tut = tutorialQ0Step();
  if (tut)
    return { targetType: "npc", type: "npc", targetId: tut.kind, kind: tut.kind, scene: "TOWN", floorId: 1, floor: 1, label: tut.npcName || "任務NPC", mark: "!" };
  ensureQuestState();
  const q = currentQuest();
  if (q) {
    const st = S.player.mainQuests[q.floor];
    if (st.state === "available")
      return { targetType: "npc", type: "npc", targetId: q.npcKind, kind: q.npcKind, scene: q.scene, floorId: q.floor, floor: q.floor, label: q.npcName, npcName: q.npcName, mark: "!" };
    if (st.state === "ready") {
      const rk = q.returnKind || q.npcKind;
      return { targetType: "npc", type: "npc", targetId: rk, kind: rk, scene: q.returnScene || q.scene, floorId: q.floor, floor: q.floor, label: q.returnName || q.npcName, npcName: q.returnName || q.npcName, mark: "★" };
    }
    if (st.state === "active") {
      const s = currentStep(q);
      if (s) {
        const talkObj = s.objectives.find((o, oi) => o.type === "TALK_TO_NPC" && questObjectiveProgress(q, o, oi) < questObjectiveTarget(o));
        const npcId = talkObj ? talkObj.npcKind || s.npcKind : null;
        if (npcId)
          return { targetType: "npc", type: "npc", targetId: npcId, kind: npcId, scene: s.scene || talkObj && talkObj.scene || "TOWN", floorId: q.floor, floor: q.floor, label: s.npcName || talkObj && talkObj.npcName || q.npcName, npcName: talkObj && talkObj.npcName || s.npcName || q.npcName, mark: "?" };
        const ids = [];
        let boss = false, upgrade = false;
        s.objectives.forEach((o, oi) => {
          if (questObjectiveProgress(q, o, oi) >= questObjectiveTarget(o))
            return;
          if (o.type === "kill" && o.id)
            ids.push(o.id);
          if (o.type === "collect" && o.from)
            ids.push(o.from);
          if (o.type === "boss")
            boss = true;
          if (o.type === "upgrade")
            upgrade = true;
        });
        if (ids.length)
          return { targetType: "monster", type: "monster", targetId: ids[0], ids, scene: s.scene || "FIELD", floorId: q.floor, floor: q.floor, label: "任務目標怪" };
        if (boss)
          return { targetType: "bossDoor", type: "bossDoor", targetId: "bossDoor", scene: "LABYRINTH", floorId: q.floor, floor: q.floor, label: "領主大門" };
        if (upgrade)
          return { targetType: "npc", type: "npc", targetId: "forge", kind: "forge", scene: "TOWN", floorId: q.floor, floor: q.floor, label: "鍛造師．克勞德", mark: "?" };
      }
    }
  }
  ensureArgoState();
  for (let f = 1;f <= 20; f++) {
    const aq = S.player.argoQuests && S.player.argoQuests[f];
    if (aq && aq.state === "active") {
      const st = argoStages(f)[aq.stage];
      if (st)
        return { targetType: "monster", type: "monster", targetId: questMonsterTargetIds()[0] || null, ids: questMonsterTargetIds(), scene: st.type === "elite" ? "LABYRINTH" : "FIELD", floorId: f, floor: f, label: "阿爾戈情報委託" };
    }
  }
  ensureSideState();
  for (const sq of SIDE_QUESTS) {
    const ss = S.player.sideQuests[sq.id];
    if (ss && ss.state === "active")
      return { targetType: "monster", type: "monster", targetId: sq.objective.from, ids: [sq.objective.from], scene: "FIELD", floorId: sq.floor, floor: sq.floor, label: "支線《" + sq.title + "》" };
  }
  return null;
}
function _autoObstacle(x, y, excludeKind) {
  for (const d of S.map.decor || []) {
    const r = (d.kind === "stall" || d.kind === "workshop" || d.kind === "building" || d.kind === "lakeHouse" || d.kind === "krumlovHouse" ? 1.15 : d.kind === "furnace" || d.kind === "goldPillar" ? 0.85 : 0) * (d.scale1066 || 1); /* 10-6-6 */
    if (r && Math.hypot(x - d.x, y - d.y) < r)
      return true;
  }
  for (const p of S.map.props || []) {
    if (p.kind === excludeKind)
      continue;
    if (p.kind === "dummy" && Math.hypot(x - p.x, y - p.y) < 0.75)
      return true;
    if (p.kind && p.kind !== "exit" && p.kind !== "town" && p.kind !== "lab" && p.kind !== "portal" && p.kind !== "lost" && Math.hypot(x - p.x, y - p.y) < 0.7)
      return true;
  }
  return false;
}
function autoWalkableCell(cx, cy, excludeKind) {
  const x = cx + 0.5, y = cy + 0.5;
  return cx >= 0 && cy >= 0 && cx < S.map.w && cy < S.map.h && walkable(x, y) && !_autoObstacle(x, y, excludeKind);
}
function findPathAStar(sx, sy, tx, ty, excludeKind) {
  const W = S.map.w, H = S.map.h;
  const start = { x: clamp(Math.floor(sx), 0, W - 1), y: clamp(Math.floor(sy), 0, H - 1) };
  let goal = { x: clamp(Math.floor(tx), 0, W - 1), y: clamp(Math.floor(ty), 0, H - 1) };
  if (!autoWalkableCell(goal.x, goal.y, excludeKind)) {
    let best = null, bd = 1e9;
    for (let r = 1;r <= 4 && !best; r++)
      for (let dy = -r;dy <= r; dy++)
        for (let dx = -r;dx <= r; dx++) {
          const gx = goal.x + dx, gy = goal.y + dy;
          if (autoWalkableCell(gx, gy, excludeKind)) {
            const d = dx * dx + dy * dy;
            if (d < bd) {
              bd = d;
              best = { x: gx, y: gy };
            }
          }
        }
    if (!best)
      return null;
    goal = best;
  }
  if (start.x === goal.x && start.y === goal.y)
    return [{ x: tx, y: ty }];
  const key = (x, y) => y * W + x, open = [], gScore = new Map, came = new Map, closed = new Set;
  const h = (x, y) => {
    const dx = Math.abs(x - goal.x), dy = Math.abs(y - goal.y);
    return Math.max(dx, dy) + 0.4142 * Math.min(dx, dy);
  };
  const push = (node) => {
    open.push(node);
    let i = open.length - 1;
    while (i > 0) {
      const p = i - 1 >> 1;
      if (open[p].f <= open[i].f)
        break;
      [open[p], open[i]] = [open[i], open[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = open[0], last = open.pop();
    if (open.length) {
      open[0] = last;
      let i = 0;
      for (;; ) {
        let l = 2 * i + 1, r = l + 1, m = i;
        if (l < open.length && open[l].f < open[m].f)
          m = l;
        if (r < open.length && open[r].f < open[m].f)
          m = r;
        if (m === i)
          break;
        [open[m], open[i]] = [open[i], open[m]];
        i = m;
      }
    }
    return top;
  };
  gScore.set(key(start.x, start.y), 0);
  push({ x: start.x, y: start.y, f: h(start.x, start.y) });
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
  while (open.length) {
    const cur = pop(), ck = key(cur.x, cur.y);
    if (closed.has(ck))
      continue;
    closed.add(ck);
    if (cur.x === goal.x && cur.y === goal.y) {
      const cells = [];
      let k = ck, { x: cx, y: cy } = cur;
      while (k != null) {
        cells.push({ x: cx + 0.5, y: cy + 0.5 });
        const prev = came.get(k);
        if (prev == null)
          break;
        cx = prev % W;
        cy = Math.floor(prev / W);
        k = prev;
      }
      cells.reverse();
      cells.push({ x: tx, y: ty });
      const los = (a, b) => {
        const d = Math.hypot(b.x - a.x, b.y - a.y), steps = Math.max(1, Math.ceil(d / 0.25));
        for (let i = 1;i < steps; i++) {
          const x = a.x + (b.x - a.x) * i / steps, y = a.y + (b.y - a.y) * i / steps;
          if (!walkable(x, y) || _autoObstacle(x, y, excludeKind))
            return false;
        }
        return true;
      };
      const smooth = [cells[0]];
      let i0 = 0;
      while (i0 < cells.length - 1) {
        let j = cells.length - 1;
        while (j > i0 + 1 && !los(cells[i0], cells[j]))
          j--;
        smooth.push(cells[j]);
        i0 = j;
      }
      return smooth.slice(1);
    }
    for (const [dx, dy, cost] of dirs) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!autoWalkableCell(nx, ny, excludeKind))
        continue;
      if (dx && dy && (!autoWalkableCell(cur.x + dx, cur.y, excludeKind) || !autoWalkableCell(cur.x, cur.y + dy, excludeKind)))
        continue;
      const nk = key(nx, ny), ng = (gScore.get(ck) || 0) + cost;
      if (ng < (gScore.get(nk) ?? Infinity)) {
        gScore.set(nk, ng);
        came.set(nk, ck);
        push({ x: nx, y: ny, f: ng + h(nx, ny) });
      }
    }
  }
  return null;
}
function cancelAutoPath(reason) {
  if (!S.autoPath)
    return false;
  S.autoPath = null;
  if (reason === "manual") {
    S.bannerColor = null;
    S.banner = "\uD83E\uDDED 自動尋路已中斷（手動操作）";
    S.bannerT = 1.6;
  }
  return true;
}
function _ringPoint(cx, cy, r) {
  let best = null, bd = 1e9;
  for (let i = 0;i < 16; i++) {
    const a = i / 16 * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (x < 0.7 || y < 0.7 || x > S.map.w - 0.7 || y > S.map.h - 0.7 || !walkable(x, y))
      continue;
    const d = Math.hypot(x - S.player.x, y - S.player.y);
    if (d < bd) {
      bd = d;
      best = { x, y };
    }
  }
  return best || { x: cx, y: cy + r };
}
function startAutoPath() {
  if (!S.player || S.player.dead || S.paused)
    return false;
  if (S.autoPath) {
    cancelAutoPath();
    S.bannerColor = null;
    S.banner = "\uD83E\uDDED 自動尋路已取消";
    S.bannerT = 1.6;
    return "cancelled";
  }
  if (S.player.scene === "LABYRINTH") {
    S.bannerColor = "#ff9a3d";
    S.banner = "\uD83E\uDDED 迷宮戰爭迷霧中無法自動尋路，請自行探索（撤退石階可返回野外）";
    S.bannerT = 3;
    logMsg("system", "迷宮迷霧禁用自動尋路");
    return false;
  }
  if (S.player.scene === "BOSS") {
    S.bannerColor = null;
    S.banner = "\uD83E\uDDED 領主房內無法自動尋路";
    S.bannerT = 2;
    return false;
  }
  const tgt = questGuideTarget();
  if (!tgt || !tgt.targetType) {
    S.bannerColor = null;
    S.banner = "\uD83E\uDDED 目前沒有可導引的任務目標";
    S.bannerT = 2;
    return false;
  }
  if (tgt.targetType === "npc" && (!tgt.targetId || tgt.targetId === "portal")) {
    S.bannerColor = "#ff5c5c";
    S.banner = "\uD83E\uDDED 任務目標資料異常（NPC目標不可為傳送門）";
    S.bannerT = 2.5;
    return false;
  }
  let dest = null, label = tgt.label || "任務目標", excludeKind = null, transit = null, targetProp = null, targetMonster = null;
  const crossFloor = tgt.floorId != null && tgt.floorId !== S.player.floor, crossScene = tgt.scene && tgt.scene !== S.player.scene;
  if (crossFloor || crossScene) {
    const goalDesc = "任務目標「" + (tgt.label || "") + "」在第 " + tgt.floorId + " 層" + ({ TOWN: "城鎮", FIELD: "野外", LABYRINTH: "迷宮", BOSS: "領主房" }[tgt.scene] || tgt.scene || "");
    if (S.player.scene === "TOWN") {
      if (!crossFloor && (tgt.scene === "FIELD" || tgt.scene === "LABYRINTH" || tgt.scene === "BOSS")) {
        const p = S.map.props.find((q) => q.kind === "exit");
        if (!p)
          return false;
        dest = _ringPoint(p.x, p.y, 1.5);
        transit = { targetType: "portal", targetId: "exit", label: "出城光柱（按E前往野外）" };
      } else {
        const p = S.map.props.find((q) => q.kind === "portal");
        if (!p)
          return false;
        dest = _ringPoint(p.x, p.y, 1.8);
        transit = { targetType: "portal", targetId: "portal", label: "第 " + S.player.floor + " 層中央傳送門（按E選擇樓層）" };
      }
    } else if (S.player.scene === "FIELD") {
      if (!crossFloor && tgt.scene === "LABYRINTH") {
        const p = S.map.props.find((q) => q.kind === "lab");
        if (!p)
          return false;
        dest = _ringPoint(p.x, p.y, 1.5);
        transit = { targetType: "portal", targetId: "lab", label: "迷宮入口（按E進入）" };
      } else {
        const p = S.map.props.find((q) => q.kind === "town");
        if (!p)
          return false;
        dest = _ringPoint(p.x, p.y, 1.5);
        transit = { targetType: "portal", targetId: "town", label: "回城傳送陣（按E回城）" };
      }
    }
    if (transit)
      label = transit.label + "，" + goalDesc;
  } else if (tgt.targetType === "npc") {
    const _cands = S.map.props.filter((q) => q.kind === tgt.targetId && q.kind !== "portal" && q.kind !== "exit" && q.kind !== "town" && q.kind !== "lab");
    const p = tgt.npcName && _cands.find((q) => q.name && q.name.includes(tgt.npcName) || q.label && q.label.includes(tgt.npcName)) || _cands[0] || null;
    if (!p) {
      S.autoPath = null;
      S.bannerColor = "#ff5c5c";
      S.banner = "\uD83E\uDDED 目標NPC「" + (tgt.npcName || tgt.label || tgt.targetId) + "」遺失／未生成，已中止導航（不改指傳送門）";
      S.bannerT = 3;
      logMsg("system", "尋路中止：目標NPC未生成 " + tgt.targetId);
      return false;
    }
    targetProp = p;
    excludeKind = tgt.targetId;
    dest = _ringPoint(p.x, p.y, 1.4);
  } else if (tgt.targetType === "monster") {
    const alive = S.monsters.filter((m) => m.hp > 0 && tgt.ids.includes(m.cfg.id));
    if (!alive.length) {
      S.bannerColor = "#ff9a3d";
      S.banner = "\uD83E\uDDED 任務目標怪已清完，重新進出野外可刷新怪物";
      S.bannerT = 3;
      return false;
    }
    let bestM = alive[0], bestC = -1;
    for (const m of alive) {
      const c = alive.filter((o) => Math.hypot(o.x - m.x, o.y - m.y) <= 6).length;
      if (c > bestC || c === bestC && dist(S.player, m) < dist(S.player, bestM)) {
        bestC = c;
        bestM = m;
      }
    }
    targetMonster = alive.reduce((a, m) => dist(S.player, m) < dist(S.player, a) ? m : a, alive[0]);
    dest = _ringPoint(bestM.x, bestM.y, 2.6);
  } else if (tgt.targetType === "bossDoor") {
    S.bannerColor = null;
    S.banner = "\uD83E\uDDED 領主大門在迷宮深處，先前往迷宮入口";
    S.bannerT = 2.5;
    return false;
  }
  if (!dest)
    return false;
  if (transit) {
    if (Math.hypot(dest.x - S.player.x, dest.y - S.player.y) < 0.9) {
      S.bannerColor = "#ffd76a";
      S.banner = "\uD83E\uDDED 已抵達中繼點：" + label + "（尚未抵達任務目標）";
      S.bannerT = 3;
      return true;
    }
  } else if (targetProp) {
    if (dist(S.player, targetProp) <= 1.6) {
      S.bannerColor = "#3ddc5a";
      S.banner = "\uD83E\uDDED 已在任務目標附近：" + label + "（按E對話）";
      S.bannerT = 2.5;
      return true;
    }
  } else if (targetMonster) {
    if (dist(S.player, targetMonster) <= 2.6) {
      S.bannerColor = "#3ddc5a";
      S.banner = "\uD83E\uDDED 已在任務目標附近：" + label;
      S.bannerT = 2.5;
      return true;
    }
  }
  const path = findPathAStar(S.player.x, S.player.y, dest.x, dest.y, excludeKind);
  if (!path || !path.length) {
    S.bannerColor = "#ff5c5c";
    S.banner = "\uD83E\uDDED 找不到可達路徑，請手動移動一段再試";
    S.bannerT = 2.5;
    return false;
  }
  S.autoPath = {
    path,
    i: 0,
    label,
    dest,
    excludeKind,
    stuckT: 0,
    lastX: S.player.x,
    lastY: S.player.y,
    replans: 0,
    targetType: tgt.targetType,
    targetId: tgt.targetId,
    floorId: tgt.floorId,
    isTransit: !!transit,
    transitLabel: transit ? transit.label : null
  };
  S.bannerColor = "#ffd76a";
  S.banner = "\uD83E\uDDED 自動尋路前往：" + label + "（WASD/搖桿可中斷）";
  S.bannerT = 2.5;
  logMsg("system", "自動尋路：" + label);
  return true;
}
function updateAutoPath(dt) {
  const ap = S.autoPath;
  if (!ap)
    return false;
  if (S.player.dead || S.paused) {
    S.autoPath = null;
    return false;
  }
  const wp = ap.path[ap.i];
  if (!wp) {
    S.autoPath = null;
    return false;
  }
  const dx = wp.x - S.player.x, dy = wp.y - S.player.y, d = Math.hypot(dx, dy);
  if (d < (ap.i >= ap.path.length - 1 ? 0.12 : 0.28)) {
    ap.i++;
    if (ap.i >= ap.path.length) {
      S.autoPath = null;
      if (!ap.isTransit && ap.targetType === "npc") {
        const _p = (S.map.props || []).find((q) => q.kind === ap.targetId && q.kind !== "portal");
        if (!_p || dist(S.player, _p) > 2.2) {
          S.bannerColor = "#ff5c5c";
          S.banner = "\uD83E\uDDED 目標NPC「" + ap.label + "」遺失／未在附近，已中止導航（不改指傳送門）";
          S.bannerT = 3;
          logMsg("system", "尋路抵達複核失敗：" + ap.targetId);
          return true;
        }
      }
      S.bannerColor = "#3ddc5a";
      S.banner = (ap.isTransit ? "\uD83E\uDDED 已抵達中繼點：" : "\uD83E\uDDED 已抵達任務目標：") + ap.label + (ap.isTransit ? "（尚未抵達任務目標）" : "");
      S.bannerT = 2.5;
      logMsg("system", "自動尋路抵達：" + ap.label);
      return true;
    }
    return true;
  }
  const sp = getComputedStats().moveSpeed * (S.player.scene === "TOWN" ? 2 : 1);
  S.player.face = Math.atan2(dy, dx);
  moveEntity(S.player, dx / d * Math.min(d, sp * dt), dy / d * Math.min(d, sp * dt));
  ap.stuckT += dt;
  if (ap.stuckT > 2.5) {
    const moved = Math.hypot(S.player.x - ap.lastX, S.player.y - ap.lastY);
    ap.stuckT = 0;
    ap.lastX = S.player.x;
    ap.lastY = S.player.y;
    if (moved < 0.15) {
      if (ap.replans < 1) {
        ap.replans++;
        const p2 = findPathAStar(S.player.x, S.player.y, ap.dest.x, ap.dest.y, ap.excludeKind);
        if (p2 && p2.length) {
          ap.path = p2;
          ap.i = 0;
          return true;
        }
      }
      S.autoPath = null;
      S.bannerColor = "#ff9a3d";
      S.banner = "\uD83E\uDDED 自動尋路受阻已停止，請手動移動";
      S.bannerT = 2.5;
      return false;
    }
  }
  return true;
}
function questTarget(q) {
  const st = S.player.mainQuests[q.floor];
  const mk = (id, scene, mark) => ({ targetType: "npc", targetId: id, kind: id, scene, floorId: q.floor, floor: q.floor, mark });
  if (st.state === "available")
    return mk(q.npcKind, q.scene, "!");
  if (st.state === "ready")
    return mk(q.returnKind || q.npcKind, q.returnScene || q.scene, "★");
  if (st.state === "active") {
    const s = currentStep(q);
    if (s) {
      const talkObj = s.objectives.find((o) => o.type === "TALK_TO_NPC");
      const id = s.npcKind || talkObj && talkObj.npcKind;
      if (id)
        return mk(id, s.scene || talkObj && talkObj.scene, "?");
    }
  }
  return null;
}
function updateQuestMarkers() {
  if (!S.map || !S.map.props)
    return;
  ensureQuestState();
  ensureStoryState();
  const _tut = tutorialQ0Step();
  if (_tut) {
    const here = S.player.floor === 1 && S.player.scene === "TOWN";
    for (const p of S.map.props)
      p.questMark = here && p.kind === _tut.kind && p.kind !== "portal" ? "!" : null;
    S.guideTargetKind = here ? _tut.kind : null;
    return null;
  }
  const q = currentQuest();
  const tgt = q ? questTarget(q) : null;
  for (const p of S.map.props) {
    p.questMark = null;
    if (tgt && p.kind !== "portal" && p.kind === tgt.targetId && S.player.scene === tgt.scene && S.player.floor === tgt.floorId)
      p.questMark = tgt.mark;
    else if (findStoryScriptForProp(p))
      p.questMark = "✦";
  }
  S.guideTargetKind = tgt && S.player.floor === tgt.floorId && S.player.scene === tgt.scene ? tgt.targetId : null;
  return q;
}
function claimQuestReward(q) {
  const st = S.player.mainQuests[q.floor];
  if (st.state === "done" || st.rewarded || st._claiming)
    return false;
  st._claiming = true;
  st.rewarded = true;
  st.state = "done";
  SoundSynth.playLevelUp();
  st.step = questSteps(q).length;
  const _mainRewardCol = questRewardCol(q);
  S.player.col += _mainRewardCol;
  logMsg("system", "主線獎勵：" + _mainRewardCol + " Col");
  if (q.rewardChar)
    unlockChar(q.rewardChar, "主線《" + q.title + "》完成");
  if (q.rewardItem)
    grantQuestRewardItem(q.rewardItem, "主線《" + q.title + "》");
  if (q.rewardFlag === "dualBlades")
    S.player.dualBlades = true;
  if (q.rewardFlag === "argoIntel")
    S.player.argoUnlocked = true;
  if (q.rewardFlag === "heroTitle") {
    S.player.title = "前線攻略組英雄";
    S.player.cleared = true;
    S.sakuraRainT = Math.max(S.sakuraRainT, 8);
  }
  if (q.rewardFlag === "elucidatorPlus20") {
    S.player.elucidatorPlus20 = true;
    if (!(S.player.bag.WPN_ELUCIDATOR > 0 || S.player.equip.WEAPON === "WPN_ELUCIDATOR"))
      addItem("WPN_ELUCIDATOR", 1);
    logMsg("system", "神劍《逐暗者》完成，強化上限開放至 +20");
  }
  if (q.rewardFlag === "starburst16") {
    S.player.starburst16 = true;
    S.player.dualBlades = true;
    logMsg("system", "黑衣劍士覺醒《星爆氣流斬（16連斬完全體）》");
  }
  if (q.rewardFlag === "liberatorTitle") {
    S.player.title = "艾恩葛朗特解放者";
    S.player.cleared = true;
    S.player.endingSeen = true;
    S.sakuraRainT = Math.max(S.sakuraRainT, 12);
    showPanel('<h2>\uD83C\uDF38 通關結局</h2><p>紅袍神秘人再度現身，微笑著宣告：</p><p>「恭喜你們，攻略者。艾恩葛朗特——解放了。世界，恢復和平。」</p><p>全城煙火與櫻花雨中，你獲得稱號《艾恩葛朗特解放者》！</p><button data-close="1">迎接和平的世界</button>');
    { const _dc1046 = document.querySelector("[data-close]"); if (_dc1046) _dc1046.onclick = closePanel; } /* 10-4-6 B5：空值守門，pageerror=0 */
  }
  if (q.floor === 3 && !ensureTeamState()) {
    S.player.teamUnlocked = true;
    logMsg("system", "F3 黑貓團後組隊/Switch 開放");
  }
  st.chapterId = null;
  delete st._claiming;
  updateQuestMarkers();
  updatePatch6UI();
  save(true);
  return true;
}
function _questExtra(p) {
  return p.kind === "squad" ? [{ label: "\uD83D\uDC65 開啟小隊編制所", fn: () => openSquad() }] : p.kind === "argo" ? [{ label: "\uD83D\uDDDE️ 阿爾戈情報委託", fn: () => openArgoIntel() }] : p.kind === "shopItem" ? [{ label: "\uD83D\uDED2 開啟道具商店", fn: () => openItemShop("buy") }] : p.kind === "shopEquip" ? [{ label: "⚔️ 開啟武具商店", fn: () => openEquipShop("buy") }] : p.kind === "forge" ? [{ label: "\uD83D\uDD28 開啟鍛造工坊", fn: () => openForge("upgrade") }] : [];
}
function questInteract(p) {
  ensureQuestState();
  const q = currentQuest();
  if (!q)
    return false;
  if (S.player.floor !== q.floor)
    return false;
  const st = S.player.mainQuests[q.floor];
  const extra = _questExtra(p);
  if (st.state === "available" && p.kind === q.npcKind && S.player.scene === q.scene) {
    const lines = q.acceptLines && q.acceptLines.length ? q.acceptLines : [q.npcName + "：「" + q.accept + "」"];
    lines.forEach((l) => logMsg("npc", l));
    openStoryModal("【主線】《" + q.title + "》", lines.join("<br>") + "<br><br>故事流程：" + questSteps(q).map((s) => "【" + s.title + "】").join(" ➔ ") + "<br>獎勵：" + questRewardCol(q) + " Col、" + q.rewardNote, [{ label: "✨ 接取任務", fn: () => {
      st.state = "active";
      st.step = 0;
      syncQuestProgress(q, false);
      updateQuestMarkers();
      updatePatch6UI();
      save(true);
      const s = currentStep(q);
      S.bannerColor = null;
      S.banner = "【主線接取】《" + q.title + "》" + (s ? " 步驟 1/" + questSteps(q).length + "【" + s.title + "】" + s.label : "（可直接回報）");
      S.bannerT = 4;
      logMsg("system", "接取主線《" + q.title + "》");
    } }, ...extra], p.kind, { lines, commission: { name: "第 " + q.floor + " 層主線《" + q.title + "》（" + questSteps(q).length + " 章）", objective: questSteps(q).map((s) => "【" + s.title + "】").join(" ➔ "), reward: questRewardCol(q) + " Col、" + q.rewardNote } });
    return true;
  }
  if (st.state === "active") {
    const s = currentStep(q);
    if (s && s.type === "TALK_TO_NPC" && p.kind === s.npcKind && S.player.scene === s.scene) {
      const lines = s.dialogue && s.dialogue.length ? s.dialogue : [s.npcName + "：「……」"];
      lines.forEach((l) => logMsg("npc", l));
      openStoryModal("【主線對話】《" + s.title + "》", lines.join("<br>"), [{ label: "\uD83D\uDCAC 完成對話，推進劇情", fn: () => {
        st.counts[st.step + ":0"] = 1;
        syncQuestProgress(q, true);
        updateQuestMarkers();
        updatePatch6UI();
        save(true);
      } }, ...extra], p.kind, { lines });
      return true;
    }
    if (s && s.npcKind && p.kind === s.npcKind && S.player.scene === s.scene) {
      openStoryModal("【主線進行中】《" + s.title + "》", (s.npcName || q.npcName) + "：「任務還沒完成喔——" + questStepText(q) + "」", [{ label: "知道了，繼續攻略", fn: () => {} }, ...extra], p.kind);
      return true;
    }
    if (p.kind === q.npcKind && S.player.scene === q.scene) {
      openStoryModal("【主線進行中】《" + q.title + "》", q.npcName + "：「任務還沒完成喔——目前進度：" + questStepText(q) + "」", [{ label: "知道了，繼續攻略", fn: () => {} }, ...extra], p.kind);
      return true;
    }
    return false;
  }
  if (st.state === "ready" && p.kind === (q.returnKind || q.npcKind) && S.player.scene === (q.returnScene || q.scene)) {
    const lines = q.completeLines && q.completeLines.length ? q.completeLines : [q.npcName + "：「" + q.complete + "」"];
    lines.forEach((l) => logMsg("npc", l));
    openStoryModal("【主線完成】《" + q.title + "》", lines.join("<br>") + "<br><br>獎勵：" + questRewardCol(q) + " Col、" + q.rewardNote, [{ label: "\uD83C\uDF81 完成並領獎", fn: () => {
      if (claimQuestReward(q)) {
        S.bannerColor = "#ffd76a";
        S.banner = "【主線完成】《" + q.title + "》獎勵已入帳！";
        S.bannerT = 4;
      }
    } }, ...extra], p.kind, { lines, commission: { name: "第 " + q.floor + " 層主線《" + q.title + "》結算", objective: "目標已達成，向 " + (q.returnName || q.npcName) + " 回報", reward: questRewardCol(q) + " Col、" + q.rewardNote } });
    return true;
  }
  return false;
}
function _gmFillStep(q, si) {
  const st = S.player.mainQuests[q.floor];
  const s = questSteps(q)[si];
  if (!s)
    return;
  s.objectives.forEach((o, oi) => {
    if (o.type === "TALK_TO_NPC")
      st.counts[si + ":" + oi] = 1;
    else if (o.type === "kill" || o.type === "upgrade")
      st.counts[si + ":" + oi] = o.n;
    else if (o.type === "collect" && (S.player.bag[o.id] || 0) < o.n)
      addItem(o.id, o.n - (S.player.bag[o.id] || 0));
    else if (o.type === "boss") {
      S.player.bossCleared = S.player.bossCleared || {};
      S.player.bossCleared[o.floor] = true;
      S.player.unlocked = Math.max(S.player.unlocked, Math.min(CONFIG.MAX_FLOOR, o.floor + 1));
    }
  });
}
function gmAdvanceQuestStep() {
  ensureQuestState();
  const q = currentQuest();
  if (!q) {
    S.bannerColor = null;
    S.banner = "主線已全數完成";
    S.bannerT = 3;
    return false;
  }
  const st = S.player.mainQuests[q.floor];
  if (st.state === "available") {
    st.state = "active";
    st.step = 0;
    syncQuestProgress(q, false);
    S.bannerColor = "#ffd76a";
    S.banner = "⏭ 接取主線《" + q.title + "》";
    S.bannerT = 3.5;
  } else if (st.state === "active") {
    const s = currentStep(q);
    _gmFillStep(q, st.step);
    if (s && s.type === "BOSS")
      syncQuestProgress(q, true);
    else
      syncQuestProgress(q, true);
    S.bannerColor = "#ffd76a";
    S.banner = "⏭ 推進主線《" + q.title + "》" + (st.state === "ready" ? "（可回報結算）" : " 步驟 " + (st.step + 1) + "/" + questSteps(q).length);
    S.bannerT = 3.5;
  } else if (st.state === "ready") {
    claimQuestReward(q);
    S.bannerColor = "#ffd76a";
    S.banner = "⏭ 結算主線《" + q.title + "》獎勵已入帳";
    S.bannerT = 3.5;
  }
  logMsg("system", "GM 推進主線《" + q.title + "》至 " + st.state + " step " + st.step);
  updateQuestMarkers();
  updatePatch6UI();
  save(true);
  return true;
}
function gmCompleteQuest() {
  ensureQuestState();
  const q = currentQuest();
  if (!q) {
    S.bannerColor = null;
    S.banner = "主線已全數完成";
    S.bannerT = 3;
    return false;
  }
  const st = S.player.mainQuests[q.floor];
  questSteps(q).forEach((s, si) => _gmFillStep(q, si));
  st.step = questSteps(q).length;
  st.state = "ready";
  const ok = claimQuestReward(q);
  S.bannerColor = "#ffd76a";
  S.banner = "⏩ 一鍵完成主線《" + q.title + "》";
  S.bannerT = 4;
  logMsg("system", "GM 一鍵完成主線《" + q.title + "》");
  return ok;
}
function ensureTutorialQ0() {
  const p = S.player;
  if (!p)
    return null;
  if (!p.tutorialQ0 || typeof p.tutorialQ0 !== "object") {
    const veteran = p.hasSeenIntro || p.hasSeenGuide || p.level > 1 || (p.kills || 0) > 0 || p.floor > 1 || p.bossCleared && Object.keys(p.bossCleared).length;
    p.tutorialQ0 = { step: veteran ? 4 : 0, done: !!veteran, skipped: false, rewarded: veteran ? { start: true, equip: true, forge: true } : {}, talked: {} };
  }
  p.tutorialQ0.rewarded = p.tutorialQ0.rewarded || {};
  p.tutorialQ0.talked = p.tutorialQ0.talked || {};
  return p.tutorialQ0;
}
function tutorialQ0Step() {
  const t = ensureTutorialQ0();
  return !t || t.done || t.step >= 4 ? null : TUTORIAL_Q0.steps[t.step];
}
function tutorialQ0Text() {
  const s = tutorialQ0Step();
  return s ? "【新手教學 " + s.id + "】《" + s.title + "》" + s.label : null;
}
function _tutBanner(txt) {
  S.bannerColor = "#ffd76a";
  S.banner = txt;
  S.bannerT = 4;
  logMsg("system", txt);
}
function startTutorialQ0() {
  const t = ensureTutorialQ0();
  if (!t || t.done)
    return false;
  if (!t.rewarded.start) {
    t.rewarded.start = true;
    S.player.col += TUTORIAL_Q0.startCol;
    logMsg("system", "系統贈送啟動資金 " + TUTORIAL_Q0.startCol + " Col");
  }
  S.guideTargetKind = TUTORIAL_Q0.steps[t.step].kind;
  const skip = document.getElementById("guideSkip");
  if (skip) {
    skip.hidden = false;
    skip.textContent = "⏭️ 跳過教學";
  }
  _tutBanner("【新手教學 Q0_1】《補給的準備》找道具商．希爾薇購買 1 瓶初級回復藥水");
  updateQuestMarkers();
  updatePatch6UI();
  save(true);
  return true;
}
function _tutAdvance() {
  const t = ensureTutorialQ0();
  t.step++;
  if (t.step >= 4) {
    t.done = true;
    S.guideTargetKind = null;
    const sk = document.getElementById("guideSkip");
    if (sk)
      sk.hidden = true;
    _tutBanner("【新手教學完成】前往找攻略組情報官接取第 1 層主線 Q1_1");
  } else {
    S.guideTargetKind = TUTORIAL_Q0.steps[t.step].kind;
    const s = TUTORIAL_Q0.steps[t.step];
    _tutBanner("【新手教學 " + s.id + "】《" + s.title + "》" + s.label);
  }
  updateQuestMarkers();
  updatePatch6UI();
  save(true);
  return true;
}
function tutorialOnBuy(id) {
  const t = ensureTutorialQ0();
  if (!t || t.done || t.step !== 0 || id !== "POTION_HP_SMALL")
    return false;
  logMsg("system", "Q0_1 完成：已親手購買初級回復藥水");
  return _tutAdvance();
}
function tutorialOnEquip() {
  const t = ensureTutorialQ0();
  if (!t || t.done || t.step !== 1)
    return false;
  if (S.player.equip.WEAPON === "WPN_STEEL_SWORD" && S.player.equip.ARMOR === "ARMOR_CLOTH_TUNIC") {
    logMsg("system", "Q0_2 完成：新手布衣與精鋼長劍已穿戴");
    return _tutAdvance();
  }
  return false;
}
function tutorialOnUpgrade() {
  const t = ensureTutorialQ0();
  if (!t || t.done || t.step !== 2)
    return false;
  if (weaponUpgradeLv() >= 1) {
    logMsg("system", "Q0_3 完成：武器已強化至 +" + weaponUpgradeLv());
    return _tutAdvance();
  }
  return false;
}
function tutorialBankruptcyGuard() {
  const t = ensureTutorialQ0();
  if (!t || t.done)
    return 0;
  let granted = 0;
  if (t.step === 0) {
    const price = ITEM_CONFIG.POTION_HP_SMALL.price;
    if (S.player.col < price) {
      granted = price - S.player.col;
      S.player.col += granted;
      logMsg("system", "【教學保底】希爾薇先賒你 " + granted + " Col，買藥水的錢湊齊了");
    }
  }
  if (t.step === 2 && weaponUpgradeLv() < 1) {
    const cost = UPGRADE_CONFIG.tiers[0].colCost;
    if (S.player.col < cost) {
      granted = cost - S.player.col;
      S.player.col += granted;
      logMsg("system", "【教學保底】克勞德免除差額 " + granted + " Col，強化費用湊齊了");
    }
    if ((S.player.bag.BOAR_TUSK || 0) < UPGRADE_CONFIG.tiers[0].matCount && t.rewarded.forge) {
      addItem("BOAR_TUSK", UPGRADE_CONFIG.tiers[0].matCount - (S.player.bag.BOAR_TUSK || 0));
      logMsg("system", "【教學保底】克勞德補上野豬獠牙，材料湊齊了");
    }
  }
  if (granted)
    save(true);
  return granted;
}
function tutorialInteract(p) {
  const t = ensureTutorialQ0();
  if (!t || t.done)
    return false;
  const s = TUTORIAL_Q0.steps[t.step];
  if (!s || p.kind !== s.kind)
    return false;
  tutorialBankruptcyGuard();
  if (t.step === 0) {
    openStoryModal("【新手教學 Q0_1】《補給的準備》", "希爾薇：「還沒買到『初級回復藥水』嗎？點擊下方按鈕打開補給站選購一瓶吧！（持有 " + S.player.col + " Col）」", [{ label: "✨ 接取任務", fn: () => openItemShop("buy") }], "shopItem", { commission: { name: "Q0_1【補給的準備】", objective: "親手購買 1 瓶「初級回復藥水」", reward: "啟動資金 200 Col（已發放）" } });
    return true;
  }
  if (t.step === 1) {
    if (!t.rewarded.equip) {
      t.rewarded.equip = true;
      t.talked.equip = true;
      addItem("ARMOR_CLOTH_TUNIC", 1);
      addItem("WPN_STEEL_SWORD", 1);
      save(true);
    }
    openStoryModal("【新手教學 Q0_2】《武裝的整備》", "巴爾特：「新手布衣和精鋼長劍都給你了——打開雙人裝備（G鍵），點隊長的武器與防具格，把兩件裝備親手穿戴上去，別光著身子出城！」", [{ label: "✨ 接取任務", fn: () => {
      if (typeof window !== "undefined" && window.__openEquip)
        window.__openEquip();
    } }], "shopEquip", { commission: { name: "Q0_2【武裝的整備】", objective: "打開雙人裝備（G）穿戴新手布衣與精鋼長劍", reward: "新手布衣＋精鋼長劍（已贈送）" } });
    return true;
  }
  if (t.step === 2) {
    if (!t.rewarded.forge) {
      t.rewarded.forge = true;
      t.talked.forge = true;
      addItem("BOAR_TUSK", 2);
      S.player.col += TUTORIAL_Q0.forgeCol;
      save(true);
      tutorialBankruptcyGuard();
    }
    openStoryModal("【新手教學 Q0_3】《鍛造的奧秘》", "克勞德：「野豬獠牙和 Col 都齊了——打開鐵匠鋪，親手把武器強化到 +1，敲一次你就懂了！（持有 " + S.player.col + " Col）」", [{ label: "✨ 接取任務", fn: () => openForge("upgrade") }], "forge", { commission: { name: "Q0_3【鍛造的奧秘】", objective: "親手將武器強化至 +1", reward: "野豬獠牙 x2＋150 Col（已贈送）" } });
    return true;
  }
  if (t.step === 3) {
    openStoryModal("【新手教學 Q0_4】《踏上攻略之路》", "情報官：「補給、武裝、鍛造——你已經是個合格的攻略者了。第 1 層主線 Q1_1，正式交給你！」", [{ label: "\uD83C\uDF81 完成並領獎", fn: () => {
      _tutAdvance();
    } }], "squad", { commission: { name: "Q0_4【踏上攻略之路】", objective: "向攻略組情報官報到，正式接取第 1 層主線 Q1_1", reward: "新手教學完成，開啟主線" } });
    return true;
  }
  return false;
}
function skipTutorialQ0() {
  const t = ensureTutorialQ0();
  if (!t || t.done)
    return false;
  if (!t.rewarded.start) {
    t.rewarded.start = true;
    S.player.col += TUTORIAL_Q0.startCol;
  }
  if (!t.rewarded.equip) {
    t.rewarded.equip = true;
    if (S.player.equip.WEAPON !== "WPN_STEEL_SWORD" && !(S.player.bag.WPN_STEEL_SWORD > 0))
      addItem("WPN_STEEL_SWORD", 1);
    if (S.player.equip.ARMOR !== "ARMOR_CLOTH_TUNIC" && !(S.player.bag.ARMOR_CLOTH_TUNIC > 0))
      addItem("ARMOR_CLOTH_TUNIC", 1);
  }
  if (!t.rewarded.forge) {
    t.rewarded.forge = true;
    addItem("BOAR_TUSK", 2);
    S.player.col += TUTORIAL_Q0.forgeCol;
  }
  if ((S.player.bag.POTION_HP_SMALL || 0) < 1)
    addItem("POTION_HP_SMALL", 1);
  t.step = 4;
  t.done = true;
  t.skipped = true;
  S.guideTargetKind = null;
  if (S.map && S.map.props)
    for (const p of S.map.props)
      p.questMark = null;
  const sk = document.getElementById("guideSkip");
  if (sk)
    sk.hidden = true;
  _tutBanner("已跳過教學，全套新手獎勵已發放——找攻略組情報官接取 Q1_1");
  updateQuestMarkers();
  updatePatch6UI();
  save(true);
  return true;
}
function ensureStoryState() {
  const p = S.player;
  if (!p)
    return null;
  p.storyReadFlags = p.storyReadFlags && typeof p.storyReadFlags === "object" && !Array.isArray(p.storyReadFlags) ? p.storyReadFlags : {};
  p.storyFlags = p.storyFlags && typeof p.storyFlags === "object" && !Array.isArray(p.storyFlags) ? p.storyFlags : {};
  for (const k of Object.keys(p.storyReadFlags))
    if (!STORY_SCRIPTS.some((s) => s.id === k))
      delete p.storyReadFlags[k];
  return p;
}
function _storyFlagOn(f) {
  ensureStoryState();
  return !!(S.player.storyFlags[f] || S.player[f]);
}
function storyScriptAvailable(s, p) {
  if (!s || !S.player)
    return false;
  ensureStoryState();
  if (S.player.storyReadFlags[s.id])
    return false;
  const tr = s.trigger;
  if (p) {
    if (p.kind !== tr.targetId || p.kind === "portal")
      return false;
    if (tr.notProxy && p.proxy)
      return false;
  }
  if (tr.floorMode === "min") {
    if (S.player.floor < tr.floorId)
      return false;
  } else if (S.player.floor !== tr.floorId)
    return false;
  if (tr.scene && S.player.scene !== tr.scene)
    return false;
  if (tr.requireBoss && !(S.player.bossCleared && S.player.bossCleared[tr.requireBoss]))
    return false;
  for (const f of tr.requireFlags || [])
    if (!_storyFlagOn(f))
      return false;
  if (tr.requirePartner && !(S.player.leaderId === tr.requirePartner || S.player.partnerId === tr.requirePartner || (S.player.unlockedChars || []).includes(tr.requirePartner)))
    return false;
  if (tr.requireUnlocked && !(S.player.unlockedChars || []).includes(tr.requireUnlocked))
    return false;
  return true;
}
function findStoryScriptForProp(p) {
  if (!p || p.kind === "portal")
    return null;
  return STORY_SCRIPTS.find((s) => storyScriptAvailable(s, p)) || null;
}
function storyReadCount() {
  ensureStoryState();
  return Object.keys(S.player.storyReadFlags).length;
}
function _finishStoryScript(s, extraFlags) {
  ensureStoryState();
  S.player.storyReadFlags[s.id] = true;
  for (const f of s.setFlags || [])
    S.player.storyFlags[f] = true;
  for (const f of extraFlags || [])
    if (f)
      S.player.storyFlags[f] = true;
  logMsg("system", "劇情《" + s.title + "》已完成（" + storyReadCount() + "/" + STORY_SCRIPTS.length + "）");
  updateQuestMarkers();
  updatePatch6UI();
  save(true);
  return true;
}
function playStoryScript(id, p) {
  const s = STORY_SCRIPTS.find((x) => x.id === id);
  if (!s)
    return false;
  if (S.gateWarnOpen)
    return false;
  if (p && !storyScriptAvailable(s, p))
    return false;
  if (!p && S.player.storyReadFlags[s.id])
    return false;
  const title = "\uD83D\uDCD6【劇情】《" + s.title + "》";
  if (s.choice) {
    const buttons = s.choice.options.map((o) => ({ label: o.label, fn: () => {
      openStoryModal(title, (o.reply || []).join("<br>"), [{ label: "完成劇情", fn: () => _finishStoryScript(s, [o.setFlag]) }], s.speaker, { lines: o.reply || [] });
    } }));
    openStoryModal(title, s.lines.concat([s.choice.prompt]).join("<br>"), buttons, s.speaker, { lines: s.lines.concat([s.choice.prompt]) });
  } else {
    openStoryModal(title, s.lines.join("<br>"), [{ label: "完成劇情", fn: () => _finishStoryScript(s) }], s.speaker, { lines: s.lines });
  }
  return true;
}
function tryStoryScript(p) {
  if (S.gateWarnOpen)
    return false;
  const s = findStoryScriptForProp(p);
  return s ? playStoryScript(s.id, p) : false;
}
function ensureEquipSlots(p) {
  if (!p)
    return p;
  const eq = p.equip || p;
  for (const sl of ["WEAPON", "OFFHAND", "HELM", "ARMOR", "GLOVES", "BOOTS"])
    if (!(sl in eq))
      eq[sl] = null;
  if (p.upgrades)
    for (const sl of ["WEAPON", "OFFHAND", "HELM", "ARMOR", "GLOVES", "BOOTS"])
      delete p.upgrades[sl];
  return p;
}
function forgeEquipOf(who) {
  if (!S.player)
    return null;
  if (who === "partner") {
    if (!S.player.partnerId)
      return null;
    ensureCharStates();
    const cs = S.player.charStates[S.player.partnerId];
    if (!cs.equip)
      cs.equip = { WEAPON: null, ARMOR: null, ACCESSORY: null };
    ensureEquipSlots(cs.equip);
    return cs.equip;
  }
  ensureEquipSlots(S.player);
  return S.player.equip;
}
function forgeMaxLv(slot, id) {
  return slot === "WEAPON" ? weaponMaxUpgradeLv(id) : RARITY_TIERS[rarityOfItem(id)].maxUpgrade;
}
function forgeUpgradeSlot(who, slot, useProtect, rand) {
  const eq = forgeEquipOf(who);
  if (!eq)
    return { ok: false, reason: "no-char" };
  const id = eq[slot];
  if (!id)
    return { ok: false, reason: "empty-slot" };
  S.player.upgrades = S.player.upgrades || {};
  const lv = getUpgradeLv(who, slot, id), max = forgeMaxLv(slot, id);
  if (lv >= max)
    return { ok: false, reason: "max", lv, max, itemId: id };
  const tier = forgeTierFor(id, lv + 1);
  if (!tier)
    return { ok: false, reason: "max", lv, max, itemId: id };
  if (S.player.col < tier.colCost)
    return { ok: false, reason: "col", lv, itemId: id, need: tier.colCost, have: S.player.col };
  if ((S.player.bag[tier.reqMat] || 0) < tier.matCount)
    return { ok: false, reason: "mat", lv, itemId: id, need: tier.matCount, have: S.player.bag[tier.reqMat] || 0, matId: tier.reqMat };
  if (useProtect && (S.player.bag.PROTECT_STONE || 0) + (S.player.bag.MAT_REFORGE_EMBRYO || 0) <= 0)
    return { ok: false, reason: "protect", lv, itemId: id };
  S.player.col -= tier.colCost;
  addItem(tier.reqMat, -tier.matCount);
  const r = rand == null ? Math.random() : rand;
  let success = false, down = false, protectUsed = false;
  if (r < tier.successRate) {
    success = true;
    setUpgradeLv(who, slot, id, lv + 1);
    S.banner = "強化成功！" + ITEM_CONFIG[id].name + " +" + (lv + 1);
  } else if (useProtect && !tier.noDowngrade) {
    const _protectId = (S.player.bag.PROTECT_STONE || 0) > 0 ? "PROTECT_STONE" : "MAT_REFORGE_EMBRYO";
    addItem(_protectId, -1);
    protectUsed = true;
    S.banner = "強化失敗，" + ITEM_CONFIG[_protectId].name + "抵銷降級（維持 +" + lv + "）";
  } else if (tier.noDowngrade) {
    S.banner = "強化失敗，維持 +" + lv + "（高階不降級" + (useProtect ? "，保護石未消耗" : "") + "）";
  } else if (lv > 0) {
    setUpgradeLv(who, slot, id, lv - 1);
    down = true;
    S.banner = "強化失敗，降至 +" + (lv - 1);
  } else
    S.banner = "強化失敗，維持 +0";
  S.bannerColor = null;
  S.bannerT = 3;
  if (typeof window !== "undefined")
    window._forgeMsg = S.banner;
  questOnUpgrade();
  tutorialOnUpgrade();
  syncCharState();
  save(true);
  if (typeof localStorage !== "undefined" && localStorage.getItem("sao_manual_save_v1"))
    save(true, true);
  achEvent("forge", { down: down, protectUsed: protectUsed, lv: getUpgradeLv(who, slot, id), max: max });
  return { ok: true, success, down, protectUsed, lv: getUpgradeLv(who, slot, id), max, itemId: id, slot, who, matId: tier.reqMat, matCount: tier.matCount, colCost: tier.colCost };
}

export { vfxForSkill, spawnSkillVfx, weaponGlowColor, weaponMaxUpgradeLv, updateVfx, weaponType, leader, equipOfChar, signatureActive, activeSignatures, skillDamageMult, equipPower, isUpgradeEquip, itemDesc, healFullParty, bossReqLevel, partnerMaxHp, ensureTeamState, TEAM_LOCK_TEXT, unlockChar, syncPartner, ensureCharStates, syncCharState, _preferredWeaponId, trySwitch, tryUlt, partnerPathStep, updatePartner, partnerInTelegraph, damagePartner, newPlayer, weaponUpgradeLv, getComputedStats, maxHp, playerAtk, critRate, playerDef, addItem, gainExp, FLOATER_1043, floaterKind1043, floaterEvict1043, floater, outFloater1043, hurtFloater1043, healFloater1043, makeMonster, genMaze, bfsReachable, mazeConnected, FIELD_OBSTACLE_104, _fieldReserved104, _fieldWater104, _sampleFieldPoint104, _fieldLayoutConnected104, genFieldLayout104, spawnFieldMonsters, revealFog, townDecor, fieldDecor, dungeonDecor, dungeonTraps, hitDummy, dummiesInArc, updateTraps, landmarkForFloor, enterScene, maybeSpawnLost, buyItem, sellItem, alchemy, salvageEquip, tryUpgrade, usePowerPotion, useAntidote, npcHasQuest, openFunctionalNpc, openBlackSwordsman, interact, pickupNearestDrop, ensureBondState, bondDone, openBondStory, sideQuestAvailable, ensureStoryLineState, storyLineAvailable, storyLineLockReason, openStoryLine, ensureMedalState, medalStatus, medalOnEliteKill, exchangeMedal, ensureSideState, openSideQuest, ensureArgoState, argoStages, argoUnlocked, bossDropText, argoStageProgress, argoAcceptQuest, _argoUnlock, argoSync, argoOnKill, argoIntelText, argoPanelHeadHtml, buyArgoIntel, openArgoIntel, rollBossDrops, pickPotionId, usePotion, useCrystal, damagePlayer, onPlayerDeath, finalizeDeath, respawnTown, spawnRabbit, killMonster, hitMonster, telegraphHit, updateMonster, tryDodge, trySprint, aimNearest, tryAttack, trySonic, trySkill2, updatePlayer, gmFullClear, toggleGodMode, gmKillAll, questSteps, currentStep, _stepObjDone, questObjectiveProgress, questObjectiveTarget, questStepText, questProgressText, syncQuestProgress, ensureQuestState, currentQuest, questBump, questOnKill, questOnUpgrade, questMonsterTargetIds, isQuestTargetMonster, questGuideTarget, _autoObstacle, autoWalkableCell, findPathAStar, cancelAutoPath, _ringPoint, startAutoPath, updateAutoPath, questTarget, updateQuestMarkers, claimQuestReward, _questExtra, questInteract, _gmFillStep, gmAdvanceQuestStep, gmCompleteQuest, ensureTutorialQ0, tutorialQ0Step, tutorialQ0Text, _tutBanner, startTutorialQ0, _tutAdvance, tutorialOnBuy, tutorialOnEquip, tutorialOnUpgrade, tutorialBankruptcyGuard, tutorialInteract, skipTutorialQ0, ensureStoryState, _storyFlagOn, storyScriptAvailable, findStoryScriptForProp, storyReadCount, _finishStoryScript, playStoryScript, tryStoryScript, ensureEquipSlots, forgeEquipOf, forgeMaxLv, forgeUpgradeSlot };
