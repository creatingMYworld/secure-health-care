import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { NavLink } from '@/components/NavLink';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  Pill,
  FlaskConical,
  Bell,
  Shield,
  Settings,
  Activity,
  ClipboardList,
  UserCheck,
  AlertTriangle,
  Lock,
  Upload,
  Heart,
} from 'lucide-react';

const menuItems = {
  admin: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  ],
  doctor: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Patients', url: '/dashboard/patients', icon: Users },
    { title: 'Lab Results', url: '/dashboard/lab-results', icon: ClipboardList },
    { title: 'Patient Records', url: '/dashboard/patient-records', icon: FileText },
  ],
  nurse: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    // { title: 'Patients', url: '/dashboard/patients', icon: Users }, // REMOVED per requirements
    // { title: 'Appointments', url: '/dashboard/appointments', icon: Calendar }, // REMOVED per requirements
    // { title: 'Vitals', url: '/dashboard/vitals', icon: Activity }, // REMOVED per requirements
    // { title: 'Medication Schedule', url: '/dashboard/medications', icon: Pill }, // REMOVED per requirements
    { title: 'Patient Records', url: '/dashboard/patient-records', icon: FileText },
  ],
  lab_technician: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Upload Results', url: '/dashboard/upload-results', icon: Upload }, // Wait, the prompt says "in Upload Results..." but actually 'Dashboard' often IS 'Upload Results' or simplified. 
    // The prompt says: "in navigation remove Lab Requests".
    // I will keep "Upload Results" if it exists, but usually I redirect.
    // However, I see 'upload-results' is mapped.
  ],
  patient: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'My Health', url: '/dashboard/health', icon: Heart },
    { title: 'Lab Results', url: '/dashboard/lab-results', icon: ClipboardList },
    { title: 'Notifications', url: '/dashboard/notifications', icon: Bell },
  ],
};

const roleLabels = {
  admin: 'Administrator',
  doctor: 'Doctor',
  nurse: 'Nurse',
  lab_technician: 'Lab Technician',
  patient: 'Patient',
};

const roleBadgeClasses = {
  admin: 'badge-admin',
  doctor: 'badge-doctor',
  nurse: 'badge-nurse',
  lab_technician: 'badge-lab',
  patient: 'badge-patient',
};

export const DashboardSidebar: React.FC = () => {
  const { role, profile } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  const items = role ? menuItems[role] : menuItems.patient;
  const roleLabel = role ? roleLabels[role] : 'Patient';
  const badgeClass = role ? roleBadgeClasses[role] : 'badge-patient';

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white overflow-hidden p-1 shadow-sm border border-sidebar-border/50">
            <img src="/logo.png" alt="MedSecure Logo" className="h-full w-full object-contain" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-lg font-bold text-sidebar-foreground">MedSecure</h1>
              <p className="text-xs text-sidebar-foreground/60">Hospital Management</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/dashboard'}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="h-5 w-5" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        {!collapsed && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-sidebar-accent flex items-center justify-center">
                <span className="text-sm font-medium text-sidebar-accent-foreground">
                  {profile?.first_name?.[0]}{profile?.last_name?.[0]}
                </span>
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-sidebar-foreground">
                  {profile?.first_name} {profile?.last_name}
                </p>
                <p className="truncate text-xs text-sidebar-foreground/60">
                  {profile?.email}
                </p>
              </div>
            </div>
            <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${badgeClass}`}>
              {roleLabel}
            </span>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
};
