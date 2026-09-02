import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api, { getStorageUrl } from '../lib/api';
import { ArrowLeft, Loader2, Download } from 'lucide-react';

export default function SignatureRequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [req, setReq] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewStatus, setReviewStatus] = useState('signed');
  const [signedFile, setSignedFile] = useState(null);
  const [reviewing, setReviewing] = useState(false);

  const fetchDetail = useCallback(async () => {
    try {
      const res = await api.get(`/signature-requests/${id}`);
      setReq(res.data.data || res.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchDetail(); }, [fetchDetail]);

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      setReviewing(true);
      const data = new FormData();
      data.append('status', reviewStatus);
      if (signedFile && reviewStatus === 'signed') {
        data.append('signed_file', signedFile);
      }
      const res = await api.post(`/signature-requests/${id}/review`, data, { headers: { 'Content-Type': 'multipart/form-data' }});
      setReq(res.data.data || res.data);
      setSignedFile(null);
    } catch (err) { console.error(err); } finally { setReviewing(false); }
  };

  if (loading || !req) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-indigo-600"/></div>;

  const canReview = user && (user.role === 'superadmin' || (user.role === 'admin_sekre' && user.division_id === (request?.division_id || requestData?.division_id || proposal?.division_id)));
  const showReviewForm = canReview && (req.status === 'pending' || req.status === 'in_review');

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link to="/tanda-tangan" className="inline-flex items-center gap-2 text-sm text-slate-500"><ArrowLeft className="w-4 h-4"/> Kembali</Link>
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-black">{req.document_title}</h1>
          <span className="px-3 py-1 bg-slate-200 rounded-lg text-xs font-bold">{req.status}</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white rounded-2xl p-6 shadow-xs border">
            <h2 className="font-bold mb-4">Detail Permohonan</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-slate-400 text-xs">Tipe Dokumen</p><p>{req.document_type}</p></div>
              <div><p className="text-slate-400 text-xs">Target Penandatangan</p><p>{req.target_signer}</p></div>
              <div className="col-span-2"><p className="text-slate-400 text-xs">Catatan</p><p>{req.notes || '-'}</p></div>
              <div className="col-span-2 mt-4 space-y-2">
                {req.draft_file && (
                  <a href={getStorageUrl(req.draft_file)} target="_blank" rel="noreferrer" className="flex items-center gap-2 p-3 border rounded-xl bg-slate-50 font-semibold text-indigo-600"><Download className="w-4 h-4"/> Unduh Draft</a>
                )}
                {req.signed_file && (
                  <a href={getStorageUrl(req.signed_file)} target="_blank" rel="noreferrer" className="flex items-center gap-2 p-3 border rounded-xl bg-teal-50 font-semibold text-teal-600"><Download className="w-4 h-4"/> Unduh Dokumen Final</a>
                )}
              </div>
            </div>
          </div>

          {showReviewForm && (
            <div className="bg-white rounded-2xl p-6 shadow-xs border h-fit">
              <h3 className="font-bold mb-4">Review Permohonan</h3>
              <form onSubmit={handleReview} className="space-y-4">
                <select value={reviewStatus} onChange={e => setReviewStatus(e.target.value)} className="w-full p-2 border rounded-xl">
                  <option value="signed">Tandatangani (Signed)</option>
                  <option value="rejected">Tolak</option>
                </select>
                {reviewStatus === 'signed' && (
                  <div>
                    <label className="text-xs font-bold mb-1 block">Unggah Final (Signed)</label>
                    <input type="file" accept=".pdf" onChange={e => setSignedFile(e.target.files[0])} required className="w-full text-xs" />
                  </div>
                )}
                <button type="submit" disabled={reviewing} className="w-full py-2 bg-indigo-600 text-white rounded-xl font-bold">{reviewing ? 'Menyimpan...' : 'Simpan Review'}</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
