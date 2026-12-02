/**
 * Ultra-Low-Latency Stream Preloader & Pre-warming Engine
 * Keeps streaming CDN TLS sockets warm for instant (< 500ms) episode loading
 * without triggering rate limits or competing with active video bandwidth.
 */

/**
 * Preconnect and prefetch DNS for high-speed streaming CDNs
 */
export function prewarmCdnConnection() {
  if (typeof document === 'undefined') return;

  const origins = [
    'https://www.animeembed.com',
  ];

  origins.forEach((origin) => {
    if (document.querySelector(`link[rel="preconnect"][href="${origin}"]`)) return;

    // Navigation / Document preconnect
    const pc1 = document.createElement('link');
    pc1.rel = 'preconnect';
    pc1.href = origin;
    document.head.appendChild(pc1);

    // CORS preconnect (for HLS media segments)
    const pc2 = document.createElement('link');
    pc2.rel = 'preconnect';
    pc2.href = origin;
    pc2.crossOrigin = 'anonymous';
    document.head.appendChild(pc2);

    // DNS prefetch fallback
    const dns = document.createElement('link');
    dns.rel = 'dns-prefetch';
    dns.href = origin;
    document.head.appendChild(dns);
  });
}

/**
 * Derive embed URL for a given anime, episode, and server
 */
export function buildEmbedUrl(animeId, epNum = 1, serverId = 'server-1', startTime = 0, autoplay = true) {
  if (!animeId) return '';
  const num = Math.max(1, Number(epNum) || 1);
  const startSec = Math.floor(Number(startTime) || 0);
  const startParam = startSec > 3 ? `&start=${startSec}` : '';

  let track = 'sub';
  let server = '1';

  if (serverId === 'server-2') {
    track = 'sub';
    server = '2';
  } else if (serverId === 'server-3') {
    track = 'dub';
    server = '1';
  } else if (serverId === 'server-4') {
    track = 'dub';
    server = '2';
  }

  let volParam = '';
  try {
    const savedVol = typeof localStorage !== 'undefined' ? localStorage.getItem('exotic_volume') : null;
    if (savedVol !== null && Number.isFinite(parseFloat(savedVol))) {
      volParam = `&volume=${Math.round(Math.max(0, Math.min(1, parseFloat(savedVol))) * 100)}`;
    }
    const savedMuted = typeof localStorage !== 'undefined' ? localStorage.getItem('exotic_muted') : null;
    if (savedMuted === 'true') {
      volParam += '&muted=1';
    }
  } catch (_) {}

  const autoPlayParam = autoplay ? 'autoPlay=1' : 'autoPlay=0&muted=1';
  return `https://www.animeembed.com/embed/ani/${animeId}/${num}?track=${track}&server=${server}&${autoPlayParam}&accent=ffffff&hide=next,title${volParam}${startParam}`;
}

/**
 * Derive silent standby embed URL for background pre-buffering
 */
export function buildStandbyEmbedUrl(animeId, epNum = 1, serverId = 'server-1') {
  return buildEmbedUrl(animeId, epNum, serverId, 0, false);
}

/**
 * Speculatively pre-warm CDN connection when hovering anime cards or on Details page.
 * Keeps TCP/TLS connection hot without wasting HTTP requests or rate-limit quota.
 */
export function prewarmAnimeStream() {
  prewarmCdnConnection();
}

/**
 * Determine if network conditions allow safe background pre-buffering
 * without starving the active video stream of bandwidth.
 */
export function shouldPrebufferNext() {
  if (typeof navigator === 'undefined') return true;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return true;
  if (conn.saveData) return false;
  if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') return false;
  return true;
}
