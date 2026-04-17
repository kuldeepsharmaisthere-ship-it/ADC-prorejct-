"use client";
// ==========================================
// EngineViz Landing Page — Full Single File
// ==========================================
// Dependencies: react, framer-motion, recharts, lucide-react, tailwindcss
// Fonts: Inter, Space Grotesk (via Google Fonts)
// 
// CSS (index.css) and Tailwind config (tailwind.config.ts) are included
// as comments at the bottom of this file.
// ==========================================

import { motion, useInView, useScroll, useTransform, useMotionValue, AnimatePresence } from "framer-motion";
import React, { useRef, useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";
import { BarChart3, Cpu, Bot, BookOpen, HelpCircle, User, CheckCircle, Users, X, Code2, Sparkles, Mail, Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

// ==========================================
// 1. CursorGlow
// ==========================================
const CursorGlow = () => {
  const glowRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      target.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", handleMove);

    let raf: number;
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const animate = () => {
      pos.current.x = lerp(pos.current.x, target.current.x, 0.08);
      pos.current.y = lerp(pos.current.y, target.current.y, 0.08);
      if (glowRef.current) {
        glowRef.current.style.transform = `translate(${pos.current.x - 200}px, ${pos.current.y - 200}px)`;
      }
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("mousemove", handleMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      className="pointer-events-none fixed top-0 left-0 z-[1] w-[400px] h-[400px] rounded-full will-change-transform"
      style={{
        background: "radial-gradient(circle, hsla(217,91%,60%,0.07) 0%, hsla(270,70%,60%,0.04) 40%, transparent 70%)",
      }}
    />
  );
};

// ==========================================
// 2. ParticleGrid
// ==========================================
const ParticleGrid = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let mouseX = 0;
    let mouseY = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
      });
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const glow = dist < 200 ? (1 - dist / 200) * 0.5 : 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(217, 91%, 60%, ${p.opacity + glow})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const d = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `hsla(217, 91%, 60%, ${(1 - d / 120) * 0.1})`;
            ctx.stroke();
          }
        }
      });

      if (mouseX > 0 && mouseY > 0) {
        const gradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 300);
        gradient.addColorStop(0, "hsla(270, 70%, 60%, 0.06)");
        gradient.addColorStop(0.5, "hsla(217, 91%, 60%, 0.03)");
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      animationId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 z-0" />;
};

// ==========================================
// 3. ParallaxLayer
// ==========================================
interface ParallaxLayerProps {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}

const ParallaxLayer = ({ children, speed = 0.5, className = "" }: ParallaxLayerProps) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [speed * -100, speed * 100]);

  return (
    <motion.div ref={ref} style={{ y }} className={`will-change-transform ${className}`}>
      {children}
    </motion.div>
  );
};

// ==========================================
// 4. SectionOrbs
// ==========================================
interface SectionOrbsProps {
  colorA?: string;
  colorB?: string;
  colorC?: string;
}

const SectionOrbs = ({
  colorA = "217 91% 60%",
  colorB = "270 70% 60%",
  colorC = "185 80% 55%",
}: SectionOrbsProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { margin: "-20%" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  const orbScale1 = useTransform(scrollYProgress, [0, 0.5, 1], [0.6, 1.3, 0.8]);
  const orbScale2 = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1.1, 0.6]);
  const orbX1 = useTransform(scrollYProgress, [0, 1], ["20%", "70%"]);
  const orbX2 = useTransform(scrollYProgress, [0, 1], ["60%", "25%"]);
  const orbY1 = useTransform(scrollYProgress, [0, 1], ["30%", "60%"]);

  return (
    <div ref={ref} className="absolute inset-0 pointer-events-none overflow-hidden">
      <motion.div
        className="absolute w-[350px] h-[350px] rounded-full will-change-transform"
        animate={isInView ? {
          opacity: [0.04, 0.12, 0.06],
          background: [
            `radial-gradient(circle, hsl(${colorA}) 0%, transparent 70%)`,
            `radial-gradient(circle, hsl(${colorB}) 0%, transparent 70%)`,
            `radial-gradient(circle, hsl(${colorA}) 0%, transparent 70%)`,
          ],
        } : { opacity: 0 }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ left: orbX1, top: orbY1, scale: orbScale1, filter: "blur(90px)" }}
      />
      <motion.div
        className="absolute w-[300px] h-[300px] rounded-full will-change-transform"
        animate={isInView ? {
          opacity: [0.03, 0.1, 0.05],
          background: [
            `radial-gradient(circle, hsl(${colorB}) 0%, transparent 70%)`,
            `radial-gradient(circle, hsl(${colorC}) 0%, transparent 70%)`,
            `radial-gradient(circle, hsl(${colorB}) 0%, transparent 70%)`,
          ],
        } : { opacity: 0 }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        style={{ left: orbX2, bottom: "20%", scale: orbScale2, filter: "blur(100px)" }}
      />
      <motion.div
        className="absolute w-[200px] h-[200px] rounded-full will-change-transform"
        animate={isInView ? {
          opacity: [0.02, 0.08, 0.03],
          scale: [0.8, 1.2, 0.8],
          background: [
            `radial-gradient(circle, hsl(${colorC}) 0%, transparent 70%)`,
            `radial-gradient(circle, hsl(${colorA}) 0%, transparent 70%)`,
            `radial-gradient(circle, hsl(${colorC}) 0%, transparent 70%)`,
          ],
        } : { opacity: 0 }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        style={{ right: "15%", top: "40%", filter: "blur(80px)" }}
      />
    </div>
  );
};

