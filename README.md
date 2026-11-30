# chirp-shot

[![CI](https://github.com/Pab450/chirp-shot/actions/workflows/ci.yml/badge.svg)](https://github.com/Pab450/chirp-shot/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-2f6b3f.svg)](LICENSE)

A solar-powered, 3D-printed bird feeder. It photographs each bird and posts the photo to a WhatsApp group.

Cost: about 50 EUR of parts, plus 5 to 15 EUR of PETG.

![The chirp-shot feeder with a blue tit on its perch, rendered in Blender from the OpenSCAD parts](3d-model/preview.png)

## How it works

```text
  PIR sensor ──wakes──▶ ESP32-CAM ──3 JPEG, HTTPS──▶ web-app (Node) ──photo + caption──▶ WhatsApp group
  (motion)              deep sleep,                  sharpest photo,
                        solar + 18650                bird detection, cooldown
```

1. A motion sensor wakes the camera board.
2. The board takes 3 photos and uploads them over Wi-Fi.
3. The server keeps the sharpest photo. It drops the photo if it shows no bird.
4. The server posts the photo to WhatsApp, at most once every 10 minutes.

The server also hosts the website: landing page, owner guide, build docs and settings. Only the settings page needs a password.

## Repository layout

| Folder | Content |
| --- | --- |
| [`firmware/`](firmware/README.md) | ESP32-CAM firmware (PlatformIO). |
| [`web-app/`](web-app/README.md) | Server and website (Node, Express, React). |
| [`3d-model/`](3d-model/README.md) | OpenSCAD sources, STL files, Blender scene. |
| [`docs/`](docs/README.md) | Hardware, wiring, waterproofing, assembly, owner guide. |

## Build your own

1. Buy the parts: [docs/hardware.md](docs/hardware.md).
2. Print the feeder in PETG: [3d-model/README.md](3d-model/README.md).
3. Wire the electronics: [docs/wiring.md](docs/wiring.md).

   > **Warning:** set the MT3608 booster to 5 V with a multimeter before you connect the camera board.

4. Run the server: [web-app/README.md](web-app/README.md).
5. Flash the firmware: [firmware/README.md](firmware/README.md).
6. Seal and assemble: [docs/waterproofing.md](docs/waterproofing.md), [docs/assembly.md](docs/assembly.md).
7. Give the feeder away. The owner follows the [owner guide](docs/guide/en/setup.md) ([en français](docs/guide/fr/installation.md)). The website also shows it at `/guide`.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Privacy and security

- Everything is self-hosted. No third-party cloud receives the photos.
- The repository contains no secrets. Git ignores `web-app/.env` and `firmware/include/config.h`. Only `*.example` files are committed.
- WhatsApp access uses [Baileys](https://github.com/WhiskeySockets/Baileys), an unofficial WhatsApp Web client. Use an account you own. Read the [known limits](web-app/README.md#known-limits).

## License

[MIT](LICENSE)
