# Portfólio de Jesimiel Nóbrega

Código de [jesimielnobrega.vercel.app](https://jesimielnobrega.vercel.app/). React 19, TypeScript, Vite, Tailwind CSS e Motion, com componentes do Shadcn UI, do Magic UI e do React Bits. A visita em 3D usa Three.js.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # escreve em dist/
```

Os textos, em português e inglês, e a lista de sistemas estão em `src/content.ts`. O TypeScript recusa uma chave que falte numa das línguas. Os comandos do terminal estão em `src/shell.ts`: o da entrada e o de ecrã inteiro (Ctrl+K) partilham o mesmo histórico.

A cidade está em `src/tour/city.ts`: ruas, edifícios, trânsito, condução e percurso automático até cada sistema, sem ficheiros 3D externos. `src/tour/TaxiTour.tsx` trata do que aparece por cima dela e só carrega a cidade quando a secção se aproxima do ecrã.

O mapa de Angola é desenhado em canvas a partir de `src/data/angola.ts`, com a fronteira do Natural Earth 1:50m.

O currículo e a imagem de partilha saem de `scripts/cv.py`:

```bash
pip install playwright
python3 scripts/cv.py
```

Um push para a `main` publica no GitHub Pages pelo workflow `deploy.yml`.