// ==========================================
// 5. ScrollBackground
// ==========================================
const ScrollBackground = () => {
  const { scrollYProgress } = useScroll();

  const orb1Y = useTransform(scrollYProgress, [0, 0.3, 0.6, 1], ["10%", "30%", "55%", "80%"]);
  const orb1X = useTransform(scrollYProgress, [0, 0.5, 1], ["15%", "60%", "25%"]);
  const orb1Opacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0.08, 0.12, 0.06, 0.1, 0.05]);
  const orb1Scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.4, 0.9]);

  const orb2Y = useTransform(scrollYProgress, [0, 0.3, 0.6, 1], ["60%", "40%", "20%", "70%"]);
  const orb2X = useTransform(scrollYProgress, [0, 0.5, 1], ["70%", "30%", "65%"]);
  const orb2Opacity = useTransform(scrollYProgress, [0, 0.3, 0.6, 1], [0.06, 0.1, 0.14, 0.06]);
  const orb2Scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.2, 0.8, 1.3]);

  const orb3Y = useTransform(scrollYProgress, [0, 0.4, 0.8, 1], ["80%", "50%", "25%", "60%"]);
  const orb3X = useTransform(scrollYProgress, [0, 0.5, 1], ["40%", "80%", "50%"]);
  const orb3Opacity = useTransform(scrollYProgress, [0, 0.4, 0.7, 1], [0.04, 0.08, 0.12, 0.05]);

  const gridOpacity = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], [0.15, 0.05, 0.05, 0.1]);
  const gridY = useTransform(scrollYProgress, [0, 1], ["0px", "-200px"]);
  const noiseOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.03, 0.06, 0.03]);

  const beamTop = useTransform(scrollYProgress, [0, 1], ["20%", "80%"]);
  const beamOpacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0, 0.15, 0.08, 0.12, 0]);
  const lineLeft = useTransform(scrollYProgress, [0, 1], ["30%", "70%"]);
  const lineOpacity = useTransform(scrollYProgress, [0, 0.3, 0.6, 1], [0, 0.1, 0.06, 0]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <motion.div className="absolute inset-0 grid-bg" style={{ opacity: gridOpacity, y: gridY }} />
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full will-change-transform"
        style={{ top: orb1Y, left: orb1X, opacity: orb1Opacity, scale: orb1Scale, background: "radial-gradient(circle, hsl(217 91% 60%) 0%, transparent 70%)", filter: "blur(100px)" }}
      />
      <motion.div
        className="absolute w-[450px] h-[450px] rounded-full will-change-transform"
        style={{ top: orb2Y, left: orb2X, opacity: orb2Opacity, scale: orb2Scale, background: "radial-gradient(circle, hsl(270 70% 60%) 0%, transparent 70%)", filter: "blur(120px)" }}
      />
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full will-change-transform"
        style={{ top: orb3Y, left: orb3X, opacity: orb3Opacity, background: "radial-gradient(circle, hsl(185 80% 55%) 0%, transparent 70%)", filter: "blur(110px)" }}
      />
      <motion.div
        className="absolute inset-0"
        style={{ opacity: noiseOpacity, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")` }}
      />
      <motion.div
        className="absolute left-0 right-0 h-px will-change-transform"
        style={{ top: beamTop, opacity: beamOpacity, background: "linear-gradient(90deg, transparent, hsl(217 91% 60% / 0.4), hsl(270 70% 60% / 0.3), transparent)" }}
      />
      <motion.div
        className="absolute top-0 bottom-0 w-px will-change-transform"
        style={{ left: lineLeft, opacity: lineOpacity, background: "linear-gradient(180deg, transparent, hsl(185 80% 55% / 0.2), transparent)" }}
      />
    </div>
  );
};

// ==========================================
// 6. Navbar
// ==========================================
const Navbar = ({ onOpenDevs, onOpenInstructor, isDark, onToggleTheme }: { onOpenDevs: () => void; onOpenInstructor: () => void; isDark: boolean; onToggleTheme: () => void }) => {
  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-glass-border"
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">E</span>
          </div>
          <span className="font-display font-bold text-lg text-foreground">EngineViz</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#demo" className="hover:text-foreground transition-colors">Demo</a>
          <a href="#ai" className="hover:text-foreground transition-colors">AI Copilot</a>
          <a href="#journey" className="hover:text-foreground transition-colors">Journey</a>
          <button onClick={onOpenDevs} className="flex items-center gap-1.5 hover:text-primary transition-colors text-primary font-medium tracking-wide">
             <Users className="w-4 h-4"/> Developers
          </button>
        </div>
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <motion.button
            onClick={onToggleTheme}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            className="relative w-9 h-9 flex items-center justify-center border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-muted-foreground hover:text-foreground"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.span key="sun" initial={{ opacity: 0, rotate: -90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 90 }} transition={{ duration: 0.2 }}>
                  <Sun className="w-4 h-4 text-yellow-400" />
                </motion.span>
              ) : (
                <motion.span key="moon" initial={{ opacity: 0, rotate: 90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: -90 }} transition={{ duration: 0.2 }}>
                  <Moon className="w-4 h-4 text-neon-purple" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
          <button
            onClick={onOpenInstructor}
            className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-semibold border border-neon-purple/40 text-neon-purple hover:bg-neon-purple/10 hover:border-neon-purple/70 transition-all tracking-wide backdrop-blur-sm"
          >
            <User className="w-4 h-4" /> Course Instructor
          </button>
          <Link href="/notes">
            <button className="btn-primary-glow text-sm px-5 py-2.5">Get Started</button>
          </Link>
        </div>
      </div>
    </motion.nav>
  );
};

// ==========================================
// 6b. InstructorOverlay
// ==========================================
const INSTRUCTOR = {
  name: "Dr. Somen Bhattacharjee",
  title: "Assistant Professor",
  department: "Electronics and Communication Engineering",
  institution: "IIIT Dharwad",
  qualification: "Ph.D. (IIT Guwahati)",
  avatar: "/assets/somen.jpg",
  bio: "Dr. Somen Bhattacharjee is an Assistant Professor in the Department of Electronics and Communication Engineering at IIIT Dharwad. He completed his Ph.D. from IIT Guwahati and brings deep research expertise to the field of applied electromagnetics and microwave engineering.",
  longBio: "Dr. Bhattacharjee's research spans the analytical and numerical modeling of electromagnetic structures, advanced microwave engineering, and antenna design methodologies. As the course instructor for Analog and Digital Circuits at IIIT Dharwad, he has architected this interactive platform to make complex signal theory visually accessible — bridging the gap between theoretical Maxwell's equations and real-world circuit design.",
  email: "somen@iiitdwd.ac.in",
  profile: "https://www.iiitdwd.ac.in",
  linkedin: "https://linkedin.com",
  specializations: ["Analytical & Numerical Electromagnetics", "Microwave Engineering", "Antenna Theory & Design"],
};

