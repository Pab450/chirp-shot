// chirp-shot firmware for the AI Thinker ESP32-CAM.
//
// One cycle per wake-up:
//   1. The AM312 PIR wakes the board from deep sleep (ext0, GPIO13 HIGH).
//   2. Start the camera, throw away the warm-up frames, keep PHOTO_COUNT photos in PSRAM.
//   3. Join Wi-Fi with WiFiManager (setup portal "ChirpShot-Setup" if needed).
//   4. Send all photos in one multipart POST to <SERVER_URL>/api/photos.
//   5. Wait for the PIR output to go LOW, then go back to deep sleep.
#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <WiFiManager.h>
#include <esp_camera.h>
#include <esp_random.h>
#include <esp_sleep.h>

#include <time.h>

#include <string>

// The Xtensa toolchain ships its own "config.h". When ours is missing, that one is
// included silently, so check for a macro that only our config defines.
#include "config.h"
#ifndef CHIRP_SHOT_CONFIG
#error "include/config.h is missing. Run: cp include/config.example.h include/config.h, then edit it (see README.md)."
#endif

#include <chirp_upload.h>

static_assert(PHOTO_COUNT >= 1 && PHOTO_COUNT <= static_cast<int>(chirp::kMaxPhotos),
              "PHOTO_COUNT must be between 1 and 5 (server limit)");

namespace {

// Bytes sent per write call. Keeps TLS records small and lets us detect stalls.
const size_t kWriteChunkSize = 4096;

struct Photo {
  uint8_t* data = nullptr;
  size_t size = 0;
};

chirp::WakeReason readWakeReason() {
  switch (esp_sleep_get_wakeup_cause()) {
    case ESP_SLEEP_WAKEUP_EXT0: return chirp::WakeReason::Motion;
    case ESP_SLEEP_WAKEUP_TIMER: return chirp::WakeReason::PirRecheck;
    default: return chirp::WakeReason::PowerOn;
  }
}

// AI Thinker ESP32-CAM pin map for the OV2640.
bool initCamera() {
  if (!psramFound()) {
    Serial.println("[camera] PSRAM not found, cannot hold full-size frames");
    return false;
  }
  camera_config_t config = {};
  config.pin_pwdn = 32;
  config.pin_reset = -1;
  config.pin_xclk = 0;
  config.pin_sccb_sda = 26;
  config.pin_sccb_scl = 27;
  config.pin_d7 = 35;
  config.pin_d6 = 34;
  config.pin_d5 = 39;
  config.pin_d4 = 36;
  config.pin_d3 = 21;
  config.pin_d2 = 19;
  config.pin_d1 = 18;
  config.pin_d0 = 5;
  config.pin_vsync = 25;
  config.pin_href = 23;
  config.pin_pclk = 22;
  config.xclk_freq_hz = 20000000;
  config.ledc_timer = LEDC_TIMER_0;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = FRAMESIZE_UXGA;
  config.jpeg_quality = 12;
  config.fb_count = 2;
  config.fb_location = CAMERA_FB_IN_PSRAM;
  config.grab_mode = CAMERA_GRAB_LATEST;

  const esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("[camera] init failed: 0x%x\n", err);
    return false;
  }
  return true;
}

void discardWarmupFrames() {
  for (int i = 0; i < WARMUP_FRAME_COUNT; ++i) {
    camera_fb_t* frame = esp_camera_fb_get();
    if (frame != nullptr) esp_camera_fb_return(frame);
  }
}

// Copies one frame to PSRAM so the camera buffer can be reused at once.
bool capturePhoto(Photo& photo) {
  camera_fb_t* frame = esp_camera_fb_get();
  if (frame == nullptr) {
    Serial.println("[camera] capture failed");
    return false;
  }
  photo.data = static_cast<uint8_t*>(ps_malloc(frame->len));
  if (photo.data == nullptr) {
    Serial.printf("[camera] out of PSRAM for a %u byte photo\n", frame->len);
    esp_camera_fb_return(frame);
    return false;
  }
  memcpy(photo.data, frame->buf, frame->len);
  photo.size = frame->len;
  esp_camera_fb_return(frame);
  return true;
}

// Returns the number of photos stored at the start of `photos`.
int capturePhotos(Photo (&photos)[PHOTO_COUNT]) {
  if (!initCamera()) return 0;
  discardWarmupFrames();
  int captured = 0;
  for (int i = 0; i < PHOTO_COUNT; ++i) {
    if (i > 0) delay(PHOTO_INTERVAL_MS);
    if (capturePhoto(photos[captured])) ++captured;
  }
  esp_camera_deinit();
  Serial.printf("[camera] %d/%d photos captured\n", captured, PHOTO_COUNT);
  return captured;
}

void freePhotos(Photo (&photos)[PHOTO_COUNT]) {
  for (Photo& photo : photos) {
    free(photo.data);
    photo = Photo();
  }
}

// RTC memory survives deep sleep and is cleared at power-on. The system clock keeps
// running in deep sleep, so time() measures how long ago the last portal closed.
RTC_DATA_ATTR bool lastPortalUnused = false;
RTC_DATA_ATTR time_t lastPortalClosedAt = 0;

