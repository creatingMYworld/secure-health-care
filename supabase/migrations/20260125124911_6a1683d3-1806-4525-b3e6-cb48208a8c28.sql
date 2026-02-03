-- MedSecure Hospital Management System Database Schema
-- Following NIST SP 800-63-2 Guidelines

-- Create role enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'doctor', 'nurse', 'lab_technician', 'patient');

-- Create status enums
CREATE TYPE public.appointment_status AS ENUM ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show');
CREATE TYPE public.medication_status AS ENUM ('pending', 'taken', 'missed', 'skipped');
CREATE TYPE public.record_type AS ENUM ('consultation', 'diagnosis', 'treatment', 'surgery', 'follow_up', 'emergency');
CREATE TYPE public.audit_action AS ENUM ('create', 'read', 'update', 'delete', 'login', 'logout', 'failed_login', 'mfa_verify', 'password_change', 'access_denied');

-- User Roles Table (Separate from profiles for security)
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    role app_role NOT NULL DEFAULT 'patient',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Profiles table (public info, no sensitive data)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    email TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    phone TEXT,
    avatar_url TEXT,
    is_mfa_enabled BOOLEAN DEFAULT false,
    mfa_verified_at TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Patients table (extended patient info)
CREATE TABLE public.patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    date_of_birth DATE,
    gender TEXT,
    blood_type TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    address_encrypted TEXT, -- Encrypted address
    insurance_number_encrypted TEXT, -- Encrypted insurance
    allergies TEXT[],
    chronic_conditions TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Doctors table
CREATE TABLE public.doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    specialization TEXT NOT NULL,
    license_number TEXT NOT NULL,
    department TEXT,
    consultation_fee DECIMAL(10, 2),
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Nurses table
CREATE TABLE public.nurses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    department TEXT NOT NULL,
    shift_start TIME NOT NULL DEFAULT '08:00:00',
    shift_end TIME NOT NULL DEFAULT '18:00:00',
    license_number TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Lab Technicians table
CREATE TABLE public.lab_technicians (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    lab_name TEXT NOT NULL,
    specialization TEXT,
    certification TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Patient-Doctor Assignment (for access control)
CREATE TABLE public.patient_doctor_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
    doctor_id UUID REFERENCES public.doctors(id) ON DELETE CASCADE NOT NULL,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    assigned_by UUID REFERENCES auth.users(id),
    is_primary BOOLEAN DEFAULT false,
    UNIQUE(patient_id, doctor_id)
);

-- Medical Records table
CREATE TABLE public.medical_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
    doctor_id UUID REFERENCES public.doctors(id) ON DELETE SET NULL,
    record_type record_type NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    diagnosis TEXT,
    treatment_plan TEXT,
    notes_encrypted TEXT, -- Encrypted sensitive notes
    digital_signature TEXT, -- Hash-based signature for integrity
    signature_timestamp TIMESTAMPTZ,
    created_by UUID REFERENCES auth.users(id) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Lab Records table
CREATE TABLE public.lab_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
    lab_technician_id UUID REFERENCES public.lab_technicians(id) ON DELETE SET NULL,
    test_name TEXT NOT NULL,
    test_category TEXT,
    sample_type TEXT,
    results TEXT,
    results_encrypted TEXT, -- Encrypted sensitive results
    reference_range TEXT,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    digital_signature TEXT,
    signature_timestamp TIMESTAMPTZ,
    ordered_by UUID REFERENCES public.doctors(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Medications catalog
CREATE TABLE public.medications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    generic_name TEXT,
    category TEXT,
    dosage_form TEXT,
    strength TEXT,
    manufacturer TEXT,
    description TEXT,
    side_effects TEXT[],
    contraindications TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Prescriptions table
CREATE TABLE public.prescriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
    doctor_id UUID REFERENCES public.doctors(id) ON DELETE SET NULL NOT NULL,
    medication_id UUID REFERENCES public.medications(id) ON DELETE SET NULL NOT NULL,
    dosage TEXT NOT NULL,
    frequency TEXT NOT NULL,
    duration_days INTEGER,
    start_date DATE NOT NULL,
    end_date DATE,
    instructions TEXT,
    is_active BOOLEAN DEFAULT true,
    digital_signature TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Medication Schedule (for reminders)
CREATE TABLE public.medication_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prescription_id UUID REFERENCES public.prescriptions(id) ON DELETE CASCADE NOT NULL,
    scheduled_time TIMESTAMPTZ NOT NULL,
    status medication_status DEFAULT 'pending',
    taken_at TIMESTAMPTZ,
    confirmed_by UUID REFERENCES auth.users(id),
    reminder_sent BOOLEAN DEFAULT false,
    warning_sent BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Appointments table
CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE NOT NULL,
    doctor_id UUID REFERENCES public.doctors(id) ON DELETE SET NULL NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    duration_minutes INTEGER DEFAULT 30,
    status appointment_status DEFAULT 'scheduled',
    reason TEXT,
    notes TEXT,
    created_by UUID REFERENCES auth.users(id) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit Logs table (Critical for insider threat detection)
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    action audit_action NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    ip_address INET,
    user_agent TEXT,
    details JSONB,
    risk_score INTEGER DEFAULT 0, -- For threat detection
    flagged BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- OTP Codes table (for MFA)
CREATE TABLE public.otp_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    code_hash TEXT NOT NULL, -- Hashed OTP code
    expires_at TIMESTAMPTZ NOT NULL,
    used BOOLEAN DEFAULT false,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Encryption Keys table (for secure key management)
CREATE TABLE public.user_encryption_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    public_key TEXT NOT NULL,
    key_created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    key_expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true
);

