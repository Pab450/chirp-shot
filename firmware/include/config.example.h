// chirp-shot firmware configuration.
//
// Copy this file to include/config.h and edit it:
//   cp include/config.example.h include/config.h
// include/config.h is gitignored. Never commit your real token or URL.
#pragma once

// Marks this file as the chirp-shot config. Keep it in your config.h.
#define CHIRP_SHOT_CONFIG 1

#include <driver/gpio.h>
#include <stdint.h>

// ---------- Server ----------

// Base URL of the chirp-shot server, without "/api/photos".
// https:// is recommended. http:// is accepted for a server on your LAN.
constexpr char SERVER_URL[] = "https://chirp.example.com";

// Shared secret sent as "Authorization: Bearer <DEVICE_TOKEN>".
// Printable ASCII, no spaces. Must match the server configuration.
constexpr char DEVICE_TOKEN[] = "change-me";

// Root CA certificate (PEM) that signed your server certificate chain.
// Used only for https:// URLs. Certificate checking is always on.
// For Let's Encrypt, paste the "ISRG Root X1" certificate here.
constexpr char ROOT_CA_PEM[] = R"PEM(-----BEGIN CERTIFICATE-----
PASTE-YOUR-ROOT-CA-CERTIFICATE-HERE
-----END CERTIFICATE-----
)PEM";

// ---------- Wi-Fi ----------

// Access point opened by WiFiManager when no known Wi-Fi is reachable.
constexpr char WIFI_SETUP_SSID[] = "ChirpShot-Setup";

// The setup portal closes after this delay, then the board goes back to sleep.
// This stops a missing Wi-Fi from draining the battery.
constexpr unsigned long WIFI_PORTAL_TIMEOUT_S = 180;

// Time to join the saved Wi-Fi before opening the setup portal.
constexpr unsigned long WIFI_CONNECT_TIMEOUT_S = 20;

// ---------- Pins ----------

// AM312 PIR output (active HIGH). Must be an RTC GPIO for ext0 wake-up.
// GPIO13 is only free when the SD card is unused (it is the SD card DATA3 line).
constexpr gpio_num_t PIR_PIN = GPIO_NUM_13;

// ---------- Timing ----------

// Frames thrown away after camera start-up (the first ones are often greenish).
constexpr int WARMUP_FRAME_COUNT = 3;

// Photos sent per wake-up (1 to 5, server limit).
constexpr int PHOTO_COUNT = 3;

// Pause between two photos.
constexpr unsigned long PHOTO_INTERVAL_MS = 300;

// Socket timeout for the upload request.
constexpr uint32_t HTTP_TIMEOUT_S = 15;

// Before sleeping, wait at most this long for the PIR output to go LOW.
constexpr unsigned long PIR_LOW_MAX_WAIT_MS = 30000;

// If the PIR is still HIGH after the wait, sleep this long and check again
// (instead of waking up at once and draining the battery).
constexpr uint64_t PIR_RECHECK_SLEEP_S = 60;
