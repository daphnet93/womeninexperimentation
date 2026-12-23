// Used by scripts/sync-speakers.mjs to hide website links that no longer work.

/**
 * Is this website gone for good? Only clear signs count: the domain no longer exists, nothing answers,
 * the certificate is broken (browsers show a warning page), or the page is "not found" (404 or 410).
 * Anything else (blocked bots, rate limits, a slow or briefly broken server) keeps the link.
 */
export async function websiteIsDead(url) {
  const deadCodes = ['ENOTFOUND', 'ECONNREFUSED', 'CERT_HAS_EXPIRED', 'ERR_TLS_CERT_ALTNAME_INVALID', 'DEPTH_ZERO_SELF_SIGNED_CERT', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE'];
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(15000),
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; link check)', accept: 'text/html,*/*' },
      });
      res.body?.cancel().catch(() => {});
      return res.status === 404 || res.status === 410 ? `not found (${res.status})` : false;
    } catch (err) {
      const code = err?.cause?.code ?? err?.code;
      if (deadCodes.includes(code)) {
        if (attempt === 1) return code === 'ENOTFOUND' ? 'domain gone' : code === 'ECONNREFUSED' ? 'no server' : 'broken certificate';
      } else {
        return false; // a timeout or anything unclear: keep the link
      }
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  return false;
}
