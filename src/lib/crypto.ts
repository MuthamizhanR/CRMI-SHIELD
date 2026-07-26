export async function getDepartmentKey(department: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  // Simple deterministic key derivation for demo purposes
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode("crmi-secret-" + department.padEnd(16, "0").slice(0, 16)),
    "PBKDF2",
    false,
    ["deriveBits", "deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: enc.encode("crmi-salt"),
      iterations: 1000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptText(text: string, department: string): Promise<string> {
  const key = await getDepartmentKey(department);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(text)
  );

  const encryptedArray = new Uint8Array(encrypted);
  const combined = new Uint8Array(iv.length + encryptedArray.length);
  combined.set(iv);
  combined.set(encryptedArray, iv.length);

  let binary = '';
  const len = combined.byteLength;
  for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(combined[i]);
  }
  return btoa(binary);
}

export async function decryptText(encryptedBase64: string, department: string): Promise<string> {
  try {
    const key = await getDepartmentKey(department);
    const combinedStr = atob(encryptedBase64);
    const combined = new Uint8Array(combinedStr.length);
    for (let i = 0; i < combinedStr.length; i++) {
      combined[i] = combinedStr.charCodeAt(i);
    }
    
    const iv = combined.slice(0, 12);
    const data = combined.slice(12);

    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      data
    );

    const dec = new TextDecoder();
    return dec.decode(decrypted);
  } catch (e) {
    return "[Encrypted Message]";
  }
}
