// ── オンラインランキング（Cloudflare Workers + D1）──────────────────────
// 窓口のプログラムは ../../ranking-server/worker.js（表は schema.sql、設定は wrangler.toml）。
// 点数の形・範囲の確認と、同じ回線からの連続登録（20秒以内）の拒否は窓口でやる。
// 2026-12-09 に復活。apiURL を空にすると「この端末内ランキング」（localStorage）として動く。
window.RANKING_CONFIG = {
  apiURL: "https://dungeon-ranking.rakugaki-studio.workers.dev",  // 末尾の / はなし
  maxEntries: 100,
};
window.Ranking = (function () {
  var LS_KEY = "dungeonRankingLocal";
  function cfg() { return window.RANKING_CONFIG || {}; }
  function apiBase() { return String(cfg().apiURL || "").replace(/\/+$/, ""); }
  function isOnline() { return /^https:\/\//.test(apiBase()); }
  function sortTrim(arr, n) {
    arr.sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
    return arr.slice(0, n || cfg().maxEntries || 100);
  }
  function mkEntry(name, floor, score) {
    return {
      name: Array.from(String(name || "名無し")).slice(0, 12).join(""),
      floor: Math.max(0, Math.round(floor || 0)),
      score: Math.max(0, Math.round(score || 0)),
      ts: Date.now(),
    };
  }
  function errText(status, code) {
    if (status === 429) return "続けて登録できません。20秒ほど待ってからもう一度";
    if (status === 400) return "記録を受けつけられませんでした（" + (code || status) + "）";
    return "ランキングにつながりません";
  }
  function localRead() { try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]") || []; } catch (e) { return []; } }
  function localWrite(arr) { try { localStorage.setItem(LS_KEY, JSON.stringify(arr)); } catch (e) { } }
  function submit(name, floor, score) {
    var entry = mkEntry(name, floor, score);
    if (!isOnline()) { var arr = localRead(); arr.push(entry); localWrite(sortTrim(arr)); return Promise.resolve({ ok: true, online: false }); }
    return fetch(apiBase() + "/submit", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: entry.name, floor: entry.floor, score: entry.score }),
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || !j.ok) return { ok: false, error: errText(r.status, j && j.error) };
        return { ok: true, online: true };
      });
    }).catch(function () { return { ok: false, error: errText(0) }; });
  }
  function fetchTop(n) {
    if (!isOnline()) return Promise.resolve({ ok: true, online: false, list: sortTrim(localRead(), n || 50) });
    return fetch(apiBase() + "/top?n=" + (n || 50), { method: "GET" })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !j.ok) return { ok: false, error: errText(r.status, j && j.error), list: [] };
          return { ok: true, online: true, list: sortTrim(j.list || [], n || 50) };
        });
      }).catch(function () { return { ok: false, error: errText(0), list: [] }; });
  }
  return { submit: submit, fetchTop: fetchTop, isOnline: isOnline };
})();
