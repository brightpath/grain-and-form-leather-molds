// Cloudflare Pages Function — OAuth step 2: exchange code for token, then
// hand the token back to Decap CMS via the NetlifyAuthenticator postMessage
// handshake it expects.

const CLIENT_ID = 'Ov23liRjAww9YyQ5nYfC';

function html(script) {
  return new Response(
    `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Auth</title></head><body>` +
    `<p id="msg">Authorizing…</p><script>${script}</script></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
  );
}

function finish(status, payload) {
  const msg = JSON.stringify(payload);
  // NetlifyAuthenticator listens for these exact message strings.
  const script = `
    (function () {
      function send(target) {
        if (window.opener) window.opener.postMessage('authorization:github:${status}:' + ${JSON.stringify(msg)}, target);
      }
      window.addEventListener('message', function (e) {
        if (e.data === 'authorizing:github' || e.data === 'authorizing') {
          send(e.origin);
          window.removeEventListener('message', arguments.callee);
        }
      }, false);
      if (window.opener) window.opener.postMessage('authorizing:github', '*');
      setTimeout(function () { document.getElementById('msg').textContent = 'Done. You can close this window.'; }, 300);
    })();
  `;
  return html(script);
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  const cookie = request.headers.get('Cookie') || '';
  const stored = cookie.match(/(?:^|;\s*)oauth_state=([^;]+)/);
  const storedState = stored ? stored[1] : null;

  if (error) {
    return finish('error', { message: url.searchParams.get('error_description') || error });
  }
  if (!code || !state || state !== storedState) {
    return finish('error', { message: 'Invalid OAuth state. Please retry login.' });
  }

  const clientSecret = env.GITHUB_CLIENT_SECRET;
  if (!clientSecret) {
    return finish('error', { message: 'GITHUB_CLIENT_SECRET is not configured.' });
  }

  try {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        client_id: CLIENT_ID,
        client_secret: clientSecret,
        code,
        redirect_uri: 'https://grain-and-form-leather-molds.pages.dev/api/auth/callback',
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      return finish('error', { message: data.error_description || data.error || 'Token exchange failed' });
    }
    return finish('success', { token: data.access_token, provider: 'github' });
  } catch (e) {
    return finish('error', { message: String(e) });
  }
}
