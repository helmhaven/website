// Hands what the browser asks for by itself (posters, icons) to the page's own demo server.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith("/api/")) return;
  event.respondWith((async () => {
    // Helmhaven fetches icons once from an icon library. Here they come from the demo's own files.
    const icon = /\/icons\/dashboard-icons(?::|%3A)([a-z]+)$/iu.exec(url.pathname)?.[1];
    if (icon) {
      const own = await fetch(`./assets/services/${icon}.${["bazarr", "prowlarr", "proxmox"].includes(icon) ? "png" : "svg"}`).catch(() => null);
      if (own?.ok) return own;
    }
    const page = event.clientId && await self.clients.get(event.clientId);
    if (!page) return new Response(null, { status: 503 });
    const { port1, port2 } = new MessageChannel();
    return new Promise((resolve) => {
      const late = setTimeout(() => resolve(new Response(null, { status: 504 })), 20_000);
      port1.onmessage = ({ data }) => {
        clearTimeout(late);
        resolve(new Response([204, 205, 304].includes(data.status) ? null : data.body, { status: data.status, headers: data.headers }));
      };
      page.postMessage({ type: "demo-ask", url: url.pathname + url.search }, [port2]);
    });
  })());
});
