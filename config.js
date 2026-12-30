/* =====================================================================
   CONFIGURAÇÃO DO QUIZ: tudo o que você troca fica neste arquivo.
   **texto** = negrito    {idade}, {PesoAlvo}... = valor da resposta
   ===================================================================== */

/* ---------- VÍDEOS (Vturb) ---------- */
var VTURB = "https://scripts.converteai.net/ff52cc10-b6e7-4ddc-b769-9b3cae9d32c4/ab-test/";
var VIDEO_1 = { vturb: { elemento: "ab-6b3464a18f8b8c02fb9672a6", script: VTURB + "6b3464a18f8b8c02fb9672a6/player.js" } };
var VIDEO_2 = { vturb: { elemento: "ab-6b34662b784cf445f9129783", script: VTURB + "6b34662b784cf445f9129783/player.js" } };

/* Segundo da VSL 1 em que aparece o botão "Continuar".
   A VSL 1 tem 305 segundos; aos 303 ele fala com a seta apontando para baixo. */
var LIBERA_CONTINUAR_EM = 303;

/* ---------- BOTÃO DE COMPRA, embaixo da VSL 2 ----------
   "link" é o checkout de R$ 147 da Hotmart, o mesmo da antiga home.
   As UTMs do anúncio vão junto automaticamente. */
var OFERTA = {
  link: "https://pay.hotmart.com/D104432536Q?off=j888zh7t&checkoutMode=10",
  botao: "QUERO MEU TREINO PERSONALIZADO",
  apareceEm: 135 /* 2min15, quando ele termina de falar o preço */
};

/* Fala do "Parabéns!" no Passo 11: false = em texto, true = no áudio 5 */
var PARABENS_EM_AUDIO = false;

var ALTURA = [
  { id: "cm",  rotulo: "cm",  min: 140, max: 210, passo: 1, padrao: 175, porBase: 1 },
  { id: "pol", rotulo: "pol", min: 55,  max: 83,  passo: 1, padrao: 69,  porBase: 0.393701 }
];
var PESO = [
  { id: "kg", rotulo: "kg", min: 40, max: 180, passo: 1, padrao: 80,  porBase: 1 },
  { id: "lb", rotulo: "lb", min: 88, max: 397, passo: 1, padrao: 176, porBase: 2.20462 }
];

/* Explicação do Passo 7, igual nos três caminhos */
var EXPLICACAO = [
  "Essa é a proposta do Treino de 10 Minutos,",
  "porque o segredo não é treinar 2h por dia, como muita gente pensa…",
  "É destravar o que o seu corpo já nasceu programado pra ser:",
  "**UM HOMEM FORTE E COM TESTOSTERONA ALTA.** 🍆",
  "E o grande segredo pra isso é a **junção de 5 fatores**",
  "que, quando combinados, fazem você evoluir 10 meses em apenas 1.",
  "Eu já vou te falar mais sobre esses 5 fatores no vídeo.",
  "Mas antes, só me responda mais 1 coisa…"
];
var JA_TREINOU = ["Beleza! Você vai ver na prática que o Treino de 10 Minutos é **MUITO superior** a qualquer outra coisa que já tenha tentado antes."];

