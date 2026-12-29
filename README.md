# Portfólio de Jesimiel Nóbrega

Código de [jesimielnobrega.vercel.app](https://jesimielnobrega.vercel.app/). React 18, TypeScript, Vite, Tailwind CSS e Framer Motion.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # escreve em dist/
```

Os textos, em português e inglês, e a lista de sistemas estão em `src/content.ts`. O TypeScript recusa uma chave que falte numa das línguas. Os comandos do terminal estão em `src/shell.ts`: o da entrada e o de ecrã inteiro (Ctrl+K) partilham o mesmo histórico.

O mapa de Angola é desenhado em canvas a partir de `src/data/angola.ts`, com a fronteira do Natural Earth 1:50m.

O currículo e a imagem de partilha saem de `scripts/cv.py`:

```bash
pip install playwright
python3 scripts/cv.py
```

Um push para a `main` publica no GitHub Pages pelo workflow `deploy.yml`.
