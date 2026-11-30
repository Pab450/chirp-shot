# Wiring

Power chain: solar panel → TP4056 → MT3608 → ESP32-CAM. The battery connects to the TP4056.

## Connections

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

### Set the MT3608 to 5 V first

A new MT3608 can output much more than 5 V. This voltage destroys the ESP32-CAM.

1. Connect the TP4056 output to the MT3608 input. The battery must be in place.
2. Connect a multimeter to the MT3608 output.
3. Turn the potentiometer screw on the MT3608 until the multimeter shows 5.0 V.
4. Disconnect the multimeter.
5. Connect the MT3608 output to the ESP32-CAM.

Do not remove the MT3608. On the raw battery voltage (3.7 V), the ESP32-CAM resets when Wi-Fi and camera work together. A small 3.3 V regulator, such as the HT7333 (250 mA maximum), is not sufficient.

### GPIO13 is free only without an SD card

Only RTC pins (real-time clock pins) can wake the ESP32 from deep sleep. The motion sensor must use one of them. GPIO13 is an RTC pin. It is free only when the SD card slot is not in use. The project does not use an SD card. Clones can differ: check the schematic of your board.

### Dupont wires are too thin for Wago connectors

Wago 221 connectors need wires of 0.14 mm² or more. Dupont jumper wires are often thinner. For the power connections, use thicker wires or solder them.

### Keep the wires short

The wires supplied with the modules (15 to 30 cm) are long enough for the 15 cm feeder. Do not add extensions. Long wires cause voltage drop and take space in the box.

### Winter: charge with USB-C

In winter, the solar panel gives little energy. The MT3608 and the ESP32-CAM use current even in deep sleep. The battery can go empty.

Keep the TP4056 USB-C port reachable from outside the box. Recharge the battery with a USB-C cable when necessary. The [3D model](../3d-model/README.md) has a turn-and-lock plug for this port, on the right gable.
