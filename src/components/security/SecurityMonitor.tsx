import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ShieldAlert, UserX, Clock, Eye } from 'lucide-react';
import { toast } from 'sonner';

export interface SecurityEvent {
    id: string;
    type: 'unauthorized_access' | 'after_hours_access' | 'excessive_downloads' | 'suspicious_login';
    severity: 'low' | 'medium' | 'high' | 'critical';
    user: string;
    details: string;
    timestamp: string;
}

const MOCK_LOGS: SecurityEvent[] = [
    {
        id: '1',
        type: 'after_hours_access',
        severity: 'medium',
        user: 'Nurse Sarah',
        details: 'Accessed Patient Records at 03:45 AM (Outside shift)',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() // 30 mins ago
    },
    {
        id: '2',
        type: 'unauthorized_access',
        severity: 'high',
        user: 'Lab Tech Mike',
        details: 'Attempted to access Admin Settings',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() // 2 hours ago
    }
];

export const SecurityMonitor: React.FC = () => {
    const [events, setEvents] = useState<SecurityEvent[]>(MOCK_LOGS);

    // Simulate real-time monitoring
    useEffect(() => {
        const interval = setInterval(() => {
            // randomly simulate a threat detection
            if (Math.random() > 0.7) {
                const newEvent: SecurityEvent = {
                    id: Date.now().toString(),
                    type: 'suspicious_login',
                    severity: 'low',
                    user: 'Unknown ID',
                    details: 'Failed login attempt from new IP',
                    timestamp: new Date().toISOString()
                };
                setEvents(prev => [newEvent, ...prev]);
                toast.error(`Security Alert: ${newEvent.details}`);
            }
        }, 10000); // Check every 10 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <Card className="card-elevated border-destructive/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xl font-bold text-destructive flex items-center gap-2">
                    <ShieldAlert className="h-6 w-6" />
                    Insider Threat Detection
                </CardTitle>
                <span className="text-xs font-mono text-muted-foreground animate-pulse">
                    MONITORING ACTIVE
                </span>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Real-time analysis of user behavior to detect anomalies and policy violations.
                    </p>

                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                        {events.map((event) => (
                            <Alert key={event.id} variant={event.severity === 'critical' || event.severity === 'high' ? 'destructive' : 'default'} className="border-l-4">
                                <div className="flex items-start gap-3">
                                    {event.type === 'after_hours_access' && <Clock className="h-4 w-4 mt-1" />}
                                    {event.type === 'unauthorized_access' && <UserX className="h-4 w-4 mt-1" />}
                                    {event.type === 'suspicious_login' && <Eye className="h-4 w-4 mt-1" />}

                                    <div className="flex-1">
                                        <AlertTitle className="flex items-center justify-between text-sm font-semibold">
                                            {event.user}
                                            <span className="text-[10px] opacity-70">
                                                {new Date(event.timestamp).toLocaleTimeString()}
                                            </span>
                                        </AlertTitle>
                                        <AlertDescription className="text-xs mt-1">
                                            {event.type.replace(/_/g, ' ').toUpperCase()}: {event.details}
                                        </AlertDescription>
                                    </div>
                                </div>
                            </Alert>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
