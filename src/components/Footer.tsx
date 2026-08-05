"use client";

import React from 'react';
import { Sparkles, Heart } from 'lucide-react';
import Link from 'next/link';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';

export default function Footer() {
  const router = useRouter();

  return (
    <footer className={clsx('bg-black', 'pt-16', 'md:pt-20', 'pb-12', 'px-6', 'border-t', 'border-white/5', 'relative', 'overflow-hidden')}>
      {/* Top ambient glow line */}
      <div className={clsx('absolute', 'top-0', 'left-1/2', '-translate-x-1/2', 'w-full', 'h-[1px]', 'bg-gradient-to-r', 'from-transparent', 'via-purple-500/50', 'to-transparent')} />

      <div className={clsx('max-w-7xl', 'mx-auto', 'flex', 'flex-col', 'items-center', 'text-center')}>
        <h2 className={clsx('text-4xl', 'md:text-6xl', 'font-black', 'text-white', 'mb-6', 'tracking-tighter')}>
          Ready to <span className={clsx('text-transparent', 'bg-clip-text', 'bg-gradient-to-r', 'from-purple-400', 'to-pink-500')}>create?</span>
        </h2>
        <p className={clsx('text-lg', 'text-gray-400', 'font-light', 'mb-8', 'max-w-xl')}>
          Join thousands of models, photographers, and videographers building the future of visual art together.
        </p>
        <button 
          onClick={() => router.push('/register')}
          className={clsx('px-8', 'py-4', 'text-base', 'font-bold', 'text-black', 'bg-white', 'rounded-full', 'hover:bg-gray-200', 'hover:scale-105', 'transition-all', 'duration-300', 'shadow-[0_0_40px_rgba(255,255,255,0.2)]', 'mb-20')}
        >
          Download Modelstry
        </button>

        <div className={clsx('w-full', 'flex', 'flex-col', 'md:flex-row', 'justify-between', 'items-center', 'pt-8', 'border-t', 'border-white/10', 'text-sm', 'text-gray-400', 'gap-6')}>
          <div className={clsx('flex', 'items-center', 'gap-2', 'font-bold', 'text-gray-200')}>
            <Sparkles className={clsx('w-4', 'h-4', 'text-purple-500')} />
            Modelstry Inc. © {new Date().getFullYear()}
          </div>

          <div className={clsx('flex', 'flex-wrap', 'justify-center', 'gap-6')}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className={clsx('hover:text-purple-400', 'transition-colors')}>Instagram</a>
            <a href="https://tiktok.com" target="_blank" rel="noreferrer" className={clsx('hover:text-purple-400', 'transition-colors')}>TikTok</a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className={clsx('hover:text-purple-400', 'transition-colors')}>Twitter</a>
          </div>

          <div className={clsx('flex', 'flex-wrap', 'justify-center', 'gap-6', 'text-sm')}>
            <Link href="/privacy" className={clsx('hover:text-purple-400', 'transition-colors', 'underline-offset-4', 'hover:underline')}>
              Privacy Policy
            </Link>
            <Link href="/terms" className={clsx('hover:text-purple-400', 'transition-colors', 'underline-offset-4', 'hover:underline')}>
              Terms of Use
            </Link>
            <Link href="/support" className={clsx('hover:text-purple-400', 'transition-colors', 'underline-offset-4', 'hover:underline')}>
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
