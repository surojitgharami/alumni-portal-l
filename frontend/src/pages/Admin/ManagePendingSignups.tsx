import React, { useState, useEffect } from 'react';
import { CheckCircle, Trash2, Loader2, Check, AlertCircle } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/Card';
import api from '../../services/api';

interface PendingSignup {
  id: string;
  name: string;
  email: string;
  department: string;
  registration_number: string;
  passout_year: number;
  phone: string;
  status: string;
  created_at: string;
}

export default function ManagePendingSignups() {
  const [requests, setRequests] = useState<PendingSignup[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterStatus, setFilterStatus] = useState('pending');

  useEffect(() => {
    fetchRequests();
  }, [filterStatus]);

  const fetchRequests = async () => {
    try {
      setError('');
      const response = await api.get(`/api/admin/pending-signups/?status=${filterStatus}`);
      setRequests(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch pending signups');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string, name: string) => {
    setActionLoading(`approve-${id}`);
    setError('');
    setSuccess('');

    try {
      await api.post(`/api/admin/pending-signups/${id}/approve`);
      setSuccess(`${name}'s signup has been approved. They can now log in.`);
      await fetchRequests();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to approve signup');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to reject ${name}'s signup request? This action cannot be undone.`)) {
      return;
    }

    setActionLoading(`reject-${id}`);
    setError('');
    setSuccess('');

    try {
      await api.post(`/api/admin/pending-signups/${id}/reject`);
      setSuccess(`${name}'s signup request has been rejected.`);
      await fetchRequests();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to reject signup');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: string } = {
      pending: 'bg-yellow-50 text-yellow-800',
      approved: 'bg-green-50 text-green-800',
      rejected: 'bg-red-50 text-red-800'
    };
    return badges[status] || 'bg-gray-50 text-gray-800';
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Pending Signups</h1>
          <p className="text-gray-600">Review and approve/reject signup requests from users not in the registration database</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-800 text-sm flex items-start gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 text-green-800 text-sm flex items-center gap-2">
            <Check className="w-5 h-5 flex-shrink-0" />
            {success}
          </div>
        )}

        <Card>
          {/* Filter Tabs */}
          <div className="mb-6 flex gap-4 border-b border-gray-200">
            {['pending', 'approved', 'rejected'].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`pb-2 px-4 font-medium text-sm transition-colors border-b-2 ${
                  filterStatus === status
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span className="ml-2 text-gray-600">Loading pending signups...</span>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 mb-1">No {filterStatus} signups</p>
              <p className="text-sm text-gray-400">
                {filterStatus === 'pending' ? 'All signup requests have been reviewed!' : 'No signups found.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Department</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Passout Year</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Phone</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-900 font-medium">{req.name}</td>
                      <td className="px-6 py-4 text-gray-600">{req.email}</td>
                      <td className="px-6 py-4 text-gray-600">{req.department}</td>
                      <td className="px-6 py-4 text-gray-600">{req.passout_year}</td>
                      <td className="px-6 py-4 text-gray-600">{req.phone}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(req.status)}`}>
                          {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right flex gap-2 justify-end items-center">
                        {req.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(req.id, req.name)}
                              disabled={actionLoading !== null}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 flex items-center gap-2 text-sm"
                              title="Approve"
                            >
                              {actionLoading === `approve-${req.id}` ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  Approving
                                </>
                              ) : (
                                <>
                                  <Check className="w-4 h-4" />
                                  Approve
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => handleReject(req.id, req.name)}
                              disabled={actionLoading !== null}
                              className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                              title="Reject"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {req.status !== 'pending' && (
                          <span className="text-gray-500 text-sm">{req.status === 'approved' ? 'User created' : 'Rejected'}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
}
