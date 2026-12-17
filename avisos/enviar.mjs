// Robô de avisos do Desafio Degrau a Degrau.
// Roda no GitHub a cada 5 minutos. Quando a comissão libera um quiz, avisa todos os
// celulares que ativaram os avisos. Enquanto o quiz estiver liberado, manda um lembrete
// por dia útil (às 10h) para quem ainda não respondeu. O botão "Enviar lembrete agora"
// do painel também é atendido aqui.
import webpush from 'web-push';

const API_KEY = process.env.FB_API_KEY || 'AIzaSyDQi8T1g-Qell183zOcTL6ZeNtughw1doc';
const PROJETO = process.env.FB_PROJETO || 'degrau-placas';
const AUTH = process.env.FB_AUTH_URL || 'https://identitytoolkit.googleapis.com';
const FS = (process.env.FB_FS_URL || 'https://firestore.googleapis.com') + `/v1/projects/${PROJETO}/databases/(default)/documents`;
const EMAIL = 'avisos@degrau-placas.app';
const SENHA = process.env.AVISOS_SENHA;
const APP = process.env.APP_URL || 'https://diegokkim8-crypto.github.io/degrau-a-degrau-placas/';
const AGORA = process.env.AGORA ? new Date(process.env.AGORA) : new Date();
if (!SENHA) { console.log('Falta o segredo AVISOS_SENHA no GitHub.'); process.exit(0); }

/* ---------- Firestore pela API REST ---------- */
let token = '';
const h = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + token });
const de = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue
  : 'booleanValue' in v ? v.booleanValue : 'timestampValue' in v ? new Date(v.timestampValue) : 'nullValue' in v ? null
  : 'arrayValue' in v ? (v.arrayValue.values || []).map(de) : 'mapValue' in v ? obj(v.mapValue.fields || {}) : null;
const obj = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, de(v)]));
const para = x => x === null ? { nullValue: null } : x instanceof Date ? { timestampValue: x.toISOString() } : typeof x === 'boolean' ? { booleanValue: x }
  : Number.isInteger(x) ? { integerValue: String(x) } : typeof x === 'number' ? { doubleValue: x } : { stringValue: String(x) };
async function ler(caminho) {
  const r = await fetch(`${FS}/${caminho}`, { headers: h() });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`ler ${caminho}: ${r.status} ${await r.text()}`);
  return obj((await r.json()).fields || {});
}
async function listar(colecao) {
  const out = []; let pg = '';
  do {
    const r = await fetch(`${FS}/${colecao}?pageSize=300${pg ? '&pageToken=' + pg : ''}`, { headers: h() });
    if (!r.ok) throw new Error(`listar ${colecao}: ${r.status} ${await r.text()}`);
    const j = await r.json();
    (j.documents || []).forEach(d => out.push({ id: d.name.split('/').pop(), ...obj(d.fields || {}) }));
    pg = j.nextPageToken || '';
  } while (pg);
  return out;
}
async function gravar(caminho, dados) {
  const campos = Object.keys(dados), q = campos.map(c => 'updateMask.fieldPaths=' + encodeURIComponent(c)).join('&');
  const r = await fetch(`${FS}/${caminho}?${q}`, { method: 'PATCH', headers: h(), body: JSON.stringify({ fields: Object.fromEntries(campos.map(c => [c, para(dados[c])])) }) });
  if (!r.ok) throw new Error(`gravar ${caminho}: ${r.status} ${await r.text()}`);
}
async function apagar(caminho) { await fetch(`${FS}/${caminho}`, { method: 'DELETE', headers: h() }); }

