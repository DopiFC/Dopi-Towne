import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CalendarHeart,
  Check,
  ChevronDown,
  Coins,
  Compass,
  Factory,
  Gift,
  Heart,
  LogOut,
  Menu,
  Music,
  Package,
  Pencil,
  Shield,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  TrendingUp,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AVATAR_OPTIONS, MAX_PLAYER_LEVEL, MAX_VIP_LEVEL } from '../game/constants';
import {
  formatNumber,
  getExpRequiredForLevel,
  getTotalInventoryCount,
} from '../game/economy';
import type { GameTab, UserGameData } from '../game/types';
import { soundEngine } from '../utils/soundEngine';
import { BrandCrest, VipAvatarFrame } from './BrandCrest';

interface HudHeaderProps {
  user: UserGameData;
  activeTab: GameTab;
  isAdmin: boolean;
  pendingFriendRequests: number;
  claimableQuestsCount: number;
  claimableEventsCount: number;
  pendingTopupCount: number;
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  onToggleBgm: () => void;
  onToggleSfx: () => void;
  onSelectTab: (tab: GameTab) => void;
  onOpenRedeemModal: () => void;
  onOpenAdminPanel: () => void;
  onUpdateProfile: (businessName: string, avatarEmoji: string) => Promise<void>;
  onSignOut: () => void;
}

interface NavTabItem {
  id: GameTab;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'production' | 'finance' | 'community' | 'support';
}

const ALL_TABS: NavTabItem[] = [
  {
    id: 'farm',
    label: 'Nông Trại',
    description: 'Gieo hạt, bón phân & thu hoạch nông sản',
    icon: Sprout,
    group: 'production',
  },
  {
    id: 'factory',
    label: 'Nhà Máy & Đơn',
    description: 'Chế biến bánh, cà phê, sữa & giao đơn NPC',
    icon: Factory,
    group: 'production',
  },
  {
    id: 'shop',
    label: 'Cửa Hàng & Kho',
    description: 'Mua vật phẩm, báu vật & bán nhanh nông sản',
    icon: ShoppingBag,
    group: 'production',
  },
  {
    id: 'business',
    label: 'Doanh Nghiệp',
    description: 'Quản lý quỹ, hợp đồng sỉ, chiến dịch & lương tháng',
    icon: Briefcase,
    group: 'production',
  },
  {
    id: 'market',
    label: 'Chợ P2P',
    description: 'Mua bán nông sản tự do giữa người chơi',
    icon: Store,
    group: 'finance',
  },
  {
    id: 'invest',
    label: 'Đầu Tư',
    description: 'Sàn chứng khoán 6 mã ngành & gọi vốn IPO',
    icon: TrendingUp,
    group: 'finance',
  },
  {
    id: 'events',
    label: 'Sự Kiện',
    description: 'Điểm danh 7 ngày, quà nạp & đơn khẩn cấp',
    icon: CalendarHeart,
    group: 'community',
  },
  {
    id: 'friends',
    label: 'Bạn Bè & Chat',
    description: 'Kết bạn, trò chuyện trực tuyến & tưới cây',
    icon: Users,
    group: 'community',
  },
  {
    id: 'leaderboard',
    label: 'Xếp Hạng',
    description: 'Đua Top Tài Phú, Cấp Độ & Đại Gia',
    icon: Trophy,
    group: 'community',
  },
  {
    id: 'quests',
    label: 'Nhiệm Vụ & VIP',
    description: 'Nhiệm vụ ngày, thành tựu & đặc quyền VIP 1–20',
    icon: Award,
    group: 'community',
  },
  {
    id: 'guide',
    label: 'Hướng Dẫn Chơi',
    description: 'Cẩm nang tân thủ & bí quyết vận hành doanh nghiệp',
    icon: BookOpen,
    group: 'support',
  },
  {
    id: 'donate',
    label: 'Donate',
    description: 'Ủng hộ đội ngũ phát triển (Đang cập nhật)',
    icon: Heart,
    group: 'support',
  },
];

