import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../../components/forms/FormInput';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useAuth } from '../../hooks/useAuth';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { getDashboardPathByRole } from '../../utils/helpers';

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const validate = () => {
    const errors = {};
    if (!identifier.trim()) {
      errors.identifier = 'Email or username is required';
    }
    if (!password) {
      errors.password = 'Password is required';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login({ identifier, password });
      toast.success(`Welcome back, ${user?.fullname || user?.username}!`);
      const targetPath =
        location.state?.from?.pathname || getDashboardPathByRole(user?.role);
      navigate(targetPath, { replace: true });
    } catch (error) {
      const message = getApiErrorMessage(error, 'Invalid credentials');
      setApiError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
            <BookOpen className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Sign in to DBATU VAULT 
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Access your cloud-based student notes and academic resources
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          {apiError ? (
            <div className="mb-5">
              <ErrorMessage title="Sign in failed" message={apiError} />
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <FormInput
              id="identifier"
              name="identifier"
              label="Email or Username"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) {
                  setFieldErrors((prev) => ({ ...prev, identifier: '' }));
                }
              }}
              placeholder="you@example.com or username"
              icon={Mail}
              error={fieldErrors.identifier}
              autoComplete="username"
              required
            />

            <FormInput
              id="password"
              name="password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: '' }));
                }
              }}
              placeholder="Enter your password"
              icon={Lock}
              error={fieldErrors.password}
              autoComplete="current-password"
              showPasswordToggle
              required
            />

            <Button type="submit" fullWidth loading={submitting} className="mt-2">
              {submitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
