const fs = require("fs");

const pages = [
  "src/pages/LetterRequestDetailPage.jsx",
  "src/pages/ProposalDetailPage.jsx",
  "src/pages/ActivityPermitDetailPage.jsx",
  "src/pages/SignatureRequestDetailPage.jsx",
];

pages.forEach((file) => {
  let content = fs.readFileSync(file, "utf8");
  content = content.replace(
    /const canReview = user && \(user\.role === 'superadmin' \|\| user\.role === 'admin_sekre'\);/g,
    "const canReview = user && (user.role === 'superadmin' || (user.role === 'admin_sekre' && user.division_id === (request?.division_id || requestData?.division_id || proposal?.division_id)));",
  );
  fs.writeFileSync(file, content);
  console.log("Fixed " + file);
});
