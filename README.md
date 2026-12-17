# David William • Portfólio de criação e desenvolvimento

Portfólio mobile first em português e inglês com Next.js, TypeScript, CSS e Three.js. As 11 páginas abrem em inglês na raiz. O seletor mantém a página atual ao mudar para português em `/pt/`. Os antigos links em `/en/` redirecionam para os endereços em inglês na Vercel. A publicação é estática e inclui fontes e imagens locais.

## Capa e navegação

A [página inicial](http://127.0.0.1:4173/) reúne a capa fotográfica, a bio e os links para parcerias e Media Kit. Use as setas ou deslize as fotos na horizontal para alternar entre dois retratos e uma foto do setup. O retrato leva à biografia e a foto do setup abre o Nitro em 3D. Os retratos são fotos pessoais de David, otimizadas em WebP.

A [estrutura da capa](components/Home.tsx) é renderizada na geração do site. A [galeria](components/CoverGallery.tsx) controla os gestos e as setas. O layout segue a [referência Beige Neutral do Canva](https://www.canva.com/templates/EAFKq42GVc0-beige-neutral-ugc-creator-portfolio-presentation/). Os [estilos da capa](components/Home.module.css) adaptam as fotos e os títulos para cada largura. Os [estilos de base](app/style.css) definem a paleta e as fontes locais Italiana, Barlow Semi Condensed e Geist.

A assinatura na capa, no Sobre e no Media Kit usa a Autography com licença web. O arquivo fica fora do Git. A produção usa `SIGNATURE_OTF_BR` na Vercel com os bytes do OTF comprimidos com Brotli e codificados em base64. O script `scripts/prepare-signature.mjs` confere a integridade antes do build. Para testar com o arquivo licenciado localmente, use `public/fonts/autography.otf`. Sem ele, o desenvolvimento local usa Mrs Saint Delafield (OFL). O build de produção na Vercel exige a Autography.

## Nitro em 3D

Abra [Meu setup](http://127.0.0.1:4173/setup/) para ver apenas o Nitro. A rolagem abre a tela e separa as peças. Ao subir, a sequência se inverte. O botão no canto inferior esquerdo também avança por etapas.

A animação do notebook acompanha a rolagem automaticamente. A preferência de redução de movimento do sistema desativa a inclinação pelo mouse e reduz a suavização da câmera.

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
- [Projetos em destaque](components/GitHubProjects.tsx) apresenta [DailyVlog](https://github.com/trydavidqix/DailyVlog), [TurboCut](https://github.com/trydavidqix/TurboCut), [TeacherEN](https://github.com/trydavidqix/TeacherEN) e [TeacherFR](https://github.com/trydavidqix/TeacherFR). A página usa o [ícone do DailyVlog fornecido por David](public/images/dailyvlog-camera.webp) e o ícone do TurboCut. Os símbolos EN e FR são ilustrações criadas para o portfólio. Consulte os [créditos](public/project-credits.txt).
- [Página inicial](components/Home.tsx), [páginas internas](components/Detail.tsx) e [formulário de contato](components/Widgets.tsx) têm os textos das duas línguas. A biografia, descrições de trabalho e equipamentos são rascunhos editoriais para o MVP.
- [Imagens e prompts](docs/imagens.md) descreve as fotos pessoais, as capas ilustrativas dos vídeos e o acervo de versões anteriores. As imagens do site ficam em [public/images](public/images). O [acervo](docs/acervo) mantém os originais e as artes antigas fora do pacote de publicação.
- [Estilos de base](app/style.css) e [estilos do conteúdo](app/content.css) incluem a adaptação a diferentes larguras e a impressão do media kit.

## O que funciona nesta versão

As páginas de AI Lab, Tech Lab, Gaming Arena e Real Life continuam acessíveis por URL direta e ficam fora do menu. As galerias das páginas internas reúnem as publicações de cada tema e abrem os vídeos nas plataformas originais.

O [Media Kit](components/ChannelViews.tsx) usa o [relatório público de visualizações](https://raw.githubusercontent.com/trydavidqix/Portfolio/channel-data/channel-views.json). A página consulta os dados ao abrir, ao voltar à aba e a cada minuto enquanto estiver visível. O GitHub pode manter a versão anterior em cache por alguns minutos. Se houver falha, a página preserva a última leitura válida do navegador ou mostra a [cópia incluída na exportação](public/channel-views.json). A data exibida acompanha a leitura. Uma janela móvel pode diminuir quando um dia sai da contagem.

### Sincronização do Media Kit

O [GitHub Actions](https://github.com/trydavidqix/Portfolio/actions/workflows/metricool.yml) executa a [integração](.github/workflows/metricool.yml) às 03h17, 09h17, 15h17 e 21h17 UTC, sujeito à fila do GitHub. O [Metricool sincroniza as redes durante a madrugada](https://help.metricool.com/what-to-do-if-your-social-media-data-isnt-updating-in-metricool-4i4p5). As consultas usam o [MCP do plano gratuito](https://help.metricool.com/mcp-limits-and-plan-requirements-h72jg) com acesso de leitura e os 30 dias encerrados ontem em Lisboa. A rotina independe do PC e do Buffer.

O cálculo usa os campos YTEV02, TKEV02, FBEV49 e IGEV05 da marca Davidwilliamdot. A [validação](scripts/metricool-read.mjs) exige as 30 datas distintas e valores de cada canal. Soma os dias disponíveis de cada série, ignorando os nulos do Metricool. Qualquer falha mantém o relatório anterior. Só a data e os quatro totais são gravados em `channel-views.json` na raiz da branch `channel-data` e só quando mudam. Não é preciso gerar outro ZIP a cada leitura. Para hospedar a exportação em outro domínio, permita conexões HTTPS a `raw.githubusercontent.com` na política de segurança do site.

O acesso inicial e a chave de cifragem ficam em um segredo do GitHub Actions. A cada rotação o runner salva somente a renovação cifrada com AES-256-GCM em cache. Se a autorização for revogada ou o cache se perder e a renovação falhar, execute `node scripts/connect-metricool.mjs` com GitHub CLI autenticado no repositório, abra o endereço local indicado e autorize a leitura. Isso substitui a autorização e dispara uma nova consulta. Não copie tokens para o projeto. Para testar com dados fictícios, execute `node --test tests/metricool-check.mjs`. O comando opcional `npm run views -- AAAA-MM-DD YouTube TikTok Facebook Instagram` só atualiza a cópia local de reserva com totais inteiros já conferidos.

## Contato

As oito opções de parceria e o link para outras ideias levam ao formulário comercial. A troca de idioma mantém o formato escolhido por meio de um índice numérico na URL. O botão Enviar proposta faz um [POST assíncrono para o FormSubmit](https://formsubmit.co/ajax-documentation) sem abrir o aplicativo de e-mail. O destino usa o [identificador público de formulário](https://formsubmit.co/documentation) `contactFormId` em [components/data.ts](components/data.ts). O campo `email` contém o endereço de resposta do visitante. O serviço externo recebe os campos preenchidos. A página só mostra sucesso após confirmação positiva e preserva os campos se a confirmação falhar. Não há reenvio automático.

A ativação foi feita para a prévia em `http://127.0.0.1:4173/`. Ao publicar em outro domínio ou alterar o destinatário, envie uma proposta de teste pelo novo endereço, confirme a [ativação do FormSubmit](https://formsubmit.co/help) se solicitada e confira o recebimento, inclusive no spam. Os testes automatizados simulam as respostas e não enviam mensagens reais.

## Verificação

Execute `npm run check` para validar os tipos. Para os testes de interface, instale o Chromium com `npx playwright install chromium` se necessário. Depois da build, rode `npm test`. Os testes verificam as 22 rotas, acessibilidade com axe-core, a navegação, o idioma, os quatro projetos, a animação do Nitro, o formulário, o modo de impressão, a galeria de fotos e a preferência de movimento.
