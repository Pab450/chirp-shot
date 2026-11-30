# Assembly

Get the parts from the [hardware list](hardware.md) first. A fablab with a 3D printer and an electronics bench lets you print and solder at the same place. Check its opening hours and membership before you go.

You need one Phillips screwdriver. All the other joints are clips, slides or turn-and-lock rings (bayonets). Nothing is glued or taped.

![Exploded view of the feeder](../web-app/public/images/assembly/exploded.jpg)

## 1. Print the test piece

![Test piece: a block, a rail and an arm](../web-app/public/images/assembly/step-00-test-coupon.jpg)

The test piece checks your printer in 40 minutes, before 33 hours of print.

1. Print `test_coupon.stl` with the settings of step 2.
2. Snap the arm into the post. It must click at each step when you turn it.
3. Slide the rail onto the tenon (the dovetail block). It must slide, then hold when you pull up.
4. Slide your TP4056 board into the slot. It must go in without force and must not rattle.
5. Push the dome of your AM312 through the round hole.
6. Drive an M3 × 12 screw into the boss. It must go in tight.
7. Press your 2 mm cord into the groove. It must stay in and stand a little proud.

A joint is too tight or too loose? Change `fit_slide`, `fit_snug` or `detent_bump` in [`params.scad`](../3d-model/src/params.scad). Export the files again and print the test piece again.

## 2. Print the feeder

1. Get the files from the [3D model](../3d-model/README.md). The table there gives the orientation, the time and the weight of each part.
2. Print in PETG: 4 walls, 40 % infill, 0.2 mm layers. No part needs support.
3. Expect about 33 hours of print and 590 g of PETG. You do not need to stay near the printer.

Optional: to paint the feeder, apply these in order:

1. Light sanding.
2. Plastic primer.
3. Acrylic paint.
4. Outdoor varnish.

## 3. Solder the modules

1. Solder the wires to the TP4056 pads. Follow the [wiring](wiring.md) table.
2. Set the MT3608 to 5 V with a multimeter **before** you connect the ESP32-CAM. Follow the [wiring](wiring.md) procedure.
3. Fit a 2-pin connector (JST-PH or similar) on the solar panel cable. Leave 15 cm of cable on each side: you join it when the house goes on.

## 4. Flash the firmware

1. Put the ESP32-CAM on the ESP32-CAM-MB programming board.
2. Follow the [firmware](../firmware/README.md) instructions.
3. Remove the programming board. It does not go into the feeder.
4. Solder the wires straight onto the ESP32-CAM pins. Do not use Dupont plugs: the box leaves 12 mm behind the pins, too little for a plug and its wire bend.

## 5. Tune the camera focus

The OV2640 camera comes focused at infinity. The perch is 19 cm from the lens, so the photos are blurry. Do this step before you close the box.

1. Turn the lens slightly counterclockwise. A quarter turn moves the sharp zone by about 10 cm.
2. Take a test photo of an object at 19 cm.
3. Repeat steps 1 and 2 until the photo is sharp.

Optional: put a drop of nail varnish on the lens thread. The feeder does not shake, so the thread usually holds alone.

## 6. Put the camera in its support

![The ESP32-CAM slides down into its support](../web-app/public/images/assembly/step-01-camera.jpg)

1. Hold the support with its two arms towards you.
2. Slide the ESP32-CAM down between the two rails, camera to the front, antenna up.
3. Push until the board clicks under the two small bumps at the top.

## 7. Clip the support into the box

![The support clips onto the two posts of the box](../web-app/public/images/assembly/step-02-camera-in-box.jpg)

1. Hold the support above the two posts, behind the round window, camera to the front.
2. Push it down. The two pins slide down the grooves of the posts and click into their holes.
3. Turn the support until the camera looks straight through the window. It clicks every 5 degrees, from 10 degrees down to 10 degrees up.

## 8. Fit the motion sensor

![The PIR cup slides down two guides](../web-app/public/images/assembly/step-03-pir.jpg)

1. Slide the AM312 board into its cup from the side. The dome goes through the front hole, the pins through the back slot.
2. Put the 9 × 2 mm O-ring around the base of the dome.
3. Slide the cup down between its two guides on the front wall. The lower it goes, the harder it presses the O-ring.

## 9. Fit the battery and the modules

![Battery holder in its pocket, modules in the card guides](../web-app/public/images/assembly/step-04-battery-modules.jpg)

1. Put the battery holder in the pocket on the floor, at the back. The wires go out at both ends.
2. Slide the TP4056 down the card guides on the right. Its USB-C socket goes in front of the round hole of the right wall.
3. Slide the MT3608 down the card guides on the left.
4. Push the two Wago connectors into their holder, front left corner, openings towards the camera.
5. Connect the wires. Follow the [wiring](wiring.md) table.
6. Lay the wires in the gap behind the battery and between the battery and the camera.

## 10. Fit the cable gland and close the box

![Cable gland from below, lid with its silica sachet](../web-app/public/images/assembly/step-05-gland-lid.jpg)

