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
