// Unit and adversarial tests for lib/chirp_upload. Run with: pio test -e native
#include <unity.h>

#include <cstring>
#include <string>
#include <vector>

#include "chirp_upload.h"

using chirp::Url;

void setUp() {}
void tearDown() {}

// ---------- uploadUrl ----------

static void test_upload_url_appends_endpoint() {
  TEST_ASSERT_EQUAL_STRING("https://birds.example.com/api/photos",
                           chirp::uploadUrl("https://birds.example.com").c_str());
}

static void test_upload_url_strips_trailing_slashes() {
  TEST_ASSERT_EQUAL_STRING("http://10.0.0.2:3000/api/photos",
                           chirp::uploadUrl("http://10.0.0.2:3000//").c_str());
}

static void test_upload_url_keeps_base_path() {
  TEST_ASSERT_EQUAL_STRING("https://example.com/chirp/api/photos",
                           chirp::uploadUrl("https://example.com/chirp/").c_str());
}

// ---------- parseUrl: valid input ----------

static void test_parse_https_defaults_to_port_443() {
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("https://birds.example.com/api/photos", url));
  TEST_ASSERT_TRUE(url.https);
  TEST_ASSERT_EQUAL_STRING("birds.example.com", url.host.c_str());
  TEST_ASSERT_EQUAL_UINT16(443, url.port);
  TEST_ASSERT_EQUAL_STRING("/api/photos", url.path.c_str());
}

static void test_parse_http_defaults_to_port_80() {
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("http://192.168.1.20/api/photos", url));
  TEST_ASSERT_FALSE(url.https);
  TEST_ASSERT_EQUAL_STRING("192.168.1.20", url.host.c_str());
  TEST_ASSERT_EQUAL_UINT16(80, url.port);
}

static void test_parse_explicit_port() {
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("http://nas.local:3000/api/photos", url));
  TEST_ASSERT_EQUAL_STRING("nas.local", url.host.c_str());
  TEST_ASSERT_EQUAL_UINT16(3000, url.port);
  TEST_ASSERT_EQUAL_STRING("/api/photos", url.path.c_str());
}

static void test_parse_missing_path_defaults_to_root() {
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("https://example.com:8443", url));
  TEST_ASSERT_EQUAL_UINT16(8443, url.port);
  TEST_ASSERT_EQUAL_STRING("/", url.path.c_str());
}

static void test_parse_keeps_query_in_path() {
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("https://example.com?x=1", url));
  TEST_ASSERT_EQUAL_STRING("/?x=1", url.path.c_str());
}

static void test_parse_long_path() {
  const std::string longPath = "/" + std::string(4000, 'a');
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("https://example.com" + longPath, url));
  TEST_ASSERT_EQUAL_size_t(longPath.size(), url.path.size());
  TEST_ASSERT_TRUE(url.path == longPath);
}

static void test_parse_max_port() {
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("http://h:65535/", url));
  TEST_ASSERT_EQUAL_UINT16(65535, url.port);
}

// ---------- parseUrl: hostile input ----------

static void test_parse_rejects_malformed_urls() {
  const char* const malformed[] = {
      "",                                // empty
      "example.com/api",                 // no scheme
      "ftp://example.com/",              // unsupported scheme
      "HTTPS://example.com/",            // scheme must be lowercase
      "https://",                        // no host
      "https:///api/photos",             // empty host
      "https://:443/",                   // empty host with port
      "https://example.com:/",           // empty port
      "https://example.com:0/",          // port zero
      "https://example.com:65536/",      // port out of range
      "https://example.com:99999999999/",// port overflow
      "https://example.com:44a/",        // non-numeric port
      "https://example.com:-1/",         // negative port
      "https://user:pw@example.com/",    // credentials in URL
      "https://[::1]/",                  // IPv6 literal not supported
      "https://exa mple.com/",           // space in host
      "https://example.com/a b",         // space in path
      "https://example.com/\r\nX: y",    // header injection
      "https://example.com/#frag",       // fragment
  };
  for (const char* text : malformed) {
    Url url;
    TEST_ASSERT_FALSE_MESSAGE(chirp::parseUrl(text, url), text);
  }
}

static void test_parse_rejects_embedded_nul() {
  const std::string withNul("https://example.com/\0evil", 25);
  Url url;
  TEST_ASSERT_FALSE(chirp::parseUrl(withNul, url));
}

// ---------- photo count ----------

