import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import { PenTool, PlusCircle, Loader2, X } from "lucide-react";

export default function SignatureRequestsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    document_title: "",
    document_type: "lembar_pengesahan",
    pic_name: "",
    pic_phone: "",
    target_signer: "",
    notes: "",
    draft_file: null,
  });

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/signature-requests");
      setRequests(res.data.data || res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.keys(formData).forEach((k) => {
        if (formData[k]) data.append(k, formData[k]);
      });
      await api.post("/signature-requests", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setIsModalOpen(false);
      fetchRequests();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">
              <PenTool /> Permohonan Tanda Tangan
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {user?.role === "superadmin"
                ? "Monitor seluruh permohonan tanda tangan dari semua divisi"
                : user?.role === "admin_sekre"
                  ? "Tinjau dan kelola permohonan tanda tangan divisi Anda"
                  : "Kelola permohonan tanda tangan"}
            </p>
          </div>
          {user?.role === "divisi" && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold"
            >
              <PlusCircle className="w-4 h-4" /> Ajukan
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

        <div className="bg-white rounded-2xl shadow-xs border overflow-hidden">
          {loading ? (
            <div className="p-10 text-center">
              <Loader2 className="mx-auto animate-spin text-indigo-600" />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] font-bold">
                <tr>
                  <th className="p-4">Dokumen</th>
                  <th className="p-4">Tipe</th>
                  <th className="p-4">Penandatangan</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => navigate(`/tanda-tangan/${r.id}`)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="p-4 font-semibold">{r.document_title}</td>
                    <td className="p-4">{r.document_type}</td>
                    <td className="p-4">{r.target_signer}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-slate-200 rounded-lg text-xs font-bold">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-xl">
            <h3 className="font-bold text-lg mb-4">Ajukan Tanda Tangan</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Judul Dokumen"
                required
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, document_title: e.target.value })
                }
              />
              <select
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, document_type: e.target.value })
                }
                value={formData.document_type}
              >
                <option value="lembar_pengesahan">Lembar Pengesahan</option>
                <option value="sertifikat">Sertifikat</option>
                <option value="mou_pks">MoU / PKS</option>
                <option value="surat_keputusan">Surat Keputusan</option>
                <option value="lainnya">Lainnya</option>
              </select>
              <input
                type="text"
                placeholder="Target Penandatangan"
                required
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, target_signer: e.target.value })
                }
              />
              <textarea
                placeholder="Catatan"
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
              <input
                type="file"
                required
                accept=".pdf,.doc,.docx"
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, draft_file: e.target.files[0] })
                }
              />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nama PIC *
                </label>
                <input
                  type="text"
                  name="pic_name"
                  value={formData.pic_name}
                  onChange={(e) =>
                    setFormData({ ...formData, pic_name: e.target.value })
                  }
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="Nama Penanggung Jawab"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  No. WA PIC *
                </label>
                <input
                  type="text"
                  name="pic_phone"
                  value={formData.pic_phone}
                  onChange={(e) =>
                    setFormData({ ...formData, pic_phone: e.target.value })
                  }
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="08123456789"
                />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded-xl font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold"
                >
                  Kirim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
