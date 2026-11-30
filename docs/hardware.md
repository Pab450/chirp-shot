# Hardware

The parts cost about 50 EUR. The print costs 5 to 15 EUR of filament.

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
| 9 | Silicone sealant and silica gel sachets | Keep water and moisture out | 5 EUR | Any hardware store |
| | **Total** | | **about 50 EUR** | |

You also need a multimeter and a soldering iron. A fablab (shared workshop) usually has both.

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

These values are approximate. Suppliers change their boards. Measure your parts with calipers.

| Part | Dimensions |
| --- | --- |
| ESP32-CAM | 39.8 × 27 mm, about 12 mm thick with the camera |
| Solar panel | about 115 × 115 × 2.8 mm |
| MT3608 | 37 × 16 × 5 mm |
| AM312 | board 10 × 8 mm, dome diameter about 10 mm |
| 18650 battery | diameter 18 mm × 67 mm; with holder about 77 × 21 × 19 mm |
| TP4056 | about 26 × 17 × 4 mm |
