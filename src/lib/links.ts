const TRACKERS = /^(utm_\w+|fbclid|gclid|gbraid|wbraid|dclid|msclkid|yclid|twclid|ttclid|igshid|igsh|mc_cid|mc_eid|_ga|_gl|_hsenc|_hsmi|vero_id|oly_enc_id|oly_anon_id|ref_src|ref_url|spm|scm|si|cmpid|s_cid|mkt_tok|trk|trkinfo)$/i;

/** Removes the parts of a link that only exist to follow people around. */
export function cleanLink(link: string): string {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return link;
  }
  for (const key of [...url.searchParams.keys()]) if (TRACKERS.test(key)) url.searchParams.delete(key);
  if (/(^|\.)amazon\./.test(url.hostname)) {
    const product = /\/(?:dp|gp\/product)\/([A-Z0-9]{10})/.exec(url.pathname);
    if (product) return `${url.origin}/dp/${product[1]}`;
  }
  return url.href;
}
