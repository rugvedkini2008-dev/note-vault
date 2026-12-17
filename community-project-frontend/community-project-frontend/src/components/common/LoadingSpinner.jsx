import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ size = 'md', label = 'Loading...', fullScreen = false }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-7 w-7',
    lg: 'h-10 w-10',
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3 text-slate-600">
      <Loader2 className={`${sizes[size] || sizes.md} animate-spin text-indigo-600`} />
      {label ? <p className="text-sm font-medium text-slate-500">{label}</p> : null}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        {spinner}
      </div>
    );
  }

  return spinner;
}
