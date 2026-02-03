import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Activity, FileText, Stethoscope, Calendar, Clock, Lock, Unlock } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { secureDecryptMessage, getOrCreateUserKeys } from '@/lib/secureMessaging';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface MedicalRecord {
    _id: string;
    title: string;
    message: string;
    createdAt: string;
    type: string;
    senderName?: string;
}

const MyHealth: React.FC = () => {
    const { user } = useAuth();
    const [records, setRecords] = useState<MedicalRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchRecords();
        }
    }, [user]);

    const fetchRecords = async () => {
        try {
            // Using Notifications as records store in this architecture as well
            // Mongoose backend returns all notifications, so we filter or backend should support query params
            // For now, simple fetch all and filter client side or assume backend route adjustments
            // Actually, let's keep it simple: Backend returns all notifications, we filter for medical_record
            const data = await api.get(`/notifications/${user?.id}`);
            const records = data.filter((n: { type: string }) => n.type === 'medical_record');
            setRecords(records || []);
        } catch (error) {
            console.error('Error fetching health records:', error);
        } finally {
            setLoading(false);
        }
    };

    const [decryptedState, setDecryptedState] = useState<Record<string, string>>({});

    const handleDecrypt = async (recordId: string, encryptedString: string) => {
        try {
            if (!user) return;
            toast.loading("Decrypting medical record...");

            const messageObj = JSON.parse(encryptedString);
            if (messageObj.type !== 'SECURE_MESSAGE') {
                toast.dismiss();
                toast.error("Invalid record format");
                return;
            }

            // Ensure keys exist
            await getOrCreateUserKeys(user.id);

            const decryptedText = await secureDecryptMessage(messageObj.payload, user.id);
            setDecryptedState(prev => ({ ...prev, [recordId]: decryptedText }));

            toast.dismiss();
            toast.success("Medical Record Decrypted Application");
        } catch (error) {
            console.error("Decryption error", error);
            toast.dismiss();
            toast.error("Decryption Failed: Authorization missing.");
        }
    };

    const renderMessageContent = (record: MedicalRecord) => {
        try {
            if (record.message.startsWith('{')) {
                const parsed = JSON.parse(record.message);
                if (parsed.type === 'SECURE_MESSAGE') {
                    if (decryptedState[record._id]) {
                        return (
                            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                <span className="text-sm font-bold text-green-800 flex items-center gap-2 mb-2">
                                    <Unlock className="h-4 w-4" />
                                    Decrypted Medical Findings:
                                </span>
                                <p className="whitespace-pre-wrap font-medium text-gray-800">
                                    {decryptedState[record._id]}
                                </p>
                            </div>
                        );
                    }
                    return (
                        <div className="bg-muted/30 p-4 rounded-lg flex flex-col items-center justify-center text-center gap-3">
                            <Lock className="h-8 w-8 text-muted-foreground opacity-50" />
                            <p className="text-sm text-muted-foreground italic">
                                This record is encrypted with your public key.
                            </p>
                            <Button
                                variant="outline"
                                className="gap-2"
                                onClick={() => handleDecrypt(record._id, record.message)}
                            >
                                <Lock className="h-3 w-3" />
                                Decrypt Record
                            </Button>
                        </div>
                    );
                }
            }
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (e) {
            // Not JSON
        }
        return (
            <div className="bg-muted/30 p-4 rounded-lg">
                <p className="whitespace-pre-wrap font-medium text-foreground/90">
                    {record.message}
                </p>
            </div>
        );
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Activity className="h-8 w-8 text-primary" />
                        My Health Records
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Timeline of diagnoses, treatments, and medical notes
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-10">Loading health records...</div>
            ) : records.length === 0 ? (
                <Card className="text-center py-12 text-muted-foreground border-dashed">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>No medical records found. When a doctor adds a diagnosis, it will appear here.</p>
                </Card>
            ) : (
                <div className="relative border-l-2 border-muted ml-4 space-y-8 pl-8 py-4">
                    {records.map((record) => (
                        <div key={record._id} className="relative">
                            {/* Timeline dot */}
                            <div className="absolute -left-[41px] top-6 h-5 w-5 rounded-full border-4 border-background bg-primary" />

                            <Card className="hover:shadow-md transition-shadow">
                                <CardHeader className="pb-2">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-1">
                                            <CardTitle className="text-lg flex items-center gap-2">
                                                <Stethoscope className="h-5 w-5 text-primary" />
                                                {record.title}
                                            </CardTitle>
                                            {record.senderName && (
                                                <p className="text-sm font-medium text-indigo-600 pl-7 pb-1">
                                                    By: {record.senderName}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {format(new Date(record.createdAt), 'PPP')}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {format(new Date(record.createdAt), 'p')}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
                                            {formatDistanceToNow(new Date(record.createdAt), { addSuffix: true })}
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {renderMessageContent(record)}
                                </CardContent>
                            </Card>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyHealth;
