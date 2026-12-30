/* Motor da conversa. Textos, vídeos e ajustes ficam em config.js */
(() => {
"use strict";
const cfg = window.CHAT_CONFIG, roteiro = cfg.roteiro;
const $ = id => document.getElementById(id);
const lista = $("message-list"), conversa = $("conversation"), escolhas = $("choices"), digitandoEl = $("typing-row");
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const query = new URLSearchParams(location.search);
const TESTE = query.has("teste"); // ?teste=1 acelera a conversa para conferir tudo rápido

let rodada = 0, indice = 0, travado = true, seguir = true;
let ultimoLado = "", ultimoTexto = "", faseAtual = 1, viuVideo1 = false;
let respostas = {}, valores = {};
const esperas = new Map();

/* ---------- eventos para Pixel / GTM ---------- */
const enviados = {};
function evento(nome, dados) {
  try {
    (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: nome }, dados));
    // as respostas (peso, altura, físico) não vão para a Meta, que proíbe receber dados de saúde
    if (typeof window.fbq === "function" && nome !== "QuizResposta") window.fbq("trackCustom", nome, dados);
  } catch (e) {}
}
function marcarEtapa(etapa, ordem) {
  if (enviados[etapa]) return;
  enviados[etapa] = true;
  evento("QuizEtapa", { etapa, ordem });
}

