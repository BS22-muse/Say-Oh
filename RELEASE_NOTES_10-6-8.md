# SAO-RPG 10-6-8 Release Notes

承 10-6-7，模組化架構不回退單檔（左邊空間 bundle 另產，新圖以 data URI 內嵌 bundle，舊 assets 同層）。

## 本版（董事長指令，2026-12-30 00:57，附 3 圖與去背尺寸規範）

> 10-6-8／半身合圖（黑底）左艾基爾型、右西莉卡；Sprite Sheet 1（3×3 綠幕）莉茲貝特／幸／結衣＋水棲魚人／沼澤巨蛙／詛咒幽靈／遺跡石像鬼／機關自爆人偶／紅名伏擊者；Sprite Sheet 2（3×3 綠幕、右下留空）燈籠鬼火／沙漠毒蠍／鬥技場角鬥士／冰霜狼群／雪原巨魔／腐化樹精／精靈重裝衛兵／妖刀武士。綠幕羽化／溢色抑制、全身小圖底邊對齊與縮放、輸出裁切預覽拼圖核對、再跑 smoke／CRC32。

- **半身立繪（黑底去背，嚴禁綠幕法）**：邊界連通近黑背景＋3px 亮度 alpha 羽化、邊緣黑底 unmultiply 防黑暈，保留深色衣物／髮色。左 `bust_agil`（艾基爾型，補主角團唯一缺半身）、右 `bust_silica`（西莉卡更新）。輸出透明 PNG＋同名 WebP runtime，畫布 **640×768**（判讀：沿用既有 5:6 對話／裝備容器與莉茲貝特／幸／結衣半身規格，不採正方形以免裁切／留白補償失效；頭部留空隙、下緣對齊）。接線 `ASSET_CONFIG.BUSTS.agil`、`DIALOGUE_PORTRAITS.AGIL_AXE.bust`、`CHAR_BUST_105.AGIL_AXE`、`HERO_BUST_KEYS_106.agil`（主角團圖關閉態不預載、開啟補載）、發言者別名；F6 艾基爾型對話／B 槽／裝備三欄同步補齊。
- **全身小圖（綠幕去背）**：Chroma Key（亮綠 core）＋3px 邊緣羽化／溢色抑制（despill 只作用邊緣帶，保留沼澤巨蛙／腐化樹精／精靈重裝衛兵本體綠色），封閉綠幕洞（手臂／武器／翅膀圍出的綠區）一併去除；連通元件依重心歸格裁切，武器尖端／翅膀／長矛不切。`sprite_lisbeth`／`sprite_sachi`／`sprite_yui` 專屬全身小圖（不再拿半身當小圖；結衣浮空微縮 target height 0.84），接 `ASSET_CONFIG.CHARS` 與 `DIALOGUE_PORTRAITS.*.src`，半身 bust 不變。
- **怪物小圖 F4–F10 缺圖 14 種全補**：`mob_fishman`（MERMAN 水棲魚人）、`mob_swamp_frog`（SWAMP_FROG 沼澤巨蛙）、`mob_cursed_ghost`（CURSED_GHOST 詛咒幽靈）、`mob_ruin_gargoyle`（GARGOYLE 遺跡石像鬼）、`mob_clockwork_puppet`（CLOCKWORK_DOLL 機關自爆人偶）、`mob_pk_ambusher`（RED_AMBUSHER 紅名伏擊者）、`mob_lantern_wisp`（LANTERN_WISP 燈籠鬼火）、`mob_desert_scorpion`（DESERT_SCORPION 沙漠毒蠍）、`mob_arena_gladiator`（GLADIATOR 鬥技場角鬥士）、`mob_frost_wolf`（FROST_WOLF 冰霜狼群）、`mob_snow_troll`（SNOW_TROLL 雪原巨魔）、`mob_corrupted_treant`（CORRUPTED_TREANT 腐化樹精）、`mob_elf_sentinel`（ELF_HEAVY_GUARD 精靈重裝衛兵）、`mob_cursed_samurai`（YOKAI_SAMURAI 妖刀武士）。接 `ASSET_CONFIG.MOBS`，專屬 Canvas 繪製退為載入失敗 fallback。
- **尺寸與底線**：全身小圖透明 PNG **384×384**、runtime WebP 256×256（同名，載入輕量；PNG 為母檔），所有角色／怪物以腳底／最低著地點對齊同一底部基準線（canvas y=380/384）。`ASSET_CONFIG.MOB_ART_1068` scale 倍率表（雪原巨魔／腐化樹精 1.12、沼澤巨蛙／遺跡石像鬼／冰霜狼群 1.08、沙漠毒蠍 1.05、詛咒幽靈／精靈重裝衛兵 1.02、機關自爆人偶 0.96、燈籠鬼火 0.92、其餘 1），不靠硬拉畫布比例。
- **預覽拼圖**：`assets/preview_10_6_8_contact_sheet.png`（19 張、棋盤底、紅底線、編號＋中文＋檔名），人工核對無張冠李戴、無缺角、無亮綠殘留（量化 residual bright green 0）。

## 數值

- 不改 10-3 核心數值、冷卻／倍率、BOSS_CONFIG；16 招式池凍結；鍵位（技能1=Y 技能2=R 奧義=T Switch=Q）、菱形蜂巢、搖桿、相機、白樣式長寬鎖、血條名字、名牌間距、小地圖三段（無三段開關列）、快捷列設定（key `sao_item_bar_1066`）、主角團圖預設程式繪圖（key `sao_hero_art_1061`）不改；不新增 F21+、不新增 shadowBlur（engine_core 47 與 10-6-7 相同）。
- 支線 NPC 9 位半身、巡邏隊長專屬半身、共用圖拆分（微笑棺木刺客／皇家近衛／F9 雙子第二張）本版未供圖、維持既有 fallback／共用，不在本版範圍。

## 成就 / 存檔

- CRC32 三條校驗不變（向量 cbf43926、往返、竄改拒收），舊存檔 parse ok、不壞檔；存檔 key 不改。

## 驗證

- DV：1280×800 與 402×874、模組版＋bundle 各一輪、真實座標點擊 LINK START／進入世界，溢位 0、pageerror／console 0、CRC32 三條，詳 DV_CHECKLIST_10_6_8.md。
- 20 桌面＋10 手機真引擎，詳 REPORT_30_PLAYERS_10_6_8.md（非真人實玩）。
- 未宣稱：GitHub 任何動作未做（DV／REPORT 不上 GitHub，binary 圖 connector 推不了）；Bs Company 未匯入；左邊空間未發布（待父層以 bundle 更新，bundle 已內嵌本版 19 張 runtime WebP，舊 assets 同層）；真機體感／FPS 未量（headless 數字僅供對照）。
