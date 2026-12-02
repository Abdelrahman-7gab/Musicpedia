// Short-lived lyrics session tokens: an HMAC-signed payload bound to the caller's origin, IP and
// User-Agent, so a token copied out of the browser is useless elsewhere and expires quickly.

export const SESSION_TTL_SECONDS = 60 * 10;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const toBase64Url = (bytes) => {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
};

const fromBase64Url = (value) => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const binary = atob(`${normalized}${padding}`);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

const importKey = (secret) =>
  crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);

const sha256 = async (value) =>
  toBase64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))));

const clientIp = (request) => request.headers.get('CF-Connecting-IP') ?? '';
const userAgent = (request) => request.headers.get('User-Agent') ?? '';

export const createSessionToken = async (request, secret, origin) => {
  const payload = {
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    origin,
    ip: await sha256(clientIp(request)),
    ua: await sha256(userAgent(request)),
  };
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await importKey(secret);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(encodedPayload));
  return `${encodedPayload}.${toBase64Url(new Uint8Array(signature))}`;
};

export const verifySessionToken = async (token, request, secret, origin) => {
  if (!token || !secret || token.length > 1024) return false;

  try {
    const [encodedPayload, signature, extra] = token.split('.');
    if (!encodedPayload || !signature || extra !== undefined) return false;

    const key = await importKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64Url(signature),
      encoder.encode(encodedPayload),
    );
    if (!valid) return false;

    const payload = JSON.parse(decoder.decode(fromBase64Url(encodedPayload)));
    return (
      typeof payload.exp === 'number' &&
      payload.exp > Math.floor(Date.now() / 1000) &&
      payload.origin === origin &&
      payload.ip === (await sha256(clientIp(request))) &&
      payload.ua === (await sha256(userAgent(request)))
    );
  } catch {
    return false;
  }
};

export const bearerToken = (request) =>
  (request.headers.get('Authorization') ?? '').match(/^Bearer\s+(\S+)$/i)?.[1] ?? null;
