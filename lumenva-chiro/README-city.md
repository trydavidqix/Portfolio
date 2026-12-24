# Lumenva City Scan

Alternate Lumenva design inspired by Chiro Studio's visual composition, rebuilt independently with the approved Lumenva palette and original project images.

Run it locally:
```bash
python -m http.server 8000 --directory dist
```
Then open http://localhost:8000. This fully static site has no dependency installation step, backend or API key. The 3D city uses real-time projection into Canvas; users can move the pointer to inspect buildings and click/tap to pulse the city. Includes project category filters and dialogs, gallery, service/FAQ expansion, PT/EN/FR, mobile navigation and reduced motion. The contact form prepares a local mailto draft only.

See `design/DESIGN-city.md` for the reference extraction and QA. All project images are original; no screenshot or asset from the reference is embedded in the site. Fonts are OFL-licensed; see `dist/assets/fonts/`.

## Refinamento visual (City Scan II)
O panorama noturno foi reconstruído com 1.033 volumes arquitetônicos próprios, geometria projetada, iluminação volumétrica, fachadas e pós-processamento óptico. Imagem WebP original pré-renderizada para carregamento estável mesmo sem GPU; a camada Canvas projeta a geometria correspondente para destaque, scanner e pulsos interativos. O código de geração está em design/render-city.py (Python, Pillow, NumPy). Nenhum recurso gráfico da referência foi incorporado.

## City flight / scroll 3D
A abertura usa uma área fixada à viewport de 185svh no desktop. Os textos dissolvem-se e a câmera percorre uma trajetória Catmull-Rom em coordenadas reais de mundo: aproximação, órbita e subida visual à torre, com perspectiva e oclusão entre edifícios. A mesma trajetória controla o renderizador WebGL (Three.js local, licença MIT) e a projeção 3D Canvas em dispositivos sem WebGL; a imagem original serve apenas como quadro de abertura durante a transição inicial. Rolar para cima desfaz a viagem. O modo de movimento reduzido retira a pinagem e preserva os textos.

## City Volume / modelo tridimensional real
A torre curva em C possui 64 andares e é modelada como volumes fechados, com pisos, vigas tubulares, fachadas e coroamento. A cidade e as estruturas são uma malha original gerada em dist/city-mesh.js, usada pelo renderizador WebGL a partir do primeiro quadro. Os 31 quadros da alternativa sem WebGL foram produzidos do mesmo conjunto de malhas no Blender (Cycles), em 31 posições reais da câmera, e são sincronizados à rolagem. Não são uma imagem estática com zoom CSS. Geração: node design/export-city-mesh.cjs city.json; blender -b --python design/render-volumetric-city.py -- city.json frames; python design/finish-city-frames.py city.json frames dist/assets/city-volume. A preferência de movimento reduzido é respeitada, com opção explícita de ativar o voo na abertura.

## City Flight — acabamento V14
A cidade aprovada preserva sua torre curva e passa a usar materiais de grafite e vidro menos saturados, terraços técnicos adicionais, iluminação seletiva das fachadas e névoa de profundidade. A câmera percorre um arco mais longo com reenquadramento gradual, uma abertura maior durante a órbita e indicação discreta da etapa do voo. O mesmo modelo e a mesma câmera geram os 31 quadros de contingência Blender, re-renderizados para esta versão. O voo é reversível, sem interromper a rolagem natural; as imagens originais dos projetos permanecem intactas. Os destaques de galeria, serviços e formulários mantêm a paleta aprovada.

## City Lights — V15
A malha urbana recebe contornos de cobertura, nervuras e faixas luminosas por pavimento em todos os edifícios. A torre tem 64 andares mobiliados com seis estações por andar (384 computadores), mesas, monitores, gabinetes, teclados e cadeiras. Cada grupo de escritório possui intensidade de luz própria determinada por uma função contínua do progresso da rolagem, reversível; as mesmas intensidades são aplicadas aos quadros do Blender. A câmera se aproxima da abertura do edifício antes de voltar ao panorama. Nenhum recurso dos projetos originais foi alterado.

## City Energy — V16
Uma onda de iluminação percorre as fachadas, janelas, coberturas e ruas dos 1.032 edifícios em 16 distritos concêntricos. A luminosidade de cada distrito é calculada continuamente pelo progresso da rolagem, não por temporizador: o mesmo movimento em sentido contrário restaura as intensidades anteriores. A onda é aplicada às malhas reais no WebGL e aos 31 novos quadros do Blender; o modelo de escritórios, a iluminação dos PCs e a câmera da V15 foram mantidos.

## Lumenva Studio — V17
A identidade empresarial fica separada do portfólio pessoal de criação. A Lumenva tem três frentes: Agency, Labs e Games. O site não inclui o perfil Creator, mídia kit ou streaming; as fichas dos cinco projetos de tecnologia e jogos ligam diretamente aos repositórios públicos correspondentes. A cidade, a câmera e os efeitos de iluminação da V16 permanecem intactos.

## City Flight — V18
No final do voo, o panorama permanece visível até a área fixada sair da tela. A antiga cortina preta de tela inteira foi substituída por um degradê restrito à borda inferior e o espaçamento antes do estúdio foi reduzido. A trajetória, a onda de energia da cidade, a iluminação dos escritórios e os cinco projetos da V17 permanecem intactos.
