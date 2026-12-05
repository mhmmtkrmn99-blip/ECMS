import type {APIRoute} from 'astro';

export const GET: APIRoute = ({params, cookies, url}) => {
  const language = params.locale;
  if (language !== 'tr' && language !== 'en') return new Response(null, {status: 404});
  const next = url.searchParams.get('next') ?? '/';
  const destination = next.startsWith('/') && !next.startsWith('//') && !/[\\\r\n]/.test(next) ? next : '/';
  const secure = url.protocol === 'https:';
  cookies.set('emdash-locale', language, {path: '/', sameSite: 'lax', secure, maxAge: 31536000});
  const headers = new Headers({Location: destination, 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex'});
  headers.append('Set-Cookie', 'emdash-locale=; Path=/_emdash; Max-Age=0; SameSite=Lax' + (secure ? '; Secure' : ''));
  return new Response(null, {status: 303, headers});
};
