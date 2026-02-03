import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shield, Mail, Lock, Eye, EyeOff, Loader2, UserCog, Stethoscope, Heart, FlaskConical, User } from 'lucide-react';

type AppRole = 'admin' | 'doctor' | 'nurse' | 'lab_technician' | 'patient';

const roleConfig: Record<AppRole, { icon: React.ElementType, color: string, label: string, description: string }> = {
  admin: {
    icon: Shield,
    color: 'text-red-600 bg-red-100',
    label: 'Administrator',
    description: 'Security & System Management'
  },
  doctor: {
    icon: Stethoscope,
    color: 'text-teal-600 bg-teal-100',
    label: 'Doctor',
    description: 'Diagnose, Prescribe & Treat'
  },
  nurse: {
    icon: Heart,
    color: 'text-pink-600 bg-pink-100',
    label: 'Nurse',
    description: 'Patient Care & Vitals Monitoring'
  },
  lab_technician: {
    icon: FlaskConical,
    color: 'text-purple-600 bg-purple-100',
    label: 'Lab Technician',
    description: 'Lab Tests & Results Upload'
  },
  patient: {
    icon: User,
    color: 'text-blue-600 bg-blue-100',
    label: 'Patient',
    description: 'Personal Health Records'
  }
};

export const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const { signIn, verifyMFA } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<AppRole>('patient');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // MFA State
  const [mfaStep, setMfaStep] = useState(false);
  const [otp, setOtp] = useState('');

  // Get current role config
  const currentRole = roleConfig[selectedRole];
  const RoleIcon = currentRole.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Pass the selected role to signIn
      const result = await signIn(email, password, selectedRole);

      if (result.error) {
        setError(result.error.message);
        return;
      }

      if (result.mfaRequired) {
        setMfaStep(true);
        return; // Stop here, wait for OTP
      }

      navigate('/dashboard');
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      if (!mfaStep) setLoading(false); // Only stop loading if we aren't moving to next step or if error
      else setLoading(false); // actually reset loading for next step interaction
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!verifyMFA) throw new Error("MFA not supported");

      const result = await verifyMFA(email, otp);

      if (result.error) {
        setError(result.error.message);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  if (mfaStep) {
    return (
      <Card className="w-full max-w-md shadow-elevated animate-slide-up border-t-4 border-blue-500">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <Shield className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl font-bold">Two-Factor Authentication</CardTitle>
          <CardDescription>
            Enter the 6-digit code sent to <strong>{email}</strong>
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleVerifyOTP}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive" className="animate-fade-in">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="otp">Verification Code</Label>
              <Input
                id="otp"
                type="text"
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="text-center text-2xl tracking-widest"
                maxLength={6}
                required
                autoFocus
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Verify Code'}
            </Button>
            <Button variant="ghost" onClick={() => setMfaStep(false)} type="button">
              Back to Login
            </Button>
          </CardFooter>
        </form>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md shadow-elevated animate-slide-up border-t-4" style={{ borderColor: currentRole.color.split(' ')[0].replace('text-', 'var(--') }}>
      {/* Note: Tailwind colors in style need manual mapping if not using CSS variables, but border-t-4 adds a nice touch. 
          For simplicity we will just rely on the icon color for now or use a class if possible.
          Let's just use the icon area for branding.
      */}
      <CardHeader className="space-y-1 text-center">
        <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full transition-colors duration-300 ${currentRole.color}`}>
          <RoleIcon className="h-8 w-8" />
        </div>
        <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
        <CardDescription>
          Sign in to access your secure medical portal
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive" className="animate-fade-in">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Role Selection Dropdown */}
          <div className="space-y-2">
            <Label htmlFor="role">Login As</Label>
            <div className="relative">
              <UserCog className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground z-10" />
              <Select
                value={selectedRole}
                onValueChange={(val) => setSelectedRole(val as AppRole)}
              >
                <SelectTrigger className="pl-10">
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="patient">Patient</SelectItem>
                  <SelectItem value="doctor">Doctor</SelectItem>
                  <SelectItem value="nurse">Nurse</SelectItem>
                  <SelectItem value="lab_technician">Lab Technician</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground ml-1">
              Role: <span className="font-medium text-foreground">{currentRole.description}</span>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <Link
              to="/forgot-password"
              className="text-sm text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <Button
            type="submit"
            className="w-full transition-all duration-300"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary hover:underline font-medium">
              Create one
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
};
