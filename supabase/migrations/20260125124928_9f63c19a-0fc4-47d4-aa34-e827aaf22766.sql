-- Fix security warnings by adding service role check for system tables
-- These tables need edge functions to insert, so we'll use service_role check

-- Drop overly permissive policies
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "System can insert OTP" ON public.otp_codes;
DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;

-- Create proper policies that check for authenticated users or service role
-- Audit logs can be inserted by authenticated users (their actions will be logged)
CREATE POLICY "Authenticated users log actions" ON public.audit_logs 
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL OR auth.role() = 'service_role');

-- OTP codes - only for the user's own OTP or service role
CREATE POLICY "User or service can insert OTP" ON public.otp_codes 
    FOR INSERT WITH CHECK (user_id = auth.uid() OR auth.role() = 'service_role');

-- Notifications - for user's own notifications or service role (for system notifications)
CREATE POLICY "User or service can insert notifications" ON public.notifications 
    FOR INSERT WITH CHECK (user_id = auth.uid() OR auth.role() = 'service_role');