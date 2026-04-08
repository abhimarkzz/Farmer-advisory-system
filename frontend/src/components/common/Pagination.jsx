import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPrev, onNext, onPage }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <button
        onClick={onPrev}
        disabled={page === 0}
        className="p-2 rounded-lg border border-earth-200 text-earth-600 hover:bg-earth-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft size={16} />
      </button>

      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
        const p = Math.max(0, Math.min(page - 2, totalPages - 5)) + i;
        return (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
              p === page
                ? 'bg-forest-600 text-white'
                : 'border border-earth-200 text-earth-600 hover:bg-earth-50'
            }`}
          >
            {p + 1}
          </button>
        );
      })}

      <button
        onClick={onNext}
        disabled={page >= totalPages - 1}
        className="p-2 rounded-lg border border-earth-200 text-earth-600 hover:bg-earth-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
