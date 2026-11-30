# Contributing

## Rules

- Be kind.
- One pull request does one thing.
- Never commit a secret. Edit the `*.example` files, not `web-app/.env` or `firmware/include/config.h`.

## Tools and checks

Run the check of each part you change before you push. The CI runs all of them.

| Part | Tools | Check |
| --- | --- | --- |
| `web-app/` | Node.js 24+ (see `.nvmrc`) | `npm ci && npm run check` |
| `docs/` | Node.js 24+ | `npm ci && npm test` |
| `firmware/` | [PlatformIO](https://platformio.org/) | `pio test -e native`, then `cp include/config.example.h include/config.h && pio run -e esp32cam` |
| `3d-model/` | [OpenSCAD](https://openscad.org/) 2021.01+ | `scripts/test.sh` |
| Blender model | [Blender](https://www.blender.org/) 4.2+ | `blender -b -P 3d-model/blender/build_scene.py` |
| Docker image | Docker | `docker build -f web-app/Dockerfile .` |

On macOS with Homebrew:

```sh
brew install node platformio blender
brew install --cask openscad@snapshot
```

Without Homebrew, install PlatformIO with `pip install platformio`.

## Conventions

- **Tests first.** A behaviour change comes with a test that fails without it.
- **Deterministic tests.** Inject the clock, seed the random, use local fixtures.
- **Strict checks.** Do not add `any`, `@ts-ignore` or disabled lint rules.
- **Plain English docs.** Short sentences, active voice, numbered steps. The web app also shows `docs/`, so use plain GitHub Markdown and relative links.
- **3D model.** See [3d-model/README.md](3d-model/README.md). Commit the updated STL and GLB files.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/) in English. Use the folder as the scope.

```text
feat(web-app): show the last visit time on the settings page
fix(firmware): retry the upload once after a TLS timeout
docs: explain how to set the MT3608 output voltage
```

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `build`.

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make your change and run the checks.
3. Open a pull request. Say what changes, why, and how you tested it.
4. Add a screenshot for a visible change.
5. Wait for a green CI before review.

## Report a problem

- **Bug or idea:** open an issue. Give the steps, the expected result and the actual result.
- **Security problem:** do not open a public issue. Use GitHub private vulnerability reporting (Security tab).
