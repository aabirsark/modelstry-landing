"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Sparkles, CheckCircle2, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

import { submitWaitlistRegistration } from '@/lib/firebase';
import { US_STATES } from '@/data/usStates';
import { SearchableSelect } from '@/components/SearchableSelect';

const APP_STORE_URL = 'https://apps.apple.com/us/app/modelstry/id6757433561';

const HEAR_ABOUT_OPTIONS = [
  'Friends / Word of Mouth',
  'Social Media Ad (Instagram/TikTok)',
  'Search Engine',
  'Creative Community / Forum',
  'Other'
];

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    state: '',
    city: '',
    instagram: '',
    hearAbout: ''
  });

  const [cities, setCities] = useState<string[]>([]);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const citiesCacheRef = useRef<Record<string, string[]>>({});
  const stateNames = useMemo(() => US_STATES.map((s) => s.name), []);
  const stateCodeByName = useMemo(
    () => new Map(US_STATES.map((s) => [s.name, s.code])),
    []
  );
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const completionSteps = useMemo(() => {
    const digits = formData.phone.replace(/\D/g, '');
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());
    const instagramValid = formData.instagram.replace(/^@/, '').trim().length > 0;
    return [
      { key: 'name', label: 'Name', done: formData.fullName.trim().length > 0 },
      { key: 'email', label: 'Email', done: emailValid },
      { key: 'phone', label: 'Phone', done: digits.length >= 10 },
      { key: 'state', label: 'State', done: formData.state.length > 0 },
      { key: 'city', label: 'City', done: formData.city.length > 0 },
      { key: 'instagram', label: 'Instagram', done: instagramValid },
      { key: 'hearAbout', label: 'Source', done: formData.hearAbout.length > 0 },
    ];
  }, [formData]);

  const completedCount = useMemo(
    () => completionSteps.filter((step) => step.done).length,
    [completionSteps]
  );
  const completionPercent = Math.round((completedCount / completionSteps.length) * 100);
  const progressMessage = useMemo(() => {
    if (completionPercent === 0) return "Let's get started";
    if (completionPercent < 40) return 'Nice start';
    if (completionPercent < 70) return 'Halfway there';
    if (completionPercent < 100) return 'Almost done';
    return 'All set — ready to launch!';
  }, [completionPercent]);

  // Lazy-load cities for the selected state
  useEffect(() => {
    if (!formData.state) {
      setCities([]);
      setIsLoadingCities(false);
      return;
    }

    const code = stateCodeByName.get(formData.state);
    if (!code) {
      setCities([]);
      return;
    }

    const cached = citiesCacheRef.current[code];
    if (cached) {
      setCities(cached);
      setIsLoadingCities(false);
      return;
    }

    let cancelled = false;
    setIsLoadingCities(true);
    setCities([]);

    fetch(`/data/us-cities/${code}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load cities for ${formData.state}`);
        return res.json() as Promise<string[]>;
      })
      .then((data) => {
        if (cancelled) return;
        citiesCacheRef.current[code] = data;
        setCities(data);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Error loading cities:', err);
        setCities([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCities(false);
      });

    return () => {
      cancelled = true;
    };
  }, [formData.state, stateCodeByName]);

  // Phone number formatter
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    let formatted = rawValue;
    if (rawValue.length > 0) {
      formatted = `(${rawValue.slice(0, 3)}`;
      if (rawValue.length > 3) {
        formatted += `) ${rawValue.slice(3, 6)}`;
      }
      if (rawValue.length > 6) {
        formatted += `-${rawValue.slice(6, 10)}`;
      }
    }
    setFormData({ ...formData, phone: formatted });
    if (errorMessage) setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'loading') return;

    if (!formData.state) {
      setErrorMessage("Please select your state.");
      return;
    }

    if (!formData.city) {
      setErrorMessage("Please select your city.");
      return;
    }

    setErrorMessage(null);
    setStatus('loading');

    try {
      await submitWaitlistRegistration(formData);
      setStatus('success');
      window.location.assign(APP_STORE_URL);
    } catch (err: any) {
      console.error("Firestore submission error:", err);
      setStatus('idle');
      if (err.message && (err.message.includes("already registered") || err.code === "PHONE_ALREADY_EXISTS")) {
        setErrorMessage("This phone number is already registered on the waitlist.");
      } else {
        setErrorMessage(err.message || "An error occurred while submitting your registration. Please try again.");
      }
    }
  };

  return (
    <div className={clsx('min-h-screen', 'bg-[#0a0a0a]', 'flex', 'flex-col', 'items-center', 'justify-center', 'p-4', 'relative', 'overflow-hidden', 'font-sans', 'selection:bg-white/30', 'text-white')}>
      {/* Subtle Background Glow */}
      <div className={clsx('absolute', 'top-1/2', 'left-1/2', '-translate-x-1/2', '-translate-y-1/2', 'w-[800px]', 'h-[800px]', 'bg-white/[0.02]', 'rounded-full', 'blur-[120px]', 'pointer-events-none')} />

      {/* Back Button */}
      <button
        onClick={() => router.push('/')}
        className={clsx('absolute', 'top-8', 'left-8', 'flex', 'items-center', 'gap-2', 'text-sm', 'font-medium', 'text-gray-400', 'hover:text-white', 'transition-colors', 'group', 'z-20')}
      >
        <ArrowLeft className={clsx('w-4', 'h-4', 'group-hover:-translate-x-1', 'transition-transform')} />
        Back to Home
      </button>

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={clsx('w-full', 'max-w-md', 'relative', 'z-10')}
      >
        {/* Logo */}
        <div className={clsx('flex', 'justify-center', 'mb-6')}>
          <div className={clsx('text-2xl', 'font-black', 'tracking-tighter', 'text-white', 'flex', 'items-center', 'gap-2')}>
            <Sparkles className={clsx('w-6', 'h-6', 'text-white')} />
            Modelstry
          </div>
        </div>

        {/* Form Card */}
        <div className={clsx('bg-white/[0.03]', 'backdrop-blur-xl', 'border', 'border-white/10', 'rounded-2xl', 'p-6', 'md:p-8', 'relative', 'overflow-hidden')}>
          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={clsx('flex', 'flex-col', 'items-center', 'justify-center', 'py-16', 'text-center')}
              >
                <div className={clsx('w-20', 'h-20', 'bg-green-500/20', 'rounded-full', 'flex', 'items-center', 'justify-center', 'mb-6')}>
                  <CheckCircle2 className={clsx('w-10', 'h-10', 'text-green-400')} />
                </div>
                <h2 className={clsx('text-3xl', 'font-bold', 'text-white', 'mb-3')}>You&apos;re on the list!</h2>
                <p className="text-gray-400">Keep an eye on your inbox. We&apos;ll notify you when Modelstry launches in your area.</p>
                <p className={clsx('text-sm', 'text-gray-500', 'mt-8', 'animate-pulse')}>Redirecting to the App Store...</p>
                <a
                  href={APP_STORE_URL}
                  className={clsx('mt-4', 'text-xs', 'text-white', 'underline', 'underline-offset-4', 'hover:text-gray-300', 'transition-colors')}
                >
                  Open App Store manually
                </a>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                <div className={clsx('text-center', 'mb-4')}>
                  <h1 className={clsx('text-2xl', 'font-bold', 'text-white', 'mb-1')}>Claim Your Spot</h1>
                  <p className={clsx('text-gray-400', 'text-xs')}>Join the exclusive network of top creatives.</p>
                </div>

                {/* Animated Pre-Registration Progress */}
                <div className={clsx('rounded-xl', 'bg-white/[0.03]', 'border', 'border-white/10', 'p-3.5', 'space-y-2.5')}>
                  <div className={clsx('flex', 'items-center', 'justify-between', 'text-[11px]')}>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={progressMessage}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className={clsx(
                          'font-medium',
                          completionPercent === 100 ? 'text-emerald-300' : 'text-gray-300'
                        )}
                      >
                        {progressMessage}
                      </motion.span>
                    </AnimatePresence>
                    <motion.span
                      key={completionPercent}
                      initial={{ scale: 0.85, opacity: 0.7 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      className={clsx(
                        'font-semibold',
                        'tabular-nums',
                        completionPercent === 100
                          ? 'text-emerald-300'
                          : 'text-white'
                      )}
                    >
                      {completionPercent}%
                    </motion.span>
                  </div>

                  {/* Gradient Progress Track */}
                  <div
                    role="progressbar"
                    aria-valuenow={completionPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Pre-registration completion"
                    className={clsx('relative', 'h-2', 'w-full', 'rounded-full', 'bg-white/10', 'overflow-hidden')}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${completionPercent}%` }}
                      transition={{ type: 'spring', stiffness: 160, damping: 24 }}
                      className={clsx(
                        'relative',
                        'h-full',
                        'rounded-full',
                        completionPercent === 100
                          ? 'bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.65)]'
                          : 'bg-gradient-to-r from-purple-500 via-pink-500 to-blue-400 shadow-[0_0_14px_rgba(236,72,153,0.5)]'
                      )}
                    >
                      {/* Shimmer sweep */}
                      {completionPercent > 0 && (
                        <motion.div
                          animate={{ x: ['-100%', '200%'] }}
                          transition={{
                            repeat: Infinity,
                            duration: 2,
                            ease: 'linear',
                            repeatDelay: 0.6,
                          }}
                          className={clsx('absolute', 'inset-y-0', 'w-1/2', 'bg-gradient-to-r', 'from-transparent', 'via-white/40', 'to-transparent')}
                        />
                      )}
                    </motion.div>
                  </div>

                  {/* Step Indicator Dots */}
                  <div className={clsx('flex', 'items-center', 'justify-between', 'px-0.5')}>
                    {completionSteps.map((step) => (
                      <div key={step.key} className={clsx('flex', 'flex-col', 'items-center', 'gap-1')} title={step.label}>
                        <motion.span
                          animate={
                            step.done
                              ? { scale: [1, 1.35, 1], opacity: 1 }
                              : { scale: 1, opacity: 0.4 }
                          }
                          transition={{ duration: 0.28 }}
                          className={clsx(
                            'h-1.5',
                            'w-1.5',
                            'rounded-full',
                            step.done
                              ? completionPercent === 100
                                ? 'bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.9)]'
                                : 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]'
                              : 'bg-white/25'
                          )}
                        />
                        <span
                          className={clsx(
                            'text-[9px]',
                            'leading-none',
                            'transition-colors',
                            step.done ? 'text-gray-200' : 'text-gray-500'
                          )}
                        >
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={clsx('p-3.5', 'rounded-xl', 'bg-red-500/15', 'border', 'border-red-500/30', 'text-red-300', 'text-xs', 'flex', 'items-start', 'gap-2.5', 'shadow-lg')}
                  >
                    <AlertCircle className={clsx('w-4', 'h-4', 'text-red-400', 'shrink-0', 'mt-0.5')} />
                    <span className={clsx('font-medium', 'leading-relaxed')}>{errorMessage}</span>
                  </motion.div>
                )}

                {/* Floating Label Input - Name */}
                <div className={clsx('relative', 'group')}>
                  <input
                    type="text"
                    id="fullName"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className={clsx('block', 'w-full', 'h-12', 'px-4', 'pt-4', 'pb-1', 'text-sm', 'text-white', 'bg-white/5', 'border', 'border-white/10', 'rounded-xl', 'appearance-none', 'focus:outline-none', 'focus:ring-1', 'focus:ring-white/30', 'focus:border-transparent', 'focus:bg-white/10', 'transition-all', 'peer')}
                    placeholder=" "
                  />
                  <label
                    htmlFor="fullName"
                    className={clsx('absolute', 'text-sm', 'text-gray-400', 'duration-300', 'transform', '-translate-y-2.5', 'scale-75', 'top-4', 'z-10', 'origin-[0]', 'left-4', 'peer-placeholder-shown:scale-100', 'peer-placeholder-shown:translate-y-0', 'peer-focus:scale-75', 'peer-focus:-translate-y-2.5', 'peer-focus:text-white')}
                  >
                    Name
                  </label>
                </div>

                {/* Floating Label Input - Email */}
                <div className={clsx('relative', 'group')}>
                  <input
                    type="email"
                    id="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className={clsx('block', 'w-full', 'h-12', 'px-4', 'pt-4', 'pb-1', 'text-sm', 'text-white', 'bg-white/5', 'border', 'border-white/10', 'rounded-xl', 'appearance-none', 'focus:outline-none', 'focus:ring-1', 'focus:ring-white/30', 'focus:border-transparent', 'focus:bg-white/10', 'transition-all', 'peer')}
                    placeholder=" "
                  />
                  <label
                    htmlFor="email"
                    className={clsx('absolute', 'text-sm', 'text-gray-400', 'duration-300', 'transform', '-translate-y-2.5', 'scale-75', 'top-4', 'z-10', 'origin-[0]', 'left-4', 'peer-placeholder-shown:scale-100', 'peer-placeholder-shown:translate-y-0', 'peer-focus:scale-75', 'peer-focus:-translate-y-2.5', 'peer-focus:text-white')}
                  >
                    Email
                  </label>
                </div>

                {/* Phone Input */}
                <div>
                  <div className={clsx('relative', 'group')}>
                    <input
                      type="tel"
                      id="phone"
                      required
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      className={clsx('block', 'w-full', 'h-12', 'px-4', 'pt-4', 'pb-1', 'text-sm', 'text-white', 'bg-white/5', 'border', 'border-white/10', 'rounded-xl', 'appearance-none', 'focus:outline-none', 'focus:ring-1', 'focus:ring-white/30', 'focus:border-transparent', 'focus:bg-white/10', 'transition-all', 'peer')}
                      placeholder=" "
                    />
                    <label
                      htmlFor="phone"
                      className={clsx('absolute', 'text-sm', 'text-gray-400', 'duration-300', 'transform', '-translate-y-2.5', 'scale-75', 'top-4', 'z-10', 'origin-[0]', 'left-4', 'peer-placeholder-shown:scale-100', 'peer-placeholder-shown:translate-y-0', 'peer-focus:scale-75', 'peer-focus:-translate-y-2.5', 'peer-focus:text-white')}
                    >
                      Phone Number
                    </label>
                  </div>
                  <p className={clsx('mt-1.5', 'px-1', 'text-[11px]', 'leading-relaxed', 'text-gray-400')}>
                    Phone number is used to notify you when Modelstry is launched to download in case you don&apos;t pre-download.
                  </p>
                </div>

                {/* Grid for State and City */}
                <div className={clsx('grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-4')}>
                  {/* Searchable State Dropdown */}
                  <SearchableSelect
                    id="state"
                    value={formData.state}
                    options={stateNames}
                    placeholder="Select State"
                    searchPlaceholder="Search state..."
                    emptyMessage="No matching state"
                    onChange={(selectedState) => {
                      setFormData((prev) => ({
                        ...prev,
                        state: selectedState,
                        city: prev.state === selectedState ? prev.city : ''
                      }));
                      if (errorMessage) setErrorMessage(null);
                    }}
                  />

                  {/* Searchable City Dropdown */}
                  <SearchableSelect
                    id="city"
                    value={formData.city}
                    options={cities}
                    placeholder={formData.state ? "Select City" : "Select State First"}
                    searchPlaceholder="Search city..."
                    emptyMessage="No matching city"
                    disabled={!formData.state}
                    isLoading={isLoadingCities}
                    onChange={(selectedCity) => {
                      setFormData((prev) => ({ ...prev, city: selectedCity }));
                      if (errorMessage) setErrorMessage(null);
                    }}
                  />
                </div>

                {/* Floating Label Input - Instagram ID */}
                <div className={clsx('relative', 'group')}>
                  <input
                    type="text"
                    id="instagram"
                    required
                    value={formData.instagram}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({ ...formData, instagram: val.startsWith('@') || val === '' ? val : '@' + val });
                    }}
                    className={clsx('block', 'w-full', 'h-12', 'px-4', 'pt-4', 'pb-1', 'text-sm', 'text-white', 'bg-white/5', 'border', 'border-white/10', 'rounded-xl', 'appearance-none', 'focus:outline-none', 'focus:ring-1', 'focus:ring-white/30', 'focus:border-transparent', 'focus:bg-white/10', 'transition-all', 'peer')}
                    placeholder=" "
                  />
                  <label
                    htmlFor="instagram"
                    className={clsx('absolute', 'text-sm', 'text-gray-400', 'duration-300', 'transform', '-translate-y-2.5', 'scale-75', 'top-4', 'z-10', 'origin-[0]', 'left-4', 'peer-placeholder-shown:scale-100', 'peer-placeholder-shown:translate-y-0', 'peer-focus:scale-75', 'peer-focus:-translate-y-2.5', 'peer-focus:text-white')}
                  >
                    Instagram Handle
                  </label>
                </div>

                {/* Custom Pills */}
                <div>
                  <label className={clsx('block', 'text-xs', 'font-medium', 'text-gray-400', 'mb-3')}>How did you hear about us?</label>
                  <div className={clsx('flex', 'flex-wrap', 'gap-2')}>
                    {HEAR_ABOUT_OPTIONS.map((option) => {
                      const isSelected = formData.hearAbout === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setFormData({ ...formData, hearAbout: option })}
                          className={clsx(
                            "px-3 py-1.5 text-xs rounded-full transition-all duration-300 border",
                            isSelected
                              ? "bg-white text-black border-white"
                              : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white"
                          )}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className={clsx('w-full', 'h-12', 'bg-white', 'text-black', 'text-sm', 'font-medium', 'rounded-full', 'hover:bg-gray-200', 'hover:scale-[0.98]', 'transition-all', 'flex', 'items-center', 'justify-center', 'disabled:bg-white/50', 'disabled:scale-100')}
                  >
                    {status === 'loading' ? (
                      <Loader2 className={clsx('w-5', 'h-5', 'animate-spin', 'text-black')} />
                    ) : (
                      "Join the Waitlist & Pre download"
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Legal Links */}
        <div className={clsx('mt-6', 'text-center', 'text-xs', 'text-gray-500', 'flex', 'justify-center', 'gap-4')}>
          <a href="/privacy" className={clsx('hover:text-gray-300', 'transition-colors', 'underline', 'underline-offset-4')}>Privacy Policy</a>
          <span>•</span>
          <a href="/terms" className={clsx('hover:text-gray-300', 'transition-colors', 'underline', 'underline-offset-4')}>Terms of Use</a>
          <span>•</span>
          <a href="/support" className={clsx('hover:text-gray-300', 'transition-colors', 'underline', 'underline-offset-4')}>Support</a>
        </div>
      </motion.div>
    </div>
  );
}
