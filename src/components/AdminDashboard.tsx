import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { UserProfile, Ticket } from '../types';
import { ShieldCheck, UserCog, AlertCircle, BarChart3, Download } from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '../AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const { user: currentUser, profile } = useAuth();
  const isSuperAdmin = currentUser?.email === 'muthuraj20122003@gmail.com' || currentUser?.email === '112111103@jipmer.ac.in';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersSnap, ticketsSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'))),
        getDocs(query(collection(db, 'tickets')))
      ]);
      
      setUsers(usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserProfile)));
      setTickets(ticketsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ticket)));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const confirmRemoveUser = async (userId: string) => {
    try {
      await deleteDoc(doc(db, 'users', userId));
      setUsers(users.filter(u => u.id !== userId));
      setUserToDelete(null);
    } catch (err: any) {
      setError("Failed to remove user: " + err.message);
      setUserToDelete(null);
    }
  };

  const handleRoleChange = async (userId: string, newRole: 'intern' | 'comm' | 'rep' | 'admin') => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err: any) {
      setError("Failed to update role: " + err.message);
    }
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Title', 'Category', 'Department', 'Status', 'Severity', 'Upvotes', 'Created At'];
    const csvContent = [
      headers.join(','),
      ...tickets.map(t => {
        return [
          t.id,
          `"${t.title.replace(/"/g, '""')}"`,
          `"${t.category}"`,
          `"${t.department}"`,
          t.status,
          t.severity,
          t.upvotes,
          t.createdAt?.toDate ? t.createdAt.toDate().toISOString() : ''
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'tickets_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500 dark:text-slate-400 animate-pulse">Loading Admin Dashboard...</div>;
  }

  // Calculate tickets per department
  const departmentCounts = tickets.reduce((acc, ticket) => {
    acc[ticket.department] = (acc[ticket.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(departmentCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const totalTickets = tickets.length;
  const openTickets = tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length;
  const codeRedTickets = tickets.filter(t => t.severity === 'Code Red').length;

  let topDept = 'None';
  let maxDeptCount = 0;
  chartData.forEach(d => {
    if (d.count > maxDeptCount) {
      maxDeptCount = d.count;
      topDept = d.name;
    }
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Analytics Section - Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        
        {/* Total Tickets */}
        <div className="skeuo-card rounded-xl p-6 flex flex-col justify-center">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Total Tickets</p>
          <div className="text-4xl font-bold text-slate-900 dark:text-slate-100">{totalTickets}</div>
        </div>

        {/* Open Tickets */}
        <div className="skeuo-card rounded-xl p-6 flex flex-col justify-center">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Open Issues</p>
          <div className="text-4xl font-bold text-slate-900 dark:text-slate-100">{openTickets}</div>
        </div>

        {/* Code Red */}
        <div className="skeuo-card rounded-xl p-6 flex flex-col justify-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-red-500/5 dark:bg-red-900/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <p className="text-sm font-semibold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> Code Red
          </p>
          <div className="text-4xl font-bold text-red-600 dark:text-red-400">{codeRedTickets}</div>
        </div>

        {/* Top Department */}
        <div className="skeuo-card rounded-xl p-6 flex flex-col justify-center">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Top Dept</p>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">{topDept}</div>
          <div className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">{maxDeptCount} tickets</div>
        </div>

        {/* Chart */}
        <div className="skeuo-card rounded-xl p-6 md:col-span-2 lg:col-span-4 transition-colors duration-200">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Tickets by Department</h2>
          </div>
          
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  cursor={{ fill: '#334155', opacity: 0.1 }}
                />
                <Bar dataKey="count" fill="#14b8a6" radius={[4, 4, 0, 0]} name="Tickets" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* User Management Section */}
      {profile?.role === 'admin' && (
      <div className="skeuo-card rounded-xl p-6 md:p-8 transition-colors duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Admin Portal</h2>
          </div>
          <button 
            onClick={exportToCSV}
            className="skeuo-btn-primary py-2 px-4 rounded-lg flex items-center justify-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" /> Export Tickets CSV
          </button>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">Manage interns and approve committee representatives.</p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg flex items-start gap-3 text-sm border border-red-100 dark:border-red-800/50">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
            <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-100 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-200 sensitive">{u.displayName}</td>
                  <td className="px-4 py-3 sensitive">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={clsx(
                      "px-2.5 py-1 text-[10px] font-bold rounded uppercase",
                      u.role === 'admin' ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400" :
                      u.role === 'comm' ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400" :
                      u.role === 'rep' ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400" :
                      "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                    )}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isSuperAdmin && u.id !== currentUser?.uid && (
                      <div className="flex items-center justify-end gap-2">
                        <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as 'intern' | 'comm' | 'rep' | 'admin')}
                        className="skeuo-input px-3 py-1.5 text-xs font-semibold rounded outline-none cursor-pointer"
                      >
                        <option value="intern">Intern</option>
                        <option value="comm">Committee</option>
                        <option value="rep">Representative</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button 
                        onClick={() => setUserToDelete(u.id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                        title="Remove User"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {userToDelete && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full shadow-xl border border-slate-200 dark:border-slate-700">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">Remove User</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Are you sure you want to remove this user? This will delete their profile from the portal.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => confirmRemoveUser(userToDelete)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium"
              >
                Remove User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
