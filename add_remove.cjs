const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

code = code.replace("getDocs, updateDoc, doc } from 'firebase/firestore';", "getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';");

const removeFunc = `  const handleRoleChange = async (userId: string, newRole: 'intern' | 'rep' | 'admin') => {`;
const insertFunc = `  const handleRemoveUser = async (userId: string) => {
    if (!window.confirm("Are you sure you want to remove this user? This will delete their profile from the portal.")) return;
    try {
      await deleteDoc(doc(db, 'users', userId));
      setUsers(users.filter(u => u.id !== userId));
    } catch (err: any) {
      alert("Failed to remove user: " + err.message);
    }
  };

  const handleRoleChange = async (userId: string, newRole: 'intern' | 'rep' | 'admin') => {`;

code = code.replace(removeFunc, insertFunc);

const removeBtn = `                    {isSuperAdmin && u.id !== currentUser?.uid && (
                      <select`;
const insertBtn = `                    {isSuperAdmin && u.id !== currentUser?.uid && (
                      <div className="flex items-center justify-end gap-2">
                        <select`;

const selectEnd = `                        <option value="admin">Admin</option>
                      </select>
                    )}`;
const insertSelectEnd = `                        <option value="admin">Admin</option>
                      </select>
                      <button 
                        onClick={() => handleRemoveUser(u.id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                        title="Remove User"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                      </div>
                    )}`;

code = code.replace(removeBtn, insertBtn);
code = code.replace(selectEnd, insertSelectEnd);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
console.log('Updated AdminDashboard');