/* ---------- memória do lead (localStorage + cookie) ---------- */
const CHAVE = cfg.chave || "t10_type_v1", ret = cfg.retorno && cfg.retorno.ligado ? cfg.retorno : null;
function apagarMarca() {
  try { localStorage.removeItem(CHAVE); } catch (e) {}
  try { document.cookie = CHAVE + "=; max-age=0; path=/"; } catch (e) {}
}
function lerMarca() {
  let s = null;
  try { s = localStorage.getItem(CHAVE); } catch (e) {}
  if (!s) try { const m = new RegExp("(?:^|;\\s*)" + CHAVE + "=([^;]*)").exec(document.cookie); if (m) s = decodeURIComponent(m[1]); } catch (e) {}
  if (!s) return null;
  try {
    const o = JSON.parse(s);
    if (typeof o.t === "number" && Date.now() - o.t <= ret.dias * 864e5) return o;
  } catch (e) {}
  apagarMarca();
  return null;
}
function gravarMarca(etapa, fim) {
  if (!ret) return;
  const s = JSON.stringify({ t: Date.now(), fim: !!fim, etapa, r: respostas, v: valores });
  try { localStorage.setItem(CHAVE, s); } catch (e) {}
  try { document.cookie = CHAVE + "=" + encodeURIComponent(s) + "; max-age=" + ret.dias * 86400 + "; path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : ""); } catch (e) {}
}
if (query.get("reset") === "1") apagarMarca(); // ?reset=1 esquece o lead
const marca = ret ? lerMarca() : null;

/* ---------- textos variáveis ---------- */
const mapas = {};
for (const [nome, v] of Object.entries(cfg.variaveis)) {
  const mapa = {};
  for (const [chave, texto] of Object.entries(v.textos)) {
    let combos = [[]];
    for (const parte of chave.split("|")) combos = combos.flatMap(c => parte.split(",").map(x => [...c, x.trim()]));
    combos.forEach(c => { mapa[c.join("|")] = texto; });
  }
  mapas[nome] = { de: v.de, mapa };
}
const trocar = t => t.replace(/\{(\w+)\}/g, (tudo, nome) => {
  const m = mapas[nome];
  if (m) return m.mapa[m.de.map(e => respostas[e]).join("|")] || "";
  return valores[nome] ? valores[nome].v + " " + valores[nome].rotulo : tudo;
});
const preparar = msgs => (msgs || [])
  .map(m => typeof m === "string" ? { texto: trocar(m) } : m.texto ? Object.assign({}, m, { texto: trocar(m.texto) }) : m)
  .filter(m => m.texto === undefined || m.texto.trim());
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rico = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

/* ---------- avatar e nome ---------- */
function pintarAvatar(el) {
  const img = new Image();
  img.alt = "";
  img.onerror = () => { el.textContent = cfg.iniciais; };
  img.src = cfg.avatar;
  el.replaceChildren(img);
}
document.querySelectorAll("[data-avatar]").forEach(pintarAvatar);
document.querySelectorAll("[data-name]").forEach(el => { el.textContent = cfg.nome; });
document.title = cfg.nome + " · Conversa";
$("profile-button").setAttribute("aria-label", "Informações de " + cfg.nome);

/* ---------- progresso, tempo e rolagem ---------- */
function progresso(etapa) {
  const f = cfg.fases.findIndex(x => x.includes(etapa));
  if (f < 0) return;
  const dentro = (cfg.fases[f].indexOf(etapa) + 1) / cfg.fases[f].length;
  faseAtual = f + 1;
  $("progresso-cheio").style.width = Math.min(100, (f + dentro * .7) / (cfg.fases.length - 1) * 100) + "%";
  document.querySelectorAll("#progresso i").forEach((p, i) => p.classList.toggle("feito", i <= f));
  $("progresso").setAttribute("aria-valuenow", faseAtual);
  $("fase-atual").textContent = faseAtual;
}
const pausa = ms => new Promise(ok => {
  const id = setTimeout(() => { esperas.delete(id); ok(); }, TESTE ? Math.min(ms, 60) : ms);
  esperas.set(id, ok);
});
function tempoLeitura() {
  const L = cfg.leitura;
  if (ultimoTexto === "[midia]") return L.midia;
  if (!ultimoTexto) return L.inicial;
  return Math.min(L.maximo, Math.max(L.minimo, L.folga + ultimoTexto.trim().split(/\s+/).length * L.porPalavra));
}
const distancia = () => conversa.scrollHeight - conversa.scrollTop - conversa.clientHeight;
function rolar(forcar) {
  if (forcar) seguir = true;
  if (seguir) conversa.scrollTo({ top: conversa.scrollHeight, behavior: semMovimento ? "instant" : "smooth" });
}
conversa.addEventListener("scroll", () => { $("scroll-bottom").hidden = distancia() < 140; }, { passive: true });
conversa.addEventListener("wheel", e => { if (e.deltaY < 0) seguir = false; else if (distancia() < 100) seguir = true; }, { passive: true });
let toqueY = 0;
conversa.addEventListener("touchstart", e => { toqueY = e.touches[0].clientY; }, { passive: true });
conversa.addEventListener("touchmove", e => { if (e.touches[0].clientY > toqueY + 6) seguir = false; else if (distancia() < 100) seguir = true; }, { passive: true });
$("scroll-bottom").addEventListener("click", () => rolar(true));

/* ---------- balões ---------- */
function digitando(ligado, gravando) {
  digitandoEl.classList.toggle("group-start", ultimoLado !== "received");
  digitandoEl.hidden = !ligado;
  $("profile-status").textContent = ligado ? (gravando ? "gravando áudio..." : "digitando...") : cfg.status;
  if (ligado) rolar();
}
const cria = (tag, classe, pai, texto) => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  if (pai) pai.append(e);
  return e;
};
function balao(lado, texto, classe) {
  const linha = cria("div", "message-row " + lado + (lado !== ultimoLado ? " group-start" : ""));
  if (lado === "received") {
    const av = cria("span", "avatar mini-avatar", linha);
    av.setAttribute("aria-hidden", "true");
    pintarAvatar(av);
  }
  const bolha = cria("div", "bubble " + (classe || ""), linha), corpo = cria("div", "bubble-body", bolha);
  if (texto) corpo.innerHTML = rico(texto);
  lista.append(linha);
  ultimoLado = lado;
  ultimoTexto = texto || "[midia]";
  rolar();
  return { linha, bolha, corpo };
}

/* ---------- áudio ---------- */
const VELOCIDADES = [1, 1.5, 2];
const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
const PLAY = svg("M7 4.6v14.8c0 .9 1 1.4 1.7.9l11-7.4c.7-.4.7-1.4 0-1.8l-11-7.4C8 3.2 7 3.7 7 4.6z");
const PAUSE = svg("M7 4h3.5v16H7zM13.5 4H17v16h-3.5z");
const MIC = svg("M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 1 0-7 0v6A3.5 3.5 0 0 0 12 15zm6.2-3.5a6.2 6.2 0 0 1-12.4 0H4a8 8 0 0 0 7 7.9V23h2v-3.6a8 8 0 0 0 7-7.9z");
const tocador = new Audio();
tocador.preload = "auto";
let audios = [], atual = null, velocidade = 1;
const relogio = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

