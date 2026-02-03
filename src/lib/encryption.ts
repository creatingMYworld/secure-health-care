// Master secret for the demo (simulating a secure env variable)
const MASTER_SECRET = "MEDSECURE_MASTER_SECRET_2024";

// Convert string to buffer
const strToBuf = (str: string) => new TextEncoder().encode(str);
const bufToStr = (buf: ArrayBuffer) => new TextDecoder().decode(buf);

/**
 * Derives a cryptographic key from the patient's ID and the master secret.
 * Uses PBKDF2 for deterministic key generation.
 */
export const calculateKey = async (patientId: string): Promise<CryptoKey> => {
    const material = await window.crypto.subtle.importKey(
        "raw",
        strToBuf(MASTER_SECRET),
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );

    return window.crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: strToBuf(patientId), // Patient ID acts as salt
            iterations: 100000,
            hash: "SHA-256",
        },
        material,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
};

/**
 * Encrypts a file using AES-GCM.
 * Prepends the 12-byte IV to the ciphertext.
 */
export const encryptFile = async (file: File, key: CryptoKey): Promise<Blob> => {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const fileData = await file.arrayBuffer();

    const encryptedContent = await window.crypto.subtle.encrypt(
        {
            name: "AES-GCM",
            iv: iv,
        },
        key,
        fileData
    );

    // Combine IV + Encrypted Data
    const combinedData = new Uint8Array(iv.byteLength + encryptedContent.byteLength);
    combinedData.set(iv, 0);
    combinedData.set(new Uint8Array(encryptedContent), iv.byteLength);

    return new Blob([combinedData]);
};

/**
 * Decrypts a file blob.
 * Expects the first 12 bytes to be the IV.
 */
export const decryptFile = async (encryptedBlob: Blob, key: CryptoKey): Promise<Blob> => {
    const arrayBuffer = await encryptedBlob.arrayBuffer();

    // Extract IV (first 12 bytes)
    const iv = arrayBuffer.slice(0, 12);
    const data = arrayBuffer.slice(12);

    const decryptedContent = await window.crypto.subtle.decrypt(
        {
            name: "AES-GCM",
            iv: new Uint8Array(iv),
        },
        key,
        data
    );

    return new Blob([decryptedContent]);
};
