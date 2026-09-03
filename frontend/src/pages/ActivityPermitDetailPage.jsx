import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api, { getStorageUrl } from "../lib/api";
import { ArrowLeft, Loader2, Send } from "lucide-react";

export default function ActivityPermitDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [permit, setPermit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewStatus, setReviewStatus] = useState("approved");
  const [reviewing, setReviewing] = useState(false);

  const fetchDetail = useCallback(async () => {
    try {
      const res = await api.get(`/activity-permits/${id}`);
      setPermit(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      setReviewing(true);
      const res = await api.post(`/activity-permits/${id}/review`, {
        status: reviewStatus,
      });
      setPermit(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setReviewing(false);
    }
  };

  if (loading || !permit)
    return (
      <div className="p-20 text-center">
        <Loader2 className="animate-spin mx-auto text-indigo-600" />
      </div>
    );

  const canReview =
    user && (user.role === "superadmin" || user.role === "admin_sekre");

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link
          to="/activity-permits"
          className="inline-flex items-center gap-2 text-sm text-slate-500"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <h1 className="text-2xl font-black">{permit.activity_name}</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white rounded-2xl p-6 shadow-xs border">
            <h2 className="font-bold mb-4">Detail Kegiatan</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-400 text-xs">Lokasi</p>
                <p>{permit.location}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Waktu</p>
                <p>
                  {permit.start_time} - {permit.end_time}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Peserta</p>
                <p>{permit.participants_count}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">PIC</p>
                <p>
                  {permit.pic_name} ({permit.pic_nim}) - {permit.pic_phone}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-400 text-xs">Deskripsi</p>
                <p>{permit.description}</p>
              </div>

              <div className="col-span-2 mt-4">
                <p className="text-slate-400 text-xs mb-2">Berkas Pendukung</p>
                <div className="flex flex-col gap-2">
                  {permit.proposal_file ? (
                    <a
                      href={getStorageUrl(permit.proposal_file)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 font-semibold text-sm hover:underline"
                    >
                      Lihat Proposal
                    </a>
                  ) : (
                    <span className="text-slate-400 italic text-sm">
                      Tidak ada proposal
                    </span>
                  )}

                  {permit.rundown_file ? (
                    <a
                      href={getStorageUrl(permit.rundown_file)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 font-semibold text-sm hover:underline"
                    >
                      Lihat Rundown
                    </a>
                  ) : (
                    <span className="text-slate-400 italic text-sm">
                      Tidak ada rundown
                    </span>
                  )}

                  {permit.signed_permit_file ? (
                    <a
                      href={getStorageUrl(permit.signed_permit_file)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-teal-600 font-semibold text-sm hover:underline"
                    >
                      Unduh SIK Resmi (Bertanda tangan)
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
          {canReview && (
            <div className="bg-white rounded-2xl p-6 shadow-xs border h-fit">
              <h3 className="font-bold mb-4">Review Izin</h3>
              <form onSubmit={handleReview} className="space-y-4">
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  className="w-full p-2 border rounded-xl"
                >
                  <option value="approved">Setujui</option>
                  <option value="rejected">Tolak</option>
                </select>
                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 text-white rounded-xl font-bold"
                >
                  {reviewing ? "Menyimpan..." : "Simpan Review"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
