import { EventEmitter } from 'node:events'

/** In-process event bus. Feeds the SSE stream (/api/v1/events). Swap for Redis pub/sub when running >1 API instance. */
export const bus = new EventEmitter()
bus.setMaxListeners(0)
export type BusEvent = { orgId: string | null; userId?: string; type: string; data: unknown }
export const emit = (e: BusEvent) => bus.emit('event', e)
