export interface PmsEnvelope<T> {
  status: boolean;
  message: string;
  data: T;
}
