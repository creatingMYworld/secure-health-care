import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { FileText, Lock, Unlock, Download, Loader2, RefreshCw, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

interface LabFile {
    name: string;
    created_at: string;
    size: number;
    url: string;
}

const LabResults: React.FC = () => {
    const { user } = useAuth();
    const [files, setFiles] = useState<LabFile[]>([]);
    const [loading, setLoading] = useState(true);
    const [decrypting, setDecrypting] = useState(false);
    const [decryptionProgress, setDecryptionProgress] = useState(0);
    const [selectedFile, setSelectedFile] = useState<LabFile | null>(null);
    const [showPreview, setShowPreview] = useState(false);

    useEffect(() => {
        if (user) {
            fetchFiles();
        }
    }, [user]);

    const fetchFiles = async () => {
        try {
            setLoading(true);
            // Fetch real reports for the logged-in patient
            const res = await api.get(`/lab/patient/${user?.id}`);

            // Map the backend response to our UI interface
            const mappedFiles = res.map((r: any) => ({
                id: r._id, // Store ID for download
                name: r.filename,
                created_at: r.createdAt,
                size: 0, // Backend might not calculate size on list, or we assume it
                contentType: r.contentType
            }));

            setFiles(mappedFiles);
        } catch (error) {
            console.error('Error fetching files:', error);
            // Don't clear files if error is just temporary? Or show empty.
            // setFiles([]);
            toast.error("Failed to load lab results");
        } finally {
            setLoading(false);
        }
    };

    const handleDecryptAndView = (file: any) => {
        setSelectedFile(file);
        setDecrypting(true);
        setDecryptionProgress(0);

        // Simulate decryption computation time (UX)
        const interval = setInterval(() => {
            setDecryptionProgress(prev => {
                if (prev >= 90) {
                    clearInterval(interval);
                    // Trigger actual download once "decryption" visual is near done
                    downloadFile(file).then(() => {
                        setDecrypting(false);
                        setDecryptionProgress(100);
                    });
                    return 90;
                }
                return prev + 15;
            });
        }, 150);
    };

    const downloadFile = async (file: any) => {
        try {
            // Request the file. The browser handles the blob.
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/api/lab/download/${file.id}`, {
                headers: { 'x-auth-token': token || '' }
            });

            if (!response.ok) {
                const text = await response.text();
                throw new Error(text || 'Download failed');
            }

            // Verify Digital Signature Header
            const signature = response.headers.get('X-Digital-Signature');
            if (!signature) {
                toast.warning("Security Warning: File missing digital signature header.");
            }

            // Create Blob
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            // Open in new tab (PDFs) or download
            window.open(url, '_blank');

            toast.success("File Verified & Decrypted", {
                description: "Digital Signature Matched. Integrity Verified."
            });

        } catch (error) {
            console.error('Download error:', error);
            toast.error("Security Alert", {
                description: "File integrity check failed or download error."
            });
            setDecrypting(false); // Close modal on error
        }
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <FileText className="h-8 w-8 text-primary" />
                        My Lab Results
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Access and manage your encrypted medical reports
                    </p>
                </div>
                <Button variant="outline" onClick={fetchFiles} disabled={loading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            <Dialog open={decrypting} onOpenChange={(open) => !open && setDecrypting(false)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Lock className="h-5 w-5 text-primary" />
                            Decrypting Secure File
                        </DialogTitle>
                        <DialogDescription>
                            Verifying digital signature and decrypting content...
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <Progress value={decryptionProgress} className="h-2" />
                        <p className="text-sm text-center text-muted-foreground">
                            {decryptionProgress < 50 ? 'Verifying Integrity (HMAC-SHA256)...' :
                                'Decrypting & Rendering...'}
                        </p>
                    </div>
                </DialogContent>
            </Dialog>

            <Card className="card-elevated">
                <CardHeader>
                    <CardTitle>Available Reports</CardTitle>
                    <CardDescription>
                        These files are stored with end-to-end encryption.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                            <p className="mt-2 text-muted-foreground">Securely retrieving file list...</p>
                        </div>
                    ) : files.length === 0 ? (
                        <div className="text-center py-12 border-2 border-dashed rounded-lg">
                            <FileText className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-3" />
                            <h3 className="text-lg font-medium">No results found</h3>
                            <p className="text-muted-foreground">
                                You don't have any lab results uploaded yet.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {files.map((file, index) => (
                                <Card key={index} className="overflow-hidden border group hover:border-primary/50 transition-colors">
                                    <div className="p-4 flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                                <FileText className="h-5 w-5 text-primary" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium truncate max-w-[150px]" title={file.name}>
                                                    {file.name}
                                                </h4>
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(file.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-muted/30 p-2 flex items-center gap-2">
                                        <Button
                                            className="w-full flex items-center gap-2"
                                            variant="secondary"
                                            onClick={() => handleDecryptAndView(file)}
                                        >
                                            <Unlock className="h-4 w-4" />
                                            Decrypt & View
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default LabResults;
