import crypto from "node:crypto";

const QR_SECRET =
  process.env.QR_SECRET ||
  process.env.SESSION_SECRET ||
  "table-secret-tamper-proof-qr-key-2026-production";

// Derive 32-byte AES key and 32-byte HMAC key from secret
const AES_KEY = crypto.createHash("sha256").update(QR_SECRET + "::enc").digest();
const HMAC_KEY = crypto.createHash("sha256").update(QR_SECRET + "::auth").digest();

export type QrDecodeResult = {
  valid: boolean;
  restaurantId?: string;
  table?: string;
  reason?: "missing" | "tampered" | "not_encoded";
};

/**
 * Encodes a restaurant ID (and optional table) into a tamper-proof, opaque QR slug.
 * The output is deterministic so a printed QR code never breaks or expires.
 * Format: q_<base64url(iv(16) + ciphertext + hmac(8))>
 */
export function encodeQrSlug(restaurantId: string, table?: string): string {
  if (!restaurantId || typeof restaurantId !== "string") return "";
  const cleanRest = restaurantId.trim().toLowerCase();
  const payload = table ? `${cleanRest}#${table.trim()}` : cleanRest;

  // Deterministic IV based on HMAC of payload, so table QR stickers remain permanent
  const iv = crypto.createHmac("sha256", HMAC_KEY).update("iv::" + payload).digest().subarray(0, 16);

  const cipher = crypto.createCipheriv("aes-256-cbc", AES_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(payload, "utf8"), cipher.final()]);

  // Calculate 8-byte HMAC tag over iv + encrypted
  const tag = crypto.createHmac("sha256", HMAC_KEY).update(Buffer.concat([iv, encrypted])).digest().subarray(0, 8);

  const combined = Buffer.concat([iv, encrypted, tag]);
  return "q_" + combined.toString("base64url");
}

/**
 * Decodes and cryptographically verifies an incoming QR slug.
 * If the user has changed even one character in the address bar,
 * the HMAC tag check fails immediately and returns { valid: false, reason: "tampered" }.
 */
export function decodeQrSlug(slug: string): QrDecodeResult {
  if (!slug || typeof slug !== "string") {
    return { valid: false, reason: "missing" };
  }

  const clean = slug.trim();
  if (!clean.startsWith("q_")) {
    return { valid: false, reason: "not_encoded" };
  }

  try {
    const rawB64 = clean.slice(2);
    const combined = Buffer.from(rawB64, "base64url");
    if (combined.length < 16 + 16 + 8) {
      return { valid: false, reason: "tampered" };
    }

    const iv = combined.subarray(0, 16);
    const tag = combined.subarray(combined.length - 8);
    const encrypted = combined.subarray(16, combined.length - 8);

    // Verify HMAC tag in constant time
    const expectedTag = crypto.createHmac("sha256", HMAC_KEY).update(Buffer.concat([iv, encrypted])).digest().subarray(0, 8);
    if (!crypto.timingSafeEqual(tag, expectedTag)) {
      return { valid: false, reason: "tampered" };
    }

    const decipher = crypto.createDecipheriv("aes-256-cbc", AES_KEY, iv);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");

    const parts = decrypted.split("#");
    const restaurantId = parts[0]?.trim();
    const table = parts[1]?.trim();

    if (!restaurantId) return { valid: false, reason: "tampered" };

    return { valid: true, restaurantId, table: table || undefined };
  } catch {
    return { valid: false, reason: "tampered" };
  }
}
