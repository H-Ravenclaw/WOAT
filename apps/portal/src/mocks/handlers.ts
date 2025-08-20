import { http, HttpResponse } from 'msw'

// Minimal example handlers for portal
const json = <T,>(data: T, init?: number | ResponseInit) => HttpResponse.json(data as any, init as any)

export const handlers = [
  http.get('/portal/health', async () => json({ ok: true })),
]
