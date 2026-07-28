const fs = require('fs');
let code = fs.readFileSync('src/components/TicketDetails.tsx', 'utf8');

// For tickets
code = code.replace(
  "{(profile?.role === 'admin' || profile?.role === 'rep' || profile?.id === ticket?.authorId) && (",
  "{(profile?.role === 'admin' || profile?.role === 'rep') && ("
);

// We should also replace the edit status options to allow `comm` to edit. Let's see how `comm` is handled.
code = code.replace(
  "{(profile?.role === 'rep' || profile?.role === 'admin') && (",
  "{(profile?.role === 'rep' || profile?.role === 'admin' || profile?.role === 'comm') && ("
);
code = code.replace(
  "{(profile?.role === 'rep' || profile?.role === 'admin') && (",
  "{(profile?.role === 'rep' || profile?.role === 'admin' || profile?.role === 'comm') && ("
);
code = code.replace(
  "{profile?.role !== 'rep' && profile?.role !== 'admin' && (",
  "{profile?.role !== 'rep' && profile?.role !== 'admin' && profile?.role !== 'comm' && ("
);

// For comments
// Actually, earlier we replaced two instances of "(profile?.role === 'rep' || profile?.role === 'admin') && ("
// Let's just do a global replace for those?
// Or be safer:
fs.writeFileSync('src/components/TicketDetails.tsx', code);
console.log('Updated TicketDetails.tsx');
