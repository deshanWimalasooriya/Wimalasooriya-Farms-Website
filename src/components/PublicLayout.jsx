import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Phone,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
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
  const { firebaseUser, userProfile, roleType, isAdmin, loading, logout } = useAuth();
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

  const useFloatingGlass = isHome && !scrolled;

  const showAdminApps = !loading && Boolean(firebaseUser) && isAdmin === true;
  const navLinks = NAV_LINKS.map((item) =>
    item.to === '/apps' ? { ...item, label: showAdminApps ? 'Mobile Apps' : 'Mobile App' } : item
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [farmSettings, setFarmSettings] = useState(null);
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
  const farmAddress = farmSettings?.address || 'Matale, Wilgamuwa, Sri Lanka';
  const contactPhone = farmSettings?.contactNumber || '+94 77 123 4567';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F5] text-[#111827] dark:bg-[#0E1110] dark:text-[#F3F4F6]">
      {/* Navbar: Floating Dark-Glass on Home Top -> Frosted Alabaster/Obsidian on Scroll & Inner Pages */}
      <header
        className={
          useFloatingGlass
            ? 'fixed top-0 inset-x-0 z-40 px-4 sm:px-6 lg:px-8 transition-all duration-200'
            : `${
                isHome ? 'fixed top-0 inset-x-0' : 'sticky top-0'
              } z-40 h-16 bg-[#F8F8F5]/95 dark:bg-[#0E1110]/95 backdrop-blur border-b border-[#E5E7E2] dark:border-[#262E2B] transition-all duration-200`
        }
      >
        <div
          className={
            useFloatingGlass
              ? 'max-w-7xl mx-auto mt-4 px-5 h-16 rounded-2xl bg-[#16211B]/55 backdrop-blur-md border border-white/15 flex items-center justify-between gap-4'
              : 'max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4'
          }
        >
          {/* Left: Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/logo.png"
              alt="Wimalasooriya Farms"
              className={`w-8 h-8 rounded-full object-cover border ${
                useFloatingGlass
                  ? 'border-white/25'
                  : 'border-[#E5E7E2] dark:border-[#262E2B]'
              }`}
            />
            <span
              className={`font-heading text-base font-extrabold tracking-tight whitespace-nowrap ${
                useFloatingGlass
                  ? 'text-white'
                  : 'text-[#12231B] dark:text-[#F9FAFB]'
              }`}
            >
              Wimalasooriya Farms
            </span>
          </Link>

          {/* Center: Single-Line Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  useFloatingGlass
                    ? `text-sm font-medium whitespace-nowrap transition py-1 border-b-2 ${
                        isActive
                          ? 'text-white border-white font-semibold'
                          : 'text-white/85 border-transparent hover:text-white'
                      }`
                    : `text-sm font-medium whitespace-nowrap transition py-1 border-b-2 ${
                        isActive
                          ? 'text-[#1B3B2B] dark:text-[#86EFAC] border-[#1B3B2B] dark:border-[#2E6F40] font-semibold'
                          : 'text-[#525856] dark:text-[#9CA3AF] border-transparent hover:text-[#111827] dark:hover:text-white'
                      }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Theme Toggle + CTA + User Account Dropdown */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <ThemeToggle variant={useFloatingGlass ? 'glass' : 'default'} />

            {firebaseUser ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate(dashTarget)}
                  className={
                    useFloatingGlass
                      ? 'rounded-lg bg-white hover:bg-[#F3F4F2] text-[#111C16] text-sm font-semibold px-4 py-2 whitespace-nowrap transition cursor-pointer'
                      : 'rounded-lg bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white text-sm font-semibold px-4 py-2 whitespace-nowrap transition cursor-pointer'
                  }
                >
                  Open Dashboard
                </button>

                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((o) => !o)}
                    className={`flex items-center gap-2.5 rounded-xl pl-1.5 pr-2.5 py-1 transition cursor-pointer ${
                      useFloatingGlass
                        ? 'hover:bg-white/10 text-white'
                        : 'hover:bg-[#F3F4F2] dark:hover:bg-[#1D2421]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold ${
                        useFloatingGlass
                          ? 'bg-white/15 border-white/25 text-white'
                          : 'bg-[#F3F4F2] dark:bg-[#1D2421] border-[#E5E7E2] dark:border-[#262E2B] text-[#1B3B2B] dark:text-[#86EFAC]'
                      }`}
                    >
                      {avatarInitial}
                    </span>
                    <span className="text-left leading-tight">
                      <span
                        className={`block text-xs font-semibold whitespace-nowrap ${
                          useFloatingGlass
                            ? 'text-white'
                            : 'text-[#111827] dark:text-[#F9FAFB]'
                        }`}
                      >
                        {displayName}
                      </span>
                      <span
                        className={`block text-[11px] whitespace-nowrap ${
                          useFloatingGlass
                            ? 'text-white/70'
                            : 'text-[#525856] dark:text-[#9CA3AF]'
                        }`}
                      >
                        {roleLabel}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 ${
                        useFloatingGlass
                          ? 'text-white/75'
                          : 'text-[#525856] dark:text-[#9CA3AF]'
                      }`}
                      strokeWidth={1.75}
                    />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] shadow-lg py-1.5 z-50">
                      <div className="px-3.5 py-2 border-b border-[#E5E7E2] dark:border-[#262E2B]">
                        <div className="text-xs font-bold text-[#111827] dark:text-white truncate">
                          {displayName}
                        </div>
                        <div className="text-[11px] text-[#525856] dark:text-[#9CA3AF] truncate">
                          {firebaseUser.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate(dashTarget);
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F2] dark:hover:bg-[#1D2421]"
                      >
                        <LayoutDashboard
                          className="w-3.5 h-3.5 text-[#1B3B2B] dark:text-[#86EFAC]"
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
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F2] dark:hover:bg-[#1D2421]"
                      >
                        <User
                          className="w-3.5 h-3.5 text-[#525856] dark:text-[#9CA3AF]"
                          strokeWidth={1.75}
                        />
                        Loyalty Profile
                      </button>
                      <div className="my-1 border-t border-[#E5E7E2] dark:border-[#262E2B]" />
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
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
                  className={
                    useFloatingGlass
                      ? 'rounded-lg border border-white/25 bg-white/5 hover:bg-white/15 text-white text-sm font-medium px-3.5 py-2 whitespace-nowrap transition'
                      : 'rounded-lg border border-[#E5E7E2] dark:border-[#262E2B] bg-white dark:bg-[#161B19] hover:bg-[#F3F4F2] dark:hover:bg-[#1D2421] text-[#111827] dark:text-[#F3F4F6] text-sm font-medium px-3.5 py-2 whitespace-nowrap transition'
                  }
                >
                  Create Account
                </Link>
                <Link
                  to="/login"
                  className={
                    useFloatingGlass
                      ? 'rounded-lg bg-white hover:bg-[#F3F4F2] text-[#111C16] text-sm font-semibold px-4 py-2 whitespace-nowrap transition'
                      : 'rounded-lg bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white text-sm font-semibold px-4 py-2 whitespace-nowrap transition'
                  }
                >
                  Partner Portal
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle variant={useFloatingGlass ? 'glass' : 'default'} />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className={
                useFloatingGlass
                  ? 'p-2 rounded-lg border border-white/20 bg-white/10 text-white'
                  : 'p-2 rounded-lg border border-[#E5E7E2] dark:border-[#262E2B] bg-white dark:bg-[#161B19] text-[#111827] dark:text-white'
              }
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
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-full h-full bg-white dark:bg-[#161B19] border-l border-[#E5E7E2] dark:border-[#262E2B] p-5 flex flex-col justify-between z-10">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E7E2] dark:border-[#262E2B]">
                <span className="font-heading text-sm font-extrabold text-[#12231B] dark:text-white">
                  Wimalasooriya Farms
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 rounded-lg text-[#525856] hover:bg-[#F3F4F2] dark:text-[#9CA3AF] dark:hover:bg-[#1D2421]"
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
                    `px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-[#1B3B2B] text-white dark:bg-[#2E6F40]'
                        : 'text-[#525856] dark:text-[#9CA3AF] hover:bg-[#F3F4F2] dark:hover:bg-[#1D2421]'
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
                      `px-3 py-2.5 rounded-lg text-sm font-medium ${
                        isActive
                          ? 'bg-[#1B3B2B] text-white dark:bg-[#2E6F40]'
                          : 'text-[#525856] dark:text-[#9CA3AF] hover:bg-[#F3F4F2] dark:hover:bg-[#1D2421]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#E5E7E2] dark:border-[#262E2B] space-y-2.5">
              {firebaseUser ? (
                <>
                  <div className="flex items-center gap-2.5 px-2 pb-1">
                    <span className="w-8 h-8 rounded-full bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-xs font-bold text-[#1B3B2B] dark:text-[#86EFAC]">
                      {avatarInitial}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#111827] dark:text-white truncate">
                        {displayName}
                      </div>
                      <div className="text-[11px] text-[#525856] dark:text-[#9CA3AF]">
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
                    className="w-full rounded-lg bg-[#1B3B2B] dark:bg-[#2E6F40] text-white font-semibold py-2.5 text-sm"
                  >
                    Open Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 font-semibold py-2.5 text-sm"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center rounded-lg bg-[#1B3B2B] dark:bg-[#2E6F40] text-white font-semibold py-2.5 text-sm"
                  >
                    Partner Portal
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center rounded-lg border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-white font-semibold py-2.5 text-sm"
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

      {/* Clean Editorial Enterprise Footer */}
      <footer className="border-t border-[#E5E7E2] dark:border-[#262E2B] bg-white dark:bg-[#161B19]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Wimalasooriya Farms"
                className="w-8 h-8 rounded-full object-cover border border-[#E5E7E2] dark:border-[#262E2B]"
              />
              <span className="font-heading text-sm font-extrabold text-[#12231B] dark:text-white">
                Wimalasooriya Farms
              </span>
            </Link>
            <p className="text-xs text-[#525856] dark:text-[#9CA3AF] leading-relaxed">
              Digitally audited layer poultry enterprise supplying graded commercial eggs, GPS
              route-tracked delivery, and automated loyalty rewards across Sri Lanka.
            </p>
          </div>

          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-[#525856] dark:text-[#9CA3AF]">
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
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white mb-3">
              Portals
            </h4>
            <ul className="space-y-2 text-xs text-[#525856] dark:text-[#9CA3AF]">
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

          <div>
            <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white mb-3">
              Regional Hubs
            </h4>
            <ul className="space-y-2.5 text-xs text-[#525856] dark:text-[#9CA3AF]">
              <li className="flex items-start gap-2">
                <MapPin
                  className="w-3.5 h-3.5 text-[#1B3B2B] dark:text-[#86EFAC] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
                <span>{farmAddress} &bull; Matale / Wilgamuwa / Hettipola Corridor</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#16A34A] shrink-0" strokeWidth={1.75} />
                <a
                  href={`tel:${contactPhone}`}
                  className="hover:text-[#1B3B2B] dark:hover:text-white tabular-nums"
                >
                  {contactPhone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E5E7E2] dark:border-[#262E2B] py-4 px-4 text-center text-xs text-[#525856] dark:text-[#9CA3AF]">
          &copy; {new Date().getFullYear()} {companyName} &bull; Matale &amp; Wilgamuwa, Central
          Province, Sri Lanka
        </div>
      </footer>
    </div>
  );
}
