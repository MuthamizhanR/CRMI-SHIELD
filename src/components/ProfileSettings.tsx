import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { User, Save, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

export default function ProfileSettings() {
  const { profile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [avatarEmoji, setAvatarEmoji] = useState(profile?.avatarEmoji || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const emojis = ['🧑‍⚕️', '👩‍⚕️', '👨‍⚕️', '🩺', '🚑', '🏥', '💊', '⚕️', '🧠', '🫀', '🦸', '🦸‍♀️', '🦸‍♂️', '☕', '💪', '😎', '🤓', '🤖', '👻', '🔥'];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      await updateDoc(doc(db, 'users', profile.id), {
        displayName,
        avatarEmoji
      });
      setSuccess('Profile updated successfully.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <User className="w-8 h-8 text-teal-600 dark:text-teal-400" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Edit Profile</h2>
      </div>

      <div className="skeuo-card rounded-xl p-6 md:p-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg flex items-start gap-3 text-sm border border-red-100 dark:border-red-800/50">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg flex items-start gap-3 text-sm border border-green-100 dark:border-green-800/50">
            <Save className="w-5 h-5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Display Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2 skeuo-input rounded-lg text-slate-900 dark:text-slate-100"
              placeholder="Your Name"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Avatar Emoji</label>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 p-4 bg-slate-100 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
              {emojis.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setAvatarEmoji(emoji)}
                  className={clsx(
                    "text-2xl p-2 rounded-lg transition-transform hover:scale-110",
                    avatarEmoji === emoji ? "bg-teal-100 dark:bg-teal-900/50 border-2 border-teal-500 shadow-sm" : "border-2 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700"
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="skeuo-btn-primary py-2 px-6 rounded-lg flex items-center gap-2 font-semibold"
            >
              {loading ? 'Saving...' : (
                <>
                  <Save className="w-4 h-4" /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
