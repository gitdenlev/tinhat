const E2EE_PREFIX = 'e2ee:v1:';
const E2EE_PASSWORD_PREFIX = 'e2ee:v2:';
const IV_BYTE_LENGTH = 12;   // 96-bit IV recommended by NIST SP 800-38D for AES-GCM
const KEY_BYTE_LENGTH = 32;  // 256-bit AES key
const SALT_BYTE_LENGTH = 16; // 128-bit PBKDF2 salt
const PBKDF2_ITERATIONS = 210000;

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlToBytes(b64url) {
  const padded = b64url
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(b64url.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function isEncryptedPayload(payload) {
  return (
    typeof payload === 'string' &&
    (payload.startsWith(E2EE_PREFIX) || payload.startsWith(E2EE_PASSWORD_PREFIX))
  );
}

export function isPasswordProtectedPayload(payload) {
  return typeof payload === 'string' && payload.startsWith(E2EE_PASSWORD_PREFIX);
}

export function hasValidDecryptionKey(keyB64) {
  const cleanKey = (keyB64 || '').replace(/^#/, '').trim();
  if (!cleanKey) return false;
  try {
    return base64UrlToBytes(cleanKey).length === KEY_BYTE_LENGTH;
  } catch (_) {
    return false;
  }
}

async function derivePasswordKey(rawKey, password, salt, usages) {
  const pwBytes = new TextEncoder().encode(password);
  const combined = new Uint8Array(rawKey.length + pwBytes.length);
  combined.set(rawKey, 0);
  combined.set(pwBytes, rawKey.length);

  const baseKey = await crypto.subtle.importKey(
    'raw',
    combined,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    usages
  );
}

/**
 * Encrypts plaintext on the client using AES-256-GCM.
 * When `password` is provided, derives the encryption key from both the random
 * URL fragment key and the password using PBKDF2-SHA256 (`e2ee:v2:`).
 * Returns { payload, key } where `key` is placed only in the URL #fragment (never sent to server).
 */
export async function encryptSecretClient(plaintext, password = '') {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Your browser cannot lock messages on this connection. Please use a secure (https://) link.');
  }

  if (password && password.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }

  const rawKey = crypto.getRandomValues(new Uint8Array(KEY_BYTE_LENGTH));
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTE_LENGTH));
  const encoded = new TextEncoder().encode(plaintext);
  const keyB64 = bytesToBase64Url(rawKey);
  const ivB64 = bytesToBase64Url(iv);

  if (password) {
    const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTE_LENGTH));
    const cryptoKey = await derivePasswordKey(rawKey, password, salt, ['encrypt']);
    const cipherBuffer = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      encoded
    );
    const saltB64 = bytesToBase64Url(salt);
    const ctB64 = bytesToBase64Url(new Uint8Array(cipherBuffer));
    return {
      payload: `${E2EE_PASSWORD_PREFIX}${saltB64}.${ivB64}.${ctB64}`,
      key: keyB64
    };
  }

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    rawKey,
    { name: 'AES-GCM' },
    false,
    ['encrypt']
  );

  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    cryptoKey,
    encoded
  );

  const ctB64 = bytesToBase64Url(new Uint8Array(cipherBuffer));

  return {
    payload: `${E2EE_PREFIX}${ivB64}.${ctB64}`,
    key: keyB64
  };
}

/**
 * Decrypts an `e2ee:v1:<iv>.<ciphertext>` or `e2ee:v2:<salt>.<iv>.<ciphertext>` payload
 * using the Base64URL key from the URL #fragment (and optional password for v2).
 * Plaintext secrets created directly via the REST API (without the E2EE prefix) pass through unchanged.
 */
export async function decryptSecretClient(payload, keyB64, password = '') {
  if (!isEncryptedPayload(payload)) {
    return payload;
  }

  const cleanKey = (keyB64 || '').replace(/^#/, '').trim();
  if (!cleanKey) {
    throw new Error('The unlock key is missing from this link.');
  }

  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Your browser cannot lock messages on this connection. Please use a secure (https://) link.');
  }

  if (isPasswordProtectedPayload(payload)) {
    if (!password) {
      throw new Error('Please enter the password to open this secret.');
    }

    const body = payload.slice(E2EE_PASSWORD_PREFIX.length);
    const parts = body.split('.');
    if (parts.length !== 3) {
      throw new Error('This secret could not be read because the data appears damaged.');
    }

    let salt;
    let iv;
    let ciphertext;
    let rawKey;
    try {
      salt = base64UrlToBytes(parts[0]);
      iv = base64UrlToBytes(parts[1]);
      ciphertext = base64UrlToBytes(parts[2]);
      rawKey = base64UrlToBytes(cleanKey);
    } catch (_) {
      throw new Error('This link looks incomplete or damaged. Please open the full link.');
    }

    if (salt.length !== SALT_BYTE_LENGTH || iv.length !== IV_BYTE_LENGTH || rawKey.length !== KEY_BYTE_LENGTH) {
      throw new Error('This link looks incomplete. Please make sure you copied the entire link.');
    }

    try {
      const cryptoKey = await derivePasswordKey(rawKey, password, salt, ['decrypt']);
      const plainBuffer = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        cryptoKey,
        ciphertext
      );
      return new TextDecoder().decode(plainBuffer);
    } catch (_) {
      throw new Error('Wrong password. Please try again.');
    }
  }

  const body = payload.slice(E2EE_PREFIX.length);
  const dotIdx = body.indexOf('.');
  if (dotIdx <= 0) {
    throw new Error('This secret could not be read because the data appears damaged.');
  }

  let iv;
  let ciphertext;
  let rawKey;
  try {
    iv = base64UrlToBytes(body.slice(0, dotIdx));
    ciphertext = base64UrlToBytes(body.slice(dotIdx + 1));
    rawKey = base64UrlToBytes(cleanKey);
  } catch (_) {
    throw new Error('This link looks incomplete or damaged. Please open the full link.');
  }

  if (iv.length !== IV_BYTE_LENGTH || rawKey.length !== KEY_BYTE_LENGTH) {
    throw new Error('This link looks incomplete. Please make sure you copied the entire link.');
  }

  try {
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      rawKey,
      { name: 'AES-GCM' },
      false,
      ['decrypt']
    );

    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      ciphertext
    );

    return new TextDecoder().decode(plainBuffer);
  } catch (_) {
    throw new Error('Could not unlock this secret. Please make sure you opened the full link.');
  }
}