function pintarAudio(a) {
  const tocando = a === atual && !tocador.paused, fracao = Math.min(1, a.pos / a.segundos);
  a.barras.forEach((b, i) => b.classList.toggle("dita", (i + .5) / a.barras.length <= fracao));
  a.ponto.style.left = fracao * 100 + "%";
  a.faixa.value = a.pos;
  a.faixa.setAttribute("aria-valuetext", relogio(a.pos) + " de " + relogio(a.segundos));
  a.tempo.textContent = relogio(tocando || a.pos ? a.pos : a.segundos);
  if (a.tocando !== tocando) {
    a.tocando = tocando;
    a.botao.innerHTML = tocando ? PAUSE : PLAY;
    a.botao.setAttribute("aria-label", tocando ? "Pausar áudio" : "Ouvir áudio");
  }
}
function carregarAudio(a) {
  if (atual === a) return;
  const antes = atual;
  if (antes) tocador.pause();
  atual = a;
  if (antes) pintarAudio(antes);
  tocador.src = a.src;
  if (a.pos) tocador.currentTime = a.pos;
}
function tocarAudio(a) {
  carregarAudio(a);
  if (tocador.error) tocador.load();
  a.falhou = false;
  a.iniciado = true;
  a.linha.classList.add("ouvido");
  tocador.defaultPlaybackRate = tocador.playbackRate = velocidade;
  const p = tocador.play();
  if (p) p.catch(e => { if (atual === a && e.name === "NotSupportedError") a.falhou = true; pintarAudio(a); });
}
function pintarVelocidade(a) {
  a.rapidez.textContent = String(velocidade).replace(".", ",") + "x";
  a.rapidez.classList.toggle("ligada", velocidade !== 1);
  a.rapidez.setAttribute("aria-label", "Velocidade " + a.rapidez.textContent + ", toque para mudar");
}
function acompanhar() {
  if (!atual || tocador.paused) return;
  atual.pos = tocador.currentTime;
  pintarAudio(atual);
  requestAnimationFrame(acompanhar);
}
tocador.addEventListener("play", () => { if (atual) pintarAudio(atual); requestAnimationFrame(acompanhar); });
tocador.addEventListener("pause", () => { if (atual) pintarAudio(atual); });
tocador.addEventListener("error", () => { if (atual) { atual.falhou = true; pintarAudio(atual); } });
tocador.addEventListener("ended", () => {
  const a = atual;
  if (!a) return;
  a.terminou = true;
  a.pos = 0;
  pintarAudio(a);
  const prox = audios[audios.indexOf(a) + 1];
  if (prox && prox.continua && !prox.iniciado) tocarAudio(prox); // emenda o áudio 3 no 2
});
const pararAudio = () => { if (!tocador.paused) tocador.pause(); };

function mostrarAudio(m) {
  const { linha, bolha, corpo } = balao("received", "", "audio-message");
  linha.classList.add("com-audio");
  cria("span", "audio-mic", linha.firstElementChild).innerHTML = MIC;
  const botao = cria("button", "audio-play", corpo), meio = cria("div", "audio-meio", corpo), onda = cria("div", "audio-onda", meio);
  const barras = [...m.onda].map(n => { const b = cria("i", "", onda); b.style.height = 3 + n * 2.4 + "px"; return b; });
  const ponto = cria("span", "audio-ponto", onda), faixa = cria("input", "audio-faixa", onda);
  Object.assign(faixa, { type: "range", min: 0, max: m.segundos, step: .1 });
  faixa.setAttribute("aria-label", "Posição do áudio");
  const a = { src: m.audio, segundos: m.segundos, continua: m.continua, pos: 0, linha, botao, barras, ponto, faixa,
    tempo: cria("span", "audio-tempo", meio), rapidez: cria("button", "audio-rapidez", corpo) };
  if (m.transcricao) {
    const caixa = cria("div", "audio-texto", bolha);
    cria("p", "", caixa, m.transcricao);
    const ler = cria("button", "", caixa, "Ler mais");
    ler.setAttribute("aria-expanded", "false");
    ler.addEventListener("click", () => {
      const aberto = caixa.classList.toggle("aberto");
      ler.textContent = aberto ? "Ler menos" : "Ler mais";
      ler.setAttribute("aria-expanded", String(aberto));
      a.leitura = aberto ? Math.min(15000, m.transcricao.split(" ").length * 250) : 0; // dá tempo de ler
      if (aberto && a === audios[audios.length - 1]) rolar();
    });
  }
  const anterior = audios[audios.length - 1];
  audios.push(a);
  botao.addEventListener("click", () => { if (a === atual && !tocador.paused) tocador.pause(); else tocarAudio(a); });
  a.rapidez.addEventListener("click", () => {
    velocidade = VELOCIDADES[(VELOCIDADES.indexOf(velocidade) + 1) % VELOCIDADES.length];
    tocador.defaultPlaybackRate = tocador.playbackRate = velocidade;
    audios.forEach(pintarVelocidade);
  });
  faixa.addEventListener("input", () => {
    a.pos = Math.min(Number(faixa.value), a.segundos - .1);
    if (a === atual) tocador.currentTime = a.pos;
    pintarAudio(a);
  });
  pintarAudio(a);
  pintarVelocidade(a);
  ultimoTexto = "";
  rolar();
  if (a.continua && anterior && anterior.terminou) tocarAudio(a);
  else if (tocador.paused) carregarAudio(a);
  return a;
}
/* Segue quando o áudio termina, ou após alguns segundos sem ninguém dar play */
async function esperarAudio(a, limite, minha) {
  let parado = 0;
  while (minha === rodada && !a.terminou && !a.falhou && parado < Math.max(limite, a.leitura || 0)) {
    await pausa(200);
    parado = tocador.paused ? parado + (TESTE ? 2000 : 200) : 0;
  }
}

