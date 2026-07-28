const fs = require('fs');

let types = fs.readFileSync('src/types.ts', 'utf8');
types = types.replace("role: Role;", "role: Role;\n  avatarEmoji?: string;");
fs.writeFileSync('src/types.ts', types);
console.log('Updated types.ts');
