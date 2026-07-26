const fs = require('fs');

// 1. Update rules
let rules = fs.readFileSync('firestore.rules', 'utf8');
rules = rules.replace(/allow delete: if isAuthenticated\(\) && isRepOrAdmin\(\);/g, 'allow delete: if isAuthenticated() && (isRepOrAdmin() || request.auth.uid == resource.data.authorId);');
fs.writeFileSync('firestore.rules', rules);

// 2. Update TicketDetails UI to show delete button for author too
let details = fs.readFileSync('src/components/TicketDetails.tsx', 'utf8');
details = details.replace(/\{\(profile\?\.role === 'admin' \|\| profile\?\.role === 'rep'\) && \(/, "{(profile?.role === 'admin' || profile?.role === 'rep' || profile?.id === ticket?.authorId) && (");
fs.writeFileSync('src/components/TicketDetails.tsx', details);

// 3. Update Feed UI to show delete button for author too
let feed = fs.readFileSync('src/components/Feed.tsx', 'utf8');
feed = feed.replace(/\{\(profile\?\.role === 'admin' \|\| profile\?\.role === 'rep'\) && \(/g, "{(profile?.role === 'admin' || profile?.role === 'rep' || profile?.id === ticket?.authorId) && (");
fs.writeFileSync('src/components/Feed.tsx', feed);
