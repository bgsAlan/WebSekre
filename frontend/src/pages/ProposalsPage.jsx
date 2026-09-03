import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../lib/api";
import {
  FileText,
  PlusCircle,
  Search,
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
  FileEdit,
  DollarSign,
  Layers,
  Sparkles,
} from "lucide-react";

const STATUS_TABS = [
  { key: "", label: "Semua Status" },
  { key: "pending", label: "Pending" },
  { key: "under_review", label: "Under Review" },
  { key: "needs_revision", label: "Needs Revision" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const TYPE_TABS = [
  { key: "", label: "Semua Tipe" },
  { key: "proposal", label: "Proposal" },
  { key: "lpj", label: "LPJ" },
];

export default function ProposalsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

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
    title: "",
    type: "proposal",
    pic_name: "",
    pic_phone: "",
    description: "",
    target_funds: "",
    proposal_file: null,
  });

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchProposals = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append("page", currentPage.toString());
      if (statusFilter) params.append("status", statusFilter);
      if (typeFilter) params.append("type", typeFilter);
      if (debouncedSearch) params.append("search", debouncedSearch);

      const res = await api.get(`/proposals?${params.toString()}`);
      const paginated = res.data;

      setProposals(paginated.data || []);
      setCurrentPage(paginated.current_page || 1);
      setLastPage(paginated.last_page || 1);
      setTotalItems(
        paginated.total || (paginated.data ? paginated.data.length : 0),
      );
    } catch (err) {
      console.error("Failed to load proposals:", err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, typeFilter, debouncedSearch]);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({ ...prev, proposal_file: e.target.files[0] }));
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setModalError("");

    if (!formData.title.trim()) {
      setModalError("Judul proposal / LPJ wajib diisi.");
      return;
    }
    if (!formData.proposal_file) {
      setModalError("Berkas proposal wajib diunggah (PDF / DOC).");
      return;
    }

    try {
      setSubmitting(true);
      const data = new FormData();
      data.append("title", formData.title);
      data.append("type", formData.type);
      data.append("pic_name", formData.pic_name);
      data.append("pic_phone", formData.pic_phone);
      if (formData.description)
        data.append("description", formData.description);
      if (formData.target_funds)
        data.append("target_funds", formData.target_funds);
      data.append("proposal_file", formData.proposal_file);

      await api.post("/proposals", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Reset form & close
      setFormData({
        title: "",
        type: "proposal",
        pic_name: "",
        pic_phone: "",
        description: "",
        target_funds: "",
        proposal_file: null,
      });
      setIsModalOpen(false);
      setSuccessToast("Proposal / LPJ berhasil diajukan!");
      setTimeout(() => setSuccessToast(""), 4000);
      fetchProposals();
    } catch (err) {
      console.error("Submit proposal error:", err);
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors?.proposal_file?.[0] ||
        "Gagal mengirim pengajuan proposal. Periksa kembali form.";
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
      case "under_review":
      case "in_review":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Under Review
          </span>
        );
      case "needs_revision":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 border border-orange-200">
            <FileEdit className="w-3.5 h-3.5" />
            Needs Revision
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <Check className="w-3.5 h-3.5" />
            Approved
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

  const getTypeBadge = (type) => {
    const isLpj = type === "lpj";
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wide ${
          isLpj
            ? "bg-purple-100 text-purple-800 border border-purple-200"
            : "bg-indigo-100 text-indigo-800 border border-indigo-200"
        }`}
      >
        {isLpj ? "LPJ" : "Proposal"}
      </span>
    );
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

        {/* Header and Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/20">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Proposal & LPJ
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                {user?.role === "superadmin"
                  ? "Monitor seluruh pengajuan proposal & LPJ dari semua divisi"
                  : user?.role === "admin_sekre"
                    ? "Tinjau dan kelola pengajuan proposal & LPJ divisi Anda"
                    : "Pusat pengajuan dokumen proposal kegiatan dan laporan pertanggungjawaban"}
              </p>
            </div>
          </div>

          {/* Ajukan Proposal Button (only for divisi) */}
          {user?.role === "divisi" && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-600/20 transition-all hover:scale-105 active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ajukan Proposal Baru</span>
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

        {/* Filter and Search Container */}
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
                placeholder="Cari kode tracking atau judul dokumen..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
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

            {/* Total Counter */}
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 self-center">
              <span>Total:</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">
                {totalItems} Dokumen
              </span>
            </div>
          </div>

          {/* Type and Status Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            {/* Type selector */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {TYPE_TABS.map((t) => {
                const isActive = typeFilter === t.key;
                return (
                  <button
                    key={t.key}
                    onClick={() => {
                      setTypeFilter(t.key);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Status Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {STATUS_TABS.map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => {
                      setStatusFilter(tab.key);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? "bg-blue-600 text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Proposals Table / Cards */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p className="text-sm font-medium">
                Memuat data proposal & LPJ...
              </p>
            </div>
          ) : proposals.length === 0 ? (
            <div className="py-16 px-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-400 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">
                Tidak ada proposal / LPJ ditemukan
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mb-6">
                {search || statusFilter || typeFilter
                  ? "Coba sesuaikan kata kunci pencarian atau filter Anda."
                  : "Belum ada dokumen yang diajukan. Mulai dengan membuat pengajuan proposal baru."}
              </p>
              {user?.role === "divisi" &&
                !search &&
                !statusFilter &&
                !typeFilter && (
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Ajukan Proposal Pertama</span>
                  </button>
                )}
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/75 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-5">Kode Tracking</th>
                      <th className="py-3.5 px-5">Judul Kegiatan & Dokumen</th>
                      <th className="py-3.5 px-5">Tipe</th>
                      <th className="py-3.5 px-5">Versi</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5">Tanggal Dibuat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {proposals.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => navigate(`/proposal/${item.id}`)}
                        className="hover:bg-blue-50/40 cursor-pointer transition-colors group"
                      >
                        <td className="py-4 px-5">
                          <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 group-hover:border-blue-300 transition-colors">
                            {item.tracking_code}
                          </span>
                        </td>
                        <td className="py-4 px-5">
                          <div className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                            {item.title}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {item.division?.name || "Divisi"}
                          </div>
                        </td>
                        <td className="py-4 px-5">{getTypeBadge(item.type)}</td>
                        <td className="py-4 px-5">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            V{item.current_version || 1}
                          </span>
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

              {/* Mobile Card List */}
              <div className="md:hidden divide-y divide-slate-100">
                {proposals.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigate(`/proposal/${item.id}`)}
                    className="p-4 hover:bg-blue-50/40 cursor-pointer transition-colors space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {item.tracking_code}
                      </span>
                      {getStatusBadge(item.status)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-900">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        {getTypeBadge(item.type)}
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          V{item.current_version || 1}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span>{item.division?.name || "Divisi"}</span>
                      <span>{formatDate(item.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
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

      {/* Modal: Ajukan Proposal Baru */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-100 transform transition-all animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">
                    Ajukan Proposal / LPJ
                  </h3>
                  <p className="text-xs text-slate-500">
                    Kirim berkas dokumen kegiatan untuk ditinjau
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

            {/* Modal Form */}
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Judul Dokumen / Nama Kegiatan{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Contoh: Proposal Kegiatan Pelatihan Kepemimpinan Mahasiswa 2026"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                />
              </div>

              {/* Type & Target Funds Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Tipe Dokumen <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                  >
                    <option value="proposal">Proposal Kegiatan</option>
                    <option value="lpj">
                      Laporan Pertanggungjawaban (LPJ)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Estimasi Anggaran (Rp)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-xs font-bold">
                      Rp
                    </div>
                    <input
                      type="number"
                      name="target_funds"
                      value={formData.target_funds}
                      onChange={handleInputChange}
                      placeholder="0"
                      min="0"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Ringkasan / Deskripsi Dokumen
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Latar belakang singkat, tujuan, atau catatan penting..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                />
              </div>

              {/* File Upload (Required) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Berkas Dokumen <span className="text-red-500">*</span> (PDF /
                  DOC / DOCX, Maks 20MB)
                </label>
                <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-4 hover:border-blue-400 transition-colors bg-slate-50/50 flex flex-col items-center justify-center text-center">
                  <Upload className="w-6 h-6 text-blue-500 mb-1.5" />
                  <p className="text-xs text-slate-700 font-medium">
                    {formData.proposal_file
                      ? formData.proposal_file.name
                      : "Pilih atau seret berkas proposal / LPJ"}
                  </p>
                  <span className="text-[11px] text-slate-400 mt-0.5">
                    PDF, DOC, DOCX
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    required
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nama PIC <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="pic_name"
                  value={formData.pic_name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                  placeholder="Nama Penanggung Jawab"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  No. WA PIC <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="pic_phone"
                  value={formData.pic_phone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                  placeholder="08123456789"
                />
              </div>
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
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-600/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Mengunggah...</span>
                    </>
                  ) : (
                    <span>Ajukan Dokumen</span>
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
