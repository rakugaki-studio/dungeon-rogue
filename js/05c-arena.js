// ── 対戦（2026-12-11）────────────────────────────────────────────────
// 冒険を終えた人（クリア・ゲームオーバーどちらも）が結果の画面で「対戦に登録」したキャラとリールがサーバーに残り、タイトルの「対戦」で戦える。
// 自分は自分で登録したキャラ（この端末に残る）で戦う。相手は敵として出て、リールは自動で止まる。技の効果は自分も相手もプレイヤーの技と同じ。
// 窓口は ../../ranking-server/worker.js の /arena/*（表は schema_arena.sql）。
// 戦闘はダンジョンと同じ仕組み（05-app.js の startBattle を使い、勝ち負けのところで arenaFinish へ分かれる）。
(function () {
  const MINE_KEY = "dungeonArenaMine", MAX_MINE = 5;
  function apiBase() {
    let o = ""; try { o = localStorage.getItem("dungeonArenaAPI") || ""; } catch (e) { }   // 試験用の差しかえ
    return String(o || (window.RANKING_CONFIG || {}).apiURL || "").replace(/\/+$/, "");
  }
  function errText(status, code) {
    if (status === 429) return "続けて登録できません。20秒ほど待ってからもう一度";
    if (status === 400) return "記録を受けつけられませんでした（" + (code || status) + "）";
    return "対戦につながりません";
  }
  function call(path, opt) {
    const base = apiBase();
    if (!base) return Promise.resolve({ ok: false, error: errText(0) });
    return fetch(base + path, opt).then(r => r.json().catch(() => ({})).then(j => (!r.ok || !j.ok) ? { ok: false, error: errText(r.status, j && j.error) } : j))
      .catch(() => ({ ok: false, error: errText(0) }));
  }
  const post = (path, body) => call(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  window.Arena = {
    submit: e => post("/arena/submit", e),
    list: () => call("/arena/list?n=60", { method: "GET" }),
    result: (id, oppWin) => post("/arena/result", { id, oppWin }),
    readMine() { try { const a = JSON.parse(localStorage.getItem(MINE_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
    addMine(m) { const a = [m].concat(window.Arena.readMine()).slice(0, MAX_MINE); try { localStorage.setItem(MINE_KEY, JSON.stringify(a)); } catch (e) { } },
  };
})();

// 冒険を終えたときのキャラ → 登録する形（floor は到達した階、cleared は踏破）
function arenaEntryFromPlayer(p, name, floor, cleared) {
  const reel = (p.heroReel || p.reel || []).map(s => (s && s.id) || "miss");   // 英雄の軍勢の途中なら元のリール
  return { name, job: p.id, hp: Math.round(p.maxHp), atk: Math.round(p.atk), mag: Math.round(p.mag), def: Math.round(p.def), mp: Math.round(p.maxMp || 0), reel, floor: Math.max(1, Math.min(30, Math.round(floor || 1))), cleared: !!cleared };
}
function arenaJob(id) { return JOBS.find(j => j.id === id) || JOBS[0]; }
function arenaJobTitle(id) { const v = JOB_VISUALS[id]; return (v && v.title) || arenaJob(id).name; }

// 自分のキャラ → ダンジョンの player と同じ形
function arenaFighter(m) {
  const job = arenaJob(m.job);
  const reel = (m.reel || []).map(id => ({ ...(MOVES_BY_ID[id] || MOVES_BY_ID.miss) }));
  return { ...job, hp: m.hp, maxHp: m.hp, atk: m.atk, mag: m.mag, def: m.def, mp: m.mp, maxMp: m.mp,
    gold: 0, inventory: [], totalRarity: 0, totalDamage: 0, lowRare: false, reel };
}

// 相手のキャラ → 敵。技はプレイヤーと同じ処理で動く（05-app.js の doGhostSkill。doPlayerSkill の自分と相手を入れかえたもの）
function arenaGhost(o) {
  const job = arenaJob(o.job);
  return { arena: true, id: job.id, name: o.name, emoji: job.emoji, img: (window.JOB_PORTRAITS || {})[job.id],
    hp: o.hp, maxHp: o.hp, atk: o.atk, mag: o.mag, def: o.def, mp: o.mp, maxMp: o.mp, gold: 0, inventory: [],
    rarity: "boss", isBoss: false,   // ボス扱いにしない（死神の宣告などはこちらと同じように効く）
    reel: (o.reel || []).map(id => ({ ...(MOVES_BY_ID[id] || MOVES_BY_ID.miss) })) };
}
// ── 小さな部品 ──
function ArenaReelIcons({ reel, size }) {
  const E = React.createElement;
  return E("div", { style: { display: "flex", gap: 3, flexWrap: "wrap" } }, (reel || []).map((id, i) => {
    const mv = MOVES_BY_ID[id] || MOVES_BY_ID.miss;
    return E("span", { key: i, title: mv.label, style: { display: "inline-flex", border: "1px solid " + (mv.id === "miss" ? "#333" : mv.color + "77"), borderRadius: 3, padding: 1, background: "rgba(0,0,0,.35)" } }, E(SkillIcon, { slot: mv, size: size || 22 }));
  }));
}
function ArenaCard({ m, right, sel, onClick }) {
  const E = React.createElement;
  const pic = (window.JOB_PORTRAITS || {})[m.job];
  return E("div", { onClick, style: { display: "flex", gap: 8, alignItems: "center", padding: "7px 8px", borderRadius: 5, cursor: onClick ? "pointer" : "default",
      border: "1px solid " + (sel ? "#e8b73a" : "#5a4018"), background: sel ? "linear-gradient(180deg,#2a1d0a,#120c05)" : "linear-gradient(180deg,rgba(26,18,8,.95),rgba(10,7,4,.95))",
      boxShadow: sel ? "0 0 10px rgba(232,183,58,.35)" : "inset 0 0 10px rgba(0,0,0,.6)" } },
    pic ? E("img", { src: pic, alt: "", draggable: false, style: { width: 46, height: 46, objectFit: "cover", objectPosition: "50% 20%", borderRadius: 4, border: "1px solid #6a4a14", flex: "0 0 auto" } }) : null,
    E("div", { style: { flex: 1, minWidth: 0 } },
      E("div", { style: { display: "flex", gap: 6, alignItems: "baseline", flexWrap: "wrap" } },
        E("span", { "data-raw": "1", style: { color: "#f1e3b5", fontSize: 14 } }, m.name || "名無し"),
        E("span", { style: { color: "#a08a60", fontSize: 10 } }, arenaJobTitle(m.job)),
        m.floor ? E("span", { style: { color: m.cleared ? "#e8c040" : "#9a8a6a", fontSize: 10 } }, m.cleared ? "踏破" : "到達 B" + m.floor + "F") : null),
      E("div", { style: { color: "#8a7a5a", fontSize: 10, margin: "2px 0 3px" } }, "HP " + m.hp + "  ATK " + m.atk + "  MAG " + m.mag + "  DEF " + m.def),
      E(ArenaReelIcons, { reel: m.reel, size: 20 })),
    right || null);
}

// ── クリア画面の「対戦に登録」──
const SENT_ARENA = new WeakSet();
function ArenaSubmitBox({ player, floor, cleared }) {
  const E = React.createElement;
  const [status, setStatus] = React.useState(() => (player && SENT_ARENA.has(player)) ? "done" : "idle");
  const [err, setErr] = React.useState("");
  if (!player) return null;
  const send = () => {
    if (status !== "idle") return;
    let nm = ""; try { nm = localStorage.getItem("dungeonRankingName") || ""; } catch (e) { }
    nm = Array.from(nm.trim()).slice(0, 12).join("") || "名無し";
    const entry = arenaEntryFromPlayer(player, nm, cleared ? 30 : floor, cleared);
    setStatus("sending"); setErr("");
    Arena.submit(entry).then(res => {
      if (res.ok) { Arena.addMine({ ...entry, id: res.id, ts: Date.now() }); SENT_ARENA.add(player); setStatus("done"); SE.sys("reward"); }
      else { setStatus("idle"); setErr(res.error || "登録できませんでした"); SE.sys("miss"); }
    });
  };
  return E("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6, maxWidth: 320, marginTop: 4 } },
    status === "done"
      ? E("p", { style: { color: "#9fdc9f", margin: 0, fontSize: 14 } }, "対戦に登録しました。タイトルの「対戦」で戦えます")
      : E(React.Fragment, null,
        E("p", { style: { color: "#c8b58a", margin: 0, fontSize: 12, lineHeight: 1.5 } }, "このキャラとリールを対戦に登録すると、ほかの人と戦えます（名前はランキングの欄のもの）"),
        E("button", { style: { ...S.btnPrimary, fontSize: 13, padding: "8px 18px" }, onClick: send, disabled: status === "sending" }, status === "sending" ? "送信中" : "対戦に登録")),
    err && E("p", { style: { color: "#e07058", margin: 0, fontSize: 12 } }, err));
}

// ── 対戦の画面（自分のキャラと相手をえらぶ）──
function ArenaScreen({ onBack, onFight }) {
  const E = React.createElement;
  const [mine] = React.useState(() => Arena.readMine());
  const [sel, setSel] = React.useState(0);
  const [list, setList] = React.useState(null);
  const [err, setErr] = React.useState("");
  const load = () => {
    setList(null); setErr("");
    Arena.list().then(r => { if (r.ok) setList(r.list || []); else { setErr(r.error); setList([]); } });
  };
  React.useEffect(load, []);
  const mineIds = new Set(mine.map(m => m.id));
  const opps = (list || []).filter(o => !mineIds.has(o.id));
  const me = mine[sel];
  const head = t => E("div", { style: { color: "#c8a050", fontSize: 13, margin: "14px 0 6px", letterSpacing: 1 } }, t);
  return E("div", { style: { ...S.root, padding: "16px 12px 30px", overflowY: "auto", background: "#0d0a07" } },
    E("h2", { style: { color: "#ffd24a", margin: "0 0 2px", fontSize: 24, textAlign: "center" } }, "対戦"),
    E("p", { style: { color: "#9a8a6a", fontSize: 12, margin: "0 0 4px", textAlign: "center" } }, "ほかの人のキャラとリールと戦う"),
    head("自分のキャラ"),
    mine.length
      ? E("div", { style: { display: "flex", flexDirection: "column", gap: 6 } }, mine.map((m, i) => E(ArenaCard, { key: (m.id || 0) + "_" + i, m, sel: i === sel, onClick: () => { setSel(i); SE.sys("select"); } })))
      : E("p", { style: { color: "#c8b58a", fontSize: 13, lineHeight: 1.6, margin: 0, padding: "8px 10px", border: "1px solid #5a4018", borderRadius: 5, background: "rgba(20,14,6,.9)" } },
        "まだ対戦に使えるキャラがいません。冒険が終わったとき（クリアでもゲームオーバーでも）の画面で「対戦に登録」を押すと、そのキャラで戦えます。"),
    head("相手をえらぶ"),
    list === null ? E("p", { style: { color: "#9a8a6a", fontSize: 13 } }, "読みこみ中…")
      : err ? E("p", { style: { color: "#e07058", fontSize: 13 } }, err)
      : !opps.length ? E("p", { style: { color: "#9a8a6a", fontSize: 13 } }, "相手がまだいません")
      : E("div", { style: { display: "flex", flexDirection: "column", gap: 6 } }, opps.map(o => E(ArenaCard, { key: o.id, m: o,
        right: E("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flex: "0 0 auto" } },
          E("span", { style: { color: "#e8c040", fontSize: 11, whiteSpace: "nowrap" } }, o.wins + "勝" + o.losses + "敗"),
          E("button", { style: { ...S.btnPrimary, fontSize: 13, padding: "6px 12px", opacity: me ? 1 : 0.4 }, disabled: !me, onClick: () => me && onFight(me, o) }, "戦う")) }))),
    E("div", { style: { display: "flex", gap: 10, justifyContent: "center", marginTop: 18 } },
      E("button", { style: { ...S.btnPrimary, fontSize: 12, padding: "8px 16px" }, onClick: load }, "更新"),
      E("button", { style: S.btnPrimary, onClick: onBack }, "戻る")));
}

// ── 対戦の結果 ──
const ARENA_SENT = new Set();
function ArenaResultScreen({ res, onAgain, onList, onTitle }) {
  const E = React.createElement;
  React.useEffect(() => {
    if (!res || ARENA_SENT.has(res.n) || !res.opp || !res.opp.id) return;
    ARENA_SENT.add(res.n);
    Arena.result(res.opp.id, !res.win);   // 相手（登録されたキャラ）の勝ち負けを数える
  }, [res && res.n]);
  if (!res) return null;
  const win = res.win;
  return E("div", { style: { ...S.root, justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 14,
      background: win ? "radial-gradient(ellipse at 50% 40%,#1a1404,#080600 60%,#000)" : "radial-gradient(ellipse at 50% 40%,#1a0404,#050202 60%,#000)" } },
    E("h2", { style: { color: win ? "#e8c040" : "#cc2200", margin: 0, letterSpacing: 6, fontSize: 44, textShadow: win ? "0 0 20px #aa8800,0 2px 6px #000" : "0 0 20px #aa2200,0 2px 6px #000" } }, win ? "勝利！" : "敗北…"),
    E("div", { style: { width: "100%", maxWidth: 340 } }, E(ArenaCard, { m: res.opp })),
    E("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", marginTop: 6 } },
      E("button", { style: { ...S.btnPrimary, fontSize: 13, padding: "8px 14px" }, onClick: onAgain }, "もう一度戦う"),
      E("button", { style: { ...S.btnPrimary, fontSize: 13, padding: "8px 14px" }, onClick: onList }, "ほかの相手"),
      E("button", { style: { ...S.btnPrimary, fontSize: 13, padding: "8px 14px" }, onClick: onTitle }, "タイトルへ戻る")));
}
