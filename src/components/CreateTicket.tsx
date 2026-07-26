import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../AuthContext';
import { Ticket, TicketCategory, TicketSeverity } from '../types';
import { AlertCircle, ShieldAlert } from 'lucide-react';
import { clsx } from 'clsx';

const CATEGORIES: TicketCategory[] = [
  "Safety & Security",
  "Infrastructure & Amenities",
  "Stipend & Admin",
  "Academics / Scut Work",
  "Toxicity / Harassment",
  "Hardware Down",
  "Delayed Task Assignment",
  "Inter-Departmental Block",
  "Shift Violation"
];

const DEPARTMENTS = [
  "General Medicine", "General Surgery", "OBGYN", "Pediatrics", "Orthopedics",
  "Psychiatry", "Emergency/Casualty", "ICU/MICU", "NICU/PICU", "Blood Bank", "Radiology"
];

const ROLES_TO_DELEGATE = [
  "DRL", "Nursing", "Junior Resident", "Phlebotomist", "Clerk/Admin", "Other"
];

export default function CreateTicket({ onCreated, initialData }: { onCreated: () => void, initialData?: Ticket | null }) {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TicketCategory>("Infrastructure & Amenities");
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState<TicketSeverity>("Routine");
  const [isAnonymous, setIsAnonymous] = useState(false);
  
  // Specific states
  const [misallocatedTo, setMisallocatedTo] = useState('');
  const [brokenItem, setBrokenItem] = useState('');
  const [shiftStart, setShiftStart] = useState('');
  const [shiftEnd, setShiftEnd] = useState('');
  const [delayedTaskTime, setDelayedTaskTime] = useState('');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDescription(initialData.description);
      setCategory(initialData.category);
      setDepartment(initialData.department);
      setLocation(initialData.location);
      setSeverity(initialData.severity);
      setIsAnonymous(initialData.isAnonymous);
      
      if (initialData.misallocatedTo) setMisallocatedTo(initialData.misallocatedTo);
      if (initialData.brokenItem) setBrokenItem(initialData.brokenItem);
      if (initialData.shiftStart) setShiftStart(initialData.shiftStart);
      if (initialData.shiftEnd) setShiftEnd(initialData.shiftEnd);
      if (initialData.delayedTaskTime) setDelayedTaskTime(initialData.delayedTaskTime);
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    setError('');

    try {
      await addDoc(collection(db, 'tickets'), {
        title,
        description,
        category,
        department,
        location,
        isAnonymous,
        authorId: profile.id,
        authorName: isAnonymous ? 'Anonymous Intern' : profile.displayName,
        severity,
        status: 'Open',
        upvotes: 1,
        upvotedBy: [profile.id],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        misallocatedTo: category === 'Academics / Scut Work' ? misallocatedTo : null,
        brokenItem: category === 'Hardware Down' ? brokenItem : null,
        delayedTaskTime: category === 'Delayed Task Assignment' ? delayedTaskTime : null,
        shiftStart: category === 'Shift Violation' ? shiftStart : null,
        shiftEnd: category === 'Shift Violation' ? shiftEnd : null,
      });
      onCreated();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 md:p-8 transition-colors duration-200">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">Report an Issue</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Create a ticket to alert the Intern Working Committee.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg flex items-start gap-3 text-sm border border-red-100 dark:border-red-800/50">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-900 dark:text-slate-200 mb-1.5">Department / Ward</label>
            <select
              required
              value={department}
              onChange={e => setDepartment(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-slate-100 text-sm"
            >
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-900 dark:text-slate-200 mb-1.5">Exact Location</label>
            <input
              type="text"
              required
              placeholder="e.g., NICU, Surgery Duty Room"
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-slate-200 mb-1.5">Category</label>
          <select
            required
            value={category}
            onChange={e => setCategory(e.target.value as TicketCategory)}
            className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-slate-100 text-sm"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Dynamic Fields based on Category */}
        {category === 'Academics / Scut Work' && (
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800/50">
            <label className="block text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1.5">Who should actually be doing this?</label>
            <select
              value={misallocatedTo}
              onChange={e => setMisallocatedTo(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-700/50 rounded-lg outline-none text-slate-900 dark:text-slate-100 text-sm"
            >
              <option value="">Select Role</option>
              {ROLES_TO_DELEGATE.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        )}

        {category === 'Hardware Down' && (
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800/50">
            <label className="block text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1.5">Broken Item</label>
            <input
              type="text"
              placeholder="e.g., Barcode Printer, ECG Machine"
              required
              value={brokenItem}
              onChange={e => setBrokenItem(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-700/50 rounded-lg outline-none text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
        )}

        {category === 'Delayed Task Assignment' && (
          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-100 dark:border-amber-800/50">
            <label className="block text-sm font-semibold text-amber-900 dark:text-amber-300 mb-1.5">Time list was given</label>
            <input
              type="time"
              required
              value={delayedTaskTime}
              onChange={e => setDelayedTaskTime(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-700/50 rounded-lg outline-none text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
        )}

        {category === 'Shift Violation' && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-100 dark:border-red-800/50 grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-red-900 dark:text-red-300 mb-1.5">Shift Start</label>
              <input
                type="datetime-local"
                required
                value={shiftStart}
                onChange={e => setShiftStart(e.target.value)}
                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-700/50 rounded-lg outline-none text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-red-900 dark:text-red-300 mb-1.5">Forced End</label>
              <input
                type="datetime-local"
                required
                value={shiftEnd}
                onChange={e => setShiftEnd(e.target.value)}
                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-700/50 rounded-lg outline-none text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-slate-200 mb-1.5">Title</label>
          <input
            type="text"
            required
            placeholder="Brief summary of the issue"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-slate-100 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-slate-200 mb-1.5">Description</label>
          <textarea
            required
            rows={5}
            placeholder="Provide details..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-slate-100 text-sm resize-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4 border-t border-b border-slate-200 dark:border-slate-700">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={e => setIsAnonymous(e.target.checked)}
                className="w-5 h-5 border-2 border-slate-300 dark:border-slate-600 rounded cursor-pointer peer appearance-none checked:bg-slate-900 dark:checked:bg-slate-100 checked:border-slate-900 dark:checked:border-slate-100 transition-colors"
              />
              <svg className="absolute w-3.5 h-3.5 left-0.5 top-0.5 text-white dark:text-slate-900 pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-black dark:group-hover:text-white transition-colors">Post Anonymously</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Your name will be hidden from everyone (including reps).</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center">
              <input
                type="checkbox"
                checked={severity === 'Code Red'}
                onChange={e => setSeverity(e.target.checked ? 'Code Red' : 'Routine')}
                className="w-5 h-5 border-2 border-slate-300 dark:border-slate-600 rounded cursor-pointer peer appearance-none checked:bg-red-600 checked:border-red-600 transition-colors"
              />
              <svg className="absolute w-3.5 h-3.5 left-0.5 top-0.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-red-600 flex items-center gap-1"><ShieldAlert className="w-4 h-4" /> Code Red</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Mark as urgent (e.g. active safety threat).</p>
            </div>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Ticket'}
        </button>
      </form>
    </div>
  );
}
