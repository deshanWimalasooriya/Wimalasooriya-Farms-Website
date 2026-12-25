import { useId, useState } from 'react';
import {
  CreditCard,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Store,
  TrendingUp,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { mapAuthError } from '../utils/farmHelpers';

const inputCls =
  'w-full rounded-xl bg-white border border-[#DCE6E0] text-[#0D2117] placeholder:text-[#4B5E54]/65 focus:border-[#0F764A] focus:ring-2 focus:ring-[#0F764A]/15 dark:bg-[#0B140F] dark:border-[#1E3529] dark:text-white dark:placeholder:text-white/40 dark:focus:border-[#10B981] dark:focus:ring-[#10B981]/20 pl-10 pr-4 py-2.5 text-sm outline-none transition';

const smallInputCls =
  'w-full rounded-xl bg-white border border-[#DCE6E0] text-[#0D2117] placeholder:text-[#4B5E54]/65 focus:border-[#0F764A] dark:bg-[#0B140F] dark:border-[#1E3529] dark:text-white dark:placeholder:text-white/40 dark:focus:border-[#10B981] px-3 py-2 text-xs outline-none transition';

export default function AuthForm({ initialMode = 'signin', onSuccess, onModeChange }) {
  const { signIn, registerAccount, resetPassword, isFirebaseConfigured } = useAuth();
  const { showSuccess, showError } = useToast();
  const uidPrefix = useId();

  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup' | 'reset'
  const [accountType, setAccountType] = useState('customer'); // 'customer' | 'shareholder'
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    shopName: '',
    shopAddress: '',
    latitude: '',
    longitude: '',
    nic: '',
  });

  const update = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const switchMode = (next) => {
    setMode(next);
    onModeChange?.(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      showError('Firebase Web SDK keys are missing in .env.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'reset') {
        await resetPassword(form.email);
        showSuccess('Password reset email sent. Check your inbox.');
        switchMode('signin');
      } else if (mode === 'signin') {
        await signIn(form.email, form.password);
        showSuccess('Signed in successfully!');
        onSuccess?.();
      } else {
        if (form.password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        await registerAccount({ accountType, ...form });
        showSuccess(
          accountType === 'shareholder'
            ? 'Shareholder account created! Pending Admin verification.'
            : 'Commercial shop account created! Welcome to Wimalasooriya Farms.'
        );
        onSuccess?.();
      }
    } catch (err) {
      showError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {mode !== 'reset' && (
        <div className="grid grid-cols-2 rounded-xl bg-[#EEF5F1] border border-[#DCE6E0] dark:bg-[#0B140F] dark:border-[#1E3529] p-1">
          <button
            type="button"
            onClick={() => switchMode('signin')}
            className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#0F764A] text-white shadow-sm dark:bg-[#10B981] dark:text-[#04140B]'
                : 'text-[#4B5E54] dark:text-white/70 hover:text-[#0D2117] dark:hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              mode === 'signup'
                ? 'bg-[#0F764A] text-white shadow-sm dark:bg-[#10B981] dark:text-[#04140B]'
                : 'text-[#4B5E54] dark:text-white/70 hover:text-[#0D2117] dark:hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>
      )}

      {mode === 'signup' && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5E54] dark:text-white/55 mb-2">
            Account Type
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAccountType('customer')}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer ${
                accountType === 'customer'
                  ? 'border-[#0F764A] bg-[#ECFDF5] dark:border-[#10B981]/50 dark:bg-[#10B981]/15'
                  : 'border-[#DCE6E0] bg-white hover:bg-[#EEF5F1] dark:border-[#1E3529] dark:bg-white/[0.04] dark:hover:bg-white/[0.08]'
              }`}
            >
              <Store
                className={`w-5 h-5 shrink-0 ${
                  accountType === 'customer'
                    ? 'text-[#0F764A] dark:text-[#10B981]'
                    : 'text-[#4B5E54] dark:text-white/60'
                }`}
                strokeWidth={1.75}
              />
              <div>
                <div className="text-xs font-bold text-[#0D2117] dark:text-white">
                  Commercial Shop
                </div>
                <div className="text-[11px] text-[#4B5E54] dark:text-white/60">
                  Wholesale &amp; Rewards
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAccountType('shareholder')}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer ${
                accountType === 'shareholder'
                  ? 'border-[#0F764A] bg-[#ECFDF5] dark:border-[#10B981]/50 dark:bg-[#10B981]/15'
                  : 'border-[#DCE6E0] bg-white hover:bg-[#EEF5F1] dark:border-[#1E3529] dark:bg-white/[0.04] dark:hover:bg-white/[0.08]'
              }`}
            >
              <TrendingUp
                className={`w-5 h-5 shrink-0 ${
                  accountType === 'shareholder'
                    ? 'text-[#0F764A] dark:text-[#10B981]'
                    : 'text-[#4B5E54] dark:text-white/60'
                }`}
                strokeWidth={1.75}
              />
              <div>
                <div className="text-xs font-bold text-[#111827] dark:text-white">
                  Shareholder
                </div>
                <div className="text-[11px] text-[#525856] dark:text-white/60">
                  Equity Portal
                </div>
              </div>
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'signup' && (
          <>
            <div className="relative">
              <label htmlFor={`${uidPrefix}-name`} className="sr-only">
                Full Name
              </label>
              <User
                className="w-4 h-4 text-[#525856] dark:text-white/50 absolute left-3.5 top-3"
                strokeWidth={1.75}
              />
              <input
                id={`${uidPrefix}-name`}
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="relative">
              <label htmlFor={`${uidPrefix}-phone`} className="sr-only">
                Phone Number
              </label>
              <Phone
                className="w-4 h-4 text-[#525856] dark:text-white/50 absolute left-3.5 top-3"
                strokeWidth={1.75}
              />
              <input
                id={`${uidPrefix}-phone`}
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                placeholder="Phone Number *"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                className={inputCls}
              />
            </div>

            {accountType === 'customer' ? (
              <>
                <div className="relative">
                  <label htmlFor={`${uidPrefix}-shopName`} className="sr-only">
                    Shop or Business Name
                  </label>
                  <Store
                    className="w-4 h-4 text-[#525856] dark:text-white/50 absolute left-3.5 top-3"
                    strokeWidth={1.75}
                  />
                  <input
                    id={`${uidPrefix}-shopName`}
                    name="shopName"
                    type="text"
                    autoComplete="organization"
                    required
                    placeholder="Shop / Business Name *"
                    value={form.shopName}
                    onChange={(e) => update('shopName', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="relative">
                  <label htmlFor={`${uidPrefix}-shopAddress`} className="sr-only">
                    Delivery Address or Town
                  </label>
                  <MapPin
                    className="w-4 h-4 text-[#525856] dark:text-white/50 absolute left-3.5 top-3"
                    strokeWidth={1.75}
                  />
                  <input
                    id={`${uidPrefix}-shopAddress`}
                    name="shopAddress"
                    type="text"
                    autoComplete="street-address"
                    required
                    placeholder="Delivery Address / Town *"
                    value={form.shopAddress}
                    onChange={(e) => update('shopAddress', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor={`${uidPrefix}-lat`} className="sr-only">
                      Latitude
                    </label>
                    <input
                      id={`${uidPrefix}-lat`}
                      name="latitude"
                      type="number"
                      step="any"
                      placeholder="Latitude (optional)"
                      value={form.latitude}
                      onChange={(e) => update('latitude', e.target.value)}
                      className={smallInputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${uidPrefix}-lng`} className="sr-only">
                      Longitude
                    </label>
                    <input
                      id={`${uidPrefix}-lng`}
                      name="longitude"
                      type="number"
                      step="any"
                      placeholder="Longitude (optional)"
                      value={form.longitude}
                      onChange={(e) => update('longitude', e.target.value)}
                      className={smallInputCls}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="relative">
                <label htmlFor={`${uidPrefix}-nic`} className="sr-only">
                  National ID Number
                </label>
                <CreditCard
                  className="w-4 h-4 text-[#525856] dark:text-white/50 absolute left-3.5 top-3"
                  strokeWidth={1.75}
                />
                <input
                  id={`${uidPrefix}-nic`}
                  name="nic"
                  type="text"
                  placeholder="NIC / National ID (optional)"
                  value={form.nic}
                  onChange={(e) => update('nic', e.target.value)}
                  className={inputCls}
                />
              </div>
            )}
          </>
        )}

        <div className="relative">
          <label htmlFor={`${uidPrefix}-email`} className="sr-only">
            Email Address
          </label>
          <Mail
            className="w-4 h-4 text-[#525856] dark:text-white/50 absolute left-3.5 top-3"
            strokeWidth={1.75}
          />
          <input
            id={`${uidPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="Email Address *"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            className={inputCls}
          />
        </div>

        {mode !== 'reset' && (
          <div className="relative">
            <label htmlFor={`${uidPrefix}-password`} className="sr-only">
              Password
            </label>
            <Lock
              className="w-4 h-4 text-[#525856] dark:text-white/50 absolute left-3.5 top-3"
              strokeWidth={1.75}
            />
            <input
              id={`${uidPrefix}-password`}
              name="password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              minLength={6}
              placeholder="Password (min 6 chars) *"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              className={inputCls}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold py-2.5 text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === 'signin'
            ? 'Sign In'
            : mode === 'reset'
              ? 'Send Password Reset Email'
              : accountType === 'shareholder'
                ? 'Submit Shareholder Registration'
                : 'Register Shop Account'}
        </button>

        <div className="flex items-center justify-between text-xs pt-1">
          {mode === 'signin' ? (
            <button
              type="button"
              onClick={() => switchMode('reset')}
              className="text-[#0F764A] dark:text-[#10B981] font-medium hover:underline cursor-pointer"
            >
              Forgot Password?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="text-[#0F764A] dark:text-[#10B981] font-medium hover:underline cursor-pointer"
            >
              Back to Sign In
            </button>
          )}
          {mode === 'signup' && accountType === 'shareholder' && (
            <span className="text-[#4B5E54] dark:text-white/55">Requires Admin approval</span>
          )}
        </div>
      </form>
    </div>
  );
}
