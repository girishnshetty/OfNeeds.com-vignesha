const driveHosts = new Set(['drive.google.com', 'drive.usercontent.google.com']);
const fileTypes = new Set(['application/pdf', 'application/octet-stream']);
const unindexed = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };

export async function publicCataloguePdf(source: string, range: string | undefined, signal: AbortSignal) {
 const unavailable = () => new Response('Public catalogue PDF unavailable. Open the original link or request a copy.', {
  status: 502, headers: unindexed
 });
 try {
  let url = new URL(source);
  for (let redirects = 0; redirects <= 3; redirects++) {
   if (url.protocol !== 'https:' || !driveHosts.has(url.hostname) || url.username || url.password || url.port) return unavailable();
   const deadline = new AbortController();
   const timer = setTimeout(() => deadline.abort(), 12000);
   let response: Response;
   try {
    response = await fetch(url, {
     headers: range ? { Range: range, 'Accept-Encoding': 'identity' } : { 'Accept-Encoding': 'identity' },
     redirect: 'manual',
     signal: AbortSignal.any([signal, deadline.signal])
    });
   } finally {
    clearTimeout(timer);
   }

   if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location');
    await response.body?.cancel();
    if (!location) return unavailable();
    url = new URL(location, url);
    continue;
   }

   const headers = new Headers(unindexed);
   const receivedRange = response.headers.get('content-range');
   if (response.status === 416) {
    if (receivedRange) headers.set('Content-Range', receivedRange);
    await response.body?.cancel();
    return new Response(null, { status: 416, headers });
   }
   const type = response.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() ?? '';
   if (![200, 206].includes(response.status) || !fileTypes.has(type) ||
       (response.status === 206 && !receivedRange)) {
    await response.body?.cancel();
    return unavailable();
   }
   headers.set('Content-Type', 'application/pdf');
   headers.set('Content-Disposition', 'inline');
   headers.set('X-Content-Type-Options', 'nosniff');
   for (const key of ['content-range', 'accept-ranges']) {
    const value = response.headers.get(key);
    if (value) headers.set(key, value);
   }
   const length = response.headers.get('content-length');
   if (length && !response.headers.get('content-encoding')) headers.set('Content-Length', length);
   return new Response(response.body, { status: response.status, headers });
  }
 } catch {
  return unavailable();
 }
 return unavailable();
}
