import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Bell, Check, Trash2, Calendar, FileText, FlaskConical, AlertTriangle, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { secureDecryptMessage, getOrCreateUserKeys } from '@/lib/secureMessaging';
import { Lock, Unlock } from 'lucide-react';

interface Notification {
    _id: string; // MongoDB uses _id
    id?: string; // Optional helper
    title: string;
    message: string;
    type: string;
    isRead: boolean; // Backend is isRead
    createdAt: string; // Backend is createdAt
    actionUrl: string | null; // Backend is actionUrl
}

const Notifications: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchNotifications();
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            // Updated to use MongoDB Backend
            const data = await api.get(`/notifications/${user?.id}`);
            setNotifications(data || []);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id: string) => {
        try {
            await api.put(`/notifications/${id}/read`, {});

            setNotifications(prev => prev.map(n =>
                n._id === id ? { ...n, isRead: true } : n
            ));
        } catch (error) {
            toast.error('Failed to update notification');
        }
    };

    const deleteNotification = async (id: string) => {
        try {
            await api.delete(`/notifications/${id}`);

            setNotifications(prev => prev.filter(n => n._id !== id));
            toast.success('Notification removed');
        } catch (error) {
            toast.error('Failed to delete notification');
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'lab_result': return <FlaskConical className="h-5 w-5 text-blue-500" />;
            case 'medical_record': return <FileText className="h-5 w-5 text-purple-500" />;
            case 'appointment': return <Calendar className="h-5 w-5 text-green-500" />;
            case 'security': return <AlertTriangle className="h-5 w-5 text-destructive" />;
            default: return <Info className="h-5 w-5 text-gray-500" />;
        }
    };

    const [decryptedState, setDecryptedState] = useState<Record<string, string>>({});

    const handleDecrypt = async (notificationId: string, encryptedString: string) => {
        try {
            if (!user) return;
            toast.loading("Decrypting secure message...");

            const messageObj = JSON.parse(encryptedString);
            if (messageObj.type !== 'SECURE_MESSAGE') {
                toast.dismiss();
                toast.error("Invalid message format");
                return;
            }

            // Ensure keys exist for current user (simulating device enrollment)
            await getOrCreateUserKeys(user.id);

            const decryptedText = await secureDecryptMessage(messageObj.payload, user.id);
            setDecryptedState(prev => ({ ...prev, [notificationId]: decryptedText }));

            toast.dismiss();
            toast.success("Message Decrypted", { description: "Verified sender digital signature." });
        } catch (error) {
            console.error("Decryption error", error);
            toast.dismiss();
            toast.error("Decryption Failed: Private Key missing or mismatch.");
        }
    };

    const renderMessageContent = (notification: Notification) => {
        // Check if message is JSON and Secure Type
        try {
            if (notification.message.startsWith('{')) {
                const parsed = JSON.parse(notification.message);
                if (parsed.type === 'SECURE_MESSAGE') {
                    if (decryptedState[notification.id]) {
                        return (
                            <div className="bg-green-50 p-3 rounded-md border border-green-200 mt-2">
                                <span className="text-sm font-medium text-green-800 flex items-center gap-1 mb-1">
                                    <Unlock className="h-3 w-3" />
                                    Decrypted Diagnosis:
                                </span>
                                <p className="text-gray-800">{decryptedState[notification.id]}</p>
                            </div>
                        );
                    }
                    return (
                        <div className="mt-2">
                            <p className="text-xs text-muted-foreground italic mb-2">
                                This message is end-to-end encrypted. Only you can read it.
                            </p>
                            <Button
                                size="sm"
                                variant="outline"
                                className="gap-2"
                                onClick={() => handleDecrypt(notification.id, notification.message)}
                            >
                                <Lock className="h-3 w-3" />
                                Decrypt Message
                            </Button>
                        </div>
                    );
                }
            }
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (e) {
            // Not JSON, fall through
        }
        return <p className="text-sm text-muted-foreground">{notification.message}</p>;
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Bell className="h-8 w-8 text-primary" />
                        Notifications
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Stay updated with your latest medical alerts and messages
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-10">Loading notifications...</div>
            ) : notifications.length === 0 ? (
                <Card className="text-center py-12 text-muted-foreground">
                    <Bell className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>No new notifications</p>
                </Card>
            ) : (
                <div className="space-y-4">
                    {notifications.map((notification) => (
                        <Card
                            key={notification.id}
                            className={`transition-all duration-200 ${!notification.isRead ? 'border-primary/50 bg-primary/5' : ''}`}
                        >
                            <CardContent className="p-4 flex items-start gap-4">
                                <div className="mt-1 bg-background p-2 rounded-full shadow-sm">
                                    {getIcon(notification.type)}
                                </div>

                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-semibold text-base">{notification.title}</h4>
                                        <span className="text-xs text-muted-foreground hidden sm:block">
                                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                        </span>
                                    </div>

                                    {renderMessageContent(notification)}

                                    {notification.actionUrl && (
                                        <Button
                                            variant="link"
                                            className="h-auto p-0 text-primary mt-2"
                                            onClick={() => navigate(notification.actionUrl!)}
                                        >
                                            View Details →
                                        </Button>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    {!notification.isRead && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => markAsRead(notification._id)}
                                            title="Mark as read"
                                        >
                                            <Check className="h-4 w-4 text-success" />
                                        </Button>
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-muted-foreground hover:text-destructive"
                                        onClick={() => deleteNotification(notification._id)}
                                        title="Delete"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;
