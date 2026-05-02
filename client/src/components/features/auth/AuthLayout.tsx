import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/useAuthStore';
import { fetchClient } from '@/services/apiClient';
import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export function AuthLayout() {
  const [view, setView] = useState<'landing' | 'login' | 'register'>('landing');
  const setAuth = useAuthStore((state) => state.setAuth);
  
  const [isLoading, setIsLoading] = useState(false);

  const { register: registerLogin, handleSubmit: handleLoginSubmit, formState: { errors: loginErrors } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema)
  });

  const { register: registerSignup, handleSubmit: handleSignupSubmit, formState: { errors: signupErrors } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema)
  });

  const onLogin = async (data: LoginValues) => {
    setIsLoading(true);
    try {
      const res = await fetchClient('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      setAuth(res.data, res.token);
      toast.success('Welcome back!');
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const onRegister = async (data: RegisterValues) => {
    setIsLoading(true);
    try {
      const res = await fetchClient('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      setAuth(res.data, res.token);
      toast.success('Account created!');
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-card w-full max-w-md mx-auto sm:border-x sm:border-border relative shadow-2xl overflow-hidden">
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <motion.div 
            key="landing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black italic shadow-lg mb-8 text-4xl">
              Aa
            </div>
            <h1 className="text-4xl font-black tracking-tight text-primary mb-4">AasPaas</h1>
            <p className="text-lg text-muted-foreground mb-12">
              Hyper-local help, exactly when you need it. Look around you.
            </p>
            <div className="w-full space-y-4">
              <Button size="lg" className="w-full h-14 text-lg font-bold shadow-md" onClick={() => setView('login')}>
                Log In
              </Button>
              <Button size="lg" variant="outline" className="w-full h-14 text-lg font-bold" onClick={() => setView('register')}>
                Create Account
              </Button>
            </div>
          </motion.div>
        )}

        {view === 'login' && (
          <motion.div 
            key="login"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col p-6 pt-12"
          >
            <Button variant="ghost" className="self-start mb-8 -ml-4" onClick={() => setView('landing')}>
              &larr; Back
            </Button>
            <h2 className="text-3xl font-bold mb-2 text-primary">Welcome back</h2>
            <p className="text-muted-foreground mb-8">Sign in to continue helping your community.</p>
            
            <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-6 flex-1">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" {...registerLogin('email')} />
                {loginErrors.email && <p className="text-sm text-destructive">{loginErrors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" {...registerLogin('password')} />
                {loginErrors.password && <p className="text-sm text-destructive">{loginErrors.password.message}</p>}
              </div>
              
              <Button type="submit" size="lg" className="w-full h-14 mt-8 font-bold" disabled={isLoading}>
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
              
              <div className="text-center mt-6">
                <span className="text-muted-foreground text-sm">Don't have an account? </span>
                <button type="button" onClick={() => setView('register')} className="text-primary font-bold text-sm hover:underline">
                  Sign up
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {view === 'register' && (
          <motion.div 
            key="register"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col p-6 pt-12"
          >
            <Button variant="ghost" className="self-start mb-8 -ml-4" onClick={() => setView('landing')}>
              &larr; Back
            </Button>
            <h2 className="text-3xl font-bold mb-2 text-primary">Create Account</h2>
            <p className="text-muted-foreground mb-8">Join your local neighborhood network.</p>
            
            <form onSubmit={handleSignupSubmit(onRegister)} className="space-y-6 flex-1">
              <div className="space-y-2">
                <Label htmlFor="reg-name">Full Name</Label>
                <Input id="reg-name" placeholder="John Doe" {...registerSignup('name')} />
                {signupErrors.name && <p className="text-sm text-destructive">{signupErrors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">Email</Label>
                <Input id="reg-email" type="email" placeholder="you@example.com" {...registerSignup('email')} />
                {signupErrors.email && <p className="text-sm text-destructive">{signupErrors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Password</Label>
                <Input id="reg-password" type="password" {...registerSignup('password')} />
                {signupErrors.password && <p className="text-sm text-destructive">{signupErrors.password.message}</p>}
              </div>
              
              <Button type="submit" size="lg" className="w-full h-14 mt-8 font-bold" disabled={isLoading}>
                {isLoading ? 'Creating account...' : 'Create Account'}
              </Button>

              <div className="text-center mt-6">
                <span className="text-muted-foreground text-sm">Already have an account? </span>
                <button type="button" onClick={() => setView('login')} className="text-primary font-bold text-sm hover:underline">
                  Log in
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
