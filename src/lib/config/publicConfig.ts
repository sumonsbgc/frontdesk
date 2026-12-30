interface PublicConfig {
  METRO_HOSPITALITY_URL: string;
}

const VARIABLE_NAMES: Record<keyof PublicConfig, string> = {
  METRO_HOSPITALITY_URL: "NEXT_PUBLIC_METRO_HOSPITALITY",
};

const values: Partial<PublicConfig> = {
  METRO_HOSPITALITY_URL: process.env.NEXT_PUBLIC_METRO_HOSPITALITY,
};

const isWebAddress = (value: string): boolean => URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);

export function publicConfig<K extends keyof PublicConfig>(key: K): PublicConfig[K] {
  const value = values[key];
  if (!value) throw new Error(`Missing environment variable: ${VARIABLE_NAMES[key]}`);
  if (!isWebAddress(value)) throw new Error(`${VARIABLE_NAMES[key]} must be a full web address, such as https://example.com`);
  return value;
}
