"use client";

import React, { useState, useEffect } from 'react';
import { motion, useScroll, AnimatePresence } from 'framer-motion';
import { Sparkles, Menu, X } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import clsx from 'clsx';
import Link from 'next/link';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    return scrollY.on("change", (latest) => {
      if (latest > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    });
  }, [scrollY]);

  const navLinks = [
    { name: 'App Preview', href: '/#promo' },
    { name: 'Features', href: '/#features' },
    { name: 'How it Works', href: '/#discovery' },
    { name: 'FAQ', href: '/#faq' },
    // { name: 'Support', href: '/support' },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
        className={clsx(
          'fixed z-50 transition-all duration-500 ease-in-out flex items-center justify-between',
          isScrolled
            ? 'top-0 left-0 right-0 px-6 py-4 bg-black/70 backdrop-blur-md border-b border-white/10 rounded-none'
            : 'top-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-[90%] max-w-6xl px-6 py-4 bg-black/40 backdrop-blur-md border border-white/10 rounded-full'
        )}
      >
        <Link href="/" className={clsx('text-2xl', 'font-black', 'tracking-tighter', 'text-white', 'flex', 'items-center', 'gap-2', 'z-50', 'hover:opacity-90', 'transition-opacity')}>
          <Sparkles className={clsx('w-6', 'h-6', 'text-purple-500')} />
          Modelstry
        </Link>

        <div className={clsx('hidden', 'md:flex', 'items-center', 'gap-8')}>
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={clsx(
                  'relative', 'group', 'text-sm', 'font-medium', 'transition-colors',
                  isActive ? 'text-purple-400' : 'text-gray-300 hover:text-white'
                )}
              >
                {link.name}
                <span className={clsx(
                  'absolute', 'left-0', 'right-0', 'bottom-[-4px]', 'h-[2px]', 'bg-purple-500', 'origin-left', 'transition-transform', 'duration-300', 'ease-out',
                  isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                )} />
              </Link>
            );
          })}
        </div>

        <div className={clsx('hidden', 'md:flex', 'items-center', 'gap-4')}>
          {/* <button onClick={() => router.push('/register')} className={clsx('text-sm', 'font-medium', 'text-gray-300', 'hover:text-purple-400', 'transition-colors')}>Log In</button> */}

          <div className={clsx('relative', 'group')}>
            {/* Gradient Border Effect */}
            <div className={clsx('absolute', '-inset-[1px]', 'bg-gradient-to-r', 'from-purple-600', 'to-pink-500', 'rounded-full', 'blur-[2px]', 'opacity-70', 'group-hover:opacity-100', 'transition', 'duration-300')} />
            <button onClick={() => router.push('/register')} className={clsx('relative', 'px-6', 'py-2', 'text-sm', 'font-semibold', 'text-white', 'bg-black', 'rounded-full', 'transition-all', 'duration-300', 'hover:bg-black/80')}>
              Join Waitlist
            </button>
          </div>
        </div>

        {/* Hamburger Menu Icon */}
        <button
          className={clsx('md:hidden', 'z-50', 'text-white', 'p-1')}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle Navigation Menu"
        >
          {isMobileMenuOpen ? <X className={clsx('w-6', 'h-6')} /> : <Menu className={clsx('w-6', 'h-6')} />}
        </button>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className={clsx('fixed', 'inset-0', 'z-40', 'bg-black/90', 'backdrop-blur-xl', 'flex', 'flex-col', 'items-center', 'justify-center', 'gap-8', 'px-6')}
          >
            {navLinks.map((link, i) => (
              <motion.div
                key={link.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1 }}
              >
                <Link
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={clsx('text-3xl', 'font-bold', pathname === link.href ? 'text-purple-400' : 'text-white hover:text-purple-400', 'transition-colors')}
                >
                  {link.name}
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className={clsx('flex', 'flex-col', 'items-center', 'gap-6', 'mt-8', 'w-full', 'max-w-sm')}
            >
              {/* <button
                onClick={() => { setIsMobileMenuOpen(false); router.push('/register'); }}
                className={clsx('text-xl', 'font-medium', 'text-gray-300', 'hover:text-white', 'transition-colors')}
              >
                Log In
              </button> */}
              <div className={clsx('relative', 'group', 'w-full')}>
                <div className={clsx('absolute', '-inset-[1px]', 'bg-gradient-to-r', 'from-purple-600', 'to-pink-500', 'rounded-full', 'blur-[2px]', 'opacity-70', 'group-hover:opacity-100', 'transition', 'duration-300')} />
                <button
                  onClick={() => { setIsMobileMenuOpen(false); router.push('/register'); }}
                  className={clsx('relative', 'w-full', 'px-6', 'py-4', 'text-lg', 'font-semibold', 'text-white', 'bg-black', 'rounded-full', 'transition-all', 'duration-300')}
                >
                  Join Waitlist
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