-- Notifications table
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    action_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nurses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_technicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_doctor_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_encryption_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Apply updated_at triggers
CREATE TRIGGER update_user_roles_updated_at BEFORE UPDATE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON public.patients FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_doctors_updated_at BEFORE UPDATE ON public.doctors FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_nurses_updated_at BEFORE UPDATE ON public.nurses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_lab_technicians_updated_at BEFORE UPDATE ON public.lab_technicians FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_medical_records_updated_at BEFORE UPDATE ON public.medical_records FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_lab_records_updated_at BEFORE UPDATE ON public.lab_records FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_medications_updated_at BEFORE UPDATE ON public.medications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_prescriptions_updated_at BEFORE UPDATE ON public.prescriptions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_medication_schedules_updated_at BEFORE UPDATE ON public.medication_schedules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- SECURITY HELPER FUNCTIONS (SECURITY DEFINER to prevent recursion)

-- Check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.user_roles
        WHERE user_id = _user_id AND role = _role
    )
$$;

-- Get user's role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role FROM public.user_roles WHERE user_id = _user_id LIMIT 1
$$;

-- Check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT public.has_role(auth.uid(), 'admin')
$$;

-- Check if current user is doctor
CREATE OR REPLACE FUNCTION public.is_doctor()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT public.has_role(auth.uid(), 'doctor')
$$;

-- Check if current user is nurse
CREATE OR REPLACE FUNCTION public.is_nurse()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT public.has_role(auth.uid(), 'nurse')
$$;

-- Check if current user is lab technician
CREATE OR REPLACE FUNCTION public.is_lab_technician()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT public.has_role(auth.uid(), 'lab_technician')
$$;

-- Check if current user is patient
CREATE OR REPLACE FUNCTION public.is_patient()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT public.has_role(auth.uid(), 'patient')
$$;

-- Check if nurse is within working hours
CREATE OR REPLACE FUNCTION public.is_nurse_on_duty()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.nurses
        WHERE user_id = auth.uid()
        AND CURRENT_TIME BETWEEN shift_start AND shift_end
    )
$$;

-- Check if doctor is assigned to patient
CREATE OR REPLACE FUNCTION public.is_assigned_to_patient(_patient_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.patient_doctor_assignments pda
        JOIN public.doctors d ON pda.doctor_id = d.id
        WHERE pda.patient_id = _patient_id AND d.user_id = auth.uid()
    )
$$;

-- Check if current user owns the patient record
CREATE OR REPLACE FUNCTION public.is_patient_owner(_patient_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.patients
        WHERE id = _patient_id AND user_id = auth.uid()
    )
$$;

-- Get patient_id for current user if they are a patient
CREATE OR REPLACE FUNCTION public.get_current_patient_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT id FROM public.patients WHERE user_id = auth.uid() LIMIT 1
$$;

-- Get doctor_id for current user if they are a doctor
CREATE OR REPLACE FUNCTION public.get_current_doctor_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT id FROM public.doctors WHERE user_id = auth.uid() LIMIT 1
$$;

-- RLS POLICIES

