const fs = require("fs");

// PROPOSALS
let propFile = "src/pages/ProposalsPage.jsx";
let propCode = fs.readFileSync(propFile, "utf8");

if (!propCode.includes("pic_name:")) {
  propCode = propCode.replace(
    /type: 'proposal'/g,
    "type: 'proposal', pic_name: '', pic_phone: ''",
  );

  // add to formData
  propCode = propCode.replace(
    /data\.append\('type', formData\.type\);/,
    "data.append('type', formData.type);\n      data.append('pic_name', formData.pic_name);\n      data.append('pic_phone', formData.pic_phone);",
  );

  const inputHtml = `<div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Jenis Dokumen *</label>
                  <select name="type" value={formData.type} onChange={handleInputChange} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow">
                    <option value="proposal">Proposal</option>
                    <option value="lpj">Lembar Pertanggungjawaban (LPJ)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Nama PIC *</label>
                  <input type="text" name="pic_name" value={formData.pic_name} onChange={handleInputChange} required className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" placeholder="Nama Penanggung Jawab" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">No. WA PIC *</label>
                  <input type="text" name="pic_phone" value={formData.pic_phone} onChange={handleInputChange} required className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" placeholder="08123456789" />
                </div>`;

  propCode = propCode.replace(
    /<div>\s*<label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">\s*Jenis Dokumen <span className="text-red-500">\*<\/span>\s*<\/label>\s*<select\s*name="type"\s*value={formData\.type}\s*onChange={handleInputChange}\s*className="w-full px-3\.5 py-2\.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"\s*>\s*<option value="proposal">Proposal<\/option>\s*<option value="lpj">Lembar Pertanggungjawaban \(LPJ\)<\/option>\s*<\/select>\s*<\/div>/,
    inputHtml,
  );
  fs.writeFileSync(propFile, propCode);
}

let propDetailFile = "src/pages/ProposalDetailPage.jsx";
let propDetailCode = fs.readFileSync(propDetailFile, "utf8");
if (!propDetailCode.includes("Nama PIC")) {
  const detailHtml = `<p className="text-sm font-medium text-slate-900">{formatCurrency(proposal.target_funds)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Nama PIC</p>
                  <p className="text-sm font-medium text-slate-900">{proposal.pic_name || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">No. WA PIC</p>
                  <p className="text-sm font-medium text-slate-900">{proposal.pic_phone || '-'}</p>
                </div>`;
  propDetailCode = propDetailCode.replace(
    /<p className="text-sm font-medium text-slate-900">{formatCurrency\(proposal\.target_funds\)}<\/p>\s*<\/div>/,
    detailHtml,
  );
  fs.writeFileSync(propDetailFile, propDetailCode);
}

// SIGNATURES
let sigFile = "src/pages/SignatureRequestsPage.jsx";
let sigCode = fs.readFileSync(sigFile, "utf8");

if (!sigCode.includes("pic_name:")) {
  sigCode = sigCode.replace(
    /document_type: 'lembar_pengesahan'/g,
    "document_type: 'lembar_pengesahan', pic_name: '', pic_phone: ''",
  );

  sigCode = sigCode.replace(
    /data\.append\('document_type', formData\.document_type\);/,
    "data.append('document_type', formData.document_type);\n      data.append('pic_name', formData.pic_name);\n      data.append('pic_phone', formData.pic_phone);",
  );

  const inputHtml = `<div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Target Penandatangan</label>
                  <input type="text" name="target_signer" required value={formData.target_signer} onChange={handleInputChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nama PIC *</label>
                  <input type="text" name="pic_name" required value={formData.pic_name} onChange={handleInputChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" placeholder="Nama Penanggung Jawab" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">No. WA PIC *</label>
                  <input type="text" name="pic_phone" required value={formData.pic_phone} onChange={handleInputChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" placeholder="08123456789" />
                </div>`;

  sigCode = sigCode.replace(
    /<div>\s*<label className="block text-sm font-medium text-slate-700 mb-1">Target Penandatangan<\/label>\s*<input type="text" name="target_signer" required value={formData\.target_signer} onChange={handleInputChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" \/>\s*<\/div>/,
    inputHtml,
  );
  fs.writeFileSync(sigFile, sigCode);
}

let sigDetailFile = "src/pages/SignatureRequestDetailPage.jsx";
let sigDetailCode = fs.readFileSync(sigDetailFile, "utf8");
if (!sigDetailCode.includes("Nama PIC")) {
  const detailHtml = `<p className="text-sm font-medium text-slate-900">{request.target_signer}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Nama PIC</p>
                  <p className="text-sm font-medium text-slate-900">{request.pic_name || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">No. WA PIC</p>
                  <p className="text-sm font-medium text-slate-900">{request.pic_phone || '-'}</p>
                </div>`;
  sigDetailCode = sigDetailCode.replace(
    /<p className="text-sm font-medium text-slate-900">{request\.target_signer}<\/p>\s*<\/div>/,
    detailHtml,
  );
  fs.writeFileSync(sigDetailFile, sigDetailCode);
}
console.log("Patched proposals and signatures FE");
