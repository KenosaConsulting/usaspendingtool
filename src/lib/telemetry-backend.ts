import { addTelemetryListener, type TelemetryEvent } from './telemetry';

/**
 * Enriched telemetry event with session metadata
 */
interface EnrichedTelemetryEvent extends TelemetryEvent {
  sessionId: string;
  timestamp: number;
}

/**
 * Configuration for TelemetryBackend
 */
interface TelemetryBackendConfig {
  batchSize?: number;
  flushInterval?: number;
  maxQueueSize?: number;
  endpoint?: string;
  retryBaseDelay?: number;
  retryMaxDelay?: number;
}

/**
 * Telemetry backend client that batches and sends telemetry events to the server
 */
export class TelemetryBackend {
  private queue: EnrichedTelemetryEvent[] = [];
  private sessionId: string;
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private retryDelay: number;
  private isInitialized = false;

  private readonly batchSize: number;
  private readonly flushInterval: number;
  private readonly maxQueueSize: number;
  private readonly endpoint: string;
  private readonly retryBaseDelay: number;
  private readonly retryMaxDelay: number;

  constructor(config: TelemetryBackendConfig = {}) {
    this.batchSize = config.batchSize ?? 10;
    this.flushInterval = config.flushInterval ?? 5000;
    this.maxQueueSize = config.maxQueueSize ?? 100;
    this.endpoint = config.endpoint ?? '/api/telemetry';
    this.retryBaseDelay = config.retryBaseDelay ?? 1000;
    this.retryMaxDelay = config.retryMaxDelay ?? 30000;

    this.retryDelay = this.retryBaseDelay;
    this.sessionId = this.getOrCreateSessionId();
  }

  /**
   * Initialize the telemetry backend by subscribing to events
   */
  public initialize(): void {
    if (this.isInitialized) {
      return;
    }

    addTelemetryListener(this.handleTelemetryEvent);
    this.isInitialized = true;
  }

  /**
   * Get or create a session ID from sessionStorage
   */
  private getOrCreateSessionId(): string {
    if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') {
      return this.generateSessionId();
    }

    try {
      const existingId = sessionStorage.getItem('telemetry_session_id');
      if (existingId) {
        return existingId;
      }

      const newId = this.generateSessionId();
      sessionStorage.setItem('telemetry_session_id', newId);
      return newId;
    } catch {
      return this.generateSessionId();
    }
  }

  /**
   * Generate a new session ID
   */
  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
  }

  /**
   * Handle incoming telemetry events
   */
  private handleTelemetryEvent = (event: TelemetryEvent): void => {
    const enrichedEvent: EnrichedTelemetryEvent = {
      ...event,
      sessionId: this.sessionId,
      timestamp: Date.now(),
    };

    if (this.queue.length >= this.maxQueueSize) {
      this.queue.shift();
    }

    this.queue.push(enrichedEvent);

    if (this.queue.length >= this.batchSize) {
      this.flush();
    } else {
      this.scheduleFlush();
    }
  };

  /**
   * Schedule a flush if not already scheduled
   */
  private scheduleFlush(): void {
    if (this.flushTimer !== null) {
      return;
    }

    this.flushTimer = setTimeout(() => {
      this.flushTimer = null;
      this.flush();
    }, this.flushInterval);
  }

  /**
   * Flush the current batch to the server
   */
  private flush = async (): Promise<void> => {
    if (this.flushTimer !== null) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    if (this.queue.length === 0) {
      return;
    }

    const batch = this.queue.splice(0, this.batchSize);

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ events: batch }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      this.retryDelay = this.retryBaseDelay;
    } catch (error) {
      this.queue.unshift(...batch);

      if (this.queue.length > this.maxQueueSize) {
        this.queue.splice(this.maxQueueSize);
      }

      setTimeout(() => {
        this.flush();
      }, this.retryDelay);

      this.retryDelay = Math.min(this.retryDelay * 2, this.retryMaxDelay);

      if (process.env.NODE_ENV !== 'production') {
        console.warn('[telemetry-backend] Failed to send batch, will retry:', error);
      }
    }
  };

  /**
   * Force flush all pending events
   */
  public async forceFlush(): Promise<void> {
    while (this.queue.length > 0) {
      await this.flush();
    }
  }
}

let backendInstance: TelemetryBackend | null = null;

if (typeof window !== 'undefined') {
  backendInstance = new TelemetryBackend();
  backendInstance.initialize();
}

export { backendInstance as telemetryBackend };
