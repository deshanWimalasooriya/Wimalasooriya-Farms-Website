import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Phone,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import useCompanyLocation from '../hooks/useCompanyLocation';
import { subscribeDoc } from '../services/farmService';
import { dashboardPathForRole } from '../utils/farmHelpers';
import { ThemeToggle } from './ui';

const NAV_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/wholesale', label: 'Wholesale Supply' },
  { to: '/loyalty', label: 'Loyalty Rewards' },
  { to: '/apps', label: 'Mobile Apps' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout({ children }) {
  const { firebaseUser, userProfile, roleType, isAdmin, isShareholder, loading, logout } =
    useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  // Over hero photos or in Dark Mode: floating dark glass. On Light Mode inner pages / scrolled Home: crisp white glass.
  const isGlassNav = isDark || (isHome && !scrolled);

  const showMultipleApps = !loading && Boolean(firebaseUser) && (isAdmin || isShareholder);
  const navLinks = NAV_LINKS.map((item) =>
    item.to === '/apps' ? { ...item, label: showMultipleApps ? 'Mobile Apps' : 'Mobile App' } : item
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [farmSettings, setFarmSettings] = useState(null);
  const { location: companyLocation, directionsUrl } = useCompanyLocation();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const unsub = subscribeDoc(
      ['farm_settings', 'main_settings'],
      (data) => setFarmSettings(data),
      () => {}
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const dashTarget = dashboardPathForRole(userProfile?.role);
  const roleLabel =
    roleType === 'admin'
      ? 'Administrator'
      : roleType === 'shareholder'
        ? 'Shareholder'
        : roleType === 'customer'
          ? 'Commercial Shop'
          : 'Member';

  const displayName =
    userProfile?.name?.trim() ||
    firebaseUser?.displayName ||
    firebaseUser?.email?.split('@')[0] ||
    'Account';
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const companyName = farmSettings?.companyName || 'Wimalasooriya Farms (Pvt) Ltd';
  const farmAddress = companyLocation.address || farmSettings?.address;
  const contactPhone = farmSettings?.contactNumber || '+94 77 123 4567';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F5] text-[#111827] dark:bg-[#0B120E] dark:text-white">
      {/* Floating Inset Glass Navbar */}
      <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-6 pt-4 pointer-events-none">
        <div
          className={`pointer-events-auto max-w-7xl mx-auto h-16 px-5 rounded-2xl backdrop-blur-xl border shadow-lg flex items-center justify-between gap-4 transition-all duration-200 ${
            isGlassNav
              ? 'bg-[#142019]/70 dark:bg-[#121C16]/75 border-white/15 text-white'
              : 'bg-white/90 border-[#E3E7E1] text-[#14261C]'
          }`}
        >
          {/* Left: Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/logo.png"
              alt="Wimalasooriya Farms"
              className={`w-8 h-8 rounded-full object-cover border ${
                isGlassNav ? 'border-white/25' : 'border-[#E3E7E1]'
              }`}
            />
            <span
              className={`font-heading text-base font-extrabold tracking-tight whitespace-nowrap ${
                isGlassNav ? 'text-white' : 'text-[#14261C]'
              }`}
            >
              Wimalasooriya Farms
            </span>
          </Link>

          {/* Center: Single-Line Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Main navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isGlassNav
                    ? `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                        isActive
                          ? 'bg-white/10 text-white font-semibold'
                          : 'text-white/80 hover:text-white hover:bg-white/[0.06]'
                      }`
                    : `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                        isActive
                          ? 'bg-[#1B3B2B]/10 text-[#1B3B2B] font-semibold'
                          : 'text-[#525856] hover:text-[#14261C] hover:bg-[#F3F4F2]'
                      }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isGlassNav ? 'bg-[#22C55E]' : 'bg-[#16A34A]'
                        }`}
                      />
                    )}
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: Theme Toggle + Auth / Account */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <ThemeToggle variant={isGlassNav ? 'glass' : 'default'} />

            {firebaseUser ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate(dashTarget)}
                  className={`rounded-xl text-sm font-semibold px-4 py-2 whitespace-nowrap transition cursor-pointer ${
                    isGlassNav
                      ? 'bg-white hover:bg-[#EDF2EE] text-[#101C15] shadow-lg'
                      : 'bg-[#1B3B2B] hover:bg-[#132B1F] text-white shadow-sm'
                  }`}
                >
                  Open Dashboard
                </button>

                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((o) => !o)}
                    className={`flex items-center gap-2.5 rounded-xl pl-1.5 pr-2.5 py-1 transition cursor-pointer ${
                      isGlassNav ? 'hover:bg-white/10 text-white' : 'hover:bg-[#F3F4F2] text-[#111827]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold ${
                        isGlassNav
                          ? 'bg-white/15 border-white/25 text-white'
                          : 'bg-[#F3F4F2] border-[#E3E7E1] text-[#1B3B2B]'
                      }`}
                    >
                      {avatarInitial}
                    </span>
                    <span className="text-left leading-tight">
                      <span className="block text-xs font-semibold whitespace-nowrap">
                        {displayName}
                      </span>
                      <span
                        className={`block text-[11px] whitespace-nowrap ${
                          isGlassNav ? 'text-white/65' : 'text-[#525856]'
                        }`}
                      >
                        {roleLabel}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 ${isGlassNav ? 'text-white/75' : 'text-[#525856]'}`}
                      strokeWidth={1.75}
                    />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#E3E7E1] shadow-xl dark:bg-[#121C16]/95 dark:backdrop-blur-2xl dark:border-white/15 dark:shadow-2xl py-1.5 z-50">
                      <div className="px-3.5 py-2 border-b border-[#E3E7E1] dark:border-white/10">
                        <div className="text-xs font-bold text-[#111827] dark:text-white truncate">
                          {displayName}
                        </div>
                        <div className="text-[11px] text-[#525856] dark:text-white/60 truncate">
                          {firebaseUser.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate(dashTarget);
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#111827] dark:text-white/90 hover:bg-[#F3F4F2] dark:hover:bg-white/10 cursor-pointer"
                      >
                        <LayoutDashboard
                          className="w-3.5 h-3.5 text-[#1B3B2B] dark:text-emerald-400"
                          strokeWidth={1.75}
                        />
                        Open Dashboard
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate('/loyalty');
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#111827] dark:text-white/90 hover:bg-[#F3F4F2] dark:hover:bg-white/10 cursor-pointer"
                      >
                        <User
                          className="w-3.5 h-3.5 text-[#525856] dark:text-white/60"
                          strokeWidth={1.75}
                        />
                        Loyalty Profile
                      </button>
                      <div className="my-1 border-t border-[#E3E7E1] dark:border-white/10" />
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
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className={`rounded-xl text-sm font-medium px-3.5 py-2 whitespace-nowrap transition ${
                    isGlassNav
                      ? 'border border-white/25 bg-white/5 hover:bg-white/15 text-white'
                      : 'border border-[#E3E7E1] bg-white hover:bg-[#F3F4F2] text-[#111827]'
                  }`}
                >
                  Create Account
                </Link>
                <Link
                  to="/login"
                  className={`rounded-xl text-sm font-semibold px-4 py-2 whitespace-nowrap transition ${
                    isGlassNav
                      ? 'bg-white hover:bg-[#EDF2EE] text-[#101C15] shadow-lg'
                      : 'bg-[#1B3B2B] hover:bg-[#132B1F] text-white shadow-sm'
                  }`}
                >
                  Partner Portal
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle variant={isGlassNav ? 'glass' : 'default'} />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className={`p-2 rounded-xl border ${
                isGlassNav
                  ? 'border-white/20 bg-white/10 text-white'
                  : 'border-[#E3E7E1] bg-white text-[#111827]'
              }`}
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-full h-full bg-white border-l border-[#E3E7E1] dark:bg-[#0F1813]/95 dark:backdrop-blur-2xl dark:border-white/10 p-5 flex flex-col justify-between z-10">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#E3E7E1] dark:border-white/10">
                <span className="font-heading text-sm font-extrabold text-[#12231B] dark:text-white">
                  Wimalasooriya Farms
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 rounded-lg text-[#525856] hover:bg-[#F3F4F2] dark:text-white/70 dark:hover:bg-white/10"
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>

              <nav className="flex flex-col space-y-1">
                <NavLink
                  to="/"
                  end
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? 'bg-[#1B3B2B] text-white dark:bg-white/15 dark:text-white font-semibold'
                        : 'text-[#525856] dark:text-white/75 hover:bg-[#F3F4F2] dark:hover:bg-white/10'
                    }`
                  }
                >
                  Home
                </NavLink>
                {navLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `px-3 py-2.5 rounded-xl text-sm font-medium ${
                        isActive
                          ? 'bg-[#1B3B2B] text-white dark:bg-white/15 dark:text-white font-semibold'
                          : 'text-[#525856] dark:text-white/75 hover:bg-[#F3F4F2] dark:hover:bg-white/10'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#E3E7E1] dark:border-white/10 space-y-2.5">
              {firebaseUser ? (
                <>
                  <div className="flex items-center gap-2.5 px-2 pb-1">
                    <span className="w-8 h-8 rounded-full bg-[#F3F4F2] dark:bg-white/15 border border-[#E3E7E1] dark:border-white/20 flex items-center justify-center text-xs font-bold text-[#1B3B2B] dark:text-white">
                      {avatarInitial}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#111827] dark:text-white truncate">
                        {displayName}
                      </div>
                      <div className="text-[11px] text-[#525856] dark:text-white/60">
                        {roleLabel}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(dashTarget);
                    }}
                    className="w-full rounded-xl bg-[#1B3B2B] text-white dark:bg-white dark:text-[#101C15] font-semibold py-2.5 text-sm"
                  >
                    Open Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full rounded-xl border border-red-200 dark:border-red-400/25 text-red-600 dark:text-red-300 font-semibold py-2.5 text-sm"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center rounded-xl bg-[#1B3B2B] text-white dark:bg-white dark:text-[#101C15] font-semibold py-2.5 text-sm"
                  >
                    Partner Portal
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center rounded-xl border border-[#E3E7E1] dark:border-white/20 text-[#111827] dark:text-white font-semibold py-2.5 text-sm"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Page Body */}
      <main className="flex-1">{children}</main>

      {/* Unified Enterprise Footer */}
      <footer className="border-t border-[#E3E7E1] bg-white dark:border-white/10 dark:bg-[#080E0B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Wimalasooriya Farms"
                className="w-8 h-8 rounded-full object-cover border border-[#E3E7E1] dark:border-white/20"
              />
              <span className="font-heading text-sm font-extrabold text-[#12231B] dark:text-white">
                Wimalasooriya Farms
              </span>
            </Link>
            <p className="text-xs text-[#525856] dark:text-white/60 leading-relaxed">
              Digitally audited layer poultry enterprise supplying graded commercial eggs, GPS
              route-tracked delivery, and automated loyalty rewards across Sri Lanka.
            </p>
          </div>

          <div>
            <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827] dark:text-white/90 mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-[#525856] dark:text-white/65">
              {navLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="hover:text-[#1B3B2B] dark:hover:text-white transition"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827] dark:text-white/90 mb-3">
              Partner Portals
            </h4>
            <ul className="space-y-2 text-xs text-[#525856] dark:text-white/65">
              <li>
                <Link to="/login" className="hover:text-[#1B3B2B] dark:hover:text-white transition">
                  Partner Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-[#1B3B2B] dark:hover:text-white transition"
                >
                  Register Commercial Shop
                </Link>
              </li>
              <li>
                <Link
                  to="/customer"
                  className="hover:text-[#1B3B2B] dark:hover:text-white transition"
                >
                  Commercial Shop Portal
                </Link>
              </li>
              <li>
                <Link
                  to="/shareholder"
                  className="hover:text-[#1B3B2B] dark:hover:text-white transition"
                >
                  Stakeholder Equity Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827] dark:text-white/90">
              Operations &amp; Dispatch
            </h4>
            <ul className="space-y-2.5 text-xs text-[#525856] dark:text-white/65">
              <li className="flex items-start gap-2">
                <MapPin
                  className="w-3.5 h-3.5 text-[#1B3B2B] dark:text-emerald-400 shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
                <div className="space-y-1">
                  <div>{farmAddress}</div>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B3B2B] dark:text-emerald-400 hover:underline"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-3 h-3" strokeWidth={1.75} />
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2">
                <Phone
                  className="w-3.5 h-3.5 text-[#16A34A] dark:text-emerald-400 shrink-0"
                  strokeWidth={1.75}
                />
                <a
                  href={`tel:${contactPhone}`}
                  className="hover:text-[#1B3B2B] dark:hover:text-white tabular-nums"
                >
                  {contactPhone}
                </a>
              </li>
            </ul>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F3F4F2] border border-[#E3E7E1] dark:bg-emerald-500/15 dark:border-emerald-400/25 px-3 py-1 text-[11px] font-semibold text-[#111827] dark:text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]" />
              </span>
              Daily Fleet Dispatch: Active
            </div>
          </div>
        </div>

        <div className="border-t border-[#E3E7E1] dark:border-white/10 py-4 px-4 text-center text-xs text-[#525856] dark:text-white/55">
          &copy; {new Date().getFullYear()} {companyName} &bull; Matale &amp; Wilgamuwa, Central
          Province, Sri Lanka
        </div>
      </footer>
    </div>
  );
}
