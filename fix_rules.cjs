const fs = require('fs');
let rules = fs.readFileSync('firestore.rules', 'utf8');

rules = rules.replace(
  "return request.auth.token.email == 'muthuraj20122003@gmail.com' || request.auth.token.email == '112111103@jipmer.ac.in';",
  "return request.auth != null && request.auth.token != null && request.auth.token.email != null && (request.auth.token.email == 'muthuraj20122003@gmail.com' || request.auth.token.email == '112111103@jipmer.ac.in');"
);

fs.writeFileSync('firestore.rules', rules);
console.log('Updated firestore.rules');
