const fs = require('fs');
let code = fs.readFileSync('src/components/TicketDetails.tsx', 'utf8');

code = code.replace(
  "if (!profile || profile.role !== 'rep' && profile.role !== 'admin') return;",
  "if (!profile || !['rep', 'admin', 'comm'].includes(profile.role)) return;"
);

code = code.replace(
  "isOfficialResponse: profile.role === 'rep',",
  "isOfficialResponse: ['rep', 'admin', 'comm'].includes(profile.role),"
);

fs.writeFileSync('src/components/TicketDetails.tsx', code);
console.log('Updated TicketDetails.tsx');