const InstructorOverlay = ({ onClose }: { onClose: () => void }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-3xl flex items-center justify-center p-4 md:p-10"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 30 }}
        transition={{ type: "spring", stiffness: 260, damping: 25 }}
        className="w-full max-w-5xl relative bg-black/80 border border-white/10 shadow-[0_0_120px_rgba(168,85,247,0.2)] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-30 p-2 border border-white/20 bg-black/50 hover:bg-red-500/20 hover:border-red-500/50 text-white transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top accent bar */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-neon-purple to-transparent" />

        <div className="flex flex-col lg:flex-row min-h-[520px]">
          {/* Left — Photo Panel */}
          <div className="relative w-full h-72 lg:h-auto lg:w-2/5 overflow-hidden shrink-0">
            <img
              src={INSTRUCTOR.avatar}
              alt={INSTRUCTOR.name}
              className="w-full h-full object-cover object-top"
            />
            {/* Gradients */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black hidden lg:block pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent lg:hidden pointer-events-none" />
            <div className="absolute inset-0 bg-neon-purple/15 mix-blend-overlay pointer-events-none" />
            {/* Overlay badge */}
            <div className="absolute bottom-4 left-4 right-4 lg:hidden">
              <p className="text-[10px] font-mono tracking-widest uppercase text-neon-purple mb-1">{INSTRUCTOR.title} · {INSTRUCTOR.institution}</p>
              <h2 className="text-2xl font-bold font-display text-white">{INSTRUCTOR.name}</h2>
              <p className="text-xs text-gray-400 mt-0.5">{INSTRUCTOR.qualification}</p>
            </div>
          </div>

          {/* Right — Info Panel */}
          <div className="w-full lg:w-3/5 p-8 md:p-10 flex flex-col relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute -top-10 -right-10 w-72 h-72 bg-neon-purple/10 blur-[100px] pointer-events-none" />

            {/* Name & Title (desktop) */}
            <div className="hidden lg:block mb-6">
              <p className="text-[10px] font-mono tracking-widest uppercase text-neon-purple mb-2">{INSTRUCTOR.title} · {INSTRUCTOR.institution}</p>
              <h2 className="text-4xl font-bold font-display text-white tracking-tight">{INSTRUCTOR.name}</h2>
              <p className="text-sm text-gray-400 mt-1">{INSTRUCTOR.department}</p>
              <p className="text-xs text-gray-500 mt-0.5">{INSTRUCTOR.qualification}</p>
            </div>

            <div className="border-b border-white/10 mb-6" />

            {/* Bio */}
            <p className="text-sm text-gray-300 leading-relaxed relative z-10">
              {expanded ? INSTRUCTOR.longBio : INSTRUCTOR.bio}
            </p>
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-3 text-[11px] font-mono uppercase tracking-widest text-neon-purple hover:text-white transition-colors self-start"
            >
              {expanded ? "▲ Show Less" : "▼ Read More"}
            </button>

            {/* Specializations */}
            <div className="mt-6">
              <p className="text-[10px] font-mono tracking-widest uppercase text-gray-500 mb-3">Specializations</p>
              <div className="flex flex-wrap gap-2">
                {INSTRUCTOR.specializations.map((s, i) => (
                  <span key={i} className="px-3 py-1.5 text-[10px] sm:text-xs font-medium text-neon-purple border border-neon-purple/30 bg-neon-purple/5 tracking-wide">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Contact / Links */}
            <div className="mt-auto pt-8 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-4 font-mono tracking-wider uppercase">
                <Mail className="w-3 h-3" />
                <a href={`mailto:${INSTRUCTOR.email}`} className="text-gray-300 hover:text-neon-purple transition-colors">{INSTRUCTOR.email}</a>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={`mailto:${INSTRUCTOR.email}`}
                  className="flex items-center justify-center gap-2 px-5 py-3 bg-neon-purple/20 border border-neon-purple/40 text-neon-purple hover:bg-neon-purple/30 transition-all text-sm font-semibold tracking-wide"
                >
                  <Mail className="w-4 h-4" /> Send Email
                </a>
                <a
                  href={INSTRUCTOR.profile}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 px-5 py-3 border border-white/10 bg-white/5 text-gray-200 hover:bg-white/10 hover:border-white/30 transition-all text-sm font-semibold tracking-wide"
                >
                  <Code2 className="w-4 h-4" /> View Profile
                </a>
                <a
                  href={INSTRUCTOR.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 px-5 py-3 border border-white/10 bg-white/5 text-gray-200 hover:bg-white/10 hover:border-white/30 transition-all text-sm font-semibold tracking-wide"
                >
                  <Sparkles className="w-4 h-4" /> LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom accent bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent" />
      </motion.div>
    </motion.div>
  );
};

// ==========================================
// 7. FloatingCard + HeroSection
// ==========================================
const FloatingCard = ({ children, delay, className, style }: { children: React.ReactNode; delay: number; className?: string; style?: React.CSSProperties }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: 10 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 1, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{ transform: `perspective(1000px) rotateY(${mousePos.x * 0.3}deg) rotateX(${-mousePos.y * 0.3}deg)` }}
      className={`glass-card p-5 ${className}`}
    >
      {children}
    </motion.div>
  );
};

const HeroSection = ({ onOpenDevs }: { onOpenDevs: () => void }) => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-background">
        <div className="absolute inset-0 bg-gradient-to-br from-neon-blue/5 via-background to-neon-purple/5 animate-gradient-shift" style={{ backgroundSize: "200% 200%" }} />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-neon-blue/10 blur-[120px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-neon-purple/10 blur-[120px] animate-pulse-glow" style={{ animationDelay: "1.5s" }} />
      </div>

      <ParticleGrid />

      <div className="relative z-10 max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-16">
        <div className="flex-1 text-center lg:text-left">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-block px-4 py-1.5 rounded-full border border-primary/30 text-primary text-sm font-medium mb-8 backdrop-blur-sm bg-primary/5">
              ⚡ Interactive COURSE OF
            </span>
          </motion.div>
          <motion.h1
            className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold font-display leading-[0.95] tracking-tight mb-6"
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15 }}
          >
            ANALOG DIGITAL{" "}<span className="gradient-text">CIRCUITS</span>
          </motion.h1>
          <motion.p
            className="text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}
          >
            A COURSE BY DR. SOMEN BHATTACHARYA
          </motion.p>
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start flex-wrap"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45 }}
          >
            <Link href="/notes">
              <button className="btn-primary-glow text-lg w-full sm:w-auto">Start Learning</button>
            </Link>
            <Link href="/simulation">
              <button className="btn-outline-glow text-lg w-full sm:w-auto">Explore Simulations</button>
            </Link>
            
          </motion.div>
        </div>

        <div className="flex-1 relative hidden lg:flex flex-col gap-5 items-center">
          <FloatingCard delay={0.5} className="w-72 animate-float">
            <div className="text-xs text-muted-foreground font-medium mb-3 uppercase tracking-wider">Graph Simulation</div>
            <svg viewBox="0 0 200 80" className="w-full">
              <defs><linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="hsl(217, 91%, 60%)" /><stop offset="100%" stopColor="hsl(185, 80%, 55%)" /></linearGradient></defs>
              <path d="M0,60 Q25,60 50,30 T100,40 T150,20 T200,35" fill="none" stroke="url(#lineGrad)" strokeWidth="2.5" />
              <path d="M0,60 Q25,60 50,30 T100,40 T150,20 T200,35 V80 H0Z" fill="url(#lineGrad)" opacity="0.08" />
            </svg>
          </FloatingCard>
          <FloatingCard delay={0.7} className="w-64 ml-16 animate-float-slow">
            <div className="text-xs text-muted-foreground font-medium mb-3 uppercase tracking-wider">Control System</div>
            <div className="flex items-center gap-2 text-xs">
              <div className="px-3 py-1.5 rounded-lg border border-primary/30 text-primary bg-primary/5">R(s)</div>
              <span className="text-muted-foreground">→</span>
              <div className="px-3 py-1.5 rounded-lg border border-accent/30 text-accent bg-accent/5">G(s)</div>
              <span className="text-muted-foreground">→</span>
              <div className="px-3 py-1.5 rounded-lg border border-secondary/30 text-secondary bg-secondary/5">C(s)</div>
            </div>
          </FloatingCard>
          <FloatingCard delay={0.9} className="w-72 -ml-8 animate-float" style={{ animationDelay: "2s" } as any}>
            <div className="text-xs text-muted-foreground font-medium mb-3 uppercase tracking-wider">PLL Waveform</div>
            <svg viewBox="0 0 200 50" className="w-full">
              <path d="M0,25 Q10,5 20,25 T40,25 T60,25 T80,25 T100,25 T120,25 T140,25 T160,25 T180,25 T200,25" fill="none" stroke="hsl(270, 70%, 60%)" strokeWidth="2" />
              <path d="M0,25 Q10,45 20,25 T40,25 T60,25 T80,25 T100,25 T120,25 T140,25 T160,25 T180,25 T200,25" fill="none" stroke="hsl(185, 80%, 55%)" strokeWidth="2" opacity="0.6" />
            </svg>
          </FloatingCard>
        </div>
      </div>

      <motion.div className="absolute bottom-10 left-1/2 -translate-x-1/2" animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-1.5">
          <div className="w-1.5 h-3 rounded-full bg-primary/60" />
        </div>
      </motion.div>
    </section>
  );
};

