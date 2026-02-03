import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import MFAVerify from "./pages/MFAVerify";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import SecurityDemo from "./pages/SecurityDemo";
import Notifications from "./pages/Notifications";
import LabResults from "./pages/LabResults";
import MyHealth from "./pages/MyHealth";
import Patients from "./pages/Patients";
import PatientRecords from "./pages/PatientRecords";
import UploadResults from "./pages/UploadResults";
import React from "react";

const queryClient = new QueryClient();

const App = () => {
  console.log("App component rendering");
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/mfa-verify" element={<MFAVerify />} />
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="lab-results" element={<LabResults />} />
                <Route path="health" element={<MyHealth />} />
                <Route path="patients" element={<Patients />} />
                <Route path="patient-records" element={<PatientRecords />} />
                <Route path="upload-results" element={<UploadResults />} />
                <Route path="security-demo" element={<SecurityDemo />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
