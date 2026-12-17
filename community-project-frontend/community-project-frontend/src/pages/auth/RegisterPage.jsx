import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AtSign, BookOpen, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import FormInput from '../../components/forms/FormInput';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useAuth } from '../../hooks/useAuth';
import { getApiErrorMessage } from '../../utils/errorHandler';

const INITIAL_FORM = {
  fullname: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function RegisterPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    const fullname = form.fullname.trim();
    const username = form.username.trim();
    const email = form.email.trim();

    if (!fullname) {
      errors.fullname = 'Full name is required';
    }
    if (!username) {
      errors.username = 'Username is required';
    } else if (username.length < 3 || username.length > 30) {
      errors.username = 'Username must be between 3 and 30 characters';
    }
    if (!email) {
      errors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = 'Please provide a valid email address';
    }
    if (!form.password) {
      errors.password = 'Password is required';
    } else if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    if (!form.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match';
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
      await register({
        fullname: form.fullname.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      toast.success('Registration successful! Please sign in.');
      navigate('/login', { replace: true });
    } catch (error) {
      const message = getApiErrorMessage(error, 'Registration failed');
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
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Join DBATU VAULT  to access and manage student notes
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          {apiError ? (
            <div className="mb-5">
              <ErrorMessage title="Registration failed" message={apiError} />
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <FormInput
              id="fullname"
              name="fullname"
              label="Full Name"
              type="text"
              value={form.fullname}
              onChange={handleChange}
              placeholder="Jane Doe"
              icon={User}
              error={fieldErrors.fullname}
              autoComplete="name"
              required
            />

            <FormInput
              id="username"
              name="username"
              label="Username"
              type="text"
              value={form.username}
              onChange={handleChange}
              placeholder="janedoe"
              hint="3 to 30 characters, stored in lowercase"
              icon={AtSign}
              error={fieldErrors.username}
              autoComplete="username"
              required
            />

            <FormInput
              id="email"
              name="email"
              label="Email Address"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="jane@example.com"
              icon={Mail}
              error={fieldErrors.email}
              autoComplete="email"
              required
            />

            <FormInput
              id="password"
              name="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              icon={Lock}
              error={fieldErrors.password}
              autoComplete="new-password"
              showPasswordToggle
              required
            />

            <FormInput
              id="confirmPassword"
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              icon={Lock}
              error={fieldErrors.confirmPassword}
              autoComplete="new-password"
              showPasswordToggle
              required
            />

            <Button type="submit" fullWidth loading={submitting} className="mt-2">
              {submitting ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
