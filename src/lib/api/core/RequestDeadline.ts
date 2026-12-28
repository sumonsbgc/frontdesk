export class RequestDeadline {
  readonly signal?: AbortSignal;
  private readonly timeoutSignal?: AbortSignal;

  constructor(timeoutMs: number, callerSignal?: AbortSignal) {
    this.timeoutSignal = timeoutMs > 0 ? AbortSignal.timeout(timeoutMs) : undefined;
    this.signal =
      this.timeoutSignal && callerSignal
        ? AbortSignal.any([this.timeoutSignal, callerSignal])
        : (this.timeoutSignal ?? callerSignal);
  }

  get timedOut(): boolean {
    return this.timeoutSignal?.aborted ?? false;
  }
}
