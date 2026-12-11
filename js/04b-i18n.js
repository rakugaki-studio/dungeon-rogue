// ── 英語への切りかえ（2026-12-10）────────────────────────────────
// ゲームのデータ（技・敵・道具の名前、ログ）は日本語のまま動かし、
// React.createElement に渡る「画面に出す文字」だけをここで英語に置きかえる。
// だからセーブデータやランキングは言語に関係なく同じ。
// 言語は localStorage "dungeonLang"（ja / en）。初めての人は端末の言語で決める。
// 文を足したら：まるごと一致は EXACT、文の一部としても使うものは FRAG に書く。
(function () {
  "use strict";
  var KEY = "dungeonLang";
  var lang = "ja";
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "ja" || saved === "en") lang = saved;
    else lang = /^ja\b/i.test(navigator.language || "ja") ? "ja" : "en";
  } catch (e) { }

  // 文字列まるごと一致したときだけ使う訳（文の一部では別の訳にしたいもの）
  var EXACT = {
    "ダンジョン": "DUNGEON",
    "ルーレットローグ": "ROULETTE ROGUE",
    "空": "Empty",
    "回復": "Heal",
    "吸収": "Drain",
    "反撃": "Counter",
    "ダメージ": "Damage",
    "防御": "Guard",
    "成長": "Growth",
    "：": ": ",
    "の": "'s ",
    "ターン": " turns",
    "（あと": " (",
    "T）": "T left)",
    "スコア ": "Score ",
    "スコア": "SCORE",
    "ない": "None",
    "足りない": "Not enough",
    "できない": "Can't"
  };

  // 文の一部としても置きかえる訳（長いものから先に当てる）
  var FRAG = {
    // 敵
    "スライム": "Slime", "小鬼": "Imp", "森ネズミ": "Forest Rat", "火の精": "Fire Sprite", "毒バチ": "Venom Bee",
    "石ころ兵": "Pebble Soldier", "盗賊見習い": "Thief Apprentice", "水の魔導士": "Water Mage", "牙狼": "Fang Wolf",
    "さまよう骨": "Wandering Bones", "眠りキノコ": "Sleep Shroom", "山賊": "Bandit", "鎧王ゴルドン": "Armor King Gordon",
    "毒沼の女王ベノミア": "Swamp Queen Venomia", "獣王ガルム": "Beast King Garm", "鎧ゴブリン": "Armored Goblin",
    "黒猫魔術師": "Black Cat Sorcerer", "毒牙トカゲ": "Venomfang Lizard", "ならず者": "Ruffian", "氷結術士": "Frost Caster",
    "鉄甲虫": "Iron Beetle", "雷の剣士": "Thunder Swordsman", "呪い人形": "Cursed Doll", "ブラッドバット": "Blood Bat",
    "双剣の亡霊": "Twin-Blade Wraith", "砂漠の魔人": "Desert Djinn", "深緑の守人": "Verdant Warden",
    "深紅の魔女メルヴィア": "Crimson Witch Melvia", "雷将ライゼン": "Thunder General Raizen", "鉄巨人バルガス": "Iron Giant Bargas",
    "黒騎士": "Black Knight", "炎獣": "Flame Beast", "影の暗殺者": "Shadow Assassin", "古代ゴーレム": "Ancient Golem",
    "深淵の魔女": "Abyss Witch", "呪装剣士": "Cursed Swordsman", "白銀竜": "Silver Dragon", "魂喰らい": "Soul Eater",
    "狂戦士": "Berserker", "月影の剣聖": "Moonshadow Sword Saint", "黒炎竜": "Black Flame Dragon", "虚無の司祭": "Void Priest",
    "魔王ダルクロス": "Demon Lord Dalcross", "終焉竜アグニール": "Doom Dragon Agnir", "虚無王ノクス": "Void King Nox",

    // 自分の技と説明
    "小斬り": "Slash", "打撃": "Strike", "けものの爪": "Beast Claw", "連続突き": "Rapid Thrust", "ATK×0.55×2回 DEF半無視": "ATK×0.55 ×2 hits, ignores half DEF",
    "火花": "Spark", "MAG×1.2 MP4消費": "MAG×1.2, 4 MP", "風刃": "Wind Blade", "MAG×1.3 MP4消費": "MAG×1.3, 4 MP",
    "水弾": "Water Shot", "MAG×1.1 MP4消費 30%で次敵ATK×0.9": "MAG×1.1, 4 MP. 30%: next enemy ATK×0.9",
    "土針": "Earth Spike", "MAG×1.0 MP6消費 DEF50%無視": "MAG×1.0, 6 MP. Ignores 50% DEF",
    "毒針": "Poison Needle", "ATK×0.7 30%で毒2T": "ATK×0.7. 30%: poison 2T",
    "砂かけ": "Sand Toss", "ATK×0.7 50%で次敵ATK×0.7": "ATK×0.7. 50%: next enemy ATK×0.7",
    "身構え": "Brace", "被ダメ30%軽減を3T": "-30% damage taken for 3T",
    "応急手当": "First Aid", "HP+最大HP×15%回復": "Heal 15% of max HP",
    "ためる": "Charge Up", "次の物理技×1.7": "Next physical move ×1.7",
    "魔力補給": "Mana Refill", "MP+最大MP×30%回復": "Restore 30% of max MP",
    "受け流し": "Parry", "被ダメ20%軽減+反撃(ATK×0.6)を3T": "-20% damage taken + counter (ATK×0.6) for 3T",
    "強斬り": "Power Slash", "貫通突き": "Piercing Thrust", "ATK×1.3 DEF50%無視": "ATK×1.3. Ignores 50% DEF",
    "鎧砕き": "Armor Break", "ATK×1.2+敵DEF3T×0.8": "ATK×1.2 + enemy DEF×0.8 for 3T",
    "狂気の刃": "Mad Blade", "ATK×2.4 自HP×0.1ダメ": "ATK×2.4. Hurts self 10% HP",
    "生命変換": "Life Convert", "ATK×2.4 自HP×0.15消費": "ATK×2.4. Costs 15% HP",
    "火炎弾": "Fireball", "MAG×1.9 MP12消費 30%で火傷2T": "MAG×1.9, 12 MP. 30%: burn 2T",
    "氷結弾": "Ice Shot", "MAG×1.8 MP12消費 30%で次敵ATK×0.5": "MAG×1.8, 12 MP. 30%: next enemy ATK×0.5",
    "雷光": "Lightning", "MAG×1.8 MP14消費 30%で敵スタン": "MAG×1.8, 14 MP. 30%: stun",
    "闇の矢": "Dark Arrow", "MAG×1.7 MP12消費 ドレイン30%": "MAG×1.7, 12 MP. Drain 30%",
    "聖なる光": "Holy Light", "MAG×1.6 MP14消費+HP+最大HP×15%": "MAG×1.6, 14 MP + heal 15% of max HP",
    "魔力弾": "Mana Bolt", "MAG×2.4 MP18消費": "MAG×2.4, 18 MP",
    "呪縛": "Curse Bind", "敵ATK×0.6を3T": "Enemy ATK×0.6 for 3T",
    "鋭い眼光": "Sharp Glare", "敵DEF×0.65を3T": "Enemy DEF×0.65 for 3T",
    "再生": "Regenerate", "HP+最大HP×30%回復": "Heal 30% of max HP",
    "集中防御": "Full Guard", "被ダメ60%軽減を3T": "-60% damage taken for 3T",
    "反撃の構え": "Counter Stance", "被ダメ40%軽減+反撃を3T": "-40% damage taken + counter for 3T",
    "魔力集中": "Focus Mana", "次の魔法技×2.0": "Next magic move ×2.0",
    "精神統一": "Meditate", "ATK/MAG×1.3を3T": "ATK/MAG×1.3 for 3T",
    "破魔撃": "Spellbreaker", "ATK×1.4 敵がガード・強化中は×2.0で解除": "ATK×1.4. ×2.0 and breaks it if the enemy is guarding or buffed",
    "重圧": "Pressure", "ATK×1.0+敵ATK3T×0.7": "ATK×1.0 + enemy ATK×0.7 for 3T",
    "必殺斬り": "Finisher", "渾身撃": "All-Out Blow", "ATK×3.2 次自物理×0.7": "ATK×3.2. Your next physical ×0.7",
    "雷鳴連撃": "Thunder Combo", "ATK×0.85×4回 DEF半無視": "ATK×0.85 ×4 hits, ignores half DEF",
    "破滅の一撃": "Ruin Strike", "ATK×4.0 自HP×0.25ダメ": "ATK×4.0. Hurts self 25% HP",
    "魂の解放": "Soul Release", "ATK×3.8 自HP×0.2消費": "ATK×3.8. Costs 20% HP",
    "黒炎撃": "Black Flame", "MAG×3.0 MP32消費 火傷3T(敵ATK×0.8)": "MAG×3.0, 32 MP. Burn 3T (enemy ATK×0.8)",
    "氷獄刃": "Frost Hell Blade", "MAG×2.7 MP29消費 40%で次敵ATK×0.5": "MAG×2.7, 29 MP. 40%: next enemy ATK×0.5",
    "雷帝の裁き": "Storm Judgment", "MAG×2.8 MP32消費 40%で敵スタン": "MAG×2.8, 32 MP. 40%: stun",
    "深淵吸収": "Abyss Drain", "MAG×2.3 MP32消費 ドレイン50%": "MAG×2.3, 32 MP. Drain 50%",
    "星砕き": "Star Breaker", "MAG×4.0 MP39消費": "MAG×4.0, 39 MP",
    "聖域の光": "Sanctuary", "MAG×2.2 MP34消費+HP+最大HP×25%": "MAG×2.2, 34 MP + heal 25% of max HP",
    "完全防御": "Perfect Guard", "被ダメ80%軽減を3T": "-80% damage taken for 3T",
    "覚醒": "Awaken", "ATK/MAG/DEF×2.0を3T": "ATK/MAG/DEF×2.0 for 3T",
    "逆転の一撃": "Comeback", "HP少ないほど強(ATK×2.0〜4.5)": "Stronger at low HP (ATK×2.0-4.5)",
    "呪王の刻印": "Curse King's Mark", "敵ATK/MAG/DEF×0.4を3T": "Enemy ATK/MAG/DEF×0.4 for 3T",
    "不屈の再生": "Undying Regen", "HP+45%+被ダメ20%軽減3T": "Heal 45% + -20% damage taken 3T",
    "終焉突き": "Doom Thrust", "敵HP少ないほど強(ATK×2.0〜4.5)": "Stronger at low enemy HP (ATK×2.0-4.5)",
    "魔封じ": "Spell Seal", "MAG×1.0 MP13消費+敵次行動50%スタン": "MAG×1.0, 13 MP. 50%: stun enemy's next action",
    "守護の瞑想": "Guardian Trance", "MP+20%回復＋3T被ダメ20%軽減": "Restore 20% MP + -20% damage taken 3T",
    "会心撃": "Critical Blow", "ATK×1.0 20%でATK×3": "ATK×1.0. 20%: ATK×3",
    "処刑斬り": "Execution", "敵HP50%以上ATK×2.2/未満ATK×0.5": "Enemy HP 50%+: ATK×2.2 / below: ATK×0.5",
    "衰弱魔弾": "Weakening Bolt", "MAG×1.8 MP9消費 敵ATK3T×0.8": "MAG×1.8, 9 MP. Enemy ATK×0.8 3T",
    "血吸い斬り": "Leech Slash", "ATK×1.2 与ダメ50%回復": "ATK×1.2. Heal 50% of damage dealt",
    "癒しの祈祷": "Healing Prayer", "3T毎ターンHP10%回復": "Heal 10% HP each turn for 3T",
    "猛毒炎": "Toxic Flame", "MP9消費 毒3T＋火傷3T": "9 MP. Poison 3T + burn 3T",
    "捨て身の構え": "Reckless Stance", "2T与ダメ×2 被ダメ×1.2": "2T: damage dealt ×2, taken ×1.2",
    "成長斬り": "Growing Slash", "ATK×1.0 使うたび倍率+0.15（最大×4）": "ATK×1.0. +0.15 each use (max ×4)",
    "浄化": "Purify", "自デバフ＋敵バフを解除": "Clears your debuffs + enemy buffs",
    "死神の宣告": "Death Sentence", "4T後に敵即死（ボス無効）": "Enemy dies after 4T (not bosses)",
    "模倣": "Mimic", "前ターンに敵が使った技を使う": "Uses the enemy's move from last turn",
    "魔力解放斬": "Mana Burst Slash", "ATK×2.1 最大MPの25%消費": "ATK×2.1, 25% of max MP",
    "成金斬り": "Gold Slash", "ATK×2.5 100G消費（不足時×1）": "ATK×2.5, costs 100G (×1 if short)",
    "マジックバリア": "Magic Barrier", "次の魔法ダメ0＋50%反射": "Next magic damage 0 + reflect 50%",
    "トラップリール": "Trap Reel", "敵リールのミスを爆弾に変える（踏むと敵の最大HP20%）": "Turns Misses on the enemy reel into Bombs (20% of enemy max HP if hit)",
    "氷結の鎖": "Frost Chain", "MAG×1.8 MP9消費 30%で敵行動不能": "MAG×1.8, 9 MP. 30%: enemy can't act",
    "死神の審判": "Reaper's Verdict", "50%即死／ボスにATK×4.4": "50% instant kill / ATK×4.4 vs bosses",
    "虚無の一撃": "Void Strike", "ATK×2.0（コスト0）": "ATK×2.0 (cost 0)",
    "偽りの奥の手": "Trick Card", "ATK×1.5 敵リール1つをミス化": "ATK×1.5. Turns 1 enemy reel slot into Miss",
    "英雄の軍勢": "Hero Legion", "MP7消費 3T全リール必殺斬り＋自ATK×1.2": "7 MP. 3T: every reel slot is Finisher + ATK×1.2",
    "ミス": "Miss", "何も起きない（コスト-1）": "Nothing happens (cost -1)",

    // 敵の技
    "ぬるぬる体当たり": "Slimy Tackle", "ねばる": "Cling", "いたずら斬り": "Prank Slash", "逃げ腰ガード": "Timid Guard",
    "かじる": "Gnaw", "火の粉": "Embers", "毒の一刺し": "Venom Sting", "石つぶて": "Pebble Toss", "骨投げ": "Bone Throw",
    "胞子まき": "Spore Cloud", "小さな火炎": "Small Flame", "水しぶき": "Splash", "突進": "Rush", "小悪党の一撃": "Thug Strike",
    "泥かけ": "Mud Toss", "殻こもり": "Shell Up", "盾殴り": "Shield Bash", "重斬り": "Heavy Slash", "魔炎弾": "Hellfire Shot",
    "影吸い": "Shadow Sip", "毒牙連撃": "Venom Fangs", "氷の鎖": "Ice Chain", "雷の追撃": "Thunder Chase", "呪い針": "Curse Needle",
    "甲殻防御": "Carapace Guard", "血吸い": "Blood Sip", "双牙斬り": "Twin Fang Slash", "呪砂": "Cursed Sand", "氷壁": "Ice Wall",
    "鎧通し": "Armor Pierce", "黒猫の爪": "Black Cat Claw", "毒霧の吐息": "Toxic Breath", "鉄槌": "Iron Hammer",
    "魔力の爪痕": "Mana Scar", "血の羽ばたき": "Blood Flutter", "押し潰し": "Crush", "魔封の札": "Seal Charm",
    "守護反応": "Guard Reflex", "黒鉄斬": "Blackiron Slash", "竜爪撃": "Dragon Claw", "魔竜炎": "Dragon Fire",
    "深紅吸収": "Crimson Drain", "暗黒波動": "Dark Wave", "竜の構え": "Dragon Stance", "狂乱撃": "Frenzy Strike",
    "破甲魔弾": "Armor-Break Bolt", "終末斬": "End Slash", "月影一閃": "Moonshadow Flash", "白銀の雷牙": "Silver Thunder Fang",
    "魂砕き": "Soul Crush", "虚無の印": "Void Seal", "黒炎爪": "Black Flame Claw", "大地崩し": "Earthbreaker", "逆鱗撃": "Wrath Strike",
    "魔女の契約": "Witch's Pact", "影渡り": "Shadow Step", "呪装裂き": "Cursed Rend", "深淵雷": "Abyss Thunder",
    "滅びの構え": "Ruin Stance", "魔王の一撃": "Demon Lord's Blow", "魔王の黒炎": "Demon Lord's Black Flame",
    "魔王の吸魂": "Demon Lord's Soul Drain", "王鎧の圧潰": "Royal Armor Crush", "毒沼の抱擁": "Swamp Embrace",
    "獣王の咆哮撃": "Beast King's Roar", "深紅の大呪炎": "Crimson Curse Blaze", "雷将連破": "Thunder General's Combo",
    "鉄巨人の圧砕": "Iron Giant's Crush", "終焉竜の業火": "Doom Dragon's Inferno", "虚無王の裁定": "Void King's Verdict",
    "魔王の終撃": "Demon Lord's Final Blow", "攻撃": "Attack", "ガード": "Guard", "強撃": "Heavy Blow", "魔王撃": "Demon Blow",
    "障壁": "Barrier", "火の一撃": "Fire Strike", "吸血": "Vampire Bite", "絶影斬": "Shadowless Slash", "毒刃": "Venom Blade",

    // 職業
    "戦士": "Warrior", "物理バランス型": "Balanced physical", "攻撃と防御が安定。初心者向け": "Steady attack and defense. Good for beginners",
    "魔導士": "Mage", "魔法バランス型": "Balanced magic", "魔法火力が高めで、打たれ強さも備える": "Strong magic, and can take a hit",
    "盗賊": "Rogue", "連撃・妨害型": "Combos & disruption", "連続攻撃・砂かけ・受け流しで戦う": "Fights with combos, sand and parries",
    "聖騎士": "Paladin", "防御・回復型": "Defense & healing", "回復と防御で長期戦に強い": "Heals and guards; strong in long fights",
    "武勇": "Valor", "魔導": "Arcana", "技巧": "Finesse", "信仰": "Faith",
    "黒鉄の剣士": "Blackiron Swordsman", "業火を帯びた大剣で正面から断つ。": "Cleaves head-on with a blazing greatsword.",
    "灯火の魔導士": "Lantern Mage", "古き杖と蒼き魔力で闇を焼く。": "Burns the dark with an old staff and blue magic.",
    "影渡りの盗賊": "Shadowstep Rogue", "双牙と影で敵の隙を裂く。": "Tears into openings with twin fangs and shadow.",
    "灰聖の騎士": "Ashen Holy Knight", "聖剣と祈りで迷宮を耐え抜く。": "Endures the labyrinth with holy sword and prayer.",

    // 種類・属性
    "物理": "Physical", "貫通": "Pierce", "魔法": "Magic", "特殊": "Special", "《弱点》": "[Weak]", "《耐性》": "[Resist]",
    "コモン": "Common", "レア": "Rare", "エピック": "Epic",
    "斬撃": "Slash", "爪・牙": "Claw/Fang", "連続攻撃": "Multi-hit", "防御破壊": "Guard break", "火属性": "Fire", "氷属性": "Ice",
    "雷属性": "Thunder", "闇属性": "Dark", "光・回復": "Light/Heal", "土属性": "Earth", "水属性": "Water", "風属性": "Wind",
    "強化": "Buff", "弱体化": "Debuff", "封印": "Seal", "目くらまし": "Blind", "ボス技": "Boss move", "効果なし": "No effect",

    // 道具
    "血の小瓶": "Blood Vial", "HPを最大HPの25%回復する。": "Heals 25% of max HP.",
    "魔力の結晶": "Mana Crystal", "MPを最大MPの30%回復する。": "Restores 30% of max MP.",
    "生命の欠片": "Life Shard", "最大HPが少し上がり、同じ分だけHPも回復する。": "Raises max HP a little and heals the same amount.", "最大HP+": "Max HP+",
    "マナの欠片": "Mana Shard", "最大MPが少し上がり、同じ分だけMPも回復する。": "Raises max MP a little and restores the same amount.", "最大MP+": "Max MP+",
    "古びた砥石": "Old Whetstone", "ATKが少し上がる。": "Raises ATK a little.",
    "魔導粉": "Arcane Dust", "MAGが少し上がる。": "Raises MAG a little.",
    "鉄皮の破片": "Ironhide Shard", "DEFが少し上がる。": "Raises DEF a little.",
    "黒煙玉": "Smoke Bomb", "戦闘中のみ使用可能。敵の次行動を乱し、スタンを狙う。": "Battle only. Disrupts the enemy's next action and may stun.",
    "戦闘中に使う道具": "Battle item",
    "守りの護符": "Ward Charm", "2ターンの間、受けるダメージを約45%軽減する。": "Reduces damage taken by about 45% for 2 turns.",
    "獣牙の札": "Beast Fang Charm", "次の物理技の威力を大きく上げる。": "Greatly boosts your next physical move.",
    "月光核": "Moonlight Core", "次の魔法技の威力を大きく上げる。": "Greatly boosts your next magic move.",
    "清めの塩": "Purifying Salt", "毒・火傷・回復低下・スタンを解除する。": "Cures poison, burn, heal-down and stun.",
    "戦闘中のみ使用可能。敵のATKとDEFを少し下げる。": "Battle only. Slightly lowers enemy ATK and DEF.",
    "リール固定石": "Reel Lock Stone", "戦闘中：次のリールが、前のターンに使った技で確定停止する。": "In battle: your next reel stops on the move you used last turn.",
    "重撃の鎖": "Heavy Chain", "戦闘中：次の攻撃技の威力+60%。": "In battle: next attack move +60% power.",
    "守りの楔": "Guard Wedge", "戦闘中：このターン受けるダメージを50%軽減。": "In battle: -50% damage taken this turn.",
    "不発の札": "Dud Charm", "戦闘中：敵リールのランダムな技1つをミスに変える。": "In battle: turns a random enemy reel move into Miss.",
    "狂戦士の薬": "Berserk Potion", "戦闘中：3ターン、リールに攻撃技しか出なくなる。": "In battle: for 3 turns, only attack moves appear on your reel.",
    "乱舞のコイン": "Frenzy Coin", "戦闘中：次のリールを2回回し、両方発動。片方がミスなら両方失敗。": "In battle: spin the next reel twice and use both. If either is a Miss, both fail.",
    "勝負師のコイン": "Gambler's Coin", "戦闘中：50%で次の攻撃が2倍、50%で半減。": "In battle: 50% your next attack ×2, 50% halved.",
    "不死鳥の羽": "Phoenix Feather", "戦闘中に発動。HPが0になった時、一度だけHP半分で復活し、リールの1つをミスに変える。": "Works in battle. When HP hits 0, revive once with half HP; one reel slot becomes Miss.",
    "古層の霊薬": "Ancient Elixir", "HPとMPを大きく回復する希少な戦利品。": "A rare find that restores lots of HP and MP.",
    "バッグが一杯で持てなかった": "Bag full. Couldn't carry it", "バッグに入れた": "Put in bag", "その道具はない": "You don't have that item", "使用した": "Used",
    "血染めの包帯": "Bloody Bandage", "HPを最大HPの45%回復する。": "Heals 45% of max HP.",
    "魔力のランタン": "Mana Lantern", "MPを最大MPの55%回復する。": "Restores 55% of max MP.",
    "戦闘中：次のリールが前ターンの技で確定停止。": "In battle: next reel stops on last turn's move.",
    "戦闘中：このターン受けるダメージ50%軽減。": "In battle: -50% damage taken this turn.",
    "戦闘中：敵リールの技1つをミスに変える。": "In battle: turns 1 enemy reel move into Miss.",
    "戦闘中：3ターン、攻撃技しか出なくなる。": "In battle: only attack moves for 3 turns.",
    "戦闘中：次リール2回回し両方発動。片方ミスで両失敗。": "In battle: next reel spins twice, both used. One Miss = both fail.",
    "戦闘中：50%で次の攻撃2倍／50%で半減。": "In battle: 50% next attack ×2 / 50% halved.",
    "HP0で一度だけ半分復活＋リール1つミス化。": "At 0 HP, revive once with half HP + 1 reel slot becomes Miss.",

    // お店・報酬
    "GOLDが足りない": "Not enough GOLD", "この技は昇格できない": "This move can't be upgraded", "昇格先の技がない": "No upgrade for this move",
    "最大HP+5 / 最大MP+4": "Max HP+5 / Max MP+4", "リールにミスがない": "No Miss on your reel", "ミス→": "Miss → ",
    "在庫エラー": "Stock error", "バッグがいっぱい": "Bag is full", " を手に入れた": " obtained",
    "コスト上限(": "Over the cost limit (", ")を超えます！": ")!",
    "戦利品：": "Loot: ", " / バッグに入れた": " / put in bag", "次の階へ →": "Next floor →", "スキップ →": "Skip →",
    "地下商人：必要なら買っていけ。品は多くない。": "Underground Merchant: Buy what you need. I don't stock much.",
    "は売り切れだ": " is sold out", "技昇格はこの店では一度だけだ": "Only one upgrade per shop.", "技昇格：": "Upgraded: ",
    "地下商人の小部屋": "Underground Merchant's Den", "Fへ進む途中、鈍い灯りの店を見つけた。": "F: on the way down, you found a dimly lit shop.",
    "所持 GOLD：": "GOLD: ", "売切": "Sold out", "技の昇格": "Upgrade a Move",
    "リールの技を1つ選び、ランダムな1ランク上の技へ変える。RANK IIIとミスは対象外。": "Pick a move on your reel and change it into a random move one rank higher. Not for RANK III or Miss.",
    "昇格不可": "Can't upgrade", "ミスは対象外": "Not for Miss", "店を出て進む →": "Leave the shop →",

    // 戦闘のログ
    "失 ミス！": "失 Miss!", "HP不足で不発": "Not enough HP. Fizzled", "外れ！ ミス": "Missed! Miss",
    "！ 自己強化": "! Self buff", "！ 次の攻撃強化": "! Next attack up", "！ 防御態勢": "! Guarding", "！ プレイヤー弱体化": "! You are weakened",
    "ダメ＋": " dmg + ", "ダメ": " dmg",
    "《ガチャ》コインを ": "[Gacha] Got ", " 枚 手に入れた（スコア報酬）": " coins (score reward)",
    "リール固定石：": "Reel Lock Stone: ", "前の技": "last move", " で確定！": " locked in!", "技発動": "Move!",
    "《遭遇》": "[Encounter] ", " が現れた！": " appears!",
    "乱舞のコイン：片方がミス…両方失敗！": "Frenzy Coin: one was a Miss... both failed!", "《乱舞失敗》": "[Frenzy failed]",
    "乱舞！ ": "Frenzy! ", " を連続発動！": " twice in a row!", "癒しの祈祷: HP+": "Healing Prayer: HP+",
    "英雄の軍勢が終了：リールが元に戻った": "Hero Legion ended: your reel is back to normal",
    "死神の宣告が発動！ ": "Death Sentence! ", " は死んだ": " died",
    "毒: 自分に ": "Poison: you take ", "死亡…": "Dead...", "火傷: 自分に ": "Burn: you take ",
    "スタン！ 行動不能": "Stunned! Can't act", "《失神》行動不能": "[Stunned] Can't act", " MP不足！ 通常攻撃 ": " Not enough MP! Basic attack ",
    "ダメ（MP": " dmg (MP ", "消費）": " used)", "ダメ＋次敵ATK×0.9（MP": " dmg + next enemy ATK×0.9 (MP ",
    "ダメ（DEF半無視／MP": " dmg (half DEF ignored / MP ", "ダメ＋毒2T！": " dmg + poison 2T!", "ダメ＋次敵ATK×0.7": " dmg + next enemy ATK×0.7",
    "身構え！ 被ダメ30%軽減を3ターン": "Brace! -30% damage taken for 3 turns", "応急手当！ HP+": "First Aid! HP+",
    "ためる！ 次の物理技×": "Charge Up! Next physical move ×", "魔力補給！ MP+": "Mana Refill! MP+",
    "受け流し！ 攻撃を流して反撃を3ターン": "Parry! Deflect and counter for 3 turns",
    "ダメ（DEF半無視）": " dmg (half DEF ignored)", "ダメ＋敵DEF3T×0.8": " dmg + enemy DEF×0.8 3T", "ダメ（自": " dmg (self ", "ダメ）": " dmg)",
    "HP不足で失敗！": "Not enough HP. Failed!", "ダメ（自HP": " dmg (HP ", "ダメ＋火傷2T！（MP": " dmg + burn 2T! (MP ",
    "ダメ＋次敵ATK×0.5！（MP": " dmg + next enemy ATK×0.5! (MP ", "ダメ＋スタン！（MP": " dmg + stun! (MP ", "HP吸収（MP": " HP drained (MP ",
    "ダメ＋HP+": " dmg + HP+", "（MP": " (MP ", "呪縛！ 敵ATK3T×0.6": "Curse Bind! Enemy ATK×0.6 for 3T",
    "鋭い眼光！ 敵DEF3T×0.65": "Sharp Glare! Enemy DEF×0.65 for 3T", "再生！ HP+": "Regenerate! HP+",
    "集中防御！ 被ダメ60%軽減を3ターン": "Full Guard! -60% damage taken for 3 turns",
    "反撃の構え！ 攻撃を受け流して反撃を3ターン": "Counter Stance! Deflect and counter for 3 turns",
    "魔力集中！ 次の魔法技×": "Focus Mana! Next magic move ×", "精神統一！ ATK/MAG×1.3を3ターン": "Meditate! ATK/MAG×1.3 for 3 turns",
    "（ガード破壊！）": " (Guard broken!)", "ダメ＋敵ATK3T×0.7": " dmg + enemy ATK×0.7 3T", "ダメ（次物理×0.7）": " dmg (next physical ×0.7)",
    "HP不足！": "Not enough HP!", "ダメ（HP": " dmg (HP ", "ダメ＋火傷3T（敵ATK×0.8／MP": " dmg + burn 3T (enemy ATK×0.8 / MP ",
    "完全防御！ 被ダメ80%軽減を3ターン": "Perfect Guard! -80% damage taken for 3 turns",
    "覚醒！ ATK/MAG/DEF×2.0を3ターン！": "Awaken! ATK/MAG/DEF×2.0 for 3 turns!", "ダメ（×": " dmg (×",
    "呪王の刻印！ 敵ATK/MAG/DEF×0.4を3ターン": "Curse King's Mark! Enemy ATK/MAG/DEF×0.4 for 3 turns",
    "不屈の再生！ HP+": "Undying Regen! HP+", "＋被ダメ20%軽減3T": " + -20% damage taken 3T", "守護の瞑想！ MP+": "Guardian Trance! MP+",
    "＋3T被ダメ20%減": " + -20% damage taken 3T", "会 会心撃！ 会心!! ": "会 Critical Blow! CRITICAL!! ", "会 会心撃！ ": "会 Critical Blow! ",
    "ダメ＋敵ATK3T×0.8（MP": " dmg + enemy ATK×0.8 3T (MP ", "癒しの祈祷！ 3ターン毎ターンHP10%回復（今+": "Healing Prayer! Heal 10% HP each turn for 3 turns (now +",
    "猛毒炎！ 毒3T＋火傷3T付与（MP": "Toxic Flame! Poison 3T + burn 3T (MP ", "捨て身の構え！ 2T与ダメ×2・被ダメ×1.2": "Reckless Stance! 2T: damage dealt ×2, taken ×1.2",
    "浄化！ 自分の弱体と敵の強化を解除": "Purify! Cleared your debuffs and enemy buffs", "浄化！ 自分の弱体とあなたの強化を解除": "Purify! Cleared its debuffs and your buffs", "模倣！ まねる技がまだ無い… ": "Mimic! Nothing to copy yet... ", "トラップリール！ あなたのミスを爆弾に変えた（踏むと最大HP20%）": "Trap Reel! Your Misses became Bombs (20% max HP if hit)",
    "死神の宣告！ …ボスには効かない": "Death Sentence! ...no effect on bosses", "死神の宣告！ 4ターン後に敵は死ぬ": "Death Sentence! The enemy dies in 4 turns",
    "模倣！ 敵の技がまだ無い… ": "Mimic! The enemy hasn't used a move yet... ", " を再現 ": " copied ",
    "（100G消費）": " (100G used)", "（G不足で×1）": " (not enough G, ×1)",
    "マジックバリア！ 次の魔法ダメージ0＋50%反射": "Magic Barrier! Next magic damage 0 + reflect 50%",
    "爆弾": "Bomb", "トラップリール！ 敵のミスを爆弾に変えた（踏むと最大HP20%）": "Trap Reel! Enemy Misses became Bombs (20% max HP if hit)",
    "＋行動不能!": " + can't act!", "死神の審判！ 即死!!": "Reaper's Verdict! Instant kill!!", "死神の審判！ 即死失敗… ": "Reaper's Verdict! Kill failed... ",
    "ダメ＋敵リール1つをミスに": " dmg + 1 enemy reel slot became Miss",
    "英雄の軍勢！ 3T全リール必殺斬り＋ATK×1.2": "Hero Legion! 3T: every reel slot is Finisher + ATK×1.2",
    "爆弾コマンド！ ": "Bomb command! ", "ミス！ 何も起きなかった": "Miss! Nothing happened", "？ 不明な技: ": "? Unknown move: ",
    "力尽きた…": "You fell...", "敵が爆弾を踏んだ！ ": "The enemy stepped on a Bomb! ", "ダメージ（最大HP20%）": " damage (20% max HP)",
    "《爆弾》": "[Bomb]", "MANA回復 +": "MP regen +", "（最大MP2%）": " (2% max MP)", "毒: ": "Poison: ",
    "ダメ（最大HP×1/15）": " dmg (max HP ×1/15)", "火傷: ": "Burn: ", " 《失神》行動不能": " [Stunned] Can't act",
    "マジックバリア！ 魔法を無効化し ": "Magic Barrier! Nullified the magic and reflected ", " 反射！": "!", "敵の反撃！ ": "Enemy counter! ", "反撃！ ": "Counter! ",
    "プレイヤー": "Player", " を倒した！": " defeated!", "G を手に入れた": "G gained", "ボス撃破：HP/MPが全回復した": "Boss defeated: HP/MP fully restored",
    "《戦利品》": "[Loot] ", "《店の灯》地下商人の小部屋を見つけた": "[Shop] Found the Underground Merchant's Den",
    "《道具》今は使えない": "[Item] Can't use that now", "《道具》その道具はない": "[Item] You don't have that",
    "戦闘中のみ使える": "Battle only", "敵の行動を乱した": "Disrupted the enemy's action", "守りの結界を張った（2T）": "Raised a ward (2T)",
    "次の物理技が強化された": "Next physical move boosted", "次の魔法技が強化された": "Next magic move boosted", "悪い状態を清めた": "Cleansed bad status",
    "敵の力と守りを鈍らせた": "Dulled the enemy's power and guard", "次の攻撃の威力+60%": "Next attack +60%",
    "このターン受けるダメージ50%軽減": "-50% damage taken this turn", "賭け勝ち！ 次の攻撃が2倍": "Bet won! Next attack ×2",
    "賭け負け… 次の攻撃が半減": "Bet lost... next attack halved", "3ターン、攻撃技しか出なくなる": "Only attack moves for 3 turns",
    "不死鳥の羽は持っているだけで自動発動します（HP0で復活）": "Phoenix Feather works just by carrying it (revive at 0 HP)",
    "敵リールの技1つをミスに変えた": "Turned 1 enemy reel move into Miss", "自分のリールを回す前に使う": "Use before spinning your reel",
    "まだ技を使っていない": "You haven't used a move yet", "次のリールを2回回す！": "Next reel spins twice!",
    "《道具》": "[Item] ", " を使った：": " used: ",
    "回復": " healed", "吸収": " drained", "反撃": "Counter", "ダメージ": " damage",

    // 状態の説明
    "音声オフ": "Sound off", "音声オン": "Sound on", "音 OFF": "SOUND OFF", "音 ON": "SOUND ON", "倍速 OFF": "SPEED ×1", "倍速 ON": "SPEED ×2", "倍速（戦闘を2倍の速さにする）": "Double speed (battles run twice as fast)",
    "この状態の詳細説明はありません。": "No details for this status.", "状態なし": "No status",
    "敵が毒を受けている。敵のターン経過で残りターンが減り、継続ダメージが入る。": "The enemy is poisoned. It takes damage each enemy turn until it wears off.",
    "火傷": "Burn", "敵が火傷している。攻撃力が下がり、ターン経過で解除される。": "The enemy is burned. Its attack is lowered until it wears off.",
    "反撃構え": "Counter stance", "攻撃を受けた時に反撃する構え。": "Counters when attacked.",
    "受けるダメージを軽減する防御状態。": "Reduces damage taken.", "軽減率: 約": " Reduction: about ",
    "敵が防御を固めている。": "The enemy is guarding.", "行動不能": "Stunned",
    "敵が一時的に動けない状態。次の行動が弱くなる、または行動できない。": "The enemy can't move for now. Its next action is weaker or skipped.",
    "攻撃上昇": "Attack up", "敵の次の攻撃が強化されている。防御や回復で備えるとよい。": "The enemy's next attack is boosted. Guard or heal.",
    "弱体": "Weakened", "敵の能力が下がっている。ATK×": "The enemy's stats are lowered. ATK×", "（残り": " (", "ターン）。": " turns left).",
    "次攻撃低下": "Next attack down", "敵の次の攻撃が弱くなる。攻めに回りやすいタイミング。": "The enemy's next attack is weaker. A good time to attack.",
    "反撃待機": "Counter ready", "敵から受けるダメージを約": "Damage from the enemy is reduced by about ", "%軽減する。": "%.",
    "敵の攻撃を受けた時に反撃する構え。": "Counters when the enemy attacks.",
    "毒状態。自分の行動時に最大HPの約5%ダメージを受ける。": "Poisoned. You take about 5% of max HP each time you act.",
    "火傷状態。敵の技によって付与され、ターン経過で解除される。": "Burned by an enemy move. Wears off over time.",
    "回復低下": "Heal down", "回復量が約": "Healing is reduced by about ", "%低下している。": "%.",
    "次の行動が制限される危険な状態。": "Dangerous: your next action is limited.",
    "次物理強化": "Next phys up", "次に使う物理技の威力が上がっている。強い物理技を狙うと効果的。": "Your next physical move is stronger. Aim for a strong one.",
    "次魔法強化": "Next magic up", "次に使う魔法技の威力が上がっている。MPを確認して強い魔法を狙いたい。": "Your next magic move is stronger. Check your MP and aim for a strong spell.",
    "反動": "Recoil", "強力な技の反動が残っている。次の行動に注意。": "Recoil from a strong move. Careful with your next action.",
    "能力低下": "Stats down", "能力変化": "Stats changed", "能力上昇": "Stats up",
    "狂戦士の薬：攻撃技しか出ない状態（残り": "Berserk Potion: attack moves only (", "乱舞": "Frenzy",
    "乱舞のコイン発動中：リールを2回回して両方発動する。": "Frenzy Coin active: the reel spins twice and both moves are used.",
    "不死鳥": "Phoenix", "不死鳥の羽：持っているだけで自動発動。HPが0になっても一度だけ半分で復活する（発動で1個消費）。": "Phoenix Feather: works just by carrying it. Revive once with half HP when HP hits 0 (uses 1).",
    "状態": "Status", "敵の ": "Enemy ", "戦闘開始": "Battle start", "ログ": "Log", "戦闘ログ": "Battle Log", "閉じる": "Close",
    "まだ記録がありません": "No records yet",

    // タイトル・探索・結果・ガチャ・ランキング
    "つづきから": "Continue", "はじめから": "New Game", "はじめる": "Start",
    "背水：HPが2割以下のときATK+15%": "Last Stand: ATK +15% while HP is 20% or less",
    "万全：HPが満タンのとき魔法ダメージ+10%": "Full Focus: magic damage +10% while HP is full",
    "身軽：リールのコスト上限+2": "Nimble: reel cost limit +2",
    "加護：勝つたび最大HPの5%回復": "Blessing: heal 5% of max HP after each won battle",
    "戦士の背水：HPが2割以下のあいだ ATK+15%。": "Warrior's Last Stand: ATK +15% while HP is 20% or less.",
    "魔導士の万全：HPが満タンのあいだ 魔法ダメージ+10%。": "Mage's Full Focus: magic damage +10% while HP is full.",
    "背水": "Last Stand", "万全": "Full Focus", "レア2までモード": "Rare ≤2 Mode", "・レア2まで": " · Rare ≤2",
    "レア2までモード：手に入る技はレア2まで（ボスのごほうびもレア2）": "Rare ≤2 Mode: you only get moves up to rarity 2 (boss rewards too)",
    "「レア2までモード」が遊べるようになった！ タイトルからえらべます": "\"Rare ≤2 Mode\" unlocked! Pick it on the title screen",
    "リールの技を1つ選び、ランダムな1ランク上の技へ変える。RANK II以上とミスは対象外（レア2までモード）。": "Pick a move on your reel and change it into a random move one rank higher. Not for RANK II+ or Miss (Rare ≤2 Mode).", "ランキング": "Ranking", "ガチャ": "Gacha",
    "職業をえらぶ": "Choose a class", "どうぐ": "Items", "所持アイテムなし": "No items",
    "　奥から、魔王の気配がする。": ": You sense the Demon Lord ahead.", "　暗い通路が続いている。": ": A dark passage continues.",
    "倒せば HP と MP が全回復する。": "Win to fully restore HP and MP.", "敵を倒すと、新しい技を1つ覚えられる。": "Defeat the enemy to learn a new move.",
    "魔王に挑む": "Face the Demon Lord", "先へ進む": "Go deeper", "セーブして中断": "Save & quit",
    "階ごとに自動でセーブ。タイトルの「つづきから」で再開できる。": "Saves on every floor. Resume with \"Continue\" on the title screen.",
    "名無し": "Nameless", "登録できませんでした": "Couldn't submit", "到達 B": "Reached B", "F ・ レア計 ": "F · Rarity ", " ・ 与ダメ ": " · Damage ",
    "スコア ": "Score ", "ガチャコイン +": "Gacha coins +", "名前（12字まで）": "Name (up to 12)", "送信中": "Sending", "登録": "Submit",
    "ランキングに登録しました": "Added to the ranking", "技のレア計 ": "Move rarity ", "与えたダメージ": "Damage dealt", "自己ベスト更新！": "New personal best!", "自己ベスト ": "Personal best ", "タップで飛ばす": "Tap to skip", "まだランキングに登録していません。": "You haven't added this run to the ranking yet.", "もどって登録する": "Go back and submit", "登録しないで進む": "Continue without submitting", "ダンジョン踏破": "Dungeon Cleared", "技ガチャ": "Move Gacha",
    "スコア50につき1コイン。1回 ": "1 coin per 50 score. Each spin: ", " コイン。": " coins.", "所持コイン：": "Coins: ",
    "　かぶり（コイン+": "  Duplicate (+", " 返却）": " coins back)", "回転中…": "Spinning...", "ガチャを回す（": "Spin (",
    "コインが足りません。ダンジョンでスコアを稼ごう。": "Not enough coins. Earn score in the dungeon.", "コレクション（": "Collection (",
    "（各 ": " (each ", "%）": "%)", "戻る": "Back", "読みこめませんでした": "Couldn't load", "みんなの記録（上位50）": "Everyone's records (top 50)",
    "この端末の記録": "Records on this device", "読みこみ中…": "Loading...", "もう一度": "Retry", "もどる": "Back",
    "続けて登録できません。20秒ほど待ってからもう一度": "You can't submit again so soon. Wait about 20 seconds and try again",
    "記録を受けつけられませんでした（": "The record was rejected (", "ランキングにつながりません": "Can't reach the ranking",
    "コイン": " coins",

    // 対戦（2026-12-11、js/05c-arena.js）
    "対戦に登録しました。タイトルの「対戦」で戦えます": "Registered for Versus. Play it from Versus on the title screen",
    "このキャラとリールを対戦に登録すると、ほかの人と戦えます（名前はランキングの欄のもの）": "Register this character and reel for Versus to battle other players (uses the name from the ranking box)",
    "まだ対戦に使えるキャラがいません。冒険が終わったとき（クリアでもゲームオーバーでも）の画面で「対戦に登録」を押すと、そのキャラで戦えます。": "You have no fighter yet. When a run ends (cleared or game over), press \"Register for Versus\" on the result screen to fight with that character.",
    "ほかの人のキャラとリールと戦う": "Battle other players' characters and reels", "踏破": "Cleared", "対戦に登録": "Register for Versus", "対戦につながりません": "Can't reach Versus",
    "自分のキャラ": "Your fighter", "相手をえらぶ": "Choose an opponent", "相手がまだいません": "No opponents yet", "もう一度戦う": "Fight again", "ほかの相手": "Other opponents",
    "勝利！": "Victory!", "敗北…": "Defeat...", "戦う": "Fight", "更新": "Refresh", "対戦": "Versus",

    // コードの中で \uXXXX と書かれている文
    "会心の一撃！ ": "Critical hit! ", "物×": "Phys×", "魔×": "Mag×", "次物理×0.7": "Next phys ×0.7",
    "▶ あなたのターン — リールをタップ！": "▶ Your turn: tap the reel!", "敵のターン — リール回転中…": "Enemy turn: reel spinning...",
    "行動解決中…": "Resolving...", "敵がリールを回している…": "The enemy is spinning its reel...",
    "コスト ": "Cost ", "コスト": "Cost", "演出:": "Effect: ", "技を選択してください": "Choose a move",
    "◆ この技をリールに刻む": "◆ Carve this move into your reel", "✓ リールに刻まれた": "✓ Carved into your reel",
    "入れ替えるマスを選べ": "Choose a slot to replace", "いまのリール（タップで説明）": "Your reel (tap for details)", "キャンセル": "Cancel", "◆ スキルを確認": "◆ View moves",
    "階の闇に呑まれた…": "F: swallowed by the darkness...", "再挑戦する": "Try again",
    "全ての魔王を打ち倒した！": "You defeated every Demon Lord!", "タイトルへ戻る": "Back to title"
  };

  // 語順を入れかえる必要がある文（先に当てる）
  var PATTERNS = [
    [/^(.+?)の(武勇|魔導|技巧|信仰|成長)が高まった：/, function (m, who, kind) { return tr(who) + "'s " + tr(kind) + " rose: "; }],
    [/^(\d+)勝(\d+)敗$/, function (m, w, l) { return w + "W " + l + "L"; }],
    [/^突破 (\d+)階$/, function (m, n) { return "Floors cleared: " + n; }],
    [/（いま×([\d.]+)）/, function (m, n) { return " (now ×" + n + ")"; }],
    [/死神の宣告：あと(\d+)ターン/, function (m, n) { return "Death Sentence: " + n + " turns left"; }],
    [/（あと(\d+)T）/, function (m, n) { return " (" + n + "T left)"; }],
    [/次のリールを「(.+?)」で確定/, function (m, mv) { return "Next reel locked to \"" + tr(mv) + "\""; }],
    [/不死鳥の羽！ HP(\d+)で復活（リール1つがミスに）/, function (m, n) { return "Phoenix Feather! Revived with " + n + " HP (1 reel slot became Miss)"; }],
    [/不死鳥の羽！ HP(\d+)で復活/, function (m, n) { return "Phoenix Feather! Revived with " + n + " HP"; }],
    [/《復活》HP(\d+)で復活（リール1つがミスに）/, function (m, n) { return "[Revive] Back with " + n + " HP (1 reel slot became Miss)"; }],
    [/《復活》HP(\d+)で復活/, function (m, n) { return "[Revive] Back with " + n + " HP"; }],
    [/^(.+)のイラスト$/, function (m, who) { return tr(who) + " illustration"; }]
  ];

  var JP = /[　-ヿ㐀-鿿！-｠]/;
  var keys = Object.keys(FRAG).sort(function (a, b) { return b.length - a.length; });
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  var FRAG_RE = new RegExp(keys.map(esc).join("|"), "g");
  var PUNCT = { "！": "!", "？": "?", "（": " (", "）": ")", "：": ": ", "／": "/", "、": ", ", "。": ". ", "「": "\"", "」": "\"",
    "＋": "+", "…": "...", "・": " · ", "　": " ", "〜": "-", "～": "-", "《": "[", "》": "] ", "％": "%" };
  var PUNCT_RE = /[！？（）：／、。「」＋…・　〜～《》％]/g;
  var cache = new Map();

  function tr(s) {
    if (lang === "ja" || typeof s !== "string" || !JP.test(s)) return s;
    var hit = cache.get(s);
    if (hit !== undefined) return hit;
    var out;
    if (Object.prototype.hasOwnProperty.call(EXACT, s)) out = EXACT[s];
    else {
      out = s;
      for (var i = 0; i < PATTERNS.length; i++) {
        var p = PATTERNS[i];
        if (p[1] && p[0].test(out)) out = out.replace(p[0], p[1]);
      }
      out = out.replace(FRAG_RE, function (k) { return FRAG[k]; });
      out = out.replace(PUNCT_RE, function (c) { return PUNCT[c]; });
      var lead = /^\s/.test(out), trail = /\s$/.test(out);
      out = out.replace(/\s{2,}/g, " ").replace(/\s+([!?,.):\]])/g, "$1").replace(/([(\[])\s+/g, "$1").replace(/\.\s*\./g, "..").trim();
      if (lead && out) out = " " + out;
      if (trail && out) out = out + " ";
    }
    cache.set(s, out);
    return out;
  }

  // 画面に出す文字（子どもの文字列と、いくつかの属性）を置きかえる
  var ATTRS = ["title", "placeholder", "alt", "aria-label"];
  function trChild(c) {
    if (typeof c === "string") return tr(c);
    if (Array.isArray(c)) {
      var changed = false;
      var r = c.map(function (x) { var y = trChild(x); if (y !== x) changed = true; return y; });
      return changed ? r : c;
    }
    return c;
  }
  var orig = React.createElement;
  React.createElement = function (type, props) {
    var args = Array.prototype.slice.call(arguments);
    if (lang !== "ja") {
      // data-raw：プレイヤーが入れた名前など。「名無し」だけ訳す
      var raw = props && props["data-raw"];
      for (var i = 2; i < args.length; i++) args[i] = raw ? (args[i] === "名無し" ? tr(args[i]) : args[i]) : trChild(args[i]);
      if (props) {
        var np = null;
        for (var k = 0; k < ATTRS.length; k++) {
          var a = ATTRS[k], v = props[a];
          if (typeof v === "string" && JP.test(v)) { np = np || Object.assign({}, props); np[a] = tr(v); }
        }
        if (np) args[1] = np;
      }
    }
    return orig.apply(this, args);
  };

  function applyDoc() {
    try {
      document.documentElement.lang = lang;
      document.title = lang === "en" ? "Dungeon Roulette Rogue" : "ダンジョンルーレットローグ";
    } catch (e) { }
  }
  applyDoc();

  window.I18N = {
    get lang() { return lang; },
    set: function (l) {
      lang = l === "en" ? "en" : "ja";
      try { localStorage.setItem(KEY, lang); } catch (e) { }
      cache.clear();
      applyDoc();
    },
    tr: tr
  };
})();
