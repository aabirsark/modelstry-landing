"use client";
import clsx from 'clsx';

import React, { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Camera, Video, User, MapPin, Star, ChevronDown, Sparkles, Navigation, Menu, X, Plus, Building2, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PromoSection from '@/components/PromoSection';

// --- Components ---




const HeroSection = () => {
  const router = useRouter();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });

  const yText = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacityText = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const scaleBg = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  return (
    <section ref={ref} className={clsx('relative', 'h-screen', 'flex', 'items-center', 'justify-center', 'overflow-hidden', 'bg-[#0F0F11]')}>
      {/* Background Parallax */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        style={{ scale: scaleBg }}
        className={clsx('absolute', 'inset-0', 'z-0', 'transform-gpu', 'will-change-transform')}
      >
        <div className={clsx('absolute', 'inset-0', 'bg-gradient-to-b', 'from-transparent', 'via-[#0F0F11]/80', 'to-[#0F0F11]', 'z-10')} />
        {/* Placeholder for an amazing background image */}
        <img
          src="https://images.unsplash.com/photo-1600096194534-95cf5ece04cf?q=80&w=2576&auto=format&fit=crop"
          alt="Creative Studio"
          loading="eager"
          decoding="async"
          className={clsx('w-full', 'h-full', 'object-cover', 'filter', 'contrast-125', 'saturate-50')}
        />
      </motion.div>

      {/* Content */}
      <motion.div
        style={{ y: yText, opacity: opacityText }}
        className={clsx('relative', 'z-10', 'text-center', 'px-4', 'max-w-4xl', 'transform-gpu', 'will-change-transform')}
      >
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.2,
                delayChildren: 0.8
              }
            }
          }}
        >
          {/* Eyebrow */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30 },
              show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
            }}
          >
            <span className={clsx('inline-block', 'py-1', 'px-3', 'rounded-full', 'bg-white/5', 'border', 'border-white/10', 'text-purple-400', 'text-sm', 'font-medium', 'tracking-wide', 'mb-6', 'backdrop-blur-sm')}>
              THE EXCLUSIVE NETWORK FOR CREATIVES
            </span>
          </motion.div>

          {/* Headline with Text Reveal */}
          <div className={clsx('overflow-hidden', 'mb-6')}>
            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 60 },
                show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
              }}
              className={clsx('text-5xl', 'md:text-7xl', 'lg:text-8xl', 'font-black', 'text-transparent', 'bg-clip-text', 'bg-gradient-to-br', 'from-white', 'via-gray-200', 'to-gray-600', 'tracking-tight', 'leading-[1.1]')}
            >
              Swipe. Match. Create.
            </motion.h1>
          </div>

          {/* Sub-headline */}
          <motion.p
            variants={{
              hidden: { opacity: 0 },
              show: { opacity: 1, transition: { duration: 1, ease: "easeOut" } }
            }}
            className={clsx('text-lg', 'md:text-xl', 'text-gray-400', 'mb-10', 'max-w-2xl', 'mx-auto', 'font-light')}
          >
            Connect with local or out of state models, photographers, and videographers instantly. Model agencies Stop searching for talent and start building your next masterpiece only on Modelstry!
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={{
              hidden: { opacity: 0, scale: 0.9 },
              show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut", delay: 0.3 } } // Extra delay as requested
            }}
            className={clsx('flex', 'flex-col', 'sm:flex-row', 'items-center', 'justify-center', 'gap-4')}
          >
            <div className={clsx('relative', 'group', 'w-full', 'sm:w-auto')}>
              <div className={clsx('absolute', '-inset-[1px]', 'bg-gradient-to-r', 'from-purple-600', 'to-pink-500', 'rounded-full', 'blur-[4px]', 'opacity-70', 'group-hover:opacity-100', 'transition', 'duration-300')} />
              <button onClick={() => router.push('/register')} className={clsx('relative', 'w-full', 'px-8', 'py-4', 'text-base', 'font-bold', 'text-white', 'bg-black', 'rounded-full', 'transition-all', 'duration-300')}>
                Join the Waitlist
              </button>
            </div>


          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
};

