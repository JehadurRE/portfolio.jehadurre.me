import { trackEvent } from '../lib/analytics';
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Github, Linkedin, Twitter, Mail, ExternalLink, Download } from 'lucide-react';
import { TypeAnimation } from 'react-type-animation';
import { GoogleScholar } from '../icons/CustomsByJehadurRE';
import SkullAvatarCanvas from './three/SkullAvatarCanvas';

const socialLinks = [
  { icon: Github, href: 'https://github.com/JehadurRE', label: 'GitHub' },
  { icon: Linkedin, href: 'https://www.linkedin.com/in/jehadurre', label: 'LinkedIn' },
  { icon: Twitter, href: 'https://x.com/JehadurRE', label: 'Twitter' },
  { icon: Mail, href: 'mailto:emran.jehadur@gmail.com', label: 'Email' },
  { icon: GoogleScholar, href: 'https://scholar.google.com/citations?user=xfSa-0oAAAAJ&hl=en', label: 'Google Scholar' },
];

const heroSequence = [
  'Software Engineer', 2000,
  'Researcher', 2000,
  'Full-Stack Developer', 2000,
  'Problem Solver', 2000,
];

const Hero: React.FC = () => (
  <section id="hero" aria-labelledby="hero-heading" className="hero-3d relative min-h-screen flex items-center overflow-hidden">
    <div className="absolute inset-0" aria-hidden="true">
      <SkullAvatarCanvas className="h-full w-full" />
    </div>
    <div className="container-custom section-padding relative z-10 w-full pt-28">
      <div className="hero-copy max-w-2xl">
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary-300/30 bg-white/5 px-4 py-1.5 text-sm text-primary-100">
          <span className="h-2 w-2 rounded-full bg-accent-500" aria-hidden="true" />
          JehadurRE.me · Available for Remote Work · Open to Opportunities
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="mb-6">
          <h1 id="hero-heading" className="text-4xl sm:text-6xl lg:text-7xl font-bold mb-4 leading-tight">
            <span className="text-gradient">Md. Jehadur Rahman</span><br />
            <span className="text-primary-50">Emran</span>
          </h1>
          <p className="text-base sm:text-xl text-primary-200 font-medium">
            Software Engineer · Researcher · Full-Stack Developer · Problem Solver
          </p>
          <div className="mt-2 text-lg sm:text-2xl text-primary-300 font-medium" aria-hidden="true">
            <TypeAnimation sequence={heroSequence} wrapper="span" speed={50} repeat={Infinity} className="inline-block" />
          </div>
        </motion.div>
        <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}
          className="text-lg sm:text-xl text-primary-50/90 mb-8 max-w-2xl leading-relaxed">
          Passionate software engineer with expertise in full-stack development, research, and
          innovative problem-solving. Building scalable web applications, Bangla language tools,
          Flutter packages and machine-learning research — most known for bijoy2unicode.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-wrap gap-4 mb-10">
          <motion.a href="/resume.pdf" target="_blank" rel="noopener noreferrer"
            onClick={() => trackEvent('download_resume', { location: 'hero' })} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 rounded-lg bg-accent-500 px-6 py-3 font-semibold text-plum-950 shadow-lg shadow-accent-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-300">
            <span>Download CV</span><Download className="w-4 h-4" />
          </motion.a>
          <motion.a href="#projects" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white shadow-lg shadow-primary-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300">
            <span>View My Work</span><ExternalLink className="w-4 h-4" />
          </motion.a>
          <motion.a href="#contact" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 rounded-lg border border-primary-300/40 bg-white/5 px-6 py-3 font-semibold text-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300">
            <span>Get In Touch</span><Mail className="w-4 h-4" />
          </motion.a>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.7 }}
          className="flex flex-wrap gap-3 mb-12">
          {socialLinks.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" title={link.label} aria-label={link.label}
              className="rounded-xl border border-primary-300/25 bg-white/5 p-3 text-primary-100 transition hover:bg-primary-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300">
              <link.icon className="w-6 h-6" />
            </a>
          ))}
          <a href="https://github.com/JehadurRE" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-3 rounded-xl border border-primary-300/25 bg-white/5 px-3 py-2 text-sm text-primary-50">
            <img src="https://github.com/JehadurRE.png" alt="Md. Jehadur Rahman Emran" width="32" height="32" className="h-8 w-8 rounded-full" />
            @JehadurRE
          </a>
        </motion.div>
        <a href="#about" aria-label="Scroll down to About section" className="inline-block animate-bounce rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300">
          <ArrowDown className="w-6 h-6 text-primary-300" />
        </a>
      </div>
    </div>
  </section>
);

export default Hero;
