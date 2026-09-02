const fs = require('fs');
const pages = [
  'src/pages/LetterRequestsPage.jsx',
  'src/pages/ProposalsPage.jsx',
  'src/pages/BorrowingRequestsPage.jsx',
  'src/pages/ActivityPermitsPage.jsx',
  'src/pages/SignatureRequestsPage.jsx'
];

pages.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  if (!content.includes('useAuth')) {
    content = content.replace(/import React(.*?);/, 'import React$1;\nimport { useAuth } from "../contexts/AuthContext";');
  }
  if (!content.includes('const { user } = useAuth();')) {
    content = content.replace(/(const navigate = useNavigate\(\);)/, '$1\n  const { user } = useAuth();');
  }
  if (!content.includes('{user?.role === \'divisi\' && (')) {
    content = content.replace(/(<button\s+[^>]*onClick={\(\) => setIsModalOpen\(true\)}[^>]*>[\s\S]*?<\/button>)/, 
      '{user?.role === \'divisi\' && (\n            $1\n          )}'
    );
  }
  fs.writeFileSync(file, content);
  console.log('Patched ' + file);
});
