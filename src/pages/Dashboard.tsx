import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Calendar, Users, FileText, Pill, Shield } from 'lucide-react';
import { SecurityMonitor } from '@/components/security/SecurityMonitor';
import { MedicationManager } from '@/components/dashboard/MedicationManager';
import { DoctorDashboard } from '@/components/dashboard/roles/DoctorDashboard';
import { NurseDashboard } from '@/components/dashboard/roles/NurseDashboard';
import { LabDashboard } from '@/components/dashboard/roles/LabDashboard';
import { AdminDashboard } from '@/components/dashboard/roles/AdminDashboard';
import { getOrCreateUserKeys } from '@/lib/secureMessaging';

const Dashboard: React.FC = () => {
  const { profile, role, user } = useAuth();

  /* New Hook to fetch stats (specifically prescriptions count) */
  const [activePrescriptionsCount, setActivePrescriptionsCount] = React.useState('0');

  React.useEffect(() => {
    if (user?.id) {
      getOrCreateUserKeys(user.id).catch(e => console.error("Key generation error", e));
    }

    if (role === 'patient') {
      import('@/lib/api').then(({ api }) => {
        api.get('/medications/my-medications').then((data) => {
          setActivePrescriptionsCount(data.length.toString());
        }).catch(e => console.error("Stats fetch error", e));
      });
    }
  }, [role]);

  const renderDashboardContent = () => {
    switch (role) {
      case 'admin':
        return <AdminDashboard />;
      case 'doctor':
        return <DoctorDashboard />;
      case 'nurse':
        return <NurseDashboard />;
      case 'lab_technician':
        return <LabDashboard />;
      case 'patient':
      default:
        // Default Patient View
        return (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {/* Removed other stats as requested */}
              <Card className="card-elevated">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Prescriptions</CardTitle>
                  <Pill className="h-5 w-5 text-role-patient" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{activePrescriptionsCount}</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <MedicationManager />
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Your recent activities will appear here.</p>
                </CardContent>
              </Card>
            </div>
          </>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {profile?.first_name || 'User'}!</h1>
          <p className="text-muted-foreground">Here's your healthcare dashboard overview</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-success/10 px-4 py-2">
          <Shield className="h-5 w-5 text-success" />
          <span className="text-sm font-medium text-success">Secure Session Active</span>
        </div>
      </div>

      {renderDashboardContent()}
    </div>
  );
};

export default Dashboard;
