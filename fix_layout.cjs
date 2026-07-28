const fs = require('fs');
let code = fs.readFileSync('src/components/Layout.tsx', 'utf8');

code = code.replace(
  "if (profile?.role === 'rep' || profile?.role === 'admin') {",
  "if (profile?.role === 'rep' || profile?.role === 'admin' || profile?.role === 'comm') {"
);

code = code.replace(
  "navItems.push({ id: 'admin', label: profile.role === 'admin' ? 'Admin Portal' : 'Rep Portal', icon: ShieldCheck });",
  "navItems.push({ id: 'admin', label: profile.role === 'admin' ? 'Admin Portal' : profile.role === 'rep' ? 'Rep Portal' : 'Staff Portal', icon: ShieldCheck });"
);

fs.writeFileSync('src/components/Layout.tsx', code);
console.log('Updated Layout.tsx');
