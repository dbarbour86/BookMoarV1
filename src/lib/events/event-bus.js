"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventBus = void 0;
class EventBus {
    listeners = new Map();
    /**
     * Subscribe to a specific event type or all events ('*')
     */
    subscribe(eventType, listener) {
        if (!this.listeners.has(eventType)) {
            this.listeners.set(eventType, new Set());
        }
        this.listeners.get(eventType).add(listener);
        // Return unsubscribe function
        return () => {
            const set = this.listeners.get(eventType);
            if (set) {
                set.delete(listener);
            }
        };
    }
    /**
     * Emit a normalized internal event across the system.
     * Business logic emits events here without direct coupling to specific workflow handlers.
     */
    async emit(event) {
        console.log(`[EventBus] Emitting event ${event.eventType} (eventId: ${event.eventId}) for Tenant ${event.tenantId}`);
        const specificListeners = this.listeners.get(event.eventType);
        const wildcardListeners = this.listeners.get('*');
        const tasks = [];
        if (specificListeners) {
            for (const listener of specificListeners) {
                try {
                    const res = listener(event);
                    if (res instanceof Promise)
                        tasks.push(res);
                }
                catch (err) {
                    console.error(`[EventBus] Error executing listener for ${event.eventType}:`, err);
                }
            }
        }
        if (wildcardListeners) {
            for (const listener of wildcardListeners) {
                try {
                    const res = listener(event);
                    if (res instanceof Promise)
                        tasks.push(res);
                }
                catch (err) {
                    console.error(`[EventBus] Error executing wildcard listener:`, err);
                }
            }
        }
        await Promise.allSettled(tasks);
    }
}
// Global Singleton Instance
exports.eventBus = new EventBus();