// Credentials are saved in flash by the Wi-Fi stack. The portal only opens when
// the saved network cannot be joined, and closes after WIFI_PORTAL_TIMEOUT_S.
// After a portal nobody used, it pauses for chirp::kSetupPortalPauseS (see chirp_upload.h).
bool connectWifi() {
  WiFi.mode(WIFI_STA);  // Starts the Wi-Fi stack, so the saved network can be read.
  WiFiManager wifiManager;
  wifiManager.setConnectTimeout(WIFI_CONNECT_TIMEOUT_S);
  wifiManager.setConfigPortalTimeout(WIFI_PORTAL_TIMEOUT_S);

  const uint32_t sinceLastPortal = static_cast<uint32_t>(time(nullptr) - lastPortalClosedAt);
  const bool portalAllowed =
      chirp::shouldOpenSetupPortal(wifiManager.getWiFiIsSaved(), lastPortalUnused, sinceLastPortal);
  wifiManager.setEnableConfigPortal(portalAllowed);
  bool formSent = false;
  wifiManager.setPreSaveConfigCallback([&formSent]() { formSent = true; });

  const bool connected = wifiManager.autoConnect(WIFI_SETUP_SSID);
  if (connected) {
    lastPortalUnused = false;
    Serial.printf("[wifi] connected, IP %s\n", WiFi.localIP().toString().c_str());
  } else if (portalAllowed) {
    lastPortalUnused = !formSent;
    lastPortalClosedAt = time(nullptr);
    Serial.println("[wifi] not connected (portal timed out)");
  } else {
    Serial.println("[wifi] not connected (setup portal paused after an unused one)");
  }
  return connected;
}

bool writeAll(WiFiClient& client, const uint8_t* data, size_t size) {
  while (size > 0) {
    const size_t written = client.write(data, size < kWriteChunkSize ? size : kWriteChunkSize);
    if (written == 0) return false;
    data += written;
    size -= written;
  }
  return true;
}

bool writeAll(WiFiClient& client, const std::string& text) {
  return writeAll(client, reinterpret_cast<const uint8_t*>(text.data()), text.size());
}

bool sendMultipartBody(WiFiClient& client, const std::string& boundary, const Photo* photos,
                       int count) {
  for (int i = 0; i < count; ++i) {
    if (!writeAll(client, chirp::partHeader(boundary, i + 1)) ||
        !writeAll(client, photos[i].data, photos[i].size) ||
        !writeAll(client, chirp::kPartEnd)) {
      return false;
    }
  }
  return writeAll(client, chirp::closingDelimiter(boundary));
}

// Returns the HTTP status code, or -1 if the request could not be completed.
int uploadPhotos(const Photo* photos, int count) {
  if (!chirp::isValidPhotoCount(count)) {
    Serial.printf("[upload] invalid photo count %d\n", count);
    return -1;
  }
  chirp::Url url;
  if (!chirp::parseUrl(chirp::uploadUrl(SERVER_URL), url)) {
    Serial.println("[upload] SERVER_URL in config.h is not a valid http(s) URL");
    return -1;
  }

  const std::string boundary = chirp::makeBoundary(esp_random());
  size_t sizes[chirp::kMaxPhotos];
  for (int i = 0; i < count; ++i) sizes[i] = photos[i].size;
  const size_t bodyLength = chirp::multipartBodyLength(boundary, sizes, count);

  std::string head;
  if (!chirp::buildRequestHead(url, DEVICE_TOKEN, boundary, bodyLength, head)) {
    Serial.println("[upload] DEVICE_TOKEN in config.h is empty or has spaces/control characters");
    return -1;
  }

  WiFiClient plainClient;
  WiFiClientSecure secureClient;
  if (url.https) secureClient.setCACert(ROOT_CA_PEM);
  WiFiClient& client = url.https ? secureClient : plainClient;
  client.setTimeout(HTTP_TIMEOUT_S);

  Serial.printf("[upload] %d photos, %u bytes to %s:%u%s\n", count, bodyLength, url.host.c_str(),
                url.port, url.path.c_str());
  if (!client.connect(url.host.c_str(), url.port)) {
    Serial.println("[upload] connection failed (check URL, network, or ROOT_CA_PEM)");
    return -1;
  }
  int status = -1;
  if (writeAll(client, head) && sendMultipartBody(client, boundary, photos, count)) {
    status = chirp::parseStatusLine(client.readStringUntil('\n').c_str());
  } else {
    Serial.println("[upload] connection lost while sending");
  }
  client.stop();
  return status;
}

void runCaptureAndUpload() {
  Photo photos[PHOTO_COUNT];
  const int captured = capturePhotos(photos);
  if (captured > 0 && connectWifi()) {
    const int status = uploadPhotos(photos, captured);
    Serial.printf("[upload] status %d: %s\n", status, chirp::describeStatus(status));
  }
  freePhotos(photos);
}

// Waits for the PIR output to go LOW so the board does not wake up again at once.
// If it stays HIGH (constant motion, faulty sensor), sleep on a timer and check
// again later rather than looping on an always-HIGH wake-up pin.
[[noreturn]] void goToSleep() {
  pinMode(PIR_PIN, INPUT);
  const unsigned long waitStart = millis();
  while (digitalRead(PIR_PIN) == HIGH && millis() - waitStart < PIR_LOW_MAX_WAIT_MS) {
    delay(100);
  }
  if (digitalRead(PIR_PIN) == HIGH) {
    Serial.printf("[sleep] PIR still HIGH, checking again in %llu s\n", PIR_RECHECK_SLEEP_S);
    esp_sleep_enable_timer_wakeup(PIR_RECHECK_SLEEP_S * 1000000ULL);
  } else {
    Serial.println("[sleep] waiting for motion");
    esp_sleep_enable_ext0_wakeup(PIR_PIN, 1);
  }
  Serial.flush();
  esp_deep_sleep_start();
}

}  // namespace

void setup() {
  Serial.begin(115200);
  const chirp::WakeReason reason = readWakeReason();
  Serial.printf("[boot] wake reason %d\n", static_cast<int>(reason));
  if (chirp::shouldCapture(reason)) runCaptureAndUpload();
  goToSleep();
}

void loop() {
  // Never reached: setup() always ends in deep sleep.
}
