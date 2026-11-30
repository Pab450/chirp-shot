# Assembly

This page explains how to build, set up and install the feeder. Before you start, get the parts from the [hardware list](hardware.md).

## 1. Print the feeder

A fablab (a shared fabrication workshop) with a 3D printer and an electronics bench is the easiest option. You can print and solder at the same place. Call or visit the fablab first to check its opening hours and membership.

1. Get the files from the [3D model](../3d-model/README.md).
2. Print in PETG (polyethylene terephthalate glycol). PETG resists outdoor conditions better than PLA (polylactic acid).
3. Use 4 walls and a high infill.
4. Expect about 10 to 15 hours of print time. You do not need to stay near the printer.

For the colour, use the filament that the fablab has in stock, or bring your own spool.

### Optional: paint the feeder

1. Sand the surface lightly.
2. Apply a plastic primer.
3. Apply acrylic paint.
4. Apply an outdoor varnish.

## 2. Solder the modules

The TP4056 has solder pads, not screw terminals. Solder its wires at the fablab, so you do not need to buy a soldering iron. Follow the [wiring](wiring.md) page.

Set the MT3608 to 5 V with a multimeter **before** you connect it to the ESP32-CAM. The [wiring](wiring.md) page gives the procedure.

## 3. Flash the firmware

Use the ESP32-CAM-MB programming board to flash the firmware. Follow the [firmware](../firmware/README.md) instructions. The programming board does not go into the feeder.

## 4. Tune the camera focus

The OV2640 camera comes focused at infinity. A bird on the perch is only 15 to 20 cm from the lens, so the photos are blurry. Do this step before you close the box.

1. Hold the lens and turn it slightly counterclockwise to unscrew it a little.
2. Take a test photo of an object at 15 to 20 cm.
3. Repeat steps 1 and 2 until the photo is sharp.
4. Put a small drop of glue between the lens and its holder to lock it.
5. Let the glue dry.

## 5. Assemble the parts

Follow this order:

1. Put the battery holder at the bottom of the electronics box. This keeps the centre of gravity low.
2. Install the TP4056, the MT3608 and the ESP32-CAM.
3. Align the camera with the perch, behind the clear window.
4. Install the motion sensor. Its dome must stick out of the box on the perch side.
5. Put the TP4056 USB-C port in front of its access hole.
6. Pass the wires out through the bottom of the box.
7. Install the solar panel in the roof.
8. Apply the [waterproofing](waterproofing.md) rules: seal the window, the lid and the wire hole, and add the silica gel sachets.
9. Close the box.

## 6. Connect to Wi-Fi

Before you install the feeder, test the Wi-Fi signal at the planned location. Hold your phone against the window, at the exact place of the feeder. If the phone has a good signal, the ESP32-CAM will also have a good signal. Recent insulated glazing blocks a lot of the Wi-Fi signal.

On the first boot, the feeder has no Wi-Fi credentials:

1. Power on the feeder.
2. On your phone, connect to the Wi-Fi network `ChirpShot-Setup`. The feeder creates this access point.
3. Wait for the setup page to open (a captive portal). If it does not open, open a web browser.
4. Select the Wi-Fi network of the location.
5. Type the Wi-Fi password and save.

The feeder stores the credentials in flash memory. It keeps them when the battery goes empty. If the Wi-Fi network changes, the feeder opens the `ChirpShot-Setup` access point again.

The feeder does not use an SD card. It keeps each photo in memory, sends it to the server, and then deletes it. To set up the server, follow the [web app](../web-app/README.md) instructions.

## 7. Mount the feeder

Attach the feeder with two fixing points (screws or cable ties). One fixing point is not sufficient, because the wind can turn the feeder. Turn the roof and the solar panel to the south.

## 8. Test outdoors

Test the complete feeder outdoors for several days before the final installation. Check these points:

- Battery life: the battery stays charged.
- Fog: no condensation appears behind the camera window.
- Photo quality: the photos are sharp and well exposed.

## 9. Checklist before installation

- [ ] The MT3608 output is set to 5 V, measured with a multimeter.
- [ ] The camera focus is tuned and the lens is glued.
- [ ] The outdoor test is successful for several days.
- [ ] The lid seal, the camera window and the cable hole are sealed with silicone.
- [ ] The silica gel sachets are in the box.
- [ ] The bot posts photos in the real WhatsApp group.
- [ ] The Wi-Fi signal is tested against the window, at the planned location.
- [ ] A USB-C cable stays on site to recharge the battery in winter.