// ==========================================
// 8. FeaturesSection
// ==========================================
const features = [
  { icon: BarChart3, title: "Real-time Graph Simulation", description: "Visualize transfer functions, step responses, and Bode plots with interactive controls." },
  { icon: Cpu, title: "PLL & Control System Visualizer", description: "Explore phase-locked loops and control systems with dynamic block diagrams." },
  { icon: Bot, title: "AI Copilot for Doubts", description: "Ask any engineering question and get clear, visual explanations instantly." },
  { icon: BookOpen, title: "Topic-wise Structured Learning", description: "Master concepts progressively from basics to advanced, with guided paths." },
  { icon: HelpCircle, title: "Interactive Questions", description: "Test your understanding with adaptive questions tied to each simulation." },
];

const FeatureCard = ({ feature, index }: { feature: typeof features[0]; index: number }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60, filter: "blur(10px)" }}
      animate={isInView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
      transition={{ duration: 0.7, delay: index * 0.12, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="glass-card-hover p-8 group cursor-default"
    >
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors duration-300">
        <feature.icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="text-xl font-semibold font-display mb-3 text-foreground">{feature.title}</h3>
      <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
    </motion.div>
  );
};

const FeaturesSection = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [100, -100]);

  return (
    <section className="section-padding relative overflow-hidden" ref={sectionRef}>
      <SectionOrbs colorA="217 91% 60%" colorB="270 70% 60%" colorC="185 80% 55%" />
      <motion.div className="absolute inset-0 pointer-events-none" style={{ y: bgY }}>
        <div className="absolute top-20 right-10 w-64 h-64 rounded-full bg-neon-purple/5 blur-[100px]" />
        <div className="absolute bottom-20 left-10 w-48 h-48 rounded-full bg-neon-cyan/5 blur-[80px]" />
      </motion.div>
      <div className="max-w-7xl mx-auto relative z-10">
        <ParallaxLayer speed={-0.15}>
          <motion.div className="text-center mb-20" initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}>
            <span className="text-primary text-sm font-semibold uppercase tracking-widest mb-4 block">Features</span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-display mb-6">
              Everything you need to{" "}<span className="gradient-text">master ADC</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Powerful tools designed to make complex concepts intuitive and engaging.</p>
          </motion.div>
        </ParallaxLayer>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