window.CHAT_CONFIG = {
  chave: "t10_type_texto_v1", /* memória do lead; separada da versão com áudio */
  nome: "Mateus",
  iniciais: "M",
  avatar: "assets/mateus.jpg",
  status: "Online",

  /* Ritmo da conversa, em milissegundos */
  digitando: { minimo: 700, maximo: 2000, porLetra: 16 },
  leitura: { minimo: 400, maximo: 1300, porPalavra: 60, folga: 200, midia: 2000, inicial: 600 },

  /* As 6 bolinhas do topo */
  fases: [
    ["Inicio", "Apresentacao"],
    ["Idade", "Fisico", "Objetivo"],
    ["Tempo", "Nivel"],
    ["Video1"],
    ["Altura", "Peso", "PesoAlvo"],
    ["Plano", "Resultado", "Video2"]
  ],

  /* Textos do Passo 6 que mudam conforme as respostas */
  variaveis: {
    idade: { de: ["Idade"], textos: {
      "18-24": "de 18 a 24 anos", "25-34": "de 25 a 34 anos", "35-44": "de 35 a 44 anos",
      "45-54": "de 45 a 54 anos", "55": "com 55 anos ou mais"
    } },
    objetivo: { de: ["Objetivo"], textos: {
      gordura: "secam a barriga", musculo: "ganham músculo de verdade", ambos: "secam e ganham músculo juntos"
    } },
    resultado: { de: ["Fisico"], textos: {
      magro: "ganham volume de verdade, com o **peitoral estufando a camiseta**,",
      normal: "ficam com o **peitoral marcando na camiseta**,",
      gordinho: "veem o **abdômen aparecer** e o corpo ficar **firme**, sem aquela gordurinha sobrando.",
      acima: "**voltam a caber nas roupas** e sentem o corpo **firme** de novo."
    } },
    resultado2: { de: ["Fisico"], textos: {
      "magro,normal": "o **braço com veias aparecendo** e o **abdômen definido**.",
      "gordinho,acima": ""
    } },
    desejo: { de: ["Idade", "Fisico"], textos: {
      "18-24|magro,normal,gordinho,acima": "**aumentam a testosterona** de forma natural e chamam atenção por onde passam. 👀🔥",
      "25-34|magro,normal,gordinho,acima": "**aumentam a testosterona** e ganham muito mais **fôlego e energia** no dia a dia.",
      "35-44|magro,normal": "colocam a **testosterona lá em cima** e recuperam a **energia e a disposição**.",
      "35-44|gordinho,acima": "colocam a **testosterona lá em cima** e ganham muito mais **energia e disposição** no dia a dia.",
      "45-54,55|magro,normal": "deixam a **testosterona nas alturas de novo**, sem tomar nada,",
      "45-54,55|gordinho,acima": "deixam a **testosterona nas alturas de novo** e recuperam a **energia e a disposição**."
    } },
    desejo2: { de: ["Idade", "Fisico"], textos: {
      "18-24|magro,normal,gordinho,acima": "",
      "25-34|magro,normal,gordinho,acima": "E chamam atenção por onde passam. 👀🔥",
      "35-44|magro,normal": "Voltam a ter a **força de quando eram mais novos** e chamam atenção por onde passam. 👀💪",
      "35-44|gordinho,acima": "Voltam a **tirar a camisa sem vergonha** e chamam atenção por onde passam. 👀💪",
      "45-54,55|magro,normal": "recuperam a **energia e a disposição** e chamam atenção por onde passam. 👀😎",
      "45-54,55|gordinho,acima": "Voltam a **tirar a camisa sem vergonha** e chamam atenção por onde passam. 👀😎"
    } }
  },

  roteiro: [
    /* PASSO 1 */
    { etapa: "Inicio",
      mensagens: [
        { texto: "Fala, irmão! Aqui é o Mateus, criador do **Treino de 10 Minutos**.", digitando: 900 },
        "Você quer receber um **treino montado sob medida** pra você?",
        "Se você for aprovado, só vai precisar de **10 minutos, 3x por semana** pra ficar trincado (sem academia e sem equipamento)."
      ],
      opcoes: [{ id: "quero", label: "EU QUERO!" }] },

    /* PASSO 2 */
    { etapa: "Apresentacao",
      mensagens: [
        "Com o Treino de 10 Minutos, você tem **resultado em 30 dias**,",
        "porque o estímulo do treino transforma sua gordura em combustível pra construir **músculo denso** 💪",
        "e ainda deixa sua **testosterona nas alturas** de forma 100% natural (vou falar mais sobre isso).",
        "Funciona assim: eu estou buscando um **perfil específico** para montar o treino personalizado. Pra saber se você é qualificado, vou fazer **algumas perguntas**.",
        "Se você passar no teste, vou liberar **DE GRAÇA** uma **aula rápida** mostrando como o **TREINO DE 10 MINUTOS** funciona na prática",
        "e como você vai receber seu **treino personalizado**. 🎯"
      ],
      opcoes: [{ id: "iniciar", label: "INICIAR MEU TESTE AGORA" }] },

    /* PASSOS 3, 4 e 5 */
    { etapa: "Idade",
      mensagens: ["**Pra começar: qual é a sua idade?**"],
      opcoes: [["18-24", "18 a 24 anos"], ["25-34", "25 a 34 anos"], ["35-44", "35 a 44 anos"], ["45-54", "45 a 54 anos"], ["55", "55 anos ou mais"]]
        .map(function (o) { return { id: o[0], label: o[1], resposta: ["Anotado! ✅"] }; }) },
    { etapa: "Fisico",
      mensagens: ["**E qual é o seu físico atual?**"],
      opcoes: [
        { id: "magro", label: "Magro", resposta: ["Magro… dá pra construir **músculo denso** só com o peso do seu corpo. 💪"] },
        { id: "normal", label: "Normal, mas sem músculo", resposta: ["Entendi! Você já tem a base, só falta o **estímulo certo**."] },
        { id: "gordinho", label: "Gordinho", resposta: ["Tranquilo! Essa gordurinha vai virar **combustível** pro seu músculo. 🔥"] },
        { id: "acima", label: "Acima do peso", resposta: ["Sem problema nenhum, irmão! Seu treino vem montado **pro seu nível**."] }
      ] },

    /* PASSO 6 */
    { etapa: "Objetivo",
      mensagens: ["**E qual é o seu objetivo?**"],
      opcoes: [["gordura", "Perder gordura"], ["musculo", "Ganhar músculo"], ["ambos", "Perder gordura e ganhar músculo ao mesmo tempo"]]
        .map(function (o) { return { id: o[0], label: o[1], resposta: [
          "Anotado! ✅",
          "A maioria dos alunos **{idade}** não só **{objetivo}** em 30 dias…",
          "…como também {resultado}",
          "{resultado2}",
          "E ainda {desejo}",
          "{desejo2}"
        ] }; }) },
    { etapa: "Tempo",
      mensagens: ["**Você consegue dedicar 10 minutos por dia, 3x por semana, pra ter resultados como esse?** ⏱️"],
      /* PASSO 7 */
      opcoes: [
        { id: "certeza", label: "Com certeza!", resposta: [
          "É isso, irmão! 🔥 Com essa atitude o resultado vem rápido."].concat(EXPLICACAO) },
        { id: "organizar", label: "Sim, consigo me organizar", resposta: [
          "Boa! Organização já é metade do caminho. 💪"].concat(EXPLICACAO) },
        { id: "nao", label: "Não consigo", resposta: [
          "Entendo, às vezes a rotina é corrida mesmo. 😮‍💨",
          "Mas se você fizer o Treino de 10 Minutos no tempo que conseguir, mesmo que não seja completo,",
          "já vai ver **bons resultados**, e isso vai te motivar ainda mais. 💪"].concat(EXPLICACAO) }
      ] },
    { etapa: "Nivel",
      mensagens: ["**Hoje, como tá o seu treino?**"],
      /* PASSO 8 */
      opcoes: [
        { id: "nunca", label: "Nunca treinei", resposta: [
          "Ótimo, você começa do jeito certo 💪",
          "Seu treino vem montado pro seu nível,",
          "com cada exercício explicado em vídeo, pra você evoluir rápido."] },
        { id: "parado", label: "Já treinei, mas tô parado", resposta: JA_TREINOU },
        { id: "menos1", label: "Treino há menos de 1 ano", resposta: JA_TREINOU },
        { id: "mais1", label: "Treino há mais de 1 ano", resposta: JA_TREINOU }
      ] },
    { etapa: "Video1",
      mensagens: ["**Assista ao vídeo abaixo para saber como funciona** ⤵️", { video: VIDEO_1, nome: "Vídeo 1" }],
      opcoes: [{ id: "continuar", label: "Continuar" }],
      liberaEm: LIBERA_CONTINUAR_EM },

    /* PASSOS 8, 9 e 10 */
    { etapa: "Altura",
      mensagens: ["Agora me diz… **qual é a sua altura?**", "Vou criar seu plano personalizado! 🎯"],
      entrada: { nome: "Sua altura", unidades: ALTURA } },
    { etapa: "Peso",
      mensagens: ["**Qual é o seu peso atual?**"],
      entrada: { nome: "Seu peso atual", unidades: PESO,
        padraoPor: { de: "Fisico", base: { magro: 68, normal: 76, gordinho: 88, acima: 100 } } } },
    { etapa: "PesoAlvo",
      mensagens: ["**E qual peso você deseja atingir em 30 dias?**"],
      entrada: { nome: "Peso que você quer atingir", unidades: PESO, unidadeDe: "Peso", padraoDe: "Peso",
        ajuste: { de: "Objetivo", base: { gordura: -6, musculo: 4, ambos: -3 } },
        /* Quantos kg o aluno pode escolher abaixo/acima do peso atual. Apague a linha para liberar tudo. */
        limite: { abaixo: 10, acima: 6 } } },

    /* PASSO 11 */
    { etapa: "Plano",
      mensagens: [
        "Analisando suas respostas… 🔃",
        { carregando: "Calibrando seu Treino de 10 Minutos…", duracao: 3500 },
        "**SEU PLANO ESTÁ PRONTO!** ✅",
        "**Chegar em {PesoAlvo} é totalmente possível, e mais rápido do que você imagina!** 🔥",
        { grafico: { titulo: "Sua evolução com o Treino de 10 Minutos", de: "Peso", para: "PesoAlvo" } }
      ],
      segue: true },
    { etapa: "Resultado",
      mensagens: PARABENS_EM_AUDIO ? [{ audio: "assets/audio-05.mp3", segundos: 27.9, onda: "937754464536577643466455355376534315186574",
          transcricao: "Parabéns! Você passou no teste. Analisando suas respostas, seu biotipo responde exatamente ao estímulo do Treino de 10 Minutos: queima de gordura e ganho de densidade muscular acontecendo em paralelo, o combo que entrega um corpo seco, forte e que impõe presença por onde passa. 30 dias separam você de um corpo completamente diferente. A pergunta é simples: você tá pronto pra olhar no espelho e sentir orgulho do que vê?" }] : [
        "**Parabéns! Você passou no teste.**",
        "Analisando suas respostas, seu biotipo responde exatamente ao estímulo do Treino de 10 Minutos:",
        "queima de gordura e ganho de densidade muscular acontecendo em paralelo,",
        "o combo que entrega um corpo **seco, forte** e que **impõe presença** por onde passa.",
        "30 dias separam você de um corpo **completamente diferente**.",
        "A pergunta é simples: **você tá pronto pra olhar no espelho e sentir orgulho do que vê?**"
      ],
      opcoes: [{ id: "sim", label: "SIM!" }] },

    /* PASSO 12 */
    { etapa: "Video2",
      mensagens: ["Então assista ao vídeo abaixo para ter acesso ao seu **Treino de 10 Minutos Personalizado** ⤵️", { video: VIDEO_2, nome: "Vídeo 2" }],
      oferta: OFERTA }
  ],

  /* ---------- QUANDO O LEAD VOLTA À PÁGINA ---------- */
  retorno: {
    ligado: true,
    dias: 30,
    etapaChave: "Objetivo",
    formatos: { gordura: " pra **perder gordura**", musculo: " pra **ganhar músculo**", ambos: " pra **secar e ganhar músculo**" },
    /* Já tinha chegado ao vídeo final */
    concluiu: {
      mensagens: [
        { texto: "Ei, irmão, você voltou! 💪", digitando: 900 },
        "Seu treino personalizado{formato} já tá pronto aqui comigo.",
        "E o vídeo com o acesso ao seu **Treino de 10 Minutos Personalizado** continua liberado pra você.",
        "É só tocar no botão abaixo ⤵️"
      ],
      botao: "Ver meu treino",
      depois: ["**Assista abaixo:** ⤵️", { video: VIDEO_2, nome: "Vídeo 2" }]
    },
    /* Já tinha visto o Vídeo 1, mas saiu antes do final */
    parou: {
      mensagens: [
        { texto: "Ei, irmão, você voltou! 💪", digitando: 900 },
        "Guardei suas respostas. Falta pouco pra terminar seu plano personalizado{formato}.",
        "É só tocar no botão abaixo ⤵️"
      ],
      botao: "Continuar de onde parei"
    }
  },

  /* ---------- QUANDO O LEAD TENTA SAIR ----------
     modo "popup":  aviso dentro da própria página
     modo "pagina": o botão voltar leva para a página em "url" (como a página de cupom da referência)
     modo "nao":    desliga */
  saida: {
    modo: "popup",
    url: "",
    mouse: true, /* no computador, também aparece quando o mouse vai para fechar a aba */
    ficar: "Continuar de onde parei",
    sair: "Sair mesmo assim",
    /* o texto muda conforme a fase (1 a 6) em que ele está */
    textos: [
      { ate: 3, titulo: "Espera, irmão! ✋", texto: "Faltam poucas perguntas pra você saber se passou no teste e liberar sua aula." },
      { ate: 4, titulo: "Espera, irmão! ✋", texto: "Sua aula já tá liberada. Assista até o fim pra montar seu treino personalizado." },
      { ate: 5, titulo: "Seu plano tá quase pronto! 🎯", texto: "Só falta sua altura e seu peso pra eu montar o seu treino." },
      { ate: 6, titulo: "Seu plano já tá pronto! 🔥", texto: "Não sai agora. O acesso ao seu Treino de 10 Minutos Personalizado tá aqui na conversa." }
    ]
  }
};
