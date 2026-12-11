type MiddlewareContext = {
  request: Request;
  next: () => Promise<Response>;
};

export const onRequest = async (context: MiddlewareContext): Promise<Response> => {
  const url = new URL(context.request.url);
  const hostname = url.hostname.toLowerCase();

  const isWww = hostname === 'www.solarcalculatorindia.com';
  const pathname = url.pathname;
  const isApiOrInternal =
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_astro/') ||
    pathname.startsWith('/cdn-cgi/');
  const hasFileExtension = /\/[^/]+\.[a-z0-9]+$/i.test(pathname);
  const needsTrailingSlash =
    !isApiOrInternal &&
    !hasFileExtension &&
    pathname !== '/' &&
    !pathname.endsWith('/');

  if (isWww || needsTrailingSlash) {
    url.protocol = 'https:';
    url.hostname = 'solarcalculatorindia.com';
    if (needsTrailingSlash) {
      url.pathname = `${pathname}/`;
    }
    return Response.redirect(url.toString(), 301);
  }

  return context.next();
};