// ==========================================
// 9. InteractiveDemoSection
// ==========================================
const InteractiveDemoSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [frequency, setFrequency] = useState(1);
  const [amplitude, setAmplitude] = useState(1);
  const [damping, setDamping] = useState(0.3);

  const data = useMemo(() => {
    return Array.from({ length: 100 }, (_, i) => {
      const t = i * 0.1;
      const value = amplitude * Math.exp(-damping * t) * Math.sin(2 * Math.PI * frequency * t);
      return { t: t.toFixed(1), value: parseFloat(value.toFixed(3)) };
    });
  }, [frequency, amplitude, damping]);

  return (
    <section className="section-padding relative overflow-hidden" ref={ref}>
      <SectionOrbs colorA="185 80% 55%" colorB="217 91% 60%" colorC="270 70% 60%" />
      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}>
          <span className="text-accent text-sm font-semibold uppercase tracking-widest mb-4 block">Interactive Demo</span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-display mb-6">
            <span className="gradient-text-accent">Play</span> with parameters
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">Adjust values and watch the system respond in real-time.</p>
        </motion.div>
        <motion.div className="glass-card p-8 lg:p-10" initial={{ opacity: 0, y: 40 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.2 }}>
          <div className="grid lg:grid-cols-[1fr_280px] gap-8">
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(228 15% 15%)" />
                  <XAxis dataKey="t" stroke="hsl(215 20% 55%)" fontSize={12} tickLine={false} />
                  <YAxis stroke="hsl(215 20% 55%)" fontSize={12} tickLine={false} />
                  <Tooltip contentStyle={{ background: "hsl(228 20% 8%)", border: "1px solid hsl(228 15% 20%)", borderRadius: "12px", color: "hsl(210 40% 95%)", fontSize: "13px" }} />
                  <Line type="monotone" dataKey="value" stroke="url(#demoGrad)" strokeWidth={2.5} dot={false} animationDuration={300} />
                  <defs>
                    <linearGradient id="demoGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="hsl(185, 80%, 55%)" />
                      <stop offset="100%" stopColor="hsl(217, 91%, 60%)" />
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-6">
              <div className="text-sm font-semibold text-foreground uppercase tracking-wider mb-2">Parameters</div>
              {[
                { label: "Frequency (ω)", value: frequency, set: setFrequency, min: 0.1, max: 3, step: 0.1 },
                { label: "Amplitude (A)", value: amplitude, set: setAmplitude, min: 0.1, max: 2, step: 0.1 },
                { label: "Damping (ζ)", value: damping, set: setDamping, min: 0, max: 1, step: 0.05 },
              ].map(({ label, value, set, min, max, step }) => (
                <div key={label}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="text-primary font-mono font-semibold">{value.toFixed(2)}</span>
                  </div>
                  <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(parseFloat(e.target.value))} className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-muted accent-primary" />
                </div>
              ))}
              <div className="mt-auto pt-4 border-t border-border">
                <p className="text-xs text-muted-foreground leading-relaxed">Damped sinusoidal response: A·e<sup>-ζt</sup>·sin(2πωt)</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// ==========================================
// 10. AICopilotSection
// ==========================================
const aiMessages = [
  { role: "user" as const, text: "What happens when the damping ratio is greater than 1?" },
  { role: "ai" as const, text: "When ζ > 1, the system is overdamped. It returns to equilibrium without oscillating, but slower than critically damped (ζ = 1). The response decays exponentially." },
  { role: "user" as const, text: "Can you show the step response?" },
  { role: "ai" as const, text: "Here's the step response for ζ = 1.5. Notice how it smoothly approaches the final value with no overshoot — that's the key characteristic of an overdamped system." },
];

const AICopilotSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const chatY = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const textY = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <section className="section-padding relative overflow-hidden" ref={ref}>
      <SectionOrbs colorA="270 70% 60%" colorB="185 80% 55%" colorC="217 91% 60%" />
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -40 }} animate={isInView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.8 }} style={{ y: textY }}>
            <span className="text-secondary text-sm font-semibold uppercase tracking-widest mb-4 block">AI Copilot</span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-display mb-6 leading-tight">
              Ask anything.{" "}<span className="gradient-text">Understand everything.</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">Our AI copilot understands engineering deeply. Ask questions in natural language and get visual, contextual explanations.</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 40, rotateY: -5 }}
            animate={isInView ? { opacity: 1, x: 0, rotateY: 0 } : {}}
            transition={{ duration: 1, delay: 0.2 }}
            className="glass-card p-6 space-y-4"
            style={{ y: chatY, perspective: "1000px" }}
          >
            {aiMessages.map((msg, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: 0.4 + i * 0.15 }} className="flex gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-primary/10" : "bg-secondary/10"}`}>
                  {msg.role === "user" ? <User className="w-4 h-4 text-primary" /> : <Bot className="w-4 h-4 text-secondary" />}
                </div>
                <div className={`text-sm leading-relaxed rounded-xl px-4 py-3 ${msg.role === "user" ? "bg-muted/50 text-foreground" : "bg-secondary/5 border border-secondary/10 text-foreground/90"}`}>
                  {msg.text}
                </div>
              </motion.div>
            ))}
            <div className="pt-2">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-muted/30">
                <span className="text-sm text-muted-foreground">Ask a question...</span>
                <div className="ml-auto w-2 h-4 bg-primary/60 rounded-sm animate-pulse" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

// ==========================================
// 11. ScrollExperienceSection
// ==========================================
const panels = [
  { icon: BookOpen, title: "Theory", description: "Start with core concepts and mathematical foundations.", color: "primary" },
  { icon: BarChart3, title: "Graph", description: "Visualize the theory with interactive, dynamic graphs.", color: "accent" },
  { icon: Cpu, title: "Simulation", description: "Run simulations to test different parameters and scenarios.", color: "secondary" },
  { icon: CheckCircle, title: "Result", description: "Validate your understanding with results and assessments.", color: "primary" },
];

const ScrollExperienceSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);

  return (
    <section ref={containerRef} className="relative h-[300vh]">
      <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 mb-12">
          <span className="text-primary text-sm font-semibold uppercase tracking-widest mb-4 block">Learning Journey</span>
          <h2 className="text-4xl sm:text-5xl font-bold font-display">From theory to <span className="gradient-text">mastery</span></h2>
        </div>
        <motion.div className="flex gap-8 px-6" style={{ x }}>
          {panels.map((panel, i) => (
            <div key={panel.title} className="glass-card p-10 min-w-[400px] sm:min-w-[500px] flex flex-col gap-6 shrink-0">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${panel.color === "primary" ? "bg-primary/10" : panel.color === "accent" ? "bg-accent/10" : "bg-secondary/10"}`}>
                  <panel.icon className={`w-7 h-7 ${panel.color === "primary" ? "text-primary" : panel.color === "accent" ? "text-accent" : "text-secondary"}`} />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Step {i + 1}</div>
                  <h3 className="text-2xl font-bold font-display text-foreground">{panel.title}</h3>
                </div>
              </div>
              <p className="text-muted-foreground text-lg leading-relaxed">{panel.description}</p>
              <div className="mt-auto pt-6 border-t border-border">
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className={`h-full rounded-full ${panel.color === "primary" ? "bg-primary" : panel.color === "accent" ? "bg-accent" : "bg-secondary"}`} style={{ width: `${(i + 1) * 25}%` }} />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// ==========================================
// 12. StatsSection
// ==========================================
const stats = [
  { value: 10000, suffix: "+", label: "Students Learning" },
  { value: 500, suffix: "+", label: "Simulations Built" },
  { value: 50, suffix: "+", label: "Engineering Topics" },
  { value: 98, suffix: "%", label: "Satisfaction Rate" },
];

