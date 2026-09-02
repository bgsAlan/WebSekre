const fs = require("fs");
let b = "src/pages/BorrowingRequestsPage.jsx";
let c = fs.readFileSync(b, "utf8");

// 1. Add availableItems state
if (!c.includes("availableItems")) {
  c = c.replace(
    /const \[statusFilter, setStatusFilter\] = useState\(''\);/,
    "const [statusFilter, setStatusFilter] = useState('');\n  const [availableItems, setAvailableItems] = useState([]);\n  const [selectedItems, setSelectedItems] = useState([]);",
  );
}

// 2. Fetch logic for availableItems
if (!c.includes("fetchInventory")) {
  c = c.replace(
    /const fetchRequests = useCallback\(async \(\) => {/,
    `const fetchInventory = async () => {
    try {
      const qs = formData.borrow_date && formData.return_date ? \`?start_date=\${formData.borrow_date}&end_date=\${formData.return_date}\` : '';
      const res = await api.get('/inventory' + qs);
      setAvailableItems(res.data.data);
    } catch (e) {
      console.error(e);
    }
  };
  useEffect(() => { fetchInventory(); }, [formData.borrow_date, formData.return_date]);

  const fetchRequests = useCallback(async () => {`,
  );
}

// 3. handleAddItem and handleRemoveItem logic
if (!c.includes("handleAddItem")) {
  c = c.replace(
    /const handleCreateSubmit = async \(e\) => {/,
    `const handleAddItem = (e) => {
    const id = parseInt(e.target.value);
    if (!id) return;
    if (selectedItems.find(i => i.inventory_id === id)) return;
    const inv = availableItems.find(i => i.id === id);
    if (inv) setSelectedItems([...selectedItems, { inventory_id: id, quantity: 1, name: inv.name, max: inv.available_in_period }]);
    e.target.value = '';
  };
  const updateItemQty = (id, qty) => {
    setSelectedItems(selectedItems.map(i => i.inventory_id === id ? { ...i, quantity: parseInt(qty) } : i));
  };
  const removeItem = (id) => setSelectedItems(selectedItems.filter(i => i.inventory_id !== id));

  const handleCreateSubmit = async (e) => {`,
  );
}

// 4. Update the payload in handleCreateSubmit to use selectedItems
if (
  !c.includes(
    "items: selectedItems.map(i => ({ inventory_id: i.inventory_id, quantity: i.quantity }))",
  )
) {
  c = c.replace(
    /items: \[\{ inventory_id: 1, quantity: 1 \}\] \/\/ Dummy items for now/,
    "items: selectedItems.map(i => ({ inventory_id: i.inventory_id, quantity: i.quantity }))",
  );

  c = c.replace(
    /setIsModalOpen\(false\);/,
    "setIsModalOpen(false);\n      setSelectedItems([]);",
  );
}

// 5. Update the form UI
if (!c.includes("Pilih Barang/Ruangan")) {
  const itemHtml = `</div>
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Barang/Ruangan yang Dipinjam *</label>
                {(formData.borrow_date && formData.return_date) ? (
                  <>
                    <select onChange={handleAddItem} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 mb-2">
                      <option value="">-- Pilih Barang / Ruangan --</option>
                      {availableItems.filter(i => i.available_in_period > 0).map(i => (
                        <option key={i.id} value={i.id}>{i.name} (Tersedia: {i.available_in_period})</option>
                      ))}
                    </select>
                    <div className="space-y-2 mt-2">
                      {selectedItems.map(item => (
                        <div key={item.inventory_id} className="flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200">
                          <div className="flex-1 text-sm font-semibold">{item.name}</div>
                          <input type="number" min="1" max={item.max} value={item.quantity} onChange={e => updateItemQty(item.inventory_id, e.target.value)} className="w-20 px-2 py-1 rounded border border-slate-300 text-sm" />
                          <button type="button" onClick={() => removeItem(item.inventory_id)} className="text-red-500 text-xs font-bold px-2 py-1 bg-red-50 rounded hover:bg-red-100">Hapus</button>
                        </div>
                      ))}
                    </div>
                    {selectedItems.length === 0 && <p className="text-xs text-slate-500 italic mt-1">Belum ada barang dipilih.</p>}
                  </>
                ) : (
                  <p className="text-xs text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-200">Isi Tgl Pinjam & Kembali terlebih dahulu untuk melihat ketersediaan barang.</p>
                )}
              </div>
              <div>`;

  c = c.replace(
    /<\/div>\s*<div>\s*<label className="block text-xs font-bold text-slate-700 uppercase mb-1\.5">Nama PIC \*/,
    itemHtml +
      '\n                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Nama PIC *',
  );
}

// 6. Fix submission modal error block to check if selectedItems is empty
if (!c.includes("Pilih minimal satu barang")) {
  c = c.replace(
    /setModalError\(''\);/,
    "setModalError('');\n    if (selectedItems.length === 0) { setModalError('Pilih minimal satu barang/ruangan yang akan dipinjam.'); return; }",
  );
}

fs.writeFileSync(b, c);
console.log("Fixed Borrowing UI");
