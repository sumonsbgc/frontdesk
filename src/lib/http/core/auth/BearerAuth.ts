import type { AuthStrategy, TokenProvider } from "../types/auth";

export class BearerAuth implements AuthStrategy {
  constructor(private readonly tokenProvider: TokenProvider) {}

  async headers(): Promise<Record<string, string>> {
    const token = await this.tokenProvider();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}
