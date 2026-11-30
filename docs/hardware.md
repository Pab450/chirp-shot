# Hardware

This page lists the parts you need to build one feeder. The parts cost about 50 EUR. Printing costs extra: about 5 to 15 EUR of filament at a fablab (a shared fabrication workshop).

## Bill of materials

| # | Part | Purpose | Approx. price | Notes |
| --- | --- | --- | --- | --- |
| 1 | ESP32-CAM with ESP32-CAM-MB USB programming board | Camera and Wi-Fi microcontroller | 10 EUR | [Amazon](https://www.amazon.fr/XTVTX-ESP32-CAM-Bluetooth-ESP32-CAM-MB-compatible/dp/B093GSCBWJ). The MB board is for programming only. It does not go into the feeder. |
| 2 | AM312 motion sensor (pack of 2) | Wakes the board when a bird comes | 3 EUR | [Amazon](https://www.amazon.fr/Oiyagai-Am312-Mini-Pyroelectric-Mouvement-Infrarouge/dp/B07FGG87JM). Passive infrared (PIR) sensor. |
| 3 | Solar panel, 6 V, 2 W (about 115 × 115 mm) | Charges the battery | 8 EUR | [Amazon](https://www.amazon.fr/Panneau-Silicium-monocristallin-solaires-lumi%C3%A8res/dp/B09HPWGGYN) |
| 4 | TP4056 USB-C charge modules with protection (pack) | Charges and protects the battery | 5 EUR | [Amazon](https://www.amazon.fr/modules-chargeur-batterie-fonction-protection/dp/B08DQXPNR1). Use the version with protection. It has solder pads, not screw terminals. |
| 5 | MT3608 boost converter (pack of 5) | Raises the battery voltage to 5 V | 5 EUR | [Amazon](https://www.amazon.fr/TECNOIOT-MT3608-Module-Booster-Arduino/dp/B07G4KWV6S). Set it to 5 V before use. Refer to [wiring](wiring.md). |
| 6 | Samsung 25R 18650 battery, 2500 mAh | Stores energy for the night and cloudy days | 6 EUR | [Amazon](https://www.amazon.fr/Accu-18650-25R-2500mAh-Samsung/dp/B0DTV4QN38) |
| 7 | 18650 holder with wires | Holds the battery | 5 EUR | Search for "GTIWUNG 18650 holder" on Amazon. |
| 8 | Wago 221-412 lever connectors (pack of 10) | Connects power wires without solder | 5 EUR | [Amazon](https://www.amazon.fr/WAGO/dp/B0CMVJLSN1) |
| 9 | Silicone sealant and silica gel sachets | Waterproofing and moisture control | 5 EUR | Any hardware store. Refer to [waterproofing](waterproofing.md). |

**Total: about 50 EUR**, plus printing.

You also need a multimeter to set the boost converter. A fablab usually has one, and also a soldering iron.

## What to avoid

Do not buy a no-name 18650 battery that claims 9900 mAh. This capacity does not exist for an 18650 cell. These batteries are always fake. They have a low real capacity and they can be unsafe. Buy a known brand, such as the Samsung 25R above.

## Optional upgrades

These upgrades cost more. The base build works without them.

- **Seeed Studio XIAO ESP32S3 Sense** (about 20 EUR, [Amazon](https://www.amazon.fr/Seeed-Studio-ESP32S3-Sense-pr%C3%A9-soud%C3%A9/dp/B0DRNW6KMG)). This board replaces the ESP32-CAM.
  - It has a built-in battery charger. You do not need the TP4056 or the MT3608.
  - It uses much less current in deep sleep. The battery lasts longer.
  - It comes with an external antenna. Wi-Fi reception is better.
- **OV5640 camera** (about 3 to 4 EUR more). It has 5 megapixels (MP). The standard OV2640 has 2 MP. The OV2640 is good in full daylight, but weaker on grey days.
- **ESP32-CAM with external antenna**, for example [the QIQIAZI pack](https://www.amazon.fr/QIQIAZI-ESP32-CAM-MB-Bluetooth-antennes-Compatible/dp/B0DBHHK8Z4). Use it if the Wi-Fi signal is weak through your window.

## Component dimensions

Use these values to design or check the 3D model. They are approximate. Measure your own parts with calipers when you receive them, because suppliers change their boards.

| Part | Dimensions |
| --- | --- |
| ESP32-CAM | 39.8 × 27 mm, about 12 mm thick with the camera |
| Solar panel | about 115 × 115 × 2.8 mm |
| MT3608 | 37 × 16 × 5 mm |
| AM312 | board 10 × 8 mm, dome diameter about 10 mm |
| 18650 battery | diameter 18 mm × 67 mm; with holder about 77 × 21 × 19 mm |
| TP4056 | about 26 × 17 × 4 mm |

The ESP32-CAM-MB programming board is not in this table, because it does not go into the feeder.
