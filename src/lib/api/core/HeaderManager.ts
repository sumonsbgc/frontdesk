export class HeaderManager {
  private readonly headers = new Headers({ Accept: "application/json" });

  constructor(...sources: (Record<string, string> | undefined)[]) {
    for (const source of sources) this.merge(source);
  }

  getHeaders(): Headers {
    return this.headers;
  }

  has(key: string): boolean {
    return this.headers.has(key);
  }

  merge(source: Record<string, string> = {}): void {
    for (const [key, value] of Object.entries(source)) this.headers.set(key, value);
  }

  setDefault(key: string, value: string): void {
    if (!this.headers.has(key)) this.headers.set(key, value);
  }

  remove(key: string): void {
    this.headers.delete(key);
  }
}
