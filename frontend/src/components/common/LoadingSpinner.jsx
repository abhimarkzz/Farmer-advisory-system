export default function LoadingSpinner({ size = 'md', color = 'forest' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex items-center justify-center">
      <div
        className={`${sizes[size]} border-2 border-forest-200 border-t-forest-600 rounded-full animate-spin`}
      />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-earth-50 gap-4">
      <div className="w-12 h-12 border-3 border-earth-200 border-t-forest-600 rounded-full animate-spin" />
      <p className="font-body text-earth-500 text-sm">Loading…</p>
    </div>
  );
}
