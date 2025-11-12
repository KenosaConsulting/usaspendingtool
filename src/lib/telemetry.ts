export interface TelemetryEvent {
  name: string;
  data?: Record<string, unknown>;
}

type TelemetryListener = (event: TelemetryEvent) => void;

const listeners = new Set<TelemetryListener>();

const now = () => {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
};

export function trackTelemetry(event: TelemetryEvent): void {
  try {
    if (typeof window !== 'undefined') {
      const telemetryHook = (window as typeof window & { __HPDA_TELEMETRY__?: (event: TelemetryEvent) => void })
        .__HPDA_TELEMETRY__;
      telemetryHook?.(event);
      if (!telemetryHook && process.env.NODE_ENV !== 'production') {
        console.debug('[telemetry]', event.name, event.data ?? {});
      }
    } else if (process.env.NODE_ENV !== 'production') {
      console.debug('[telemetry:server]', event.name, event.data ?? {});
    }
  } catch {
    // swallow telemetry errors
  }

  listeners.forEach((listener) => {
    try {
      listener(event);
    } catch {
      // ignore listener failures
    }
  });
}

export function addTelemetryListener(listener: TelemetryListener): void {
  listeners.add(listener);
}

export function removeTelemetryListener(listener: TelemetryListener): void {
  listeners.delete(listener);
}

export function trackAnalyzerEvent(
  analyzer: string,
  status: 'success' | 'error',
  data?: Record<string, unknown>
): void {
  trackTelemetry({
    name: `analysis.${status}`,
    data: { analyzer, ...data },
  });
}

export function timeAsync<T>(fn: () => Promise<T>) {
  const start = now();
  return fn().then(
    (value) => ({ value, durationMs: now() - start }),
    (error) => {
      const durationMs = now() - start;
      throw Object.assign(error instanceof Error ? error : new Error(String(error)), { durationMs });
    }
  );
}
