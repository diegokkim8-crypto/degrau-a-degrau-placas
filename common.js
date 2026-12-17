// Funções compartilhadas pelo app e pelo painel.
(function () {
  const C = window.DDG;
  C.configurado = !/COLE_AQUI/.test(C.firebase.apiKey);
  if (C.configurado) {
    firebase.initializeApp(C.firebase);
    C.db = firebase.firestore();
    try { C.db.settings({ experimentalForceLongPolling: true, merge: true }); } catch (e) {}
    try { C.db.enablePersistence().catch(() => {}); } catch (e) {}
  }
  const partes = d => {
    const p = {};
    new Intl.DateTimeFormat("pt-BR", { timeZone: C.fuso, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(d).forEach(x => { p[x.type] = x.value; });
    if (p.hour === "24") p.hour = "00";
    return p;
  };
  // espera no máximo ms; se a rede travar, devolve erro 'tempo' em vez de ficar parado
  C.comTempo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'tempo' }), ms))]);
  C.semRede = 'Sem conexão com o sistema nesta rede. Se estiver no Wi-Fi da empresa, tente pelo 4G/5G e avise a comissão.';
  // endereço direto do banco (usado para conferências rápidas, sem depender da conexão ao vivo)
  C.fsRest = 'https://firestore.googleapis.com/v1/projects/' + ((C.firebase && C.firebase.projectId) || '') + '/databases/(default)/documents';
  Object.assign(C, {
    esc: s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    dia: d => { const p = partes(d); return p.year + "-" + p.month + "-" + p.day; },
    mes: d => { const p = partes(d); return p.year + "-" + p.month; },
    ano: d => +partes(d).year,
    hora: d => { const p = partes(d); return p.hour + ":" + p.minute; },
    horaNum: d => +partes(d).hour,
    br: d => { const p = partes(d); return p.day + "/" + p.month + "/" + p.year; },
    fmt: n => Number(n || 0).toLocaleString("pt-BR"),
    clean: s => String(s || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 12),
    dg: a => C.degraus[a] || 0,
    acumulado: a => { let t = 0; for (let i = 1; i <= a; i++) t += C.degraus[i] || 0; return t; },
    ls: {
      get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
      set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    },
    msg(el, t, err) { el.textContent = t; el.classList.toggle("err", !!err); el.classList.toggle("ok", !err && !!t); }
  });
})();