const MENU_GROUPS: {
  id: NavTabItem['group'];
  title: string;
  emoji: string;
}[] = [
  { id: 'production', title: 'Sản Xuất & Quản Trị', emoji: '🌾' },
  { id: 'finance', title: 'Thị Trường & Tài Chính', emoji: '📈' },
  { id: 'community', title: 'Cộng Đồng & Sự Kiện', emoji: '🏆' },
  { id: 'support', title: 'Cẩm Nang & Ủng Hộ', emoji: '📖' },
];

export const HudHeader: React.FC<HudHeaderProps> = ({
  user,
  activeTab,
  isAdmin,
  pendingFriendRequests,
  claimableQuestsCount,
  claimableEventsCount,
  pendingTopupCount,
  bgmEnabled,
  sfxEnabled,
  onToggleBgm,
  onToggleSfx,
  onSelectTab,
  onOpenRedeemModal,
  onOpenAdminPanel,
  onUpdateProfile,
  onSignOut,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(user.businessName);
  const [draftAvatar, setDraftAvatar] = useState(user.profile.avatarEmoji);
  const [savingProfile, setSavingProfile] = useState(false);

  // Body Scroll Lock & ESC key listener when 3D Wooden Menu is open
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playClick();
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const expNeeded = getExpRequiredForLevel(user.level);
  const expPct =
    user.level >= MAX_PLAYER_LEVEL
      ? 100
      : Math.min(100, Math.round((user.exp / Math.max(1, expNeeded)) * 100));
  const usedStorage = getTotalInventoryCount(user.inventory);
  const storageFull = usedStorage >= user.storageCapacity;
  const corporateFund = user.enterprise?.corporateFund ?? 0;

  const getBadgeCount = (tabId: GameTab): number => {
    if (tabId === 'friends') return pendingFriendRequests;
    if (tabId === 'quests') return claimableQuestsCount;
    if (tabId === 'events') return claimableEventsCount;
    return 0;
  };

  const totalMenuBadges =
    pendingFriendRequests + claimableQuestsCount + claimableEventsCount;

  const activeTabDef =
    ALL_TABS.find((t) => t.id === activeTab) ?? ALL_TABS[0];
  const ActiveIcon = activeTabDef.icon;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim();
    if (cleaned.length < 2) return;
    setSavingProfile(true);
    try {
      await onUpdateProfile(cleaned.slice(0, 40), draftAvatar);
      setEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleMenu = () => {
    soundEngine.playClick();
    setMenuOpen((prev) => !prev);
  };

  const handleCloseMenu = () => {
    soundEngine.playClick();
    setMenuOpen(false);
  };

  const handlePickTab = (tabId: GameTab) => {
    soundEngine.playClick();
    onSelectTab(tabId);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-[#45250a] shadow-[0_4px_0_#45250a,0_10px_20px_rgba(45,22,5,0.28)] dopi-wood-toast">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        {/* Single Unified Top HUD Strip (2 clean rows on mobile, 1 row on desktop) */}
        <div className="py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          {/* Left: 3D Wooden Menu Button + Brand + Business Identity */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleToggleMenu}
              aria-expanded={menuOpen}
              aria-label="Mở menu điều hướng"
              className="touch-manipulation relative inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 rounded-xl border-2 border-[#45250a] text-[#4a280b] text-xs sm:text-sm font-extrabold btn-farm-amber cursor-pointer shrink-0 select-none"
            >
              {menuOpen ? (
                <X className="w-4 h-4 shrink-0 text-[#4a280b]" />
              ) : (
                <Menu className="w-4 h-4 shrink-0 text-[#4a280b]" />
              )}
              <span>Menu</span>
              <span className="inline-flex items-center gap-1 pl-1.5 sm:pl-2 ml-0.5 border-l border-[#78350f]/35 text-xs font-extrabold text-[#592508]">
                <ActiveIcon className="w-3.5 h-3.5 shrink-0 text-[#78350f]" />
                <span className="max-w-[78px] sm:max-w-[120px] truncate">
                  {activeTabDef.label}
                </span>
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#592508] transition-transform duration-150 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
              {totalMenuBadges > 0 && (
                <span className="font-mono-num text-[11px] font-extrabold px-1.5 py-0.5 rounded-full bg-gradient-to-b from-[#f87171] to-[#dc2626] border border-[#7f1d1d] text-white leading-none shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
                  {totalMenuBadges}
                </span>
              )}
            </button>

            <BrandCrest size={34} className="hidden xl:block shrink-0" />
            <VipAvatarFrame
              avatarEmoji={user.profile.avatarEmoji}
              vipLevel={user.vipLevel}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-display font-extrabold text-sm sm:text-base text-[#fff7e6] drop-shadow-[0_1.5px_0_#3b1e08] truncate max-w-[115px] sm:max-w-[180px]">
                  {user.businessName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(user.businessName);
                    setDraftAvatar(user.profile.avatarEmoji);
                    setEditingProfile(true);
                  }}
                  aria-label="Đổi tên doanh nghiệp và ảnh đại diện"
                  className="p-1 text-[#fde68a] hover:text-white rounded-md hover:bg-[#593211]/60 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs mt-0.5">
                <span
                  className="font-extrabold text-[#fde68a] font-mono-num drop-shadow-[0_1px_0_#3b1e08]"
                  title={`Cấp độ tối đa: Lv.${MAX_PLAYER_LEVEL} · VIP tối đa: VIP ${MAX_VIP_LEVEL}`}
                >
                  Lv.{user.level}
                </span>
                <div
                  className="w-14 sm:w-24 h-2 bg-[#45250a] border border-[#cfa066]/60 rounded-full overflow-hidden shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
                  title={
                    user.level >= MAX_PLAYER_LEVEL
                      ? `Đã đạt cấp tối đa Lv.${MAX_PLAYER_LEVEL}`
                      : `EXP: ${formatNumber(user.exp)} / ${formatNumber(expNeeded)} (${expPct}%)`
                  }
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#4ade80] to-[#16a34a] rounded-full transition-all duration-300"
                    style={{ width: `${expPct}%` }}
                  />
                </div>
                <span className="hidden 2xl:inline font-mono-num text-[11px] font-bold text-[#fff7e6]">
                  {user.level >= MAX_PLAYER_LEVEL
                    ? 'MAX LV.999'
                    : `${formatNumber(user.exp)}/${formatNumber(expNeeded)} EXP`}
                </span>
              </div>
            </div>
          </div>

          {/* Center: Recessed Parchment Resource Cards (Row 2 on mobile with smooth horizontal scroll) */}
          <div className="flex items-center gap-2 sm:gap-2.5 text-sm order-3 lg:order-2 w-full lg:w-auto overflow-x-auto dopi-wood-scrollbar border-t lg:border-t-0 border-[#593211]/70 pt-1.5 lg:pt-0 pb-0.5 lg:pb-0">
            <div
              className="parchment-card rounded-xl px-2.5 py-1 flex items-center gap-2 shrink-0"
              title="Vàng (Tiền tệ cơ bản)"
            >
              <span className="w-6 h-6 rounded-lg bg-gradient-to-b from-[#fcd34d] to-[#d97706] border border-[#78350f] flex items-center justify-center text-[#4a280b] shrink-0 shadow-xs">
                <Coins className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="text-[10px] font-bold text-[#7a5028] leading-none">Vàng</div>
                <div className="font-mono-num font-extrabold text-xs sm:text-sm text-[#4a280b] leading-tight">
                  {formatNumber(user.gold)}
                </div>
              </div>
            </div>

            <div
              className="parchment-card rounded-xl px-2.5 py-1 flex items-center gap-2 shrink-0"
              title="Xu DOPI (Tiền tệ cao cấp)"
            >
              <span className="w-6 h-6 rounded-lg bg-gradient-to-b from-[#c4b5fd] to-[#7c3aed] border border-[#4c1d95] flex items-center justify-center text-white shrink-0 font-bold text-xs shadow-xs">
                💎
              </span>
              <div>
                <div className="text-[10px] font-bold text-[#7a5028] leading-none">Xu DOPI</div>
                <div className="font-mono-num font-extrabold text-xs sm:text-sm text-[#6d28d9] leading-tight">
                  {formatNumber(user.dopiCoins)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handlePickTab('business')}
              title="Quỹ Vận Hành Doanh Nghiệp (Nhấn để quản lý Quỹ & Lương)"
              className="touch-manipulation parchment-card rounded-xl px-2.5 py-1 flex items-center gap-2 text-left hover:brightness-105 transition-all cursor-pointer shrink-0"
            >
              <span className="w-6 h-6 rounded-lg bg-gradient-to-b from-[#7dd3fc] to-[#0284c7] border border-[#075985] flex items-center justify-center text-white shrink-0 shadow-xs">
                <Building2 className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="text-[10px] font-bold text-[#7a5028] leading-none">Quỹ DN</div>
                <div className="font-mono-num font-extrabold text-xs sm:text-sm text-[#0369a1] leading-tight">
                  {formatNumber(corporateFund)}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handlePickTab('shop')}
              title="Sức chứa kho nông sản (Nhấn để mở Kho & Bán nhanh)"
              className="touch-manipulation parchment-card rounded-xl px-2.5 py-1 flex items-center gap-2 text-left hover:brightness-105 transition-all cursor-pointer shrink-0"
            >
              <span
                className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 shadow-xs ${
                  storageFull
                    ? 'bg-gradient-to-b from-[#f87171] to-[#dc2626] border-[#7f1d1d] text-white'
                    : 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] border-[#14532d] text-white'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="text-[10px] font-bold text-[#7a5028] leading-none">Kho</div>
                <div
                  className={`font-mono-num font-extrabold text-xs sm:text-sm leading-tight ${
                    storageFull ? 'text-rose-600' : 'text-[#4a280b]'
                  }`}
                >
                  {usedStorage}/{user.storageCapacity}
                </div>
              </div>
            </button>
          </div>

          {/* Right: 3D Audio Toggles & Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 order-2 lg:order-3">
            <button
              type="button"
              onClick={onToggleBgm}
              aria-label={bgmEnabled ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              title={bgmEnabled ? 'Nhạc nền: Đang bật' : 'Nhạc nền: Đang tắt'}
              className={`p-2 rounded-xl cursor-pointer ${
                bgmEnabled
                  ? 'btn-farm-green'
                  : 'btn-farm-wood opacity-75'
              }`}
            >
              <Music className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleSfx}
              aria-label={sfxEnabled ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
              title={sfxEnabled ? 'Âm thanh SFX: Đang bật' : 'Âm thanh SFX: Đang tắt'}
              className={`p-2 rounded-xl cursor-pointer ${
                sfxEnabled
                  ? 'btn-farm-green'
                  : 'btn-farm-wood opacity-75'
              }`}
            >
              {sfxEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenRedeemModal}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl btn-farm-purple text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gift className="w-4 h-4" />
              <span>Nạp Xu</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdminPanel}
                className="relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl btn-farm-amber text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline">Admin</span>
                {pendingTopupCount > 0 && (
                  <span className="font-mono-num text-[11px] font-extrabold px-1.5 py-0.5 rounded-full bg-rose-600 text-white leading-none">
                    {pendingTopupCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onSignOut}
              aria-label="Đăng xuất tài khoản"
              title="Đăng xuất"
              className="p-2 rounded-xl btn-farm-wood cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* BẢNG GỖ NÔNG TRẠI 3D — MENU ĐIỀU HƯỚNG (MẪU 01) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-4"
          onClick={handleCloseMenu}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Danh mục tính năng DOPI TOWNE"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[90dvh] flex flex-col overflow-hidden border-[3px] border-[#593211] rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 dopi-wood-menu-modal animate-dopi-menu-pop select-none"
          >
            {/* 4 chiếc đinh tán đồng/gỗ nhỏ ở 4 góc bảng */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-[#4a280b] border border-[#e5b582]/80 shadow-[inset_0_1px_0_rgba(255,240,214,0.5)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#4a280b] border border-[#e5b582]/80 shadow-[inset_0_1px_0_rgba(255,240,214,0.5)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-2 w-2.5 h-2.5 rounded-full bg-[#4a280b] border border-[#e5b582]/80 shadow-[inset_0_1px_0_rgba(255,240,214,0.5)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-2 w-2.5 h-2.5 rounded-full bg-[#4a280b] border border-[#e5b582]/80 shadow-[inset_0_1px_0_rgba(255,240,214,0.5)]"
            />

            {/* Phần đầu bảng cố định (Sticky Header) */}
            <div className="shrink-0 flex items-center justify-between gap-2 px-1.5 sm:px-3 pb-2 sm:pb-3.5">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-b from-[#fcd34d] to-[#d97706] border-2 border-[#4a280b] shadow-[0_3px_0_#45250a,inset_0_1.5px_0_rgba(255,255,255,0.65)] flex items-center justify-center shrink-0 text-[#4a280b]">
                  <Compass className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display font-black text-sm sm:text-xl tracking-wide text-[#fff7e6] drop-shadow-[0_2px_0_#45250a] truncate">
                      DANH MỤC DOPI TOWNE
                    </h2>
                    <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#593211]/85 border border-[#c98f50]/60 text-[11px] font-bold text-[#fde68a]">
                      <Sparkles className="w-3 h-3" />
                      12 Phân Khu
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs font-semibold text-[#fdedc8] truncate drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
                    Lv.{user.level}/{MAX_PLAYER_LEVEL} · VIP {user.vipLevel}/{MAX_VIP_LEVEL} · Đang mở:{' '}
                    <span className="text-[#fde68a] font-extrabold underline decoration-[#fde68a]/60">
                      {activeTabDef.label}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setMenuOpen(false);
                      onOpenAdminPanel();
                    }}
                    className="touch-manipulation relative inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#fbbf24] to-[#d97706] border-2 border-[#4a280b] text-[#4a280b] text-xs font-extrabold shadow-[0_3px_0_#45250a,inset_0_1px_0_rgba(255,255,255,0.55)] hover:brightness-105 active:translate-y-[2px] active:shadow-[0_1px_0_#45250a] cursor-pointer transition-all"
                  >
                    <Shield className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">Admin Panel</span>
                    {pendingTopupCount > 0 && (
                      <span className="font-mono-num text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-rose-600 text-white leading-none">
                        {pendingTopupCount}
                      </span>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCloseMenu}
                  aria-label="Đóng menu"
                  className="touch-manipulation w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-b from-[#f87171] to-[#dc2626] border-2 border-[#4a280b] text-white font-black text-lg leading-none shadow-[0_3px_0_#45250a,inset_0_1.5px_0_rgba(255,255,255,0.5)] hover:brightness-110 active:translate-y-[2px] active:shadow-[0_1px_0_#45250a] flex items-center justify-center cursor-pointer transition-all"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Lòng bảng nội dung giấy da ấm có cuộn độc lập */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain dopi-wood-scrollbar bg-[#fdf4e3] border-2 border-[#c98f50] rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-[inset_0_2px_6px_rgba(125,71,26,0.16)]">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-3 lg:gap-3.5">
                {MENU_GROUPS.map((grp) => {
                  const items = ALL_TABS.filter((t) => t.group === grp.id);
                  return (
                    <div
                      key={grp.id}
                      className="bg-[#f8e7c9]/65 border border-[#deb887]/80 rounded-xl p-2 sm:p-2.5 flex flex-col gap-2"
                    >
                      {/* Tiêu đề nhóm dạng nhãn gỗ/ruy-băng */}
                      <div>
                        <span className="bg-[#7d471a] text-[#fff7e6] text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 shadow-sm">
                          <span aria-hidden="true">{grp.emoji}</span>
                          <span>{grp.title}</span>
                        </span>
                      </div>

                      {/* Danh sách nút gỗ 3D trong nhóm (2 cột trên điện thoại, 1 cột trên máy tính) */}
                      <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                        {items.map((item) => {
                          const Icon = item.icon;
                          const active = activeTab === item.id;
                          const badge = getBadgeCount(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => handlePickTab(item.id)}
                              className={`touch-manipulation relative w-full px-2 py-2 sm:p-2.5 rounded-xl flex items-center gap-1.5 sm:gap-2.5 cursor-pointer transition-all duration-100 ${
                                active
                                  ? 'bg-gradient-to-b from-[#34d399] to-[#059669] border-2 border-[#065f46] text-white shadow-[0_4px_0_#064e3b] hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[0_1px_0_#064e3b]'
                                  : 'bg-gradient-to-b from-[#fffdf7] to-[#f5e3c3] border-2 border-[#b57b42] text-[#4a280b] shadow-[0_4px_0_#a66b32] hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[0_1px_0_#a66b32]'
                              }`}
                            >
                              {/* Bên trái: Ô vuông bo góc 3D nhỏ chứa Icon */}
                              <span
                                className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${
                                  active
                                    ? 'bg-[#047857]/75 border border-[#a7f3d0]/50 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                                    : 'bg-gradient-to-b from-[#f5d7a3] to-[#dfa663] border border-[#b57b42] text-[#593211] shadow-[0_2px_0_rgba(166,107,50,0.35),inset_0_1px_0_rgba(255,250,240,0.75)]'
                                }`}
                              >
                                <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                              </span>

                              {/* Bên phải: Tên phân khu & Mô tả ngắn */}
                              <div className="min-w-0 flex-1 text-left">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-bold text-sm truncate">
                                    {item.label}
                                  </span>
                                  {badge > 0 ? (
                                    <span
                                      className={`font-mono-num text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 leading-none ${
                                        active
                                          ? 'bg-white text-[#065f46] shadow-xs'
                                          : 'bg-gradient-to-b from-[#f87171] to-[#dc2626] text-white border border-[#7f1d1d]'
                                      }`}
                                    >
                                      {badge}
                                    </span>
                                  ) : active ? (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#064e3b]/45 border border-[#a7f3d0]/50 text-[9px] font-extrabold text-[#ecfdf5] shrink-0 leading-none">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#a7f3d0] shadow-[0_0_6px_#a7f3d0]" />
                                      <span className="hidden sm:inline">Đang mở</span>
                                    </span>
                                  ) : null}
                                </div>
                                <div
                                  className={`hidden sm:block text-[11px] leading-tight line-clamp-1 opacity-80 mt-0.5 ${
                                    active ? 'text-emerald-50 font-medium' : 'text-[#6e3f16]'
                                  }`}
                                >
                                  {item.description}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inline Profile Edit Modal */}
      {editingProfile && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
        >
          <form
            onSubmit={handleSaveProfile}
            className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 id="edit-profile-title" className="text-lg font-bold text-slate-900">
                Hồ sơ Doanh nghiệp
              </h3>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                aria-label="Đóng"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="business-name-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Tên Nông Trại / Doanh Nghiệp (2–40 ký tự)
              </label>
              <input
                id="business-name-input"
                type="text"
                required
                minLength={2}
                maxLength={40}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#FAFDF8] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-700">
                Chọn ảnh đại diện
              </span>
              <div className="grid grid-cols-4 gap-2">
                {AVATAR_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setDraftAvatar(emoji)}
                    className={`h-12 rounded-xl text-2xl flex items-center justify-center border transition-all cursor-pointer ${
                      draftAvatar === emoji
                        ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/30'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
};
