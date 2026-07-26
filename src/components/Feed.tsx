import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { Ticket } from '../types';
import { useAuth } from '../AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ThumbsUp, MessageSquare, AlertTriangle, Clock, ShieldCheck } from 'lucide-react';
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
  "Academics / Scut Work": "text-blue-600",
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
  const [filter, setFilter] = useState<'trending' | 'recent' | 'open' | 'resolved'>('recent');

  useEffect(() => {
    const q = query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ticketsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ticket));
      setTickets(ticketsData);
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

  const getFilteredTickets = () => {
    let result = [...tickets];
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
    return <div className="text-center py-12 text-slate-500 dark:text-slate-400 animate-pulse">Loading feed...</div>;
  }

  const filteredTickets = getFilteredTickets();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-6 gap-4 h-auto lg:h-[calc(100vh-8rem)] min-h-[700px]">
      
      {/* Recent Issues Feed (Large) */}
      <section className="lg:col-span-8 lg:row-span-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col overflow-hidden transition-colors duration-200">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center bg-slate-50/50 dark:bg-slate-800/50 shrink-0">
          <h2 className="font-bold text-slate-700 dark:text-slate-200">Trending Batch Issues</h2>
          <div className="flex w-full sm:w-auto bg-white dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-700 shadow-sm overflow-x-auto hide-scrollbar">
            <button 
              onClick={() => setFilter('recent')}
              className={clsx("px-3 py-1.5 sm:py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 flex-1 sm:flex-none", filter === 'recent' ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200")}
            >
              Recent
            </button>
            <button 
              onClick={() => setFilter('trending')}
              className={clsx("px-3 py-1.5 sm:py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 flex-1 sm:flex-none", filter === 'trending' ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200")}
            >
              Trending
            </button>
            <button 
              onClick={() => setFilter('open')}
              className={clsx("px-3 py-1.5 sm:py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 flex-1 sm:flex-none", filter === 'open' ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200")}
            >
              Open
            </button>
            <button 
              onClick={() => setFilter('resolved')}
              className={clsx("px-3 py-1.5 sm:py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 flex-1 sm:flex-none", filter === 'resolved' ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200")}
            >
              Resolved
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredTickets.length === 0 ? (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400 text-sm">
              No tickets found.
            </div>
          ) : (
            filteredTickets.map(ticket => (
              <div 
                key={ticket.id} 
                onClick={() => onSelectTicket(ticket)}
                className="p-4 border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer"
              >
                <div className="flex justify-between items-center mb-1 gap-2">
                  <span className={clsx("text-[10px] font-bold uppercase tracking-widest truncate", CATEGORY_COLORS[ticket.category] || "text-slate-600 dark:text-slate-400")}>
                    {ticket.category}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 text-right">
                    {ticket.createdAt?.toDate() ? formatDistanceToNow(ticket.createdAt.toDate(), { addSuffix: true }) : 'Just now'} <span className="hidden sm:inline">• {ticket.department}</span>
                  </span>
                </div>
                
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 leading-tight mb-2 line-clamp-2">
                  {ticket.title}
                </h3>
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={(e) => handleUpvote(ticket, e)}
                      className={clsx(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors border",
                        ticket.upvotedBy.includes(profile?.id || '') 
                          ? "bg-blue-600 text-white border-blue-600" 
                          : "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-800/50 hover:bg-blue-100 dark:hover:bg-blue-900/50"
                      )}
                    >
                      <span>{ticket.upvotedBy.includes(profile?.id || '') ? '✔ Voted' : '👤 Facing This Too'}</span> 
                      <span className={ticket.upvotedBy.includes(profile?.id || '') ? "text-blue-100" : "text-blue-500 dark:text-blue-400"}>({ticket.upvotes})</span>
                    </button>
                    <button className="text-slate-400 dark:text-slate-500 text-xs font-medium px-2 py-1.5 flex items-center gap-1 hover:text-slate-600 dark:hover:text-slate-300">
                      <MessageSquare className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Comments</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {ticket.severity === 'Code Red' && (
                      <span className="px-2.5 py-1 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 text-[10px] font-bold rounded uppercase animate-pulse border border-red-200 dark:border-red-800/50">Code Red</span>
                    )}
                    <span className={clsx("px-2.5 py-1 text-[10px] font-bold rounded uppercase border border-transparent dark:border-slate-600", STATUS_COLORS[ticket.status])}>
                      {ticket.status}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Code Red Alert Box (Small/Alert) */}
      {tickets.some(t => t.severity === 'Code Red' && t.status !== 'Resolved' && t.status !== 'Closed') ? (
        <section className="lg:col-span-4 lg:row-span-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-2xl p-4 shadow-sm flex flex-col justify-center transition-colors duration-200">
          <div className="flex items-center gap-2 mb-3">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-red-400 dark:bg-red-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 dark:bg-red-600"></span>
            </span>
            <h2 className="font-bold text-red-800 dark:text-red-400 uppercase text-xs tracking-tighter">Live: Code Red Security</h2>
          </div>
          <div className="bg-white dark:bg-slate-800/50 rounded-xl border border-red-100 dark:border-red-900/50 p-3 shadow-inner">
            <p className="text-sm text-red-900 dark:text-red-200 font-bold mb-1 italic line-clamp-1">
              {tickets.find(t => t.severity === 'Code Red' && t.status !== 'Resolved' && t.status !== 'Closed')?.title}
            </p>
            <p className="text-xs text-red-600 dark:text-red-400 mb-3 truncate">
              {tickets.find(t => t.severity === 'Code Red' && t.status !== 'Resolved' && t.status !== 'Closed')?.department}
            </p>
            <div className="flex items-center gap-2">
              <div className="h-1 flex-1 bg-red-100 dark:bg-red-900/50 rounded-full">
                <div className="h-1 w-2/3 bg-red-500 dark:bg-red-500 rounded-full"></div>
              </div>
              <span className="text-[10px] font-bold text-red-700 dark:text-red-400">Tracking</span>
            </div>
          </div>
        </section>
      ) : (
        <section className="lg:col-span-4 lg:row-span-2 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-900/30 rounded-2xl p-4 shadow-sm flex flex-col justify-center items-center text-center transition-colors duration-200">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-2">
            <ShieldCheck className="w-6 h-6 text-green-600 dark:text-green-500" />
          </div>
          <h2 className="font-bold text-green-800 dark:text-green-500 uppercase text-xs tracking-tighter mb-1">System Secure</h2>
          <p className="text-xs text-green-600 dark:text-green-600/70">No active Code Red threats detected.</p>
        </section>
      )}

      {/* Manpower Deficit / Shift Violation (Stats) */}
      <section className="lg:col-span-4 lg:row-span-2 bg-slate-900 dark:bg-slate-950 rounded-2xl p-5 text-white flex flex-col justify-between shadow-lg shadow-slate-200 dark:shadow-none border border-slate-800 transition-colors duration-200">
        <div>
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Shift Violation Audit</h2>
          <div className="text-4xl font-light mb-1">
            {tickets.filter(t => t.category === 'Shift Violation').length}
            <span className="text-lg text-slate-500 font-medium ml-1">Reports</span>
          </div>
          <p className="text-xs text-slate-400">Total shift violations logged.</p>
        </div>
        <div className="flex gap-1 h-8 items-end opacity-50">
          {[...Array(6)].map((_, i) => (
            <div key={i} className={clsx("flex-1 rounded-sm", tickets.filter(t => t.category === 'Shift Violation').length > i ? "bg-blue-500" : "bg-slate-700")} style={{ height: `${Math.max(20, Math.random() * 100)}%` }}></div>
          ))}
        </div>
      </section>

      {/* Rep Response / Status (Medium) */}
      <section className="lg:col-span-8 lg:row-span-2 bg-blue-600 dark:bg-blue-800 rounded-2xl p-5 text-white flex flex-col justify-between shadow-sm transition-colors duration-200">
        <div className="flex justify-between items-start">
          <div className="flex-1 pr-4">
            <h2 className="text-xs font-bold text-blue-200 uppercase tracking-widest mb-1">Latest Rep Action</h2>
            <p className="text-lg sm:text-xl font-bold leading-tight line-clamp-2">
              {tickets.filter(t => t.status === 'Raised to Admin' || t.status === 'Under Review')[0]?.title || "No current issues raised to administration."}
            </p>
          </div>
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-full flex items-center justify-center text-xl shrink-0">📢</div>
        </div>
        <div className="flex items-center gap-4 mt-2">
          <span className="text-sm text-blue-100 font-medium">
            {tickets.filter(t => t.status === 'Raised to Admin' || t.status === 'Under Review').length} issues currently under active investigation.
          </span>
        </div>
      </section>

      {/* Logistics / Hardware Map (Medium) */}
      <section className="lg:col-span-4 lg:row-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm flex flex-col transition-colors duration-200">
        <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">Hardware Down Report</h2>
        <div className="flex-1 space-y-2 overflow-y-auto min-h-0">
          {tickets.filter(t => t.category === 'Hardware Down').slice(0, 3).map((t, i) => (
            <div key={i} className="flex items-center justify-between text-xs p-2 bg-slate-50 dark:bg-slate-900/50 rounded border border-slate-100 dark:border-slate-700">
              <span className="font-medium truncate max-w-[120px] dark:text-slate-300">{t.brokenItem || t.title}</span>
              <span className="text-red-500 dark:text-red-400 font-bold uppercase text-[9px] shrink-0 ml-2">{t.department}</span>
            </div>
          ))}
          {tickets.filter(t => t.category === 'Hardware Down').length === 0 && (
            <div className="text-center text-xs text-slate-400 py-4">No hardware reports</div>
          )}
        </div>
        <button className="mt-3 w-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors text-slate-600 dark:text-slate-300 text-xs font-bold py-2 rounded uppercase tracking-wide">Generate Estate PDF</button>
      </section>

    </div>
  );
}

