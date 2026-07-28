const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldAdminBlock = `      ) : currentTab === 'admin' ? (
        profile.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-slate-100">Rep Dashboard</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              This section is reserved for the Intern Working Committee. 
              Review issues in the dashboard and export reports to PDF.
            </p>
          </div>
        )
      ) : null`;

const newAdminBlock = `      ) : currentTab === 'admin' ? (
        ['admin', 'rep', 'comm'].includes(profile.role) ? (
          <AdminDashboard />
        ) : (
          <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-slate-100">Access Denied</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              You do not have permission to view this page.
            </p>
          </div>
        )
      ) : null`;

code = code.replace(oldAdminBlock, newAdminBlock);
fs.writeFileSync('src/App.tsx', code);
console.log('Updated App.tsx');
