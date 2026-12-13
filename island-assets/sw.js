// Never cache player data, the sign-in flow, scripts, or a stale game version.
self.addEventListener('fetch', (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (
    req.mode !== 'navigate' ||
    url.origin !== self.location.origin ||
    url.pathname !== '/' ||
    req.method !== 'GET'
  )
    return;
  event.respondWith(
    fetch(req).catch(
      () =>
        new Response(
          `<!doctype html>
 <html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Hatchvale • Offline</title>
 <style>body{background:linear-gradient(#91defe,#a6f5ed);min-height:100svh;display:grid;place-items:center;color:#34214b;font:600 18px system-ui;text-align:center;margin:0}main{max-width:26em;padding:1em}a{display:inline-block;background:#ffda65;border:3px solid;border-radius:30px;color:inherit;text-decoration:none;padding:.55em 1.5em;box-shadow:0 4px 0}</style>
 <main><h1>Hatchvale</h1><p>You're offline. Reconnect to check the last save on your island.</p><a href="/">Reconnect</a></main></html>`,
          { headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-store' } },
        ),
    ),
  );
});
