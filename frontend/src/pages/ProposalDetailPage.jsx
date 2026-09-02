import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api, { getStorageUrl } from '../lib/api';
import {
  ArrowLeft,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  Download,
  Upload,
  Layers,
  Send,
  Loader2,
  Check,
  Ban,
  DollarSign,
  History,
  Building,
  User,
  ShieldCheck,
  Tag,
  MessageSquareText,
  FileSpreadsheet
} from 'lucide-react';

export default function ProposalDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Review Form State (Admin Sekre / Superadmin)
  const [reviewType, setReviewType] = useState('administrative');
  const [reviewNotes, setReviewNotes] = useState('');
  const [verdict, setVerdict] = useState('approved');
  const [annotatedFile, setAnnotatedFile] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState({ type: '', text: '' });

  // Revision Form State (Divisi when status is 'needs_revision')
  const [revisionFile, setRevisionFile] = useState(null);
  const [changelogNotes, setChangelogNotes] = useState('');
  const [submittingRevision, setSubmittingRevision] = useState(false);
  const [revisionMessage, setRevisionMessage] = useState({ type: '', text: '' });

  const fetchProposalDetail = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError('');
      const res = await api.get(`/proposals/${id}`);
      const data = res.data.data || res.data;
      setProposal(data);
    } catch (err) {
      console.error('Failed to load proposal:', err);
      setFetchError(
        err.response?.data?.message || 'Gagal memuat detail proposal/LPJ.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProposalDetail();
  }, [fetchProposalDetail]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMessage({ type: '', text: '' });

    if (!reviewNotes.trim()) {
      setReviewMessage({ type: 'error', text: 'Catatan review wajib diisi.' });
      return;
    }

    try {
      setSubmittingReview(true);
      const data = new FormData();
      data.append('review_type', reviewType);
      data.append('notes', reviewNotes);
      data.append('verdict', verdict);
      if (annotatedFile) {
        data.append('annotated_file', annotatedFile);
      }

      const res = await api.post(`/proposals/${id}/review`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const updated = res.data.data || res.data;
      setProposal(updated);
      setReviewMessage({
        type: 'success',
        text: `Review berhasil disimpan. Status sekarang: ${verdict.toUpperCase()}.`,
      });
      setReviewNotes('');
      setAnnotatedFile(null);
    } catch (err) {
      console.error('Submit review error:', err);
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.errors?.notes?.[0] ||
        'Gagal menyimpan review proposal.';
      setReviewMessage({ type: 'error', text: errorMsg });
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleRevisionSubmit = async (e) => {
    e.preventDefault();
    setRevisionMessage({ type: '', text: '' });

    if (!revisionFile) {
      setRevisionMessage({ type: 'error', text: 'Berkas revisi wajib diunggah.' });
      return;
    }

    try {
      setSubmittingRevision(true);
      const data = new FormData();
      data.append('proposal_file', revisionFile);
      if (changelogNotes) {
        data.append('changelog_notes', changelogNotes);
      }

      const res = await api.post(`/proposals/${id}/revision`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const updated = res.data.data || res.data;
      setProposal(updated);
      setRevisionMessage({
        type: 'success',
        text: `Revisi versi baru berhasil dikirim dan menunggu review!`,
      });
      setRevisionFile(null);
      setChangelogNotes('');
    } catch (err) {
      console.error('Submit revision error:', err);
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.errors?.proposal_file?.[0] ||
        'Gagal mengirim berkas revisi.';
      setRevisionMessage({ type: 'error', text: errorMsg });
    } finally {
      setSubmittingRevision(false);
    }
  };

  const formatRupiah = (amount) => {
    if (amount === null || amount === undefined || amount === '') return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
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
      case 'under_review':
      case 'in_review':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 ${padding}`}>
            <Loader2 className={`${isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'} animate-spin`} />
            Under Review
          </span>
        );
      case 'needs_revision':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200 ${padding}`}>
            <FileEdit className={isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
            Needs Revision (Perlu Revisi)
          </span>
        );
      case 'approved':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 ${padding}`}>
            <Check className={isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
            Approved (Disetujui)
          </span>
        );
      case 'rejected':
        return (
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 ${padding}`}>
            <Ban className={isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
            Rejected (Ditolak)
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

  const getReviewTypeBadge = (type) => {
    switch (type) {
      case 'administrative':
        return (
          <span className="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[11px] font-bold">
            Administrasi
          </span>
        );
      case 'budget':
        return (
          <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-bold">
            Anggaran
          </span>
        );
      case 'rundown':
        return (
          <span className="px-2.5 py-0.5 rounded-md bg-purple-100 text-purple-800 text-[11px] font-bold">
            Rundown Acara
          </span>
        );
      case 'general':
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 text-[11px] font-bold">
            Umum
          </span>
        );
    }
  };

  // Check authorization
  const canReview =
    user &&
    (user.role === 'superadmin' ||
      (user.role === 'admin_sekre' && user.division_id === proposal?.division_id));

  const canRevise =
    user &&
    user.role === 'divisi' &&
    proposal?.status === 'needs_revision';

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-sm font-medium">Memuat detail proposal / LPJ...</p>
        </div>
      </div>
    );
  }

  if (fetchError || !proposal) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="flex-1 max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Gagal Membuka Proposal</h2>
          <p className="text-sm text-slate-500 mb-6">{fetchError || 'Data tidak ditemukan.'}</p>
          <Link
            to="/proposal"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Proposal</span>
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
              to="/proposal"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Proposal & LPJ</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {proposal.tracking_code}
              </span>
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                Versi {proposal.current_version || 1}
              </span>
              {getStatusBadge(proposal.status, 'lg')}
            </div>
          </div>

          <div className="text-xs text-slate-500">
            Diajukan pada: <span className="font-medium text-slate-700">{formatDate(proposal.created_at, true)}</span>
          </div>
        </div>

        {/* Main Grid: Details + Versions + Reviews + Review Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Details, Review History, Version History, Timeline */}
          <div className="lg:col-span-2 space-y-6">
            {/* Primary Details Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span>Rincian Dokumen</span>
                </h2>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-800">
                  {proposal.type === 'lpj' ? 'Laporan Pertanggungjawaban' : 'Proposal Kegiatan'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Judul Dokumen
                  </label>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {proposal.title}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Estimasi Anggaran
                  </label>
                  <p className="text-sm font-extrabold text-emerald-700 mt-1">
                    {formatRupiah(proposal.target_funds)}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Divisi Pengaju
                  </label>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {proposal.division?.name || 'Divisi'}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Diajukan Oleh
                  </label>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {proposal.user?.name || '-'} ({proposal.user?.email || ''})
                  </p>
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Deskripsi / Keterangan
                </label>
                <div className="mt-1.5 p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {proposal.description || 'Tidak ada keterangan tambahan.'}
                </div>
              </div>

              {/* Latest File Download Button */}
              {proposal.latest_file && (
                <div className="pt-4 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Berkas Versi Terakhir (Aktif)
                  </label>
                  <a
                    href={getStorageUrl(proposal.latest_file)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-100 transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="truncate">
                        <p className="text-sm font-bold text-blue-950 truncate">
                          Berkas Proposal / LPJ Versi {proposal.current_version || 1}
                        </p>
                        <p className="text-xs text-blue-700">Unduh dokumen resmi untuk ditinjau</p>
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold shadow-xs">
                      <Download className="w-4 h-4" />
                      <span>Unduh Berkas</span>
                    </div>
                  </a>
                </div>
              )}
            </div>

            {/* Review History Section */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <MessageSquareText className="w-5 h-5 text-blue-600" />
                <span>Riwayat Review & Evaluasi</span>
              </h2>

              {proposal.reviews && proposal.reviews.length > 0 ? (
                <div className="space-y-3">
                  {proposal.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/75 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                            {rev.reviewer?.name?.charAt(0) || 'R'}
                          </div>
                          <span className="text-xs font-bold text-slate-900">
                            {rev.reviewer?.name || 'Reviewer'}
                          </span>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                            Versi {rev.version}
                          </span>
                          {getReviewTypeBadge(rev.review_type)}
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(rev.verdict)}
                          <span className="text-[11px] text-slate-400">
                            {formatDate(rev.created_at, true)}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-lg border border-slate-100 whitespace-pre-wrap">
                        {rev.notes}
                      </p>

                      {rev.annotated_file && (
                        <div className="pt-1">
                          <a
                            href={getStorageUrl(rev.annotated_file)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh Berkas Anotasi Review</span>
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Belum ada review yang dilakukan pada dokumen ini.</p>
              )}
            </div>

            {/* Version History Section */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Layers className="w-5 h-5 text-blue-600" />
                <span>Riwayat Versi Dokumen</span>
              </h2>

              {proposal.versions && proposal.versions.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {proposal.versions.map((ver) => (
                    <div key={ver.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800">
                            Versi {ver.version}
                          </span>
                          <span className="text-xs font-semibold text-slate-800">
                            {ver.uploader?.name ? `Diupload oleh ${ver.uploader.name}` : 'Dokumen'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {ver.changelog_notes || 'Tidak ada catatan perubahan.'}
                        </p>
                        <span className="text-[11px] text-slate-400">
                          {formatDate(ver.created_at, true)}
                        </span>
                      </div>

                      {ver.file_path && (
                        <a
                          href={getStorageUrl(ver.file_path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                          title="Unduh versi ini"
                        >
                          <Download className="w-4 h-4" />
                          <span className="hidden sm:inline">Unduh</span>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Hanya versi 1 yang tercatat.</p>
              )}
            </div>

            {/* Timeline History Section */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <History className="w-5 h-5 text-blue-600" />
                <span>Log Aktivitas (Histori)</span>
              </h2>

              {proposal.histories && proposal.histories.length > 0 ? (
                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {proposal.histories.map((hist, idx) => (
                    <div key={hist.id || idx} className="relative">
                      <div className="absolute -left-6 mt-1 w-5 h-5 rounded-full bg-white border-2 border-blue-600 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-blue-600" />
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

          {/* Right Col: Review Panel or Revision Panel */}
          <div className="space-y-6">
            {/* Secretary / Superadmin Review Action Panel */}
            {canReview && (
              <div className="bg-white rounded-2xl p-6 border border-blue-200 shadow-sm space-y-5 sticky top-20">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Panel Review Dokumen</h3>
                    <p className="text-[11px] text-slate-500">Evaluasi & berikan keputusan</p>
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
                  {/* Review Type */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Fokus Aspek Review <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={reviewType}
                      onChange={(e) => setReviewType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="administrative">Administrasi & Format</option>
                      <option value="budget">Anggaran & Rincian Biaya</option>
                      <option value="rundown">Susunan Jadwal / Rundown</option>
                      <option value="general">Review Umum</option>
                    </select>
                  </div>

                  {/* Verdict */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Keputusan Verdict <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={verdict}
                      onChange={(e) => setVerdict(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="approved">Approved (Setujui Proposal)</option>
                      <option value="needs_revision">Needs Revision (Minta Revisi)</option>
                      <option value="rejected">Rejected (Tolak Dokumen)</option>
                    </select>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Catatan & Ulasan Review <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder="Tuliskan catatan perbaikan, bagian yang perlu direvisi, atau alasan persetujuan..."
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Annotated file (optional) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Berkas Anotasi / Catatan File <span className="text-slate-400 font-normal">(Opsional)</span>
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setAnnotatedFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                    />
                    {annotatedFile && (
                      <p className="text-[11px] text-blue-700 font-medium mt-1">
                        Dipilih: {annotatedFile.name}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    {submittingReview ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Menyimpan Review...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Kirim Hasil Review</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Revision Panel for Divisi (if needs_revision) */}
            {canRevise && (
              <div className="bg-white rounded-2xl p-6 border border-orange-300 shadow-sm space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-orange-100">
                  <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                    <FileEdit className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Unggah Revisi Dokumen</h3>
                    <p className="text-[11px] text-slate-500">Kirimkan revisi Versi {proposal.current_version + 1}</p>
                  </div>
                </div>

                {revisionMessage.text && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-medium flex items-start gap-2.5 ${
                      revisionMessage.type === 'success'
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border border-red-200 text-red-700'
                    }`}
                  >
                    {revisionMessage.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                    )}
                    <span>{revisionMessage.text}</span>
                  </div>
                )}

                <form onSubmit={handleRevisionSubmit} className="space-y-4">
                  {/* File upload (required) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Berkas Revisi Baru <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      required
                      onChange={(e) => setRevisionFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-orange-600 file:text-white hover:file:bg-orange-700"
                    />
                    {revisionFile && (
                      <p className="text-[11px] text-orange-700 font-medium mt-1">
                        Dipilih: {revisionFile.name}
                      </p>
                    )}
                  </div>

                  {/* Changelog notes */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Catatan Perubahan (Changelog)
                    </label>
                    <textarea
                      rows={3}
                      value={changelogNotes}
                      onChange={(e) => setChangelogNotes(e.target.value)}
                      placeholder="Jelaskan poin-poin yang telah diperbaiki sesuai catatan review..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingRevision}
                    className="w-full py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md shadow-orange-600/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    {submittingRevision ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mengirim Revisi...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>Kirim Versi Revisi</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Informational Box for general status */}
            {!canReview && !canRevise && (
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-blue-600">
                  <Clock className="w-5 h-5" />
                  <h3 className="text-sm font-bold text-slate-800">Status Alur Dokumen</h3>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Dokumen ini sedang berada dalam alur evaluasi sekretariat. Setiap catatan dan hasil
                  verdict akan dicatat di riwayat review.
                </p>
                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600">
                  <div className="flex justify-between">
                    <span>Pengaju:</span>
                    <span className="font-semibold text-slate-800">{proposal.user?.name || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Versi Terakhir:</span>
                    <span className="font-bold text-blue-700">Versi {proposal.current_version || 1}</span>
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
