# Hardware

The parts cost about 55 EUR. The print uses about 600 g of PETG, about 15 EUR of filament.

## Parts

| # | Part | Function | Price | Where to buy |
| --- | --- | --- | --- | --- |
| 1 | ESP32-CAM with ESP32-CAM-MB programming board | Camera and Wi-Fi | 10 EUR | [Amazon](https://www.amazon.fr/XTVTX-ESP32-CAM-Bluetooth-ESP32-CAM-MB-compatible/dp/B093GSCBWJ) |
| 2 | AM312 motion sensor (pack of 2) | Wakes the board when a bird comes | 3 EUR | [Amazon](https://www.amazon.fr/Oiyagai-Am312-Mini-Pyroelectric-Mouvement-Infrarouge/dp/B07FGG87JM) |
| 3 | Solar panel, 6 V, 2 W | Charges the battery | 8 EUR | [Amazon](https://www.amazon.fr/Panneau-Silicium-monocristallin-solaires-lumi%C3%A8res/dp/B09HPWGGYN) |
| 4 | TP4056 USB-C charge module with protection (pack) | Charges and protects the battery | 5 EUR | [Amazon](https://www.amazon.fr/modules-chargeur-batterie-fonction-protection/dp/B08DQXPNR1) |
| 5 | MT3608 boost converter (pack of 5) | Raises the battery voltage to 5 V | 5 EUR | [Amazon](https://www.amazon.fr/TECNOIOT-MT3608-Module-Booster-Arduino/dp/B07G4KWV6S) |
| 6 | Samsung 25R 18650 battery, 2500 mAh | Stores energy for the night and cloudy days | 6 EUR | [Amazon](https://www.amazon.fr/Accu-18650-25R-2500mAh-Samsung/dp/B0DTV4QN38) |
| 7 | 18650 holder with wires | Holds the battery | 5 EUR | Search "GTIWUNG 18650 holder" on Amazon |
| 8 | Wago 221-412 lever connectors (pack of 10) | Connect the power wires without solder | 5 EUR | [Amazon](https://www.amazon.fr/WAGO/dp/B0CMVJLSN1) |
| 9 | Metric NBR O-ring assortment (with 9 × 2, 17 × 2 and 26 × 2 mm) | Seal the window, the motion sensor and the USB plug | 6 EUR | Any hardware store or Amazon |
| 10 | 2 mm silicone or EPDM foam cord, 40 cm | Seals the lid of the box | 2 EUR | Any hardware store |
| 11 | PG7 cable gland (for a 3 to 6.5 mm cable) | Lets the solar cable into the box, sealed | 1 EUR | Any electrical shop |
| 12 | 8 M3 × 12 thread-forming or plastic screws, pan head | Lid (4) and roof (4) | 1 EUR | Any hardware store |
| 13 | 2-pin connector (JST-PH or similar) | Lets the house lift off the box | 1 EUR | Any electronics shop |
| 14 | Silica gel sachets, 1 g | Absorb the moisture | 2 EUR | Any hardware store |
| 15 | A clear plastic bottle | The camera window, cut to a 33 mm disc | free | Your recycling bin |
| | **Total** | | **about 55 EUR** | |

You also need a multimeter, a soldering iron and a Phillips screwdriver. A fablab (shared workshop) usually has all three. No glue, no tape and no silicone sealant: every part clips, slides or turns into place.

Notes:

- The ESP32-CAM-MB board is for programming only. It does not go into the feeder.
- Buy the TP4056 with protection. It has solder pads, not screw terminals.

## Warning: fake batteries

Do not buy a no-name 18650 battery that claims 9900 mAh. No 18650 cell has this capacity. These batteries are fake. Their real capacity is low, and they can be unsafe. Buy a known brand, such as the Samsung 25R.

## Optional upgrades

The base build works without these upgrades.

| Upgrade | Price | Benefit |
| --- | --- | --- |
| Seeed Studio XIAO ESP32S3 Sense ([Amazon](https://www.amazon.fr/Seeed-Studio-ESP32S3-Sense-pr%C3%A9-soud%C3%A9/dp/B0DRNW6KMG)) | about 20 EUR | Replaces the ESP32-CAM. It has a built-in charger, so you do not need the TP4056 or the MT3608. It uses less current in deep sleep. Its external antenna gives better Wi-Fi. |
| OV5640 camera | 3 to 4 EUR more | 5 megapixels instead of 2 for the standard OV2640. Better photos on grey days. |
| ESP32-CAM with external antenna, for example [the QIQIAZI pack](https://www.amazon.fr/QIQIAZI-ESP32-CAM-MB-Bluetooth-antennes-Compatible/dp/B0DBHHK8Z4) | n/a | Better Wi-Fi through a window. |

## Dimensions

The 3D model uses these values. Suppliers change their boards: measure yours with calipers, then change the first section of [`params.scad`](../3d-model/src/params.scad). Sources and ranges: [3D model, component sizes](../3d-model/README.md#component-sizes).

| Part | Dimensions in the model | Range found on the market |
| --- | --- | --- |
| ESP32-CAM | board 27 × 40.5 × 1.6 mm, lens 10.9 mm from the microSD end, lens front 10.5 mm above the board | length 40.0 to 40.5 mm, lens 7 to 12 mm above the board |
| AM312 | board 10 × 8 mm, dome diameter 10 mm, 9 mm high | dome 10 to 12 mm |
| 18650 holder | 77 × 21 × 19 mm | 74.5 to 77.9 × 20.7 to 21.5 × 17.7 to 21.5 mm |
| TP4056 USB-C | board 28 × 17.3 mm, USB-C socket 8.94 × 3.26 mm | 26, 28 or 29 mm long |
| MT3608 | board 37 × 17 mm, 7 mm high with its trimmer | 30 to 37 mm long |
| Solar panel | 115 × 115 × 2.8 mm, 58 g | |
| Wago 221-412 | 18.6 × 13.1 × 8.3 mm | |
