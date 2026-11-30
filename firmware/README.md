# chirp-shot firmware

Firmware for the AI Thinker ESP32-CAM (OV2640 camera).

## Cycle

1. The board sleeps in deep sleep.
2. The AM312 motion sensor (PIR) wakes it.
3. The camera drops the first 3 frames. They are often greenish.
4. The board takes 3 photos into RAM. It uses no SD card.
5. The board joins Wi-Fi and sends the 3 photos in one HTTP(S) request.
6. The board waits for the PIR output to go LOW, then sleeps.

| Case | Behaviour |
| --- | --- |
| PIR output HIGH for 30 s | The board sleeps 60 s, then checks again. |
| Power-on | The board runs one full cycle as a test. |

## Wiring

See [docs/wiring.md](../docs/wiring.md). The PIR output goes to GPIO13, an RTC pin that can wake the board.

> **Warning:** GPIO13 is also the SD card DATA3 line. Do not insert an SD card.

The camera uses the standard AI Thinker pin map (see `initCamera()` in `src/main.cpp`).

## Configure

1. Copy the example config:

   ```sh
   cp include/config.example.h include/config.h
   ```

2. Edit `include/config.h`:

   | Setting | Value |
   | --- | --- |
   | `SERVER_URL` | Server base URL, for example `https://birds.example.com`. The firmware adds `/api/photos`. |
   | `DEVICE_TOKEN` | The same token as on the server. |
   | `ROOT_CA_PEM` | Root certificate of the server ("ISRG Root X1" for Let's Encrypt). The firmware always checks it. `http://` works for a LAN server. |
   | Pins, timings | Change only if needed. |

> **Note:** Git ignores `include/config.h`. Do not commit it. Without it, the build stops with an `#error` (`CHIRP_SHOT_CONFIG`).

## Build and flash

Put the ESP32-CAM on the ESP32-CAM-MB board and connect it over USB.

1. Build:

   ```sh
   pio run -e esp32cam
   ```

2. Flash:

   ```sh
   pio run -e esp32cam -t upload
   ```

   If the upload does not start, hold IO0, press RST, then release IO0.

3. Watch the logs (115200 baud):

   ```sh
   pio device monitor -e esp32cam
   ```

| Server answer in the logs | Meaning |
| --- | --- |
| `202` | Accepted. |
| `401` | Bad token. |
| `400` | Invalid upload. |

## Test

The upload logic lives in `lib/chirp_upload`. It has no Arduino dependency, so the tests run on your computer:

```sh
pio test -e native
```

The CI has no secrets. It builds with the example config:

```sh
pio test -e native
cp include/config.example.h include/config.h
pio run -e esp32cam
```

## Wi-Fi setup on first boot

1. Power the board.
2. If no saved Wi-Fi works, the board opens the `ChirpShot-Setup` network.
3. Join it with a phone. If the setup page does not open, go to `192.168.4.1`.
4. Pick the Wi-Fi and type its password.

The board saves the credentials in flash. They survive a flat battery. The setup network closes after 180 s. It opens again at the next wake-up if the saved Wi-Fi still fails. If nobody used it, it stays closed for 1 hour: a Wi-Fi box that is off does not drain the battery at each bird visit. A power cut of the board clears this pause.

## Focus

The lens comes focused far away, but birds sit 15 to 20 cm from it. Follow the focus steps in [docs/assembly.md](../docs/assembly.md#4-tune-the-camera-focus).
