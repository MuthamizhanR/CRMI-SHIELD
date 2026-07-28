const fs = require('fs');
let rules = fs.readFileSync('firestore.rules', 'utf8');

rules = rules.replace(
  "allow delete: if isAuthenticated() && (isRepOrAdmin() || request.auth.uid == resource.data.authorId);",
  "allow delete: if isAuthenticated() && isSuperAdmin();"
);

fs.writeFileSync('firestore.rules', rules);
console.log('Updated firestore.rules');