/* ---------- vídeo ---------- */
let videoAtual = null;
function mostrarVideo(m) {
  pararAudio();
  const v = m.video, { corpo } = balao("received", "", "video-message");
  if (v.vturb) {
    const p = document.createElement("vturb-smartplayer"), id = v.vturb.elemento || "vid-" + v.vturb.id;
    p.id = id;
    cria("div", "vturb-player-placeholder", p).style.cssText = "width:100%;padding:" + (v.vturb.proporcao || 177.78) + "% 0 0;background:#000";
    corpo.append(p);
    const meu = videoAtual = { tipo: "vturb", el: p, nome: m.nome };
    const s = document.createElement("script"); // recriado a cada vez para o player montar de novo ao recomeçar
    s.src = v.vturb.script; s.async = true;
    s.onerror = () => {
      meu.falhou = true;
      corpo.replaceChildren();
      cria("div", "video-vazio", corpo).innerHTML = PLAY + "<b>" + esc(m.nome) + "</b><span>O vídeo não carregou aqui.</span>";
      if (meu.libera) meu.libera();
    };
    document.head.append(s);
  } else if (v.mp4) {
    const el = cria("video", "", corpo);
    Object.assign(el, { src: v.mp4, controls: true, playsInline: true, preload: "metadata" });
    if (v.capa) el.poster = v.capa;
    el.play().catch(() => {});
    videoAtual = { tipo: "mp4", el };
  } else {
    const vazio = cria("div", "video-vazio", corpo);
    vazio.innerHTML = PLAY + "<b>" + esc(m.nome) + "</b><span>Espaço reservado. O vídeo entra aqui.</span>";
    videoAtual = { tipo: "vazio" };
  }
  rolar(true);
  [400, 1200, 2500].forEach(ms => setTimeout(rolar, ms));
}
/* Mostra o botão só quando o vídeo chega ao segundo combinado */
function liberarComVideo(segundos, minha, mostrar) {
  const v = videoAtual;
  let feito = false;
  const libera = () => { if (feito || minha !== rodada) return; feito = true; mostrar(); };
  v.libera = libera;
  if (TESTE || !segundos || v.falhou || v.tipo === "vazio") { setTimeout(libera, 900); return; }
  if (v.tipo === "mp4") {
    v.el.addEventListener("timeupdate", () => { if (v.el.currentTime >= segundos) libera(); });
    v.el.addEventListener("ended", libera);
    v.el.addEventListener("error", libera);
    return;
  }
  const classe = "libera-" + v.nome.replace(/\W/g, "");
  const sinal = cria("span", classe, lista);
  sinal.style.display = "none";
  new MutationObserver((_, obs) => { if (sinal.style.display !== "none") { obs.disconnect(); libera(); } })
    .observe(sinal, { attributes: true, attributeFilter: ["style", "class"] });
  let pronto = false;
  const armar = () => {
    if (pronto) return;
    pronto = true;
    const mp4 = v.el.querySelector("video") || (v.el.shadowRoot && v.el.shadowRoot.querySelector("video"));
    if (mp4) mp4.addEventListener("ended", () => { if (!mp4.muted) libera(); }); // garantia: vídeo acabou, botão aparece
    try { v.el.displayHiddenElements(segundos, ["." + classe], { persist: true }); }
    catch (e) { setTimeout(libera, segundos * 1000); }
  };
  if (typeof v.el.displayHiddenElements === "function") armar();
  else v.el.addEventListener("player:ready", armar, { once: true });
  setTimeout(() => { if (!pronto) setTimeout(libera, segundos * 1000); }, 20000); // se o player não carregar
}

