# Wiring

This page shows how to connect the parts from the [hardware list](hardware.md).

## Diagram

```text
Solar panel 6 V         --> TP4056 (IN+ / IN-)
18650 battery           --> TP4056 (B+ / B-)
TP4056 (OUT+ / OUT-)    --> MT3608 (VIN+ / VIN-)
MT3608 (VOUT+ / VOUT-)  --> ESP32-CAM (5V / GND)    set to 5 V first
AM312 (VCC / GND / OUT) --> ESP32-CAM (3.3V / GND / GPIO13)
```

The power flows from left to right:

1. The solar panel charges the battery through the TP4056 charge module.
2. The TP4056 protects the battery against overcharge and deep discharge.
3. The MT3608 boost converter raises the battery voltage (about 3.7 V) to 5 V.
4. The ESP32-CAM gets 5 V on its 5V pin.
5. The AM312 motion sensor gets 3.3 V from the ESP32-CAM. Its output wakes the board.

## Pin table

| From | Pin | To | Pin |
| --- | --- | --- | --- |
| Solar panel | + | TP4056 | IN+ |
| Solar panel | - | TP4056 | IN- |
| 18650 battery | + | TP4056 | B+ |
| 18650 battery | - | TP4056 | B- |
| TP4056 | OUT+ | MT3608 | VIN+ |
| TP4056 | OUT- | MT3608 | VIN- |
| MT3608 | VOUT+ (5 V) | ESP32-CAM | 5V |
| MT3608 | VOUT- | ESP32-CAM | GND |
| AM312 | VCC | ESP32-CAM | 3.3V |
| AM312 | GND | ESP32-CAM | GND |
| AM312 | OUT | ESP32-CAM | GPIO13 |

## Warnings

### Set the MT3608 to 5 V before you connect the ESP32-CAM

A new MT3608 can output much more than 5 V. This voltage can destroy the ESP32-CAM.

1. Connect the TP4056 output (with the battery) to the MT3608 input.
2. Connect a multimeter to the MT3608 output.
3. Turn the small screw on the MT3608 potentiometer until the multimeter shows 5.0 V.
4. Disconnect the multimeter.
5. Connect the MT3608 output to the ESP32-CAM.

### Why you need the boost converter

The ESP32-CAM is not stable on the raw 3.7 V from the battery. It resets when the voltage drops (a "brownout"). Small 3.3 V regulators, such as the HT7333, supply 250 mA maximum. This is not sufficient when the Wi-Fi radio and the camera operate at the same time. The MT3608 gives a stable 5 V to the on-board regulator of the ESP32-CAM.

### Use thick enough wires in the Wago connectors

Dupont jumper wires are often too thin for Wago lever connectors. The Wago 221 series needs a minimum cross-section of 0.14 mm². For the power connections, use thicker wires or solder the wires.

### Check that GPIO13 is free on your board

The motion sensor must connect to an RTC (real-time clock) GPIO (general-purpose input/output) pin. Only RTC pins can wake the ESP32 from deep sleep. GPIO13 is free when you do not use the SD card slot. The project does not use the SD card. Check the schematic of the board you received, because clones can differ.

### Keep the wires short

The wires that come with the modules (15 to 30 cm) are sufficient for a feeder of about 15 cm. Do not add extensions. Long wires add voltage drop and take space in the box.

### Battery life and winter

The MT3608 uses a small current all the time. The ESP32-CAM also uses more current in deep sleep than modern boards. In winter, the solar panel gives little energy. The battery can go empty.

Keep the USB-C port of the TP4056 reachable from outside the box. Then you can recharge the battery with a USB-C cable when necessary. The [3D model](../3d-model/README.md) has a hole with a plug for this port.
