# Lumenva V7 — Continuum

Versão independente do novo site da Lumenva, preservando o portfólio atual. A aplicação estática está em `dist/`. Não depende de backend, CDN ou chave de API.

## Executar localmente

```bash
cd lumenva-v7
python -m http.server 8000 --directory dist
```

Abra http://localhost:8000. Em Windows, use `py -m http.server 8000 --directory dist` se necessário.

## Conteúdo

- HTML, CSS e JavaScript; navegação por seções, idiomas PT/EN/FR e opção de redução de movimento.
- Capturas originais de Mar de Âmbar, TurboCut, DailyVlog e identidades TeacherEN/TeacherFR; capa de David William.
- Arte 3D Continuum, com render estático e versão WebGL em Three.js; fallback automático quando WebGL não está disponível.
- `design/render-signature.py`: geração e renderização da escultura em Blender.
- `design/reference-notes.md`: referências e decisões de design.
- Licenças das fontes e do Three.js acompanham os respectivos arquivos.
- O site usa `dist/index.html` como entrada. Arquivos de navegação das versões anteriores permanecem incluídos para referência, mas não são carregados pela V7.

Para regenerar a imagem 3D a partir do código, execute Blender com o script, passando um caminho de saída PNG:

```bash
blender -b --python design/render-signature.py -- continuum.png
```

O arquivo de publicação atual é `dist/assets/continuum.webp`. O design foi revisado visualmente em desktop e em 390×844 e 360×640; a renderização WebGL acelerada ainda requer teste em GPU.

A branch é independente: não substitui nem modifica a main e não inclui credenciais, configurações privadas de hospedagem ou tokens.
