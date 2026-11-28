import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sprout,
  TrendingUp,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { auth, googleProvider } from '../firebaseConfig';
import { BrandCrest } from './BrandCrest';
import { FarmScenery } from './FarmScenery';

interface AuthScreenProps {
  unverifiedUser: User | null;
  onRefreshVerification: () => Promise<void>;
  onToast: (type: 'success' | 'error' | 'info' | 'warning', msg: string) => void;
}

function translateAuthError(codeOrMessage: string): string {
  if (
    codeOrMessage.includes('auth/invalid-credential') ||
    codeOrMessage.includes('auth/wrong-password')
  ) {
    return 'Email hoặc mật khẩu chưa chính xác.';
  }
  if (codeOrMessage.includes('auth/user-not-found')) {
    return 'Không tìm thấy tài khoản với email này.';
  }
  if (codeOrMessage.includes('auth/email-already-in-use')) {
    return 'Email này đã được đăng ký tài khoản DOPI TOWNE.';
  }
  if (codeOrMessage.includes('auth/weak-password')) {
    return 'Mật khẩu cần tối thiểu 6 ký tự.';
  }
  if (codeOrMessage.includes('auth/popup-closed-by-user')) {
    return 'Bạn đã đóng cửa sổ đăng nhập Google.';
  }
  if (codeOrMessage.includes('auth/operation-not-allowed')) {
    return 'Phương thức đăng nhập Email/Mật khẩu chưa được bật trong Firebase Console. Hãy đăng nhập bằng Google hoặc bật Email/Password trong Firebase Authentication.';
  }
  if (codeOrMessage.includes('auth/unauthorized-domain')) {
    return 'Tên miền hiện tại chưa được thêm vào Authorized Domains trong Firebase Authentication.';
  }
  return 'Không thể đăng nhập lúc này. Vui lòng kiểm tra thông tin và thử lại.';
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  unverifiedUser,
  onRefreshVerification,
  onToast,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onToast(
        'success',
        'Đăng nhập Google thành công! Chào mừng trở lại DOPI TOWNE.'
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      onToast('error', translateAuthError(msg));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      onToast('warning', 'Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      onToast('warning', 'Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );
        const safeName = displayName.trim() || trimmedEmail.split('@')[0];
        await updateProfile(cred.user, { displayName: safeName });
        await sendEmailVerification(cred.user);
        onToast(
          'info',
          'Đăng ký thành công! Vui lòng mở hộp thư để xác minh email trước khi vào nông trại.'
        );
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
        onToast('success', 'Đăng nhập thành công!');
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      onToast('error', translateAuthError(msg));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    setLoading(true);
    try {
      await sendEmailVerification(unverifiedUser);
      onToast(
        'success',
        'Đã gửi lại liên kết xác minh tới hộp thư của bạn.'
      );
    } catch {
      onToast(
        'error',
        'Vui lòng đợi một lát trước khi gửi lại email xác minh.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (unverifiedUser) {
    return (
      <div className="relative min-h-[100dvh] overflow-x-hidden flex items-center justify-center p-4 sm:p-6">
        <FarmScenery variant="auth" />
        <div className="relative z-10 max-w-md w-full wood-panel rounded-3xl p-3.5 sm:p-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 w-2.5 h-2.5 rounded-full bg-[#4a280b] border border-[#e5b582]/80"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-[#4a280b] border border-[#e5b582]/80"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 w-2.5 h-2.5 rounded-full bg-[#4a280b] border border-[#e5b582]/80"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-[#4a280b] border border-[#e5b582]/80"
          />

          <div className="parchment-card rounded-2xl p-6 sm:p-7 space-y-5 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-b from-[#fcd34d] to-[#d97706] border-2 border-[#593211] shadow-[0_3px_0_#45250a] flex items-center justify-center text-[#4a280b]">
              <Mail className="w-7 h-7" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#4a280b]">
              Xác minh Email để bắt đầu
            </h1>
            <p className="text-sm text-[#7a5028] leading-relaxed">
              Chúng tôi đã gửi liên kết xác nhận đến{' '}
              <strong className="text-[#4a280b]">{unverifiedUser.email}</strong>.
              Xác minh email giúp bảo vệ tài sản Vàng & Xu DOPI của bạn an toàn tuyệt đối.
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={async () => {
                  setLoading(true);
                  await onRefreshVerification();
                  setLoading(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl btn-farm-green text-sm font-extrabold disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Tôi đã xác minh — Vào game ngay
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleResendVerification}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl btn-farm-wood text-sm font-bold cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Gửi lại email xác minh
              </button>
              <button
                type="button"
                onClick={() => auth && signOut(auth)}
                className="text-xs font-bold text-[#7a5028] hover:text-[#4a280b] pt-1 cursor-pointer underline"
              >
                Đăng xuất và dùng tài khoản khác
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden flex items-center justify-center p-3 sm:p-6 lg:p-8">
      {/* Memoized GPU Scenic Background: Sky, Sun, Clouds, Red Barn, Silo & Spinning Windmill */}
      <FarmScenery variant="auth" />

      {/* Center 3D Wooden Sign Auth Frame */}
      <div className="relative z-10 max-w-5xl w-full wood-panel rounded-3xl p-3 sm:p-5">
        {/* 4 Brass/Wood Corner Rivets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 rounded-full bg-[#4a280b] border border-[#e5b582]/85 shadow-[inset_0_1px_0_rgba(255,240,214,0.5)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 rounded-full bg-[#4a280b] border border-[#e5b582]/85 shadow-[inset_0_1px_0_rgba(255,240,214,0.5)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 rounded-full bg-[#4a280b] border border-[#e5b582]/85 shadow-[inset_0_1px_0_rgba(255,240,214,0.5)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 rounded-full bg-[#4a280b] border border-[#e5b582]/85 shadow-[inset_0_1px_0_rgba(255,240,214,0.5)]"
        />

        {/* Top Raised Wooden Sign Header */}
        <div className="mb-3 sm:mb-4 px-3 py-2.5 rounded-2xl bg-gradient-to-b from-[#8c5222] to-[#5c300f] border-2 border-[#45250a] shadow-[inset_0_1.5px_0_rgba(255,226,184,0.35),0_3px_0_#3b1e08] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandCrest size={38} className="shrink-0" />
            <div className="min-w-0">
              <div className="font-display font-black text-base sm:text-xl text-[#fff7e6] tracking-wide drop-shadow-[0_2px_0_#3b1e08] truncate">
                DOPI TOWNE — Nông Trại & Kinh Doanh Thị Trấn
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-[#fde68a] truncate">
                Nông trại thời gian thực · Chế biến nhà máy · Chợ P2P & Sàn chứng khoán
              </div>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#45250a]/70 border border-[#cfa066]/50 text-xs font-extrabold text-[#fde68a]">
            🌾 Phiên bản Nông Trại 3D
          </span>
        </div>

        {/* Main 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
          {/* Left Showcase Column (7 cols on PC, compact on Mobile) */}
          <div className="lg:col-span-7 parchment-card rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#7d471a] text-[#fff7e6] text-[11px] font-extrabold uppercase tracking-wider">
                🏡 Thị Trấn Nông Nghiệp & Tài Chính
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#4a280b] leading-snug">
                Xây dựng đế chế Nông Trại & Tập Đoàn DOPI của riêng bạn
              </h2>
              <p className="text-xs sm:text-sm text-[#7a5028] leading-relaxed">
                Gieo trồng nông sản trên luống đất 3D màu mỡ, vận hành dây chuyền nhà máy, giao thương tự do trên Chợ P2P và đầu tư cổ phiếu doanh nghiệp.
              </p>
            </div>

            {/* Inline SVG Sunlit Hay Day Farm Showcase (hidden on very small phones so form appears without deep scroll) */}
            <div className="hidden sm:block rounded-2xl bg-gradient-to-b from-[#bae6fd] to-[#dcfce7] border-2 border-[#b57b42] p-2.5 shadow-[inset_0_2px_6px_rgba(69,37,10,0.18)]">
              <svg
                viewBox="0 0 560 185"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto rounded-xl"
                aria-hidden="true"
              >
                <rect width="560" height="185" rx="10" fill="#93c5fd" />
                <rect width="560" height="130" rx="10" fill="url(#skyGrad)" />
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="130" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#60a5fa" />
                    <stop offset="1" stopColor="#e0f2fe" />
                  </linearGradient>
                </defs>
                {/* Sun */}
                <circle cx="492" cy="38" r="22" fill="#fde047" />
                {/* Soft clouds */}
                <ellipse cx="115" cy="38" rx="34" ry="11" fill="#FFFFFF" opacity="0.95" />
                <ellipse cx="136" cy="33" rx="22" ry="10" fill="#FFFFFF" />
                <ellipse cx="325" cy="32" rx="28" ry="10" fill="#FFFFFF" opacity="0.9" />
                {/* Rolling green hills */}
                <path d="M0 128C110 88 220 96 340 124C430 144 495 110 560 116V185H0V128Z" fill="#84cc16" />
                <path d="M0 146C140 118 300 124 560 140V185H0V146Z" fill="#65a30d" />
                {/* Red Barn & Silo */}
                <rect x="44" y="68" width="24" height="62" rx="4" fill="#fde68a" stroke="#78350f" strokeWidth="2.5" />
                <path d="M43 70C43 56 69 56 69 70H43Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5" />
                <path d="M66 84L112 52L158 84V134H66V84Z" fill="#dc2626" stroke="#591c0b" strokeWidth="3" />
                <path d="M58 86L112 48L166 86" stroke="#fff7e6" strokeWidth="4" strokeLinecap="round" />
                <rect x="98" y="98" width="28" height="36" rx="2" fill="#991b1b" stroke="#fff7e6" strokeWidth="2.5" />
                <path d="M98 98L126 134M126 98L98 134" stroke="#fff7e6" strokeWidth="1.8" />
                {/* 3D Tilled Crop Plots */}
                <rect x="200" y="132" width="96" height="36" rx="8" fill="#8c5222" stroke="#4d280b" strokeWidth="2.5" />
                <rect x="310" y="132" width="96" height="36" rx="8" fill="#8c5222" stroke="#4d280b" strokeWidth="2.5" />
                <rect x="420" y="132" width="96" height="36" rx="8" fill="#8c5222" stroke="#4d280b" strokeWidth="2.5" />
                {/* Crops */}
                <circle cx="226" cy="144" r="8" fill="#facc15" />
                <circle cx="248" cy="146" r="8" fill="#facc15" />
                <circle cx="270" cy="143" r="8" fill="#facc15" />
                <circle cx="336" cy="145" r="8" fill="#ef4444" />
                <circle cx="358" cy="143" r="8" fill="#ef4444" />
                <circle cx="380" cy="145" r="8" fill="#ef4444" />
                <circle cx="446" cy="145" r="8" fill="#22c55e" />
                <circle cx="468" cy="143" r="8" fill="#16a34a" />
                <circle cx="490" cy="145" r="8" fill="#22c55e" />
              </svg>
            </div>

            {/* 3 Feature Highlight Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#f5e3c3]/80 border border-[#cfa066] p-2.5 flex items-start gap-2">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-b from-[#4ade80] to-[#16a34a] border border-[#14532d] text-white flex items-center justify-center shrink-0">
                  <Sprout className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-extrabold text-[#4a280b]">Nông trại thực</div>
                  <div className="text-[#7a5028] text-[11px] leading-tight mt-0.5">
                    Cây tự chín chuẩn timestamp kể cả khi thoát game.
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#f5e3c3]/80 border border-[#cfa066] p-2.5 flex items-start gap-2">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-b from-[#fbbf24] to-[#d97706] border border-[#78350f] text-[#4a280b] flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-extrabold text-[#4a280b]">Chợ P2P & Đầu Tư</div>
                  <div className="text-[#7a5028] text-[11px] leading-tight mt-0.5">
                    Buôn bán nông sản, đầu tư 6 mã cổ phiếu & IPO.
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#f5e3c3]/80 border border-[#cfa066] p-2.5 flex items-start gap-2">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-b from-[#60a5fa] to-[#2563eb] border border-[#1e3a8a] text-white flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-extrabold text-[#4a280b]">Kết bạn & VIP 20</div>
                  <div className="text-[#7a5028] text-[11px] leading-tight mt-0.5">
                    Chat trực tuyến, tưới cây giúp bạn & đua Top.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form Column (5 cols on PC, Warm Parchment Card) */}
          <div className="lg:col-span-5 parchment-card rounded-2xl p-4 sm:p-6 flex flex-col justify-between space-y-4">
            {/* Raised Wooden Tab Switcher: Đăng nhập / Đăng ký */}
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#e9cfa8] border-2 border-[#b57b42]">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-extrabold cursor-pointer transition-all ${
                  mode === 'login'
                    ? 'btn-farm-green'
                    : 'text-[#593211] hover:bg-[#fff8eb]/60'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-extrabold cursor-pointer transition-all ${
                  mode === 'register'
                    ? 'btn-farm-amber'
                    : 'text-[#593211] hover:bg-[#fff8eb]/60'
                }`}
              >
                Đăng ký mới
              </button>
            </div>

            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#4a280b]">
                {mode === 'login'
                  ? 'Chào mừng Chủ Trang Trại trở lại!'
                  : 'Khởi tạo Trang Trại & Doanh Nghiệp'}
              </h2>
              <p className="text-xs text-[#7a5028] mt-0.5">
                Đồng bộ tài sản thời gian thực qua Cloud Firestore an toàn.
              </p>
            </div>

            {/* 3D Google Sign-In Button */}
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl btn-farm-wood text-sm font-extrabold disabled:opacity-60 cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>Tiếp tục bằng Google</span>
            </button>

            <div className="flex items-center gap-2.5 text-[11px] font-bold text-[#925826]">
              <div className="h-0.5 flex-1 bg-[#dec096]" />
              <span>hoặc dùng Email & Mật khẩu</span>
              <div className="h-0.5 flex-1 bg-[#dec096]" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3">
              {mode === 'register' && (
                <div className="space-y-1">
                  <label
                    htmlFor="auth-display-name"
                    className="block text-xs font-extrabold text-[#4a280b]"
                  >
                    Tên chủ trang trại / Doanh nghiệp
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#925826] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-display-name"
                      type="text"
                      maxLength={32}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Ví dụ: Nông Trại Nắng Mai"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border-2 border-[#c98f50] bg-[#fffdf8] text-sm font-semibold text-[#4a280b] placeholder:text-[#b08556] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-[#8c5222]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-extrabold text-[#4a280b]"
                >
                  Email tài khoản
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#925826] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tenban@gmail.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border-2 border-[#c98f50] bg-[#fffdf8] text-sm font-semibold text-[#4a280b] placeholder:text-[#b08556] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-[#8c5222]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-extrabold text-[#4a280b]"
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#925826] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border-2 border-[#c98f50] bg-[#fffdf8] text-sm font-semibold text-[#4a280b] placeholder:text-[#b08556] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-[#8c5222]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl btn-farm-green text-sm font-extrabold disabled:opacity-60 cursor-pointer"
              >
                <span>
                  {mode === 'login'
                    ? 'Vào DOPI TOWNE'
                    : 'Đăng ký & Nhận nông trại'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#7a5028] pt-2 border-t border-[#dec096]">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Bảo mật tài khoản bằng Firebase Auth · Không lo mất dữ liệu.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