1. Push the PG7 cable gland into the hole of the floor, from below. Tighten its nut inside by hand.
2. Pass the solar cable up through the gland. Tighten the cap of the gland by hand.
3. Press the 2 mm cord into the groove under the lid. Cut it to length, butt the two ends.
4. Slide a silica gel sachet between the two rails under the lid.
5. Put the lid on the box. The fingers under the lid hold the battery, the modules and the PIR cup down.
6. Drive the four M3 × 12 screws through the lid.

## 11. Put the box on the base

![The box drops onto its seat on the base](../web-app/public/images/assembly/step-06-box-on-base.jpg)

1. Put the box on its seat, window to the front. The gland goes into the pocket of the base.
2. Lay the solar cable in the pocket, then out at the back. It makes a loop at the lowest point: water drips off there, over the drain hole.

## 12. Put the roof on the house

![The two roof slopes and the solar panel](../web-app/public/images/assembly/step-07-roof.jpg)

1. Put the front slope on the house. Drive its two screws, near the ridge.
2. Put the back slope on the house. Its ridge cap covers the top of the front slope. Drive its two screws.
3. Pass the panel cable through the hole near the ridge of the back slope.
4. Put the upper edge of the panel under the lip at the ridge side. Lower the panel into its pocket.
5. Slide the lock bar through the five posts, from the right, over the lower edge of the panel. Its tip clicks behind the last post.

## 13. Put the house on the base

![The house goes on 8 mm forward, then slides back](../web-app/public/images/assembly/step-08-house.jpg)

1. Join the panel connector and the box connector.
2. Hold the house 8 mm in front of its place. Lower it onto the base: its rails go over the six tenons.
3. Slide the house back by 8 mm. The rails lock under the tenons: the house cannot lift off.

## 14. Fit the camera window

![O-ring, bottle disc and window ring](../web-app/public/images/assembly/step-09-window.jpg)

1. Draw a 33 mm circle on the flattest part of a clear plastic bottle, with a compass. Cut the disc out with scissors.
2. Put the 26 × 2 mm O-ring in the groove of the window boss.
3. Put the disc on the boss.
4. Put the ring on: its three lugs go into the three slots of the boss.
5. Turn the ring clockwise until it clicks. The ring also stops the house from sliding forward.

## 15. Fit the USB plug

![The USB plug goes through the right gable](../web-app/public/images/assembly/step-10-usb-plug.jpg)

1. Put the 17 × 2 mm O-ring in the groove of the plug.
2. Push the plug through the round window of the right gable into the box.
3. Turn it clockwise until it clicks.

To charge: turn the plug counterclockwise and pull it out. Connect the USB-C cable through the window.

## 16. Fit the trough and the perch

![Trough and perch slide onto the front](../web-app/public/images/assembly/step-11-trough-perch.jpg)

1. Slide the two tongues of the trough into the underside of the base front. The two beams go along the sides of the base and click into their notches.
2. Slide the two arms of the perch into the two posts of the trough. The tongues at their ends click behind the posts.

To clean the trough: spread the ends of the two beams a little, then pull the trough forward.

## 17. Connect to Wi-Fi

1. Hold your phone against the window, at the planned feeder location. Check that the Wi-Fi signal is good. Recent insulated glazing blocks a lot of signal.
2. Power on the feeder.
3. On your phone, connect to the Wi-Fi network `ChirpShot-Setup`.
4. Wait for the setup page. If it does not open, open a web browser.
5. Select the Wi-Fi network of the location.
6. Type the Wi-Fi password and save.

The feeder keeps the credentials in flash memory, also when the battery is empty. If the Wi-Fi network changes, the feeder opens `ChirpShot-Setup` again.

The feeder sends each photo to the server, then deletes it. To set up the server, follow the [web app](../web-app/README.md) instructions.

## 18. Mount the feeder

![The finished feeder](../web-app/public/images/assembly/step-12-done.jpg)

Choose one of the two ways:

- **Fixed:** two screws or two zip ties through the two ears at the back of the base. With one point only, the wind turns the feeder.
- **Hung:** a cord through the two holes of the ridge cap. The holes sit above the centre of gravity: the feeder hangs level, within 5 degrees from an empty to a full trough.

Turn the back slope of the roof, with the solar panel, to the south.

## 19. Final checklist

Test the complete feeder outdoors for several days before the final installation.

- [ ] The MT3608 output measures 5 V on the multimeter.
- [ ] The camera focus is tuned.
- [ ] The camera support clicks at the angle that frames the perch.
- [ ] The battery stays charged during the outdoor test.
- [ ] No fog appears behind the camera window.
- [ ] The photos are sharp and well exposed.
- [ ] The lid cord, the window O-ring, the PIR O-ring and the USB plug O-ring are in place.
- [ ] The window ring and the USB plug are turned until they click.
- [ ] The cable gland is tight, with a drip loop under it.
- [ ] The silica gel sachet is under the lid.
- [ ] The bot posts photos in the real WhatsApp group.
- [ ] The Wi-Fi signal is good against the window, at the planned location.
- [ ] A USB-C cable stays on site to recharge the battery in winter.
