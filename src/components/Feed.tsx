import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove, deleteDoc } from 'firebase/firestore';
import { Ticket } from '../types';
import { useAuth } from '../AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ThumbsUp, MessageSquare, AlertTriangle, ShieldCheck, CheckCircle2, AlertCircle, Clock, ServerCrash, Trash2, Download } from 'lucide-react';
import { clsx } from 'clsx';

const STATUS_COLORS: Record<string, string> = {
  'Open': 'bg-slate-100 text-slate-700',
  'Under Review': 'bg-slate-200 text-slate-600',
  'Raised to Admin': 'bg-amber-100 text-amber-700',
  'Resolved': 'bg-green-100 text-green-700',
  'Closed': 'bg-slate-200 text-slate-500',
};

const CATEGORY_COLORS: Record<string, string> = {
  "Safety & Security": "text-red-600",
  "Infrastructure & Amenities": "text-orange-600",
  "Stipend & Admin": "text-green-600",
  "Academics / Scut Work": "text-teal-600",
  "Toxicity / Harassment": "text-purple-600",
  "Hardware Down": "text-slate-600",
  "Delayed Task Assignment": "text-amber-600",
  "Inter-Departmental Block": "text-indigo-600",
  "Shift Violation": "text-pink-600"
};

export default function Feed({ onSelectTicket }: { onSelectTicket: (ticket: Ticket) => void }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();
  const isAdminOrRep = profile?.role === 'admin' || profile?.role === 'rep';
  const [filter, setFilter] = useState<'trending' | 'recent' | 'open' | 'resolved'>('recent');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ticketsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ticket));
      setTickets(ticketsData);
      setLoading(false);
    }, (error) => {
      console.error("Feed snapshot error:", error);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleUpvote = async (ticket: Ticket, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!profile) return;
    const ticketRef = doc(db, 'tickets', ticket.id);
    const hasUpvoted = ticket.upvotedBy.includes(profile.id);
    
    if (hasUpvoted) {
      await updateDoc(ticketRef, {
        upvotedBy: arrayRemove(profile.id),
        upvotes: ticket.upvotes - 1
      });
    } else {
      await updateDoc(ticketRef, {
        upvotedBy: arrayUnion(profile.id),
        upvotes: ticket.upvotes + 1
      });
    }
  };

  
  const handleDeleteTicket = async (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      await deleteDoc(doc(db, 'tickets', ticketId));
    } catch (error) {
      console.error('Error deleting ticket:', error);
    }
  };

  const getFilteredTickets = () => {
    let result = [...tickets];
    
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.department.toLowerCase().includes(q));
    }

    if (categoryFilter !== 'All') {
      result = result.filter(t => t.category === categoryFilter);
    }
    
    if (filter === 'trending') {
      result.sort((a, b) => b.upvotes - a.upvotes);
    } else if (filter === 'open') {
      result = result.filter(t => t.status !== 'Resolved' && t.status !== 'Closed');
    } else if (filter === 'resolved') {
      result = result.filter(t => t.status === 'Resolved' || t.status === 'Closed');
    }
    return result;
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500 dark:text-slate-400 animate-pulse">Loading dashboard...</div>;
  }

  const filteredTickets = getFilteredTickets();
  const activeCodeReds = tickets.filter(t => t.severity === 'Code Red' && t.status !== 'Resolved' && t.status !== 'Closed');
  const shiftViolations = tickets.filter(t => t.category === 'Shift Violation');
  const hardwareDown = tickets.filter(t => t.category === 'Hardware Down');
  
  const categories = ['All', ...Object.keys(CATEGORY_COLORS)];

  const exportToCSV = () => {
    const headers = ['ID', 'Title', 'Category', 'Department', 'Status', 'Severity', 'Upvotes', 'Created At'];
    const csvContent = [
      headers.join(','),
      ...filteredTickets.map(t => {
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
    link.setAttribute('download', 'filtered_tickets.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6 print-content">
      
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="skeuo-card rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total Open Issues</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed').length}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-teal-50 dark:bg-teal-900/30 flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          </div>
        </div>
        
        <div className={clsx(
          "rounded-xl p-5 border shadow-sm flex items-center justify-between transition-colors",
          activeCodeReds.length > 0 
            ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/50" 
            : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
        )}>
          <div>
            <p className={clsx("text-sm font-semibold", activeCodeReds.length > 0 ? "text-red-700 dark:text-red-400" : "text-slate-500 dark:text-slate-400")}>Active Code Reds</p>
            <p className={clsx("text-2xl font-bold", activeCodeReds.length > 0 ? "text-red-700 dark:text-red-400" : "text-slate-900 dark:text-slate-100")}>{activeCodeReds.length}</p>
          </div>
          <div className={clsx("w-10 h-10 rounded-full flex items-center justify-center", activeCodeReds.length > 0 ? "bg-red-100 dark:bg-red-900/50" : "bg-green-50 dark:bg-green-900/30")}>
            {activeCodeReds.length > 0 ? (
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 animate-pulse" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
            )}
          </div>
        </div>

        <div className="skeuo-card rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Shift Violations</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{shiftViolations.length}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-pink-50 dark:bg-pink-900/30 flex items-center justify-center">
            <Clock className="w-5 h-5 text-pink-600 dark:text-pink-400" />
          </div>
        </div>

        <div className="skeuo-card rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Hardware Down</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{hardwareDown.length}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
            <ServerCrash className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </div>
        </div>
      </div>

    
      {/* Main Ticket Feed */}
      <div className="skeuo-card rounded-2xl flex flex-col overflow-hidden">
        {/* Feed Headers & Filters */}
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-200/50 dark:bg-slate-800/50">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Issue Reports Feed</h2>
              <button onClick={exportToCSV} className="hidden sm:flex text-slate-400 hover:text-teal-600 transition-colors p-1" title="Export to CSV">
                <Download className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
              <div className="relative w-full sm:w-64">
                <input 
                  type="text" 
                  placeholder="Search issues..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-1.5 pl-9 text-sm skeuo-input rounded-lg"
                />
                <svg className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              <div className="flex skeuo-card-depressed rounded-lg p-1 shadow-sm overflow-x-auto hide-scrollbar w-full sm:w-auto">
                <button 
                  onClick={() => setFilter('recent')}
                  className={clsx("px-4 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 flex-1 sm:flex-none", filter === 'recent' ? "skeuo-card-depressed text-slate-900 dark:text-slate-100" : "skeuo-btn text-slate-700")}
                >
                Recent
              </button>
              <button 
                onClick={() => setFilter('trending')}
                className={clsx("px-4 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 flex-1 xl:flex-none", filter === 'trending' ? "skeuo-card-depressed text-slate-900 dark:text-slate-100" : "skeuo-btn text-slate-700")}
              >
                Trending
              </button>
              <button 
                onClick={() => setFilter('open')}
                className={clsx("px-4 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 flex-1 xl:flex-none", filter === 'open' ? "skeuo-card-depressed text-slate-900 dark:text-slate-100" : "skeuo-btn text-slate-700")}
              >
                Open
              </button>
              <button 
                onClick={() => setFilter('resolved')}
                className={clsx("px-4 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 flex-1 xl:flex-none", filter === 'resolved' ? "skeuo-card-depressed text-slate-900 dark:text-slate-100" : "skeuo-btn text-slate-700")}
              >
                Resolved
              </button>
            </div>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={clsx(
                  "px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors border",
                  categoryFilter === cat 
                    ? "skeuo-card-depressed"
                    : "skeuo-btn"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        
        {/* Ticket List */}
        <div className="divide-y divide-slate-100 dark:divide-slate-700 max-h-[800px] overflow-y-auto">
          {filteredTickets.length === 0 ? (
            <div className="text-center py-16 text-slate-500 dark:text-slate-400 flex flex-col items-center">
              <CheckCircle2 className="w-12 h-12 mb-3 text-slate-300 dark:text-slate-600" />
              <p className="font-semibold text-slate-600 dark:text-slate-300">No tickets found</p>
              <p className="text-sm mt-1">Try adjusting your filters to see more results.</p>
            </div>
          ) : (
            filteredTickets.map(ticket => (
              <div 
                key={ticket.id} 
                onClick={() => onSelectTicket(ticket)}
                className="p-5 sm:p-6 hover:bg-slate-100 dark:hover:bg-slate-700/30 transition-colors cursor-pointer group"
              >
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {ticket.severity === 'Code Red' && (
                    <span className="px-2.5 py-1 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 text-[10px] font-bold rounded uppercase flex items-center gap-1 border border-red-200 dark:border-red-800/50 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping absolute"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 relative"></span>
                      Code Red
                    </span>
                  )}
                  <span className={clsx("text-[10px] font-bold uppercase tracking-widest", CATEGORY_COLORS[ticket.category] || "text-slate-600 dark:text-slate-400")}>
                    {ticket.category}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">•</span>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded shrink-0">
                    {ticket.department}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">•</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-medium shrink-0 ml-auto sm:ml-0">
                    {ticket.createdAt?.toDate() ? formatDistanceToNow(ticket.createdAt.toDate(), { addSuffix: true }) : 'Just now'}
                  </span>
                </div>
                
                <h3 className="font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 leading-tight mb-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors line-clamp-2">
                  {ticket.title}
                </h3>
                
                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <span className={clsx("px-2.5 py-1 text-[10px] font-bold rounded uppercase border border-transparent dark:border-slate-600", STATUS_COLORS[ticket.status])}>
                    {ticket.status}
                  </span>
                  
                  
                  <div className="flex items-center gap-2 ml-auto">
                    {isAdminOrRep && (
                      <button 
                        onClick={(e) => handleDeleteTicket(ticket.id, e)}
                        className="p-1.5 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Delete Ticket"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button 
 
                      onClick={(e) => handleUpvote(ticket, e)}
                      className={clsx(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors border",
                        ticket.upvotedBy.includes(profile?.id || '') 
                          ? "skeuo-btn-primary" 
                          : "skeuo-btn text-slate-700"
                      )}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{ticket.upvotedBy.includes(profile?.id || '') ? 'Voted' : 'Facing This'}</span> 
                      <span className={clsx("ml-1", ticket.upvotedBy.includes(profile?.id || '') ? "text-teal-200" : "text-slate-400")}>{ticket.upvotes}</span>
                    </button>
                    <div className="text-slate-400 dark:text-slate-500 text-xs font-medium px-2 py-1.5 flex items-center gap-1 skeuo-card-depressed rounded-md">
                      <MessageSquare className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Discuss</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      </div>
  );
}

