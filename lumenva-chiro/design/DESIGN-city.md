# Lumenva City Scan — Chiro Studio reference

Reference inspected live on 24 December 2026: https://chirostudio.xyz/. Firecrawl capture at 1366×900 plus live page interaction and full-page screenshot. Reference assets and source code are not copied.

## Extracted design
- Desktop: full-viewport dark hero; a procedural wireframe city fills the bottom and right, with a central tall twisting tower, beam lighting and accent highlights. Brand upper left, pill navigation centered, high-contrast contact pill upper right. Hero message low left; a rounded announcement, small monospace eyebrow, large Geist headline mixed with italic serif, supporting text and two pill buttons. Metrics along the bottom. Pointer scanning and click/tap pulse.
- Body: left micro-label/right editorial heading, numbers in four columns, running typeset marquee, asymmetric 3-column project bento with large main case, filtered categories, service list with subtle dividers, laboratory project grid, discipline columns, four-step process, FAQ and split contact form, footer.
- Sampled Firecrawl colors: reference #0A0A0B background, #EDEAE4 text, #FF6A1F signal orange, #FFD23F secondary. Geist and Geist Mono; rounded 14px cards, 999px buttons. New site intentionally uses the approved Lumenva black #000000, #131313, #1A1A1A, #242424, #6E8EB5 and #EDEDED instead of orange/yellow.
- Type local: Geist, Geist Mono and Instrument Serif italic, all OFL licensed, acquired from Google Fonts official source.

## Independent implementation
An original coordinate-based real-time city (more than 400 projected buildings at desktop), twisting Lumenva tower, perspective projection, floor slabs, braces, lighting, scanner, pointer selection and click/tap pulse. Static architectural geometry rendered with Canvas2D, animated overlay composited separately. It does not depend on GPU/WebGL, thus works on the restricted cloud browser too. All actual project media is reused byte-for-byte; no Chiro assets, claims, text, stats, logo or code are used in the deployed site. The hero's city is an original design, not project footage.

## QA
Visual comparison at 1366×900 side-by-side: matching first-fold composition, its type hierarchy, dark skyline, lower-left text, navigation order and metrics strip. Adaptation is intentionally blue and uses different 3D geometry and original Lumenva copy. Reference has more advanced photorealistic/volumetric effects and its own tower, not claimed as pixel-identical. Desktop: scanner/pulse, project filter, modal gallery including four Mar de Âmbar images, services expansion. Mobile: 390×844 and 360×640 layouts and navigation. Contact form creates a local mailto draft; it does not automatically transmit messages.

Final comparison also inspected work section in a 1366×900 viewport, aligning the left micro-label, right headline, category filters and two-column hero case + narrow secondary case. Refined headline to one line, increased surrounding skyline detail, softened beams, illuminated the scanner tower, and fixed overlay frame throttling before final inspection. Tested PT/EN/FR, FAQ expansion, reduced motion and responsive menu. No browser application errors observed; static validity checks confirm no duplicated IDs or missing local references.
