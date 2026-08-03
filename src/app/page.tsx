"use client";
import clsx from 'clsx';

import React, { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Camera, Video, User, MapPin, Star, ChevronDown, Sparkles, Navigation, Menu, X, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

// --- Components ---

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    return scrollY.onChange((latest) => {
      if (latest > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    });
  }, [scrollY]);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'How it Works', href: '#discovery' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 15, delay: 0.5 }}
        className={clsx(
          'fixed z-50 transition-all duration-500 ease-in-out flex items-center justify-between',
          isScrolled
            ? 'top-0 left-0 right-0 px-6 py-4 bg-black/60 backdrop-blur-md border-b border-white/10 rounded-none'
            : 'top-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-[90%] max-w-6xl px-6 py-4 bg-black/40 backdrop-blur-md border border-white/10 rounded-full'
        )}
      >
        <div className={clsx('text-2xl', 'font-black', 'tracking-tighter', 'text-white', 'flex', 'items-center', 'gap-2', 'z-50')}>
          <Sparkles className={clsx('w-6', 'h-6', 'text-purple-500')} />
          Modelstry
        </div>

        <div className={clsx('hidden', 'md:flex', 'items-center', 'gap-8')}>
          {navLinks.map((link) => (
            <a key={link.name} href={link.href} className={clsx('relative', 'group', 'text-sm', 'font-medium', 'text-gray-300', 'hover:text-white', 'transition-colors')}>
              {link.name}
              <span className={clsx('absolute', 'left-0', 'right-0', 'bottom-[-4px]', 'h-[2px]', 'bg-purple-500', 'origin-left', 'scale-x-0', 'transition-transform', 'duration-300', 'ease-out', 'group-hover:scale-x-100')} />
            </a>
          ))}
        </div>

        <div className={clsx('hidden', 'md:flex', 'items-center', 'gap-4')}>
          <button className={clsx('text-sm', 'font-medium', 'text-white', 'hover:text-purple-400', 'transition-colors')}>Log In</button>

          <div className={clsx('relative', 'group')}>
            {/* Gradient Border Effect */}
            <div className={clsx('absolute', '-inset-[1px]', 'bg-gradient-to-r', 'from-purple-600', 'to-pink-500', 'rounded-full', 'blur-[2px]', 'opacity-70', 'group-hover:opacity-100', 'transition', 'duration-300')} />
            <button onClick={() => router.push('/register')} className={clsx('relative', 'px-6', 'py-2', 'text-sm', 'font-semibold', 'text-white', 'bg-black', 'rounded-full', 'transition-all', 'duration-300')}>
              Join Waitlist
            </button>
          </div>
        </div>

        {/* Hamburger Menu Icon */}
        <button
          className={clsx('md:hidden', 'z-50', 'text-white')}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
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
            className={clsx('fixed', 'inset-0', 'z-40', 'bg-black/80', 'backdrop-blur-xl', 'flex', 'flex-col', 'items-center', 'justify-center', 'gap-8', 'px-6')}
          >
            {navLinks.map((link, i) => (
              <motion.a
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1 }}
                className={clsx('text-3xl', 'font-bold', 'text-white', 'hover:text-purple-400', 'transition-colors')}
              >
                {link.name}
              </motion.a>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className={clsx('flex', 'flex-col', 'items-center', 'gap-6', 'mt-8', 'w-full', 'max-w-sm')}
            >
              <button className={clsx('text-xl', 'font-medium', 'text-gray-300', 'hover:text-white', 'transition-colors')}>Log In</button>
              <div className={clsx('relative', 'group', 'w-full')}>
                <div className={clsx('absolute', '-inset-[1px]', 'bg-gradient-to-r', 'from-purple-600', 'to-pink-500', 'rounded-full', 'blur-[2px]', 'opacity-70', 'group-hover:opacity-100', 'transition', 'duration-300')} />
                <button onClick={() => router.push('/register')} className={clsx('relative', 'w-full', 'px-6', 'py-4', 'text-lg', 'font-semibold', 'text-white', 'bg-black', 'rounded-full', 'transition-all', 'duration-300')}>
                  Join Waitlist
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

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
        className={clsx('absolute', 'inset-0', 'z-0')}
      >
        <div className={clsx('absolute', 'inset-0', 'bg-gradient-to-b', 'from-transparent', 'via-[#0F0F11]/80', 'to-[#0F0F11]', 'z-10')} />
        {/* Placeholder for an amazing background image */}
        <img
          src="https://images.unsplash.com/photo-1600096194534-95cf5ece04cf?q=80&w=2576&auto=format&fit=crop"
          alt="Creative Studio"
          className={clsx('w-full', 'h-full', 'object-cover', 'filter', 'contrast-125', 'saturate-50')}
        />
      </motion.div>

      {/* Content */}
      <motion.div
        style={{ y: yText, opacity: opacityText }}
        className={clsx('relative', 'z-10', 'text-center', 'px-4', 'max-w-4xl')}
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

const FeatureCard = ({ number, title, description, colorClass, hoverBorderClass, perks, delay }: any) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ y: -5 }}
      className={clsx(
        'group relative h-full bg-white/[0.02] backdrop-blur-xl border border-white/10 rounded-2xl p-8 overflow-hidden transition-colors duration-500 flex flex-col',
        hoverBorderClass
      )}
    >
      {/* Large Background Number */}
      <div className={clsx('absolute', '-top-4', 'left-4', 'text-[10rem]', 'font-bold', 'text-white', 'opacity-5', 'select-none', 'leading-none', 'z-0')}>
        {number}
      </div>

      {/* Floating Glowing Accent */}
      <div className={clsx('absolute -bottom-10 -right-10 w-40 h-40 rounded-full blur-[60px] opacity-0 group-hover:opacity-30 transition-opacity duration-500 z-0', colorClass)} />

      {/* Content */}
      <div className={clsx('relative', 'z-10', 'flex-1', 'flex', 'flex-col')}>
        <h3 className={clsx('text-2xl', 'font-bold', 'text-white', 'mb-3', 'tracking-wide')}>{title}</h3>
        <p className={clsx('text-gray-400', 'text-sm', 'leading-relaxed', 'font-light', 'mb-8')}>{description}</p>

        <ul className={clsx('space-y-3', 'mt-auto')}>
          {perks.map((perk: string, i: number) => (
            <li key={i} className={clsx('flex', 'items-start', 'gap-3', 'text-sm', 'text-gray-300')}>
              <span className={clsx('text-white/30', 'font-mono', 'font-medium', 'mt-[1px]')}>+</span>
              <span className={clsx('font-medium', 'tracking-wide')}>{perk}</span>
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
      number: "1",
      title: "For Models",
      description: "Build your portfolio, as a professional or aspiring model , find local gigs, and connect with visionary photographers who match your aesthetic perfectly.",
      colorClass: "bg-purple-500",
      hoverBorderClass: "hover:border-purple-500/50",
      perks: ["Local Gigs", "Portfolio Showcase", "Match Aesthetic", "Search and Match with who you want to work with", "Get found and hired by model agencies"]
    },
    {
      number: "2",
      title: "For Photographers",
      description: "Discover fresh faces and unique talent right in your city or get hired for travel gigs for professional or aspiring photographers . Stop endless scrolling and start creating.",
      colorClass: "bg-blue-500",
      hoverBorderClass: "hover:border-blue-500/50",
      perks: ["Fresh Faces to work with", "Unique Talent Search", "City-Specific or Travel Gigs", "Direct match Contact", "Work with Models, Photographers and Model agencies"]
    },
    {
      number: "3",
      title: "For Videographers",
      description: "Source models, photographers for your next music video, commercial, or creative short film instantly if model is a actor as well",
      colorClass: "bg-green-400",
      hoverBorderClass: "hover:border-green-400/50",
      perks: ["Model Sourcing", "Video Talents", "Model agencies hire", "Direct Project Access that you create or hired to be apart of when negotiating the three matches your communicating with"]
    },
    {
      number: "4",
      title: "For Model Agencies",
      description: "Find the next talent to join your roster or team  within your standards. For either models,  photographers , videographers, that’s even if there professional or aspiring in any major city or around major city’s .",
      colorClass: "bg-red-400",
      hoverBorderClass: "hover:border-red-400/50",
      perks: ["Scout for any talent", "Negotiate your terms with talent when you match and start conversation", "profile verification to stand out more to future talent for hire", "Expand your agency roster or team within days", "fresh faces to build into a star"]
    }
  ];

  return (
    <section id="features" className={clsx('py-16', 'md:py-20', 'px-6', 'bg-[#0F0F11]', 'relative', 'z-20', 'overflow-hidden')}>
      {/* Animated Grid Background */}
      <motion.div
        animate={{ backgroundPosition: ["0px 0px", "40px 40px"] }}
        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        className={clsx('absolute', 'inset-0', 'z-0', 'opacity-30')}
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(ellipse at center, black 0%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 0%, transparent 70%)'
        }}
      />

      <div className={clsx('max-w-7xl', 'mx-auto', 'relative', 'z-10')}>
        <div className={clsx('text-center', 'mb-20')}>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={clsx('text-4xl', 'md:text-5xl', 'font-bold', 'text-white', 'mb-6')}
          >
            The Ecosystem of <span className={clsx('text-transparent', 'bg-clip-text', 'bg-gradient-to-r', 'from-purple-400', 'to-pink-500')}>Creation</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className={clsx('text-gray-400', 'max-w-2xl', 'mx-auto', 'text-lg', 'font-light')}
          >
            Modelstry is built for the makers. Whether you're in front of the lens or behind it, we bridge the gap.
          </motion.p>
        </div>

        <div className={clsx('grid', 'grid-cols-1', 'md:grid-cols-3', 'gap-6', 'items-stretch')}>
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} delay={index * 0.2} />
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

