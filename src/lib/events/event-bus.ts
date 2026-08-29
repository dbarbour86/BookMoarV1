import { AppEvent, NormalizedEventType } from './types';

type EventListener<T = any> = (event: AppEvent<T>) => void | Promise<void>;

class EventBus {
  private listeners: Map<NormalizedEventType | '*', Set<EventListener>> = new Map();

  /**
   * Subscribe to a specific event type or all events ('*')
   */
  public subscribe<T = any>(eventType: NormalizedEventType | '*', listener: EventListener<T>): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }

    this.listeners.get(eventType)!.add(listener as EventListener);

    // Return unsubscribe function
    return () => {
      const set = this.listeners.get(eventType);
      if (set) {
        set.delete(listener as EventListener);
      }
    };
  }

  /**
   * Emit a normalized internal event across the system.
   * Business logic emits events here without direct coupling to specific workflow handlers.
   */
  public async emit<T = any>(event: AppEvent<T>): Promise<void> {
    console.log(`[EventBus] Emitting event ${event.eventType} (eventId: ${event.eventId}) for Tenant ${event.tenantId}`);

    const specificListeners = this.listeners.get(event.eventType);
    const wildcardListeners = this.listeners.get('*');

    const tasks: Promise<void>[] = [];

    if (specificListeners) {
      for (const listener of specificListeners) {
        try {
          const res = listener(event);
          if (res instanceof Promise) tasks.push(res);
        } catch (err) {
          console.error(`[EventBus] Error executing listener for ${event.eventType}:`, err);
        }
      }
    }

    if (wildcardListeners) {
      for (const listener of wildcardListeners) {
        try {
          const res = listener(event);
          if (res instanceof Promise) tasks.push(res);
        } catch (err) {
          console.error(`[EventBus] Error executing wildcard listener:`, err);
        }
      }
    }

    await Promise.allSettled(tasks);
  }
}

// Global Singleton Instance
export const eventBus = new EventBus();
