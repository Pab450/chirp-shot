# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React (client) served by Express through `vite-express` (one Node process, one port). Chosen by the project owner. TypeScript on both sides.

## Users

- **Makers** who find the repository and want to build their own feeder. They read the hardware docs, print the parts, flash the firmware and self-host the server.
- **The owner of one feeder**, who signs in to the settings page to link WhatsApp, pick the group and tune detection.
- **The person who receives a finished feeder** (a gift or a sale, often older and non-technical). They follow the owner guide on their phone: sun, Wi-Fi, seeds, test. The builder keeps the server and WhatsApp.
- **Friends and family in the WhatsApp group**, who only see the bird photos. They never open the web app.

## Product Purpose

chirp-shot is an open-source, solar-powered, 3D-printed bird feeder. An ESP32-CAM wakes on a motion sensor, takes photos and sends them to a self-hosted Node server. The server keeps the sharpest photo, checks that it shows a bird, and posts it to a WhatsApp group. Success: a stranger can clone the repo, build the feeder for about 50 EUR plus printing, and get bird photos in their group.

## Positioning

A complete, documented, cheap build (hardware, firmware, 3D model, server) instead of a 150–300 EUR closed commercial feeder tied to a cloud app.

## Operating Context

- The feeder lives outdoors, near a window, on battery and solar power. Winter means little sun and a USB-C backup charge.
- The server runs on a home machine or small VPS. The owner opens the settings page rarely: first setup, WhatsApp re-link, tuning.
- The public pages (landing, 3D model, docs) are readable without signing in.

## Capabilities and Constraints

- One admin account (password hash in `.env`). No multi-user accounts.
- WhatsApp through Baileys as a linked device on an existing number. Unofficial API: the session can expire.
- Bird detection runs on the server CPU with a small open model. No detection on the ESP32.
- About one photo every 10 minutes at most, to avoid spamming the group.
- No secrets in the repository: example config files only.
- Species identification: not built yet (open decision).

## Brand Commitments

- Name: chirp-shot. MIT licence.
- Languages: the home page, the site chrome and the owner guide are in French and English, auto-detected from the browser, with a FR | EN switch in the fold strip. The build docs, the settings page and the repository are in English.

## Evidence on Hand

- The 3D model of the feeder (OpenSCAD sources, STL, Blender scene and GLB in `3d-model/`).
- Hardware documentation in `docs/`.
- No real bird photos, users, testimonials or press yet. Do not invent any.

## Product Principles

1. Buildable by one person with a fablab nearby.
2. Self-hosted and private by default.
3. Docs first: every step is written down, in plain language.
4. Cheap parts, honest limits.
