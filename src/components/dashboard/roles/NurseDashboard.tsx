import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MedicationManager } from '@/components/dashboard/MedicationManager';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MOCK_PATIENTS } from '@/lib/mockData';
import { Activity, Thermometer, Heart, Syringe, Clock, AlertTriangle, Lock } from 'lucide-react';
import { toast } from 'sonner';

export const NurseDashboard: React.FC = () => {
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [vitals, setVitals] = useState({ bp: '', hr: '', temp: '' });
    const [isShiftActive, setIsShiftActive] = useState(true); // Default to active for demo

    const handleUpdateVitals = (e: React.FormEvent) => {
        e.preventDefault();

        if (!isShiftActive) {
            toast.error('SECURITY ALERT: Access Denied. You are outside your working hours.');
            // In a real app, this would log to the backend
            return;
        }

        if (!selectedPatientId) return;
        toast.success('Vitals updated successfully');
        setVitals({ bp: '', hr: '', temp: '' });
        setSelectedPatientId(null);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between bg-muted/40 p-4 rounded-lg border">
                <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${isShiftActive ? 'bg-success/20 text-success' : 'bg-destructive/10 text-destructive'}`}>
                        <Clock className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-medium">Shift Status</h3>
                        <p className="text-sm text-muted-foreground">{isShiftActive ? 'On Duty' : 'Off Duty - Read Only'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground mr-2">Demo Control:</span>
                    <Button
                        variant={isShiftActive ? "destructive" : "default"}
                        size="sm"
                        onClick={() => {
                            setIsShiftActive(!isShiftActive);
                            if (isShiftActive) toast.warning('Shift Ended. Write access revoked.');
                            else toast.success('Shift Started. Write access granted.');
                        }}
                    >
                        {isShiftActive ? 'End Shift' : 'Start Shift'}
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <Card className="card-elevated">
                        <CardHeader>
                            <CardTitle>Ward Monitor</CardTitle>
                            <CardDescription>Real-time patient status and vitals.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Room</TableHead>
                                        <TableHead>Patient</TableHead>
                                        <TableHead>Latest Vitals</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {MOCK_PATIENTS.map((patient) => (
                                        <TableRow key={patient.id}>
                                            <TableCell className="font-mono">{patient.room}</TableCell>
                                            <TableCell className="font-medium">{patient.name}</TableCell>
                                            <TableCell className="text-sm">
                                                <div className="flex items-center gap-2">
                                                    <Heart className="h-3 w-3 text-destructive" /> {patient.vitals.heartRate}
                                                </div>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Thermometer className="h-3 w-3 text-warning" /> {patient.vitals.temp}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={patient.status === 'Critical' ? 'destructive' : 'outline'}>
                                                    {patient.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    size="sm"
                                                    variant={selectedPatientId === patient.id ? "default" : "outline"}
                                                    onClick={() => setSelectedPatientId(patient.id)}
                                                >
                                                    Update
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    <div className="mt-6">
                        <MedicationManager readOnly={true} />
                    </div>
                </div>

                <div>
                    <Card className={`card-elevated h-full ${!isShiftActive ? 'opacity-80' : ''}`}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="h-5 w-5 text-primary" />
                                Update Vitals
                            </CardTitle>
                            <CardDescription>
                                {selectedPatientId
                                    ? `Updating: ${MOCK_PATIENTS.find(p => p.id === selectedPatientId)?.name}`
                                    : 'Select a patient to update'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="relative">
                            {!isShiftActive && (
                                <div className="absolute inset-0 z-10 bg-background/50 backdrop-blur-[1px] flex flex-col items-center justify-center text-center p-4 rounded-lg border-2 border-dashed border-destructive/50">
                                    <Lock className="h-8 w-8 text-destructive mb-2" />
                                    <h4 className="font-bold text-destructive">Access Locked</h4>
                                    <p className="text-xs text-muted-foreground">You cannot update records outside of working hours.</p>
                                </div>
                            )}
                            <form onSubmit={handleUpdateVitals} className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Blood Pressure</Label>
                                    <Input
                                        placeholder="120/80"
                                        value={vitals.bp}
                                        onChange={e => setVitals({ ...vitals, bp: e.target.value })}
                                        disabled={!selectedPatientId || !isShiftActive}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Heart Rate (bpm)</Label>
                                    <Input
                                        placeholder="72"
                                        value={vitals.hr}
                                        onChange={e => setVitals({ ...vitals, hr: e.target.value })}
                                        disabled={!selectedPatientId || !isShiftActive}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Temperature (°F)</Label>
                                    <Input
                                        placeholder="98.6"
                                        value={vitals.temp}
                                        onChange={e => setVitals({ ...vitals, temp: e.target.value })}
                                        disabled={!selectedPatientId || !isShiftActive}
                                    />
                                </div>
                                <Button type="submit" className="w-full" disabled={!selectedPatientId || !isShiftActive}>
                                    <Syringe className="h-4 w-4 mr-2" />
                                    Record Vitals
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};
