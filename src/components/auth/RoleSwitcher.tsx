
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Users } from 'lucide-react';

const roles = [
    { id: 'patient', label: 'Patient' },
    { id: 'doctor', label: 'Doctor' },
    { id: 'nurse', label: 'Nurse' },
    { id: 'lab_technician', label: 'Lab Technician' },
    { id: 'admin', label: 'Administrator' },
] as const;

export const RoleSwitcher: React.FC = () => {
    const { role, switchRole } = useAuth();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 border-dashed">
                    <Users className="h-4 w-4" />
                    <span className="hidden md:inline">
                        Role: {role ? role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Guest'}
                    </span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Switch Role (Demo Mode)</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {roles.map((r) => (
                    <DropdownMenuItem
                        key={r.id}
                        onClick={() => switchRole(r.id)}
                        className={role === r.id ? 'bg-accent' : ''}
                    >
                        {r.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
