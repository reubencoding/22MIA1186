const LOG_API_URL = 'http://4.224.186.213/evaluation-service/logs';

export type LogStack = 'backend' | 'frontend';
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

export type BackendPackage =
  | 'cache'
  | 'controller'
  | 'cron_job'
  | 'db'
  | 'domain'
  | 'handler'
  | 'repository'
  | 'route'
  | 'service'
  | 'auth'
  | 'config'
  | 'middleware'
  | 'utils';

export type FrontendPackage =
  | 'api'
  | 'component'
  | 'hook'
  | 'page'
  | 'state'
  | 'style'
  | 'auth'
  | 'config'
  | 'middleware'
  | 'utils';

export type LogPackage = BackendPackage | FrontendPackage;

export interface LogPayload {
  stack: LogStack;
  level: LogLevel;
  package: LogPackage;
  message: string;
}

function resolveAuthToken(): string {
  if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
    const token = (import.meta as any).env.VITE_AUTH_TOKEN;
    if (token) return token;
  }
  if (typeof process !== 'undefined' && process.env?.AUTH_TOKEN) {
    return process.env.AUTH_TOKEN;
  }
  return '';
}

export async function Log(
  stack: LogStack,
  level: LogLevel,
  pkg: LogPackage,
  message: string
): Promise<void> {
  const payload: LogPayload = {
    stack,
    level,
    package: pkg,
    message,
  };

  const token = resolveAuthToken();

  try {
    const response = await fetch(LOG_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = await response.json().catch(() => ({}));
      console.debug(`[Log ✓] [${level.toUpperCase()}] [${pkg}] ${message}`, data?.logID ? `→ ID: ${data.logID}` : '');
    } else {
      console.warn(`[Log ✗] HTTP ${response.status} — ${message}`);
    }
  } catch (error: any) {
    console.error('[Log Error]', error?.message ?? error);
  }
}

export function logRequest(method: string, url: string, pkg: FrontendPackage = 'api'): void {
  Log('frontend', 'info', pkg, `[REQUEST] ${method.toUpperCase()} ${url}`);
}

export function logResponse(method: string, url: string, status: number, pkg: FrontendPackage = 'api'): void {
  const level: LogLevel = status >= 400 ? 'error' : 'info';
  Log('frontend', level, pkg, `[RESPONSE] ${method.toUpperCase()} ${url} → ${status}`);
}

export function logApiError(method: string, url: string, error: unknown, pkg: FrontendPackage = 'api'): void {
  const message = error instanceof Error ? error.message : String(error);
  Log('frontend', 'error', pkg, `[ERROR] ${method.toUpperCase()} ${url} — ${message}`);
}