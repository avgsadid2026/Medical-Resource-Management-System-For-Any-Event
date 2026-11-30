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
    password: 'Admin@Medijigs#2026',
    icon: 'admin_panel_settings',
  },
  {
    label: 'Doctor',
    email: 't.hasan@baust-demo.edu.bd',
    password: 'Doctor@Medijigs#2026',
    icon: 'stethoscope',
  },
  {
    label: 'Nurse',
    email: 'f.yasmin@baust-demo.edu.bd',
    password: 'Nurse@Medijigs#2026',
    icon: 'clinical_notes',
  },
  {
    label: 'Support Staff',
    email: 'dispatch@baust-demo.edu.bd',
    password: 'Dispatch@Medijigs#2026',
    icon: 'local_shipping',
  },
  {
    label: 'Volunteer',
    email: 'volunteer@baust-demo.edu.bd',
    password: 'Volunteer@Medijigs#2026',
    icon: 'volunteer_activism',
  },
];

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState(ROLE_OPTIONS[0].email);
  const [password, setPassword] = useState(ROLE_OPTIONS[0].password);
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
    const matched = ROLE_OPTIONS.find(
      (r) => r.email.toLowerCase() === email.toLowerCase()
    );
    setIdentifier(email);
    setPassword(matched?.password ?? '');
    setError(null);
  };

  const handleSelectOption = (role: (typeof ROLE_OPTIONS)[number]) => {
    handleRoleSelect(role.email);
    setIsDropdownOpen(false);
  };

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
    <div className="relative min-h-screen w-full bg-[#0b0a08] text-[#f6f3ec] overflow-hidden flex items-center justify-center px-4 py-8 selection:bg-[#f5b544]/25 selection:text-[#f6f3ec] font-sans">
      {/* Soft Amber Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(56% 48% at 50% 42%, rgba(245, 181, 68, 0.14) 0%, rgba(245, 181, 68, 0.05) 34%, rgba(11, 10, 8, 0) 68%)',
        }}
      />

      {/* Subtle Film-Grain Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(246, 243, 236, 0.05) 0.75px, transparent 0.75px)',
          backgroundSize: '4px 4px',
        }}
      />

      {/* Centered Clean Login Card */}
      <motion.main
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[420px]"
      >
        <div
          className="w-full rounded-[18px] bg-[#141210] p-6 sm:p-7 flex flex-col gap-5"
          style={{
            border: '1px solid rgba(246, 243, 236, 0.085)',
            boxShadow:
              'inset 0 1px 0 rgba(246, 243, 236, 0.09), 0 28px 64px -16px rgba(0, 0, 0, 0.78)',
          }}
        >
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center gap-2.5">
            <img
              src="/medijigs-logo.jpg"
              alt="MEDIJIGS Logo"
              className="w-12 h-12 rounded-[14px] object-cover ring-1 ring-[#f5b544]/50 shadow-md"
            />
            <div>
              <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#f6f3ec]">
                MEDIJIGS
              </h1>
              <p className="text-[13px] text-[#8d887c] mt-0.5">
                Event Medical &amp; Resource System
              </p>
            </div>
          </div>

          {/* Role Selector Dropdown */}
          <div ref={dropdownRef} className="relative flex flex-col gap-1.5 w-full">
            <label
              id="role-selector-label"
              htmlFor="role-selector"
              className="text-[11px] text-[#8d887c] uppercase tracking-[0.12em] font-semibold"
            >
              Role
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

          {/* Error Message */}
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
            {/* Email or ID */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="med-id"
                className="text-[11px] text-[#8d887c] uppercase tracking-[0.12em] font-semibold"
              >
                Email or ID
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
                  placeholder="Enter your email"
                  className="emrms-dark-login-input w-full text-[13.5px] pl-9 pr-3 py-2.5 rounded-[10px] outline-none placeholder:text-[#8d887c]/55"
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
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="emrms-dark-login-input w-full text-[13.5px] pl-9 pr-10 py-2.5 rounded-[10px] outline-none placeholder:text-[#8d887c]/55"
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

            {/* Keep Me Logged In */}
            <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
              <input
                type="checkbox"
                checked={rememberTerminal}
                onChange={(e) => setRememberTerminal(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-[#f5b544] cursor-pointer"
              />
              <span className="text-[12.5px] text-[#8d887c]">
                Keep me logged in
              </span>
            </label>

            {/* Primary Amber Log In Button */}
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={prefersReducedMotion ? {} : { y: -1 }}
              whileTap={prefersReducedMotion ? {} : { y: 0 }}
              className="w-full py-3 px-5 rounded-full bg-[#f5b544] hover:bg-[#f8be56] text-[#0b0a08] font-semibold text-[14.5px] tracking-[-0.01em] mt-1 flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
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
        </div>
      </motion.main>
    </div>
  );
}
