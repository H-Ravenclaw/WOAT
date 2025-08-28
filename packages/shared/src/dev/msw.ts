/**
 * Start MSW worker if VITE_ENABLE_MSW === 'true'.
 * The caller provides a function that returns `{ worker }` via dynamic import.
 */
export async function enableMswIfNeeded(
  start: () => Promise<{ worker: { start: (opts: any) => any } }>,
  workerUrl: string = '/mockServiceWorker.js'
) {
  try {
    if ((import.meta as any).env.VITE_ENABLE_MSW === 'true') {
      const { worker } = await start()
      await worker.start({
        onUnhandledRequest: 'bypass',
        serviceWorker: { url: workerUrl },
      })
    }
  } catch (e) {
    // noop in production or when msw is not present
  }
}
