// Pure upload logic for chirp-shot: no Arduino dependency, unit-tested natively.
//
// Server contract: one POST to <SERVER_URL>/api/photos, multipart/form-data,
// header "Authorization: Bearer <token>", 1 to 5 parts named "photo" with
// filenames photo-1.jpg, photo-2.jpg, ... and Content-Type image/jpeg.
#pragma once

#include <stddef.h>
#include <stdint.h>

#include <string>

namespace chirp {

const size_t kMaxPhotos = 5;

// Bytes written after each photo's data, before the next part.
const char kPartEnd[] = "\r\n";

struct Url {
  bool https = false;
  std::string host;
  uint16_t port = 0;
  std::string path;  // Starts with '/', may contain a query string.
};

// Returns "<serverUrl>/api/photos", without doubled slashes.
std::string uploadUrl(const std::string& serverUrl);

// Parses "http(s)://host[:port][/path]". Returns false on anything else:
// other schemes, empty host or port, port out of 1..65535, credentials,
// IPv6 literals, fragments, spaces or control characters.
bool parseUrl(const std::string& text, Url& out);

bool isValidPhotoCount(size_t count);

std::string makeBoundary(uint32_t randomValue);

// Header of the part for photo number `photoNumber` (1-based).
std::string partHeader(const std::string& boundary, size_t photoNumber);

std::string closingDelimiter(const std::string& boundary);

// Exact Content-Length of the body made of, for each photo:
// partHeader + photo bytes + kPartEnd, then closingDelimiter.
size_t multipartBodyLength(const std::string& boundary, const size_t* photoSizes,
                           size_t photoCount);

// Builds the HTTP request line and headers. Returns false (and leaves `out`
// untouched) if the token is empty or could inject a header.
bool buildRequestHead(const Url& url, const std::string& token, const std::string& boundary,
                      size_t contentLength, std::string& out);

// Parses "HTTP/1.x NNN reason". Returns the status code, or -1 if malformed.
int parseStatusLine(const std::string& line);

const char* describeStatus(int status);

enum class WakeReason {
  PowerOn,     // Reset or first power-up.
  Motion,      // The PIR woke the board.
  PirRecheck,  // Timer wake-up because the PIR was still HIGH at sleep time.
};

bool shouldCapture(WakeReason reason);

// After a setup portal that nobody used, the next ones stay closed for this long.
const uint32_t kSetupPortalPauseS = 3600;

// Whether to open the "ChirpShot-Setup" network when the saved Wi-Fi cannot be joined.
// With no saved Wi-Fi it always opens. Otherwise it pauses after an unused portal, so a
// Wi-Fi box that is off for a weekend does not keep the radio on at every bird visit.
bool shouldOpenSetupPortal(bool wifiSaved, bool lastPortalUnused, uint32_t secondsSinceLastPortal);

}  // namespace chirp