const Footer = () => {
  return (
    <footer className={clsx('bg-black', 'pt-16', 'md:pt-20', 'pb-12', 'px-6', 'border-t', 'border-white/5', 'relative', 'overflow-hidden')}>
      <div className={clsx('absolute', 'top-0', 'left-1/2', '-translate-x-1/2', 'w-full', 'h-[1px]', 'bg-gradient-to-r', 'from-transparent', 'via-purple-500/50', 'to-transparent')} />

      <div className={clsx('max-w-7xl', 'mx-auto', 'flex', 'flex-col', 'items-center', 'text-center')}>
        <h2 className={clsx('text-5xl', 'md:text-7xl', 'font-black', 'text-white', 'mb-8', 'tracking-tighter')}>
          Ready to <span className={clsx('text-transparent', 'bg-clip-text', 'bg-gradient-to-r', 'from-purple-400', 'to-pink-500')}>create?</span>
        </h2>
        <p className={clsx('text-xl', 'text-gray-400', 'font-light', 'mb-10', 'max-w-xl')}>
          Join thousands of models, photographers, and videographers building the future of visual art together.
        </p>
        <button className={clsx('px-10', 'py-5', 'text-lg', 'font-bold', 'text-black', 'bg-white', 'rounded-full', 'hover:bg-gray-200', 'hover:scale-105', 'transition-all', 'duration-300', 'shadow-[0_0_40px_rgba(255,255,255,0.2)]', 'mb-32')}>
          Download Modelstry
        </button>

        <div className={clsx('w-full', 'flex', 'flex-col', 'md:flex-row', 'justify-between', 'items-center', 'pt-8', 'border-t', 'border-white/10', 'text-sm', 'text-gray-500')}>
          <div className={clsx('flex', 'items-center', 'gap-2', 'mb-4', 'md:mb-0', 'font-bold', 'text-gray-300')}>
            <Sparkles className={clsx('w-4', 'h-4', 'text-purple-500')} />
            Modelstry Inc.
          </div>
          <div className={clsx('flex', 'gap-6')}>
            <a href="#" className={clsx('hover:text-white', 'transition-colors')}>Instagram</a>
            <a href="#" className={clsx('hover:text-white', 'transition-colors')}>TikTok</a>
            <a href="#" className={clsx('hover:text-white', 'transition-colors')}>Twitter</a>
          </div>
          <div className={clsx('flex', 'gap-6', 'mt-4', 'md:mt-0')}>
            <a href="#" className={clsx('hover:text-white', 'transition-colors')}>Privacy Policy</a>
            <a href="#" className={clsx('hover:text-white', 'transition-colors')}>Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default function ModelstryLandingPage() {
  return (
    <div className={clsx('bg-[#0F0F11]', 'min-h-screen', 'text-white', 'font-sans', 'selection:bg-purple-500/30')}>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <MapSection />
      <FAQSection />
      <Footer />
    </div>
  );
}
