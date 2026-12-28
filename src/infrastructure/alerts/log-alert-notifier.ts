import type { Logger } from '../logger/logger.js';
import type { AlertNotifier, AlertPayload } from '../../shared/app/alert-notifier.js';

// Implementación provisional: deja la alerta en el log con nivel fatal.
// Más adelante se puede sustituir por Discord, Slack o email sin tocar el handler.
export class LogAlertNotifier implements AlertNotifier {
  constructor(private readonly logger: Logger) {}

  async notify(alert: AlertPayload): Promise<void> {
    this.logger.fatal({ alert: true, ...alert }, 'Alert raised');
  }
}
