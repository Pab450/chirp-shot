import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/server/config.js";

const valid = {
  DEVICE_TOKEN: "d".repeat(32),
  ADMIN_PASSWORD_HASH: "$argon2id$v=19$m=19456,t=2,p=1$abc$def",
  SESSION_SECRET: "s".repeat(32),
};

describe("loadConfig", () => {
  it("applies defaults", () => {
    const config = loadConfig(valid);
    expect(config).toMatchObject({ nodeEnv: "development", port: 3000, host: "0.0.0.0", dataDir: "./data", cookieSecure: false, trustProxy: false });
  });

  it("turns secure cookies on in production", () => {
    expect(loadConfig({ ...valid, NODE_ENV: "production" }).cookieSecure).toBe(true);
    expect(loadConfig({ ...valid, NODE_ENV: "production", COOKIE_SECURE: "false" }).cookieSecure).toBe(false);
  });

  it("lists every invalid variable in one error", () => {
    const message = (() => {
      try {
        loadConfig({ DEVICE_TOKEN: "short", PORT: "99999" });
        return "";
      } catch (error) {
        return (error as Error).message;
      }
    })();
    for (const name of ["PORT", "DEVICE_TOKEN", "ADMIN_PASSWORD_HASH", "SESSION_SECRET"]) expect(message).toContain(name);
  });

  it("rejects a plain-text admin password", () => {
    expect(() => loadConfig({ ...valid, ADMIN_PASSWORD_HASH: "hunter2" })).toThrow(/argon2/);
  });

  it("rejects booleans it cannot read", () => {
    expect(() => loadConfig({ ...valid, TRUST_PROXY: "maybe" })).toThrow(/TRUST_PROXY/);
  });
});
