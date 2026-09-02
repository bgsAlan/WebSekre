const fs = require("fs");

// 1. App.jsx
let a = "src/App.jsx";
let ac = fs.readFileSync(a, "utf8");
if (!ac.includes("InventoryPage")) {
  ac = ac.replace(
    /import SignatureRequestDetailPage from "\.\/pages\/SignatureRequestDetailPage";/,
    'import SignatureRequestDetailPage from "./pages/SignatureRequestDetailPage";\nimport InventoryPage from "./pages/InventoryPage";',
  );
  ac = ac.replace(
    /<Route path="\*" element={<Navigate to="\/dashboard" replace \/>} \/>/,
    '<Route path="/inventory" element={<InventoryPage />} />\n          <Route path="*" element={<Navigate to="/dashboard" replace />} />',
  );
  fs.writeFileSync(a, ac);
}

// 2. Layout.jsx
let l = "src/components/Layout.jsx";
let lc = fs.readFileSync(l, "utf8");
if (!lc.includes("/inventory")) {
  lc = lc.replace(
    /\{ icon: ClipboardCheck, label: 'Pengajuan SIK', path: '\/activity-permits' \},/,
    "{ icon: ClipboardCheck, label: 'Pengajuan SIK', path: '/activity-permits' },\n  { icon: PackageSearch, label: 'Master Inventaris', path: '/inventory', adminOnly: true },",
  );

  // add adminOnly filter to render
  lc = lc.replace(/import \{ /, "import { PackageSearch, ");

  lc = lc.replace(
    /\{navItems\.map\(\(item\) => \(/,
    `{navItems.filter(i => !i.adminOnly || user?.role === 'admin_sekre' || user?.role === 'superadmin').map((item) => (`,
  );
  fs.writeFileSync(l, lc);
}

console.log("Fixed routing & sidebar for inventory");
