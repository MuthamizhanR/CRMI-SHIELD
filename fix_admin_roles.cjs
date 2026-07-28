const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

if (!code.includes("useAuth")) {
  code = code.replace("import { clsx } from 'clsx';", "import { clsx } from 'clsx';\nimport { useAuth } from '../AuthContext';");
}

if (!code.includes("isSuperAdmin")) {
  code = code.replace("const [error, setError] = useState('');", "const [error, setError] = useState('');\n  const { user: currentUser } = useAuth();\n  const isSuperAdmin = currentUser?.email === 'muthuraj20122003@gmail.com' || currentUser?.email === '112111103@jipmer.ac.in';");
}

code = code.replace(
  "{u.role !== 'admin' && (",
  "{isSuperAdmin && u.id !== currentUser?.uid && ("
);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
console.log('Updated AdminDashboard');
