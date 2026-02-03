import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    generateAESKey,
    encryptAES,
    decryptAES,
    exportKey,
    importKey,
    hashWithSalt,
    generateSalt,
    createDigitalSignature,
    verifyDigitalSignature,
    encodeBase64,
    decodeBase64
} from '@/lib/crypto';
import { Shield, Lock, Key, FileCheck, Hash, Code } from 'lucide-react';
import { toast } from 'sonner';

const SecurityDemo = () => {
    // Encryption State
    const [aesKey, setAesKey] = useState<CryptoKey | null>(null);
    const [keyString, setKeyString] = useState('');
    const [plaintext, setPlaintext] = useState('');
    const [ciphertext, setCiphertext] = useState('');
    const [decryptedText, setDecryptedText] = useState('');

    // Hashing State
    const [hashInput, setHashInput] = useState('');
    const [salt, setSalt] = useState('');
    const [hashOutput, setHashOutput] = useState('');

    // Signature State
    const [signInput, setSignInput] = useState('');
    const [signature, setSignature] = useState('');
    const [isVerified, setIsVerified] = useState<boolean | null>(null);

    // Encoding State
    const [encodeInput, setEncodeInput] = useState('');
    const [encodedOutput, setEncodedOutput] = useState('');
    const [decodedOutput, setDecodedOutput] = useState('');

    // Generators
    const handleGenerateKey = async () => {
        const key = await generateAESKey();
        setAesKey(key);
        const exported = await exportKey(key);
        setKeyString(exported);
        toast.success('New AES-256 Key Generated');
    };

    const handleEncrypt = async () => {
        if (!aesKey || !plaintext) return;
        try {
            const encrypted = await encryptAES(plaintext, aesKey);
            setCiphertext(encrypted);
            toast.success('Data Encrypted Successfully');
        } catch (e) {
            toast.error('Encryption Failed');
        }
    };

    const handleDecrypt = async () => {
        if (!aesKey || !ciphertext) return;
        try {
            const decrypted = await decryptAES(ciphertext, aesKey);
            setDecryptedText(decrypted);
            toast.success('Data Decrypted Successfully');
        } catch (e) {
            toast.error('Decryption Failed');
        }
    };

    const handleHash = async () => {
        if (!hashInput) return;
        const newSalt = generateSalt();
        setSalt(newSalt);
        const hash = await hashWithSalt(hashInput, newSalt);
        setHashOutput(hash);
        toast.success('SHA-256 Hash Generated');
    };

    const handleSign = async () => {
        if (!signInput) return;
        const timestamp = new Date().toISOString();
        const sig = await createDigitalSignature(signInput, timestamp);
        setSignature(`${timestamp}.${sig}`); // Store timestamp with signature to verify
        toast.success('Digital Signature Created');
    };

    const handleVerify = async () => {
        if (!signInput || !signature) return;
        const [timestamp, sig] = signature.split('.');
        const isValid = await verifyDigitalSignature(signInput, timestamp, sig);
        setIsVerified(isValid);
        if (isValid) toast.success('Signature Verified: Valid');
        else toast.error('Signature Verified: Invalid');
    };

    const handleEncode = () => {
        setEncodedOutput(encodeBase64(encodeInput));
        setDecodedOutput(decodeBase64(encodeBase64(encodeInput)));
    };

    return (
        <div className="container mx-auto p-6 space-y-8 animate-fade-in">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    <Shield className="h-8 w-8 text-primary" />
                    Security Demonstrations
                </h1>
                <p className="text-muted-foreground">
                    Interactive demonstration of cryptographic functions including Encryption, Hashing, and Digital Signatures.
                </p>
            </div>

            <Tabs defaultValue="encryption" className="space-y-4">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="encryption">AES Encryption</TabsTrigger>
                    <TabsTrigger value="hashing">Hashing & Salting</TabsTrigger>
                    <TabsTrigger value="signatures">Digital Signatures</TabsTrigger>
                    <TabsTrigger value="encoding">Encoding</TabsTrigger>
                </TabsList>

                {/* AES Encryption Tab */}
                <TabsContent value="encryption" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Lock className="h-5 w-5" /> AES-256-GCM Encryption
                            </CardTitle>
                            <CardDescription>
                                Symmetric encryption using AES-256 in GCM mode.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-4 items-end">
                                <div className="flex-1 space-y-2">
                                    <Label>Current Key (Hex)</Label>
                                    <Input value={keyString} readOnly placeholder="No key generated" className="font-mono text-xs" />
                                </div>
                                <Button onClick={handleGenerateKey}>
                                    <Key className="h-4 w-4 mr-2" /> Generate Key
                                </Button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Plaintext</Label>
                                    <Input value={plaintext} onChange={e => setPlaintext(e.target.value)} placeholder="Secret message..." />
                                    <Button onClick={handleEncrypt} disabled={!aesKey} className="w-full">Encrypt</Button>
                                </div>
                                <div className="space-y-2">
                                    <Label>Ciphertext (Hex)</Label>
                                    <Input value={ciphertext} readOnly className="font-mono text-xs" />
                                    <Button onClick={handleDecrypt} disabled={!ciphertext} variant="secondary" className="w-full">Decrypt</Button>
                                </div>
                            </div>

                            {decryptedText && (
                                <div className="p-4 bg-muted rounded-md text-sm">
                                    <strong>Decrypted Result:</strong> {decryptedText}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Hashing Tab */}
                <TabsContent value="hashing" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Hash className="h-5 w-5" /> SHA-256 Hashing with Salt
                            </CardTitle>
                            <CardDescription>
                                Secure one-way hashing with random salt.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Input Data</Label>
                                <div className="flex gap-2">
                                    <Input value={hashInput} onChange={e => setHashInput(e.target.value)} placeholder="Password or sensitive data..." />
                                    <Button onClick={handleHash}>Hash</Button>
                                </div>
                            </div>

                            {hashOutput && (
                                <div className="space-y-2 animate-fade-in">
                                    <div className="grid grid-cols-4 gap-4">
                                        <div className="col-span-1 space-y-1">
                                            <Label>Salt</Label>
                                            <Input value={salt} readOnly className="font-mono text-xs" />
                                        </div>
                                        <div className="col-span-3 space-y-1">
                                            <Label>Hash Output</Label>
                                            <Input value={hashOutput} readOnly className="font-mono text-xs" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Digital Signatures Tab */}
                <TabsContent value="signatures" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileCheck className="h-5 w-5" /> Digital Signatures
                            </CardTitle>
                            <CardDescription>
                                Ensure data integrity and authenticity.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Document Content</Label>
                                <Input value={signInput} onChange={e => setSignInput(e.target.value)} placeholder="Medical Record #12345..." />
                            </div>

                            <div className="flex gap-2">
                                <Button onClick={handleSign}>Sign Data</Button>
                                <Button onClick={handleVerify} variant="secondary" disabled={!signature}>Verify Signature</Button>
                            </div>

                            {signature && (
                                <div className="space-y-2">
                                    <Label>Digital Signature (Timestamp + Hash)</Label>
                                    <Input value={signature} readOnly className="font-mono text-xs" />
                                </div>
                            )}

                            {isVerified !== null && (
                                <div className={`p-4 rounded-md font-medium ${isVerified ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                                    Result: {isVerified ? 'Signature Valid - Data Unchanged' : 'Invalid Signature - Data Tampered'}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Encoding Tab */}
                <TabsContent value="encoding" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Code className="h-5 w-5" /> Base64 Encoding
                            </CardTitle>
                            <CardDescription>
                                Data encoding for safe transmission.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Raw Input</Label>
                                <div className="flex gap-2">
                                    <Input value={encodeInput} onChange={e => setEncodeInput(e.target.value)} placeholder="Text to encode..." />
                                    <Button onClick={handleEncode}>Encode</Button>
                                </div>
                            </div>

                            {encodedOutput && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Encoded (Base64)</Label>
                                        <Input value={encodedOutput} readOnly className="font-mono text-xs" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Decoded Back</Label>
                                        <Input value={decodedOutput} readOnly className="font-mono text-xs" />
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

            </Tabs>
        </div>
    );
};

export default SecurityDemo;
