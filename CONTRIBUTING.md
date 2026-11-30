# Contributing to chirp-shot

Thank you for helping. This guide explains how to set up the project, how to check your change, and how to send it.

## Ground rules

- Be kind. Assume good intent.
- One pull request does one thing. Small pull requests get reviewed faster.
- Never commit a secret. Real config lives in `web-app/.env` and `firmware/include/config.h`, which Git ignores. Change the `*.example` files instead.

## Set up

1. Fork the repository and clone your fork.
2. Install the tools for the part you change:

   | Part | Tools |
   | --- | --- |
   | `web-app/`, `docs/` | Node.js 24 or later (see `.nvmrc`) |
   | `firmware/` | PlatformIO |
   | `3d-model/` | OpenSCAD 2021.01 or later, and Blender for the web model |

   On macOS with Homebrew: `brew install node platformio blender` and `brew install --cask openscad@snapshot`.

3. Install the dependencies of the part you change, for example:

   ```sh
   cd web-app && npm ci
   ```

## Check your change

Run the same checks as the CI before you push.

| Part | Command |
| --- | --- |
| `web-app/` | `npm run check` (typecheck, lint, tests, build) |
| `docs/` | `npm test` (Markdown lint and link check) |
| `firmware/` | `pio test -e native`, then `cp include/config.example.h include/config.h && pio run -e esp32cam` |
| `3d-model/` | `scripts/test.sh` |
| Docker | `docker build -f web-app/Dockerfile .` |

## Conventions

- **Tests first.** A change in behaviour comes with a test that fails without it. Keep tests deterministic: inject the clock, seed the random, use local fixtures.
- **Strict checks stay strict.** Do not add `any`, `@ts-ignore`, or disabled lint rules. Fix the code instead.
- **Docs are plain English.** Short sentences, one idea per sentence, active voice, numbered steps for instructions. The `docs/` pages are also shown in the web app, so use plain GitHub Markdown and relative links.
- **3D model.** Change dimensions in `3d-model/src/params.scad`. Then run `scripts/export-stl.sh`, `blender/export-parts.sh` and `blender -b -P 3d-model/blender/build_scene.py`, and commit the updated STL and GLB files.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/), in English:

```text
feat(web-app): show the last visit time on the settings page
fix(firmware): retry the upload once after a TLS timeout
docs: explain how to set the MT3608 output voltage
```

Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `build`. Use the folder as the scope: `web-app`, `firmware`, `3d-model`, `docs`.

## Pull requests

1. Create a branch from `main`.
2. Make your change and run the checks above.
3. Open a pull request. Say what changes, why, and how you tested it. Add a screenshot for a visible change.
4. The CI must be green before review.

## Report a bug or a security issue

- Bugs and ideas: open an issue with the steps to reproduce, what you expected, and what happened.
- Security problems: do not open a public issue. Use GitHub's private vulnerability reporting on the repository (Security tab).
