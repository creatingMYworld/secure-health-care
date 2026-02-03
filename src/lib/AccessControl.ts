
/**
 * Access Control Matrix definition
 */
export type Role = 'admin' | 'doctor' | 'nurse' | 'lab_technician' | 'patient';

export type Resource =
    | 'patient_records' // Viewing demographics, history
    | 'prescriptions'   // Medicine management
    | 'lab_results'     // Test results
    | 'appointments'    // Scheduling
    | 'diagnosis'       // Medical diagnosis
    | 'vitals'          // BP, Temp, etc.
    | 'system_logs'     // Audit trails
    | 'security_alerts' // Threat detection
    | 'user_management' // Create/Delete users
    | 'profile';        // Own profile

export type Action = 'create' | 'read' | 'update' | 'delete' | 'upload' | 'sign';

export const ACCESS_CONTROL_MATRIX: Record<Role, Partial<Record<Resource, Action[]>>> = {
    admin: {
        system_logs: ['read'],
        security_alerts: ['read', 'update'], // Resolve alerts
        user_management: ['create', 'read', 'update', 'delete'], // Full user control
        patient_records: ['read'], // Read-only for audit, NO edit
        prescriptions: ['read'], // Read-only
        lab_results: ['read'], // Read-only
        diagnosis: ['read'], // Read-only
        // Admin CANNOT modify medical data
    },
    doctor: {
        patient_records: ['read', 'update'],
        diagnosis: ['create', 'read', 'update'],
        prescriptions: ['create', 'read', 'update', 'delete'],
        appointments: ['create', 'read', 'update'],
        lab_results: ['read'], // Read-only results
        vitals: ['read'],
        profile: ['read', 'update'],
    },
    nurse: {
        patient_records: ['read'], // Limited view
        vitals: ['read', 'update'], // Can update vitals
        prescriptions: ['read'], // View to administer
        lab_results: ['read'],
        diagnosis: ['read'], // Read-only
        profile: ['read', 'update'],
        // Nurse CANNOT prescribe or diagnose
    },
    lab_technician: {
        lab_results: ['create', 'read', 'update', 'upload', 'sign'], // Can upload and sign
        patient_records: ['read'], // Minimal view
        profile: ['read', 'update'],
        // Lab Tech CANNOT diagnosis or prescribe
    },
    patient: {
        patient_records: ['read'], // Own record
        prescriptions: ['read'],
        lab_results: ['read'],
        diagnosis: ['read'],
        appointments: ['read', 'create'], // Request appointment
        profile: ['read', 'update'],
    }
};

export const canAccess = (role: Role, resource: Resource, action: Action): boolean => {
    if (!role) return false;
    const permissions = ACCESS_CONTROL_MATRIX[role];
    if (!permissions) return false;

    const resourcePermissions = permissions[resource];
    if (!resourcePermissions) return false;

    return resourcePermissions.includes(action);
};
