import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api, { getStorageUrl } from "../lib/api";
import {
  ArrowLeft,
  Package,
  Clock,
  Check,
  Ban,
  Loader2,
  Send,
  FileText,
} from "lucide-react";

export default function BorrowingRequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [requestData, setRequestData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [reviewStatus, setReviewStatus] = useState("approved");
  const [reviewing, setReviewing] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");

  const fetchDetail = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/borrowing-requests/${id}`);
      setRequestData(res.data.data || res.data);
    } catch (err) {
      console.error("Failed to fetch:", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      setReviewing(true);
      const res = await api.post(`/borrowing-requests/${id}/review`, {
        status: reviewStatus,
      });
      setRequestData(res.data.data || res.data);
      setReviewMessage("Status berhasil diperbarui.");
    } catch (err) {
      setReviewMessage("Gagal memperbarui status.");
    } finally {
      setReviewing(false);
    }
  };

  if (loading || !requestData) {
    return (
      <div className="p-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" />
      </div>
    );
  }

  const canReview =
    user && (user.role === "superadmin" || user.role === "admin_sekre");

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link
          to="/borrowing-requests"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-black text-slate-900">
            {requestData.tracking_code}
          </h1>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-200">
            {requestData.status}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white rounded-2xl p-6 shadow-xs border border-slate-200">
            <h2 className="font-bold text-slate-900 mb-4 border-b pb-2 flex items-center gap-2">
              <Package className="w-5 h-5" /> Detail Peminjaman
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400">Acara</p>
                <p className="font-semibold">{requestData.event_name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Keperluan</p>
                <p className="font-semibold">{requestData.purpose}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Tanggal Pinjam</p>
                <p className="font-semibold">{requestData.borrow_date}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Tanggal Kembali</p>
                <p className="font-semibold">{requestData.return_date}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">PIC</p>
                <p className="font-semibold">{requestData.pic_name}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-slate-400 mb-1">
                  Surat Permohonan Pinjaman
                </p>
                {requestData.document_path ? (
                  <a
                    href={getStorageUrl(requestData.document_path)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-semibold hover:bg-indigo-100 transition-colors border border-indigo-200"
                  >
                    <FileText className="w-4 h-4" />
                    Lihat Dokumen PDF
                  </a>
                ) : (
                  <span className="text-sm italic text-slate-500">
                    Tidak ada dokumen terlampir
                  </span>
                )}
              </div>
            </div>

            <h3 className="font-bold text-slate-900 mt-6 mb-2">
              Barang yang dipinjam
            </h3>
            <table className="w-full text-left text-sm border-collapse border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-2 border-b">ID Barang</th>
                  <th className="p-2 border-b">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {requestData.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-2 border-b">{item.inventory_id}</td>
                    <td className="p-2 border-b">{item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {canReview && (
            <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200 h-fit">
              <h3 className="font-bold text-slate-900 mb-4">
                Review Pengajuan
              </h3>
              {reviewMessage && (
                <div className="mb-4 text-xs font-semibold text-indigo-600">
                  {reviewMessage}
                </div>
              )}
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  className="w-full p-2 border rounded-xl text-sm"
                >
                  <option value="approved">Setujui (Approved)</option>
                  <option value="rejected">Tolak (Rejected)</option>
                </select>
                <button
                  type="submit"
                  disabled={reviewing}
                  className="w-full py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                >
                  {reviewing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}{" "}
                  Simpan Review
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
