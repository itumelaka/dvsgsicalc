// Real round-trip time to the GSI server. Browsers do not expose the phone's own signal bars.
export function signalLevel(ms) {
  if (ms == null) return { bars: 0, label: 'Tiada sambungan' };
  if (ms < 250) return { bars: 4, label: 'Laju' };
  if (ms < 600) return { bars: 3, label: 'Baik' };
  if (ms < 1500) return { bars: 2, label: 'Perlahan' };
  return { bars: 1, label: 'Lemah' };
}

async function ping(url) {
  const start = performance.now();
  const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(8000) });
  await response.text();
  return performance.now() - start;
}

// Best of two: the first request also pays for opening the connection, and one lost packet is not an outage.
export async function measure(url, online = navigator.onLine) {
  if (!online) return null;
  const times = [];
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try { times.push(await ping(url)); } catch { /* counted as no answer */ }
  }
  return times.length ? Math.round(Math.min(...times)) : null;
}