const FeatureCard = ({ number, title, description, badgeIcon: Icon, accentGradient, hoverBorderClass, glowClass, perks, delay }: any) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ y: -6 }}
      className={clsx(
        'group relative h-full bg-[#121217]/90 backdrop-blur-md border border-white/10 rounded-3xl p-7 overflow-hidden transition-all duration-300 flex flex-col justify-between hover:shadow-2xl transform-gpu',
        hoverBorderClass
      )}
    >
      {/* Top Accent Line */}
      <div className={clsx('absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r', accentGradient, 'opacity-40 group-hover:opacity-100 transition-opacity duration-500')} />

      {/* Large Background Watermark Number */}
      <div className={clsx('absolute', '-top-3', '-right-2', 'text-8xl', 'font-black', 'text-white/[0.03]', 'group-hover:text-white/[0.07]', 'select-none', 'transition-colors', 'duration-500', 'font-mono', 'pointer-events-none')}>
        {number}
      </div>

      {/* Hover Background Glow */}
      <div className={clsx('absolute -bottom-12 -left-12 w-44 h-44 rounded-full blur-[70px] opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none', glowClass)} />

      <div>
        {/* Role Icon Header */}
        <div className={clsx('flex', 'items-center', 'justify-between', 'mb-5', 'relative', 'z-10')}>
          <div className={clsx('p-3', 'rounded-2xl', 'bg-white/[0.05]', 'border', 'border-white/10', 'text-white', 'flex', 'items-center', 'justify-center', 'shadow-inner', 'group-hover:scale-110', 'transition-transform', 'duration-300')}>
            <Icon className={clsx('w-5', 'h-5', 'text-purple-400')} />
          </div>
          <span className={clsx('text-xs', 'font-mono', 'text-gray-500', 'font-semibold', 'uppercase', 'tracking-wider')}>{number} / 04</span>
        </div>

        {/* Title & Description */}
        <h3 className={clsx('text-xl', 'font-bold', 'text-white', 'mb-3', 'tracking-tight', 'group-hover:text-purple-300', 'transition-colors')}>{title}</h3>
        <p className={clsx('text-gray-400', 'text-sm', 'leading-relaxed', 'font-light', 'mb-6', 'min-h-[60px]')}>{description}</p>
      </div>

      {/* Perks List */}
      <div className={clsx('pt-4', 'border-t', 'border-white/5', 'relative', 'z-10')}>
        <div className={clsx('text-xs', 'font-semibold', 'text-gray-500', 'uppercase', 'tracking-wider', 'mb-3')}>Key Capabilities</div>
        <ul className="space-y-2.5">
          {perks.map((perk: string, i: number) => (
            <li key={i} className={clsx('flex', 'items-start', 'gap-2.5', 'text-xs', 'text-gray-300')}>
              <CheckCircle2 className={clsx('w-3.5', 'h-3.5', 'text-purple-400', 'shrink-0', 'mt-0.5')} />
              <span className={clsx('font-medium', 'tracking-wide', 'leading-snug')}>{perk}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
};

const FeaturesSection = () => {
  const features = [
    {
      number: "01",
      title: "For Models",
      description: "Build a high-impact portfolio, discover verified local gigs, and connect with visionary photographers and agencies.",
      badgeIcon: User,
      accentGradient: "from-purple-500 via-pink-500 to-transparent",
      hoverBorderClass: "hover:border-purple-500/40",
      glowClass: "bg-purple-500",
      perks: [
        "Local & Travel Gig Discovery",
        "Interactive Portfolio Showcase",
        "Aesthetic & Style Matching",
        "Direct Messaging & Booking",
        "Scouted by Verified Agencies"
      ]
    },
    {
      number: "02",
      title: "For Photographers",
      description: "Source fresh talent and unique models in your city or for upcoming travel shoots. Stop scrolling and start executing.",
      badgeIcon: Camera,
      accentGradient: "from-blue-500 via-indigo-500 to-transparent",
      hoverBorderClass: "hover:border-blue-500/40",
      glowClass: "bg-blue-500",
      perks: [
        "Fresh Faces & Talent Search",
        "City & Radius Talent Filtering",
        "Custom Shoot Collaborations",
        "Direct Contact & Messaging",
        "Multi-Role Match Network"
      ]
    },
    {
      number: "03",
      title: "For Videographers",
      description: "Find models and actors for music videos, commercial projects, and creative short films with instant availability.",
      badgeIcon: Video,
      accentGradient: "from-pink-500 via-rose-500 to-transparent",
      hoverBorderClass: "hover:border-pink-500/40",
      glowClass: "bg-pink-500",
      perks: [
        "Instant Model & Actor Sourcing",
        "Video-Ready Creative Talent",
        "Commercial & Music Video Gigs",
        "Direct Project Negotiations",
        "Team & Roster Building"
      ]
    },
    {
      number: "04",
      title: "For Model Agencies",
      description: "Scout emerging talent, expand your agency roster, and verify credentials across major cities worldwide.",
      badgeIcon: Building2,
      accentGradient: "from-amber-500 via-orange-500 to-transparent",
      hoverBorderClass: "hover:border-amber-500/40",
      glowClass: "bg-amber-500",
      perks: [
        "Targeted Roster Scouting",
        "In-App Terms Negotiation",
        "Verified Agency Credibility",
        "Fast-Track Roster Expansion",
        "Discover Rising Talent First"
      ]
    }
  ];

  return (
    <section id="features" className={clsx('py-20', 'px-6', 'bg-[#0B0B0E]', 'relative', 'z-20', 'overflow-hidden')}>
      {/* Subtle Ambient Light Gradient */}
      <div className={clsx('absolute', 'top-1/2', 'left-1/2', '-translate-x-1/2', '-translate-y-1/2', 'w-[800px]', 'h-[400px]', 'bg-purple-600/10', 'rounded-full', 'blur-[140px]', 'pointer-events-none')} />

      <div className={clsx('max-w-7xl', 'mx-auto', 'relative', 'z-10')}>
        <div className={clsx('text-center', 'mb-16')}>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={clsx('inline-flex', 'items-center', 'gap-2', 'px-3.5', 'py-1.5', 'rounded-full', 'bg-purple-500/10', 'border', 'border-purple-500/20', 'text-purple-300', 'text-xs', 'font-semibold', 'uppercase', 'tracking-wider', 'mb-4')}
          >
            <Sparkles className={clsx('w-3.5', 'h-3.5', 'text-purple-400')} />
            Built for Creative Roles
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className={clsx('text-4xl', 'md:text-6xl', 'font-black', 'text-white', 'tracking-tight', 'mb-4')}
          >
            The Ecosystem of <span className={clsx('text-transparent', 'bg-clip-text', 'bg-gradient-to-r', 'from-purple-400', 'via-pink-400', 'to-pink-500')}>Creation</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className={clsx('text-gray-400', 'max-w-2xl', 'mx-auto', 'text-base', 'md:text-lg', 'font-light')}
          >
            Modelstry connects every pillar of visual creation. Whether you're in front of the lens or behind it, we bridge the gap.
          </motion.p>
        </div>

        {/* 4 Columns Grid Layout */}
        <div className={clsx('grid', 'grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-4', 'gap-6', 'items-stretch')}>
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} delay={index * 0.15} />
          ))}
        </div>
      </div>
    </section>
  );
};

