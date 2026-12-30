# Treino de 10 Minutos: type da home (versão em texto)

**Domínio:** https://www.treinode10minutos.com.br
**Onde fica:** na raiz do domínio (home, endereço `/`)
**O que é:** um quiz em formato de conversa com o Mateus, 100% em texto, que leva o lead até a VSL e o checkout de R$ 147.

Site estático (HTML, CSS e JavaScript puros). Não precisa de build nem de instalação.

---

## Atenção antes de subir

Hoje a home do domínio é a página de vendas. Este pacote **substitui** o `index.html` dela.

1. **Guarde a home atual.** Crie uma pasta `home-antiga` e mova o `index.html` atual para dentro dela. A página antiga passa a abrir em `/home-antiga/`, e para voltar atrás basta devolver o arquivo.
2. **Não apague as outras pastas.** Este pacote não traz nenhuma delas, e os anúncios, os upsells e os links legais dependem disso:

| Pasta | Para que serve |
|---|---|
| `front` | Página usada nas campanhas |
| `297`, `197`, `97` | Upsells |
| `obrigado` | Página pós-compra |
| `termos`, `privacidade` | Páginas legais, com link dentro do quiz |
| `img`, `video` | Imagens e vídeos dessas páginas |

Se houver outras pastas no site, mantenha também.

---

## Como subir

1. Extraia o ZIP no computador.
2. Abra o repositório do GitHub ligado ao `treinode10minutos.com.br`.
3. Guarde a home atual, como explicado acima.
4. Clique em **Add file > Upload files**.
5. Arraste **tudo o que está dentro da pasta extraída**, não a pasta em si. O `index.html` precisa ficar na raiz.
6. Clique em **Commit changes** e espere a hospedagem atualizar.
7. Abra o site em uma aba anônima e siga a lista "Conferir depois de subir".

O `README.md` do repositório também será substituído por este. Se quiser manter o antigo, não envie este arquivo.

---

## O que acontece na página

| Fase no topo | O que o lead vê |
|---|---|
| **1** | O Mateus se apresenta e explica o teste. Botões "EU QUERO!" e "INICIAR MEU TESTE AGORA" |
| **2** | Perguntas de idade, físico atual e objetivo. A resposta seguinte muda conforme o que ele escolheu |
| **3** | Se consegue dedicar 10 minutos por dia, 3x por semana, e como está o treino hoje |
| **4** | **VSL 1** (5min06). O botão "Continuar" só aparece aos **5min03** |
| **5** | Altura, peso atual e peso desejado em 30 dias |
| **6** | Barra "Calibrando", plano pronto, gráfico animado com o peso dele, "Parabéns" e a **VSL 2** (5min28). O botão de compra aparece aos **2min15** e leva ao checkout |

**Botão de compra:** "QUERO MEU TREINO PERSONALIZADO", que abre
`https://pay.hotmart.com/D104432536Q?off=j888zh7t&checkoutMode=10`
(o mesmo checkout de R$ 147 da home antiga).

**Peso desejado:** o lead pode escolher até 10 kg abaixo ou 6 kg acima do peso atual.

### Quando o lead tenta sair
Ao apertar "voltar" no celular, ou levar o mouse para fechar a aba no computador, aparece uma vez o aviso "Espera, irmão!". Se ele insistir, sai normalmente. Não há redirecionamento para outra página.

### Quando o lead volta
O navegador dele guarda as respostas por 30 dias:
- **Saiu antes de terminar a VSL 1:** começa do zero.
- **Já tinha passado da VSL 1:** continua da pergunta em que parou.
- **Já tinha chegado à VSL 2:** vê "Ei, irmão, você voltou!" e vai direto para o vídeo.

---

## Rastreamento

| Ferramenta | Situação |
|---|---|
| Pixel da Meta | ID `3808808482674148` |
| Utmify | Script de UTMs instalado; leva as UTMs do anúncio até o checkout |
| Vturb | VSL 1: `6b3464a18f8b8c02fb9672a6` / VSL 2: `6b34662b784cf445f9129783` (testes A/B) |

Eventos enviados ao Pixel: `PageView`, `QuizEtapa` (cada etapa alcançada), `QuizSaida` (viu o aviso de saída) e `QuizCheckout` (clicou para comprar).

O peso, a altura e o físico do lead **não** são enviados à Meta, que proíbe receber dados de saúde.

> O pacote anterior do site usava outro Pixel (`207279252446547`). Se as campanhas ainda otimizam por ele, troque o ID no `index.html` (aparece 2 vezes).

---

## Arquivos

| Arquivo | O que tem | Mexer? |
|---|---|---|
| `config.js` | Textos, vídeos, tempos, link do checkout, avisos de saída e de retorno | **Sim, é aqui que se edita** |
| `index.html` | Estrutura da página, Pixel, Utmify e códigos de velocidade | Só para trocar rastreamento |
| `styles.css` | Cores e layout | Só para mudar o visual |
| `chat.js` | Funcionamento da conversa | Não |
| `assets/` | Foto do Mateus, fonte e o áudio 5 (desligado) | Só para trocar a foto |

### Trocas mais comuns, todas no `config.js`

| Quero mudar | Procure por |
|---|---|
| Link, texto ou tempo do botão de compra | `OFERTA` |
| Tempo do botão "Continuar" | `LIBERA_CONTINUAR_EM` |
| Vídeos | `VIDEO_1` e `VIDEO_2` |
| Usar o áudio 5 no "Parabéns" | `PARABENS_EM_AUDIO` (troque `false` por `true`) |
| Aviso de saída | `saida` |

---

## Conferir depois de subir

Use estes finais de link para testar:
- `https://www.treinode10minutos.com.br/?teste=1` acelera a conversa e mostra os botões sem esperar o vídeo
- `https://www.treinode10minutos.com.br/?reset=1` começa como um lead novo

- [ ] A home abre o quiz no celular
- [ ] As duas VSLs carregam e tocam
- [ ] Sem `?teste=1`, o "Continuar" aparece aos 5min03 da VSL 1 e o botão de compra aos 2min15 da VSL 2
- [ ] O botão de compra abre o checkout de R$ 147
- [ ] Abrindo com `?utm_source=teste&utm_campaign=teste`, o link do checkout sai com `utm_source` e `sck`
- [ ] O Pixel registra `PageView` (extensão Meta Pixel Helper)
- [ ] `/front`, `/termos` e `/privacidade` continuam abrindo
- [ ] No Vturb, os textos dos dois players foram trocados do espanhol para o português ("Haz clic para escuchar", "¿Continuar viendo?")
