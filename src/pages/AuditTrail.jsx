import React, { useEffect, useMemo, useState } from 'react';
import api from '../lib/api';

const formatDateTime = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString();
};

const fullNameOf = (staff) =>
  `${staff?.firstname || ''} ${staff?.middlename || ''} ${staff?.lastname || ''}`
    .replace(/\s+/g, ' ')
    .trim() || staff?.email || '-';

const prettyAction = (value) =>
  String(value || '-')
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const compactJson = (value) => {
  if (!value) return '-';
  const text = JSON.stringify(value);
  return text.length > 90 ? `${text.slice(0, 90)}...` : text;
};

export default function AuditTrail() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ action: '', entityType: '' });

  const params = useMemo(() => {
    const next = { limit: 100 };
    if (filters.action.trim()) next.action = filters.action.trim();
    if (filters.entityType) next.entityType = filters.entityType;
    return next;
  }, [filters]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get('/api/audit-logs', { params });
        setLogs(res.data?.data || []);
      } catch (err) {
        console.error('Audit logs failed', err);
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [params]);

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Audit Trail</h1>
        <p className="text-sm text-gray-500">Recent administrator and approval actions.</p>
      </div>

      <div className="flex flex-wrap gap-3 rounded border border-gray-200 bg-white p-3">
        <input
          value={filters.action}
          onChange={(e) => setFilters((prev) => ({ ...prev, action: e.target.value }))}
          placeholder="Search action"
          className="h-10 min-w-[220px] rounded border border-gray-300 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filters.entityType}
          onChange={(e) => setFilters((prev) => ({ ...prev, entityType: e.target.value }))}
          className="h-10 min-w-[180px] rounded border border-gray-300 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Types</option>
          <option value="STAFF">Staff</option>
          <option value="POLICY">Policy</option>
          <option value="REQUEST">Request</option>
        </select>
      </div>

      <div className="overflow-hidden rounded border border-gray-200 bg-white">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Done By</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Old</th>
                <th className="px-4 py-3">New</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-gray-500">Loading audit logs...</td>
                </tr>
              ) : logs.length ? (
                logs.map((log) => (
                  <tr key={log.id} className="border-t border-gray-100">
                    <td className="whitespace-nowrap px-4 py-3">{formatDateTime(log.createdAt)}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">{prettyAction(log.action)}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{fullNameOf(log.actor)}</div>
                      <div className="text-xs text-gray-500">{log.actorRole || log.actor?.role || '-'}</div>
                    </td>
                    <td className="px-4 py-3">{log.entityType}</td>
                    <td className="px-4 py-3">{log.entityId || '-'}</td>
                    <td className="max-w-[220px] px-4 py-3 text-xs text-gray-600">{compactJson(log.oldValue)}</td>
                    <td className="max-w-[220px] px-4 py-3 text-xs text-gray-600">{compactJson(log.newValue)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-gray-500">No audit logs found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
