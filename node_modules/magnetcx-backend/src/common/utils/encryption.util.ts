import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'crypto';
import { ConfigService } from '@nestjs/config';

const IV_LENGTH = 16;
const ALGORITHM = 'aes-256-ctr';
const VERSION_PREFIX = 's2:';

function deriveKey(encryptionKey: string): Buffer {
    return createHash('sha256').update(encryptionKey).digest();
}

function deriveKeyLegacy(encryptionKey: string): Buffer {
    return Buffer.from(encryptionKey.padEnd(32, '0').slice(0, 32));
}

/**
 * Encrypts a plaintext string using AES-256-CTR with SHA-256 key derivation.
 * Returns s2:IV:encryptedText format.
 */
export function encrypt(text: string | undefined | null, encryptionKey: string): string {
    if (!text) return '';

    const key = deriveKey(encryptionKey);
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return `${VERSION_PREFIX}${iv.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts a string that was encrypted with the encrypt function.
 * Supports both modern (s2:) and legacy formats.
 */
export function decrypt(text: string | undefined | null, encryptionKey: string): string {
    if (!text) return '';

    const parts = text.split(':');
    if (parts.length < 2) return text;

    let ivHex: string;
    let encryptedHex: string;
    let key: Buffer;

    if (parts.length === 3 && parts[0] === 's2') {
        ivHex = parts[1];
        encryptedHex = parts[2];
        key = deriveKey(encryptionKey);
    } else {
        ivHex = parts[0];
        encryptedHex = parts[1];
        key = deriveKeyLegacy(encryptionKey);
    }

    if (!ivHex || !encryptedHex) return text;

    try {
        const iv = Buffer.from(ivHex, 'hex');
        const encrypted = Buffer.from(encryptedHex, 'hex');
        const decipher = createDecipheriv(ALGORITHM, key, iv);

        let decrypted = decipher.update(encrypted);
        decrypted = Buffer.concat([decrypted, decipher.final()]);

        return decrypted.toString('utf8');
    } catch (error) {
        return text;
    }
}

/**
 * Simple wrapper that uses ConfigService to get the encryption key.
 * Inject ConfigService where needed.
 */
export function getEncryptionKey(config: ConfigService): string {
    const key = config.get<string>('ENCRYPTION_KEY');
    if (!key) {
        throw new Error('ENCRYPTION_KEY environment variable is not set');
    }
    return key;
}
