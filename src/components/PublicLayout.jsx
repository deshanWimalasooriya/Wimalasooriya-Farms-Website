import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();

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
    <div className="min-h-screen flex flex-col bg-[#F7FAF8] text-[#0D2117] dark:bg-[#080E0B] dark:text-white">
      {/* Floating Inset Frosted Navbar (Clean Matale Daylight in Light Mode) */}
      <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-6 pt-4 pointer-events-none">
        <div className="pointer-events-auto max-w-7xl mx-auto h-16 px-5 rounded-2xl bg-white/92 backdrop-blur-md border border-[#DCE6E0] text-[#0D2117] shadow-sm dark:bg-[#111E17]/90 dark:border-[#1E3529] dark:text-white dark:shadow-xl flex items-center justify-between gap-4 transition-all duration-200">
          {/* Left: Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/logo.png"
              alt="Wimalasooriya Farms"
              className="w-8 h-8 rounded-full object-cover border border-[#DCE6E0] dark:border-[#1E3529]"
            />
            <span className="font-heading text-base font-extrabold tracking-tight whitespace-nowrap text-[#0D2117] dark:text-white">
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
                  `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                    isActive
                      ? 'bg-[#ECFDF5] text-[#0F764A] font-semibold dark:bg-[#10B981]/15 dark:text-[#10B981]'
                      : 'text-[#4B5E54] hover:text-[#0D2117] hover:bg-[#EEF5F1] dark:text-white/75 dark:hover:text-white dark:hover:bg-white/[0.06]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                    )}
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: Theme Toggle + Auth / Account */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <ThemeToggle />

            {firebaseUser ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate(dashTarget)}
                  className="rounded-xl text-sm font-semibold px-4 py-2 whitespace-nowrap bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] transition-all cursor-pointer"
                >
                  Open Dashboard
                </button>

                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((o) => !o)}
                    className="flex items-center gap-2.5 rounded-xl pl-1.5 pr-2.5 py-1 hover:bg-[#EEF5F1] text-[#0D2117] dark:hover:bg-white/10 dark:text-white transition cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-full border bg-[#EEF5F1] border-[#DCE6E0] text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center text-xs font-bold">
                      {avatarInitial}
                    </span>
                    <span className="text-left leading-tight">
                      <span className="block text-xs font-semibold whitespace-nowrap">
                        {displayName}
                      </span>
                      <span className="block text-[11px] whitespace-nowrap text-[#4B5E54] dark:text-white/65">
                        {roleLabel}
                      </span>
                    </span>
                    <ChevronDown
                      className="w-3.5 h-3.5 text-[#4B5E54] dark:text-white/70"
                      strokeWidth={1.75}
                    />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#DCE6E0] shadow-xl dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-2xl py-1.5 z-50">
                      <div className="px-3.5 py-2 border-b border-[#DCE6E0] dark:border-[#1E3529]">
                        <div className="text-xs font-bold text-[#0D2117] dark:text-white truncate">
                          {displayName}
                        </div>
                        <div className="text-[11px] text-[#4B5E54] dark:text-white/60 truncate">
                          {firebaseUser.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate(dashTarget);
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#0D2117] dark:text-white/90 hover:bg-[#EEF5F1] dark:hover:bg-white/10 cursor-pointer"
                      >
                        <LayoutDashboard
                          className="w-3.5 h-3.5 text-[#0F764A] dark:text-[#10B981]"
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
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#0D2117] dark:text-white/90 hover:bg-[#EEF5F1] dark:hover:bg-white/10 cursor-pointer"
                      >
                        <User
                          className="w-3.5 h-3.5 text-[#4B5E54] dark:text-white/60"
                          strokeWidth={1.75}
                        />
                        Loyalty Profile
                      </button>
                      <div className="my-1 border-t border-[#DCE6E0] dark:border-[#1E3529]" />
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
                  className="rounded-xl text-sm font-medium px-3.5 py-2 whitespace-nowrap border border-[#DCE6E0] bg-white hover:bg-[#EEF5F1] text-[#0D2117] dark:border-[#1E3529] dark:bg-white/5 dark:hover:bg-white/10 dark:text-white transition"
                >
                  Create Account
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl text-sm font-semibold px-4 py-2 whitespace-nowrap bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] transition-all"
                >
                  Partner Portal
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 rounded-xl border border-[#DCE6E0] bg-white text-[#0D2117] dark:border-[#1E3529] dark:bg-[#111E17] dark:text-white"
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
            className="fixed inset-0 bg-[#0D2117]/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-full h-full bg-white border-l border-[#DCE6E0] dark:bg-[#080E0B] dark:border-[#1E3529] p-5 flex flex-col justify-between z-10">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#DCE6E0] dark:border-[#1E3529]">
                <span className="font-heading text-sm font-extrabold text-[#0D2117] dark:text-white">
                  Wimalasooriya Farms
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 rounded-lg text-[#4B5E54] hover:bg-[#EEF5F1] dark:text-white/70 dark:hover:bg-white/10"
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
                        ? 'bg-[#0F764A] text-white dark:bg-[#10B981]/20 dark:text-[#10B981] font-semibold'
                        : 'text-[#4B5E54] dark:text-white/75 hover:bg-[#EEF5F1] dark:hover:bg-white/10'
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
                          ? 'bg-[#0F764A] text-white dark:bg-[#10B981]/20 dark:text-[#10B981] font-semibold'
                          : 'text-[#4B5E54] dark:text-white/75 hover:bg-[#EEF5F1] dark:hover:bg-white/10'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#DCE6E0] dark:border-[#1E3529] space-y-2.5">
              {firebaseUser ? (
                <>
                  <div className="flex items-center gap-2.5 px-2 pb-1">
                    <span className="w-8 h-8 rounded-full bg-[#EEF5F1] dark:bg-[#10B981]/15 border border-[#DCE6E0] dark:border-[#10B981]/30 flex items-center justify-center text-xs font-bold text-[#0F764A] dark:text-[#10B981]">
                      {avatarInitial}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0D2117] dark:text-white truncate">
                        {displayName}
                      </div>
                      <div className="text-[11px] text-[#4B5E54] dark:text-white/60">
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
                    className="w-full rounded-xl bg-[#0F764A] text-white dark:bg-[#10B981] dark:text-[#04140B] font-semibold py-2.5 text-sm"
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
                    className="block w-full text-center rounded-xl bg-[#0F764A] text-white dark:bg-[#10B981] dark:text-[#04140B] font-semibold py-2.5 text-sm"
                  >
                    Partner Portal
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center rounded-xl border border-[#DCE6E0] dark:border-[#1E3529] text-[#0D2117] dark:text-white font-semibold py-2.5 text-sm"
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

      {/* Unified Enterprise Footer (Daylight Crisp White in Light Mode) */}
      <footer className="border-t border-[#DCE6E0] bg-white dark:border-[#1E3529] dark:bg-[#080E0B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Wimalasooriya Farms"
                className="w-8 h-8 rounded-full object-cover border border-[#DCE6E0] dark:border-[#1E3529]"
              />
              <span className="font-heading text-sm font-extrabold text-[#0D2117] dark:text-white">
                Wimalasooriya Farms
              </span>
            </Link>
            <p className="text-xs text-[#4B5E54] dark:text-white/65 leading-relaxed">
              Digitally audited layer poultry enterprise supplying graded commercial eggs, GPS
              route-tracked delivery, and automated loyalty rewards across Sri Lanka.
            </p>
          </div>

          <div>
            <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0D2117] dark:text-white/90 mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-[#4B5E54] dark:text-white/65">
              {navLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="hover:text-[#0F764A] dark:hover:text-[#10B981] transition"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0D2117] dark:text-white/90 mb-3">
              Partner Portals
            </h4>
            <ul className="space-y-2 text-xs text-[#4B5E54] dark:text-white/65">
              <li>
                <Link to="/login" className="hover:text-[#0F764A] dark:hover:text-[#10B981] transition">
                  Partner Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-[#0F764A] dark:hover:text-[#10B981] transition"
                >
                  Register Commercial Shop
                </Link>
              </li>
              <li>
                <Link
                  to="/customer"
                  className="hover:text-[#0F764A] dark:hover:text-[#10B981] transition"
                >
                  Commercial Shop Portal
                </Link>
              </li>
              <li>
                <Link
                  to="/shareholder"
                  className="hover:text-[#0F764A] dark:hover:text-[#10B981] transition"
                >
                  Stakeholder Equity Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-heading text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0D2117] dark:text-white/90">
              Operations &amp; Dispatch
            </h4>
            <ul className="space-y-2.5 text-xs text-[#4B5E54] dark:text-white/65">
              <li className="flex items-start gap-2">
                <MapPin
                  className="w-3.5 h-3.5 text-[#0F764A] dark:text-[#10B981] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
                <div className="space-y-1">
                  <div>{farmAddress}</div>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F764A] dark:text-[#10B981] hover:underline"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-3 h-3" strokeWidth={1.75} />
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2">
                <Phone
                  className="w-3.5 h-3.5 text-[#10B981] shrink-0"
                  strokeWidth={1.75}
                />
                <a
                  href={`tel:${contactPhone}`}
                  className="hover:text-[#0F764A] dark:hover:text-white tabular-nums"
                >
                  {contactPhone}
                </a>
              </li>
            </ul>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 dark:bg-[#10B981]/15 dark:border-[#10B981]/30 px-3 py-1 text-[11px] font-semibold text-[#0F764A] dark:text-[#10B981]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
              </span>
              Daily Fleet Dispatch: Active
            </div>
          </div>
        </div>

        <div className="border-t border-[#DCE6E0] dark:border-[#1E3529] py-4 px-4 text-center text-xs text-[#4B5E54] dark:text-white/55">
          &copy; {new Date().getFullYear()} {companyName} &bull; Matale &amp; Wilgamuwa, Central
          Province, Sri Lanka
        </div>
      </footer>
    </div>
  );
}
