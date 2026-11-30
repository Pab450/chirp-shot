# Assembly

Get the parts from the [hardware list](hardware.md) first. A fablab with a 3D printer and an electronics bench lets you print and solder at the same place. Check its opening hours and membership before you go.

## 1. Print the feeder

1. Get the files from the [3D model](../3d-model/README.md).
2. Print in PETG, with 4 walls and a high infill. Use the fablab filament or bring your own spool.
3. Expect 10 to 15 hours of print time. You do not need to stay near the printer.

Optional: to paint the feeder, apply these in order:

1. Light sanding.
2. Plastic primer.
3. Acrylic paint.
4. Outdoor varnish.

## 2. Solder the modules

1. Solder the wires to the TP4056 pads. Follow the [wiring](wiring.md) table.
2. Set the MT3608 to 5 V with a multimeter **before** you connect the ESP32-CAM. Follow the [wiring](wiring.md) procedure.

## 3. Flash the firmware

1. Put the ESP32-CAM on the ESP32-CAM-MB programming board.
2. Follow the [firmware](../firmware/README.md) instructions.
3. Remove the programming board. It does not go into the feeder.
4. Solder the wires straight onto the ESP32-CAM pins. Do not use Dupont plugs: the box leaves 12 mm behind the pins, too little for a plug and its wire bend.

## 4. Tune the camera focus

The OV2640 camera comes focused at infinity. The perch is 15 to 20 cm from the lens, so the photos are blurry. Do this step before you close the box.

1. Turn the lens slightly counterclockwise.
2. Take a test photo of an object at 15 to 20 cm.
3. Repeat steps 1 and 2 until the photo is sharp.
4. Put a small drop of glue between the lens and its holder.
5. Let the glue dry.

## 5. Assemble the parts

1. Put the battery holder at the bottom of the electronics box. The centre of gravity stays low.
2. Install the TP4056, the MT3608 and the ESP32-CAM.
3. Align the camera with the perch, behind the clear window.
4. Install the motion sensor. Its dome must stick out on the perch side.
5. Put the TP4056 USB-C port in front of its access hole.
6. Pass the wires out through the bottom of the box.
7. Install the solar panel in the roof.
8. Apply [waterproofing](waterproofing.md) rules 3 to 6.
9. Close the box.

## 6. Connect to Wi-Fi

1. Hold your phone against the window, at the planned feeder location. Check that the Wi-Fi signal is good. Recent insulated glazing blocks a lot of signal.
2. Power on the feeder.
3. On your phone, connect to the Wi-Fi network `ChirpShot-Setup`.
4. Wait for the setup page. If it does not open, open a web browser.
5. Select the Wi-Fi network of the location.
6. Type the Wi-Fi password and save.

The feeder keeps the credentials in flash memory, also when the battery is empty. If the Wi-Fi network changes, the feeder opens `ChirpShot-Setup` again.

The feeder sends each photo to the server, then deletes it. To set up the server, follow the [web app](../web-app/README.md) instructions.

## 7. Mount the feeder

1. Attach the feeder at two points, with screws or cable ties. With one point, the wind turns the feeder.
2. Turn the roof and the solar panel to the south.

## 8. Final checklist

Test the complete feeder outdoors for several days before the final installation.

- [ ] The MT3608 output measures 5 V on the multimeter.
- [ ] The camera focus is tuned and the lens is glued.
- [ ] The battery stays charged during the outdoor test.
- [ ] No fog appears behind the camera window.
- [ ] The photos are sharp and well exposed.
- [ ] The lid, the camera window, the motion sensor dome, the USB plug flange and the wire hole are sealed with silicone.
- [ ] The silica gel sachets are in the box.
- [ ] The bot posts photos in the real WhatsApp group.
- [ ] The Wi-Fi signal is good against the window, at the planned location.
- [ ] A USB-C cable stays on site to recharge the battery in winter.
