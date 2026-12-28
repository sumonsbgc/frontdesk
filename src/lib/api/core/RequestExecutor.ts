import { FailureFactory } from "./FailureFactory";
import { isFrameworkError } from "./isFrameworkError";
import { ObserverNotifier } from "./ObserverNotifier";
import { RequestDeadline } from "./RequestDeadline";
import { ResponseParser } from "./ResponseParser";
import { RetryPolicy } from "./RetryPolicy";
import { FetchTransport } from "./transports/FetchTransport";
import type { ApiClientConfig } from "./types/config";
import type { RequestOptions } from "./types/request";
import type { ResponseData } from "./types/response";
import type { HttpTransport, TransportRequest, TransportResponse } from "./types/transport";
import { wait } from "./wait";

const DEFAULT_TIMEOUT_MS = 30_000;

export class RequestExecutor {
  private readonly transport: HttpTransport;
  private readonly defaultTimeout: number;
  private readonly retryPolicy: RetryPolicy;
  private readonly notifier: ObserverNotifier;
  private readonly failures = new FailureFactory();
  private readonly parser = new ResponseParser(this.failures);

  constructor(config: ApiClientConfig) {
    this.transport = config.transport ?? new FetchTransport();
    this.defaultTimeout = config.timeout ?? DEFAULT_TIMEOUT_MS;
    this.retryPolicy = new RetryPolicy(config.retries);
    this.notifier = new ObserverNotifier(config.observer);
  }

  async execute<T>(request: TransportRequest, options: RequestOptions): Promise<ResponseData<T>> {
    const retries = this.retryPolicy.retriesFor(request.method, options.retries);

    for (let attempt = 0; ; attempt++) {
      const response = await this.notifier.observe(request, () => this.attempt<T>(request, options));
      if (response.success || attempt >= retries) return response;

      const delay = this.retryPolicy.delayBeforeRetry(response, attempt);
      if (delay === null) return response;
      await wait(delay, options.signal);
    }
  }

  private async attempt<T>(request: TransportRequest, options: RequestOptions): Promise<ResponseData<T>> {
    const deadline = new RequestDeadline(options.timeout ?? this.defaultTimeout, options.signal);
    let response: TransportResponse;

    try {
      response = await this.transport.send({ ...request, signal: deadline.signal });
    } catch (error) {
      if (isFrameworkError(error)) throw error;
      options.signal?.throwIfAborted();
      return deadline.timedOut ? this.failures.timeout(error) : this.failures.network(error);
    }

    return this.parser.parse<T>(response, options.responseType);
  }
}
