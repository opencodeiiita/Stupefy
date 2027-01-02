<div align="center">

# Stupefy ヾ(≧▽≦*)o

**Write in Markdown. Publish beautifully.**

A modular, Markdown-first static site generator built in TypeScript and Node.js during **OpenCode '26** (13 Dec 2026 – 17 Jan 2027) and maintained beyond it. ☆\*: .｡. o(≧▽≦)o .｡.:\*☆

<p>
  <a href="https://github.com/opencodeiiita/Stupefy/actions/workflows/ci.yml">
    <img src="https://github.com/opencodeiiita/Stupefy/actions/workflows/ci.yml/badge.svg" alt="CI Status" />
  </a>
  <img src="https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white" alt="Node.js >= 22" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/pnpm-monorepo-F69220?logo=pnpm&logoColor=white" alt="pnpm Monorepo" />
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/OpenCode-'26-6366F1" alt="OpenCode '26" />
  <a href="https://discord.gg/W87xcfWYx">
    <img src="https://img.shields.io/badge/Discord-Join%20Community-5865F2?logo=discord&logoColor=white" alt="Discord Community" />
  </a>
</p>

<p>
  <a href="#quickstart">Quickstart</a> •
  <a href="#architecture--packages">Packages</a> •
  <a href="#contributing-opencode-26">OpenCode '26</a> •
  <a href="#mentor">Mentor</a> •
  <a href="#contributors">Contributors</a>
</p>

</div>

---

> [!NOTE]
> Stupefy is currently in active open-source development for **OpenCode '26** (target release `v0.1.0`). Check the open issues and [CONTRIBUTING.md](CONTRIBUTING.md) to jump in! ⊂((・▽・))⊃

## Quickstart

> **Prerequisites:** Node.js (Active or Maintenance LTS, see `.nvmrc`) and `pnpm`. (•̀ᴗ•́)و ̑̑

```bash
git clone https://github.com/opencodeiiita/Stupefy.git
cd Stupefy
pnpm install
pnpm build
pnpm test
```

Run the CLI locally from the workspace once implemented: ヽ(・∀・)ﾉ

```bash
pnpm --filter @stupefy/cli exec stupefy --help
```

<details>
<summary>All workspace commands & repository layout (つ✧ω✧)つ</summary>

### Available Scripts

| Command                             | Description                                      |
| ----------------------------------- | ------------------------------------------------ |
| `pnpm build`                        | Compile all TypeScript workspace packages        |
| `pnpm typecheck`                    | Run `tsc --noEmit` across all packages           |
| `pnpm lint`                         | Run ESLint (strict TS + package boundary checks) |
| `pnpm format` / `pnpm format:check` | Format or verify files with Prettier             |
| `pnpm test`                         | Run Vitest unit & integration suites             |
| `pnpm test:coverage`                | Run Vitest with V8 coverage reporting            |
| `pnpm clean`                        | Remove build outputs across all packages         |

### Repository Layout

```text
stupefy/
├── packages/          # cli, core, markdown, renderer, dev-server, shared
├── themes/default/    # Default theme layouts, partials, styles
├── templates/starter/ # Starter template used by `stupefy init`
├── examples/          # Sample blog site
├── assets/brand/      # Logo, wordmark, favicon, brand guide
├── docs/              # Architecture, configuration & user guides
└── tests/             # Markdown edge-case fixtures & Playwright e2e tests
```

</details>

---

## Architecture & Packages

Everything is neatly split into focused workspace packages: (๑•̀ㅂ•́)و✧

| Package               | Responsibility                                                            |
| --------------------- | ------------------------------------------------------------------------- |
| `@stupefy/cli`        | Command-line interface (`init`, `build`, `dev`)                           |
| `@stupefy/core`       | Configuration, content discovery, URLs, assets, build orchestrator        |
| `@stupefy/markdown`   | `unified` / `remark` / `rehype` pipeline, frontmatter, Shiki highlighting |
| `@stupefy/renderer`   | Nunjucks template engine, layout resolution, partials                     |
| `@stupefy/dev-server` | Local HTTP server, Chokidar watcher, WebSocket live reload                |
| `@stupefy/shared`     | Shared TypeScript contracts, constants, and utilities                     |

### Docs φ(゜▽゜\*)♪

- [Architecture Overview](docs/architecture.md)
- [Getting Started](docs/getting-started.md)
- [Configuration Reference](docs/configuration.md)

---

## Tech Stack

Powered by modern, battle-tested tooling: ヽ(o^ ^o)ﾉ

<p>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm" />
  <img src="https://img.shields.io/badge/Unified_%2F_Remark-000000?style=for-the-badge&logo=markdown&logoColor=white" alt="Unified and Remark" />
  <img src="https://img.shields.io/badge/Nunjucks-1C4913?style=for-the-badge" alt="Nunjucks" />
  <img src="https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
  <img src="https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright" />
</p>

---

## Contributing (OpenCode '26)

Let's build something awesome together! ٩(ˊᗜˋ\*)و

1. **Register** at `events.geekhaven.in` and join `#stupefy` on the [OpenCode Discord server](https://discord.gg/W87xcfWYx).
2. **Fork & clone** the repository, then verify `pnpm install && pnpm build && pnpm test`.
3. **Pick an issue** (Open for All, Competitive, or comment to claim an available FCFS issue).
4. **Open a PR** from your fork with **`Issue: #<number>` as the first line** of the description and a Conventional Commit title (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening your first PR, and please follow our [Code of Conduct](CODE_OF_CONDUCT.md) and [Security Policy](SECURITY.md). (人 •͈ᴗ•͈)

---

## Mentor

Say hi anytime in `#stupefy`! ( ´ ▽ ` )ﾉ

| Name           | GitHub                                                 | Discord          | Community                                                         |
| -------------- | ------------------------------------------------------ | ---------------- | ----------------------------------------------------------------- |
| **Ayush Saha** | [@verifiedHuman18](https://github.com/verifiedHuman18) | `_verifiedHuman` | [OpenCode '26 Discord (`#stupefy`)](https://discord.gg/W87xcfWYx) |

---

## Contributors

Thanks to everyone helping build Stupefy! See everyone's profile in [CONTRIBUTORS/](CONTRIBUTORS/). ＼(＾▽＾)／

<a href="https://github.com/opencodeiiita/Stupefy/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=opencodeiiita/Stupefy" alt="Stupefy Contributors" />
</a>

---

<div align="center">
  <sub>Licensed under <a href="LICENSE">MIT</a> • Built in the open during OpenCode '26 (ﾉ´ヮ`)ﾉ\*: ･ﾟ</sub>
</div>
