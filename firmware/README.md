# chirp-shot firmware

Firmware for the AI Thinker ESP32-CAM (OV2640 camera) inside the chirp-shot bird feeder.

## What it does

1. The board sleeps in deep sleep.
2. The AM312 motion sensor (PIR) wakes it up.
3. The camera starts. The first 3 frames are thrown away (they are often greenish).
4. The board takes 3 photos and keeps them in RAM. No SD card is used.
5. The board joins Wi-Fi and sends the 3 photos in one HTTP(S) request to the server.
6. The board waits until the PIR output goes LOW, then goes back to deep sleep.

If the PIR output stays HIGH for 30 s, the board sleeps for 60 s and checks again.
This stops an always-HIGH sensor from waking the board in a loop.

The board also runs one cycle at power-on. This is a quick test of the full chain.

## Wiring

| From                   | To                          |
| ---------------------- | --------------------------- |
| MT3608 VOUT (set to 5 V first) | ESP32-CAM 5V          |
| MT3608 GND             | ESP32-CAM GND               |
| AM312 VCC              | ESP32-CAM 3.3V              |
| AM312 GND              | ESP32-CAM GND               |
| AM312 OUT              | ESP32-CAM GPIO13            |

GPIO13 is an RTC pin, so it can wake the board from deep sleep.
GPIO13 is only free when the SD card is unused (it is the SD card DATA3 line).
Do not insert an SD card.

The camera uses the standard AI Thinker pin map (see `initCamera()` in `src/main.cpp`).

## Configure

1. Copy the example config:
   ```sh
   cp include/config.example.h include/config.h
   ```
2. Edit `include/config.h`:
   - `SERVER_URL`: base URL of your server, for example `https://birds.example.com`.
     The firmware adds `/api/photos`.
   - `DEVICE_TOKEN`: the same token as on the server.
   - `ROOT_CA_PEM`: the root certificate of your server (for Let's Encrypt: "ISRG Root X1").
     The firmware always checks the certificate. `http://` is accepted for a server on your LAN.
   - Pins and timings, if needed.

`include/config.h` is gitignored. Do not commit it.
If it is missing, the build stops with a clear `#error` message.

## Build and flash

Use the ESP32-CAM-MB USB board. Put the ESP32-CAM on it and connect it over USB.

1. Build:
   ```sh
   pio run -e esp32cam
   ```
2. Flash:
   ```sh
   pio run -e esp32cam -t upload
   ```
   If the upload does not start, hold the IO0 button on the MB board, press RST, then release IO0.
3. Watch the logs (115200 baud):
   ```sh
   pio device monitor -e esp32cam
   ```
   Each upload logs the server answer: `202` means accepted, `401` means a bad token,
   `400` means an invalid upload.

## Run the tests

The upload logic (URL parsing, multipart body, request headers, status line, wake decision)
lives in `lib/chirp_upload`. It has no Arduino dependency and runs on your computer:

```sh
pio test -e native
```

## Continuous integration

CI has no secrets. It builds with the example config:

```sh
pio test -e native
cp include/config.example.h include/config.h
pio run -e esp32cam
```

## First boot: Wi-Fi setup

1. Power the board.
2. If no saved Wi-Fi works, the board opens a Wi-Fi network named `ChirpShot-Setup`.
3. Join it with a phone. A setup page opens (if not, browse to `192.168.4.1`).
4. Pick the Wi-Fi of the place and type its password.
5. The board saves the credentials in flash. They survive a flat battery.

The setup network closes after 180 s, then the board goes back to sleep.
It opens again at the next wake-up if the saved Wi-Fi still does not work.

Test the Wi-Fi at the final spot first: put a phone where the feeder will be.
Recent insulated windows can block a lot of the Wi-Fi signal.

## Focus tuning

The OV2640 lens is set for far away subjects. Birds sit 15 to 20 cm from the camera.

1. Remove the glue dot on the lens, if there is one.
2. Unscrew the lens slightly (a small turn at a time).
3. Take test photos of an object at 15 to 20 cm until it is sharp.
4. Put a small drop of glue on the lens thread to lock it.
