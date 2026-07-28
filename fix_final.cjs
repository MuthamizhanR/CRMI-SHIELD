const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

// I will just rewrite the bottom part clearly to avoid JSX errors.
const startMarker = "{profile?.role === 'admin' && (";
const parts = code.split(startMarker);
if (parts.length === 2) {
  let bottomPart = parts[1];
  
  // Clean up the bottom part completely and reconstruct it correctly.
  // The bottom part should be:
  // 1. The skeuo-card div
  // 2. The closing `)}`
  // 3. The `{userToDelete && ...}` block
  // 4. The closing `</div>` for the root element.
  // 5. The closing `);` and `}` for the component.
  
  // To do this reliably, I'll extract everything up to `<tbody>...</tbody></table></div>`
  const tableEndMarker = "</table>\n        </div>";
  const bottomSplit = bottomPart.split(tableEndMarker);
  
  const correctBottom = bottomSplit[0] + tableEndMarker + `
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
`;
  
  code = parts[0] + startMarker + correctBottom;
  fs.writeFileSync('src/components/AdminDashboard.tsx', code);
  console.log('Fixed');
}
