// src/modules/auth/domain/entities/auth-code.entity.ts
import { timingSafeEqual } from 'node:crypto';
import {
  BusinessException,
  TooManyRequestsException,
} from '../../../../shared/errors/domain-errors.js';
import { AuthErrorCode } from '../errors/auth-error-codes.js';

export const AuthCodeChannel = {
  EMAIL: 'EMAIL',
  SMS: 'SMS',
  WHATSAPP: 'WHATSAPP',
} as const;
export type AuthCodeChannel = (typeof AuthCodeChannel)[keyof typeof AuthCodeChannel];

export const AuthCodePurpose = {
  EMAIL_VERIFICATION: 'EMAIL_VERIFICATION',
  PASSWORD_RESET: 'PASSWORD_RESET',
} as const;
export type AuthCodePurpose = (typeof AuthCodePurpose)[keyof typeof AuthCodePurpose];

export const AuthCodeStatus = {
  PENDING: 'PENDING',
  CONSUMED: 'CONSUMED',
  EXPIRED: 'EXPIRED',
  LOCKED: 'LOCKED',
} as const;
export type AuthCodeStatus = (typeof AuthCodeStatus)[keyof typeof AuthCodeStatus];

export interface AuthCodeProps {
  id: string;
  subject: string;
  channel: AuthCodeChannel;
  purpose: AuthCodePurpose;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  status: AuthCodeStatus;
  createdAt: Date;
  consumedAt: Date | null;
}

export interface IssueAuthCodeParams {
  id: string;
  subject: string;
  channel: AuthCodeChannel;
  purpose: AuthCodePurpose;
  codeHash: string;
  ttlMinutes: number;
  maxAttempts: number;
  now: Date;
}

function hashesMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export class AuthCode {
  private constructor(private readonly props: AuthCodeProps) {}

  static issue(params: IssueAuthCodeParams): AuthCode {
    return new AuthCode({
      id: params.id,
      subject: params.subject,
      channel: params.channel,
      purpose: params.purpose,
      codeHash: params.codeHash,
      expiresAt: new Date(params.now.getTime() + params.ttlMinutes * 60_000),
      attempts: 0,
      maxAttempts: params.maxAttempts,
      status: AuthCodeStatus.PENDING,
      createdAt: params.now,
      consumedAt: null,
    });
  }

  static restore(props: AuthCodeProps): AuthCode {
    return new AuthCode({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get status(): AuthCodeStatus {
    return this.props.status;
  }

  get attempts(): number {
    return this.props.attempts;
  }

  isExpired(now: Date): boolean {
    return now.getTime() >= this.props.expiresAt.getTime();
  }

  /**
   * Valida el código enviado. Si lanza excepción, el estado ya está actualizado
   * en la entidad: el servicio de aplicación debe persistirlo igualmente.
   */
  verify(submittedCodeHash: string, now: Date): void {
    if (this.props.status !== AuthCodeStatus.PENDING) {
      throw new BusinessException('The code is no longer valid', AuthErrorCode.AUTH_CODE_INVALID);
    }

    if (this.isExpired(now)) {
      this.props.status = AuthCodeStatus.EXPIRED;
      throw new BusinessException('The code has expired', AuthErrorCode.AUTH_CODE_EXPIRED);
    }

    if (!hashesMatch(this.props.codeHash, submittedCodeHash)) {
      this.props.attempts += 1;

      if (this.props.attempts >= this.props.maxAttempts) {
        this.props.status = AuthCodeStatus.LOCKED;
        throw new TooManyRequestsException(
          'Too many failed attempts, the operation has been cancelled',
          AuthErrorCode.AUTH_CODE_ATTEMPTS_EXCEEDED,
        );
      }

      throw new BusinessException('The code is incorrect', AuthErrorCode.AUTH_CODE_INVALID);
    }

    this.props.status = AuthCodeStatus.CONSUMED;
    this.props.consumedAt = now;
  }

  toPrimitives(): AuthCodeProps {
    return { ...this.props };
  }
}
