import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MOCK_LAB_REQUESTS } from '@/lib/mockData';
import { FlaskConical, Upload, CheckCircle2, Clock, FileSignature, ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';

export const LabDashboard: React.FC = () => {
    const { user } = useAuth();
    const [patients, setPatients] = useState<any[]>([]);
    const [selectedPatientId, setSelectedPatientId] = useState<string>('');
    const [file, setFile] = useState<File | null>(null);
    const [testType, setTestType] = useState('General Report');
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        const fetchPatients = async () => {
            try {
                const res = await api.get('/lab/patients');
                setPatients(res);
            } catch (error) {
                console.error("Error fetching patients", error);
            }
        };
        fetchPatients();
    }, []);

    const handleUpload = async () => {
        if (!file || !selectedPatientId) {
            toast.error("Please select a patient and a file");
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('patientId', selectedPatientId);
            formData.append('technicianId', user?.id || '');
            formData.append('testType', testType);

            await api.post('/lab/upload', formData);

            toast.success('Lab Report Uploaded & Signed', {
                description: `Sent to ${patients.find(p => p._id === selectedPatientId)?.email}`
            });
            setFile(null);
            setSelectedPatientId('');
            if (fileInputRef.current) fileInputRef.current.value = '';

        } catch (error) {
            toast.error('Upload Failed', { description: (error as Error).message });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <Card className="card-elevated">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FlaskConical className="h-6 w-6 text-primary" />
                        Upload Lab Results
                    </CardTitle>
                    <CardDescription>Select a registered patient and upload their digitally signed lab report.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Select Patient</label>
                            <select
                                className="w-full p-2 border rounded-md"
                                value={selectedPatientId}
                                onChange={(e) => setSelectedPatientId(e.target.value)}
                            >
                                <option value="">-- Choose Patient --</option>
                                {patients.map(p => (
                                    <option key={p._id} value={p._id}>
                                        {p.firstName} {p.lastName} ({p.email})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Test Type</label>
                            <select
                                className="w-full p-2 border rounded-md"
                                value={testType}
                                onChange={(e) => setTestType(e.target.value)}
                            >
                                <option>General Report</option>
                                <option>Blood Test</option>
                                <option>X-Ray</option>
                                <option>MRI</option>
                                <option>Urine Analysis</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Lab Report File</label>
                        <div className="flex items-center gap-4">
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="block w-full text-sm text-gray-500
                                  file:mr-4 file:py-2 file:px-4
                                  file:rounded-md file:border-0
                                  file:text-sm file:font-semibold
                                  file:bg-primary file:text-primary-foreground
                                  hover:file:bg-primary/90"
                            />
                            {file && <Badge variant="outline">{file.name}</Badge>}
                        </div>
                    </div>

                    <Button
                        onClick={handleUpload}
                        disabled={uploading || !selectedPatientId || !file}
                        className="w-full md:w-auto"
                    >
                        {uploading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Signing & Uploading...
                            </>
                        ) : (
                            <>
                                <Upload className="mr-2 h-4 w-4" />
                                Secure Upload & Sign
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-3">
                {/* Stats Cards - Simplified */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{patients.length}</div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