-- User Roles policies
CREATE POLICY "Users can view own role" ON public.user_roles FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admin can insert roles" ON public.user_roles FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin can update roles" ON public.user_roles FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin can delete roles" ON public.user_roles FOR DELETE USING (public.is_admin());

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (user_id = auth.uid() OR public.is_admin() OR public.is_doctor() OR public.is_nurse());
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

-- Patients policies
CREATE POLICY "Patients can view own record" ON public.patients FOR SELECT USING (
    user_id = auth.uid() 
    OR public.is_admin() 
    OR (public.is_doctor() AND public.is_assigned_to_patient(id))
    OR (public.is_nurse() AND public.is_nurse_on_duty())
);
CREATE POLICY "Admin and staff can insert patients" ON public.patients FOR INSERT WITH CHECK (public.is_admin() OR public.is_doctor() OR public.is_nurse());
CREATE POLICY "Users can update own patient record" ON public.patients FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

-- Doctors policies
CREATE POLICY "Anyone authenticated can view doctors" ON public.doctors FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage doctors" ON public.doctors FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Doctors can update own record" ON public.doctors FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

-- Nurses policies
CREATE POLICY "Staff can view nurses" ON public.nurses FOR SELECT USING (public.is_admin() OR public.is_doctor() OR public.is_nurse());
CREATE POLICY "Admin can manage nurses" ON public.nurses FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Nurses can update own record" ON public.nurses FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

-- Lab Technicians policies
CREATE POLICY "Staff can view lab technicians" ON public.lab_technicians FOR SELECT USING (public.is_admin() OR public.is_doctor() OR public.is_lab_technician());
CREATE POLICY "Admin can manage lab technicians" ON public.lab_technicians FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Lab techs can update own record" ON public.lab_technicians FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

-- Patient-Doctor Assignments policies
CREATE POLICY "View assignments" ON public.patient_doctor_assignments FOR SELECT USING (
    public.is_admin() 
    OR public.is_assigned_to_patient(patient_id)
    OR public.is_patient_owner(patient_id)
);
CREATE POLICY "Admin and doctors can create assignments" ON public.patient_doctor_assignments FOR INSERT WITH CHECK (public.is_admin() OR public.is_doctor());
CREATE POLICY "Admin can delete assignments" ON public.patient_doctor_assignments FOR DELETE USING (public.is_admin());

-- Medical Records policies
CREATE POLICY "View medical records" ON public.medical_records FOR SELECT USING (
    public.is_admin()
    OR (public.is_doctor() AND public.is_assigned_to_patient(patient_id))
    OR (public.is_nurse() AND public.is_nurse_on_duty())
    OR public.is_patient_owner(patient_id)
);
CREATE POLICY "Doctors can create medical records" ON public.medical_records FOR INSERT WITH CHECK (
    public.is_admin() 
    OR (public.is_doctor() AND public.is_assigned_to_patient(patient_id))
);
CREATE POLICY "Update medical records" ON public.medical_records FOR UPDATE USING (
    public.is_admin() 
    OR (public.is_doctor() AND public.is_assigned_to_patient(patient_id))
);

-- Lab Records policies
CREATE POLICY "View lab records" ON public.lab_records FOR SELECT USING (
    public.is_admin()
    OR (public.is_doctor() AND public.is_assigned_to_patient(patient_id))
    OR public.is_lab_technician()
    OR public.is_patient_owner(patient_id)
);
CREATE POLICY "Lab techs can create lab records" ON public.lab_records FOR INSERT WITH CHECK (public.is_admin() OR public.is_lab_technician());
CREATE POLICY "Lab techs can update lab records" ON public.lab_records FOR UPDATE USING (public.is_admin() OR public.is_lab_technician());

-- Medications policies (catalog - mostly public read)
CREATE POLICY "Anyone authenticated can view medications" ON public.medications FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin and doctors can manage medications" ON public.medications FOR INSERT WITH CHECK (public.is_admin() OR public.is_doctor());
CREATE POLICY "Admin and doctors can update medications" ON public.medications FOR UPDATE USING (public.is_admin() OR public.is_doctor());

