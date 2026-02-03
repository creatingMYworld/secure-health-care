const crypto = require('crypto');

// Generate a digital signature (HMAC) for the file data
const signData = (data, secret) => {
    return crypto.createHmac('sha256', secret).update(data).digest('hex');
};

const verifySignature = (data, signature, secret) => {
    const expectedSignature = signData(data, secret);
    return expectedSignature === signature;
};

module.exports = { signData, verifySignature };
