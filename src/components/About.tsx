import React from 'react';
import { Info, Shield, Users, Mail, AlertTriangle, Smartphone, Share } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <Info className="w-8 h-8 text-teal-600 dark:text-teal-400" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">About CRMI Shield</h2>
      </div>

      <div className="skeuo-card rounded-xl p-8 mb-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
          Why is CRMI Shield Necessary?
        </h3>
        <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
          CRMI Shield was built to address common pain points expressed by seniors and current interns:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-slate-600 dark:text-slate-400">
          <li><strong>No More Lost Messages:</strong> Important complaints often get buried and lost in busy WhatsApp groups. This portal ensures every issue is tracked and documented.</li>
          <li><strong>Visibility and Redundancy:</strong> Often, multiple interns complain about the exact same issue without knowing others are facing it too. The dashboard provides a unified view to upvote and track shared problems.</li>
          <li><strong>Direct Accountability:</strong> Streamlines communication with Working Committee Representatives to ensure timely resolutions.</li>
        </ul>
      </div>

      <div className="skeuo-card rounded-xl p-8 mb-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          Core Features
        </h3>
        <ul className="list-disc pl-5 space-y-2 text-slate-600 dark:text-slate-400">
          <li><strong>Dashboard:</strong> View all reported tickets, their severity, and track resolution progress.</li>
          <li><strong>Report Issue:</strong> Quickly submit tickets with detailed information and code red flags for urgent matters.</li>
          <li><strong>Department Chat:</strong> Engage in real-time communication within specific department channels to resolve ongoing issues.</li>
          <li><strong>Privacy Mode:</strong> Mask sensitive personal information when sharing or viewing the dashboard in public spaces.</li>
        </ul>
      </div>

      <div className="skeuo-card rounded-xl p-8 mb-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Smartphone className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          How to Install (App / PWA)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
          You can install CRMI Shield directly on your phone for quick access, just like a native app.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
              <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/Google_Chrome_icon_%28February_2022%29.svg" alt="Chrome" className="w-4 h-4" />
              Chrome (Android)
            </h4>
            <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-400">
              <li>Open CRMI Shield in Google Chrome.</li>
              <li>Tap the three-dot menu <span className="inline-block translate-y-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path></svg></span> in the top right.</li>
              <li>Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</li>
              <li>Follow the on-screen prompt to add the shortcut.</li>
            </ol>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/52/Safari_browser_logo.svg" alt="Safari" className="w-4 h-4" />
              Safari (iOS)
            </h4>
            <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-400">
              <li>Open CRMI Shield in Safari.</li>
              <li>Tap the Share button <Share className="w-3 h-3 inline-block" /> at the bottom.</li>
              <li>Scroll down and tap <strong>"Add to Home Screen"</strong>.</li>
              <li>Confirm by tapping <strong>"Add"</strong> in the top right.</li>
            </ol>
          </div>
        </div>
      </div>

      <div className="skeuo-card rounded-xl p-8 mb-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          Roles & Privileges
        </h3>
        <div className="space-y-4">
          <div className="border-l-4 border-slate-300 dark:border-slate-600 pl-4">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              Intern
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Can submit new tickets, upvote existing tickets, comment on issues, and chat in department rooms. Can update their own profile details.
            </p>
          </div>
          
          <div className="border-l-4 border-amber-400 dark:border-amber-600 pl-4">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              Committee Member
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Includes all Intern privileges. Can update ticket status, merge info, provide official responses, and access the Staff Portal.
            </p>
          </div>

          <div className="border-l-4 border-green-500 dark:border-green-600 pl-4">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              Representative (Rep)
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Includes all Committee privileges. Can also delete tickets, comments, and messages if required for moderation. Accesses the Rep Portal.
            </p>
          </div>

          <div className="border-l-4 border-indigo-600 dark:border-indigo-500 pl-4">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              Administrator (Admin)
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Includes all Rep privileges. Can manage user roles, remove users from the system, and access the comprehensive Admin Portal.
            </p>
          </div>
        </div>
      </div>

      <div className="skeuo-card rounded-xl p-8">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Users className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          Contacts & Representatives
        </h3>
        <p className="text-slate-600 dark:text-slate-400 mb-6">
          If you have any queries or need assistance, feel free to reach out to the Working Committee Representatives or the Site Administrator.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Intern Representatives</p>
            <div className="space-y-3">
              <div>
                <p className="font-bold text-slate-900 dark:text-slate-100">Srivasan K</p>
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-slate-100">Vaishnavi B</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Site Administrator</p>
            <div className="space-y-3">
              <div>
                <p className="font-bold text-slate-900 dark:text-slate-100">Muthamizhan R</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-1">
                  <Mail className="w-4 h-4" /> 
                  muthuraj20122003@gmail.com
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