-- Prescriptions policies
CREATE POLICY "View prescriptions" ON public.prescriptions FOR SELECT USING (
    public.is_admin()
    OR (public.is_doctor() AND public.is_assigned_to_patient(patient_id))
    OR (public.is_nurse() AND public.is_nurse_on_duty())
    OR public.is_patient_owner(patient_id)
);
CREATE POLICY "Doctors can create prescriptions" ON public.prescriptions FOR INSERT WITH CHECK (
    public.is_admin() OR (public.is_doctor() AND public.is_assigned_to_patient(patient_id))
);
CREATE POLICY "Doctors can update prescriptions" ON public.prescriptions FOR UPDATE USING (
    public.is_admin() OR (public.is_doctor() AND public.is_assigned_to_patient(patient_id))
);

-- Medication Schedules policies
CREATE POLICY "View medication schedules" ON public.medication_schedules FOR SELECT USING (
    public.is_admin()
    OR public.is_doctor()
    OR (public.is_nurse() AND public.is_nurse_on_duty())
    OR EXISTS (
        SELECT 1 FROM public.prescriptions p 
        WHERE p.id = prescription_id AND public.is_patient_owner(p.patient_id)
    )
);
CREATE POLICY "Doctors can create schedules" ON public.medication_schedules FOR INSERT WITH CHECK (public.is_admin() OR public.is_doctor());
CREATE POLICY "Patients can update own schedule status" ON public.medication_schedules FOR UPDATE USING (
    public.is_admin() 
    OR public.is_doctor()
    OR EXISTS (
        SELECT 1 FROM public.prescriptions p 
        WHERE p.id = prescription_id AND public.is_patient_owner(p.patient_id)
    )
);

-- Appointments policies
CREATE POLICY "View appointments" ON public.appointments FOR SELECT USING (
    public.is_admin()
    OR public.is_patient_owner(patient_id)
    OR (public.is_doctor() AND (public.is_assigned_to_patient(patient_id) OR doctor_id = public.get_current_doctor_id()))
    OR (public.is_nurse() AND public.is_nurse_on_duty())
);
CREATE POLICY "Create appointments" ON public.appointments FOR INSERT WITH CHECK (
    public.is_admin() OR public.is_doctor() OR public.is_patient_owner(patient_id)
);
CREATE POLICY "Update appointments" ON public.appointments FOR UPDATE USING (
    public.is_admin() 
    OR public.is_patient_owner(patient_id)
    OR (public.is_doctor() AND doctor_id = public.get_current_doctor_id())
);

-- Audit Logs policies (only admin can read, system can insert)
CREATE POLICY "Admin can view audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "System can insert audit logs" ON public.audit_logs FOR INSERT WITH CHECK (true);

-- OTP Codes policies
CREATE POLICY "Users can view own OTP" ON public.otp_codes FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "System can insert OTP" ON public.otp_codes FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own OTP" ON public.otp_codes FOR UPDATE USING (user_id = auth.uid());

-- User Encryption Keys policies
CREATE POLICY "Users can view own keys" ON public.user_encryption_keys FOR SELECT USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Users can insert own keys" ON public.user_encryption_keys FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own keys" ON public.user_encryption_keys FOR UPDATE USING (user_id = auth.uid());

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "System can insert notifications" ON public.notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (user_id = auth.uid());

-- Create function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, email)
    VALUES (NEW.id, NEW.email);
    
    -- Default role is patient
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'patient');
    
    -- Create patient record
    INSERT INTO public.patients (user_id)
    VALUES (NEW.id);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create indexes for performance
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_patients_user_id ON public.patients(user_id);
CREATE INDEX idx_doctors_user_id ON public.doctors(user_id);
CREATE INDEX idx_nurses_user_id ON public.nurses(user_id);
CREATE INDEX idx_patient_doctor_assignments_patient ON public.patient_doctor_assignments(patient_id);
CREATE INDEX idx_patient_doctor_assignments_doctor ON public.patient_doctor_assignments(doctor_id);
CREATE INDEX idx_medical_records_patient ON public.medical_records(patient_id);
CREATE INDEX idx_lab_records_patient ON public.lab_records(patient_id);
CREATE INDEX idx_prescriptions_patient ON public.prescriptions(patient_id);
CREATE INDEX idx_medication_schedules_prescription ON public.medication_schedules(prescription_id);
CREATE INDEX idx_appointments_patient ON public.appointments(patient_id);
CREATE INDEX idx_appointments_doctor ON public.appointments(doctor_id);
CREATE INDEX idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at);
CREATE INDEX idx_notifications_user ON public.notifications(user_id);