const AnimatedCounter = ({ target, suffix, inView }: { target: number; suffix: string; inView: boolean }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 2000;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, target]);

  return (
    <span className="gradient-text text-5xl sm:text-6xl lg:text-7xl font-bold font-display">
      {count.toLocaleString()}{suffix}
    </span>
  );
};

const StatsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.9, 1, 0.95]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.5, 1, 1, 0.5]);

  return (
    <section className="section-padding relative" ref={ref}>
      <SectionOrbs colorA="217 91% 60%" colorB="185 80% 55%" colorC="270 70% 60%" />
      <motion.div className="max-w-6xl mx-auto relative z-10" style={{ scale, opacity }}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 text-center">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: i * 0.1 }}>
              <AnimatedCounter target={stat.value} suffix={stat.suffix} inView={isInView} />
              <p className="text-muted-foreground mt-3 text-sm uppercase tracking-wider">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

// ==========================================
// 13. CTASection
// ==========================================
const CTASection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="section-padding relative overflow-hidden" ref={ref}>
      <SectionOrbs colorA="217 91% 60%" colorB="270 70% 60%" colorC="185 80% 55%" />
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-t from-neon-blue/5 via-background to-background" />
      </div>
      <motion.div className="max-w-4xl mx-auto text-center relative z-10" initial={{ opacity: 0, y: 40 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 1 }}>
        <h2 className="text-4xl sm:text-5xl lg:text-7xl font-bold font-display mb-8 leading-tight">
          Start mastering engineering{" "}<span className="gradient-text">the visual way</span>
        </h2>
        <p className="text-muted-foreground text-lg sm:text-xl mb-12 max-w-2xl mx-auto">Join thousands of students using interactive simulations to build deep engineering intuition.</p>
        <Link href="/notes">
          <motion.button className="btn-primary-glow text-lg px-12 py-5 neon-glow" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
            Get Started Free
          </motion.button>
        </Link>
      </motion.div>
    </section>
  );
};

// ==========================================
// 14. Footer
// ==========================================
const Footer = () => (
  <footer className="border-t border-border py-12 px-6">
    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
          <span className="text-primary-foreground font-bold text-xs">E</span>
        </div>
        <span className="font-display font-semibold text-foreground">EngineViz</span>
      </div>
      <p className="text-sm text-muted-foreground">© 2026 EngineViz. All rights reserved.</p>
    </div>
  </footer>
);

// ==========================================
// 15. Main Landing Page (Index) & Developer Overlay
// ==========================================
const DEVELOPERS = [
  { id: 'kuldeep', name: "Kuldeep Sharma", role: "AIML integration and frontend developer ", avatar: "/assets/kuldeep.png", bio: "made and integrated ML and ai in making co pilot anad design frontend layout", tech: ["System Design", "Curriculum Architecture", "Mathematical Modeling", "DSP"] },
  { id: 'frontend', name: "Puneet Bansal", role: "Backend developer ", avatar: "/assets/puneet.png", bio: "Designed and implemented the high-fidelity glassmorphic interface, ensuring 60fps animations across all interactive modules.", longBio: "Responsible for crafting the absolute entirety of the visual language. Utilizing modern design tokens and utility-first CSS, this developer mapped the Next.js routing structures, built the persistent copilot UI overlays, and engineered the incredibly performant interactive Graph lab utilizing Recharts.", tech: ["Next.js App Router", "Tailwind CSS v4", "Framer Motion", "Recharts"] },
  { id: 'ai', name: "Sachin Kumawat", role: "UI UX developer", avatar: "https://api.dicebear.com/9.x/micah/svg?seed=Sachin&backgroundColor=10b981", bio: "Engineered the AI diagnostic tutor and the conversational Copilot. Wired the Gemini SDK into the Next.js runtime.", longBio: "This developer focused heavily on making the platform 'intelligent'. From orchestrating the Web Speech API dictation mechanics to mapping complex textbook context directly into the Gemini Flash Lite payload, they built the logic that automatically evaluates student quiz performance.", tech: ["Gemini Flash Lite", "AI SDK", "React-Markdown", "KaTeX", "Web Speech API"] },
  { id: 'math', name: "Pradeep Suttar", role: "Mathematical Engine Coder", avatar: "/assets/pradeep.png", bio: "Translated complex Analog and Digital theorems into optimized JavaScript calculation loops.", longBio: "Tasked with ensuring the simulations didn't just look pretty, but were mathematically precise. This developer mapped inverse exponentials, harmonic series injections, and algorithmic signal discretizations into the fast, lightweight arrays powering the Simulation module.", tech: ["TypeScript", "DSP Algorithms", "Data Visualization", "State Management"] }
];

