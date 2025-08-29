/**
 * Start MSW worker if VITE_ENABLE_MSW === 'true'.
 * The caller provides a function that returns `{ worker }` via dynamic import.
 */
export async function enableMswIfNeeded(
  start: () => Promise<{ worker: { start: (opts: any) => any } }>,
  workerUrl: string = '/mockServiceWorker.js'
) {
  try {
    const enabled = (import.meta as any).env?.VITE_ENABLE_MSW === 'true'
    if (enabled) {
      const { worker } = await start()
      await worker.start({
        onUnhandledRequest: 'bypass',
        serviceWorker: { url: workerUrl },
      })
    } else if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      // If MSW was enabled previously, unregister any existing mockServiceWorker
      try {
        const controllerUrl = navigator.serviceWorker.controller?.scriptURL || ''
        // Try direct getRegistration by workerUrl first (more reliable)
        const reg = await navigator.serviceWorker.getRegistration(workerUrl).catch(() => undefined)
        if (reg) {
          await reg.unregister().catch(() => { /* ignore unregister error */ })
          try { window.location.reload() } catch (_e) { /* ignore reload error */ }
          return
        }
        // Fallback: scan all registrations and remove ones with msw script URL
        const regs = await navigator.serviceWorker.getRegistrations()
        const mswRegs = regs.filter((r) => {
          const scriptURL = (r as any)?.active?.scriptURL || (r as any)?.installing?.scriptURL || (r as any)?.waiting?.scriptURL || ''
          return (
            (typeof scriptURL === 'string' && scriptURL.includes('mockServiceWorker.js')) ||
            (typeof controllerUrl === 'string' && controllerUrl.includes('mockServiceWorker.js'))
          )
        })
        if (mswRegs.length) {
          await Promise.all(mswRegs.map((r) => r.unregister().catch(() => { /* ignore unregister error */ })))
          try { window.location.reload() } catch (_e) { /* ignore reload error */ }
        }
      } catch (_e) { /* ignore service worker cleanup errors */ }
    }
  } catch (e) {
    // noop in production or when msw is not present
  }
}
