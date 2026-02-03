import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, Activity, Users, FileText, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Index: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="hero-gradient text-white">
        <div className="container mx-auto px-6 py-24">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3">
              <Shield className="h-12 w-12 text-primary" />
              <span className="text-2xl font-bold">MedSecure</span>
            </div>
            <h1 className="mb-6 text-5xl font-bold leading-tight">
              Secure Hospital Management System
            </h1>
            <p className="mb-8 text-xl text-white/80">
              NIST SP 800-63-2 compliant healthcare platform with end-to-end encryption, 
              multi-factor authentication, and comprehensive audit logging.
            </p>
            <div className="flex gap-4">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                <Link to="/register">Get Started</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="mb-12 text-center text-3xl font-bold">Enterprise-Grade Security</h2>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Lock, title: 'Multi-Factor Auth', desc: 'Password + Email OTP verification' },
            { icon: Shield, title: 'Role-Based Access', desc: 'Granular permissions for all user types' },
            { icon: Activity, title: 'Real-time Monitoring', desc: 'Insider threat detection & audit logs' },
            { icon: FileText, title: 'Encrypted Records', desc: 'AES-256 encryption for sensitive data' },
            { icon: Users, title: 'Patient Management', desc: 'Complete medical record tracking' },
            { icon: Bell, title: 'Smart Reminders', desc: 'Automated medication notifications' },
          ].map((f, i) => (
            <div key={i} className="card-elevated p-6 transition-transform hover:-translate-y-1">
              <f.icon className="mb-4 h-10 w-10 text-primary" />
              <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
              <p className="text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Index;