static void test_photo_count_bounds() {
  TEST_ASSERT_FALSE(chirp::isValidPhotoCount(0));
  TEST_ASSERT_TRUE(chirp::isValidPhotoCount(1));
  TEST_ASSERT_TRUE(chirp::isValidPhotoCount(chirp::kMaxPhotos));
  TEST_ASSERT_FALSE(chirp::isValidPhotoCount(chirp::kMaxPhotos + 1));
  TEST_ASSERT_FALSE(chirp::isValidPhotoCount(static_cast<size_t>(-1)));
}

// ---------- multipart body ----------

static void test_boundary_is_derived_from_random_value() {
  TEST_ASSERT_EQUAL_STRING("ChirpShot-0000002a", chirp::makeBoundary(42).c_str());
  TEST_ASSERT_EQUAL_STRING("ChirpShot-ffffffff", chirp::makeBoundary(0xffffffffu).c_str());
}

static void test_part_header_follows_server_contract() {
  TEST_ASSERT_EQUAL_STRING(
      "--B\r\n"
      "Content-Disposition: form-data; name=\"photo\"; filename=\"photo-2.jpg\"\r\n"
      "Content-Type: image/jpeg\r\n"
      "\r\n",
      chirp::partHeader("B", 2).c_str());
}

static void test_full_body_matches_expected_bytes_and_length() {
  const std::string boundary = "B";
  const std::vector<std::string> photos = {"JPEG1", "J2"};

  std::string body;
  for (size_t i = 0; i < photos.size(); ++i) {
    body += chirp::partHeader(boundary, i + 1) + photos[i] + chirp::kPartEnd;
  }
  body += chirp::closingDelimiter(boundary);

  const std::string expected =
      "--B\r\n"
      "Content-Disposition: form-data; name=\"photo\"; filename=\"photo-1.jpg\"\r\n"
      "Content-Type: image/jpeg\r\n\r\n"
      "JPEG1\r\n"
      "--B\r\n"
      "Content-Disposition: form-data; name=\"photo\"; filename=\"photo-2.jpg\"\r\n"
      "Content-Type: image/jpeg\r\n\r\n"
      "J2\r\n"
      "--B--\r\n";
  TEST_ASSERT_TRUE(body == expected);

  const size_t sizes[] = {photos[0].size(), photos[1].size()};
  TEST_ASSERT_EQUAL_size_t(expected.size(), chirp::multipartBodyLength(boundary, sizes, 2));
}

static void test_body_length_handles_large_photos() {
  const size_t sizes[] = {2000000, 2000000, 2000000, 2000000, 2000000};
  const size_t headers = chirp::partHeader("B", 1).size() * 5 + 5 * 2;
  TEST_ASSERT_EQUAL_size_t(10000000 + headers + chirp::closingDelimiter("B").size(),
                           chirp::multipartBodyLength("B", sizes, 5));
}

static void test_body_length_with_zero_photos_is_only_the_closing_delimiter() {
  TEST_ASSERT_EQUAL_size_t(chirp::closingDelimiter("B").size(),
                           chirp::multipartBodyLength("B", nullptr, 0));
}

// ---------- request head ----------

static void test_request_head_for_default_port() {
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("https://birds.example.com/api/photos", url));
  std::string head;
  TEST_ASSERT_TRUE(chirp::buildRequestHead(url, "tok123", "B", 1234, head));
  TEST_ASSERT_EQUAL_STRING(
      "POST /api/photos HTTP/1.1\r\n"
      "Host: birds.example.com\r\n"
      "Authorization: Bearer tok123\r\n"
      "Content-Type: multipart/form-data; boundary=B\r\n"
      "Content-Length: 1234\r\n"
      "Connection: close\r\n"
      "\r\n",
      head.c_str());
}

static void test_request_head_includes_non_default_port_in_host() {
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("http://nas.local:3000/api/photos", url));
  std::string head;
  TEST_ASSERT_TRUE(chirp::buildRequestHead(url, "t", "B", 1, head));
  TEST_ASSERT_NOT_NULL(strstr(head.c_str(), "\r\nHost: nas.local:3000\r\n"));
}

static void test_request_head_rejects_unsafe_token() {
  Url url;
  TEST_ASSERT_TRUE(chirp::parseUrl("https://example.com/api/photos", url));
  std::string head = "untouched";
  TEST_ASSERT_FALSE(chirp::buildRequestHead(url, "", "B", 1, head));
  TEST_ASSERT_FALSE(chirp::buildRequestHead(url, "tok\r\nX-Evil: 1", "B", 1, head));
  TEST_ASSERT_FALSE(chirp::buildRequestHead(url, "tok en", "B", 1, head));
  TEST_ASSERT_EQUAL_STRING("untouched", head.c_str());
}

// ---------- HTTP status line ----------

