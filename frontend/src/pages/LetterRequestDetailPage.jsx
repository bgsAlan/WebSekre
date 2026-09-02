import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api, { getStorageUrl } from '../lib/api';
import {
  ArrowLeft,
  Mail,
  Calendar,
  Building,
  User,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Check,
  Ban,
  Loader2,
  Download,
  Users,
  Send,
  Upload,
  Sparkles,
  History,
  ShieldAlert
} from 'lucide-react';

export default function LetterRequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [letter, setLetter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Review Form State
  const [reviewStatus, setReviewStatus] = useState('in_review');
  const [adminNotes, setAdminNotes] = useState('');
  const [signedFile, setSignedFile] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const [reviewMessage, setReviewMessage] = useState({ type: '', text: '' });

  const fetchLetterDetail = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError('');
      const res = await api.get(`/letter-requests/${id}`);
      const data = res.data.data || res.data;
      setLetter(data);
      if (data.status) {
        setReviewStatus(data.status === 'pending' ? 'in_review' : data.status);
      }
      if (data.admin_notes) {
        setAdminNotes(data.admin_notes);
      }
    } catch (err) {
      console.error('Failed to fetch letter detail:', err);
      setFetchError(
        err.response?.data?.message || 'Gagal memuat informasi pengajuan surat.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLetterDetail();
  }, [fetchLetterDetail]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMessage({ type: '', text: '' });

    try {
      setReviewing(true);
      const data = new FormData();
      data.append('status', reviewStatus);
      if (adminNotes) data.append('admin_notes', adminNotes);
      if (signedFile && reviewStatus === 'completed') {
        data.append('signed_file', signedFile);
      }

      const res = await api.post(`/letter-requests/${id}/review`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const updated = res.data.data || res.data;
      setLetter(updated);
      setReviewMessage({
        type: 'success',
        text: `Status surat berhasil diperbarui menjadi ${reviewStatus.toUpperCase()}.`,
      });
      setSignedFile(null);
    } catch (err) {
      console.error('Failed to submit review:', err);
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.errors?.status?.[0] ||
        'Gagal memperbarui status pengajuan surat.';
      setReviewMessage({ type: 'error', text: errorMsg });
    } finally {
      setReviewing(false);
    }
  };

  const getStatusBadge = (status, size = 'sm') => {
    const isLarge = size === 'lg';
    const padding = isLarge ? 'px-4 py-1.5 text-sm font-bold' : 'px-3 py-1 text-xs font-semibold';

    switch (status) {
      case 'pending':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 ${padding}`}>
            <Clock className={isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
            Pending (Menunggu)
          </span>
        );
      case 'in_review':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 ${padding}`}>
            <Loader2 className={`${isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'} animate-spin`} />
            Sedang Ditinjau
          </span>
        );
      case 'approved':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 ${padding}`}>
            <Check className={isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
            Disetujui (Approved)
          </span>
        );
      case 'completed':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200 ${padding}`}>
            <CheckCircle2 className={isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
            Selesai (Completed)
          </span>
        );
      case 'rejected':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 ${padding}`}>
            <Ban className={isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
            Ditolak (Rejected)
          </span>
        );
      default:
        return (
          <span className={`inline-flex items-center rounded-full bg-slate-100 text-slate-700 ${padding}`}>
            {status}
          </span>
        );
    }
  };

  const formatDate = (dateString, includeTime = false) => {
    if (!dateString) return '-';
    const opts = {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    };
    if (includeTime) {
      opts.hour = '2-digit';
      opts.minute = '2-digit';
    }
    return new Date(dateString).toLocaleDateString('id-ID', opts);
  };

  // Determine if current user can review
  const canReview =
    user &&
    (user.role === 'superadmin' ||
      (user.role === 'admin_sekre' && user.division_id === letter?.division_id));

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Memuat detail pengajuan surat...</p>
        </div>
      </div>
    );
  }

  if (fetchError || !letter) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="flex-1 max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Gagal Membuka Surat</h2>
          <p className="text-sm text-slate-500 mb-6">{fetchError || 'Data tidak ditemukan.'}</p>
          <Link
            to="/surat"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Surat</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Back Link and Tracking Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <Link
              to="/surat"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Surat Menyurat</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {letter.tracking_code}
              </span>
              {getStatusBadge(letter.status, 'lg')}
            </div>
          </div>

          <div className="text-xs text-slate-500">
            Diajukan pada: <span className="font-medium text-slate-700">{formatDate(letter.created_at, true)}</span>
          </div>
        </div>

        {/* Official Reference Number Banner (If Approved/Completed) */}
        {letter.reference_number && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white shadow-lg shadow-emerald-600/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-emerald-100">
                  Nomor Surat Resmi Diterbitkan
                </p>
                <h3 className="text-lg sm:text-2xl font-mono font-black tracking-wide mt-0.5">
                  {letter.reference_number}
                </h3>
              </div>
            </div>
            {letter.approved_at && (
              <div className="text-xs text-emerald-100 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-xs">
                Disahkan: {formatDate(letter.approved_at)}
              </div>
            )}
          </div>
        )}

        {/* Main Grid: Details + Review Panel + Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Details & Attachments (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Primary Details Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <FileText className="w-5 h-5 text-indigo-600" />
                <span>Rincian Pengajuan Surat</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Perihal / Judul Surat
                  </label>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {letter.letter_title}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Kategori Surat
                  </label>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {letter.category?.name || 'Surat Dinas'}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Nama Penerima Surat
                  </label>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {letter.recipient}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Divisi Pengaju
                  </label>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {letter.division?.name || 'Divisi'}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Nama Kegiatan
                  </label>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {letter.event_name || '-'}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Tanggal Kegiatan
                  </label>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {letter.event_date_start ? formatDate(letter.event_date_start) : '-'}
                  </p>
                </div>
              </div>

              {/* Deskripsi Keperluan */}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Deskripsi / Keperluan
                </label>
                <div className="mt-1.5 p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {letter.description || 'Tidak ada keterangan tambahan yang dicantumkan.'}
                </div>
              </div>

              {/* Admin Notes if any */}
              {letter.admin_notes && (
                <div>
                  <label className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    Catatan Sekretaris
                  </label>
                  <div className="mt-1.5 p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 text-sm text-indigo-900 leading-relaxed whitespace-pre-wrap">
                    {letter.admin_notes}
                  </div>
                </div>
              )}

              {/* Attachments & Signed File */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Berkas & Lampiran
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {letter.attachment_file && (
                    <a
                      href={getStorageUrl(letter.attachment_file)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 transition-colors group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                        <div className="truncate">
                          <p className="text-xs font-bold text-slate-800 truncate">Lampiran Pengajuan</p>
                          <p className="text-[11px] text-slate-500">Unduh berkas</p>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 flex-shrink-0" />
                    </a>
                  )}

                  {letter.signed_file && (
                    <a
                      href={getStorageUrl(letter.signed_file)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl border border-teal-200 bg-teal-50/50 hover:bg-teal-100 transition-colors group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileCheck className="w-5 h-5 text-teal-600 flex-shrink-0" />
                        <div className="truncate">
                          <p className="text-xs font-bold text-teal-900 truncate">Surat Bertandatangan</p>
                          <p className="text-[11px] text-teal-700">Berkas Final</p>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    </a>
                  )}

                  {!letter.attachment_file && !letter.signed_file && (
                    <p className="text-xs text-slate-400 italic">Tidak ada berkas lampiran.</p>
                  )}
                </div>
              </div>

              {/* Delegation Data List if exists */}
              {letter.delegation_data && Array.isArray(letter.delegation_data) && letter.delegation_data.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-indigo-600" />
                    <span>Daftar Delegasi / Peserta</span>
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                        <tr>
                          <th className="py-2.5 px-3">No</th>
                          <th className="py-2.5 px-3">Nama Lengkap</th>
                          <th className="py-2.5 px-3">NIM</th>
                          <th className="py-2.5 px-3">Peran / Jabatan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {letter.delegation_data.map((del, idx) => (
                          <tr key={idx}>
                            <td className="py-2 px-3">{idx + 1}</td>
                            <td className="py-2 px-3 font-semibold text-slate-800">{del.name || '-'}</td>
                            <td className="py-2 px-3 font-mono">{del.nim || '-'}</td>
                            <td className="py-2 px-3 text-slate-600">{del.role || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Timeline / Request History Section */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <History className="w-5 h-5 text-indigo-600" />
                <span>Riwayat Perjalanan Surat (Histori)</span>
              </h2>

              {letter.histories && letter.histories.length > 0 ? (
                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {letter.histories.map((hist, index) => (
                    <div key={hist.id || index} className="relative">
                      {/* Timeline dot */}
                      <div className="absolute -left-6 mt-1 w-5 h-5 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-indigo-600" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                            {hist.action?.replace('_', ' ')}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {formatDate(hist.created_at, true)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{hist.notes || 'Status diperbarui'}</p>
                        {hist.user && (
                          <p className="text-[11px] text-slate-400">
                            Oleh: <span className="font-medium text-slate-600">{hist.user.name}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Belum ada riwayat aktivitas.</p>
              )}
            </div>
          </div>

          {/* Right Column: Review Action Panel (For admin_sekre & superadmin) */}
          <div className="space-y-6">
            {canReview ? (
              <div className="bg-white rounded-2xl p-6 border border-indigo-100 shadow-sm space-y-5 sticky top-20">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Panel Review Sekretariat</h3>
                    <p className="text-[11px] text-slate-500">Tindaklanjuti pengajuan surat ini</p>
                  </div>
                </div>

                {reviewMessage.text && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-medium flex items-start gap-2.5 ${
                      reviewMessage.type === 'success'
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border border-red-200 text-red-700'
                    }`}
                  >
                    {reviewMessage.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                    )}
                    <span>{reviewMessage.text}</span>
                  </div>
                )}

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  {/* Status Select */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Pilih Keputusan / Status <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={reviewStatus}
                      onChange={(e) => setReviewStatus(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="in_review">In Review (Sedang Ditinjau)</option>
                      <option value="approved">Approved (Setujui & Beri Nomor)</option>
                      <option value="completed">Completed (Selesai Bertandatangan)</option>
                      <option value="rejected">Rejected (Tolak Pengajuan)</option>
                    </select>
                  </div>

                  {/* Admin Notes */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Catatan Sekretaris
                    </label>
                    <textarea
                      rows={3}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Masukkan instruksi, nomor arsip, atau alasan penolakan..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Signed File (Only visible if status is completed) */}
                  {reviewStatus === 'completed' && (
                    <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 space-y-2">
                      <label className="block text-xs font-bold text-teal-900 uppercase tracking-wider">
                        Unggah Surat Bertandatangan (PDF)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setSignedFile(e.target.files?.[0] || null)}
                        className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-600 file:text-white hover:file:bg-teal-700"
                      />
                      {signedFile && (
                        <p className="text-[11px] text-teal-700 font-medium">
                          Berkas dipilih: {signedFile.name}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={reviewing}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    {reviewing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Menyimpan Review...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Simpan Keputusan Review</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              /* Informational Box for Regular Staff */
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-indigo-600">
                  <Clock className="w-5 h-5" />
                  <h3 className="text-sm font-bold text-slate-800">Status Alur Surat</h3>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Pengajuan surat Anda sedang diproses oleh tim sekretariat. Nomor surat resmi akan
                  diterbitkan setelah disetujui (Approved).
                </p>
                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600">
                  <div className="flex justify-between">
                    <span>Pengaju:</span>
                    <span className="font-semibold text-slate-800">{letter.user?.name || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Divisi:</span>
                    <span className="font-semibold text-slate-800">{letter.division?.name || '-'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
