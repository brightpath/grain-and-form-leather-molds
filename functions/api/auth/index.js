// Cloudflare Pages Function — OAuth step 1: redirect to GitHub authorize.
// NetlifyAuthenticator (used by Decap CMS github backend) opens /api/auth in a
// popup with ?provider=github&site_id=...&scope=... and expects an OAuth dance.

const CLIENT_ID = 'Ov23liRjAww9YyQ5nYfC';
const REDIRECT_URI = 'https://grain-and-form-leather-molds.pages.dev/api/auth/callback';

export function onRequest() {
  const state = crypto.randomUUID();
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', CLIENT_ID);
  url.searchParams.set('redirect_uri', REDIRECT_URI);
  url.searchParams.set('scope', 'repo');
  url.searchParams.set('state', state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: url.toString(),
      'Set-Cookie': `oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}
