# chirp-shot web app

One Node.js process on one port:

- **Server:** receives the photos, keeps the sharpest, checks for a bird, posts it to WhatsApp.
- **Website:** landing page, owner guide with a test button, build docs, settings page.

Stack: [Express](https://expressjs.com/), [Vite](https://vite.dev/) and [React](https://react.dev/), joined by [vite-express](https://github.com/szymmis/vite-express).

## Photo pipeline

1. The feeder sends `POST /api/photos` with 1 to 5 JPEG files and `Authorization: Bearer <DEVICE_TOKEN>`.
2. The server answers `202` at once. The camera goes back to sleep.
3. The server skips the burst if no group is set, WhatsApp is not linked, or the cooldown runs (10 minutes by default).
4. [sharp](https://sharp.pixelplumbing.com/) finds the sharpest photo (variance of the Laplacian).
5. [YOLOS-tiny](https://huggingface.co/Xenova/yolos-tiny) runs on the CPU with [transformers.js](https://huggingface.co/docs/transformers.js). The photo goes on only if the model sees a bird above the threshold.
6. [Baileys](https://github.com/WhiskeySockets/Baileys) posts the photo as a linked WhatsApp device.

The model (about 30 MB) downloads once into `data/models` on first start.

## Requirements

- Node.js 24 or later (see [`.nvmrc`](../.nvmrc)), or Docker.
- A WhatsApp account on a phone.

## Run with Docker

From the repository root:

1. Copy the example config:

   ```sh
   cp web-app/.env.example web-app/.env
   ```

2. Set the three secrets in `web-app/.env`:

   | Variable | How to get it |
   | --- | --- |
   | `DEVICE_TOKEN` | `openssl rand -hex 32`. Put the same value in the firmware config. |
   | `SESSION_SECRET` | `openssl rand -hex 32` |
   | `ADMIN_PASSWORD_HASH` | `docker compose run --rm web-app node_modules/.bin/tsx src/scripts/hash-password.ts`. Paste the hash between single quotes. |

3. Start the app:

   ```sh
   docker compose up -d
   ```

4. Open <http://localhost:3000>, go to **Settings** and sign in.
5. Scan the QR code with WhatsApp (**Settings → Linked devices → Link a device**).
6. Pick the group, save, and press **Send a test message**.

The `chirp-shot-data` volume keeps the WhatsApp session, the settings and the model. To change the port, set `CHIRP_SHOT_PORT=8080` before `docker compose up`.

## Run without Docker

```sh
cd web-app
npm ci
cp .env.example .env    # then fill in the secrets
npm run hash-password   # prints the value for ADMIN_PASSWORD_HASH
npm run dev             # http://localhost:3000, with hot reload
```

Production:

```sh
npm run build
npm start               # NODE_ENV=production, serves dist/
```

## Configuration

The app reads environment variables from `.env`. See [`.env.example`](.env.example).

| Variable | Required | Default | Meaning |
| --- | --- | --- | --- |
| `DEVICE_TOKEN` | yes | | Camera secret. 32 characters minimum. |
| `ADMIN_PASSWORD_HASH` | yes | | argon2 hash of the admin password. |
| `SESSION_SECRET` | yes | | Signs the session cookie. 32 characters minimum. |
| `PORT` | no | `3000` | HTTP port. |
| `HOST` | no | `0.0.0.0` | Listen address. |
| `DATA_DIR` | no | `./data` | WhatsApp session, settings, model cache. |
| `LOG_LEVEL` | no | `info` | `fatal`, `error`, `warn`, `info`, `debug`, `trace` or `silent`. |
| `COOKIE_SECURE` | no | `true` in production | Set `false` only for plain HTTP on a trusted LAN. It also stops the browser from forcing HTTPS. |
| `TRUST_PROXY` | no | `false` | Set `true` behind a reverse proxy (Caddy, nginx). |

The settings page writes `DATA_DIR/settings.json`: group, cooldown, detection on or off, threshold, message language (French or English), caption template, time zone.

## Reach the server from the feeder

| Setup | Firmware `SERVER_URL` | Server side |
| --- | --- | --- |
| Same LAN | `http://<server-ip>:3000` | `COOKIE_SECURE=false` in `.env`. Without it, sign-in does not hold and the page loads nothing over plain HTTP. |
| Internet | `https://<your-domain>` | HTTPS reverse proxy (for example [Caddy](https://caddyserver.com/)), `TRUST_PROXY=true`. Give the firmware the root certificate (ISRG Root X1). |

## API

| Method and path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/health` | none | Health check. |
| `POST /api/photos` | device token | 1 to 5 JPEG files in the `photo` field, 2 MB each at most. |
| `GET /api/auth/session` | none | `{ signedIn }`. |
| `POST /api/auth/login` | none | `{ password }`. 10 attempts per 15 minutes per IP address. |
| `POST /api/auth/logout` | session | Ends the session. |
| `GET`, `PUT /api/admin/settings` | session | Read or replace the settings. |
| `GET /api/admin/whatsapp` | session | Link state and QR code. |
| `GET /api/admin/whatsapp/groups` | session | Groups of the linked account. |
| `POST /api/admin/whatsapp/test` | session | Sends a test message to the group. |
| `GET /api/feeder/status` | none | Last upload time and test mode end. The admin also gets the last result. |
| `POST`, `DELETE /api/feeder/test-mode` | none, 3 per minute | Starts or stops the 10-minute test mode. |
| `GET /api/feeder/last-photo` | session | Sharpest photo of the last burst. |

Test an upload by hand:

```sh
curl -i -H "Authorization: Bearer $DEVICE_TOKEN" -F photo=@bird.jpg http://localhost:3000/api/photos
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Server and site with hot reload. |
| `npm run build` | Builds the site into `dist/`. |
| `npm run build:demo` | Builds the static demo into `dist-demo/`, for GitHub Pages. It has no server: any password works and nothing is saved. |
| `npm start` | Production server. |
| `npm run typecheck` | TypeScript, strict mode. |
| `npm run lint` | ESLint with type-aware rules. |
| `npm test` | Unit, HTTP and UI tests (Vitest). |
| `npm run check` | All of the above, like the CI. |
| `npm run hash-password` | Prints an argon2 hash for `ADMIN_PASSWORD_HASH`. |

## Folder layout

```text
src/server/   Express app: config, routes, photo pipeline, detection, WhatsApp
src/client/   React pages: home, docs, settings
src/scripts/  hash-password
test/         server (unit and HTTP) and client (jsdom) tests
public/       fonts, favicon, 3D model (built by 3d-model/blender/build_scene.py)
```

The docs pages come from [`docs/`](../docs) at build time.

## Test mode

The owner guide has a **Start the test** button. For 10 minutes, the server posts every burst. It skips the bird check and the cooldown.

> **Trade-off:** the test button and the last contact time are public. The owner has no admin password.
>
> A stranger who knows the address can trigger 10 minutes of non-bird posts. They can also see the last contact time. They cannot see the photos.
>
> To remove this, delete `feederRoutes` from `src/server/app.ts`.

## Known limits

- Baileys uses the unofficial WhatsApp Web protocol. WhatsApp can log the device out. The settings page then shows a new QR code.
- Open WhatsApp on the phone from time to time. This keeps the link alive.
- The cooldown and the test mode live in memory. A restart allows one early post and stops the test.
- The model detects "bird", not the species.
