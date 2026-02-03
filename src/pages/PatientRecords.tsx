import React, { useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Eye, Edit, Download, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { MOCK_LAB_REQUESTS } from '@/lib/mockData';
import { toast } from 'sonner';

const PatientRecords: React.FC = () => {
    const { role, user } = useAuth();

    const [records, setRecords] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        const fetchRecords = async () => {
            try {
                if (!user) return;
                // Reuse notifications system for lab results record tracking
                const data = await api.get(`/notifications/${user.id}`);
                const labResults = data
                    .filter((n: any) => n.type === 'lab_result')
                    .map((n: any) => ({
                        id: n._id,
                        filename: `Lab_Report_${n.created_at.substring(0, 10)}.pdf`,
                        patientName: user.firstName ? `${user.firstName} ${user.lastName}` : 'Patient',
                        date: n.created_at.substring(0, 10),
                        status: 'Completed',
                        type: n.title
                    }));

                // If no real data, fallback to mock for demo visualization if empty? 
                // No, user wants real connection.
                setRecords(labResults);
            } catch (error) {
                console.error("Failed to fetch lab records", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecords();
    }, [user]);

    const handleView = (record: any) => {
        toast.info(`Opening lab results for verification...`);
        // Navigate to the dedicated lab results viewer
        window.location.href = '/dashboard/lab-results';
    };

    const handleEdit = (filename: string) => {
        if (role !== 'doctor') return;
        toast.success(`Editing mode enabled for ${filename}`);
    };

    const handleDownload = (filename: string) => {
        if (role !== 'patient') return;
        toast.success(`Downloading ${filename}...`);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-2">
                        <FileText className="h-8 w-8 text-primary" />
                        Patient Medical Records
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Secure repository for patient diagnostic reports and files.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-green-600" />
                    <span className="text-sm font-medium text-muted-foreground">
                        Access Control Active: <span className="text-foreground capitalize">{role?.replace('_', ' ')}</span> View
                    </span>
                </div>
            </div>

            <Card className="card-elevated">
                <CardHeader>
                    <CardTitle>Records Repository</CardTitle>
                    <CardDescription>
                        {role === 'nurse' && 'View-only access to patient files.'}
                        {role === 'doctor' && 'Authorized to view and edit patient files.'}
                        {role === 'patient' && 'Access to view and download your personal medical records.'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>File Name</TableHead>
                                <TableHead>Patient Name</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {records.map((record) => (
                                <TableRow key={record.id}>
                                    <TableCell className="font-medium flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-blue-500" />
                                        {record.filename}
                                    </TableCell>
                                    <TableCell>{record.patientName}</TableCell>
                                    <TableCell>{record.date}</TableCell>
                                    <TableCell>{record.type}</TableCell>
                                    <TableCell>
                                        <Badge variant={record.status === 'Completed' ? 'default' : 'secondary'}>
                                            {record.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            {/* ALL ROLES can Read */}
                                            <Button size="sm" variant="ghost" onClick={() => handleView(record)} title="View Record">
                                                <Eye className="h-4 w-4 text-blue-600" />
                                            </Button>

                                            {/* DOCTOR can Edit */}
                                            {role === 'doctor' && (
                                                <Button size="sm" variant="ghost" onClick={() => handleEdit(record.filename)} title="Edit Record">
                                                    <Edit className="h-4 w-4 text-orange-600" />
                                                </Button>
                                            )}

                                            {/* PATIENT can Download */}
                                            {role === 'patient' && (
                                                <Button size="sm" variant="ghost" onClick={() => handleDownload(record.filename)} title="Download Record">
                                                    <Download className="h-4 w-4 text-green-600" />
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default PatientRecords;
