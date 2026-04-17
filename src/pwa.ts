export function registerPwaServiceWorker(): void {
  if (!import.meta.env.PROD || !window.isSecureContext || !("serviceWorker" in navigator)) {
    return;
  }

  const basePath = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

  void navigator.serviceWorker.register(`${basePath}sw.js`, {
    scope: basePath,
    updateViaCache: "none",
  });
}
