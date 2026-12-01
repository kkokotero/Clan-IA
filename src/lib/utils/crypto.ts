const encoder = new TextEncoder();
const decoder = new TextDecoder();

export async function generateKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

export async function encrypt<T>(
  data: T,
  key: CryptoKey
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(JSON.stringify(data))
  );

  const result = new Uint8Array([
    ...iv,
    ...new Uint8Array(encrypted)
  ]);

  return btoa(String.fromCharCode(...result));
}

export async function decrypt<T>(
  encryptedData: string,
  key: CryptoKey
): Promise<T> {
  const bytes = Uint8Array.from(
    atob(encryptedData),
    c => c.charCodeAt(0)
  );

  const iv = bytes.slice(0, 12);
  const ciphertext = bytes.slice(12);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );

  return JSON.parse(decoder.decode(decrypted)) as T;
}