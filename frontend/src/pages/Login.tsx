import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const loginSchema = z.object({
  email: z.string().min(1, 'Enter your email address').email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LocationState {
  from?: { pathname: string; search: string };
}

export function Login() {
  const { login, user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const from = (location.state as LocationState | null)?.from;
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/';

  // Already signed in? Don't make them look at a login form.
  useEffect(() => {
    if (!authLoading && user) {
      navigate(redirectTo, { replace: true });
    }
  }, [authLoading, user, redirectTo, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
      navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Couldn't log you in. Check your details and try again.";
      setServerError(message);
    }
  };

  if (authLoading || user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-ink/20 border-t-amber rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-16 md:py-24 flex flex-col items-center justify-center min-h-[80vh]">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="text-center mb-10"
      >
        <p className="eyebrow mb-3">Welcome back</p>
        <h1 className="font-display text-4xl md:text-5xl text-ink">Log in.</h1>
        <p className="text-ink/60 mt-3 max-w-sm">Pick up right where your story left off.</p>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="w-full max-w-md bg-parchment rounded-3xl shadow-xl border hairline p-8 md:p-10"
      >
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-amber/30 bg-amber/5 px-4 py-3 mb-6"
          >
            <AlertCircle size={16} className="text-amber-dark mt-0.5 shrink-0" />
            <p className="text-sm text-amber-dark">{serverError}</p>
          </div>
        )}

        <div className="mb-5">
          <label htmlFor="email" className="eyebrow block mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
            className="w-full border hairline rounded-xl px-4 py-3 text-sm bg-transparent focus-ring placeholder:text-ink/30"
          />
          {errors.email && (
            <p id="email-error" className="text-xs text-amber-dark mt-1.5">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="mb-2">
          <div className="flex items-baseline justify-between mb-2">
            <label htmlFor="password" className="eyebrow">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs text-ink/50 hover:text-amber transition-colors"
            >
              Forgot?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'password-error' : undefined}
              {...register('password')}
              className="w-full border hairline rounded-xl pl-4 pr-11 py-3 text-sm bg-transparent focus-ring placeholder:text-ink/30"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink transition-colors focus-ring rounded"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && (
            <p id="password-error" className="text-xs text-amber-dark mt-1.5">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-amber text-parchment font-mono text-xs uppercase tracking-widest2 py-4 rounded-full hover:bg-amber-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-ring mt-6"
        >
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>

        <p className="text-sm text-ink/60 text-center mt-6">
          New to Stayfolio?{' '}
          <Link
            to="/register"
            state={location.state}
            className="text-teal hover:text-amber transition-colors font-medium"
          >
            Create an account
          </Link>
        </p>
      </motion.form>
    </div>
  );
}
