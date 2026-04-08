import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { advisoryApi } from '../../api/services';
import { AdvisoryCard } from '../../components/advisory/AdvisoryCard';
import AdvisoryFilters from '../../components/advisory/AdvisoryFilters';
import SmartRecommendations from '../../components/advisory/SmartRecommendations';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { useFetch, usePagination } from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Plus, LayoutGrid, List } from 'lucide-react';

export default function AdvisoriesPage() {
  const { user } = useAuth();
  const { page, size, nextPage, prevPage, goToPage } = usePagination(0, 12);
  const [view, setView] = useState('list');
  const [tab, setTab] = useState('browse');
  const [filters, setFilters] = useState({ search: '', type: '', severity: '' });

  const { data, loading } = useFetch(() => advisoryApi.list({ page, size }), [page, size]);

  const advisories = data?.content || [];
  const totalPages = data?.totalPages || 0;

  const filtered = useMemo(() => {
    return advisories.filter((a) => {
      if (filters.type && a.advisoryType !== filters.type) return false;
      if (filters.severity && a.severity !== filters.severity) return false;
      if (
        filters.search &&
        !a.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !a.content.toLowerCase().includes(filters.search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [advisories, filters]);

  const handleFilter = (key, val) => setFilters((f) => ({ ...f, [key]: val }));
  const handleClear = () => setFilters({ search: '', type: '', severity: '' });
  const canCreate = user?.role === 'EXPERT' || user?.role === 'ADMIN';

  return (
    <AppLayout title="Advisories" subtitle="Expert guidance and AI-powered farm alerts">
      <div className="flex items-center justify-between mb-5">
        <div className="flex gap-1 bg-earth-100 rounded-xl p-1">
          {[
            { key: 'browse', label: '📋 Browse' },
            { key: 'recommendations', label: '✨ Smart Recs' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-body font-medium transition-all ${
                tab === t.key
                  ? 'bg-white text-earth-900 shadow-sm'
                  : 'text-earth-500 hover:text-earth-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-earth-100 rounded-xl p-1">
            <button
              onClick={() => setView('list')}
              className={`p-1.5 rounded-lg transition-colors ${view === 'list' ? 'bg-white shadow-sm' : 'text-earth-400'}`}
            >
              <List size={15} />
            </button>
            <button
              onClick={() => setView('grid')}
              className={`p-1.5 rounded-lg transition-colors ${view === 'grid' ? 'bg-white shadow-sm' : 'text-earth-400'}`}
            >
              <LayoutGrid size={15} />
            </button>
          </div>
          {canCreate && (
            <Link
              to="/advisories/new"
              className="flex items-center gap-2 px-4 py-2 bg-forest-600 text-white rounded-xl text-sm font-body font-medium hover:bg-forest-700 transition-colors shadow-sm"
            >
              <Plus size={15} /> New Advisory
            </Link>
          )}
        </div>
      </div>

      {tab === 'recommendations' && <SmartRecommendations />}

      {tab === 'browse' && (
        <>
          <AdvisoryFilters filters={filters} onChange={handleFilter} onClear={handleClear} />
          {loading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon="📋"
              title={
                filters.type || filters.severity || filters.search ? 'No matches' : 'No advisories'
              }
              description={
                filters.type || filters.severity || filters.search
                  ? 'Try changing or clearing your filters.'
                  : 'No advisories posted yet.'
              }
              action={
                filters.type || filters.severity || filters.search ? (
                  <button
                    onClick={handleClear}
                    className="text-sm text-forest-600 font-body font-medium"
                  >
                    Clear filters
                  </button>
                ) : null
              }
            />
          ) : (
            <>
              <p className="font-body text-xs text-earth-400 mb-3">
                Showing {filtered.length} of {data?.totalElements || 0} advisories
              </p>
              <div className={view === 'grid' ? 'grid sm:grid-cols-2 gap-4' : 'space-y-3'}>
                {filtered.map((a) => (
                  <AdvisoryCard key={a.id} advisory={a} compact={view === 'grid'} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                onPrev={prevPage}
                onNext={nextPage}
                onPage={goToPage}
              />
            </>
          )}
        </>
      )}
    </AppLayout>
  );
}
