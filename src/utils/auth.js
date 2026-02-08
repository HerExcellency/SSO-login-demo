// OneScrinID OIDC Configuration
const CONFIG = {
  clientId: '3b603e02-ec8f-475a-9f02-22153aabe3a2',
  // API base URL for BFF endpoints (proxied in dev, direct in prod)
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  redirectUri: `${window.location.origin}/callback`,
  scopes: 'openid profile email',
  // SSO endpoints (for redirects - no CORS issue)
  authorizationEndpoint: 'https://sso.auth.np.onescrinid.com/oauth2/authorize',
  logoutEndpoint: 'https://sso.auth.np.onescrinid.com/oauth2/logout'
};

// Generate random string for PKCE
function generateRandomString(length) {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => charset[byte % charset.length]).join('');
}

// Generate code challenge from verifier (SHA-256)
async function generateCodeChallenge(verifier) {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const base64 = btoa(String.fromCharCode(...new Uint8Array(digest)));
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Generate random state for CSRF protection
function generateState() {
  return generateRandomString(32);
}

// Initiate SSO login
export async function initiateLogin() {
  const codeVerifier = generateRandomString(64);
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  const state = generateState();

  // Store verifier and state for callback
  sessionStorage.setItem('pkce_code_verifier', codeVerifier);
  sessionStorage.setItem('oauth_state', state);

  // Build authorization URL using direct endpoint
  const authUrl = new URL(CONFIG.authorizationEndpoint);
  authUrl.searchParams.set('client_id', CONFIG.clientId);
  authUrl.searchParams.set('redirect_uri', CONFIG.redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', CONFIG.scopes);
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');

  // Redirect to OneScrinID
  window.location.href = authUrl.toString();
}

// Exchange authorization code for tokens (using Auth BFF)
export async function exchangeCodeForTokens(code) {
  const codeVerifier = sessionStorage.getItem('pkce_code_verifier');

  const response = await fetch(`${CONFIG.apiBaseUrl}/v1/auth-bff/token-exchange`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include',
    body: JSON.stringify({
      code: code,
      redirect_uri: CONFIG.redirectUri,
      client_id: CONFIG.clientId,
      code_verifier: codeVerifier,
      caller: 'web'
    })
  });

  // Clean up
  sessionStorage.removeItem('pkce_code_verifier');
  sessionStorage.removeItem('oauth_state');

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('Token exchange error response:', errorBody);
    throw new Error(`Token exchange failed: ${errorBody}`);
  }

  return response.json();
}

// Check current session via BFF
export async function checkSession() {
  try {
    const response = await fetch(`${CONFIG.apiBaseUrl}/v1/auth-bff/session`, {
      credentials: 'include'
    });

    if (response.ok) {
      return response.json();
    }
    return null;
  } catch {
    return null;
  }
}

// Get user info
export async function getUserInfo(accessToken) {
  const response = await fetch(`${CONFIG.apiBaseUrl}/v1/oauth/userinfo`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    throw new Error('Failed to get user info');
  }

  return response.json();
}

// Logout - redirect to SSO logout endpoint
export function logout() {
  sessionStorage.clear();
  localStorage.removeItem('user');

  // Redirect to SSO logout
  const logoutUrl = new URL(CONFIG.logoutEndpoint);
  logoutUrl.searchParams.set('client_id', CONFIG.clientId);
  logoutUrl.searchParams.set('post_logout_redirect_uri', window.location.origin);
  window.location.href = logoutUrl.toString();
}

export { CONFIG };
