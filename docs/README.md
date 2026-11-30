# Documentation

How to build a chirp-shot bird feeder. [Version française](fr/README.md).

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

The server also hosts the website. Only the settings page needs a password.

## Build steps

Read the pages in this order:

1. [Hardware](hardware.md): parts, prices and dimensions.
2. [Wiring](wiring.md): connections and safety warnings.
3. [Waterproofing](waterproofing.md): rules to keep the electronics dry.
4. [Assembly](assembly.md): print, solder, flash, set up and install.

> **Warning:** set the MT3608 booster to 5 V with a multimeter before you connect the camera board.

## Privacy and security

- Everything is self-hosted. No third-party cloud receives the photos.
- The repository contains no secrets. Git ignores `web-app/.env` and `firmware/include/config.h`. Only `*.example` files are committed.
- WhatsApp access uses [Baileys](https://github.com/WhiskeySockets/Baileys), an unofficial WhatsApp Web client. Use an account you own. Read the [known limits](../web-app/README.md#known-limits).

## Owner guide

The feeder owner does not need these pages. The owner guide is short and non-technical:

- [Owner's guide in English](guide/en/setup.md)
- [Guide de l'utilisateur en français](guide/fr/installation.md)

## Project folders

- [Firmware](../firmware/README.md): the code on the camera board.
- [Web app](../web-app/README.md): the server that receives and posts the photos.
- [3D model](../3d-model/README.md): the printable feeder.
