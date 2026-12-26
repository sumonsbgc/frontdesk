const DEV_SESSION_SECRET = "dev-secret-change-me";

interface ServerConfig {
  METRO_API_BASE_URL: string;
  METRO_GRANT_TYPE: string;
  METRO_CLIENT_ID: string;
  METRO_CLIENT_SECRET: string;
  SESSION_SECRET: string;
}

function readConfig(): ServerConfig {
  const isProduction = process.env.NODE_ENV === "production";
  const values = {
    METRO_API_BASE_URL: process.env.METRO_API_BASE_URL,
    METRO_GRANT_TYPE: process.env.METRO_GRANT_TYPE ?? "client_credentials",
    METRO_CLIENT_ID: process.env.METRO_CLIENT_ID,
    METRO_CLIENT_SECRET: process.env.METRO_CLIENT_SECRET,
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
