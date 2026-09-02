const fs = require("fs");

// 1. Patch LetterRequestsPage.jsx (Add sender fields to state and form)
let listFile = "src/pages/LetterRequestsPage.jsx";
let listCode = fs.readFileSync(listFile, "utf8");

if (!listCode.includes("sender_name:")) {
  listCode = listCode.replace(
    /recipient: ''/g,
    "recipient: '', sender_name: '', sender_phone: ''",
  );

  const inputHtml = `<div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Pihak yang Disurati *</label>
                  <input type="text" required value={formData.recipient} onChange={e => setFormData({...formData, recipient: e.target.value})} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nama Pengirim *</label>
                  <input type="text" required value={formData.sender_name} onChange={e => setFormData({...formData, sender_name: e.target.value})} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" placeholder="Misal: Andi - Kadiv Humas" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">No. WA Pengirim *</label>
                  <input type="text" required value={formData.sender_phone} onChange={e => setFormData({...formData, sender_phone: e.target.value})} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" placeholder="08123456789" />
                </div>`;

  listCode = listCode.replace(
    /<div>\s*<label className="block text-sm font-medium text-slate-700 mb-1">Pihak yang Disurati \*\s*<\/label>\s*<input type="text" required value={formData\.recipient} onChange={e => setFormData\({...formData, recipient: e\.target\.value}\)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" \/>\s*<\/div>/,
    inputHtml,
  );
  fs.writeFileSync(listFile, listCode);
}

// 2. Patch LetterRequestDetailPage.jsx
let detailFile = "src/pages/LetterRequestDetailPage.jsx";
let detailCode = fs.readFileSync(detailFile, "utf8");

if (!detailCode.includes(">Nama Pengirim<")) {
  const detailHtml = `<p className="text-sm font-medium text-slate-900">{request.recipient}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Nama Pengirim</p>
                  <p className="text-sm font-medium text-slate-900">{request.sender_name || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">No. WA Pengirim</p>
                  <p className="text-sm font-medium text-slate-900">{request.sender_phone || '-'}</p>
                </div>`;

  detailCode = detailCode.replace(
    /<p className="text-sm font-medium text-slate-900">{request\.recipient}<\/p>\s*<\/div>/,
    detailHtml,
  );
  fs.writeFileSync(detailFile, detailCode);
}
console.log("Patched frontend letter requests");
