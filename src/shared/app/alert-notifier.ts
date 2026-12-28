import type { ErrorSeverity } from '../errors/error-codes.js';

export interface AlertPayload {
  code: string;
  message: string;
  severity: ErrorSeverity;
  correlationId: string;
  operation?: string;
}

export interface AlertNotifier {
  notify(alert: AlertPayload): Promise<void>;
}
