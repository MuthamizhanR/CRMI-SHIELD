const fs = require('fs');

const files = [
  'src/components/Feed.tsx',
  'src/components/TicketDetails.tsx',
  'src/components/ChatRooms.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/if \(!window\.confirm\('.*?'\)\) return;/g, '');
  fs.writeFileSync(file, content);
  console.log('Removed confirm from ' + file);
});