const DevelopersOverlay = ({ onClose }: { onClose: () => void }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-3xl overflow-y-auto pt-24 pb-12 px-6">
      <button onClick={onClose} className="fixed top-8 right-8 z-50 p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors text-white hover:text-red-400">
        <X className="w-6 h-6" />
      </button>

      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-bold font-display tracking-tight text-white mb-4">
            Meet the <span className="gradient-text">Architects</span>
          </motion.h2>
          <p className="text-gray-400 max-w-2xl mx-auto">Built to revolutionize the way students interact with complex mathematical systems.</p>
        </div>

        <div className="flex flex-col gap-6">
          {DEVELOPERS.map((dev) => {
            const isExpanded = selectedId === dev.id;
            return (
              <motion.div key={dev.id} layoutId={`card-container-${dev.id}`} onClick={() => setSelectedId(isExpanded ? null : dev.id)} className="glass-card hover:border-primary/40 cursor-pointer overflow-hidden group flex flex-col md:flex-row relative bg-black/40 border border-white/10">
                {!isExpanded ? (
                  <div className="p-6 sm:p-8 flex-1 text-center md:text-left flex flex-col justify-center items-center md:items-start group-hover:bg-white/5 transition-colors w-full">
                    <motion.h3 layoutId={`card-name-${dev.id}`} className="text-2xl sm:text-3xl font-bold font-display text-white tracking-wide group-hover:text-primary transition-colors">{dev.name}</motion.h3>
                    <motion.p layoutId={`card-role-${dev.id}`} className="text-[10px] sm:text-xs text-gray-400 font-mono tracking-widest uppercase mt-2 group-hover:text-white transition-colors">{dev.role}</motion.p>
                  </div>
                ) : (
                  <div className="flex flex-col md:flex-row w-full bg-black/90 shadow-[0_0_80px_rgba(168,85,247,0.15)] relative h-auto min-h-[450px] overflow-hidden">
                     <button onClick={(e) => { e.stopPropagation(); setSelectedId(null); }} className="absolute top-6 right-6 w-10 h-10 rounded-none border border-white/20 bg-black/40 hover:bg-white/10 flex items-center justify-center text-white transition-all z-20 backdrop-blur-md group/btn"><X className="w-5 h-5 group-hover/btn:text-red-400 transition-colors" /></button>
                     
                     <motion.div layoutId={`card-image-${dev.id}`} className="w-full h-64 md:h-auto md:w-1/3 relative shrink-0 border-b md:border-b-0 md:border-r border-white/10 overflow-hidden">
                        <img src={dev.avatar} alt={dev.name} className="w-full h-full object-cover object-top" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 pointer-events-none" />
                        <div className="absolute inset-0 bg-neon-purple/20 mix-blend-overlay pointer-events-none" />
                     </motion.div>
                     
                     <div className="w-full md:w-2/3 p-8 md:p-12 flex flex-col justify-center text-left relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] pointer-events-none" />
                        
                        <motion.h3 layoutId={`card-name-${dev.id}`} className="text-3xl sm:text-4xl font-bold font-display text-white mb-2 tracking-tight">{dev.name}</motion.h3>
                        <motion.p layoutId={`card-role-${dev.id}`} className="text-xs sm:text-sm text-primary font-mono tracking-widest uppercase mb-8 border-b border-white/10 pb-6">{dev.role}</motion.p>
                        
                        <motion.p layoutId={`card-bio-${dev.id}`} className="text-sm sm:text-base text-gray-300 leading-relaxed mb-8 font-light relative z-10">{dev.longBio}</motion.p>
                        
                        <div className="bg-white/5 border border-white/10 rounded-none p-5 mt-auto relative z-10 backdrop-blur-md">
                          <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-3 mb-4"><Sparkles className="w-3 h-3 text-neon-purple" /> Frameworks</h4>
                          <div className="flex flex-wrap gap-2">
                            {dev.tech.map((t, i) => (<span key={i} className="px-3 py-1.5 border-l-2 border-neon-purple text-[10px] sm:text-xs font-medium text-white bg-black/40 tracking-wide">{t}</span>))}
                          </div>
                        </div>
                     </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

const Index = () => {
  const [showDevs, setShowDevs] = useState(false);
  const [showInstructor, setShowInstructor] = useState(false);
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="bg-background text-foreground min-h-screen overflow-x-hidden">
      <CursorGlow />
      <ScrollBackground />
      <div className="relative z-10">
        <Navbar onOpenDevs={() => setShowDevs(true)} onOpenInstructor={() => setShowInstructor(true)} isDark={isDark} onToggleTheme={toggleTheme} />
        <HeroSection onOpenDevs={() => setShowDevs(true)} />
        <div id="features"><FeaturesSection /></div>
        <div id="demo"><InteractiveDemoSection /></div>
        <div id="ai"><AICopilotSection /></div>
        <div id="journey"><ScrollExperienceSection /></div>
        <StatsSection />
        <CTASection />
        <Footer />
      </div>
      <AnimatePresence>
        {showDevs && <DevelopersOverlay onClose={() => setShowDevs(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showInstructor && <InstructorOverlay onClose={() => setShowInstructor(false)} />}
      </AnimatePresence>
    </div>
  );
};

export default Index;


// ==========================================
// ==========================================
// CSS (index.css) — paste into your index.css
// ==========================================
// ==========================================
/*
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 228 15% 5%;
    --foreground: 210 40% 95%;
    --card: 228 20% 8%;
    --card-foreground: 210 40% 95%;
    --popover: 228 20% 8%;
    --popover-foreground: 210 40% 95%;
    --primary: 217 91% 60%;
    --primary-foreground: 228 15% 5%;
    --secondary: 270 70% 60%;
    --secondary-foreground: 210 40% 98%;
    --muted: 228 15% 12%;
    --muted-foreground: 215 20% 55%;
    --accent: 185 80% 55%;
    --accent-foreground: 228 15% 5%;
    --destructive: 0 84% 60%;
    --destructive-foreground: 210 40% 98%;
    --border: 228 15% 15%;
    --input: 228 15% 15%;
    --ring: 217 91% 60%;
    --radius: 0.75rem;
    --neon-blue: 217 91% 60%;
    --neon-purple: 270 70% 60%;
    --neon-cyan: 185 80% 55%;
    --neon-pink: 330 80% 60%;
    --glass-bg: 228 20% 10%;
    --glass-border: 228 15% 20%;
    --gradient-primary: linear-gradient(135deg, hsl(217 91% 60%), hsl(270 70% 60%));
    --gradient-accent: linear-gradient(135deg, hsl(185 80% 55%), hsl(217 91% 60%));
    --gradient-glow: linear-gradient(135deg, hsl(270 70% 60%), hsl(330 80% 60%));
  }
}

@layer base {
  * { @apply border-border; }
  body {
    @apply bg-background text-foreground font-sans antialiased;
    font-family: 'Inter', system-ui, sans-serif;
  }
  h1, h2, h3, h4, h5, h6 {
    font-family: 'Space Grotesk', 'Inter', system-ui, sans-serif;
  }
}

@layer components {
  .glass {
    @apply bg-muted/30 backdrop-blur-xl border border-glass-border rounded-2xl;
  }
  .glass-card {
    @apply bg-muted/20 backdrop-blur-lg border border-glass-border rounded-2xl;
    box-shadow: 0 8px 32px hsl(var(--neon-blue) / 0.05), inset 0 1px 0 hsl(var(--foreground) / 0.05);
  }
  .glass-card-hover {
    @apply glass-card transition-all duration-500;
  }
  .glass-card-hover:hover {
    box-shadow: 0 8px 40px hsl(var(--neon-blue) / 0.15), 0 0 60px hsl(var(--neon-purple) / 0.08), inset 0 1px 0 hsl(var(--foreground) / 0.08);
    @apply border-primary/30 scale-[1.02];
  }
  .neon-glow {
    box-shadow: 0 0 20px hsl(var(--neon-blue) / 0.3), 0 0 40px hsl(var(--neon-purple) / 0.15), 0 0 80px hsl(var(--neon-blue) / 0.05);
  }
  .neon-text {
    text-shadow: 0 0 20px hsl(var(--neon-blue) / 0.5), 0 0 40px hsl(var(--neon-purple) / 0.3);
  }
  .gradient-text {
    @apply bg-clip-text text-transparent;
    background-image: var(--gradient-primary);
  }
  .gradient-text-accent {
    @apply bg-clip-text text-transparent;
    background-image: var(--gradient-accent);
  }
  .btn-primary-glow {
    @apply relative px-8 py-4 rounded-xl font-semibold text-primary-foreground overflow-hidden transition-all duration-300;
    background-image: var(--gradient-primary);
  }
  .btn-primary-glow:hover {
    box-shadow: 0 0 30px hsl(var(--neon-blue) / 0.4), 0 0 60px hsl(var(--neon-purple) / 0.2);
    @apply scale-105;
  }
  .btn-outline-glow {
    @apply relative px-8 py-4 rounded-xl font-semibold border border-primary/40 text-foreground backdrop-blur-sm transition-all duration-300;
    background: hsl(var(--primary) / 0.05);
  }
  .btn-outline-glow:hover {
    @apply border-primary/70;
    background: hsl(var(--primary) / 0.1);
    box-shadow: 0 0 20px hsl(var(--neon-blue) / 0.2);
  }
  .section-padding {
    @apply py-32 px-6 md:px-12 lg:px-20;
  }
  .grid-bg {
    background-image: linear-gradient(hsl(var(--border) / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border) / 0.3) 1px, transparent 1px);
    background-size: 60px 60px;
  }
}

@layer utilities {
  .text-balance { text-wrap: balance; }
}

::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: hsl(var(--background)); }
::-webkit-scrollbar-thumb { background: hsl(var(--muted-foreground) / 0.3); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: hsl(var(--muted-foreground) / 0.5); }
*/


// ==========================================
// ==========================================
// Tailwind Config (tailwind.config.ts)
// ==========================================
// ==========================================
/*
import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/** /*.{ts,tsx}", "./components/** /*.{ts,tsx}", "./app/** /*.{ts,tsx}", "./src/** /*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: { center: true, padding: "2rem", screens: { "2xl": "1400px" } },
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        neon: { blue: "hsl(var(--neon-blue))", purple: "hsl(var(--neon-purple))", cyan: "hsl(var(--neon-cyan))", pink: "hsl(var(--neon-pink))" },
        glass: { bg: "hsl(var(--glass-bg))", border: "hsl(var(--glass-border))" },
      },
      borderRadius: { lg: "var(--radius)", md: "calc(var(--radius) - 2px)", sm: "calc(var(--radius) - 4px)" },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        "float": { "0%, 100%": { transform: "translateY(0px)" }, "50%": { transform: "translateY(-20px)" } },
        "float-slow": { "0%, 100%": { transform: "translateY(0px) rotate(0deg)" }, "50%": { transform: "translateY(-10px) rotate(2deg)" } },
        "pulse-glow": { "0%, 100%": { opacity: "0.4" }, "50%": { opacity: "0.8" } },
        "gradient-shift": { "0%": { backgroundPosition: "0% 50%" }, "50%": { backgroundPosition: "100% 50%" }, "100%": { backgroundPosition: "0% 50%" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "float": "float 6s ease-in-out infinite",
        "float-slow": "float-slow 8s ease-in-out infinite",
        "pulse-glow": "pulse-glow 3s ease-in-out infinite",
        "gradient-shift": "gradient-shift 8s ease infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
*/
