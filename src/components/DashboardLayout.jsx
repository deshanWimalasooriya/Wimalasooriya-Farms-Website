import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './ui';

export default function DashboardLayout({
  roleTitle = 'Portal',
  sectionTitle = 'Dashboard',
  navItems = [],
  headerMetrics = null,
  headerActions = null,
  children,
}) {
  const { firebaseUser, userProfile, roleType, logout } = useAuth();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const displayName =
    userProfile?.shopName ||
    userProfile?.name ||
    firebaseUser?.displayName ||
    firebaseUser?.email?.split('@')[0] ||
    'User';
  const avatarInitial = displayName.charAt(0).toUpperCase();
  const roleLabel =
    roleType === 'admin'
      ? 'Admin'
      : roleType === 'shareholder'
        ? 'Stakeholder'
        : 'Partner';

  const SidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-[#DCE6E0] dark:bg-[#080E0B] dark:border-[#1E3529]">
      {/* Brand + Role Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#DCE6E0] dark:border-[#1E3529]">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          <img
            src="/logo.png"
            alt="Wimalasooriya Farms"
            className="w-8 h-8 rounded-full border border-[#DCE6E0] dark:border-[#1E3529] shrink-0 object-cover"
          />
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-heading text-xs font-extrabold text-[#0D2117] dark:text-white truncate">
                Wimalasooriya
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981] truncate">
                {roleTitle}
              </div>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex p-1.5 rounded-lg text-[#4B5E54] hover:text-[#0D2117] hover:bg-[#EEF5F1] dark:text-white/60 dark:hover:text-white dark:hover:bg-white/10 cursor-pointer"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon || LayoutDashboard;
          if (item.onClick) {
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  item.onClick();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  item.active
                    ? 'bg-[#0F764A] text-white dark:bg-[#10B981]/15 dark:text-[#10B981] dark:border dark:border-[#10B981]/30'
                    : 'text-[#4B5E54] dark:text-white/70 hover:bg-[#EEF5F1] dark:hover:bg-white/[0.06] hover:text-[#0D2117] dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          }

          if (item.href) {
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#525856] dark:text-white/70 hover:bg-[#F3F4F2] dark:hover:bg-white/[0.06] hover:text-[#111827] dark:hover:text-white transition"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
              </a>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#0F764A] text-white dark:bg-[#10B981]/15 dark:text-[#10B981] dark:border dark:border-[#10B981]/30'
                    : 'text-[#4B5E54] dark:text-white/70 hover:bg-[#EEF5F1] dark:hover:bg-white/[0.06] hover:text-[#0D2117] dark:hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed && item.badge > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white tabular-nums">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-[#DCE6E0] dark:border-[#1E3529] space-y-1">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#4B5E54] dark:text-white/70 hover:bg-[#EEF5F1] dark:hover:bg-white/[0.06] hover:text-[#0D2117] dark:hover:text-white transition"
        >
          <Home className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          {!collapsed && <span>Back to Website</span>}
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/15 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7FAF8] text-[#0D2117] dark:bg-[#080E0B] dark:text-white">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 no-print ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{SidebarBody}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-64 h-full relative z-10">{SidebarBody}</div>
          <div className="flex-1 bg-[#0D2117]/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="absolute top-3 right-3 p-2 rounded-full bg-white dark:bg-[#111E17] text-[#0D2117] dark:text-white border border-[#DCE6E0] dark:border-[#1E3529]"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-[#DCE6E0] bg-white/95 dark:border-[#1E3529] dark:bg-[#080E0B]/90 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-lg border border-[#DCE6E0] dark:border-[#1E3529] text-[#0D2117] dark:text-white"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <div className="min-w-0 flex items-center gap-2.5">
              <h1 className="font-heading text-sm sm:text-base font-bold text-[#0D2117] dark:text-white truncate">
                {sectionTitle}
              </h1>
              <span className="hidden md:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.12em] bg-[#FEF3C7] border border-[#D97706]/25 text-[#D97706] dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/30 dark:text-[#F59E0B]">
                {roleLabel}
              </span>
            </div>
            {headerMetrics && (
              <div className="hidden xl:flex items-center gap-2 ml-2">{headerMetrics}</div>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              Live Sync
            </span>

            {headerActions}

            <ThemeToggle />

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-xl pl-1.5 pr-2 py-1 hover:bg-[#EEF5F1] dark:hover:bg-white/10 transition cursor-pointer"
              >
                <span className="w-8 h-8 rounded-full bg-[#0F764A] text-white dark:bg-[#10B981]/20 dark:border dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center text-xs font-bold">
                  {avatarInitial}
                </span>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-[#0D2117] dark:text-white truncate max-w-[130px]">
                    {displayName}
                  </div>
                  <div className="text-[10px] text-[#4B5E54] dark:text-white/60 font-medium">
                    {roleLabel}
                  </div>
                </div>
                <ChevronDown
                  className="w-3.5 h-3.5 text-[#4B5E54] dark:text-white/60"
                  strokeWidth={1.75}
                />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white border border-[#DCE6E0] shadow-xl dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-2xl py-1.5 z-50">
                  <div className="px-3.5 py-2 border-b border-[#DCE6E0] dark:border-[#1E3529]">
                    <div className="text-xs font-bold text-[#0D2117] dark:text-white truncate">
                      {displayName}
                    </div>
                    <div className="text-[11px] text-[#4B5E54] dark:text-white/60 truncate">
                      {firebaseUser?.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#0D2117] dark:text-white/90 hover:bg-[#EEF5F1] dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5 text-[#525856] dark:text-white/60" strokeWidth={1.75} />
                    Public Website
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
