const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

code = code.replace(
  "const { user: currentUser } = useAuth();",
  "const { user: currentUser, profile } = useAuth();"
);

const beforeUserMgmt = "      {/* User Management Section */}";
const afterUserMgmt = "      {profile?.role === 'admin' && (";

code = code.replace(beforeUserMgmt, beforeUserMgmt + "\n" + afterUserMgmt);

// Add the closing brace for profile?.role === 'admin'
const modalStart = "        {userToDelete && (";
code = code.replace(modalStart, "      )}\n\n" + modalStart);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
console.log('Updated AdminDashboard.tsx to hide users from non-admins');
