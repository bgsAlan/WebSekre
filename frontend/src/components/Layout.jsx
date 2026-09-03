import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Mail,
  FileText,
  LogOut,
  Menu,
  X,
  Building2,
  User as UserIcon,
  Package,
  ClipboardCheck,
  PenTool,
  PackageSearch,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const getRoleBadge = (role) => {
    switch (role) {
      case "superadmin":
        return {
          label: "Super Admin",
          className: "bg-red-50 text-red-700 border-red-200 ring-red-600/20",
        };
      case "admin_sekre":
        return {
          label: "Admin Sekre",
          className:
            "bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20",
        };
      case "divisi":
        return {
          label: "Divisi",
          className:
            "bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/20",
        };
      case "pimpinan":
        return {
          label: "Pimpinan",
          className:
            "bg-purple-50 text-purple-700 border-purple-200 ring-purple-600/20",
        };
      default:
        return {
          label: role || "Pengguna",
          className:
            "bg-slate-50 text-slate-700 border-slate-200 ring-slate-600/20",
        };
    }
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Surat Menyurat", path: "/surat", icon: Mail },
    { name: "Proposal & LPJ", path: "/proposal", icon: FileText },
    { name: "Peminjaman", path: "/borrowing-requests", icon: Package },
    {
      name: "Surat Izin Kegiatan",
      path: "/activity-permits",
      icon: ClipboardCheck,
    },
    {
      name: "Pengajuan Tanda Tangan",
      path: "/signature-requests",
      icon: PenTool,
    },
  ];

  if (user?.role === "admin_sekre" || user?.role === "superadmin") {
    navItems.push({
      name: "Data Inventaris",
      path: "/inventory",
      icon: PackageSearch,
    });
  }

  const roleInfo = getRoleBadge(user?.role);
  const divisionName =
    user?.division?.name ||
    (typeof user?.division === "string" ? user?.division : null) ||
    "BEM SV";

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex h-screen bg-[#fdf6f0] overflow-hidden font-sans antialiased text-slate-900">
      {/* Mobile sidebar overlay backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-sky-100/50 border-r border-sky-100 shadow-sm transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand / Logo header */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-sky-200/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-pink-300 text-white shadow-sm">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-800 leading-tight">
                Sistem Sekre
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Sistem Administrasi
              </p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-sky-200/50 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup Menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="flex flex-1 flex-col justify-between overflow-y-auto px-4 py-6">
          <nav className="space-y-1.5">
            {/* Profil - static link for visual similarity to mockup */}
            <div className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-white/60 mb-2 cursor-pointer transition-colors">
              <UserIcon className="h-5 w-5 text-slate-400" />
              <span>Profile</span>
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.path !== "/dashboard" &&
                  location.pathname.startsWith(item.path));

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-pink-400 to-rose-400 text-white shadow-md shadow-pink-200"
                      : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${
                      isActive
                        ? "text-white"
                        : "text-slate-500 group-hover:text-slate-700"
                    }`}
                  />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Bottom Actions */}
          <div className="pt-4">
            <hr className="my-3 border-sky-200/50" />
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="h-5 w-5 text-rose-500" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden bg-[#fef9f4]">
        {/* Top Header */}
        <header className="flex h-20 items-center justify-between px-6 md:px-8 mt-2 mx-4 bg-white border border-slate-100 shadow-sm rounded-2xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-50 md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka Menu"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="hidden sm:block">
              <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                Halo,{" "}
                <span className="text-sky-400">
                  {user?.role === "superadmin"
                    ? "Super Admin"
                    : user?.role === "admin_sekre"
                      ? "Sekretaris"
                      : user?.name?.split(" ")[0] || "User"}
                </span>{" "}
                <span className="text-orange-300">⚡</span>
              </h2>
            </div>
          </div>

          {/* User Info Bar */}
          <div className="flex items-center gap-3 md:gap-4">
            {/* Division info */}
            {divisionName && (
              <div className="hidden md:flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span>{divisionName}</span>
              </div>
            )}

            {/* Role badge */}
            <span
              className={`inline-flex items-center rounded-xl px-3 py-1 text-xs font-semibold border ${roleInfo.className}`}
            >
              {roleInfo.label}
            </span>

            {/* User Profile */}
            <div className="flex items-center justify-center h-10 w-10 rounded-full border-2 border-slate-200 ml-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-bold text-sm">
                <UserIcon className="h-4 w-4" />
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
