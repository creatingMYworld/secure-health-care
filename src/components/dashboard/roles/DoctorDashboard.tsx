import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MedicationManager } from '@/components/dashboard/MedicationManager';
import { FileText, ClipboardList, Activity, Stethoscope, Plus, Pill, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { secureEncryptMessage } from '@/lib/secureMessaging';
import { useAuth } from '@/contexts/AuthContext';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export const DoctorDashboard: React.FC = () => {
    const { user } = useAuth();
    const [patients, setPatients] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPatientForDiagnosis, setSelectedPatientForDiagnosis] = useState<string | null>(null);
    const [selectedPatientForPrescription, setSelectedPatientForPrescription] = useState<string | null>(null);
    const [diagnosisNote, setDiagnosisNote] = useState('');

    React.useEffect(() => {
        const fetchPatients = async () => {
            try {
                const res = await api.get('/patients');
                // Transform to match UI needs (mocking some vitals since they aren't in DB yet)
                const mappedPoints = res.map((p: any) => ({
                    id: p._id,
                    name: `${p.firstName} ${p.lastName}`,
                    age: 'N/A', // Age not in User model yet
                    condition: 'Under Observation',
                    status: 'Stable',
                    vitals: { bp: '120/80', heartRate: '72 bpm' }
                }));
                setPatients(mappedPoints);
            } catch (err) {
                console.error("Failed to fetch patients", err);
                toast.error("Failed to load patient list");
            } finally {
                setLoading(false);
            }
        };
        fetchPatients();
    }, []);

    const handleAddDiagnosis = async () => {
        if (!diagnosisNote || !selectedPatientForDiagnosis) return;

        try {
            // 1. Encrypt the diagnosis
            toast.loading("Encrypting diagnosis securely...");

            // Note: In real app, we fetch the real User ID map. 
            // Here, MOCK_PATIENTS have IDs 'p1', 'p2'. We assume these match the notification system's user_ids.
            const encryptedPackage = await secureEncryptMessage(diagnosisNote, selectedPatientForDiagnosis);

            // Stringify the package to store in the message field (simulating database storage)
            const encryptedMessageString = JSON.stringify({
                type: 'SECURE_MESSAGE',
                payload: encryptedPackage
            });

            // 2. Insert Notification for Patient (via MongoDB API)
            // Backend expects: userId, title, message, type, actionUrl
            await api.post('/notifications', {
                userId: selectedPatientForDiagnosis, // Use real patient ID from database
                title: 'New Secure Medical Record',
                message: encryptedMessageString,
                type: 'medical_record',
                senderName: `Dr. ${user?.firstName || 'Unknown'} ${user?.lastName || ''}`,
                actionUrl: '/dashboard/health'
            });

            toast.dismiss();

            toast.success('Diagnosis Encrypted & Sent', {
                description: 'Message secured with AES-256 + RSA. Key exchange simulated.'
            });

            setDiagnosisNote('');
            setSelectedPatientForDiagnosis(null);
        } catch (error) {
            console.error("Encryption failed:", error);
            toast.dismiss();
            toast.error("Security Error", {
                description: (error as Error).message || "Failed to encrypt message."
            });
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                        <ClipboardList className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{patients.length}</div>
                        <p className="text-xs text-muted-foreground">Assigned to you</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Critical Cases</CardTitle>
                        <Activity className="h-4 w-4 text-destructive" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{patients.filter(p => p.status === 'Critical').length}</div>
                        <p className="text-xs text-muted-foreground">Require immediate attention</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                    <Card className="card-elevated">
                        <CardHeader>
                            <CardTitle>My Patients</CardTitle>
                            <CardDescription>Overview of assigned patients and their current status.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Condition</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Vitals (BP / HR)</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {patients.map((patient) => (
                                        <TableRow key={patient.id}>
                                            <TableCell className="font-medium">
                                                {patient.name} <br />
                                                <span className="text-xs text-muted-foreground">Age: {patient.age}</span>
                                            </TableCell>
                                            <TableCell>{patient.condition}</TableCell>
                                            <TableCell>
                                                <Badge variant={patient.status === 'Critical' ? 'destructive' : patient.status === 'Stable' ? 'secondary' : 'default'}>
                                                    {patient.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm">
                                                    {patient.vitals.bp} <br />
                                                    <span className="text-xs text-muted-foreground">{patient.vitals.heartRate}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Button variant="ghost" size="sm" onClick={() => window.location.href = `/dashboard/patient-records?id=${patient.id}`} title="View Lab Reports">
                                                        <Eye className="h-4 w-4 text-blue-500" />
                                                    </Button>
                                                    <Dialog>
                                                        <DialogTrigger asChild>
                                                            <Button variant="outline" size="sm" onClick={() => setSelectedPatientForDiagnosis(patient.id)}>
                                                                <Stethoscope className="h-4 w-4 mr-2" />
                                                                Diagnose
                                                            </Button>
                                                        </DialogTrigger>
                                                        <DialogContent>
                                                            <DialogHeader>
                                                                <DialogTitle>Add Diagnosis for {patient.name}</DialogTitle>
                                                                <DialogDescription>
                                                                    Add a new diagnosis record. This action is irreversible.
                                                                </DialogDescription>
                                                            </DialogHeader>
                                                            <div className="grid gap-4 py-4">
                                                                <div className="space-y-2">
                                                                    <Label htmlFor="diagnosis">Medical Notes</Label>
                                                                    <Textarea
                                                                        id="diagnosis"
                                                                        placeholder="Enter detailed diagnosis..."
                                                                        value={diagnosisNote}
                                                                        onChange={(e) => setDiagnosisNote(e.target.value)}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <DialogFooter>
                                                                <Button onClick={handleAddDiagnosis}>Sign & Save Record</Button>
                                                            </DialogFooter>
                                                        </DialogContent>
                                                    </Dialog>
                                                    <Button
                                                        variant={selectedPatientForPrescription === patient.id ? "default" : "secondary"}
                                                        size="sm"
                                                        onClick={() => setSelectedPatientForPrescription(
                                                            selectedPatientForPrescription === patient.id ? null : patient.id
                                                        )}
                                                    >
                                                        <Pill className="h-4 w-4 mr-2" />
                                                        Prescribe
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    {/* Re-use the Medication Manager for Rapid Prescribing */}
                    <div className={selectedPatientForPrescription ? "ring-2 ring-primary rounded-lg p-2 transition-all duration-300" : ""}>
                        {selectedPatientForPrescription && (
                            <div className="mb-2 font-medium text-primary">
                                Prescribing for: {patients.find(p => p.id === selectedPatientForPrescription)?.name}
                            </div>
                        )}
                        <MedicationManager selectedPatientId={selectedPatientForPrescription || undefined} />
                    </div>
                </div>
            </div>
        </div>
    );
};
