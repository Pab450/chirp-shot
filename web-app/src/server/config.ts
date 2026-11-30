import { z } from "zod";

const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  HOST: z.string().min(1).default("0.0.0.0"),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  DATA_DIR: z.string().min(1).default("./data"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  DEVICE_TOKEN: z.string().min(32, "DEVICE_TOKEN must be at least 32 characters. Generate one with: openssl rand -hex 32"),
  ADMIN_PASSWORD_HASH: z.string().startsWith("$argon2", "ADMIN_PASSWORD_HASH must be an argon2 hash. Generate one with: npm run hash-password"),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters. Generate one with: openssl rand -hex 32"),
  COOKIE_SECURE: z.stringbool().optional(),
  TRUST_PROXY: z.stringbool().default(false),
});

export type AppConfig = {
  nodeEnv: "development" | "production" | "test";
  host: string;
  port: number;
  dataDir: string;
  logLevel: string;
  deviceToken: string;
  adminPasswordHash: string;
  sessionSecret: string;
  cookieSecure: boolean;
  trustProxy: boolean;
};

/** Parses the process environment. Throws one readable error listing every invalid variable. */
export function loadConfig(environment: NodeJS.ProcessEnv): AppConfig {
  const result = environmentSchema.safeParse(environment);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => `- ${issue.path.join(".")}: ${issue.message}`);
    throw new Error(`Invalid configuration. Check your .env file (see .env.example):\n${problems.join("\n")}`);
  }
  const env = result.data;
  return {
    nodeEnv: env.NODE_ENV,
    host: env.HOST,
    port: env.PORT,
    dataDir: env.DATA_DIR,
    logLevel: env.LOG_LEVEL,
    deviceToken: env.DEVICE_TOKEN,
    adminPasswordHash: env.ADMIN_PASSWORD_HASH,
    sessionSecret: env.SESSION_SECRET,
    cookieSecure: env.COOKIE_SECURE ?? env.NODE_ENV === "production",
    trustProxy: env.TRUST_PROXY,
  };
}
