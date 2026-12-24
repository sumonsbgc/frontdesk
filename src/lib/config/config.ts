import "server-only";

const DEV_SESSION_SECRET = "dev-secret-change-me";

interface ServerConfig {
  PMS_API_BASE_URL: string;
  PMS_CLIENT_ID: string;
  PMS_CLIENT_SECRET: string;
  SESSION_SECRET: string;
}

function readConfig(): ServerConfig {
  const isProduction = process.env.NODE_ENV === "production";
  const values = {
    PMS_API_BASE_URL: process.env.PMS_API_BASE_URL,
    PMS_CLIENT_ID: process.env.PMS_CLIENT_ID,
    PMS_CLIENT_SECRET: process.env.PMS_CLIENT_SECRET,
    SESSION_SECRET: process.env.SESSION_SECRET ?? (isProduction ? undefined : DEV_SESSION_SECRET),
  };

  if (isProduction && values.SESSION_SECRET === DEV_SESSION_SECRET) {
    values.SESSION_SECRET = undefined;
  }

  const missing = Object.entries(values)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  return values as ServerConfig;
}

let cached: ServerConfig | null = null;

export function serverConfig<K extends keyof ServerConfig>(key: K): ServerConfig[K] {
  cached ??= readConfig();
  return cached[key];
}
