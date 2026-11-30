# chirp-shot

[![CI](https://github.com/Pab450/chirp-shot/actions/workflows/ci.yml/badge.svg)](https://github.com/Pab450/chirp-shot/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-2f6b3f.svg)](LICENSE)

An open-source, solar-powered, 3D-printed bird feeder. When a bird lands, an ESP32-CAM takes photos and sends them to your own server. The server keeps the sharpest photo, checks that it shows a bird, and posts it to a WhatsApp group.

About 50 EUR of parts, plus 5 to 15 EUR of PETG printing.

![The chirp-shot feeder with a blue tit on its perch, rendered in Blender from the OpenSCAD parts](3d-model/preview.png)

## How it works

```text
  PIR sensor ──wakes──▶ ESP32-CAM ──3 JPEG, HTTPS──▶ web-app (Node) ──photo + caption──▶ WhatsApp group
  (motion)              deep sleep,                  sharpest photo,
                        solar + 18650                bird detection, cooldown
```

1. A motion sensor wakes the camera board from deep sleep.
2. The board skips its first frames, takes 3 photos and uploads them over Wi-Fi.
3. The server keeps the sharpest photo and runs a small object detection model on its CPU. Photos without a bird are dropped.
4. The server posts the photo to your WhatsApp group, at most once every 10 minutes.

The same server hosts a website: a landing page with the 3D model, a simple setup guide for the person who owns the feeder (in French and English, with a live test button), the build documentation, and a settings page. Everything is public except the settings page, which needs the admin password.

## Repository layout

| Folder | Content | Docs |
| --- | --- | --- |
| [`firmware/`](firmware) | ESP32-CAM firmware (PlatformIO, Arduino framework): deep sleep, PIR wake-up, capture, Wi-Fi setup portal, upload. | [README](firmware/README.md) |
| [`web-app/`](web-app) | Node server and website (Express, Vite, React): photo intake, detection, WhatsApp, docs, settings. Docker ready. | [README](web-app/README.md) |
| [`3d-model/`](3d-model) | Parametric OpenSCAD sources, printable STL files, Blender scene and the web model. | [README](3d-model/README.md) |
| [`docs/`](docs) | Hardware list, wiring, waterproofing, assembly, and the non-technical owner guide (`docs/guide/`). | [Index](docs/README.md) |

## Build your own

1. **Buy the parts.** See [docs/hardware.md](docs/hardware.md).
2. **Print the feeder** in PETG. See [3d-model/README.md](3d-model/README.md).
3. **Wire the electronics.** Set the MT3608 booster to 5 V with a multimeter before you connect the camera board. See [docs/wiring.md](docs/wiring.md).
4. **Run the server.** With Docker:

   ```sh
   git clone https://github.com/Pab450/chirp-shot.git
   cd chirp-shot
   cp web-app/.env.example web-app/.env   # fill in the three secrets, see web-app/README.md
   docker compose up -d
   ```

   Open <http://localhost:3000>, go to **Settings**, sign in and scan the WhatsApp QR code.
5. **Flash the firmware** with the server URL and the device token. See [firmware/README.md](firmware/README.md).
6. **Assemble, seal and install.** See [docs/waterproofing.md](docs/waterproofing.md) and [docs/assembly.md](docs/assembly.md).
7. **Give it away.** The person who receives the feeder follows the [owner guide](docs/guide/en/setup.md) ([en français](docs/guide/fr/installation.md)): sun, Wi-Fi, seeds, test. It is also on the website, at `/guide`.

## Development

Each folder has its own toolchain and tests. The CI runs all of them on every push.

| Folder | Requirements | Check everything |
| --- | --- | --- |
| `web-app/` | Node.js 24+ | `npm ci && npm run check` |
| `docs/` | Node.js 24+ | `npm ci && npm test` |
| `firmware/` | [PlatformIO](https://platformio.org/) (`brew install platformio` or `pip install platformio`) | `pio test -e native` |
| `3d-model/` | [OpenSCAD](https://openscad.org/) 2021.01 or later | `scripts/test.sh` |
| Blender model | [Blender](https://www.blender.org/) 4.2 or later | `blender -b -P 3d-model/blender/build_scene.py` |

See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and conventions.

## Privacy and security

- Everything is self-hosted. Photos go from the feeder to your server, then to your WhatsApp group. No third-party cloud.
- No secret is stored in this repository. Real config files (`web-app/.env`, `firmware/include/config.h`) are ignored by Git. Only `*.example` files are committed.
- WhatsApp access uses [Baileys](https://github.com/WhiskeySockets/Baileys), an unofficial client of the WhatsApp Web protocol. Use it with an account you own, and read the limits in [web-app/README.md](web-app/README.md#known-limits).

## License

[MIT](LICENSE)
