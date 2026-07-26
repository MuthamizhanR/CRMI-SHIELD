import React, { useState, useEffect, useRef } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, limit, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import { ChatMessage } from '../types';
import { encryptText, decryptText } from '../lib/crypto';
import { Send, Lock, Bell, BellOff, MessageSquare, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';

const DEPARTMENTS = [
  "Medicine",
  "Surgery",
  "Pediatrics",
  "Ob/Gyn",
  "Orthopedics",
  "Emergency"
];

export default function ChatRooms() {
  const { profile } = useAuth();
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'granted') {
      setNotificationsEnabled(true);
    }
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
  }, []);

  const requestNotifications = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          setNotificationsEnabled(true);
        }
      });
    }
  };

  useEffect(() => {
    if (!selectedDept) return;

    const q = query(
      collection(db, 'messages'),
      where('department', '==', selectedDept)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const msgs: ChatMessage[] = [];
      const newDocs = snapshot.docChanges().filter(change => change.type === 'added');
      
      for (const doc of snapshot.docs) {
        const data = doc.data();
        const decryptedText = await decryptText(data.text, selectedDept);
        msgs.push({
          id: doc.id,
          ...data,
          text: decryptedText
        } as ChatMessage);
      }

      msgs.sort((a, b) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return timeA - timeB; // sort ascending
      });

      // Keep only last 50 locally if needed, but let's just show all for now
      setMessages(msgs);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

      // Handle Notifications
      if (notificationsEnabled) {
        newDocs.forEach(async (change) => {
          const docData = change.doc.data();
          if (docData.senderId !== profile?.id && !snapshot.metadata.hasPendingWrites) {
            const decText = await decryptText(docData.text, selectedDept);
            const sender = docData.isAnonymous ? "Anonymous Intern" : docData.senderName;
            
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(`New message in ${selectedDept}`, {
                body: `${sender}: ${decText}`,
                icon: '/vite.svg'
              });
            }
            if (audioRef.current) {
              audioRef.current.play().catch(e => console.log('Audio play failed', e));
            }
          }
        });
      }
    }, (error) => {
      console.error("ChatRooms snapshot error:", error);
    });

    return () => unsubscribe();
  }, [selectedDept, profile?.id, notificationsEnabled]);

  
  const handleDeleteMessage = async (msgId: string) => {
    
    try {
      await deleteDoc(doc(db, 'messages', msgId));
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedDept || !profile) return;

    const encryptedText = await encryptText(newMessage, selectedDept);
    
    await addDoc(collection(db, 'messages'), {
      department: selectedDept,
      senderId: profile.id,
      senderName: profile.displayName,
      text: encryptedText,
      createdAt: serverTimestamp(),
      isAnonymous: isAnonymous
    });

    setNewMessage('');
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!selectedDept) {
    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-center mb-10">
          <Lock className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">Encrypted Department Chats</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-lg">
            End-to-end encrypted rooms for safe, anonymous coordination within departments.
          </p>
          
          {!notificationsEnabled && (
            <button 
              onClick={requestNotifications}
              className="mt-6 flex items-center gap-2 mx-auto px-4 py-2 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 font-bold rounded-lg hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
            >
              <Bell className="w-4 h-4" /> Enable Chrome Notifications
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 w-full">
          {DEPARTMENTS.map(dept => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className="p-6 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all flex flex-col items-center gap-3 group"
            >
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center group-hover:bg-teal-50 dark:group-hover:bg-teal-900/30 transition-colors">
                <MessageSquare className="w-6 h-6 text-slate-500 dark:text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400" />
              </div>
              <span className="font-bold text-slate-900 dark:text-slate-100">{dept}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-10rem)] bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-100 dark:bg-slate-800/50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSelectedDept(null)}
            className="text-sm font-bold text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
          >
            ← Back
          </button>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              {selectedDept} Chat <Lock className="w-4 h-4 text-green-500" />
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">End-to-end encrypted</p>
          </div>
        </div>
        
        <button 
          onClick={requestNotifications}
          className={clsx(
            "p-2 rounded-lg transition-colors",
            notificationsEnabled 
              ? "text-teal-600 bg-teal-50 dark:bg-teal-900/30" 
              : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
          )}
          title={notificationsEnabled ? "Notifications enabled" : "Enable notifications"}
        >
          {notificationsEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-100 dark:bg-slate-900/20">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <Lock className="w-12 h-12 mb-2 opacity-50" />
            <p>No messages yet. Start the encrypted conversation.</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMe = msg.senderId === profile?.id;
            return (
              <div key={msg.id} className={clsx("flex flex-col max-w-[75%]", isMe ? "ml-auto items-end" : "mr-auto items-start")}>
                <div className="flex items-center gap-2 mb-1 px-1">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 sensitive">
                    {msg.isAnonymous ? "Anonymous Intern" : msg.senderName}
                  </span>
                  
                  <span className="text-[10px] text-slate-400">
                    {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                  </span>
                  {(profile?.role === 'admin' || profile?.role === 'rep') && (
                    <button 
                      onClick={() => handleDeleteMessage(msg.id)}
                      className="text-red-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-0.5 ml-1"
                      title="Delete Message"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className={clsx(
                  "px-4 py-2.5 rounded-2xl text-sm relative group sensitive",

                  isMe 
                    ? "bg-teal-600 text-white rounded-tr-sm" 
                    : "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-600 rounded-tl-sm shadow-sm"
                )}>
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer shrink-0 w-full sm:w-auto">
            <div className="relative flex items-center">
              <input type="checkbox" className="sr-only peer" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-teal-600"></div>
            </div>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-400 select-none">Send Anonymously</span>
          </label>
          <div className="flex items-center gap-2 flex-1 w-full relative">
            <input
              type="text"
              value={newMessage}
              onChange={e => setNewMessage(e.target.value)}
              placeholder="Type an encrypted message..."
              className="w-full pl-4 pr-12 py-3 bg-slate-100 dark:bg-slate-900 border-none rounded-full focus:ring-2 focus:ring-teal-500 outline-none text-slate-900 dark:text-slate-100 text-sm"
            />
            <button 
              type="submit"
              disabled={!newMessage.trim()}
              className="absolute right-1 w-10 h-10 flex items-center justify-center bg-teal-600 text-white rounded-full hover:bg-teal-700 disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
