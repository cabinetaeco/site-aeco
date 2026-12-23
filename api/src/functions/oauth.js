// Connexion GitHub pour l'espace d'administration (Decap CMS).
// /api/auth     → redirige vers GitHub pour autoriser l'accès au dépôt
// /api/callback → échange le code contre un jeton et le transmet à la fenêtre de l'admin
// Variables d'application Azure requises : GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
const { app } = require('@azure/functions');
const crypto = require('node:crypto');

const html = (body) => ({
  status: 200,
  headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  body,
});

const origin = (request) => {
  const u = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') || u.host;
  return `https://${host}`;
};

app.http('auth', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'auth',
  handler: async (request) => {
    const clientId = process.env.GITHUB_CLIENT_ID;
    if (!clientId) return html('<p>GITHUB_CLIENT_ID manquant dans la configuration Azure.</p>');
    const state = crypto.randomBytes(16).toString('hex');
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: `${origin(request)}/api/callback`,
      scope: request.query.get('scope') || 'repo',
      state,
    });
    return {
      status: 302,
      headers: {
        Location: `https://github.com/login/oauth/authorize?${params}`,
        'Set-Cookie': `decap_oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      },
    };
  },
});

app.http('callback', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'callback',
  handler: async (request) => {
    const code = request.query.get('code');
    const state = request.query.get('state');
    const cookie = (request.headers.get('cookie') || '').match(/decap_oauth_state=([a-f0-9]+)/);
    let message;
    if (!code || !state || !cookie || cookie[1] !== state) {
      message = `authorization:github:error:${JSON.stringify({ message: 'Requête de connexion invalide ou expirée.' })}`;
    } else {
      const res = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
        }),
      });
      const data = await res.json();
      message = data.access_token
        ? `authorization:github:success:${JSON.stringify({ token: data.access_token, provider: 'github' })}`
        : `authorization:github:error:${JSON.stringify({ message: data.error_description || 'Échec de la connexion GitHub.' })}`;
    }
    const target = JSON.stringify(origin(request));
    // Protocole Decap : la fenêtre s'annonce, puis envoie le résultat à l'admin de la même origine.
    return html(`<!doctype html><meta charset="utf-8"><p>Connexion en cours…</p><script>
      (function () {
        var target = ${target};
        function receive(e) {
          if (e.origin !== target) return;
          window.opener.postMessage(${JSON.stringify(message)}, target);
          window.removeEventListener('message', receive);
          setTimeout(function () { window.close(); }, 200);
        }
        window.addEventListener('message', receive);
        window.opener.postMessage('authorizing:github', target);
      })();
    </script>`);
  },
});
