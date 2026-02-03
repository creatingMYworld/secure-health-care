import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Users, FileText, Lock, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export const AdminDashboard: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [usersRes, logsRes] = await Promise.all([
                api.get('/admin/users'),
                api.get('/admin/logs')
            ]);
            setUsers(usersRes);
            setLogs(logsRes);
        } catch (error) {
            console.error("Failed to fetch admin data", error);
            // toast.error("Failed to load admin data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    const handleDeleteUser = async (userId: string) => {
        if (!confirm('Are you sure you want to permanently delete this user? They will not be able to log in again.')) return;

        try {
            await api.delete(`/admin/users/${userId}`);
            toast.success('User deleted successfully');
            fetchData(); // Refresh list
        } catch (error) {
            toast.error('Failed to delete user');
        }
    };

    // Nurse Management with Real Data
    const [nurses, setNurses] = useState<any[]>([]);

    useEffect(() => {
        // Fetch users AND nurses on load
        const fetchNurses = async () => {
            try {
                const res = await api.get('/admin/nurses');
                setNurses(res);
            } catch (e) { console.error("Failed to load nurses", e); }
        };
        fetchNurses();
    }, []);

    const handleTimeSave = async (id: string, start: string, end: string) => {
        try {
            // Optimistic update
            setNurses(prev => prev.map(n => n._id === id ? { ...n, start, end } : n));
            // API Call
            await api.put('/admin/nurses/schedule', { nurseId: id, start, end });
            toast.success('Schedule updated');
        } catch (e) {
            toast.error('Failed to update schedule');
        }
    };

    const handleTimeChange = (id: string, field: 'start' | 'end', value: string) => {
        const nurse = nurses.find(n => n._id === id);
        if (!nurse) return;

        const newStart = field === 'start' ? value : nurse.start;
        const newEnd = field === 'end' ? value : nurse.end;

        // Update local state for input responsiveness
        setNurses(prev => prev.map(n => n._id === id ? { ...n, [field]: value } : n));

        // Debounce or save on blur? For simplicity, we save explicitly on blur or wrap in another func?
        // Let's just update state here, and add a specific save button OR auto-save onBlur.
        // For better UX with time inputs, let's just trigger the API call onBlur of the input in the render.
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Security Overview Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-l-4 border-l-primary">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold flex items-center gap-2">
                            {users.length}
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-destructive">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Security Events</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold flex items-center gap-2">
                            {logs.filter(l => l.action === 'DELETE_USER' || l.action === 'BLOCKED').length}
                            <ShieldAlert className="h-4 w-4 text-destructive" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-success">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">System Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold flex items-center gap-2">
                            Secure
                            <Lock className="h-4 w-4 text-success" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-1">
                {/* User Management */}
                <Card className="card-elevated">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            User Management
                        </CardTitle>
                        <CardDescription>Manage registered users. Deleting a user will permanently revoke their access.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="max-h-[300px] overflow-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Joined</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.map((u) => (
                                        <TableRow key={u._id}>
                                            <TableCell className="font-medium">{u.email}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{u.role}</Badge>
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground">
                                                {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => handleDeleteUser(u._id)}
                                                    disabled={u.role === 'admin'}
                                                >
                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                    Remove
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {/* System Logs */}
                <Card className="card-elevated">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            System Audit Logs
                        </CardTitle>
                        <CardDescription>Comprehensive log of all user activities (Login, Register, Deletions).</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="max-h-[500px] overflow-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Time</TableHead>
                                        <TableHead>Event</TableHead>
                                        <TableHead>User / Email</TableHead>
                                        <TableHead>Details</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logs.map((log) => (
                                        <TableRow key={log._id}>
                                            <TableCell className="font-mono text-xs w-[180px]">
                                                {new Date(log.timestamp).toLocaleString()}
                                            </TableCell>
                                            <TableCell className="font-bold text-xs">{log.action}</TableCell>
                                            <TableCell>{log.email}</TableCell>
                                            <TableCell className="text-xs text-muted-foreground">{log.details}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Nurse Working Hours Management */}
            <Card className="card-elevated">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Nurse Working Hours Management
                    </CardTitle>
                    <CardDescription>Set the allowed login hours for nursing staff. This is applied to real accounts.</CardDescription>
                </CardHeader>
                <CardContent>
                    {!nurses.length ? <p className="text-muted-foreground p-4">No nurses found. Register a user with 'Nurse' role to see them here.</p> :
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nurse Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Shift Start</TableHead>
                                    <TableHead>Shift End</TableHead>
                                    <TableHead>Current Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {nurses.map((nurse) => {
                                    // Calculate status
                                    const now = new Date();
                                    const currentMinutes = now.getHours() * 60 + now.getMinutes();
                                    const [startH, startM] = nurse.start.split(':').map(Number);
                                    const [endH, endM] = nurse.end.split(':').map(Number);
                                    const startMinutes = startH * 60 + startM;
                                    const endMinutes = endH * 60 + endM;

                                    // Handle overnight shifts
                                    let isActive = false;
                                    if (startMinutes <= endMinutes) {
                                        isActive = currentMinutes >= startMinutes && currentMinutes <= endMinutes;
                                    } else {
                                        isActive = currentMinutes >= startMinutes || currentMinutes <= endMinutes;
                                    }

                                    return (
                                        <TableRow key={nurse._id}>
                                            <TableCell className="font-medium">{nurse.name}</TableCell>
                                            <TableCell className="text-xs text-muted-foreground">{nurse.email}</TableCell>
                                            <TableCell>
                                                <input
                                                    type="time"
                                                    className="border rounded px-2 py-1"
                                                    value={nurse.start}
                                                    onChange={(e) => handleTimeChange(nurse._id, 'start', e.target.value)}
                                                    onBlur={(e) => handleTimeSave(nurse._id, e.target.value, nurse.end)}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <input
                                                    type="time"
                                                    className="border rounded px-2 py-1"
                                                    value={nurse.end}
                                                    onChange={(e) => handleTimeChange(nurse._id, 'end', e.target.value)}
                                                    onBlur={(e) => handleTimeSave(nurse._id, nurse.start, e.target.value)}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={isActive ? 'default' : 'secondary'} className={isActive ? 'bg-green-600 hover:bg-green-700' : ''}>
                                                    {isActive ? 'On Shift' : 'Off Duty'}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    }
                </CardContent>
            </Card>

        </div>
    );
};

