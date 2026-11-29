import {
  useState,
  useRef,
  useEffect,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useAuth } from './AuthContext';
import { ApiError } from '@/lib/apiClient';

const ROLE_OPTIONS = [
  {
    label: 'Super Admin',
    email: 'admin@baust-demo.edu.bd',
    icon: 'admin_panel_settings',
  },
  {
    label: 'Medical Admin',
    email: 'e.vance@baust-demo.edu.bd',
    icon: 'verified_user',
  },
  {
    label: 'Doctor',
    email: 't.hasan@baust-demo.edu.bd',
    icon: 'stethoscope',
  },
  {
    label: 'Nurse',
    email: 'f.yasmin@baust-demo.edu.bd',
    icon: 'clinical_notes',
  },
  {
    label: 'Dispatcher',
    email: 'dispatch@baust-demo.edu.bd',
    icon: 'local_shipping',
  },
  {
    label: 'Volunteer',
    email: 'volunteer@baust-demo.edu.bd',
    icon: 'volunteer_activism',
  },
];

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('admin@baust-demo.edu.bd');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberTerminal, setRememberTerminal] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);

  const prefersReducedMotion = useReducedMotion();

  const selectedRoleIndex = ROLE_OPTIONS.findIndex(
    (r) => r.email.toLowerCase() === identifier.toLowerCase()
  );
  const selectedRole =
    selectedRoleIndex >= 0 ? ROLE_OPTIONS[selectedRoleIndex] : null;

  const handleRoleSelect = (email: string) => {
    if (!email) return;
    setIdentifier(email);
    setPassword('');
    setError(null);
  };

  const handleSelectOption = (role: (typeof ROLE_OPTIONS)[number]) => {
    handleRoleSelect(role.email);
    setIsDropdownOpen(false);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: Event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  // Scroll active option into view when navigating via keyboard
  useEffect(() => {
    if (isDropdownOpen && highlightedIndex >= 0 && listboxRef.current) {
      const activeOption = listboxRef.current.children[
        highlightedIndex
      ] as HTMLElement;
      if (activeOption) {
        activeOption.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex, isDropdownOpen]);

  const handleDropdownKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isDropdownOpen) {
        setIsDropdownOpen(true);
        setHighlightedIndex(selectedRoleIndex >= 0 ? selectedRoleIndex : 0);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % ROLE_OPTIONS.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isDropdownOpen) {
        setIsDropdownOpen(true);
        setHighlightedIndex(
          selectedRoleIndex >= 0 ? selectedRoleIndex : ROLE_OPTIONS.length - 1
        );
      } else {
        setHighlightedIndex((prev) =>
          prev <= 0 ? ROLE_OPTIONS.length - 1 : prev - 1
        );
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (isDropdownOpen && highlightedIndex >= 0) {
        handleSelectOption(ROLE_OPTIONS[highlightedIndex]);
      } else {
        setIsDropdownOpen((prev) => !prev);
        setHighlightedIndex(selectedRoleIndex >= 0 ? selectedRoleIndex : 0);
      }
    } else if (e.key === 'Escape') {
      if (isDropdownOpen) {
        e.preventDefault();
        setIsDropdownOpen(false);
      }
    } else if (e.key === 'Tab') {
      setIsDropdownOpen(false);
    }
  };

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(identifier, password, rememberTerminal);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to MEDIJIGS server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0b0a08] text-[#f6f3ec] overflow-hidden flex flex-col justify-between selection:bg-[#f5b544]/25 selection:text-[#f6f3ec] font-sans">
      {/* Single Soft Amber Radial Glow Behind Mid-Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(62% 54% at 46% 44%, rgba(245, 181, 68, 0.15) 0%, rgba(245, 181, 68, 0.06) 32%, rgba(11, 10, 8, 0) 64%)',
        }}
      />

      {/* Faint 4px Film-Grain Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(246, 243, 236, 0.055) 0.75px, transparent 0.75px)',
          backgroundSize: '4px 4px',
        }}
      />

      {/* Top Center: Floating Translucent Pill Nav */}
      <header className="relative z-20 w-full px-4 sm:px-6 pt-5 sm:pt-7 flex justify-center">
        <div
          className="w-full max-w-[960px] rounded-full px-4 sm:px-5 py-2.5 flex items-center justify-between gap-4 backdrop-blur-xl"
          style={{
            backgroundColor: 'rgba(20, 18, 16, 0.62)',
            border: '1px solid rgba(246, 243, 236, 0.085)',
            boxShadow:
              'inset 0 1px 0 rgba(246, 243, 236, 0.08), 0 12px 32px -12px rgba(0, 0, 0, 0.65)',
          }}
        >
          {/* Left: MEDIJIGS Cartoon Logo + Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src="/medijigs-logo.jpg"
              alt="MEDIJIGS Logo"
              className="w-7 h-7 rounded-[8px] object-cover ring-1 ring-[#f5b544]/50 shrink-0"
            />
            <span className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#f6f3ec]">
              MEDIJIGS
            </span>
          </div>

          {/* Center: Quiet System Subtitle (Desktop) */}
          <div className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[#8d887c]">
            <span>Medical &amp; Resource Management System For Any Event</span>
          </div>

          {/* Right: Live Amber Indicator Pill */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-medium text-[#f5b544] border border-[#f5b544]/45">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#f5b544]"
                style={{ boxShadow: '0 0 8px rgba(245, 181, 68, 0.85)' }}
              />
              <span>Live System</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Asymmetric Two-Column Split */}
      <main className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-14 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT COLUMN: Kicker, Bold Two-Line Headline, Subtitle, Quiet Feature Chips */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 xl:col-span-7 flex flex-col items-start"
          >
            {/* Amber Kicker */}
            <div className="inline-flex items-center gap-2.5 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f5b544]" />
              <span className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#f5b544]">
                EVENT MEDICAL HELPER &middot; v1.0 LIVE
              </span>
            </div>

            {/* Two-Line High-Contrast Headline */}
            <h1 className="text-[36px] sm:text-[48px] xl:text-[58px] font-semibold tracking-[-0.025em] leading-[1.06] text-[#f6f3ec] max-w-[620px]">
              Fast medical care
              <br />
              for every event.
            </h1>

            {/* Quiet Muted Subtitle */}
            <p className="mt-5 text-[16px] sm:text-[18px] font-normal leading-[1.55] text-[#8d887c] max-w-[540px]">
              Manage doctors, nurses, patients, medicines, and ambulances from one simple, easy-to-use place.
            </p>

            {/* Quiet Neutral Feature Pills */}
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              {['6 Staff Roles', 'Emergency Alerts', 'Medicine Stock', 'Ambulance Tracking'].map(
                (feature) => (
                  <span
                    key={feature}
                    className="px-3.5 py-1.5 rounded-full bg-[#141210] border border-[#f6f3ec]/[0.08] text-[12.5px] font-medium text-[#8d887c]"
                  >
                    {feature}
                  </span>
                )
              )}
            </div>
          </motion.div>

          {/* RIGHT COLUMN: Signature Floating Dark Login Panel (#141210) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 xl:col-span-5 lg:-mt-4 w-full"
          >
            <div
              className="w-full rounded-[16px] bg-[#141210] overflow-hidden"
              style={{
                border: '1px solid rgba(246, 243, 236, 0.085)',
                boxShadow:
                  'inset 0 1px 0 rgba(246, 243, 236, 0.09), 0 28px 64px -16px rgba(0, 0, 0, 0.78), 0 10px 24px -8px rgba(0, 0, 0, 0.55)',
              }}
            >
              {/* Top Window Bar */}
              <div className="px-4 py-3 border-b border-[#f6f3ec]/[0.07] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f6f3ec]/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f6f3ec]/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f6f3ec]/15" />
                </div>

                <div className="px-2.5 py-1 rounded-[6px] bg-[#0b0a08] border border-[#f6f3ec]/[0.07] text-[11.5px] text-[#8d887c] truncate">
                  medijigs / staff-login
                </div>

                <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#f5b544] shrink-0">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#f5b544]"
                    style={{ boxShadow: '0 0 8px rgba(245, 181, 68, 0.85)' }}
                  />
                  <span>live</span>
                </div>
              </div>

              {/* Panel Body */}
              <div className="p-5 sm:p-6 flex flex-col gap-4">
                <div>
                  <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#f6f3ec]">
                    Sign in to MEDIJIGS
                  </h2>
                  <p className="text-[13px] text-[#8d887c] mt-0.5">
                    Choose your role and enter your password to continue.
                  </p>
                </div>

                {/* Role Selector Dropdown */}
                <div ref={dropdownRef} className="relative flex flex-col gap-1.5 w-full">
                  <label
                    id="role-selector-label"
                    htmlFor="role-selector"
                    className="text-[11px] text-[#8d887c] uppercase tracking-[0.12em] font-semibold"
                  >
                    Select a Role
                  </label>

                  <button
                    type="button"
                    id="role-selector"
                    role="combobox"
                    aria-haspopup="listbox"
                    aria-expanded={isDropdownOpen}
                    aria-controls="role-listbox"
                    aria-labelledby="role-selector-label"
                    aria-activedescendant={
                      isDropdownOpen && highlightedIndex >= 0
                        ? `role-option-${highlightedIndex}`
                        : undefined
                    }
                    onClick={() => {
                      const nextState = !isDropdownOpen;
                      setIsDropdownOpen(nextState);
                      if (nextState) {
                        setHighlightedIndex(
                          selectedRoleIndex >= 0 ? selectedRoleIndex : 0
                        );
                      }
                    }}
                    onKeyDown={handleDropdownKeyDown}
                    className={`w-full h-[42px] px-3.5 rounded-[10px] flex items-center justify-between text-left transition-all duration-150 outline-none select-none ${
                      isDropdownOpen
                        ? 'bg-[#0b0a08] border border-[#f5b544]/60 ring-2 ring-[#f5b544]/15'
                        : 'bg-[#0b0a08] border border-[#f6f3ec]/[0.09] hover:border-[#f6f3ec]/20 focus-visible:border-[#f5b544]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span
                        aria-hidden="true"
                        className={`material-symbols-outlined text-[17px] shrink-0 ${
                          selectedRole ? 'text-[#f5b544]' : 'text-[#8d887c]'
                        }`}
                      >
                        {selectedRole ? selectedRole.icon : 'manage_accounts'}
                      </span>
                      <span
                        className={`text-[14px] truncate ${
                          selectedRole
                            ? 'text-[#f6f3ec] font-medium'
                            : 'text-[#8d887c]'
                        }`}
                      >
                        {selectedRole ? selectedRole.label : 'Choose your role'}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`material-symbols-outlined text-[18px] text-[#8d887c] shrink-0 transition-transform duration-200 ${
                        isDropdownOpen ? 'rotate-180 text-[#f5b544]' : ''
                      }`}
                    >
                      expand_more
                    </span>
                  </button>

                  {/* Animated Dropdown Menu */}
                  <AnimatePresence>
                    {isDropdownOpen && (
                      <motion.ul
                        ref={listboxRef}
                        id="role-listbox"
                        role="listbox"
                        aria-labelledby="role-selector-label"
                        initial={{ opacity: 0, y: -4, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.98 }}
                        transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute top-full left-0 right-0 mt-1.5 z-50 p-1 rounded-[12px] bg-[#141210] border border-[#f6f3ec]/15 shadow-[0_18px_40px_rgba(0,0,0,0.8)] max-h-[224px] overflow-y-auto outline-none space-y-0.5"
                      >
                        {ROLE_OPTIONS.map((profile, idx) => {
                          const isSelected = selectedRole?.email === profile.email;
                          const isHighlighted = highlightedIndex === idx;

                          return (
                            <li
                              key={profile.email}
                              id={`role-option-${idx}`}
                              role="option"
                              aria-selected={isSelected}
                              onMouseEnter={() => setHighlightedIndex(idx)}
                              onClick={() => handleSelectOption(profile)}
                              className={`flex items-center justify-between px-3 py-2 rounded-[8px] cursor-pointer text-[13.5px] transition-colors duration-100 select-none ${
                                isSelected
                                  ? 'bg-[#f5b544]/12 text-[#f6f3ec] font-medium'
                                  : isHighlighted
                                  ? 'bg-[#f6f3ec]/[0.07] text-[#f6f3ec]'
                                  : 'text-[#8d887c] hover:bg-[#f6f3ec]/[0.05] hover:text-[#f6f3ec]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                <span
                                  aria-hidden="true"
                                  className={`material-symbols-outlined text-[16px] shrink-0 ${
                                    isSelected ? 'text-[#f5b544]' : 'text-[#8d887c]'
                                  }`}
                                >
                                  {profile.icon}
                                </span>
                                <span className="truncate">{profile.label}</span>
                              </div>
                              {isSelected && (
                                <span
                                  aria-hidden="true"
                                  className="material-symbols-outlined text-[16px] text-[#f5b544] shrink-0 ml-2"
                                >
                                  check
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>

                {/* Error Message Banner */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-[10px] bg-[#0b0a08] border border-[#f5b544]/40 text-[#f6f3ec] text-[12.5px] flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#f5b544] shrink-0">
                      error
                    </span>
                    <span>{error}</span>
                  </motion.div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                  {/* Email or Staff ID */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="med-id"
                      className="text-[11px] text-[#8d887c] uppercase tracking-[0.12em] font-semibold"
                    >
                      Email or Staff ID
                    </label>
                    <div className="relative flex items-center rounded-[10px] bg-[#0b0a08] border border-[#f6f3ec]/[0.09] hover:border-[#f6f3ec]/20 focus-within:border-[#f5b544]/60 focus-within:ring-2 focus-within:ring-[#f5b544]/15 transition-all">
                      <span className="absolute left-3 material-symbols-outlined text-[16px] text-[#8d887c] pointer-events-none">
                        badge
                      </span>
                      <input
                        id="med-id"
                        type="text"
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="admin@baust-demo.edu.bd"
                        className="w-full !bg-transparent !border-0 !shadow-none text-[#f6f3ec] text-[13.5px] pl-9 pr-3 py-2.5 rounded-[10px] outline-none placeholder:text-[#8d887c]/55"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="security-pin"
                      className="text-[11px] text-[#8d887c] uppercase tracking-[0.12em] font-semibold"
                    >
                      Password
                    </label>
                    <div className="relative flex items-center rounded-[10px] bg-[#0b0a08] border border-[#f6f3ec]/[0.09] hover:border-[#f6f3ec]/20 focus-within:border-[#f5b544]/60 focus-within:ring-2 focus-within:ring-[#f5b544]/15 transition-all">
                      <span className="absolute left-3 material-symbols-outlined text-[16px] text-[#8d887c] pointer-events-none">
                        key
                      </span>
                      <input
                        id="security-pin"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password for selected role"
                        autoComplete="current-password"
                        className="w-full !bg-transparent !border-0 !shadow-none text-[#f6f3ec] text-[13.5px] pl-9 pr-10 py-2.5 rounded-[10px] outline-none placeholder:text-[#8d887c]/55"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 p-1 text-[#8d887c] hover:text-[#f6f3ec] transition-colors cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Keep Logged In + Safe Login Pill */}
                  <div className="flex items-center justify-between pt-0.5">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberTerminal}
                        onChange={(e) => setRememberTerminal(e.target.checked)}
                        className="w-3.5 h-3.5 rounded accent-[#f5b544] cursor-pointer"
                      />
                      <span className="text-[12px] text-[#8d887c]">
                        Keep me logged in (12 hours)
                      </span>
                    </label>
                    <span className="text-[10px] font-semibold tracking-wider text-[#8d887c] bg-[#0b0a08] border border-[#f6f3ec]/10 px-2.5 py-0.5 rounded-full">
                      SAFE LOGIN
                    </span>
                  </div>

                  {/* Primary Solid Amber Pill CTA */}
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={prefersReducedMotion ? {} : { y: -1 }}
                    whileTap={prefersReducedMotion ? {} : { y: 0 }}
                    className="w-full py-3 px-5 rounded-full bg-[#f5b544] hover:bg-[#f8be56] text-[#0b0a08] font-semibold text-[14.5px] tracking-[-0.01em] mt-1.5 flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                    style={{
                      boxShadow:
                        '0 4px 14px rgba(245, 181, 68, 0.25), inset 0 1px 0 rgba(255, 245, 220, 0.45)',
                    }}
                  >
                    <span>{submitting ? 'Logging In...' : 'Log In'}</span>
                    <span
                      className="material-symbols-outlined text-[16px]"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </motion.button>
                </form>

                {/* Inset #0b0a08 Status Strip + Right-Edge-Snapped Amber SVG Sparkline */}
                <div className="mt-1 rounded-[12px] bg-[#0b0a08] border border-[#f6f3ec]/[0.07] px-4 py-2.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-5">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-[#8d887c]">
                        Status
                      </div>
                      <div className="text-[13.5px] font-medium text-[#f6f3ec] mt-0.5">
                        Online
                      </div>
                    </div>
                    <div className="h-6 w-[1px] bg-[#f6f3ec]/[0.08]" />
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-[#8d887c]">
                        Access
                      </div>
                      <div className="text-[13.5px] font-medium text-[#f6f3ec] mt-0.5">
                        6 Roles
                      </div>
                    </div>
                  </div>

                  {/* Tiny 96x28 Amber SVG Sparkline snapped to right edge */}
                  <svg
                    width="96"
                    height="28"
                    viewBox="0 0 96 28"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0 overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id="medijigsAmberSpark"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#f5b544" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#f5b544" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 21 C10 20, 16 15, 26 16 C36 17, 42 11, 52 13 C62 15, 70 8, 80 9 C86 9.5, 90 6.5, 94 6.5 L94 28 L0 28 Z"
                      fill="url(#medijigsAmberSpark)"
                    />
                    <path
                      d="M0 21 C10 20, 16 15, 26 16 C36 17, 42 11, 52 13 C62 15, 70 8, 80 9 C86 9.5, 90 6.5, 94 6.5"
                      stroke="#f5b544"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                    <circle cx="94" cy="6.5" r="2" fill="#f5b544" />
                  </svg>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Bottom Quiet Footer Strip */}
      <footer className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 pb-7 pt-2">
        <div className="flex flex-col items-center gap-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8d887c]">
            Built for any event
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 sm:gap-x-12 gap-y-2 opacity-40 text-[#f6f3ec] text-[13px] font-semibold tracking-[0.12em]">
            <span>CAMPUS FESTS</span>
            <span>SPORTS EVENTS</span>
            <span>CONCERTS</span>
            <span>CONFERENCES</span>
            <span>PUBLIC GATHERINGS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
