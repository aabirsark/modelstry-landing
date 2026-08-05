"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Sparkles, ChevronDown, CheckCircle2, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

import { submitWaitlistRegistration } from '@/lib/firebase';

const US_STATES = [
  'California', 'New York', 'Texas', 'Florida', 'Illinois', 
  'Pennsylvania', 'Ohio', 'Georgia', 'North Carolina', 'Michigan'
]; // Shortened list for demo, ideally 50 states.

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
    phone: '',
    state: '',
    instagram: '',
    hearAbout: ''
  });
  
  const [isStateDropdownOpen, setIsStateDropdownOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

    setErrorMessage(null);
    setStatus('loading');
    
    try {
      await submitWaitlistRegistration(formData);
      setStatus('success');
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

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (status === 'success') {
      timeout = setTimeout(() => {
        router.push('/');
      }, 3000);
    }
    return () => clearTimeout(timeout);
  }, [status, router]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-white/30 text-white">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.02] rounded-full blur-[120px] pointer-events-none" />

      {/* Back Button */}
      <button 
        onClick={() => router.push('/')}
        className="absolute top-8 left-8 flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors group z-20"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Home
      </button>

      {/* Main Container */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="text-2xl font-black tracking-tighter text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-white" />
            Modelstry
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-400" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-3">You're on the list!</h2>
                <p className="text-gray-400">Keep an eye on your inbox. We'll notify you when Modelstry launches in your area.</p>
                <p className="text-sm text-gray-500 mt-8 animate-pulse">Redirecting back home...</p>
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
                <div className="text-center mb-4">
                  <h1 className="text-2xl font-bold text-white mb-1">Claim Your Spot</h1>
                  <p className="text-gray-400 text-xs">Join the exclusive network of top creatives.</p>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5 shadow-lg"
                  >
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span className="font-medium leading-relaxed">{errorMessage}</span>
                  </motion.div>
                )}

                {/* Floating Label Input - Full Name */}
                <div className="relative group">
                  <input 
                    type="text" 
                    id="fullName"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    className="block w-full h-12 px-4 pt-4 pb-1 text-sm text-white bg-white/5 border border-white/10 rounded-xl appearance-none focus:outline-none focus:ring-1 focus:ring-white/30 focus:border-transparent focus:bg-white/10 transition-all peer"
                    placeholder=" "
                  />
                  <label 
                    htmlFor="fullName"
                    className="absolute text-sm text-gray-400 duration-300 transform -translate-y-2.5 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-2.5 peer-focus:text-white"
                  >
                    Full Name
                  </label>
                </div>

                {/* Grid for Phone and State */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Phone Input */}
                  <div className="relative group">
                    <input 
                      type="tel" 
                      id="phone"
                      required
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      className="block w-full h-12 px-4 pt-4 pb-1 text-sm text-white bg-white/5 border border-white/10 rounded-xl appearance-none focus:outline-none focus:ring-1 focus:ring-white/30 focus:border-transparent focus:bg-white/10 transition-all peer"
                      placeholder=" "
                    />
                    <label 
                      htmlFor="phone"
                      className="absolute text-sm text-gray-400 duration-300 transform -translate-y-2.5 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-2.5 peer-focus:text-white"
                    >
                      Phone Number
                    </label>
                  </div>

                  {/* Custom State Dropdown */}
                  <div className="relative">
                    <div 
                      className={clsx(
                        "block w-full h-12 px-4 flex items-center justify-between text-sm text-white bg-white/5 border rounded-xl cursor-pointer transition-all",
                        isStateDropdownOpen ? "border-white/30 ring-1 ring-white/30 bg-white/10" : "border-white/10 hover:bg-white/10"
                      )}
                      onClick={() => setIsStateDropdownOpen(!isStateDropdownOpen)}
                    >
                      <span className={formData.state ? "text-white" : "text-gray-400"}>
                        {formData.state || "Select State"}
                      </span>
                      <motion.div animate={{ rotate: isStateDropdownOpen ? 180 : 0 }}>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      </motion.div>
                    </div>
                    
                    <AnimatePresence>
                      {isStateDropdownOpen && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute top-full left-0 right-0 mt-2 bg-[#1A1A1E] border border-white/10 rounded-xl shadow-2xl z-30 max-h-48 overflow-y-auto overflow-hidden custom-scrollbar"
                        >
                          {US_STATES.map((state) => (
                            <div 
                              key={state}
                              className="px-4 py-3 hover:bg-white/10 cursor-pointer text-gray-300 hover:text-white transition-colors"
                              onClick={() => {
                                setFormData({...formData, state});
                                setIsStateDropdownOpen(false);
                              }}
                            >
                              {state}
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Floating Label Input - Instagram ID */}
                <div className="relative group">
                  <input 
                    type="text" 
                    id="instagram"
                    required
                    value={formData.instagram}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({...formData, instagram: val.startsWith('@') || val === '' ? val : '@' + val});
                    }}
                    className="block w-full h-12 px-4 pt-4 pb-1 text-sm text-white bg-white/5 border border-white/10 rounded-xl appearance-none focus:outline-none focus:ring-1 focus:ring-white/30 focus:border-transparent focus:bg-white/10 transition-all peer"
                    placeholder=" "
                  />
                  <label 
                    htmlFor="instagram"
                    className="absolute text-sm text-gray-400 duration-300 transform -translate-y-2.5 scale-75 top-4 z-10 origin-[0] left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-2.5 peer-focus:text-white"
                  >
                    Instagram Handle
                  </label>
                </div>

                {/* Custom Pills */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-3">How did you hear about us?</label>
                  <div className="flex flex-wrap gap-2">
                    {HEAR_ABOUT_OPTIONS.map((option) => {
                      const isSelected = formData.hearAbout === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setFormData({...formData, hearAbout: option})}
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
                    className="w-full h-12 bg-white text-black text-sm font-medium rounded-full hover:bg-gray-200 hover:scale-[0.98] transition-all flex items-center justify-center disabled:bg-white/50 disabled:scale-100"
                  >
                    {status === 'loading' ? (
                      <Loader2 className="w-5 h-5 animate-spin text-black" />
                    ) : (
                      "Join the Waitlist"
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Legal Links */}
        <div className="mt-6 text-center text-xs text-gray-500 flex justify-center gap-4">
          <a href="/privacy" className="hover:text-gray-300 transition-colors underline underline-offset-4">Privacy Policy</a>
          <span>•</span>
          <a href="/terms" className="hover:text-gray-300 transition-colors underline underline-offset-4">Terms of Use</a>
          <span>•</span>
          <a href="/support" className="hover:text-gray-300 transition-colors underline underline-offset-4">Support</a>
        </div>
      </motion.div>
    </div>
  );
}
