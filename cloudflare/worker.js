import lab from '../server/online-lab.mts';
import { d1Community } from './community.js';

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return lab(request, d1Community(env.DB));
    }
    const referral = url.pathname.match(/^\/r\/([a-z][a-z0-9-]{2,23})$/);
    if (referral) {
      return new Response(null, { status: 302, headers: {
        ...securityHeaders, 'Cache-Control': 'no-store',
        Location: `/community.html?ref=${encodeURIComponent(referral[1])}`,
      } });
    }
    if (url.pathname === '/profile') url.pathname = '/lab.html';
    if (url.pathname === '/') url.pathname = '/index.html';
    // ASSETS is built exclusively from public/, with the build-time flag scan.
    const response = await env.ASSETS.fetch(new Request(url, request));
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
    headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
    return new Response(response.body, { status: response.status, headers });
  },
};
