// Redirects and crawler headers live in code so they survive every publish.
const OLD = {
  '/': '/ar/',
  '/ar': '/ar/',
  '/founder': '/en/founder/',
  '/founder-ar': '/ar/founder/',
  '/privacy': '/en/privacy/',
  '/privacy-ar': '/ar/privacy/',
  '/terms': '/en/terms/',
  '/terms-ar': '/ar/terms/',
};
const TYPES = { '/llms.txt': 'text/plain; charset=utf-8', '/robots.txt': 'text/plain; charset=utf-8', '/sitemap.xml': 'application/xml; charset=utf-8' };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const to = OLD[url.pathname];
    if (to && (request.method === 'GET' || request.method === 'HEAD')) {
      return new Response(null, { status: 301, headers: { location: 'https://koura.top' + to + url.search, 'cache-control': 'public, max-age=3600' } });
    }
    const res = await env.ASSETS.fetch(request);
    const t = TYPES[url.pathname];
    if (t) {
      const h = new Headers(res.headers);
      h.set('content-type', t);
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    if (url.pathname === '/admin' || url.pathname.indexOf('/admin/') === 0) {
      const h = new Headers(res.headers);
      h.set('x-robots-tag', 'noindex, nofollow');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    return res;
  },
};
