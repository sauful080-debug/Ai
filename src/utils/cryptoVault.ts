import { EncryptedEnvelope, SanctuaryData } from '../types/sanctuary';

const VAULT_STORAGE_KEY = 'nirala_encrypted_vault_v1';
const DEVICE_KEY_STORAGE_KEY = 'nirala_device_key_jwk_v1';
const PBKDF2_ITERATIONS = 150000;

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

async function getOrCreateDeviceKey(): Promise<CryptoKey> {
  const existing = localStorage.getItem(DEVICE_KEY_STORAGE_KEY);
  if (existing) {
    try {
      const jwk = JSON.parse(existing) as JsonWebKey;
      return await crypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );
    } catch {
      // Regenerate if corrupted
    }
  }

  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
  const exported = await crypto.subtle.exportKey('jwk', key);
  localStorage.setItem(DEVICE_KEY_STORAGE_KEY, JSON.stringify(exported));
  return key;
}

async function derivePassphraseKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export function getRawVaultEnvelope(): EncryptedEnvelope | null {
  const raw = localStorage.getItem(VAULT_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as EncryptedEnvelope;
  } catch {
    return null;
  }
}

export function getVaultMode(): 'device' | 'passphrase' {
  const env = getRawVaultEnvelope();
  return env?.mode ?? 'device';
}

export async function saveEncryptedVault(
  data: SanctuaryData,
  passphrase?: string
): Promise<EncryptedEnvelope> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(data));

  let key: CryptoKey;
  let mode: 'device' | 'passphrase' = 'device';
  let kdf: 'PBKDF2-SHA256' | 'RAW-256' = 'RAW-256';
  let saltB64: string | undefined;

  if (passphrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    key = await derivePassphraseKey(passphrase, salt);
    mode = 'passphrase';
    kdf = 'PBKDF2-SHA256';
    saltB64 = toBase64(salt);
    // Remove unguarded device key when user upgrades to passphrase protection
    localStorage.removeItem(DEVICE_KEY_STORAGE_KEY);
  } else {
    key = await getOrCreateDeviceKey();
  }

  const encryptedBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    key,
    encoded
  );

  const envelope: EncryptedEnvelope = {
    version: 1,
    mode,
    algorithm: 'AES-GCM-256',
    kdf,
    iterations: mode === 'passphrase' ? PBKDF2_ITERATIONS : undefined,
    salt: saltB64,
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(encryptedBuf)),
    updatedAt: Date.now(),
  };

  localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(envelope));
  return envelope;
}

export async function loadEncryptedVault(passphrase?: string): Promise<{
  status: 'empty' | 'unlocked' | 'locked' | 'error';
  data?: SanctuaryData;
  envelope?: EncryptedEnvelope;
}> {
  const envelope = getRawVaultEnvelope();
  if (!envelope) {
    return { status: 'empty' };
  }

  if (envelope.mode === 'passphrase' && !passphrase) {
    return { status: 'locked', envelope };
  }

  try {
    let key: CryptoKey;
    if (envelope.mode === 'passphrase') {
      if (!passphrase || !envelope.salt) {
        return { status: 'locked', envelope };
      }
      key = await derivePassphraseKey(passphrase, fromBase64(envelope.salt));
    } else {
      key = await getOrCreateDeviceKey();
    }

    const decryptedBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(fromBase64(envelope.iv)) },
      key,
      toArrayBuffer(fromBase64(envelope.ciphertext))
    );

    const json = new TextDecoder().decode(decryptedBuf);
    const data = JSON.parse(json) as SanctuaryData;
    return { status: 'unlocked', data, envelope };
  } catch {
    return { status: envelope.mode === 'passphrase' ? 'locked' : 'error', envelope };
  }
}

export function wipeAllVaultData(): void {
  localStorage.removeItem(VAULT_STORAGE_KEY);
  localStorage.removeItem(DEVICE_KEY_STORAGE_KEY);
}
