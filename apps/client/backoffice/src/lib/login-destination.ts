const destination =
  /^\/(?:dashboard|modules|profile|search|accounts(?:\/[\w-]+)?|contact-submissions(?:\/[\w-]+)?|dynamic-pages(?:\/[\w-]+)?)\/?$/;

/** Only route within the current localized backoffice, even after URL normalization. */
export function loginDestination(callback: string | null, locale: string): string {
  const fallback = `/${locale}/dashboard`;
  if (!callback?.startsWith('/') || callback.startsWith('//') || callback.includes('\\'))
    return fallback;
  try {
    const url = new URL(callback, 'https://backoffice.invalid');
    const path = url.pathname.startsWith(`/${locale}/`)
      ? url.pathname.slice(locale.length + 1)
      : url.pathname;
    return destination.test(path) ? `/${locale}${path}${url.search}${url.hash}` : fallback;
  } catch {
    return fallback;
  }
}
