# David William • Portfólio de criação e desenvolvimento

Portfólio mobile first em português e inglês com Next.js, TypeScript e CSS. As seis páginas abrem em inglês na raiz. O seletor mantém a página atual ao mudar para português em `/pt/`. Os antigos links em `/en/` redirecionam para os endereços em inglês na Vercel. A publicação é estática e inclui fontes e imagens locais.

## Capa e navegação

A [página inicial](http://127.0.0.1:4173/) reúne a capa fotográfica, a bio e os links para parcerias e Media Kit. Use as setas ou deslize as fotos na horizontal para alternar entre dois retratos que levam à biografia. Os retratos são fotos pessoais de David, otimizadas em WebP.

A [estrutura da capa](components/Home.tsx) é renderizada na geração do site. A [galeria](components/CoverGallery.tsx) controla os gestos e as setas. O layout segue a [referência Beige Neutral do Canva](https://www.canva.com/templates/EAFKq42GVc0-beige-neutral-ugc-creator-portfolio-presentation/). Os [estilos da capa](components/Home.module.css) adaptam as fotos e os títulos para cada largura. Os [estilos de base](app/style.css) definem a paleta e as fontes locais Italiana, Barlow Semi Condensed e Geist.

A assinatura na capa, no Sobre e no Media Kit usa a Autography com licença web. O arquivo fica fora do Git. A produção usa `SIGNATURE_OTF_BR` na Vercel com os bytes do OTF comprimidos com Brotli e codificados em base64. O script `scripts/prepare-signature.mjs` confere a integridade antes do build. Para testar com o arquivo licenciado localmente, use `public/fonts/autography.otf`. Sem ele, o desenvolvimento local usa Mrs Saint Delafield (OFL). O build de produção na Vercel exige a Autography.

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
- [Página inicial](components/Home.tsx), [páginas internas](components/Detail.tsx) e [formulário de contato](components/Widgets.tsx) têm os textos das duas línguas.
- [Imagens e prompts](docs/imagens.md) descreve as fotos pessoais, o acervo de versões anteriores. As imagens do site ficam em [public/images](public/images). O [acervo](docs/acervo) mantém os originais e as artes antigas fora do pacote de publicação.
- [Estilos de base](app/style.css) e [estilos do conteúdo](app/content.css) incluem a adaptação a diferentes larguras e a impressão do media kit.

## O que funciona nesta versão

O [Media Kit](components/ChannelViews.tsx) usa o [relatório público de visualizações](https://raw.githubusercontent.com/trydavidqix/Portfolio/channel-data/channel-views.json). A página consulta os dados ao abrir, ao voltar à aba e a cada minuto enquanto estiver visível. O GitHub pode manter a versão anterior em cache por alguns minutos. Se houver falha, a página preserva a última leitura válida do navegador ou mostra a [cópia incluída na exportação](public/channel-views.json). A data exibida acompanha a leitura. Uma janela móvel pode diminuir quando um dia sai da contagem.

### Sincronização do Media Kit

O [GitHub Actions](https://github.com/trydavidqix/Portfolio/actions/workflows/metricool.yml) executa a [integração](.github/workflows/metricool.yml) às 03h17, 09h17, 15h17 e 21h17 UTC, sujeito à fila do GitHub. O [Metricool sincroniza as redes durante a madrugada](https://help.metricool.com/what-to-do-if-your-social-media-data-isnt-updating-in-metricool-4i4p5). As consultas usam o [MCP do plano gratuito](https://help.metricool.com/mcp-limits-and-plan-requirements-h72jg) com acesso de leitura e os 30 dias encerrados ontem em Lisboa. A rotina independe do PC e do Buffer.

O cálculo usa os campos YTEV02, TKEV02, FBEV49 e IGEV05 da marca Davidwilliamdot. A [validação](scripts/metricool-read.mjs) exige as 30 datas distintas e valores de cada canal. Soma os dias disponíveis de cada série, ignorando os nulos do Metricool. Qualquer falha mantém o relatório anterior. Só a data e os quatro totais são gravados em `channel-views.json` na raiz da branch `channel-data` e só quando mudam. Não é preciso gerar outro ZIP a cada leitura. Para hospedar a exportação em outro domínio, permita conexões HTTPS a `raw.githubusercontent.com` na política de segurança do site.

O acesso inicial e a chave de cifragem ficam em um segredo do GitHub Actions. A cada rotação o runner salva somente a renovação cifrada com AES-256-GCM em cache. Se a autorização for revogada ou o cache se perder e a renovação falhar, execute `node scripts/connect-metricool.mjs` com GitHub CLI autenticado no repositório, abra o endereço local indicado e autorize a leitura. Isso substitui a autorização e dispara uma nova consulta. Não copie tokens para o projeto. Para testar com dados fictícios, execute `node --test tests/metricool-check.mjs`. O comando opcional `npm run views -- AAAA-MM-DD YouTube TikTok Facebook Instagram` só atualiza a cópia local de reserva com totais inteiros já conferidos.

## Contato

As oito opções de parceria e o link para outras ideias levam ao formulário comercial. O seletor de idioma mantém o formato escolhido. Na Vercel, a página envia os dados para [a API do site](api/proposals.ts). Ela valida o domínio e os campos e responde com HTTP 202 somente após a aceitação pela [fila da Vercel](https://vercel.com/docs/queues). A tela confirma o recebimento pelo site. Se a conexão cair, os dados continuam no formulário. Propostas idênticas têm a mesma chave de deduplicação por 24 horas.

O [consumidor privado](api/forward-proposal.ts) encaminha os dados ao [FormSubmit](https://formsubmit.co/ajax-documentation). O endereço de resposta é o do visitante. Em caso de falha, a fila tenta novamente com intervalos crescentes durante a retenção de 24 horas. Consulte os logs por identificador da mensagem. Se o provedor enviar o e-mail e perder a resposta, uma nova tentativa pode gerar duplicata. A confirmação do provedor também não garante classificação na caixa de entrada.

Uma exportação local sem as funções mantém o envio direto ao FormSubmit. Para testar a interface com a fila simulada, defina `CONTACT_QUEUE=1` tanto no build quanto nos testes. Os testes automatizados interceptam as solicitações e não enviam e-mails. Se o domínio mudar, atualize a origem em [server/proposals.ts](server/proposals.ts), confirme a [ativação do FormSubmit](https://formsubmit.co/help) e confira a regra de recebimento do Gmail.

## Verificação

Execute `npm run check` para validar os tipos. Para os testes de interface, instale o Chromium com `npx playwright install chromium` se necessário. Depois da build, rode `npm test`. Os testes verificam as 12 rotas, acessibilidade com axe-core, a navegação, o idioma, os quatro projetos, o formulário, o modo de impressão, a galeria de fotos e a preferência de movimento.
