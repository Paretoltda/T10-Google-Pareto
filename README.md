# Protocolo-Sovietico

Página de VSL do **Protocolo Soviético** em espanhol neutro (HTML estático, sem build).

- A VSL fica em `/protocolo-sovietico` (pasta `protocolo-sovietico/`). A raiz `/` só redireciona para lá, levando junto os UTMs.
- `/termos` e `/privacidade` são as páginas legais (em espanhol). O site precisa ficar na **raiz** do domínio.
- Imagens em `img/`: logo, ícone e imagem de compartilhamento (`og.jpg`). A pasta `img/antes-despues/` não é usada pela página hoje.
- Empresa: Pareto Treinamentos Digitais LTDA — CNPJ 58.176.225/0001-83.
- E-mail de contato usado nas páginas: `contato@treinode10minutos.com.br`.
- Rastreamento em todas as páginas: Meta Pixel (1649149313357620) e Utmify. A VSL tem também o código de velocidade do Vturb.

A página da VSL tem só o vídeo do Vturb e o rodapé (sem seções embaixo).

Hospedagem em S3 + CloudFront: se `/termos`, `/privacidade` ou `/protocolo-sovietico` derem erro, aplique a CloudFront Function que acrescenta `index.html` em URLs de pasta.
