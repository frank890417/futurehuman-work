// GA4 事件。gtag 由 <head> 載入（只在正式網站），開發時沒有就安靜略過。
declare global { interface Window { gtag?: (...args: unknown[]) => void } }

export function track(event: string, params: Record<string, string> = {}) {
  window.gtag?.('event', event, params)
}
