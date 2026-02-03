
// Secure Messaging Utility using Hybrid Encryption (RSA + AES)
// This simulates a PKI infrastructure for demonstration purposes.

// --- 1. Key Generation & Management (Simulated PKI) ---

import { api } from './api';

const KEY_STORAGE_PREFIX = 'medsecure_key_';

interface KeyPair {
    publicKey: JsonWebKey;
    privateKey: JsonWebKey;
}

/**
 * Generates an RSA key pair for a user if one doesn't exist.
 * In a real app, the private key would be stored in a secure enclave or encrypted in local storage,
 * and the public key would be published to the server.
 */
export const getOrCreateUserKeys = async (userId: string): Promise<KeyPair> => {
    const stored = localStorage.getItem(`${KEY_STORAGE_PREFIX}${userId}`);
    if (stored) {
        // Even if stored, ensure server has public key (idempotent-ish)
        // We do this in background to not block
        const keys = JSON.parse(stored);
        api.post('/auth/public-key', { publicKey: JSON.stringify(keys.publicKey) }).catch(() => { });
        return keys;
    }

    // Generate new RSA-OAEP key pair
    const keyPair = await window.crypto.subtle.generateKey(
        {
            name: "RSA-OAEP",
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: "SHA-256",
        },
        true,
        ["encrypt", "decrypt"]
    );

    // Export keys to JSON for storage
    const publicKeyJwk = await window.crypto.subtle.exportKey("jwk", keyPair.publicKey);
    const privateKeyJwk = await window.crypto.subtle.exportKey("jwk", keyPair.privateKey);

    const keys = { publicKey: publicKeyJwk, privateKey: privateKeyJwk };
    const strKeys = JSON.stringify(keys);
    localStorage.setItem(`${KEY_STORAGE_PREFIX}${userId}`, strKeys);

    // Publish Public Key to Server
    try {
        await api.post('/auth/public-key', { publicKey: JSON.stringify(publicKeyJwk) });
        console.log("Public Key Published to Server");
    } catch (e) {
        console.error("Failed to publish public key", e);
    }

    return keys;
};

/**
 * Fetches a recipient's public key from the SERVER (Real E2EE Key Exchange).
 */
export const getRecipientPublicKey = async (recipientId: string): Promise<CryptoKey> => {
    // 1. Check Local Cache (optional optimization)
    // let keyJson = localStorage.getItem(`public_key_${recipientId}`);

    let keyJson;
    try {
        const res = await api.get(`/auth/public-key/${recipientId}`);
        keyJson = res.publicKey;
    } catch (e) {
        console.warn(`Could not fetch public key for ${recipientId} from server. Checking local mock...`);
        // Fallback for demo users that might not be in DB properly or populated via script
        keyJson = localStorage.getItem(`public_key_${recipientId}`);

        // If still missing, we might try to generate if it's a self-test? No, that's insecure.
        // For Debugging/Demo:
        if (!keyJson) throw new Error(`Public key not found for user ${recipientId}. They must login first to generate keys.`);
    }

    return window.crypto.subtle.importKey(
        "jwk",
        JSON.parse(keyJson),
        { name: "RSA-OAEP", hash: "SHA-256" },
        false,
        ["encrypt"]
    );
};

// --- 2. Hybrid Encryption Logic ---

/**
 * Encrypts a message using Hybrid Encryption:
 * 1. Generates a random AES session key.
 * 2. Encrypts the message body with AES-GCM.
 * 3. Encrypts the AES key with the Recipient's RSA Public Key.
 * 4. Returns the package.
 */
export const secureEncryptMessage = async (message: string, recipientId: string) => {
    const recipientPublicKey = await getRecipientPublicKey(recipientId);

    // A. Generate AES Session Key
    const sessionKey = await window.crypto.subtle.generateKey(
        { name: "AES-GCM", length: 256 },
        true,
        ["encrypt", "decrypt"]
    );

    // B. Encrypt Message with AES Key
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encodedMessage = new TextEncoder().encode(message);

    const encryptedContent = await window.crypto.subtle.encrypt(
        { name: "AES-GCM", iv: iv },
        sessionKey,
        encodedMessage
    );

    // C. Encrypt AES Key with RSA Public Key
    // We need to export AES key to raw bytes first
    const sessionKeyRaw = await window.crypto.subtle.exportKey("raw", sessionKey);
    const encryptedSessionKey = await window.crypto.subtle.encrypt(
        { name: "RSA-OAEP" },
        recipientPublicKey,
        sessionKeyRaw
    );

    // D. Package everything (base64 encode for transport)
    return {
        iv: arrayBufferToBase64(iv.buffer),
        key: arrayBufferToBase64(encryptedSessionKey),
        content: arrayBufferToBase64(encryptedContent)
    };
};

/**
 * Decrypts a secure message package:
 * 1. Decrypts AES key using User's RSA Private Key.
 * 2. Decrypts message body using the recovered AES key.
 */
export const secureDecryptMessage = async (
    encryptedPackage: { iv: string; key: string; content: string },
    userId: string
): Promise<string> => {
    // Get User's Private Key
    const userKeysStr = localStorage.getItem(`${KEY_STORAGE_PREFIX}${userId}`);
    if (!userKeysStr) throw new Error("User keys not found. Cannot decrypt.");

    const userKeys = JSON.parse(userKeysStr);
    const privateKey = await window.crypto.subtle.importKey(
        "jwk",
        userKeys.privateKey,
        { name: "RSA-OAEP", hash: "SHA-256" },
        false,
        ["decrypt"]
    );

    // Decode Base64 inputs
    const iv = base64ToArrayBuffer(encryptedPackage.iv);
    const encryptedKey = base64ToArrayBuffer(encryptedPackage.key);
    const encryptedContent = base64ToArrayBuffer(encryptedPackage.content);

    // A. Decrypt AES Session Key
    const sessionKeyRaw = await window.crypto.subtle.decrypt(
        { name: "RSA-OAEP" },
        privateKey,
        encryptedKey
    );

    // Import the session key
    const sessionKey = await window.crypto.subtle.importKey(
        "raw",
        sessionKeyRaw,
        { name: "AES-GCM" },
        false,
        ["decrypt"]
    );

    // B. Decrypt Content
    const decryptedBytes = await window.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: new Uint8Array(iv) },
        sessionKey,
        encryptedContent
    );

    return new TextDecoder().decode(decryptedBytes);
};

// --- Helpers ---

const arrayBufferToBase64 = (buffer: ArrayBuffer) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
};

const base64ToArrayBuffer = (base64: string) => {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes.buffer;
};