/* ---------- entrada ---------- */
async function entrar() {
  const r = await fetch(`${AUTH}/v1/accounts:signInWithPassword?key=${API_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: SENHA, returnSecureToken: true }) });
  const j = await r.json();
  if (!r.ok) throw new Error('Não consegui entrar com a conta de avisos: ' + JSON.stringify(j.error && j.error.message));
  token = j.idToken;
}

/* data e hora em Brasília */
const partes = d => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false, weekday: 'short' })
  .formatToParts(d).map(p => [p.type, p.value]));
const diaBR = d => { const p = partes(d); return `${p.year}-${p.month}-${p.day}`; };

async function main() {
  await entrar();
  // chaves dos avisos: criadas uma vez só, na primeira vez que o robô roda
  let chaves = await ler('config/push');
  if (!chaves || !chaves.publicKey) {
    const k = webpush.generateVAPIDKeys();
    await gravar('config/push', { publicKey: k.publicKey, privateKey: k.privateKey });
    await gravar('config/pushPublico', { publicKey: k.publicKey });
    chaves = k; console.log('Chaves de aviso criadas.');
  }
  webpush.setVapidDetails('mailto:scredicopa@gmail.com', chaves.publicKey, chaves.privateKey);

  const quiz = await ler('config/quiz'), notif = (await ler('config/notif')) || {};
  if (!quiz || !quiz.ativo || !quiz.id) { console.log('Nenhum quiz liberado.'); return; }
  const marca = quiz.id + '@' + (quiz.liberadoEm ? quiz.liberadoEm.toISOString() : '');
  const p = partes(AGORA), hoje = diaBR(AGORA), util = !['Sat', 'Sun'].includes(p.weekday), hora = +p.hour % 24;
  const pedido = notif.pedido instanceof Date ? notif.pedido.getTime() : 0, atendido = notif.pedidoAtendido instanceof Date ? notif.pedidoAtendido.getTime() : 0;

  let tipo = null;
  if (notif.ultimoQuiz !== marca) tipo = 'novo';
  else if (pedido && pedido > atendido) tipo = 'pedido';
  else if (util && hora >= 10 && hora < 18 && notif.ultimoLembrete !== hoje && quiz.liberadoEm && diaBR(quiz.liberadoEm) !== hoje) tipo = 'lembrete';
  if (!tipo) { console.log('Nada para enviar agora.'); return; }

  const respondeu = new Set((await listar('quizRespostas')).filter(r => r.quizId === quiz.id).map(r => r.matricula));
  const subs = (await listar('pushSubs')).filter(s => s.sub && !respondeu.has(s.matricula));
  const titulo = tipo === 'novo' ? '🎯 Quiz liberado!' : '🎯 Seu quiz está esperando';
  const corpo = `${quiz.titulo || 'Quiz'}: acerte tudo e ganhe +${quiz.bonus || 0} degraus. Faça um check-in em uma placa da escada para responder.`;
  const carga = JSON.stringify({ title: titulo, body: corpo, url: APP, tag: 'quiz-' + quiz.id });
  let ok = 0, fora = 0, erro = 0;
  for (const s of subs) {
    try { await webpush.sendNotification(JSON.parse(s.sub), carga, { TTL: 6 * 3600, urgency: 'high' }); ok++; }
    catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) { await apagar('pushSubs/' + s.id); fora++; }
      else { erro++; console.log('Falha ao enviar para', s.matricula, e.statusCode || '', (e.body || e.message || '').toString().slice(0, 200)); }
    }
  }
  const upd = { ultimoEnvio: AGORA, ultimoEnvioQtd: ok, ultimoEnvioTipo: tipo };
  if (tipo === 'novo') Object.assign(upd, { ultimoQuiz: marca, ultimoLembrete: hoje });
  if (tipo === 'pedido') upd.pedidoAtendido = AGORA;
  if (tipo === 'lembrete') upd.ultimoLembrete = hoje;
  await gravar('config/notif', upd);
  console.log(`Aviso "${tipo}": ${ok} enviados, ${fora} celulares desativados, ${erro} falhas, ${respondeu.size} já tinham respondido.`);
}
// erro não derruba o agendamento (o GitHub mandaria e-mail de falha a cada 5 minutos)
main().catch(e => { console.log('ERRO:', e.message || e); process.exit(0); });
