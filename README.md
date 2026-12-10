# Zev Documentation & Blog

Official documentation, language guide, standard library reference, and blog for the [Zev programming language](https://github.com/zev-lang/zev), built with [TanStack Start](https://tanstack.com/start) and [Fumadocs](https://fumadocs.dev).

## Development

```bash
bun install
bun run dev
```

## Scripts

| Command | Description |
| :--- | :--- |
| `bun run dev` | Start the local dev server on `http://localhost:3000` |
| `bun run types:check` | Run TypeScript typechecking (`tsc --noEmit`) |
| `bun run build` | Build and prerender static pages, blog, search index, `llms.txt`, and `rss.xml` |
| `bun run lint` | Check formatting and lint rules with Biome |
| `bun run format` | Format source files with Biome |

## Project Structure

- `content/docs/` — Documentation MDX pages (`guide/`, `stdlib/`, `tooling.mdx`, `comparison.mdx`)
- `content/blog/` — Release announcements and engineering articles (`/blog`)
- `src/routes/` — Landing page, docs, blog, `/rss.xml`, `/llms.txt`, `/llms-full.txt`, and search API
- `src/styles/app.css` — Fox-logo amber/orange theme (`dusk.css` preset)
- `zev.tmLanguage.json` — TextMate grammar for `zev` code block syntax highlighting
