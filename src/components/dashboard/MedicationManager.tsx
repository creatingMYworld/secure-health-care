import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    Pill,
    Plus,
    Clock,
    CheckCircle2,
    AlertTriangle,
    Trash2,
    BellRing
} from 'lucide-react';
import { canAccess } from '@/lib/AccessControl';
import { toast } from 'sonner';
import { api } from '@/lib/api';

interface Medication {
    id: string;
    name: string;
    dosage: string;
    time: string; // HH:mm
    status: 'pending' | 'taken' | 'missed';
    patientId: string;
    isVerified?: boolean;
}

const MOCK_MEDICATIONS: Medication[] = [
    { id: '1', name: 'Amoxicillin', dosage: '500mg', time: '09:00', status: 'taken', patientId: 'patient1' },
    { id: '2', name: 'Lisinopril', dosage: '10mg', time: '20:00', status: 'pending', patientId: 'patient1' },
];

export const MedicationManager: React.FC<{ readOnly?: boolean, selectedPatientId?: string }> = ({ readOnly = false, selectedPatientId }) => {
    const { role, user } = useAuth();
    const [medications, setMedications] = useState<Medication[]>([]);
    const [newMed, setNewMed] = useState({ name: '', dosage: '', time: '' });

    const isDoctor = role === 'doctor';
    const isPatient = role === 'patient';
    const isNurse = role === 'nurse';

    // Allow edit only if user has permission AND component is not readOnly
    // Doctors can edit only if a patient is selected
    const canEdit = !readOnly && ((isDoctor && selectedPatientId) || (!isDoctor && canAccess(role || 'patient', 'prescriptions', 'create')));

    React.useEffect(() => {
        const fetchMedications = async () => {
            try {
                let res;
                if (selectedPatientId) {
                    res = await api.get(`/medications/patient/${selectedPatientId}`);
                } else if (isPatient) {
                    res = await api.get('/medications/my-medications');
                } else {
                    return; // No patient selected context
                }

                // Map API response to Component state
                const mapped = res.map((m: any) => {
                    // Check if taken today
                    let status: 'pending' | 'taken' | 'missed' = 'pending';
                    if (m.lastTaken) {
                        const lastTakenDate = new Date(m.lastTaken);
                        const today = new Date();
                        if (lastTakenDate.toDateString() === today.toDateString()) {
                            status = 'taken';
                        }
                    }

                    return {
                        id: m._id,
                        name: m.medicationName,
                        dosage: m.dosage,
                        time: m.frequency,
                        status: status,
                        patientId: m.patientId,
                        isVerified: m.isVerified
                    };
                });
                setMedications(mapped);
            } catch (err) {
                console.error("Failed to fetch medications", err);
            }
        };
        fetchMedications();
    }, [selectedPatientId, isPatient]);

    const handleAddMedication = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMed.name || !newMed.dosage || !newMed.time) return;

        if (isDoctor && !selectedPatientId) {
            toast.error("Please select a patient first");
            return;
        }

        try {
            const payload = {
                medicationName: newMed.name,
                dosage: newMed.dosage,
                frequency: newMed.time, // Using time as frequency for this demo
                startDate: new Date(),
                patientId: selectedPatientId || user?.id,
                notes: 'Prescribed via Dashboard'
            };

            await api.post('/medications', payload);
            toast.success('Medication prescribed successfully');

            // Refresh list logic... (simplified re-fetch in real app, or manual add)
            // For now, let's just trigger a re-fetch or manual add
            // Re-triggering effect implicitly by prop change is hard here without key, 
            // so manually updating state for responsiveness
            setMedications(prev => [...prev, {
                id: 'temp-' + Date.now(),
                name: newMed.name,
                dosage: newMed.dosage,
                time: newMed.time,
                status: 'pending',
                patientId: selectedPatientId || user!.id
            }]);

            setNewMed({ name: '', dosage: '', time: '' });
        } catch (err: any) {
            toast.error(err.message || 'Failed to add medication');
        }
    };

    const handleTakeMedication = async (id: string) => {
        try {
            // Optimistic update
            setMedications(meds => meds.map(m =>
                m.id === id ? { ...m, status: 'taken' } : m
            ));

            await api.put(`/medications/${id}/take`, {});
            toast.success('Confirmed: Medication taken');
        } catch (error) {
            toast.error("Failed to update status");
            // Revert on error
            setMedications(meds => meds.map(m =>
                m.id === id ? { ...m, status: 'pending' } : m
            ));
        }
    };

    const checkMissedDoses = () => {
        // Logic remains same for now
    };

    return (
        <Card className="card-elevated">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Pill className="h-6 w-6 text-primary" />
                        <div>
                            <CardTitle>Medication Schedule</CardTitle>
                            <CardDescription>
                                {isDoctor ? 'Prescribe and monitor patient medications' : 'Manage your daily prescriptions'}
                            </CardDescription>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={checkMissedDoses} title="Simulate Time Check">
                        <BellRing className="h-5 w-5 text-muted-foreground" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Doctor View: Add Medication */}
                {canEdit && (
                    <form onSubmit={handleAddMedication} className="flex gap-4 items-end rounded-lg border p-4 bg-muted/30">
                        <div className="space-y-2 flex-1">
                            <Label>Medicine Name</Label>
                            <Input
                                placeholder="e.g. Aspirin"
                                value={newMed.name}
                                onChange={e => setNewMed({ ...newMed, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2 w-24">
                            <Label>Dosage</Label>
                            <Input
                                placeholder="mg"
                                value={newMed.dosage}
                                onChange={e => setNewMed({ ...newMed, dosage: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2 w-32">
                            <Label>Time</Label>
                            <Input
                                type="time"
                                value={newMed.time}
                                onChange={e => setNewMed({ ...newMed, time: e.target.value })}
                            />
                        </div>
                        <Button type="submit">
                            <Plus className="h-4 w-4 mr-2" />
                            Prescribe
                        </Button>
                    </form>
                )}

                {/* List of Medications */}
                <div className="space-y-4">
                    <h3 className="text-sm font-medium text-muted-foreground">Today's Schedule</h3>
                    {medications.length === 0 ? (
                        <p className="text-center text-sm text-muted-foreground py-4">No medications scheduled.</p>
                    ) : (
                        <div className="grid gap-3">
                            {medications.map(med => (
                                <div key={med.id} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${med.status === 'taken' ? 'bg-success/20 text-success' :
                                            med.status === 'missed' ? 'bg-destructive/20 text-destructive' : 'bg-primary/20 text-primary'
                                            }`}>
                                            <Pill className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{med.name} <span className="text-muted-foreground text-xs">({med.dosage})</span></p>
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <Clock className="h-3 w-3" />
                                                Today at {med.time}
                                                {med.isVerified && (
                                                    <span className="flex items-center text-green-600 gap-1 ml-2" title="Digitally Signed & Verified">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        Verified
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {med.status === 'taken' && (
                                            <Badge className="bg-success hover:bg-success">Taken</Badge>
                                        )}
                                        {med.status === 'missed' && (
                                            <Badge variant="destructive">Missed</Badge>
                                        )}
                                        {med.status === 'pending' && (
                                            <>
                                                {isPatient ? (
                                                    <Button size="sm" onClick={() => handleTakeMedication(med.id)}>
                                                        Take Now
                                                    </Button>
                                                ) : (
                                                    <Badge variant="outline" className="text-muted-foreground">Pending</Badge>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};