const MapSection = () => {
  return (
    <section id="discovery" className={clsx('py-16', 'md:py-20', 'px-6', 'bg-[#0F0F11]', 'relative', 'overflow-hidden')}>
      <div className={clsx('absolute', 'inset-0', 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))]', 'from-purple-900/20', 'via-[#0F0F11]', 'to-[#0F0F11]', 'pointer-events-none')} />

      <div className={clsx('max-w-7xl', 'mx-auto', 'relative', 'z-10')}>
        <div className={clsx('flex', 'flex-col', 'lg:flex-row', 'items-center', 'gap-16')}>
          {/* Left: Text Content */}
          <div className={clsx('w-full', 'lg:w-1/2')}>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
            >
              <div className={clsx('flex', 'items-center', 'gap-2', 'text-purple-400', 'font-medium', 'mb-4')}>
                <MapPin className={clsx('w-5', 'h-5')} />
                <span>Hyper-Local Discovery</span>
              </div>
              <h2 className={clsx('text-4xl', 'md:text-5xl', 'font-bold', 'text-white', 'mb-6', 'leading-tight')}>
                The Modelstry's creative scene, <span className={clsx('italic', 'text-gray-400', 'font-serif')}>mapped.</span>
              </h2>
              <p className={clsx('text-lg', 'text-gray-400', 'font-light', 'leading-relaxed', 'mb-8')}>
                Set your radius across your local major city’s or city search any major city
                Swipe through the area and start creating or get hired when matched with available photographers, videographers and models or get hired by model agencies!.
              </p>

              <ul className="space-y-4">
                {[
                  "Real-time location matching",
                  "Filter by style or standers , rate, and availability",
                  "Secure in-app messaging to get hired or create your own masterpiece and execute it in real time with match’s",
                  "Create your own roster for hire for your own fashion show",
                  "Platinum services gives you the ultimate advantage to stay on top and consistently in the front of the line as potential match’s in any city with most unique features and filters for all preferences"
                ].map((item, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 + 0.4 }}
                    className={clsx('flex', 'items-center', 'gap-3', 'text-gray-300')}
                  >
                    <div className={clsx('w-1.5', 'h-1.5', 'rounded-full', 'bg-purple-500')} />
                    {item}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Right: Map Interactive Visual */}
          <div className={clsx('w-full', 'lg:w-1/2', 'relative', 'h-[500px]', 'bg-[#16161A]', 'rounded-3xl', 'border', 'border-white/5', 'overflow-hidden', 'shadow-2xl', 'flex', 'items-center', 'justify-center')}>
            {/* DMV Map Image Placeholder */}
            <img
              src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1000&q=80"
              alt="Map of DMV Area"
              className={clsx('absolute', 'inset-0', 'w-full', 'h-full', 'object-cover', 'grayscale', 'opacity-30', 'mix-blend-luminosity')}
            />

            {/* Faint Grid Pattern overlay */}
            <div className={clsx('absolute', 'inset-0', 'opacity-10')} style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

            {/* Heavy Radial Edge Mask for depth */}
            <div className={clsx('absolute', 'inset-0', 'bg-[radial-gradient(circle_at_center,transparent_30%,#16161A_100%)]', 'z-10', 'pointer-events-none')} />

            {/* Center User Pin */}
            <div className={clsx('absolute', 'z-20', 'w-4', 'h-4', 'bg-purple-500', 'rounded-full', 'shadow-[0_0_20px_#a855f7]')} />

            {/* Radar Rings */}
            {[1, 2, 3].map((ring) => (
              <motion.div
                key={ring}
                initial={{ scale: 0, opacity: 0.5 }}
                animate={{ scale: 3, opacity: 0 }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  delay: ring * 1.3,
                  ease: "linear"
                }}
                className={clsx('absolute', 'w-40', 'h-40', 'border', 'border-purple-500/30', 'rounded-full')}
              />
            ))}

            {/* Scanning Line */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className={clsx('absolute', 'w-[300px]', 'h-[300px]', 'rounded-full', 'border-r-2', 'border-purple-500/50')}
              style={{ transformOrigin: "center" }}
            >
              <div className={clsx('absolute', 'right-0', 'top-1/2', 'w-1/2', 'h-full', 'bg-gradient-to-r', 'from-transparent', 'to-purple-500/10', 'origin-left', '-translate-y-1/2')} style={{ clipPath: "polygon(100% 0, 100% 100%, 0 50%)" }} />
            </motion.div>

            {/* Found Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: 1, duration: 0.5, type: "spring" }}
              className={clsx('absolute', 'top-1/4', 'right-1/4', 'z-30', 'w-56', 'bg-white/10', 'backdrop-blur-xl', 'border', 'border-white/20', 'rounded-2xl', 'p-4', 'shadow-xl')}
            >
              <div className={clsx('flex', 'items-center', 'gap-3', 'mb-3')}>
                <div className={clsx('w-10', 'h-10', 'rounded-full', 'bg-gradient-to-br', 'from-pink-500', 'to-purple-500', 'p-[2px]')}>
                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop" alt="Avatar" className={clsx('w-full', 'h-full', 'rounded-full', 'object-cover', 'border-2', 'border-black')} />
                </div>
                <div>
                  <h4 className={clsx('text-white', 'text-sm', 'font-bold')}>Elena R.</h4>
                  <div className={clsx('flex', 'items-center', 'gap-1', 'text-xs', 'text-gray-400')}>
                    <Navigation className={clsx('w-3', 'h-3', 'text-purple-400')} />
                    0.5 miles away
                  </div>
                </div>
              </div>
              <div className={clsx('flex', 'items-center', 'gap-1', 'text-yellow-500', 'text-xs', 'mb-4', 'bg-black/40', 'w-max', 'px-2', 'py-1', 'rounded-md')}>
                <Star className={clsx('w-3', 'h-3', 'fill-current')} />
                <span className={clsx('font-medium', 'text-white')}>4.9</span>
                <span className="text-gray-400">(42)</span>
              </div>
              <button className={clsx('w-full', 'py-2', 'bg-white', 'text-black', 'text-xs', 'font-bold', 'rounded-lg', 'hover:bg-gray-200', 'transition-colors')}>
                Match
              </button>
            </motion.div>

            {/* Passive Map Pins */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.5 }}
              className={clsx('absolute', 'bottom-1/3', 'left-1/4', 'w-3', 'h-3', 'bg-white', 'rounded-full', 'shadow-[0_0_10px_white]')}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: 2 }}
              className={clsx('absolute', 'top-1/3', 'left-1/3', 'w-2', 'h-2', 'bg-gray-400', 'rounded-full')}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
      }}
      className={clsx('border-b', 'border-white/10', 'transition-colors', 'hover:bg-white/[0.02]')}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={clsx('w-full', 'px-6', 'py-8', 'flex', 'items-center', 'justify-between', 'text-left', 'focus:outline-none', 'group')}
      >
        <span className={clsx('text-lg', 'font-medium', 'text-gray-100', 'group-hover:text-white', 'transition-colors')}>{question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <Plus className={clsx('w-5', 'h-5', 'text-gray-400', 'group-hover:text-white', 'transition-colors')} />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className={clsx('overflow-hidden', 'px-6')}
          >
            <p className={clsx('pb-8', 'text-gray-400', 'leading-relaxed', 'font-light')}>
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const FAQSection = () => {
  const faqs = [
    {
      question: "How are creatives verified?",
      answer: "We use a combination of automated social media verification and manual portfolio reviews to ensure every profile on Modelstry represents a real, active creative professional."
    },
    {
      question: "Is it free for models?",
      answer: "Yes, Modelstry is completely free for models to join, swipe, and match. We offer premium tiers with advanced filters and super-likes for those looking to accelerate their networking."
    },
    {
      question: "How does the matching algorithm work?",
      answer: "Our algorithm factors in your location radius, visual aesthetic preferences (based on your portfolio tags), and mutual collaboration interests to surface the most relevant creatives near you."
    },
    {
      question: "Can I book paid gigs through the app?",
      answer: "Absolutely. When setting up a collaboration with a match you can specify whether it's TFP (Time for Print/Portfolio) or a paid gig, complete with finalizing your details with your own contract to one another that’s the purpose for you to keep your percentage or price you negotiate instead of a booking agent. what Modelstry does is connect you with your specific interests that meets your standards or to get hired with you matching with one another  then users conduct finalizing contract of hire or gig own your own hire as a talent or model agency with all parties emails."
    }
  ];

  return (
    <section id="faq" className={clsx('py-16', 'md:py-20', 'px-6', 'bg-[#0F0F11]', 'relative', 'z-10')}>
      <div className={clsx('max-w-4xl', 'mx-auto')}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className={clsx('text-center', 'mb-20')}
        >
          <h2 className={clsx('text-xs', 'font-bold', 'text-purple-400', 'tracking-widest', 'uppercase', 'mb-3')}>
            Everything You Need To Know
          </h2>
          <h3 className={clsx('text-5xl', 'md:text-6xl', 'font-black', 'tracking-tight', 'bg-gradient-to-r', 'from-white', 'to-gray-500', 'bg-clip-text', 'text-transparent', 'pb-2')}>
            The Details.
          </h3>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            show: {
              transition: { staggerChildren: 0.1 }
            }
          }}
          className={clsx('border-t', 'border-white/10')}
        >
          {faqs.map((faq, index) => (
            <FAQItem key={index} {...faq} />
          ))}
        </motion.div>
      </div>
    </section>
  );
};



export default function ModelstryLandingPage() {
  return (
    <div className={clsx('bg-[#0F0F11]', 'min-h-screen', 'text-white', 'font-sans', 'selection:bg-purple-500/30')}>
      <Navbar />
      <HeroSection />
      <PromoSection />
      <FeaturesSection />
      <MapSection />
      <FAQSection />
      <Footer />
    </div>
  );
}
