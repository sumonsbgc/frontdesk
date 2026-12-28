export type TokenProvider = () => Promise<string | null | undefined>;

export interface AuthStrategy {
  headers(): Promise<Record<string, string>>;
  refresh?(): Promise<void>;
  staleStatuses?: readonly number[];
}
