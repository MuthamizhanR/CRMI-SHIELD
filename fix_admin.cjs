const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

code = code.replace(
  "const handleRoleChange = async (userId: string, newRole: 'intern' | 'rep' | 'admin') => {",
  "const handleRoleChange = async (userId: string, newRole: 'intern' | 'comm' | 'rep' | 'admin') => {"
);

code = code.replace(
  "u.role === 'admin' ? \"bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400\" :",
  "u.role === 'admin' ? \"bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400\" :\n                      u.role === 'comm' ? \"bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400\" :"
);

code = code.replace(
  "onChange={(e) => handleRoleChange(u.id, e.target.value as 'intern' | 'rep' | 'admin')}",
  "onChange={(e) => handleRoleChange(u.id, e.target.value as 'intern' | 'comm' | 'rep' | 'admin')}"
);

code = code.replace(
  "<option value=\"rep\">Representative</option>",
  "<option value=\"comm\">Committee</option>\n                        <option value=\"rep\">Representative</option>"
);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
console.log('Updated AdminDashboard.tsx');
