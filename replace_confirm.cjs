const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

// We will add a state for confirming deletion
if (!code.includes("userToDelete")) {
  code = code.replace("const [error, setError] = useState('');", "const [error, setError] = useState('');\n  const [userToDelete, setUserToDelete] = useState<string | null>(null);");
}

const handleRemoveFunc = `  const handleRemoveUser = async (userId: string) => {
    if (!window.confirm("Are you sure you want to remove this user? This will delete their profile from the portal.")) return;
    try {
      await deleteDoc(doc(db, 'users', userId));
      setUsers(users.filter(u => u.id !== userId));
    } catch (err: any) {
      alert("Failed to remove user: " + err.message);
    }
  };`;

const newHandleRemoveFunc = `  const confirmRemoveUser = async (userId: string) => {
    try {
      await deleteDoc(doc(db, 'users', userId));
      setUsers(users.filter(u => u.id !== userId));
      setUserToDelete(null);
    } catch (err: any) {
      setError("Failed to remove user: " + err.message);
      setUserToDelete(null);
    }
  };`;

code = code.replace(handleRemoveFunc, newHandleRemoveFunc);

code = code.replace("onClick={() => handleRemoveUser(u.id)}", "onClick={() => setUserToDelete(u.id)}");

const tableEnd = `            </tbody>
          </table>
        </div>`;

const customModal = `            </tbody>
          </table>
        </div>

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
        )}`;

code = code.replace(tableEnd, customModal);

code = code.replace("alert(\"Failed to update role: \" + err.message);", "setError(\"Failed to update role: \" + err.message);");

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
console.log('Updated AdminDashboard to use custom modal');
