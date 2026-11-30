# chirp-shot web app

One Node.js process that does two jobs:

1. **The server.** It receives the photos from the feeder, keeps the sharpest one, checks that it shows a bird, and posts it to a WhatsApp group.
2. **The website.** A public landing page with the 3D model of the feeder, a setup guide for the person who owns the feeder (French and English, with a live test button), the build documentation, and a settings page (sign-in required).

Stack: [Express](https://expressjs.com/) for the API, [Vite](https://vite.dev/) and [React](https://react.dev/) for the pages, joined by [vite-express](https://github.com/szymmis/vite-express) so both run on one port.

## How a photo travels

1. The ESP32-CAM sends `POST /api/photos` with 1 to 5 JPEG files and `Authorization: Bearer <DEVICE_TOKEN>`.
2. The server answers `202` at once, so the camera can go back to sleep.
3. The server skips the burst if no group is chosen, if WhatsApp is not linked, or if the last post is younger than the cooldown (10 minutes by default).
4. It keeps the sharpest photo (variance of the Laplacian, computed with [sharp](https://sharp.pixelplumbing.com/)).
5. It runs the object detection model [YOLOS-tiny](https://huggingface.co/Xenova/yolos-tiny) on the CPU with [transformers.js](https://huggingface.co/docs/transformers.js). It posts the photo only if the model sees a bird above the confidence threshold. The model (about 30 MB) downloads once into `data/models` on first start.
6. It posts the photo with [Baileys](https://github.com/WhiskeySockets/Baileys), as a linked device of an existing WhatsApp account.

## Requirements

- Node.js 24 or later (the CI uses the version in [`.nvmrc`](../.nvmrc)), or Docker.
- A WhatsApp account on a phone, to link the server as a device.

## Quick start with Docker (recommended)

From the repository root:

1. Copy the example config:

   ```sh
   cp web-app/.env.example web-app/.env
   ```

2. Fill in the three secrets in `web-app/.env`:
   - `DEVICE_TOKEN`: run `openssl rand -hex 32`. Put the same value in the firmware config.
   - `SESSION_SECRET`: run `openssl rand -hex 32`.
   - `ADMIN_PASSWORD_HASH`: run `docker compose run --rm web-app node_modules/.bin/tsx src/scripts/hash-password.ts`, type your password, and paste the hash between single quotes.

3. Start the app:

   ```sh
   docker compose up -d
   ```

4. Open <http://localhost:3000>, go to **Settings**, sign in, and scan the QR code with WhatsApp (**Settings → Linked devices → Link a device**).
5. Pick the group that receives the photos, save, and press **Send a test message**.

The `chirp-shot-data` volume keeps the WhatsApp session, the settings and the model between restarts. To use another port, set `CHIRP_SHOT_PORT=8080` before `docker compose up`.

## Run without Docker

```sh
cd web-app
npm ci
cp .env.example .env    # then fill in the secrets
npm run hash-password   # prints the value for ADMIN_PASSWORD_HASH
npm run dev             # http://localhost:3000, with hot reload
```

For production without Docker:

```sh
npm run build
npm start               # NODE_ENV=production, serves dist/
```

## Configuration

All configuration comes from environment variables, read from `.env`. See [`.env.example`](.env.example) for the full list.

| Variable | Required | Default | Meaning |
| --- | --- | --- | --- |
| `DEVICE_TOKEN` | yes | | Shared secret of the camera. 32 characters minimum. |
| `ADMIN_PASSWORD_HASH` | yes | | argon2 hash of the admin password. |
| `SESSION_SECRET` | yes | | Signs the session cookie. 32 characters minimum. |
| `PORT` | no | `3000` | HTTP port. |
| `HOST` | no | `0.0.0.0` | Listen address. |
| `DATA_DIR` | no | `./data` | WhatsApp session, settings, model cache. |
| `LOG_LEVEL` | no | `info` | `fatal`, `error`, `warn`, `info`, `debug`, `trace` or `silent`. |
| `COOKIE_SECURE` | no | `true` in production | Set `false` only for plain HTTP on a trusted LAN. |
| `TRUST_PROXY` | no | `false` | Set `true` behind a reverse proxy (Caddy, nginx). |

The settings page stores its values in `DATA_DIR/settings.json`: WhatsApp group, cooldown, detection on or off, confidence threshold, caption template and time zone.

## Expose the server to the feeder

The feeder must reach the server. Two common setups:

- **Same LAN:** use `http://<server-ip>:3000` as `SERVER_URL` in the firmware.
- **Internet:** put a reverse proxy with HTTPS in front (for example [Caddy](https://caddyserver.com/), which gets a Let's Encrypt certificate by itself), set `TRUST_PROXY=true`, and give the firmware the root certificate (ISRG Root X1).

## API

| Method and path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/health` | none | Health check. |
| `POST /api/photos` | device token | Upload 1 to 5 JPEG files in the `photo` field, 2 MB each at most. |
| `GET /api/auth/session` | none | `{ signedIn }`. |
| `POST /api/auth/login` | none | `{ password }`. 10 attempts per 15 minutes per IP address. |
| `POST /api/auth/logout` | session | Ends the session. |
| `GET`, `PUT /api/admin/settings` | session | Read or replace the settings. |
| `GET /api/admin/whatsapp` | session | Link state and QR code. |
| `GET /api/admin/whatsapp/groups` | session | Groups of the linked account. |
| `POST /api/admin/whatsapp/test` | session | Sends a test message to the chosen group. |
| `GET /api/feeder/status` | none | When the feeder last sent photos, and the test mode end. The admin also gets the last result. |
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

The docs pages come from the [`docs/`](../docs) folder at build time, so GitHub and the website show the same text.

## Test mode

The owner guide has a **Start the test** button. For 10 minutes, every burst from the feeder is posted, with no bird check and no cooldown. It shows that the camera, the Wi-Fi, the server and WhatsApp all work.

The button and the "last contact" time are public on purpose: the person who receives the feeder has no admin password. A stranger who knows the site address can only make the feeder post non-bird photos for 10 minutes, or see when it last sent photos. The photos themselves stay admin-only. Remove `feederRoutes` from `src/server/app.ts` if that trade does not suit you.

## Known limits

- Baileys uses the unofficial WhatsApp Web protocol. WhatsApp can log the device out. The settings page then shows a new QR code. Open WhatsApp on the phone from time to time to keep the link alive.
- The cooldown and the test mode live in memory. A server restart allows one early post and stops the test.
- The detection model says "bird", not the species.
