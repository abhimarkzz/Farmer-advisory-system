import { useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { userApi } from '../../api/services';
import { useFetch, usePagination } from '../../hooks/useFetch';
import { RoleBadge, StatusBadge } from '../../components/common/Badges';
import { formatDate } from '../../utils/helpers';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const STATUSES = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];

export default function AdminUsersPage() {
  const { page, size, nextPage, prevPage, goToPage } = usePagination(0, 20);
  const { data, loading, setData } = useFetch(() => userApi.getAllUsers({ page, size }), [page]);
  const users = data?.content || [];
  const [updating, setUpdating] = useState(null);

  const changeStatus = async (id, status) => {
    setUpdating(id);
    try {
      const { data: updated } = await userApi.updateStatus(id, status);
      setData((prev) => ({
        ...prev,
        content: prev.content.map((u) => (u.id === updated.id ? updated : u)),
      }));
      toast.success('Status updated');
    } catch {
      toast.error('Failed');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <AppLayout title="User Management" subtitle="View and manage all registered users">
      <div className="bg-white rounded-2xl border border-earth-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-earth-100 bg-earth-50">
                  {['User', 'Email', 'Phone', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left font-body text-xs font-semibold text-earth-500 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-earth-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-forest-100 border border-forest-200 flex items-center justify-center text-forest-700 font-display font-semibold text-sm">
                          {u.fullName?.[0]?.toUpperCase()}
                        </div>
                        <p className="font-body text-sm font-medium text-earth-800">{u.fullName}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-sm text-earth-600">{u.email}</td>
                    <td className="px-4 py-3 font-body text-sm text-earth-500">{u.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-3 font-body text-xs text-earth-400">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.status}
                        disabled={updating === u.id}
                        onChange={(e) => changeStatus(u.id, e.target.value)}
                        className="text-xs font-body border border-earth-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-forest-300"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-earth-50 px-4">
          <Pagination
            page={page}
            totalPages={data?.totalPages || 0}
            onPrev={prevPage}
            onNext={nextPage}
            onPage={goToPage}
          />
        </div>
      </div>
    </AppLayout>
  );
}
