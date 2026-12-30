import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import api from "../lib/api";
import {
  FileText,
  FileEdit,
  BookOpen,
  Clock,
  Activity,
  CheckCircle,
  Package,
  ArrowRight,
  PenTool,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/dashboard/stats");
        setStats(res.data);
      } catch (err) {
        console.error("Failed to fetch stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  const StatCard = ({
    title,
    total,
    pending,
    icon: Icon,
    blobClass,
    iconBoxClass,
    linkTo,
    pendingLabel = "Menunggu",
  }) => (
    <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-200 hover:shadow-md transition-shadow relative overflow-hidden group">
      <div
        className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 transition-transform group-hover:scale-150 ${blobClass}`}
      ></div>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-slate-500 text-sm font-medium">{title}</p>
          <h3 className="text-3xl font-bold text-slate-900 mt-1">{total}</h3>
        </div>
        <div className={`p-3 rounded-xl ${iconBoxClass}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-amber-600 font-medium flex items-center gap-1.5">
          <Clock className="w-4 h-4" /> {pending} {pendingLabel}
        </span>
        <Link
          to={linkTo}
          className="text-indigo-600 font-semibold flex items-center gap-1 hover:text-indigo-700"
        >
          Lihat <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            {getGreeting()}, {user?.name.split(" ")[0]}! 👋
          </h1>
          <p className="text-slate-500 mt-2">
            {user?.role === "superadmin"
              ? "Berikut adalah ringkasan seluruh pengajuan di sistem Sekretariat BEM SV."
              : user?.role === "admin_sekre"
                ? `Berikut adalah pengajuan yang perlu Anda tinjau untuk ${user?.division?.name || "Divisimu"}.`
                : `Berikut adalah ringkasan pengajuan untuk ${user?.division?.name || "Divisimu"}.`}
          </p>
        </div>
      </div>

      {/* Role Info Banner */}
      {(user?.role === "admin_sekre" || user?.role === "superadmin") && (
        <div
          className={`rounded-2xl border p-4 flex items-center gap-3 ${
            user?.role === "superadmin"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-amber-50 border-amber-200 text-amber-800"
          }`}
        >
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">
            {user?.role === "superadmin"
              ? "Anda login sebagai Super Admin — Anda dapat memonitor dan me-review seluruh pengajuan dari semua divisi."
              : "Anda login sebagai Sekretaris — Anda dapat me-review dan menyetujui/menolak pengajuan dari divisi Anda."}
          </p>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-40 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
      ) : stats ? (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard
              title="Surat Menyurat"
              total={stats.stats.surat.total}
              pending={stats.stats.surat.pending}
              pendingLabel={
                user?.role === "divisi" ? "Menunggu" : "Perlu Ditinjau"
              }
              icon={FileText}
              blobClass="bg-blue-500"
              iconBoxClass="bg-blue-50 text-blue-600"
              linkTo="/surat"
            />
            <StatCard
              title="Proposal & LPJ"
              total={stats.stats.proposal.total}
              pending={stats.stats.proposal.pending}
              pendingLabel={
                user?.role === "divisi" ? "Menunggu" : "Perlu Ditinjau"
              }
              icon={FileEdit}
              blobClass="bg-purple-500"
              iconBoxClass="bg-purple-50 text-purple-600"
              linkTo="/proposal"
            />
            <StatCard
              title="Peminjaman Barang"
              total={stats.stats.peminjaman.total}
              pending={stats.stats.peminjaman.active}
              pendingLabel={
                user?.role === "divisi" ? "Aktif" : "Perlu Ditinjau"
              }
              icon={Package}
              blobClass="bg-orange-500"
              iconBoxClass="bg-orange-50 text-orange-600"
              linkTo="/borrowing-requests"
            />
            <StatCard
              title="Izin Kegiatan (SIK)"
              total={stats.stats.sik.total}
              pending={stats.stats.sik.pending}
              pendingLabel={
                user?.role === "divisi" ? "Menunggu" : "Perlu Ditinjau"
              }
              icon={Activity}
              blobClass="bg-emerald-500"
              iconBoxClass="bg-emerald-50 text-emerald-600"
              linkTo="/activity-permits"
            />
            <StatCard
              title="Pengajuan TTD"
              total={stats.stats.ttd.total}
              pending={stats.stats.ttd.pending}
              pendingLabel={
                user?.role === "divisi" ? "Menunggu" : "Perlu Ditinjau"
              }
              icon={PenTool}
              blobClass="bg-rose-500"
              iconBoxClass="bg-rose-50 text-rose-600"
              linkTo="/signature-requests"
            />
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-500" /> Aktivitas Terkini
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {stats.recent_activities.length > 0 ? (
                stats.recent_activities.map((act, idx) => (
                  <div
                    key={idx}
                    className="p-6 flex items-center gap-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                      {act.type === "Surat" ? (
                        <FileText className="w-6 h-6" />
                      ) : act.type === "Proposal" ? (
                        <FileEdit className="w-6 h-6" />
                      ) : (
                        <Package className="w-6 h-6" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {act.title}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <span className="font-medium px-2 py-0.5 bg-slate-100 rounded-md text-slate-600">
                          {act.type}
                        </span>
                        <span>•</span>
                        <span>
                          {new Date(act.date).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                    <div>
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-wider">
                        {act.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-500">
                  Belum ada aktivitas pengajuan.
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
