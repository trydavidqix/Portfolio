# David William • Creator Universe

Portfólio mobile first em português e inglês com Next.js, TypeScript, CSS e Three.js. As 12 páginas têm versões em português na raiz e em inglês sob `/en/`. A publicação é estática e inclui fontes e imagens locais.

## Experiência 3D

A [página inicial](http://127.0.0.1:4173/) abre em tela cheia, com a mesa montada. Ao rolar, a [câmera](components/workstation.ts) se aproxima de cada equipamento antes de separar as peças. A [sequência](components/deskTour.ts) passa por microfone, teclado, mouse, controle, PS5, tela secundária, luz circular, webcam, monitor curvo, notebook e mesa. Na metade da rolagem, a câmera recua para mostrar o conjunto desmontado. Ao continuar descendo, a sequência se inverte e a mesa fica totalmente montada no fim da página. O menu permanece fixo e se contrai durante as aproximações. Os ícones de Instagram, YouTube, TikTok, Facebook e GitHub ficam fixos à direita.

A desmontagem ocupa nove alturas de tela e a montagem, outras nove. A câmera e as peças seguem o mesmo progresso, com suavização dos saltos da roda do mouse. O [modelo](components/deskParts.ts) calcula os deslocamentos relativos à posição de repouso de cada peça. O [estúdio](components/deskStudio.ts) desenha o plano de fundo desfocado e depois os componentes em foco. O monitor curvo exibe a [capa original do canal de David William](https://www.youtube.com/@Davidwilliamdot), com a mesma arte no celular e no computador. A [imagem local](public/images/capa-youtube.jpg) acompanha a tela durante a desmontagem e a remontagem.

A composição segue a foto enviada por David, com o monitor curvo sobre duas telas menores, a webcam e a luz circular ao centro. O PS5 à direita, o microfone em um braço à esquerda e a posição dos acessórios fora da foto são escolhas de composição. Os modelos são ilustrativos. As duas telas menores mostram ilustrações criadas para o site, sem reproduzir janelas e dados pessoais.

As referências de forma são a [Secretlab MAGNUS Evo](https://secretlab.eu/products/magnus-evo?sku=3MAGE-B15F), o [monitor LG 32MR50C-B](https://www.worten.pt/produtos/monitor-curvo-lg-32mr50c-b-31-5-100-hz-full-hd-7926693) e o [PS5 com DualSense](https://www.playstation.com/en-us/support/hardware/ps5/). Os códigos dos três anúncios do AliExpress aparecem em listagens de um [teclado AJAZZ](https://www.pricearchive.org/aliexpress.com/item/1005007135778855), uma [webcam UGREEN](https://descontinho.app/ali/webcam-ugreen-4k-fhd-1080p-8mp-para-pc-com-foco-automatico-pdaf-dois-microfones-1005009234854371) e um [microfone FIFINE](https://multicomercioamd.com/collections/accesorios-play-station-5/products/fifine-microfono-dinamico-usb-xlr-con-boton-de-silencio-tactil-conector-de-auriculares-controles-de-e-s-para-pc-mezclador-de-ps5-4-amplificador-de-microfono-para-juegos-am8-4). As variantes compradas não foram confirmadas.

Para atualizar a imagem inicial e os quadros para navegadores sem WebGL 2, rode `node tests/nitro-frames.mjs --desk` com a prévia em execução, Playwright e FFmpeg instalados. São 243 quadros em cada orientação, distribuídos em 27 arquivos WebP por orientação. O navegador carrega sob demanda apenas a parte da sequência em uso e os trechos vizinhos. Refaça a build depois de gerar as imagens. O comando `node tests/nitro-preview.mjs --desk` salva o vídeo e as capturas na pasta `entrega`. Para usar outro endereço local, defina `PREVIEW_URL` antes de executar os scripts.

A cena responde à rolagem natural do navegador.

A [folha de estilos da experiência](app/universe.css) aplica a paleta preta, grafite, cinza e branca. O azul destaca ações de contato.

### Nitro em 3D

Abra [Meu setup](http://127.0.0.1:4173/setup/) para ver apenas o Nitro. A rolagem abre a tela e separa as peças. Ao subir, a sequência se inverte. O botão no canto inferior esquerdo também avança por etapas.

A animação 3D da página inicial e de Meu setup acompanha a rolagem automaticamente. A preferência de redução de movimento do sistema desativa a inclinação pelo mouse e reduz a suavização da câmera.

Quando o navegador não consegue renderizar com WebGL 2, a [versão em quadros](components/nitroFrames.ts) segue a mesma rolagem, sem a inclinação pelo mouse. Os 81 quadros são gerados a partir da cena com `node tests/nitro-frames.mjs` e agrupados em nove imagens em `public/images/nitro-seq-*.webp`. Para regenerá-los, use a prévia com WebGL 2, Playwright e FFmpeg e gere o site novamente.

O [modelo](components/nitroParts.ts) é uma interpretação artística do Acer Nitro V 16 AI, com [texturas originais](components/nitroSurfaces.ts). As proporções e os encaixes são aproximados. A composição usa como referência a figura 1-86 do [guia da Acer](https://global-download.acer.com/GDFiles/Document/Lifecycle%20Ext.%20Guide/Lifecycle%20Ext.%20Guide_Acer_1.0_A_A.pdf?BC=ACER&LC=en&OS=ALL&SC=AAP_10&Step3=NITRO+ANV16-61&acerid=638865072833389376#page=81) e as [fotos do ANV16-42](https://laptopmedia.com/guides/how-to-open-acer-nitro-v-16-ai-anv16-42-disassembly-and-upgrade-options/). A [demonstração de Mason Obegi](https://masonobegi.com/demos/exploded-view) inspirou o movimento. Não há legendas sobre os componentes.

O [controle da seção](components/Nitro.tsx) carrega o [renderizador](components/nitroMotion.ts) quando a seção se aproxima da tela. A câmera se adapta ao espaço disponível a cada pose. A [folha de estilos](app/nitro.css) controla a duração da rolagem. Com a prévia em execução, Playwright e FFmpeg instalados, use `node tests/nitro-preview.mjs --poster` para atualizar as imagens estáticas e `node tests/nitro-preview.mjs` para gerar o vídeo e as capturas na pasta `entrega`.

## Como abrir

Usei Node.js 26 e npm 11. Para uma instalação nova, execute `npm ci`. Para editar o projeto com recarregamento automático, use `npm run dev` e abra [localhost](http://localhost:3000/).

Para testar a versão de entrega, use `npm run build` e depois `npm start`. Abra [a prévia](http://127.0.0.1:4173/). O comando de build gera a pasta `out/`. Se o Windows mantiver arquivos em uso no disco externo, encerre o servidor de prévia antes de gerar outra versão.

A hospedagem precisa servir o conteúdo de `out/` na raiz do domínio, com suporte a `index.html` por pasta. O arquivo ZIP estático também usa esse formato.

## Indicador de transmissão

No computador Windows do David, `npm start` e `npm run dev` iniciam a prévia com um monitor para o OBS Studio, o Aitum Stream Suite e o TikTok LIVE Studio. O monitor lê os eventos de conexão e encerramento nos arquivos de log locais. Uma gravação, a câmera virtual ou uma conexão que falhou não acendem o ícone. Duas saídas do YouTube mantêm o mesmo ícone aceso até ambas terminarem.

O indicador reflete a conexão do programa de transmissão. Uma prévia privada ou uma transmissão que aguarda confirmação na plataforma pode estar conectada sem estar pública. Uma live iniciada só pelo celular fica fora do monitor. Os links públicos de cada rede ficam em `components/data.ts`.

O navegador lê `/live-status.json` a cada cinco segundos enquanto a página está visível. O arquivo contém apenas as redes ativas e o instante da atualização. O sinal expira após 25 segundos sem confirmação. Para uma hospedagem separada, sirva o arquivo sem cache e mantenha-o sincronizado com o PC de transmissão. Se a raiz do site estiver montada como uma pasta no PC, use `npm run live -- "Z:\site"` com a pasta correspondente. Um ZIP estático sozinho não acompanha o OBS.

## Conteúdo

- [Dados, redes, links e métricas](components/data.ts) reúne os textos compartilhados e as publicações. Os canais de vídeo pertencem à marca Davidwilliamdot no Metricool. O perfil do GitHub é [@trydavidqix](https://github.com/trydavidqix).
- [Projetos em destaque](components/GitHubProjects.tsx) apresenta [DailyVlog](https://github.com/trydavidqix/DailyVlog) e [TurboCut](https://github.com/trydavidqix/TurboCut), com o [ícone do DailyVlog fornecido por David](public/images/dailyvlog.png) e o ícone do TurboCut. Consulte os [créditos](public/project-credits.txt).
- [Página inicial](components/Showcase.tsx), [páginas internas](components/Detail.tsx) e [formulário e filtros](components/Widgets.tsx) têm os textos das duas línguas. A biografia, descrições de trabalho e equipamentos são rascunhos editoriais para o MVP.
- [Imagens e prompts](docs/imagens.md) documenta as imagens ilustrativas, incluindo o retrato fictício e as capas dos vídeos. Os arquivos ficam em [public/images](public/images).
- [Animações](components/Atmosphere.tsx) seguem a preferência de movimento do sistema. O [monograma 3D](components/model.ts) só é carregado ao entrar na tela. Há uma alternativa em SVG.
- [Estilos de base](app/style.css) e [estilos do conteúdo](app/content.css) incluem a adaptação a diferentes larguras e a impressão do media kit.

## O que funciona nesta versão

As áreas AI Lab, Tech Lab, Gaming Arena e Real Life têm páginas próprias. As galerias das páginas internas reúnem as publicações de cada tema e abrem os vídeos nas plataformas originais. A área de IA inclui prompts para copiar.

O media kit usa uma consulta pontual ao Metricool, de 15 de novembro a 14 de dezembro de 2026 no fuso de Lisboa. Os totais somam as visualizações diárias disponíveis por rede, sem contar valores ausentes. No YouTube, usei YTEV02. No TikTok, TKEV02. No Facebook, FBEV49. No Instagram, IGEV05, que também inclui visualizações de perfil. Essas métricas têm definições distintas e não representam pessoas únicas. Para atualizar, altere os valores em `views` e o período em `Kit`. O botão de PDF abre a impressão do navegador.

As oito opções de parceria levam ao formulário comercial. A proposta é preparada no navegador para revisão e cópia. O visitante abre o perfil do Instagram e envia a mensagem pessoalmente. Os campos não são gravados no servidor. A versão atual não tem autenticação, painel administrativo, CRM, comparador de ferramentas nem sincronização automática.

## Verificação

Execute `npm run check` para validar os tipos. Para os testes de interface, instale o Chromium com `npx playwright install chromium` se necessário. Depois da build, rode `npm test`. Os testes verificam as 24 rotas, a navegação, o idioma, o ciclo da mesa em 3D, o formulário, o modo de impressão, o monograma e a preferência de movimento.
