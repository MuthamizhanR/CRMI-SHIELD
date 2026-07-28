const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

code = code.replace(
  "      )}\n\n        {userToDelete && (",
  "      </div>\n      )}\n\n        {userToDelete && ("
);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
console.log('Fixed syntax');