static void test_parse_status_line() {
  TEST_ASSERT_EQUAL_INT(202, chirp::parseStatusLine("HTTP/1.1 202 Accepted"));
  TEST_ASSERT_EQUAL_INT(401, chirp::parseStatusLine("HTTP/1.0 401 Unauthorized\r"));
  TEST_ASSERT_EQUAL_INT(400, chirp::parseStatusLine("HTTP/1.1 400"));
}

static void test_parse_status_line_rejects_garbage() {
  const char* const garbage[] = {"", "HTTP/1.1", "HTTP/1.1 ", "HTTP/1.1 20", "HTTP/1.1 2020 x",
                                 "HTTP/1.1 abc OK", "SSH-2.0-OpenSSH", "http/1.1 200 OK"};
  for (const char* line : garbage) {
    TEST_ASSERT_EQUAL_INT_MESSAGE(-1, chirp::parseStatusLine(line), line);
  }
}

static void test_describe_status() {
  TEST_ASSERT_EQUAL_STRING("accepted", chirp::describeStatus(202));
  TEST_ASSERT_EQUAL_STRING("invalid upload", chirp::describeStatus(400));
  TEST_ASSERT_EQUAL_STRING("bad device token", chirp::describeStatus(401));
  TEST_ASSERT_EQUAL_STRING("unexpected status", chirp::describeStatus(500));
  TEST_ASSERT_EQUAL_STRING("no valid HTTP response", chirp::describeStatus(-1));
}

// ---------- wake decision ----------

static void test_capture_only_on_motion_or_power_on() {
  TEST_ASSERT_TRUE(chirp::shouldCapture(chirp::WakeReason::Motion));
  TEST_ASSERT_TRUE(chirp::shouldCapture(chirp::WakeReason::PowerOn));
  TEST_ASSERT_FALSE(chirp::shouldCapture(chirp::WakeReason::PirRecheck));
}

static void test_setup_portal_always_opens_with_no_saved_wifi() {
  TEST_ASSERT_TRUE(chirp::shouldOpenSetupPortal(false, false, 0));
  TEST_ASSERT_TRUE(chirp::shouldOpenSetupPortal(false, true, 0));
}

static void test_setup_portal_opens_when_the_last_one_was_used() {
  TEST_ASSERT_TRUE(chirp::shouldOpenSetupPortal(true, false, 0));
}

static void test_setup_portal_pauses_one_hour_after_an_unused_one() {
  // Wi-Fi box down and birds waking the feeder: do not drain the battery on empty portals.
  TEST_ASSERT_FALSE(chirp::shouldOpenSetupPortal(true, true, 0));
  TEST_ASSERT_FALSE(chirp::shouldOpenSetupPortal(true, true, chirp::kSetupPortalPauseS - 1));
  TEST_ASSERT_TRUE(chirp::shouldOpenSetupPortal(true, true, chirp::kSetupPortalPauseS));
}

int main() {
  UNITY_BEGIN();
  RUN_TEST(test_setup_portal_always_opens_with_no_saved_wifi);
  RUN_TEST(test_setup_portal_opens_when_the_last_one_was_used);
  RUN_TEST(test_setup_portal_pauses_one_hour_after_an_unused_one);
  RUN_TEST(test_upload_url_appends_endpoint);
  RUN_TEST(test_upload_url_strips_trailing_slashes);
  RUN_TEST(test_upload_url_keeps_base_path);
  RUN_TEST(test_parse_https_defaults_to_port_443);
  RUN_TEST(test_parse_http_defaults_to_port_80);
  RUN_TEST(test_parse_explicit_port);
  RUN_TEST(test_parse_missing_path_defaults_to_root);
  RUN_TEST(test_parse_keeps_query_in_path);
  RUN_TEST(test_parse_long_path);
  RUN_TEST(test_parse_max_port);
  RUN_TEST(test_parse_rejects_malformed_urls);
  RUN_TEST(test_parse_rejects_embedded_nul);
  RUN_TEST(test_photo_count_bounds);
  RUN_TEST(test_boundary_is_derived_from_random_value);
  RUN_TEST(test_part_header_follows_server_contract);
  RUN_TEST(test_full_body_matches_expected_bytes_and_length);
  RUN_TEST(test_body_length_handles_large_photos);
  RUN_TEST(test_body_length_with_zero_photos_is_only_the_closing_delimiter);
  RUN_TEST(test_request_head_for_default_port);
  RUN_TEST(test_request_head_includes_non_default_port_in_host);
  RUN_TEST(test_request_head_rejects_unsafe_token);
  RUN_TEST(test_parse_status_line);
  RUN_TEST(test_parse_status_line_rejects_garbage);
  RUN_TEST(test_describe_status);
  RUN_TEST(test_capture_only_on_motion_or_power_on);
  return UNITY_END();
}
