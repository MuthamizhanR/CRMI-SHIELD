import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { doc, getDoc, updateDoc, collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { useAuth } from '../AuthContext';
import { Ticket, Comment } from '../types';
import { formatDistanceToNow, format } from 'date-fns';
import { ThumbsUp, ArrowLeft, ShieldAlert, Send, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';

const STATUS_OPTIONS = ['Open', 'Under Review', 'Raised to Admin', 'Resolved', 'Closed'];

export default function TicketDetails({ ticketId, onBack, onClone }: { ticketId: string, onBack: () => void, onClone?: (ticket: Ticket) => void }) {
  const { profile } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentAnon, setCommentAnon] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubTicket = onSnapshot(doc(db, 'tickets', ticketId), (doc) => {
      if (doc.exists()) {
        setTicket({ id: doc.id, ...doc.data() } as Ticket);
      }
      setLoading(false);
    }, (error) => console.error(error));

    const q = query(collection(db, 'comments'), orderBy('createdAt', 'asc'));
    const unsubComments = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Comment))
        .filter(c => c.ticketId === ticketId);
      setComments(data);
    }, (error) => console.error(error));

    return () => { unsubTicket(); unsubComments(); };
  }, [ticketId]);

  const handleStatusChange = async (status: string) => {
    if (!profile || !['rep', 'admin', 'comm'].includes(profile.role)) return;
    await updateDoc(doc(db, 'tickets', ticketId), { status });
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newComment.trim()) return;

    await addDoc(collection(db, 'comments'), {
      ticketId,
      content: newComment.trim(),
      authorId: profile.id,
      authorName: commentAnon ? 'Anonymous Intern' : profile.displayName,
      isAnonymous: commentAnon,
      isOfficialResponse: ['rep', 'admin', 'comm'].includes(profile.role),
      createdAt: serverTimestamp()
    });
    setNewComment('');
  };

  
  const handleDeleteComment = async (commentId: string) => {
    
    try {
      await deleteDoc(doc(db, 'comments', commentId));
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const handleDeleteTicket = async () => {
    
    try {
      await deleteDoc(doc(db, 'tickets', ticketId));
      onBack();
    } catch (error) {
      console.error('Error deleting ticket:', error);
    }
  };

  const exportPDF = async () => {
    // We use window.print() and CSS @media print handles the styling
    // to only show the #ticket-pdf-content element.
    window.print();
  };

  if (loading || !ticket) {
    return <div className="p-8 text-center text-slate-500 dark:text-slate-400 animate-pulse">Loading ticket details...</div>;
  }

  const isResolvedOrClosed = ticket.status === 'Resolved' || ticket.status === 'Closed';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center no-print">
        <button onClick={onBack} className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Feed
        </button>
        
        {isResolvedOrClosed && onClone && (
          <button 
            onClick={() => onClone(ticket)}
            className="flex items-center gap-2 text-sm font-semibold bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800/50 px-3 py-1.5 rounded-lg hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
          >
            <ShieldAlert className="w-4 h-4" /> Re-raise Similar Issue
          </button>
        )}
        {(profile?.role === 'admin' || profile?.role === 'rep') && (
          <button 
            onClick={handleDeleteTicket}
            className="flex items-center gap-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors ml-auto md:ml-4"
          >
            <Trash2 className="w-4 h-4" /> Delete Ticket
          </button>
        )}

      </div>

      <div id="ticket-pdf-content" className="print-content skeuo-card rounded-xl overflow-hidden transition-colors duration-200">
        <div className="p-6 md:p-8">
          <div className="flex justify-between items-start mb-6 gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400">
                  {ticket.department}
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                  {ticket.location}
                </span>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                  {ticket.category}
                </span>
                {ticket.severity === 'Code Red' && (
                  <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/50">
                    <ShieldAlert className="w-3 h-3" /> Code Red
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 leading-tight mb-2">
                {ticket.title}
              </h1>
              <div className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-300 sensitive">
                  {ticket.isAnonymous ? 'Anonymous Intern' : ticket.authorName}
                </span>
                <span>•</span>
                <span>{ticket.createdAt?.toDate() ? format(ticket.createdAt.toDate(), 'MMM d, yyyy h:mm a') : 'Just now'}</span>
              </div>
            </div>

            {(profile?.role === 'rep' || profile?.role === 'admin' || profile?.role === 'comm') && (
              <select
                value={ticket.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="px-3 py-1.5 text-sm font-semibold rounded-lg border-2 border-slate-200 dark:border-slate-600 outline-none bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors cursor-pointer"
              >
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
            {profile?.role !== 'rep' && profile?.role !== 'admin' && profile?.role !== 'comm' && (
              <span className="px-3 py-1.5 text-sm font-semibold rounded-lg border-2 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {ticket.status}
              </span>
            )}
          </div>

          <div className="prose prose-sm max-w-none text-slate-700 dark:text-slate-300 mb-8 whitespace-pre-wrap">
            {ticket.description}
          </div>

          {/* Dynamic Data Blocks */}
          {(ticket.misallocatedTo || ticket.brokenItem || ticket.delayedTaskTime || ticket.shiftStart) && (
            <div className="skeuo-card-depressed rounded-lg p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ticket.misallocatedTo && (
                <div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Should be done by</p>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{ticket.misallocatedTo}</p>
                </div>
              )}
              {ticket.brokenItem && (
                <div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Broken Item</p>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{ticket.brokenItem}</p>
                </div>
              )}
              {ticket.delayedTaskTime && (
                <div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Time Assigned</p>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{ticket.delayedTaskTime}</p>
                </div>
              )}
              {ticket.shiftStart && ticket.shiftEnd && (
                <div className="col-span-1 sm:col-span-2">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Shift Violation</p>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {format(new Date(ticket.shiftStart), 'MMM d, h:mm a')} — {format(new Date(ticket.shiftEnd), 'MMM d, h:mm a')}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800/50">
                <ThumbsUp className="w-4 h-4" /> {ticket.upvotes} Facing This
              </span>
            </div>
            
            {(profile?.role === 'rep' || profile?.role === 'admin' || profile?.role === 'comm') && (
              <button 
                onClick={exportPDF}
                className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors underline no-print"
              >
                Export as PDF (For HOD)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="skeuo-card rounded-xl p-6 md:p-8 transition-colors duration-200 no-print">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6">Discussion</h3>
        
        <div className="space-y-6 mb-8">
          {comments.map(c => (
            <div key={c.id} className={clsx("p-4 rounded-lg", c.isOfficialResponse ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/50" : "skeuo-card-depressed")}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={clsx("text-sm font-bold sensitive", c.isOfficialResponse ? "text-green-800 dark:text-green-400" : "text-slate-900 dark:text-slate-100")}>
                    {c.authorName}
                  </span>
                  {c.isOfficialResponse && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-green-200 dark:bg-green-800/50 text-green-800 dark:text-green-300">
                      Committee Rep
                    </span>
                  )}
                </div>
                
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  {c.createdAt?.toDate() ? formatDistanceToNow(c.createdAt.toDate(), { addSuffix: true }) : 'Just now'}
                  {(profile?.role === 'admin' || profile?.role === 'rep') && (
                    <button 
                      onClick={() => handleDeleteComment(c.id)}
                      className="text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-colors p-1"
                      title="Delete Comment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </span>
              </div>

              <p className={clsx("text-sm whitespace-pre-wrap", c.isOfficialResponse ? "text-green-900 dark:text-green-100" : "text-slate-700 dark:text-slate-300")}>
                {c.content}
              </p>
            </div>
          ))}
          {comments.length === 0 && (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">No comments yet. Be the first to verify this issue.</p>
          )}
        </div>

        <form onSubmit={handleAddComment} className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-6">
          <textarea
            required
            rows={3}
            placeholder="Add a comment or verify this issue..."
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
            className="w-full px-4 py-3 skeuo-input rounded-lg text-sm text-slate-900 dark:text-slate-100 resize-none mb-3"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={commentAnon}
                onChange={e => setCommentAnon(e.target.checked)}
                className="w-4 h-4 border-2 border-slate-300 dark:border-slate-600 rounded cursor-pointer checked:bg-slate-900 dark:checked:bg-slate-100"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-slate-100">Post Anonymously</span>
            </label>
            <button
              type="submit"
              disabled={!newComment.trim()}
              className="flex items-center gap-2 skeuo-btn-primary py-2 px-5 rounded-lg text-sm font-semibold disabled:opacity-50 flex items-center gap-2"
            >
              <Send className="w-4 h-4" /> Post Comment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
