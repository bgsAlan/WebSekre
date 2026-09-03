import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../lib/api";
import {
  Mail,
  PlusCircle,
  Search,
  Filter,
  Calendar,
  User,
  FileText,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Check,
  Ban,
  ArrowUpDown,
} from "lucide-react";

const CATEGORIES = [
  { id: 1, name: "Surat Tugas" },
  { id: 2, name: "Surat Pengantar" },
  { id: 3, name: "Surat Undangan" },
  { id: 4, name: "Surat Keterangan Aktif" },
  { id: 5, name: "Surat Dispensasi" },
  { id: 6, name: "Surat Permohonan Kerjasama" },
];

const STATUS_TABS = [
  { key: "", label: "Semua" },
  { key: "pending", label: "Pending" },
  { key: "in_review", label: "In Review" },
  { key: "approved", label: "Approved" },
  { key: "completed", label: "Completed" },
  { key: "rejected", label: "Rejected" },
];

export default function LetterRequestsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [successToast, setSuccessToast] = useState("");

  // Form fields
  const [formData, setFormData] = useState({
    letter_title: "",
    recipient: "",
    sender_name: "",
    sender_phone: "",
    letter_category_id: "1",
    event_name: "",
    event_date_start: "",
    description: "",
    attachment_file: null,
  });

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchLetterRequests = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append("page", currentPage.toString());
      if (statusFilter) params.append("status", statusFilter);
      if (debouncedSearch) params.append("search", debouncedSearch);

      const res = await api.get(`/letter-requests?${params.toString()}`);
      const paginated = res.data;

      // Handle Laravel paginator payload
      setLetters(paginated.data || []);
      setCurrentPage(paginated.current_page || 1);
      setLastPage(paginated.last_page || 1);
      setTotalItems(
        paginated.total || (paginated.data ? paginated.data.length : 0),
      );
    } catch (err) {
      console.error("Failed to load letters:", err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchLetterRequests();
  }, [fetchLetterRequests]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, attachment_file: e.target.files[0] }));
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setModalError("");

    if (!formData.letter_title.trim() || !formData.recipient.trim()) {
      setModalError("Perihal surat dan nama penerima wajib diisi.");
      return;
    }

    try {
      setSubmitting(true);
      const data = new FormData();
      data.append("letter_title", formData.letter_title);
      data.append("recipient", formData.recipient);
      data.append("sender_name", formData.sender_name);
      data.append("sender_phone", formData.sender_phone);
      data.append("letter_category_id", formData.letter_category_id);
      if (formData.event_name) data.append("event_name", formData.event_name);
      if (formData.event_date_start)
        data.append("event_date_start", formData.event_date_start);
      if (formData.description)
        data.append("description", formData.description);
      if (formData.attachment_file) {
        data.append("attachment_file", formData.attachment_file);
      }

      await api.post("/letter-requests", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Reset and close
      setFormData({
        letter_title: "",
        recipient: "",
        sender_name: "",
        sender_phone: "",
        letter_category_id: "1",
        event_name: "",
        event_date_start: "",
        description: "",
        attachment_file: null,
      });
      setIsModalOpen(false);
      setSuccessToast("Pengajuan surat berhasil dikirim!");
      setTimeout(() => setSuccessToast(""), 4000);
      fetchLetterRequests();
    } catch (err) {
      console.error("Submit error:", err);
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors?.letter_title?.[0] ||
        "Gagal mengirim pengajuan surat. Periksa kembali form.";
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
            <Clock className="w-3.5 h-3.5" />
            Pending
          </span>
        );
      case "in_review":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            In Review
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Check className="w-3.5 h-3.5" />
            Approved
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-800 border border-teal-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            <Ban className="w-3.5 h-3.5" />
            Rejected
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
        {/* Success Toast */}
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

        {/* Header with Title and Action Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Surat Menyurat
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                {user?.role === "superadmin"
                  ? "Monitor seluruh pengajuan surat dari semua divisi"
                  : user?.role === "admin_sekre"
                    ? "Tinjau dan kelola pengajuan surat divisi Anda"
                    : "Kelola dan pantau seluruh pengajuan surat dinas BEM SV"}
              </p>
            </div>
          </div>

          {/* Ajukan Surat Baru button (only for divisi role) */}
          {user?.role === "divisi" && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ajukan Surat Baru</span>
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

        {/* Filters and Search Bar */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode tracking, perihal, atau penerima..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Total Records Counter */}
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 self-center">
              <span>Total:</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">
                {totalItems} Surat
              </span>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-t border-slate-100 pt-3">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => {
                    setStatusFilter(tab.key);
                    setCurrentPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Letter Requests Table / Card List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-sm font-medium">
                Memuat data pengajuan surat...
              </p>
            </div>
          ) : letters.length === 0 ? (
            <div className="py-16 px-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-400 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">
                Tidak ada pengajuan surat ditemukan
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mb-6">
                {search || statusFilter
                  ? "Coba sesuaikan kata kunci pencarian atau filter status Anda."
                  : "Belum ada surat yang diajukan. Mulai dengan membuat pengajuan surat baru."}
              </p>
              {user?.role === "divisi" && !search && !statusFilter && (
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Ajukan Surat Pertama</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-5">Kode Tracking</th>
                      <th className="py-3.5 px-5">Perihal & Kategori</th>
                      <th className="py-3.5 px-5">Penerima</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5">Tanggal Pengajuan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {letters.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => navigate(`/surat/${item.id}`)}
                        className="hover:bg-indigo-50/50 cursor-pointer transition-colors group"
                      >
                        <td className="py-4 px-5">
                          <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100 group-hover:border-indigo-300 transition-colors">
                            {item.tracking_code}
                          </span>
                        </td>
                        <td className="py-4 px-5">
                          <div className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {item.letter_title}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {item.category?.name || "Surat Dinas"}
                          </div>
                        </td>
                        <td className="py-4 px-5 font-medium text-slate-700">
                          {item.recipient}
                        </td>
                        <td className="py-4 px-5">
                          {getStatusBadge(item.status)}
                        </td>
                        <td className="py-4 px-5 text-xs text-slate-500 whitespace-nowrap">
                          {formatDate(item.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List View */}
              <div className="md:hidden divide-y divide-slate-100">
                {letters.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigate(`/surat/${item.id}`)}
                    className="p-4 hover:bg-indigo-50/50 cursor-pointer transition-colors space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                        {item.tracking_code}
                      </span>
                      {getStatusBadge(item.status)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-900">
                        {item.letter_title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Penerima:{" "}
                        <span className="text-slate-700 font-medium">
                          {item.recipient}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>{item.category?.name || "Surat Dinas"}</span>
                      <span>{formatDate(item.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination Footer */}
              <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="text-xs text-slate-500">
                  Halaman{" "}
                  <span className="font-bold text-slate-700">
                    {currentPage}
                  </span>{" "}
                  dari{" "}
                  <span className="font-bold text-slate-700">{lastPage}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage <= 1 || loading}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(p + 1, lastPage))
                    }
                    disabled={currentPage >= lastPage || loading}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Modal Form: Ajukan Surat Baru */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-100 transform transition-all animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">
                    Ajukan Surat Baru
                  </h3>
                  <p className="text-xs text-slate-500">
                    Lengkapi informasi pengajuan surat dinas
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Perihal Surat */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Perihal / Judul Surat <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="letter_title"
                  value={formData.letter_title}
                  onChange={handleInputChange}
                  placeholder="Contoh: Permohonan Peminjaman Ruangan Auditorium"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                />
              </div>

              {/* Penerima & Kategori Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nama Penerima <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="recipient"
                    value={formData.recipient}
                    onChange={handleInputChange}
                    placeholder="Nama pihak yang disurati"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nama Pengirim <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="sender_name"
                    value={formData.sender_name}
                    onChange={handleInputChange}
                    placeholder="Misal: Andi - Kadiv Humas"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    No. WA Pengirim <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="sender_phone"
                    value={formData.sender_phone}
                    onChange={handleInputChange}
                    placeholder="08123456789"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Kategori Surat <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="letter_category_id"
                    value={formData.letter_category_id}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Event Name & Start Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nama Kegiatan{" "}
                    <span className="text-slate-400 font-normal">
                      (Opsional)
                    </span>
                  </label>
                  <input
                    type="text"
                    name="event_name"
                    value={formData.event_name}
                    onChange={handleInputChange}
                    placeholder="Contoh: Vokasi Fest 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Tanggal Mulai Kegiatan
                  </label>
                  <input
                    type="date"
                    name="event_date_start"
                    value={formData.event_date_start}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                  />
                </div>
              </div>

              {/* Description / Keperluan */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Deskripsi / Keterangan
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Rincian permohonan atau keterangan tambahan..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                />
              </div>

              {/* Attachment File */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Lampiran Pendukung{" "}
                  <span className="text-slate-400 font-normal">
                    (PDF / DOC, Opsional)
                  </span>
                </label>
                <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-4 hover:border-indigo-400 transition-colors bg-slate-50/50 flex flex-col items-center justify-center text-center">
                  <Upload className="w-6 h-6 text-indigo-500 mb-1.5" />
                  <p className="text-xs text-slate-600 font-medium">
                    {formData.attachment_file
                      ? formData.attachment_file.name
                      : "Klik atau geser berkas untuk mengunggah"}
                  </p>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Mengirim...</span>
                    </>
                  ) : (
                    <span>Kirim Pengajuan</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