/* ---------- calibrando ---------- */
async function mostrarCarregando(m, minha) {
  const { bolha, corpo } = balao("received", "", "carregando");
  cria("div", "carr-texto", corpo, m.carregando);
  const cheio = cria("span", "", cria("div", "carr-barra", corpo)), pct = cria("div", "carr-pct", corpo, "0%");
  rolar();
  const total = TESTE ? 300 : m.duracao, inicio = performance.now();
  for (let p = 0; p < 1;) {
    await pausa(40);
    if (minha !== rodada) return;
    p = Math.min(1, (performance.now() - inicio) / total);
    const n = Math.round(p * 100);
    cheio.style.width = n + "%";
    pct.textContent = n + "%";
  }
  bolha.classList.add("pronto");
  pct.textContent = "100% ✅";
  ultimoTexto = "";
}

/* ---------- gráfico de evolução (sobe, desce ou mantém conforme a meta) ---------- */
function mostrarGrafico(g) {
  const a = valores[g.de], b = valores[g.para];
  if (!a || !b) return;
  const dif = b.base - a.base, dir = Math.abs(dif) < .3 ? 0 : Math.sign(dif);
  const y1 = [58, 105, 152][dir + 1], y2 = [152, 105, 58][dir + 1];
  const curva = "M34 " + y1 + " C120 " + (y1 - dir * 2) + ",170 " + (y2 + dir * 32) + ",270 " + y2;
  const etiqueta = (x, y, larg, fundo, cor, classe, texto) =>
    '<g class="g-pop ' + classe + '"><rect x="' + x + '" y="' + y + '" width="' + larg + '" height="24" rx="12" fill="' + fundo + '"/><text x="' + (x + larg / 2) + '" y="' + (y + 16.5) + '" font-size="13" font-weight="700" fill="' + cor + '" text-anchor="middle">' + texto + "</text></g>";
  const { corpo } = balao("received", "", "grafico-message");
  const id = "g" + rodada;
  corpo.innerHTML =
    '<svg viewBox="0 0 300 200" role="img" aria-label="' + esc("Hoje: " + a.v + " " + a.rotulo + ". Dia 30: " + b.v + " " + b.rotulo) + '">' +
    '<defs><linearGradient id="' + id + 'l" gradientUnits="userSpaceOnUse" x1="34" x2="270" y1="0" y2="0"><stop offset="0" stop-color="#e8665a"/><stop offset=".55" stop-color="#ee8a3c"/><stop offset="1" stop-color="#f2a71b"/></linearGradient>' +
    '<linearGradient id="' + id + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2a71b" stop-opacity=".28"/><stop offset="1" stop-color="#f2a71b" stop-opacity="0"/></linearGradient></defs>' +
    '<text x="12" y="16" font-size="13" font-weight="700" fill="#14161b">' + esc(g.titulo) + "</text>" +
    '<g stroke="#dfe3e6" stroke-dasharray="3 4"><path d="M24 62H288M24 104H288M24 146H288"/></g>' +
    '<path class="g-area" d="' + curva + ' L270 170 L34 170 Z" fill="url(#' + id + 'a)"/>' +
    '<path class="g-linha" pathLength="1" d="' + curva + '" fill="none" stroke="url(#' + id + 'l)" stroke-width="5"/>' +
    '<circle class="g-pop g-ini" cx="34" cy="' + y1 + '" r="7" fill="#e8665a" stroke="#fff" stroke-width="3"/>' +
    '<circle class="g-pulso" cx="270" cy="' + y2 + '" r="8" fill="#f2a71b"/>' +
    '<circle class="g-pop g-fim" cx="270" cy="' + y2 + '" r="8" fill="#f2a71b" stroke="#fff" stroke-width="3"/>' +
    etiqueta(24, y1 - 38 + (dir < 0 ? 4 : 0), 70, "#fdecea", "#c0392b", "g-ini", esc(a.v + " " + a.rotulo)) +
    etiqueta(198, y2 - 40 + (dir > 0 ? 6 : 0) - (dir < 0 ? 20 : 0), 90, "#f2a71b", "#14161b", "g-fim", '<tspan id="' + id + 'n">' + esc(b.v) + "</tspan> " + esc(b.rotulo) + " 🔥") +
    '<g font-size="12" fill="#667781" text-anchor="middle"><text x="34" y="190">Dia 1</text><text x="152" y="190">Dia 15</text><text x="270" y="190">Dia 30</text></g></svg>';
  /* o número corre do peso atual até a meta quando a linha chega no dia 30 */
  const num = corpo.querySelector("#" + id + "n"), de = a.base * (b.v / b.base);
  if (!semMovimento && dir) {
    num.textContent = Math.round(de);
    const t0 = performance.now() + 2050;
    const passo = t => {
      const p = Math.max(0, Math.min(1, (t - t0) / 900));
      num.textContent = Math.round(de + (b.v - de) * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  rolar();
}

/* ---------- sequência de mensagens ---------- */
async function enviar(msgs, minha) {
  travado = true;
  escolhas.replaceChildren();
  for (const m of preparar(msgs)) {
    if (minha !== rodada) return false;
    if (m.carregando) { await mostrarCarregando(m, minha); continue; }
    digitando(true, !!m.audio);
    const D = cfg.digitando;
    await pausa(m.digitando !== undefined ? m.digitando : m.audio ? 1800 : m.texto === undefined ? 1200
      : tempoLeitura() + Math.min(D.maximo, Math.max(D.minimo, m.texto.length * D.porLetra)));
    if (minha !== rodada) return false;
    digitando(false);
    if (m.audio) await esperarAudio(mostrarAudio(m), m.espera || 7000, minha);
    else if (m.video) mostrarVideo(m);
    else if (m.grafico) mostrarGrafico(m.grafico);
    else balao("received", m.texto);
  }
  return minha === rodada;
}

/* ---------- botões e régua ---------- */
function botao(texto, aoTocar, pai) {
  const b = cria("button", "choice", pai || escolhas, texto);
  b.type = "button";
  b.addEventListener("click", aoTocar);
  return b;
}
function mostrarOpcoes(etapa) {
  travado = false;
  escolhas.replaceChildren();
  etapa.opcoes.forEach(o => botao(o.label, () => escolher(etapa, o)));
  if (etapa.etapa === "Video1") { viuVideo1 = true; gravarMarca(proximaEtapa()); }
  rolar();
}
const proximaEtapa = () => roteiro[indice + 1] && roteiro[indice + 1].etapa;
async function escolher(etapa, o) {
  if (travado) return;
  travado = true;
  pararAudio();
  if (videoAtual && videoAtual.el && typeof videoAtual.el.pause === "function") try { videoAtual.el.pause(); } catch (e) {}
  escolhas.replaceChildren();
  seguir = true;
  balao("sent", o.label);
  respostas[etapa.etapa] = o.id;
  evento("QuizResposta", { etapa: etapa.etapa, resposta: o.label });
  await avancar(o.resposta);
}
async function avancar(resposta) {
  const minha = rodada;
  if (resposta && !(await enviar(resposta, minha))) return;
  indice += 1;
  await tocarEtapa(minha);
}
function mostrarRegua(etapa) {
  const ent = etapa.entrada, uns = ent.unidades;
  let u = uns[0];
  if (ent.unidadeDe && valores[ent.unidadeDe]) u = uns.find(x => x.id === valores[ent.unidadeDe].u) || u;
  let base = uns[0].padrao / uns[0].porBase, piso = -Infinity, teto = Infinity;
  if (ent.padraoPor && ent.padraoPor.base[respostas[ent.padraoPor.de]]) base = ent.padraoPor.base[respostas[ent.padraoPor.de]];
  if (ent.padraoDe && valores[ent.padraoDe]) {
    base = valores[ent.padraoDe].base;
    if (ent.limite) { piso = base - ent.limite.abaixo; teto = base + ent.limite.acima; }
  }
  if (ent.ajuste) base += ent.ajuste.base[respostas[ent.ajuste.de]] || 0;
  const min = () => Math.max(u.min, Math.round(piso * u.porBase)), max = () => Math.min(u.max, Math.round(teto * u.porBase));
  const ajustar = () => Math.min(max(), Math.max(min(), Math.round(base * u.porBase / u.passo) * u.passo));
  let v = ajustar();

  travado = false;
  escolhas.replaceChildren();
  const cartao = cria("div", "slider-card", escolhas), troca = cria("div", "slider-toggle", cartao);
  troca.setAttribute("role", "group");
  troca.setAttribute("aria-label", "Unidade");
  const valor = cria("div", "slider-valor", cartao), num = cria("span", "", valor), uni = cria("small", "", valor);
  valor.setAttribute("aria-live", "polite");
  const regua = cria("input", "", cartao);
  regua.type = "range";
  regua.setAttribute("aria-label", ent.nome);
  cria("p", "slider-dica", cartao, "Arraste para ajustar");
  const pintar = () => {
    num.textContent = v;
    uni.textContent = u.rotulo;
    Object.assign(regua, { min: min(), max: max(), step: u.passo });
    regua.value = v;
    troca.querySelectorAll("button").forEach(b => { const on = b.dataset.u === u.id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  };
  uns.forEach(x => {
    const b = cria("button", "", troca, x.rotulo);
    b.type = "button";
    b.dataset.u = x.id;
    b.addEventListener("click", () => { if (x.id === u.id) return; base = v / u.porBase; u = x; v = ajustar(); pintar(); });
  });
  regua.addEventListener("input", () => { v = Number(regua.value); num.textContent = v; });
  botao("Continuar", () => {
    if (travado) return;
    travado = true;
    escolhas.replaceChildren();
    seguir = true;
    const texto = v + " " + u.rotulo;
    balao("sent", texto);
    respostas[etapa.etapa] = texto;
    valores[etapa.etapa] = { v, u: u.id, rotulo: u.rotulo, base: v / u.porBase };
    evento("QuizResposta", { etapa: etapa.etapa, resposta: texto });
    void avancar();
  }, cartao);
  pintar();
  rolar();
}

/* ---------- botão de compra ---------- */
function mostrarOferta(o, minha) {
  liberarComVideo(o.apareceEm, minha, () => {
    escolhas.replaceChildren();
    const a = cria("a", "choice", escolhas, o.botao);
    let href = "";
    try {
      const u = new URL(o.link); // leva UTMs, fbclid etc. do anúncio para o checkout
      query.forEach((v, k) => { if (k !== "teste" && k !== "reset" && !u.searchParams.has(k)) u.searchParams.set(k, v); });
      href = u.href;
    } catch (e) {}
    a.href = href || "#";
    a.addEventListener("click", e => {
      evento("QuizCheckout", {});
      if (href) return;
      e.preventDefault();
      a.textContent = "Falta colar o link do checkout no config.js";
    });
    rolar();
  });
}

/* ---------- etapas ---------- */
async function tocarEtapa(minha) {
  const etapa = roteiro[indice];
  if (!etapa) return;
  const ultima = indice === roteiro.length - 1;
  progresso(etapa.etapa);
  marcarEtapa(etapa.etapa, indice + 1);
  if (viuVideo1 && !ultima) gravarMarca(etapa.etapa);
  if (!(await enviar(etapa.mensagens, minha))) return;
  if (etapa.opcoes) {
    if (etapa.liberaEm !== undefined) liberarComVideo(etapa.liberaEm, minha, () => mostrarOpcoes(etapa));
    else mostrarOpcoes(etapa);
  } else if (etapa.entrada) mostrarRegua(etapa);
  else if (etapa.segue) await avancar();
  else if (ultima) { gravarMarca(etapa.etapa, true); if (etapa.oferta) mostrarOferta(etapa.oferta, minha); }
}
async function tocarRetorno(minha) {
  const r = marca.fim ? ret.concluiu : ret.parou;
  const trecho = ret.formatos[(marca.r || {})[ret.etapaChave]] || "";
  respostas = marca.r || {};
  valores = marca.v || {};
  viuVideo1 = true;
  progresso(marca.etapa);
  marcarEtapa(marca.fim ? "Retorno" : "RetornoParou", 90);
  const msgs = r.mensagens.map(m => typeof m === "string" ? m.replace("{formato}", trecho) : m);
  if (!(await enviar(msgs, minha))) return;
  travado = false;
  botao(r.botao, async () => {
    if (travado) return;
    travado = true;
    escolhas.replaceChildren();
    seguir = true;
    balao("sent", r.botao);
    if (marca.fim) {
      if (await enviar(r.depois, minha)) { marcarEtapa("RetornoVideo", 91); gravarMarca(marca.etapa, true); const o = roteiro[roteiro.length - 1].oferta; if (o) mostrarOferta(o, minha); }
    } else {
      indice = Math.max(0, roteiro.findIndex(e => e.etapa === marca.etapa));
      await tocarEtapa(minha);
    }
  });
  rolar();
}
function comecar(doZero) {
  rodada += 1;
  esperas.forEach((ok, id) => { clearTimeout(id); ok(); });
  esperas.clear();
  pararAudio();
  audios = []; atual = null; videoAtual = null;
  digitando(false);
  lista.replaceChildren();
  escolhas.replaceChildren();
  ultimoLado = ultimoTexto = "";
  indice = 0; respostas = {}; valores = {}; viuVideo1 = false; seguir = true;
  if (doZero) { const m = ret && lerMarca(); if (m && !m.fim) apagarMarca(); }
  const podeVoltar = !doZero && marca && (marca.fim || roteiro.some(e => e.etapa === marca.etapa));
  void (podeVoltar ? tocarRetorno(rodada) : tocarEtapa(rodada));
}

/* ---------- diálogos ---------- */
const abrir = id => { if (!document.querySelector("dialog[open]")) $(id).showModal(); };
$("profile-button").addEventListener("click", () => abrir("info-dialog"));
$("back-button").addEventListener("click", () => abrir("restart-dialog"));
$("confirm-restart").addEventListener("click", () => { $("restart-dialog").close(); comecar(true); });
document.querySelectorAll("[data-close-dialog]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
document.querySelectorAll("dialog").forEach(d => d.addEventListener("click", e => {
  const r = d.getBoundingClientRect();
  if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
}));

/* ---------- tentativa de saída ----------
   Segura o "voltar" uma vez. Se o lead insistir, ele sai normalmente. */
const S = cfg.saida || { modo: "nao" };
let armado = false, avisou = false;
function avisoSaida(origem) {
  if (avisou || document.querySelector("dialog[open]")) return false;
  avisou = true;
  const t = S.textos.find(x => faseAtual <= x.ate) || S.textos[S.textos.length - 1];
  $("t-saida").textContent = t.titulo;
  $("exit-text").textContent = t.texto;
  $("exit-stay").textContent = S.ficar;
  $("exit-leave").textContent = S.sair;
  $("exit-leave").hidden = origem === "mouse"; // no computador, basta fechar a aba
  abrir("exit-dialog");
  evento("QuizSaida", { fase: faseAtual, origem });
  return true;
}
if (S.modo !== "nao") {
  /* o navegador só respeita a trava depois do primeiro toque na página */
  document.addEventListener("click", () => {
    if (armado || avisou) return;
    try { history.pushState({ t10: 1 }, ""); armado = true; } catch (e) {}
  }, true);
  addEventListener("popstate", () => {
    if (!armado) return;
    armado = false;
    if (S.modo === "pagina" && S.url) {
      const u = new URL(S.url, location.href);
      query.forEach((v, k) => { if (!u.searchParams.has(k)) u.searchParams.set(k, v); }); // leva as UTMs junto
      location.replace(u.href);
      return;
    }
    const aberto = document.querySelector("dialog[open]");
    if (aberto) aberto.close();
    if (!avisoSaida("voltar")) history.back();
  });
  $("exit-stay").addEventListener("click", () => $("exit-dialog").close());
  $("exit-leave").addEventListener("click", () => { $("exit-dialog").close(); history.back(); });
  if (S.mouse && S.modo === "popup" && matchMedia("(hover:hover) and (pointer:fine)").matches)
    document.addEventListener("mouseout", e => { if (!e.relatedTarget && e.clientY <= 0 && (armado || indice > 0)) avisoSaida("mouse"); });
}
comecar(false);
})();
