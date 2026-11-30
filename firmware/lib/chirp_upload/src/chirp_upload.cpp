#include "chirp_upload.h"

#include <stdio.h>

namespace chirp {

namespace {

const char kUploadPath[] = "/api/photos";

bool startsWith(const std::string& text, const char* prefix) {
  return text.compare(0, std::string(prefix).size(), prefix) == 0;
}

// Printable ASCII without space. Rejects CR, LF, NUL and other controls.
bool isSafeVisibleText(const std::string& text) {
  for (char c : text) {
    if (c <= ' ' || c > '~') return false;
  }
  return true;
}

bool isDigit(char c) { return c >= '0' && c <= '9'; }

bool parsePort(const std::string& text, uint16_t& out) {
  if (text.empty() || text.size() > 5) return false;
  uint32_t value = 0;
  for (char c : text) {
    if (!isDigit(c)) return false;
    value = value * 10 + static_cast<uint32_t>(c - '0');
  }
  if (value == 0 || value > 65535) return false;
  out = static_cast<uint16_t>(value);
  return true;
}

}  // namespace

std::string uploadUrl(const std::string& serverUrl) {
  std::string base = serverUrl;
  while (!base.empty() && base[base.size() - 1] == '/') base.erase(base.size() - 1);
  return base + kUploadPath;
}

bool parseUrl(const std::string& text, Url& out) {
  if (!isSafeVisibleText(text)) return false;
  if (text.find('#') != std::string::npos) return false;

  Url url;
  size_t authorityStart;
  if (startsWith(text, "https://")) {
    url.https = true;
    url.port = 443;
    authorityStart = 8;
  } else if (startsWith(text, "http://")) {
    url.https = false;
    url.port = 80;
    authorityStart = 7;
  } else {
    return false;
  }

  size_t authorityEnd = text.find_first_of("/?", authorityStart);
  if (authorityEnd == std::string::npos) authorityEnd = text.size();
  const std::string authority = text.substr(authorityStart, authorityEnd - authorityStart);
  if (authority.find_first_of("@[]") != std::string::npos) return false;

  const size_t colon = authority.find(':');
  url.host = authority.substr(0, colon);
  if (url.host.empty()) return false;
  if (colon != std::string::npos && !parsePort(authority.substr(colon + 1), url.port)) {
    return false;
  }

  url.path = text.substr(authorityEnd);
  if (url.path.empty() || url.path[0] != '/') url.path = "/" + url.path;

  out = url;
  return true;
}

bool isValidPhotoCount(size_t count) { return count >= 1 && count <= kMaxPhotos; }

std::string makeBoundary(uint32_t randomValue) {
  char hex[9];
  snprintf(hex, sizeof(hex), "%08lx", static_cast<unsigned long>(randomValue));
  return std::string("ChirpShot-") + hex;
}

std::string partHeader(const std::string& boundary, size_t photoNumber) {
  return "--" + boundary +
         "\r\n"
         "Content-Disposition: form-data; name=\"photo\"; filename=\"photo-" +
         std::to_string(photoNumber) +
         ".jpg\"\r\n"
         "Content-Type: image/jpeg\r\n"
         "\r\n";
}

std::string closingDelimiter(const std::string& boundary) { return "--" + boundary + "--\r\n"; }

size_t multipartBodyLength(const std::string& boundary, const size_t* photoSizes,
                           size_t photoCount) {
  size_t length = closingDelimiter(boundary).size();
  for (size_t i = 0; i < photoCount; ++i) {
    length += partHeader(boundary, i + 1).size() + photoSizes[i] + sizeof(kPartEnd) - 1;
  }
  return length;
}

bool buildRequestHead(const Url& url, const std::string& token, const std::string& boundary,
                      size_t contentLength, std::string& out) {
  if (token.empty() || !isSafeVisibleText(token)) return false;

  const bool defaultPort = url.port == (url.https ? 443 : 80);
  const std::string host = defaultPort ? url.host : url.host + ":" + std::to_string(url.port);

  out = "POST " + url.path + " HTTP/1.1\r\n" +
        "Host: " + host + "\r\n" +
        "Authorization: Bearer " + token + "\r\n" +
        "Content-Type: multipart/form-data; boundary=" + boundary + "\r\n" +
        "Content-Length: " + std::to_string(contentLength) + "\r\n" +
        "Connection: close\r\n" +
        "\r\n";
  return true;
}

int parseStatusLine(const std::string& line) {
  // "HTTP/1.x " is 9 characters, then exactly 3 digits, then end, space or CR.
  if (!startsWith(line, "HTTP/1.") || line.size() < 12 || line[8] != ' ') return -1;
  if (!isDigit(line[9]) || !isDigit(line[10]) || !isDigit(line[11])) return -1;
  if (line.size() > 12 && line[12] != ' ' && line[12] != '\r') return -1;
  return (line[9] - '0') * 100 + (line[10] - '0') * 10 + (line[11] - '0');
}

const char* describeStatus(int status) {
  switch (status) {
    case 202: return "accepted";
    case 400: return "invalid upload";
    case 401: return "bad device token";
    case -1: return "no valid HTTP response";
    default: return "unexpected status";
  }
}

bool shouldCapture(WakeReason reason) { return reason != WakeReason::PirRecheck; }

bool shouldOpenSetupPortal(bool wifiSaved, bool lastPortalUnused, uint32_t secondsSinceLastPortal) {
  if (!wifiSaved || !lastPortalUnused) return true;
  return secondsSinceLastPortal >= kSetupPortalPauseS;
}

}  // namespace chirp
