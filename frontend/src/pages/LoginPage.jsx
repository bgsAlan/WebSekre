import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }

    try {
      setIsLoading(true);
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.errors?.email?.[0] ||
        "Gagal masuk. Silakan periksa kembali email dan kata sandi Anda.";
      setError(serverMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Kalkulasi animasi avatar
  let avatarTransform = "scale(1) rotate(0deg)";
  if (isPasswordFocused) {
    if (showPassword) {
      avatarTransform = "scale(1.1) rotate(5deg)";
    } else {
      avatarTransform = "scale(1.05) rotate(-5deg)"; // Hindari translateY agar tidak terlihat kotak
    }
  } else if (isEmailFocused) {
    // Bergerak ke kanan seiring panjang ketikan tanpa memotong gambar
    const rotate = Math.min(email.length * 0.5, 8);
    avatarTransform = `scale(1.05) rotate(${rotate}deg)`;
  }

  return (
    <div className="relative overflow-hidden min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 p-4 sm:p-6 lg:p-8">
      {/* Decorative background glow circles */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-rose-300/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Card Container */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl shadow-pink-900/5 p-8 transition-all">
          {/* Header & Avatar */}
          <div className="flex flex-col items-center text-center mb-8">
            {/* Avatar Container */}
            <div className="relative mb-4">
              <div
                className={`w-28 h-28 rounded-full border-2 p-1 flex items-center justify-center relative overflow-hidden transition-all duration-300 ${
                  isEmailFocused
                    ? "border-green-400 border-dashed"
                    : isPasswordFocused
                      ? "border-pink-400 border-dashed"
                      : "border-slate-200 border-solid"
                }`}
              >
                <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center relative">
                  <img
                    src="https://api.dicebear.com/7.x/adventurer/svg?seed=Felix&backgroundColor=ffdfbf"
                    alt="Avatar"
                    className="w-full h-full object-cover transition-all duration-300 ease-out"
                    style={{ transform: avatarTransform }}
                  />
                </div>
              </div>

              {/* Ngetik Bubble */}
              {isEmailFocused && (
                <div className="absolute -top-1 -right-6 bg-white px-3 py-1.5 rounded-2xl rounded-bl-none shadow-sm text-[11px] font-bold text-green-600 border border-green-100 z-20 animate-bounce">
                  Ngetik... ✍️
                </div>
              )}
              {isPasswordFocused && (
                <div className="absolute -top-1 -right-6 bg-white px-3 py-1.5 rounded-2xl rounded-bl-none shadow-sm text-[11px] font-bold text-pink-600 border border-pink-100 z-20 animate-bounce">
                  Ssstt... 🙈
                </div>
              )}
            </div>

            <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              Selamat Datang <span className="text-xl">✨</span>
            </h1>
            <p className="text-sm font-medium text-slate-500 mt-1">
              Sistem Administrasi Sekretaris
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3 animate-shake">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600" />
              <div className="text-sm font-medium leading-relaxed">{error}</div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <div className="relative">
                <div
                  className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${isEmailFocused ? "text-green-500" : "text-slate-400"}`}
                >
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setIsEmailFocused(true)}
                  onBlur={() => setIsEmailFocused(false)}
                  placeholder="nama@em.uns.ac.id"
                  required
                  autoComplete="email"
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-[#f0f4f8] text-slate-700 placeholder-slate-400 text-sm focus:outline-none focus:ring-1 focus:ring-green-400 transition-all border-none"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="relative">
                <div
                  className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${isPasswordFocused ? "text-green-500" : "text-slate-400"}`}
                >
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setIsPasswordFocused(true)}
                  onBlur={() => setIsPasswordFocused(false)}
                  placeholder="Password"
                  required
                  autoComplete="current-password"
                  className="w-full pl-12 pr-12 py-3.5 rounded-2xl bg-[#fdf2f2] text-slate-700 placeholder-slate-400 text-sm focus:outline-none focus:ring-1 focus:ring-pink-300 transition-all border-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 py-3.5 px-4 rounded-2xl font-bold text-white bg-gradient-to-r from-blue-300 via-purple-300 to-pink-400 hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:ring-offset-2 shadow-md disabled:opacity-70 disabled:cursor-not-allowed transition duration-200 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <span>Masuk</span>
              )}
            </button>
          </form>

          {/* Footer Contact */}
          <div className="mt-8 text-center space-y-4">
            <div className="text-xs text-slate-400 font-medium">
              <p>Tidak bisa login?</p>
              <p className="mt-1">Hubungi admin berikut 💬</p>
            </div>

            <div className="flex items-center justify-center gap-3">
              <a
                href="#"
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-full text-xs font-semibold transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                Chat Admin 1
              </a>
              <a
                href="#"
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-full text-xs font-semibold transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                Chat Admin 2
              </a>
            </div>

          </div>
        </div>
    
      </div>
    </div>
  );
}
