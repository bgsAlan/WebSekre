import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import {
  FileText,
  PlusCircle,
  Search,
  Loader2,
  X,
  CheckCircle2,
} from "lucide-react";

export default function ActivityPermitsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    activity_name: "",
    description: "",
    location: "",
    start_time: "",
    end_time: "",
    participants_count: 0,
    target_audience: "",
    pic_name: "",
    pic_nim: "",
    pic_phone: "",
  });

  const fetchPermits = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/activity-permits");
      setPermits(res.data.data || res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermits();
  }, [fetchPermits]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/activity-permits", formData);
      setIsModalOpen(false);
      fetchPermits();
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
              <FileText /> Perizinan Kegiatan
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {user?.role === "superadmin"
                ? "Monitor seluruh pengajuan perizinan dari semua divisi"
                : user?.role === "admin_sekre"
                  ? "Tinjau dan kelola pengajuan perizinan divisi Anda"
                  : "Kelola pengajuan perizinan kegiatan"}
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

        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-10 text-center">
              <Loader2 className="mx-auto animate-spin text-indigo-600" />
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] font-bold">
                <tr>
                  <th className="p-4">Kegiatan</th>
                  <th className="p-4">Lokasi</th>
                  <th className="p-4">PIC</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {permits.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => navigate(`/perizinan-kegiatan/${p.id}`)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="p-4 font-semibold">{p.activity_name}</td>
                    <td className="p-4">{p.location}</td>
                    <td className="p-4">{p.pic_name}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-slate-200 rounded-lg text-xs font-bold">
                        {p.status}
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
          <div className="bg-white rounded-2xl p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg mb-4">Ajukan Izin Kegiatan</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Nama Kegiatan"
                required
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, activity_name: e.target.value })
                }
              />
              <textarea
                placeholder="Deskripsi"
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Lokasi"
                required
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="datetime-local"
                  required
                  className="w-full p-2 border rounded-xl"
                  onChange={(e) =>
                    setFormData({ ...formData, start_time: e.target.value })
                  }
                />
                <input
                  type="datetime-local"
                  required
                  className="w-full p-2 border rounded-xl"
                  onChange={(e) =>
                    setFormData({ ...formData, end_time: e.target.value })
                  }
                />
              </div>
              <input
                type="number"
                placeholder="Jumlah Peserta"
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    participants_count: e.target.value,
                  })
                }
              />
              <input
                type="text"
                placeholder="Target Peserta"
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, target_audience: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Nama PIC"
                required
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, pic_name: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="NIM PIC"
                required
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, pic_nim: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="No HP PIC"
                required
                className="w-full p-2 border rounded-xl"
                onChange={(e) =>
                  setFormData({ ...formData, pic_phone: e.target.value })
                }
              />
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
