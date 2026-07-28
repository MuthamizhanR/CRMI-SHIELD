const fs = require('fs');
let rules = fs.readFileSync('firestore.rules', 'utf8');

if (!rules.includes('function isSuperAdmin()')) {
  rules = rules.replace('function isAdmin() {', `function isSuperAdmin() {
      return request.auth.token.email == 'muthuraj20122003@gmail.com' || request.auth.token.email == '112111103@jipmer.ac.in';
    }

    function isAdmin() {`);
}

rules = rules.replace(
  "allow update: if isAuthenticated() && ((request.auth.uid == userId && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role'])) || isAdmin());",
  "allow update: if isAuthenticated() && ((request.auth.uid == userId && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'email'])) || (isAdmin() && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role'])) || isSuperAdmin());"
);

fs.writeFileSync('firestore.rules', rules);
console.log('Updated firestore.rules');
