// Starts the demo: Helmhaven's own server runs in a worker beside the page, and every request
// the page makes goes to it instead of the internet. Closing or reloading the page throws it away.
const policy = globalThis.trustedTypes?.createPolicy("demo-start", { createScriptURL: (url) => url });
const script = (url) => policy?.createScriptURL(url) ?? url;
const strip = document.querySelector("#demo-strip");
const say = (words) => { strip.querySelector("span").textContent = words; };

const server = new Worker(script("./server.js"));
const started = new Promise((resolve, reject) => {
  server.addEventListener("message", ({ data }) => {
    if (data?.type === "ready") resolve();
    else if (data?.type === "failed") reject(new Error(data.message));
    else if (data?.type === "signed-out") say("Sign in with demo and demo.");
    else if (data?.type === "signed-in") say(strip.dataset.says);
  });
  server.addEventListener("error", (event) => reject(new Error(event.message || "It didn't start.")));
});
started.catch((error) => {
  console.error(error);
  say("The demo couldn't start in this browser.");
});

function ask(message, port) {
  server.postMessage({ ...message, page: location.origin }, message.body ? [port, message.body] : [port]);
}

const outside = globalThis.fetch.bind(globalThis);
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" ? input : input.url ?? input, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) return outside(input, init);
  const request = new Request(url, { method: init?.method, headers: init?.headers, body: init?.body });
  const body = init?.body === undefined || init.body === null ? null : await request.arrayBuffer();
  await started;
  init?.signal?.throwIfAborted();
  const { port1, port2 } = new MessageChannel();
  return new Promise((resolve, reject) => {
    init?.signal?.addEventListener("abort", () => { port1.close(); reject(init.signal.reason); }, { once: true });
    port1.onmessage = ({ data }) => {
      port1.close();
      resolve(new Response([204, 205, 304].includes(data.status) ? null : data.body, { status: data.status, headers: data.headers }));
    };
    ask({ method: request.method, url: url.pathname + url.search, headers: Object.fromEntries(request.headers), body }, port2);
  });
};

// Posters and icons are asked for by the browser itself, so those come through sw.js.
navigator.serviceWorker?.addEventListener("message", ({ data, ports }) => {
  if (data?.type === "demo-ask") started.then(() => ask({ method: "GET", url: data.url, headers: {}, body: null }, ports[0]), () => {});
});
navigator.serviceWorker?.startMessages();

document.querySelector("#demo-over").addEventListener("click", () => location.reload());

// Links to the made-up services have nowhere to go.
const note = document.querySelector("#demo-note");
let hide;
document.addEventListener("click", (event) => {
  const link = event.target.closest?.("a[href]");
  if (!link || !/\.test$|^(?:10|192\.168)\./u.test(link.hostname)) return;
  event.preventDefault();
  note.hidden = false;
  clearTimeout(hide);
  hide = setTimeout(() => { note.hidden = true; }, 3500);
}, true);

// Everything at a glance first, unless the link asked for a page.
if (!location.hash) history.replaceState(null, "", "#/system");

async function ready() {
  if (!navigator.serviceWorker || navigator.serviceWorker.controller) return;
  const taken = new Promise((resolve) => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
  await navigator.serviceWorker.register(script("./sw.js?own"));
  await taken;
}
// Without it only the posters are missing, so it never holds the demo up for long.
await Promise.race([ready().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
await import("./src/app-v5.js");
