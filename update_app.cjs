const fs = require('fs');

let app = fs.readFileSync('src/App.tsx', 'utf8');

if (!app.includes("import ProfileSettings")) {
  app = app.replace("import About from './components/About';", "import About from './components/About';\nimport ProfileSettings from './components/ProfileSettings';");
}

if (!app.includes("currentTab === 'profile'")) {
  app = app.replace("      ) : currentTab === 'about' ? (\n        <About />", "      ) : currentTab === 'about' ? (\n        <About />\n      ) : currentTab === 'profile' ? (\n        <ProfileSettings />");
}

fs.writeFileSync('src/App.tsx', app);
console.log('Updated App.tsx');
