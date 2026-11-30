# chirp-shot

The solar bird feeder that sends its birds to your WhatsApp.

[![The chirp-shot website: a red feeder with a blue tit on its perch, and the two doors "I have a feeder" and "I want to build one"](docs/images/home-page.png)](https://pab450.github.io/chirp-shot/)

**[Open the demo website](https://pab450.github.io/chirp-shot/)**. You can read the guide and the build docs. On the settings page, any password works.

## What it does

1. A bird comes to eat.
2. The feeder takes its photo.
3. The photo arrives in your WhatsApp group, with the time of the visit.

## Why you will like it

- **Solar.** No cable to the house. The sun charges the battery.
- **Only birds.** The server checks each photo. It drops the photos with no bird.
- **Your photos stay with you.** No account, no subscription, no cloud.
- **About 55 €** of parts, plus about 15 € of PETG (590 g) for the 3D print.
- **Free and open.** All files are here, under the MIT licence.

## I have a feeder

Follow the owner guide: 8 steps, about 20 minutes.

- [Owner's guide in English](docs/guide/en/setup.md)
- [Guide de l'utilisateur en français](docs/guide/fr/installation.md)

## I want to build one

You need a 3D printer, a soldering iron, and a computer that stays on to run the server.

Start with the [build docs](docs/README.md) ([en français](docs/fr/README.md)). They list the parts, the wiring, the printing and the setup.

## For developers

| Folder | Content |
| --- | --- |
| [`firmware/`](firmware/README.md) | Code for the camera board (ESP32-CAM, PlatformIO). |
| [`web-app/`](web-app/README.md) | Server and website (Node, Express, React), with Docker. |
| [`3d-model/`](3d-model/README.md) | OpenSCAD sources, STL files, Blender scene. |
| [`docs/`](docs/README.md) | Build docs and owner guide. |

Read [CONTRIBUTING.md](CONTRIBUTING.md) to run the tests and send a change.

[![CI](https://github.com/Pab450/chirp-shot/actions/workflows/ci.yml/badge.svg)](https://github.com/Pab450/chirp-shot/actions/workflows/ci.yml)

## License

[MIT](LICENSE)
