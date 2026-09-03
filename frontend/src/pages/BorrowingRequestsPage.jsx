import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../lib/api";
import {
  Package,
  PlusCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Check,
  Ban,
} from "lucide-react";

const STATUS_TABS = [
  { key: "", label: "Semua" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

export default function BorrowingRequestsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [availableItems, setAvailableItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [successToast, setSuccessToast] = useState("");

  const [formData, setFormData] = useState({
    event_name: "",
    purpose: "",
    borrow_date: "",
    return_date: "",
    pic_name: "",
    pic_phone: "",
  });

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchInventory = async () => {
    try {
      const qs =
        formData.borrow_date && formData.return_date
          ? `?start_date=${formData.borrow_date}&end_date=${formData.return_date}`
          : "";
      const res = await api.get("/inventory" + qs);
      setAvailableItems(res.data.data);
    } catch (e) {
      console.error(e);
    }
  };
  useEffect(() => {
    fetchInventory();
  }, [formData.borrow_date, formData.return_date]);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append("page", currentPage.toString());
      if (statusFilter) params.append("status", statusFilter);
      if (debouncedSearch) params.append("search", debouncedSearch);

      const res = await api.get(`/borrowing-requests?${params.toString()}`);
      const paginated = res.data;

      setRequests(paginated.data || []);
      setCurrentPage(paginated.current_page || 1);
      setLastPage(paginated.last_page || 1);
      setTotalItems(
        paginated.total || (paginated.data ? paginated.data.length : 0),
      );
    } catch (err) {
      console.error("Failed to load borrowing requests:", err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] : value,
    }));
  };

  const handleAddItem = (e) => {
    const id = parseInt(e.target.value);
    if (!id) return;
    if (selectedItems.find((i) => i.inventory_id === id)) return;
    const inv = availableItems.find((i) => i.id === id);
    if (inv)
      setSelectedItems([
        ...selectedItems,
        {
          inventory_id: id,
          quantity: 1,
          name: inv.name,
          max: inv.available_in_period,
        },
      ]);
    e.target.value = "";
  };
  const updateItemQty = (id, qty) => {
    setSelectedItems(
      selectedItems.map((i) =>
        i.inventory_id === id ? { ...i, quantity: parseInt(qty) } : i,
      ),
    );
  };
  const removeItem = (id) =>
    setSelectedItems(selectedItems.filter((i) => i.inventory_id !== id));

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setModalError("");
    if (selectedItems.length === 0) {
      setModalError("Pilih minimal satu barang/ruangan yang akan dipinjam.");
      return;
    }
    if (!formData.document) {
      setModalError("Silakan unggah dokumen permohonan pinjaman (PDF).");
      return;
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      payload.append("event_name", formData.event_name);
      payload.append("purpose", formData.purpose);
      payload.append("borrow_date", formData.borrow_date);
      payload.append("return_date", formData.return_date);
      payload.append("pic_name", formData.pic_name);
      payload.append("pic_phone", formData.pic_phone);
      payload.append("document", formData.document);

      selectedItems.forEach((item, index) => {
        payload.append(`items[${index}][inventory_id]`, item.inventory_id);
        payload.append(`items[${index}][quantity]`, item.quantity);
      });

      await api.post("/borrowing-requests", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setFormData({
        event_name: "",
        purpose: "",
        borrow_date: "",
        return_date: "",
        pic_name: "",
        pic_phone: "",
        document: null,
      });
      setIsModalOpen(false);
      setSelectedItems([]);
      setSuccessToast("Pengajuan peminjaman berhasil dikirim!");
      setTimeout(() => setSuccessToast(""), 4000);
      fetchRequests();
    } catch (err) {
      console.error("Submit error:", err);
      let message =
        err.response?.data?.message || "Gagal mengirim pengajuan peminjaman.";
      if (err.response?.data?.errors) {
        const firstError = Object.values(err.response.data.errors)[0];
        if (firstError && firstError.length > 0) {
          message = firstError[0];
        }
      }
      setModalError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Check className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            <Ban className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {successToast && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span className="text-sm font-semibold">{successToast}</span>
            </div>
            <button
              onClick={() => setSuccessToast("")}
              className="text-emerald-600 hover:text-emerald-800 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Peminjaman Barang
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                {user?.role === "superadmin"
                  ? "Monitor seluruh pengajuan peminjaman dari semua divisi"
                  : user?.role === "admin_sekre"
                    ? "Tinjau dan kelola pengajuan peminjaman divisi Anda"
                    : "Kelola pengajuan peminjaman inventaris"}
              </p>
            </div>
          </div>
          {user?.role === "divisi" && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ajukan Peminjaman</span>
            </button>
          )}
          {(user?.role === "admin_sekre" || user?.role === "superadmin") && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                user?.role === "superadmin"
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {user?.role === "superadmin"
                ? "🛡️ Mode Monitor"
                : "📋 Mode Review"}
            </span>
          )}
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode, acara, atau PIC..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 self-center">
              <span>Total:</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">
                {totalItems} Data
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-t border-slate-100 pt-3">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setStatusFilter(tab.key);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${statusFilter === tab.key ? "bg-indigo-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-sm font-medium">Memuat data...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="py-16 px-4 text-center">
              <p className="text-sm text-slate-500">
                Tidak ada pengajuan ditemukan.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-5">Kode Tracking</th>
                    <th className="py-3.5 px-5">Acara</th>
                    <th className="py-3.5 px-5">PIC</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5">Tgl Pinjam</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {requests.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => navigate(`/borrowing-requests/${item.id}`)}
                      className="hover:bg-indigo-50/50 cursor-pointer transition-colors group"
                    >
                      <td className="py-4 px-5">
                        <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100">
                          {item.tracking_code}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-semibold text-slate-900">
                        {item.event_name}
                      </td>
                      <td className="py-4 px-5 text-slate-700">
                        {item.pic_name}
                      </td>
                      <td className="py-4 px-5">
                        {getStatusBadge(item.status)}
                      </td>
                      <td className="py-4 px-5 text-xs text-slate-500">
                        {formatDate(item.borrow_date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-100 transform transition-all">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50/50 to-white">
              <h3 className="font-extrabold text-slate-900 text-lg">
                Ajukan Peminjaman
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {modalError}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Nama Acara *
                </label>
                <input
                  type="text"
                  name="event_name"
                  value={formData.event_name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Tujuan/Keperluan *
                </label>
                <input
                  type="text"
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                    Tgl Pinjam *
                  </label>
                  <input
                    type="date"
                    name="borrow_date"
                    value={formData.borrow_date}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                    Tgl Kembali *
                  </label>
                  <input
                    type="date"
                    name="return_date"
                    value={formData.return_date}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Barang/Ruangan yang Dipinjam *
                </label>
                {formData.borrow_date && formData.return_date ? (
                  <>
                    <select
                      onChange={handleAddItem}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 mb-2"
                    >
                      <option value="">-- Pilih Barang / Ruangan --</option>
                      {availableItems
                        .filter((i) => i.available_in_period > 0)
                        .map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.name} (Tersedia: {i.available_in_period})
                          </option>
                        ))}
                    </select>
                    <div className="space-y-2 mt-2">
                      {selectedItems.map((item) => (
                        <div
                          key={item.inventory_id}
                          className="flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200"
                        >
                          <div className="flex-1 text-sm font-semibold">
                            {item.name}
                          </div>
                          <input
                            type="number"
                            min="1"
                            max={item.max}
                            value={item.quantity}
                            onChange={(e) =>
                              updateItemQty(item.inventory_id, e.target.value)
                            }
                            className="w-20 px-2 py-1 rounded border border-slate-300 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => removeItem(item.inventory_id)}
                            className="text-red-500 text-xs font-bold px-2 py-1 bg-red-50 rounded hover:bg-red-100"
                          >
                            Hapus
                          </button>
                        </div>
                      ))}
                    </div>
                    {selectedItems.length === 0 && (
                      <p className="text-xs text-slate-500 italic mt-1">
                        Belum ada barang dipilih.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-200">
                    Isi Tgl Pinjam & Kembali terlebih dahulu untuk melihat
                    ketersediaan barang.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Nama PIC *
                </label>
                <input
                  type="text"
                  name="pic_name"
                  value={formData.pic_name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  No. WA PIC *
                </label>
                <input
                  type="number"
                  name="pic_phone"
                  value={formData.pic_phone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500"
                  placeholder="08123456789"
                  onInput={(e) =>
                    (e.target.value = e.target.value.replace(/[^0-9]/g, ""))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Surat Permohonan Pinjaman (PDF) *
                </label>
                <input
                  type="file"
                  name="document"
                  accept="application/pdf"
                  onChange={handleInputChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                />
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? "Mengirim..." : "Kirim Pengajuan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
