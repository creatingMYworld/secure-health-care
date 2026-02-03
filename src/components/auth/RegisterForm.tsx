import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { validatePasswordStrength } from '@/lib/crypto';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Shield, Mail, Lock, Eye, EyeOff, Loader2, User, CheckCircle2, XCircle, UserCog, Stethoscope, Heart, FlaskConical } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

import { toast } from 'sonner';

export const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const { signUp, signOut } = useAuth();
  const [selectedRole, setSelectedRole] = useState<AppRole>('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordValidation = validatePasswordStrength(password);
  const passwordsMatch = password === confirmPassword && password.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!passwordValidation.valid) {
      setError(passwordValidation.errors[0]);
      return;
    }

    if (!passwordsMatch) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const { error: signUpError } = await signUp(email, password, firstName, lastName, selectedRole);

      if (signUpError) {
        if (signUpError.message.toLowerCase().includes('rate limit')) {
          setError('Too many attempts. Please try again later or check Supabase Rate Limit settings.');
        } else {
          setError(signUpError.message);
        }
        return;
      }

      // Update profile with name after signup

      // SECURITY REQUIREMENT: Force MFA/Email Verification after registration.
      // We sign the user out (clearing the immediate access token) and redirect them to login
      // where they will trigger the MFA flow.
      await signOut();

      toast.success('Account created! Please log in to complete verification.');
      navigate('/login');
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-elevated animate-slide-up">
      <CardHeader className="space-y-1 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Shield className="h-8 w-8 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
        <CardDescription>
          Join MedSecure for secure healthcare management
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive" className="animate-fade-in">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="role">Register As</Label>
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
              Role: <span className="font-medium text-foreground">{roleConfig[selectedRole].description}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="firstName"
                  type="text"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                type="text"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="john.doe@example.com"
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
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10"
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {password.length > 0 && (
              <div className="space-y-2 animate-fade-in">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Password strength</span>
                  <span className={
                    passwordValidation.score < 3 ? 'text-destructive' :
                      passwordValidation.score < 5 ? 'text-warning' : 'text-success'
                  }>
                    {passwordValidation.score < 3 ? 'Weak' :
                      passwordValidation.score < 5 ? 'Medium' : 'Strong'}
                  </span>
                </div>
                <Progress
                  value={(passwordValidation.score / 5) * 100}
                  className="h-2"
                />
                <ul className="space-y-1 text-xs">
                  {[
                    { check: password.length >= 8, text: 'At least 8 characters' },
                    { check: /[A-Z]/.test(password), text: 'One uppercase letter' },
                    { check: /[a-z]/.test(password), text: 'One lowercase letter' },
                    { check: /[0-9]/.test(password), text: 'One number' },
                    { check: /[!@#$%^&*(),.?":{}|<>]/.test(password), text: 'One special character' },
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      {item.check ? (
                        <CheckCircle2 className="h-3 w-3 text-success" />
                      ) : (
                        <XCircle className="h-3 w-3 text-muted-foreground" />
                      )}
                      <span className={item.check ? 'text-success' : 'text-muted-foreground'}>
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pl-10"
                required
                autoComplete="new-password"
              />
              {confirmPassword.length > 0 && (
                <div className="absolute right-3 top-3">
                  {passwordsMatch ? (
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive" />
                  )}
                </div>
              )}
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <Button
            type="submit"
            className="w-full"
            disabled={loading || !passwordValidation.valid || !passwordsMatch}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              'Create Account'
            )}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
};
