// @ts-check

/**
 * Hosts whose embeds understand the `dark` param.
 */
const EMBED_SCHEME_HOSTNAMES = ['www.abc.net.au'];

/**
 * Set a ?dark=true/false param, and apply the color-scheme to the iframe.
 *
 * The scheme comes from the nearest Odyssey `[data-scheme]` wrapper. It is
 * passed on two ways:
 * - `color-scheme` on the iframe. Browsers make iframes transparent only when
 *   the color-scheme on the iframe/iframe contents match.
 * - a `dark=true|false` search param (Datawrapper's convention), because Safari
 *   doesn't pass the iframe's `color-scheme` through to `prefers-color-scheme`.
 *   An existing `dark` param is always overwritten: the CMS adds one to
 *   Datawrapper links based on the page's scheme, which is wrong when the
 *   iframe sits in a block with a different scheme.
 *
 * Only iframes from `EMBED_SCHEME_HOSTNAMES` are changed, unless `force` is set. The scheme is returned either way.
 * @param {HTMLIFrameElement} iframeEl
 * @param {object} [options]
 * @param {boolean} [options.force] Skip the hostname allowlist (for embeds already identified another way)
 * @returns {'light' | 'dark'}
 */
export const applyEmbedScheme = (iframeEl, { force = false } = {}) => {
  const schemeEl = /** @type {HTMLElement | null} */ (iframeEl.closest('[data-scheme]'));
  const scheme = schemeEl?.dataset.scheme === 'dark' ? 'dark' : 'light';

  if (!iframeEl.src) return scheme;

  const url = new URL(iframeEl.src, document.baseURI);
  if (!force && !EMBED_SCHEME_HOSTNAMES.includes(url.hostname)) return scheme;

  iframeEl.style.setProperty('color-scheme', scheme);

  const darkParam = String(scheme === 'dark');
  if (url.searchParams.get('dark') === darkParam) return scheme;

  url.searchParams.set('dark', darkParam);

  // This reloads the iframe, but it should be in the same synchronous run as
  // the rest of Odyssey so there's max 2 iframe loads:
  // 1. Standard article
  // 2. Odyssey takeover
  iframeEl.src = url.toString();

  return scheme;
};
