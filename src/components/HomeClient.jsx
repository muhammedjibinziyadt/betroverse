"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import {
  trackContactClick,
  trackEmailClick,
  trackEnquirySubmit,
  trackWhatsAppClick,
} from "@/lib/gtag";
import { attachInteractiveCardTilt } from "@/lib/cardTilt";
import { attachSectionTypewriter } from "@/lib/sectionTypewriter";

const SERVICES_ITEMS = [
  {
    num: "01",
    title: "PERSONAL BRANDING",
    desc: "Build a strong personal identity with content and storytelling that makes you the face of your business.",
    icon: (
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="16" cy="10.5" r="4.5" />
        <path d="M6.5 26.5c0-4.8 4.2-8 9.5-8s9.5 3.2 9.5 8" />
      </svg>
    ),
  },
  {
    num: "02",
    title: "SOCIAL MEDIA",
    desc: "Complete social media management, creative content development and strategic campaigns designed to increase engagement and grow your audience.",
    icon: (
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="8.5" y="4.5" width="15" height="23" rx="3.2" />
        <polygon points="14,12.5 14,19.5 20,16" />
      </svg>
    ),
  },
  {
    num: "03",
    title: "PERFORMANCE MARKETING",
    desc: "Data-driven Meta and Google ads focused on quality leads, sales and clear monthly reporting.",
    icon: (
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4.5,23 11.5,16 16.5,20 27.5,9" />
        <polyline points="20.5,9 27.5,9 27.5,16" />
      </svg>
    ),
  },
  {
    num: "04",
    title: "LOGO BRANDING",
    desc: "Logo and visual identity design that makes every business instantly recognisable.",
    icon: (
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="16" cy="16" r="11" />
        <polygon points="16,10.5 21.5,20.5 10.5,20.5" />
      </svg>
    ),
  },
  {
    num: "05",
    title: "WEB AND APP DEVELOPMENT",
    desc: "Fast, responsive websites and apps that turn visitors into enquiries.",
    icon: (
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4.5" y="6.5" width="23" height="19" rx="2.8" />
        <line x1="4.5" y1="11.5" x2="27.5" y2="11.5" />
        <polyline points="12.5,16 9.5,19 12.5,22" />
        <polyline points="19.5,16 22.5,19 19.5,22" />
      </svg>
    ),
  },
  {
    num: "06",
    title: "AI REELS",
    desc: "AI-powered short-form videos that grab attention and drive production value.",
    icon: (
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 5 L16 11 L22 13 L16 15 L14 21 L12 15 L6 13 L12 11 Z" />
        <path d="M23.5 18.5 L24.6 21.4 L27.5 22.5 L24.6 23.6 L23.5 26.5 L22.4 23.6 L19.5 22.5 L22.4 21.4 Z" />
      </svg>
    ),
  },
  {
    num: "07",
    title: "INFLUENCER MARKETING",
    desc: "Collaborations with the right creators, managed from brief to results.",
    icon: (
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="13" cy="11" r="4.2" />
        <path d="M5 25.5c0-4.2 3.5-7.2 8-7.2s8 3 8 7.2" />
        <polygon points="24,6.5 25.3,9.2 28.2,9.6 26.1,11.6 26.6,14.5 24,13.1 21.4,14.5 21.9,11.6 19.8,9.6 22.7,9.2" />
      </svg>
    ),
  },
  {
    num: "08",
    title: "BRAND PROMOTIONAL VIDEOS",
    desc: "Videos for your brand, products and campaigns, from script and shoot to final edit.",
    icon: (
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4.5" y="9" width="16" height="14" rx="2.6" />
        <polygon points="20.5,13.5 27.5,10 27.5,22 20.5,18.5" />
      </svg>
    ),
  },
  {
    num: "09",
    title: "PRODUCT SHOOT VIDEOS",
    desc: "Showcase your products through professional video and photography.",
    icon: (
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="16,4.5 26.5,10.2 26.5,21.8 16,27.5 5.5,21.8 5.5,10.2" />
        <polyline points="5.5,10.2 16,16 26.5,10.2" />
        <line x1="16" y1="16" x2="16" y2="27.5" />
      </svg>
    ),
  },
];

export default function HomeClient({
  initialBrands = [],
  initialHeroAnimation: _initialHeroAnimation,
}) {
  const router = useRouter();
  const [brands, setBrands] = useState(
    initialBrands.filter((b) => b.visible !== false)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [preloaderHidden, setPreloaderHidden] = useState(true);
  const [activeNav, setActiveNav] = useState("#home");
  const [aboutVisible, setAboutVisible] = useState(false);
  const [activeServiceIdx, setActiveServiceIdx] = useState(null);
  const [activeStars, setActiveStars] = useState({
    burst: false,
    star: false,
    sparkle: false,
  });
  const aboutRef = useRef(null);

  const toggleHeroStar = (key) => {
    setActiveStars((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Contact Form State
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [sending, setSending] = useState(false);

  // Subscribe Form State
  const [subscribeEmail, setSubscribeEmail] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setPreloaderHidden(true), 80);

    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    // Refresh brands from MongoDB API to ensure latest order/visibility
    fetch("/api/brands")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.brands) && data.brands.length > 0) {
          setBrands(data.brands.filter((b) => b.visible !== false));
        }
      })
      .catch(() => { });

    // ScrollSpy observer
    const sections = document.querySelectorAll("section[id], header[id]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            if (id && id !== "subscribe") {
              setActiveNav(`#${id}`);
            }
          }
        });
      },
      { root: null, rootMargin: "-20% 0px -60% 0px", threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));

    // BroadcastChannel sync
    let channel = null;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        channel = new BroadcastChannel("betro_portfolio_sync");
        channel.onmessage = (msg) => {
          if (
            msg?.data?.type === "brands_updated" ||
            msg?.data?.type === "brand_logos"
          ) {
            fetch("/api/brands")
              .then((r) => (r.ok ? r.json() : null))
              .then((data) => {
                if (data?.brands) {
                  setBrands(data.brands.filter((b) => b.visible !== false));
                }
              });
          }
        };
      } catch { }
    }

    const cleanupCardTilt = attachInteractiveCardTilt(
      "#services .room__card, #process .process__card"
    );
    const cleanupSectionTypewriter = attachSectionTypewriter();

    // Scoped scroll-reveal observer for About Us section
    let aboutObserver = null;
    const aboutEl = aboutRef.current;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || typeof window.IntersectionObserver !== "function") {
      setAboutVisible(true);
    } else if (aboutEl) {
      aboutObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setAboutVisible(true);
              if (aboutObserver) aboutObserver.disconnect();
            }
          });
        },
        { root: null, rootMargin: "0px 0px -60px 0px", threshold: 0.08 }
      );
      aboutObserver.observe(aboutEl);
    }

    if (typeof window !== "undefined" && typeof window.ScrollReveal !== "undefined") {
      initScrollReveal();
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
      if (aboutObserver) aboutObserver.disconnect();
      if (channel) channel.close();
      cleanupCardTilt();
      cleanupSectionTypewriter();
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [mobileMenuOpen]);

  const initScrollReveal = () => {
    if (typeof window !== "undefined" && typeof window.ScrollReveal !== "undefined") {
      const opt = {
        distance: "24px",
        origin: "bottom",
        duration: 700,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        viewFactor: 0.05,
        mobile: true,
      };
      const sr = window.ScrollReveal();
      sr.reveal(".subscribe__content", { ...opt, delay: 150 });
      sr.reveal(".container .content3", { ...opt, delay: 150 });
    }
  };

  const resolveBrandImageSrc = (rawSrc) => {
    if (!rawSrc || typeof rawSrc !== "string") return "";
    let s = rawSrc.trim();
    if (!s) return "";
    if (/^\/(data:|blob:|https?:)/i.test(s)) {
      s = s.slice(1);
    }
    if (s.startsWith("/") || s.startsWith("//") || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) {
      return s;
    }
    return `/${s}`;
  };

  const parseBrandStyle = (styleStr) => {
    if (!styleStr || typeof styleStr !== "string") return undefined;
    const styleObj = {};
    styleStr.split(";").forEach((decl) => {
      const colonIdx = decl.indexOf(":");
      if (colonIdx === -1) return;
      const prop = decl
        .slice(0, colonIdx)
        .trim()
        .replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
      const val = decl.slice(colonIdx + 1).trim();
      if (prop && val) {
        styleObj[prop] = val;
      }
    });
    return Object.keys(styleObj).length > 0 ? styleObj : undefined;
  };

  const handleHomeContactSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    const nameParts = contactName.trim().split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ");

    try {
      // Save to MongoDB via Next.js API
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email: contactEmail.trim(),
          phone: "",
          service: "General Inquiry",
          message: contactMessage.trim(),
        }),
      });
      if (res.ok) {
        trackEnquirySubmit("home_contact_form", "General Inquiry");
      }

      // Also forward to Google Apps Script (matching legacy behavior)
      const params = new URLSearchParams();
      params.append("First name", firstName);
      params.append("Last name", lastName || "");
      params.append("email", contactEmail.trim());
      params.append("phone", "");
      params.append("service", "General Inquiry");
      fetch(
        "https://script.google.com/macros/s/AKfycbz-YUhYE2JkkqDzCeNjkPikgvSRhwuxOz3PR_FHk-d1Zab_ki5Jnd6C2pIjRfwLOGSN/exec",
        {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: params.toString(),
        }
      ).catch(() => { });

      alert("Thank you! Your message has been sent successfully.");
      setContactName("");
      setContactEmail("");
      setContactMessage("");
    } catch (err) {
      alert("Failed to send message: " + (err.message || err));
    } finally {
      setSending(false);
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    trackContactClick("subscribe_banner_cta");
    router.push(`/contact?email=${encodeURIComponent(subscribeEmail)}`);
  };

  return (
    <>
      <Script
        src="https://unpkg.com/scrollreveal"
        strategy="afterInteractive"
        onLoad={initScrollReveal}
      />

      {/* PRELOADER */}
      <div id="preloader" className={preloaderHidden ? "hide" : ""}>
        <div className="loader"></div>
      </div>

      {/* HEADER */}
      <header className={`site-header hero-site-header${scrolled ? " scrolled" : ""}`}>
        <div className="header-container">
          <div className="logo-container">
            <a href="#home" className="logo-link">
              <img
                src="/images/logo.png"
                alt="Betroverse Logo"
                className="logo-img"
                width="160"
                height="40"
                fetchPriority="high"
              />
            </a>
          </div>

          <nav className="desktop-nav" aria-label="Main Navigation">
            <ul className="nav-menu">
              <li>
                <a href="#home" className={`nav-item${activeNav === "#home" ? " active" : ""}`}>
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className={`nav-item${activeNav === "#about" ? " active" : ""}`}>
                  About
                </a>
              </li>
              <li>
                <a href="#services" className={`nav-item${activeNav === "#services" ? " active" : ""}`}>
                  Services
                </a>
              </li>
              <li>
                <Link href="/portfolio" className="nav-item">
                  Portfolio
                </Link>
              </li>
              <li>
                <a href="#process" className={`nav-item${activeNav === "#process" ? " active" : ""}`}>
                  Process
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  className={`nav-item${activeNav === "#contact" ? " active" : ""}`}
                  onClick={() => trackContactClick("home_header_nav")}
                >
                  Contact
                </a>
              </li>
            </ul>
          </nav>

          <div className="header-actions hero-header-actions">
            <a
              href="https://wa.me/916282528914"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-wa-circle-btn"
              aria-label="Chat on WhatsApp"
              onClick={() => trackWhatsAppClick("home_header_whatsapp_circle")}
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.26-1.38c1.45.79 3.08 1.21 4.78 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.12c-.24.67-1.42 1.29-1.95 1.36-.5.07-1.14.1-1.84-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .39 0 .56.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.78 1.29 1.68 2.09 1.16 1.03 2.14 1.35 2.44 1.5.3.15.48.12.66-.07.18-.2.76-.89.96-1.19.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.07.12.07.72-.17 1.39z" />
              </svg>
            </a>

            <a
              href="https://wa.me/916282528914"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-sweep-btn hero-header-cta"
              onClick={() => trackWhatsAppClick("home_header_get_started")}
            >
              <span className="hero-btn-label">Get Started</span>
            </a>

            <button
              className={`mobile-menu-btn${mobileMenuOpen ? " active" : ""}`}
              id="menu-toggle"
              aria-expanded={mobileMenuOpen}
              aria-label="Open navigation menu"
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <div
          className={`mobile-nav-drawer${mobileMenuOpen ? " open" : ""}`}
          id="mobile-drawer"
          aria-hidden={!mobileMenuOpen}
        >
          <div className="mobile-drawer-header">
            <img src="/images/logo.png" alt="Betroverse Logo" className="logo-img" />
            <button
              className="close-drawer-btn"
              id="close-drawer"
              aria-label="Close navigation menu"
              type="button"
              onClick={() => setMobileMenuOpen(false)}
            >
              <i className="ri-close-line"></i>
            </button>
          </div>

          <ul className="mobile-menu">
            <li>
              <a
                href="#home"
                className={`mobile-nav-item${activeNav === "#home" ? " active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="#about"
                className={`mobile-nav-item${activeNav === "#about" ? " active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </a>
            </li>
            <li>
              <a
                href="#services"
                className={`mobile-nav-item${activeNav === "#services" ? " active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Services
              </a>
            </li>
            <li>
              <Link
                href="/portfolio"
                className="mobile-nav-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                Portfolio
              </Link>
            </li>
            <li>
              <a
                href="#process"
                className={`mobile-nav-item${activeNav === "#process" ? " active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Process
              </a>
            </li>
            <li>
              <a
                href="#contact"
                className={`mobile-nav-item${activeNav === "#contact" ? " active" : ""}`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  trackContactClick("home_mobile_nav");
                }}
              >
                Contact
              </a>
            </li>
          </ul>

          <div className="mobile-drawer-actions">
            <a
              href="https://wa.me/916282528914"
              target="_blank"
              rel="noopener noreferrer"
              className="mobile-cta-btn"
              onClick={() => trackWhatsAppClick("home_mobile_get_started")}
            >
              Get Started
              <i className="ri-arrow-right-line"></i>
            </a>
          </div>
        </div>

        <div
          className={`drawer-overlay${mobileMenuOpen ? " open" : ""}`}
          id="drawer-overlay"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      </header>

      {/* HERO / HOME */}
      <header className="hero-ref-section" id="home">
        <div className="hero-ref-backdrop">
          <div className="hero-ref-ambient-glow" aria-hidden="true"></div>

          {/* Concentric thin orbital rings */}
          <div className="hero-ref-orbits" aria-hidden="true">
            <span className="hero-orbit-ring orbit-1"></span>
            <span className="hero-orbit-ring orbit-2"></span>
            <span className="hero-orbit-ring orbit-3"></span>
          </div>

          {/* Left 3D emerald multi-point starburst (click/tap to float) */}
          <button
            type="button"
            className={`hero-deco hero-deco-btn hero-deco-burst${activeStars.burst ? " is-floating" : ""}`}
            onClick={() => toggleHeroStar("burst")}
            aria-label="Toggle 3D floating starburst animation"
            aria-pressed={activeStars.burst}
          >
            <span className="hero-deco-cue" aria-hidden="true"></span>
            <span className="hero-deco-3d-wrap" aria-hidden="true">
              <svg
                className="hero-deco-svg"
                viewBox="0 0 128 128"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="betroBurstDepth" x1="20" y1="20" x2="112" y2="116" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#14582c" />
                    <stop offset="55%" stopColor="#0b381b" />
                    <stop offset="100%" stopColor="#051c0d" />
                  </linearGradient>
                  <linearGradient id="betroBurstGrad" x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#b8ffd0" />
                    <stop offset="32%" stopColor="#5ee087" />
                    <stop offset="68%" stopColor="#2ea655" />
                    <stop offset="100%" stopColor="#114d26" />
                  </linearGradient>
                  <radialGradient id="betroBurstSheen" cx="38%" cy="32%" r="58%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.62" />
                    <stop offset="48%" stopColor="#9cffbc" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#0a2e16" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* 3D Extruded Back Depth */}
                <path
                  d="M64 11 L75 38 L102 23 L88 51 L119 63 L90 76 L105 104 L76 93 L64 123 L52 93 L23 104 L38 76 L9 63 L40 51 L26 23 L53 38 Z"
                  fill="url(#betroBurstDepth)"
                />
                <path
                  d="M62 8.5 L73 35.5 L100 20.5 L86 48.5 L117 60.5 L88 73.5 L103 101.5 L74 90.5 L62 120.5 L50 90.5 L21 101.5 L36 73.5 L7 60.5 L38 48.5 L24 20.5 L51 35.5 Z"
                  fill="#0f4723"
                />
                {/* Primary Sculpted 3D Face */}
                <path
                  d="M60 6 L71 33 L98 18 L84 46 L115 58 L86 71 L101 99 L72 88 L60 118 L48 88 L19 99 L34 71 L5 58 L36 46 L22 18 L49 33 Z"
                  fill="url(#betroBurstGrad)"
                />
                {/* Faceted 3D Bevel Lighting Planes */}
                <path d="M60 6 L71 33 L60 60 L49 33 Z" fill="rgba(255,255,255,0.22)" />
                <path d="M22 18 L49 33 L60 60 L36 46 Z" fill="rgba(255,255,255,0.28)" />
                <path d="M5 58 L36 46 L60 60 L34 71 Z" fill="rgba(184,255,208,0.16)" />
                <path d="M86 71 L101 99 L60 60 L115 58 Z" fill="rgba(4,24,11,0.28)" />
                <path d="M72 88 L60 118 L60 60 L101 99 Z" fill="rgba(4,24,11,0.34)" />
                {/* Specular Gloss & Edge Highlight */}
                <path
                  d="M60 6 L71 33 L98 18 L84 46 L115 58 L86 71 L101 99 L72 88 L60 118 L48 88 L19 99 L34 71 L5 58 L36 46 L22 18 L49 33 Z"
                  fill="url(#betroBurstSheen)"
                  stroke="rgba(196,255,216,0.52)"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>

          {/* Upper-right 3D twinkling white sparkle (click/tap to float) */}
          <button
            type="button"
            className={`hero-deco hero-deco-btn hero-deco-sparkle${activeStars.sparkle ? " is-floating" : ""}`}
            onClick={() => toggleHeroStar("sparkle")}
            aria-label="Toggle hero sparkle animation"
            aria-pressed={activeStars.sparkle}
          >
            <span className="hero-deco-3d-wrap" aria-hidden="true">
              <svg
                className="hero-deco-svg"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <radialGradient id="betroSparkleGrad" cx="45%" cy="42%" r="55%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="65%" stopColor="#e6fff0" />
                    <stop offset="100%" stopColor="#9cf3b9" stopOpacity="0.88" />
                  </radialGradient>
                </defs>
                <path
                  d="M20 2 C21.6 14.4 25.6 18.4 38 20 C25.6 21.6 21.6 25.6 20 38 C18.4 25.6 14.4 21.6 2 20 C14.4 18.4 18.4 14.4 20 2 Z"
                  fill="url(#betroSparkleGrad)"
                />
                <path
                  d="M20 6 L20 34 M6 20 L34 20"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </button>

          {/* Lower-right 3D emerald 4-point star (click/tap to float) */}
          <button
            type="button"
            className={`hero-deco hero-deco-btn hero-deco-star${activeStars.star ? " is-floating" : ""}`}
            onClick={() => toggleHeroStar("star")}
            aria-label="Toggle 3D floating star animation"
            aria-pressed={activeStars.star}
          >
            <span className="hero-deco-cue" aria-hidden="true"></span>
            <span className="hero-deco-3d-wrap" aria-hidden="true">
              <svg
                className="hero-deco-svg"
                viewBox="0 0 128 128"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="betroStarDepth" x1="22" y1="22" x2="112" y2="114" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#145a2d" />
                    <stop offset="55%" stopColor="#0b3a1c" />
                    <stop offset="100%" stopColor="#051c0d" />
                  </linearGradient>
                  <linearGradient id="betroStarGrad" x1="16" y1="12" x2="108" y2="110" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#baffd2" />
                    <stop offset="35%" stopColor="#58db82" />
                    <stop offset="70%" stopColor="#28994d" />
                    <stop offset="100%" stopColor="#125028" />
                  </linearGradient>
                  <radialGradient id="betroStarSheen" cx="38%" cy="34%" r="58%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
                    <stop offset="52%" stopColor="#8ef7b1" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#092914" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* 3D Extruded Back Depth */}
                <path
                  d="M64 11 C68 49 82 63 120 67 C82 71 68 85 64 123 C60 85 46 71 8 67 C46 63 60 49 64 11 Z"
                  fill="url(#betroStarDepth)"
                />
                <path
                  d="M62 8.5 C66 46.5 80 60.5 118 64.5 C80 68.5 66 82.5 62 120.5 C58 82.5 44 68.5 6 64.5 C44 60.5 58 46.5 62 8.5 Z"
                  fill="#104924"
                />
                {/* Primary Sculpted 3D Star */}
                <path
                  d="M60 6 C64 44 78 58 116 62 C78 66 64 80 60 118 C56 80 42 66 4 62 C42 58 56 44 60 6 Z"
                  fill="url(#betroStarGrad)"
                />
                {/* Cut-Gem 3D Quadrant Facets */}
                <path d="M60 6 C56 44 42 58 4 62 L60 62 Z" fill="rgba(255,255,255,0.3)" />
                <path d="M60 6 C64 44 78 58 116 62 L60 62 Z" fill="rgba(164,255,194,0.12)" />
                <path d="M116 62 C78 66 64 80 60 118 L60 62 Z" fill="rgba(3,22,9,0.34)" />
                {/* Gloss Highlight + Luminous Rim */}
                <path
                  d="M60 6 C64 44 78 58 116 62 C78 66 64 80 60 118 C56 80 42 66 4 62 C42 58 56 44 60 6 Z"
                  fill="url(#betroStarSheen)"
                  stroke="rgba(196,255,216,0.54)"
                  strokeWidth="1.2"
                />
                <circle cx="52" cy="52" r="5" fill="rgba(255,255,255,0.35)" />
              </svg>
            </span>
          </button>
        </div>

        <div className="hero-ref-inner">
          <div className="hero-ref-badge">
            <span className="hero-badge-dot" aria-hidden="true"></span>
            <span>Growing brands beyond boundaries</span>
          </div>

          <h1 className="hero-ref-heading" aria-label="DIGITAL EXCELLENCE FOR EVERY BUSINESS">
            <span className="hero-heading-line">
              <span className="hero-word" style={{ "--word-idx": 0 }}>DIGITAL</span>{" "}
              <span className="hero-word" style={{ "--word-idx": 1 }}>EXCELLENCE</span>{" "}
              <span className="hero-word" style={{ "--word-idx": 2 }}>FOR</span>
            </span>
            <span className="hero-heading-line">
              <span className="hero-word" style={{ "--word-idx": 3 }}>EVERY</span>{" "}
              <span className="hero-word" style={{ "--word-idx": 4 }}>BUSINESS</span>
            </span>
          </h1>

          <p className="hero-ref-description">
            Our team blends creativity and technology to build digital campaigns
            that take your brand beyond the competition.
          </p>

          <div className="hero-ref-actions">
            <a
              href="https://wa.me/916282528914"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-sweep-btn hero-ref-cta-primary"
              onClick={() => trackWhatsAppClick("home_hero_lets_talk")}
            >
              <span className="hero-btn-label">Let&apos;s Talk &rarr;</span>
            </a>

            <a
              href="#services"
              className="hero-sweep-btn hero-ref-cta-secondary"
            >
              <span className="hero-btn-label">Explore Services</span>
            </a>
          </div>

          <a
            href="#about"
            className="hero-scroll-down-btn"
            aria-label="Scroll to About section"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <polyline points="18 13 12 19 6 13" />
            </svg>
          </a>
        </div>

        {/* Bottom tilted emerald scrolling marquee strip */}
        <div className="hero-marquee-ribbon" aria-hidden="true">
          <div className="hero-ribbon-track">
            <div className="hero-ribbon-group">
              <span>BRAND PROMOTIONAL VIDEOS</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>PERSONAL BRANDING</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>SOCIAL MEDIA MARKETING</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>PERFORMANCE MARKETING</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>WEB &amp; APP DEVELOPMENT</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>AI REELS</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>INFLUENCER MARKETING</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>PRODUCT SHOOT VIDEOS</span>
              <span className="hero-ribbon-star">&#10022;</span>
            </div>
            <div className="hero-ribbon-group">
              <span>BRAND PROMOTIONAL VIDEOS</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>PERSONAL BRANDING</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>SOCIAL MEDIA MARKETING</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>PERFORMANCE MARKETING</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>WEB &amp; APP DEVELOPMENT</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>AI REELS</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>INFLUENCER MARKETING</span>
              <span className="hero-ribbon-star">&#10022;</span>
              <span>PRODUCT SHOOT VIDEOS</span>
              <span className="hero-ribbon-star">&#10022;</span>
            </div>
          </div>
        </div>
      </header>

      {/* ABOUT */}
      <section
        id="about"
        ref={aboutRef}
        className={`about-ref-section${aboutVisible ? " is-inview" : ""}`}
      >
        <div className="about-ref-container">
          <div className="about-ref-header">
            <div className="about-ref-label">
              <span className="about-label-dot" aria-hidden="true"></span>
              <span>THE BETROVERSE PHILOSOPHY</span>
            </div>

            <h2
              className="about-ref-heading"
              aria-label="Ordinary Is Not Our Ambition."
            >
              <span className="about-word" style={{ "--word-idx": 0 }}>Ordinary</span>{" "}
              <span className="about-word about-word-accent" style={{ "--word-idx": 1 }}>Is</span>{" "}
              <span className="about-word about-word-accent" style={{ "--word-idx": 2 }}>Not</span>{" "}
              <span className="about-word about-word-accent" style={{ "--word-idx": 3 }}>Our</span>{" "}
              <span className="about-word about-word-accent" style={{ "--word-idx": 4 }}>Ambition.</span>
            </h2>

            <div className="about-ref-intro">
              <p>
                We believe great brands are not built by following trends. They are
                built by challenging conventions, defining new perspectives, and
                creating lasting relevance.
              </p>
              <p>
                At BetroVerse, we transform business ambitions into powerful brand
                experiences. Through strategic thinking, creative excellence, and
                digital innovation, we help businesses discover their identity,
                strengthen their influence, and unlock new opportunities.
              </p>
              <div className="about-ref-statements">
                <p className="about-statement-muted">
                  We are not here to simply market your business.
                </p>
                <p className="about-statement-highlight">
                  We are here to redefine what your brand can become.
                </p>
              </div>
            </div>
          </div>

          <div className="about-pillars-grid">
            <article className="about-pillar-card" style={{ "--card-idx": 0 }}>
              <div className="about-pillar-top">
                <span className="about-pillar-tag">01 — OUR STORY</span>
                <span className="about-pillar-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19l7-7 3 3-7 7-3-3z" />
                    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                    <path d="M2 2l7.586 7.586" />
                    <circle cx="11" cy="11" r="2" />
                  </svg>
                </span>
              </div>
              <p className="about-pillar-desc">
                We started with a simple vision: make marketing easy to understand
                and effective for every business. Today we serve brands across
                many industries.
              </p>
            </article>

            <article className="about-pillar-card" style={{ "--card-idx": 1 }}>
              <div className="about-pillar-top">
                <span className="about-pillar-tag">02 — MISSION</span>
                <span className="about-pillar-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="12" cy="12" r="1.5" />
                  </svg>
                </span>
              </div>
              <p className="about-pillar-desc">
                To empower brands with high-quality digital strategies that
                deliver measurable results.
              </p>
            </article>

            <article className="about-pillar-card" style={{ "--card-idx": 2 }}>
              <div className="about-pillar-top">
                <span className="about-pillar-tag">03 — VISION</span>
                <span className="about-pillar-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </span>
              </div>
              <p className="about-pillar-desc">
                To be a global leader in digital marketing, turning businesses
                into digital success stories.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* SERVICES */}
              <section id="services" className="services-ref-section">
                <div className="services-ref-container">
                  <div className="services-ref-header">
                    <div className="services-ref-eyebrow">
                      <span className="services-eyebrow-line" aria-hidden="true"></span>
                      <span>What we do</span>
                    </div>

                    <h2 className="services-ref-heading">
                      COMPREHENSIVE SOLUTIONS
                      <br />
                      FOR EVERY BUSINESS HURDLE
                    </h2>

                    <p className="services-ref-subtitle">
                      Choose one service or let us run your whole marketing. Every plan
                      starts from your goals, not a fixed package.
                    </p>
                  </div>

                  <div className="services-ref-grid">
                    {SERVICES_ITEMS.map((item, idx) => {
                      const isActive = activeServiceIdx === idx;
                      return (
                        <button
                          key={item.num}
                          type="button"
                          className={`service-ref-card${isActive ? " is-active" : ""}`}
                          onClick={() => setActiveServiceIdx(idx)}
                          aria-pressed={isActive}
                        >
                          <div className="service-ref-top">
                            <div className="service-ref-top-left">
                              <span className="service-ref-num">{item.num}</span>
                              <span className="service-ref-icon" aria-hidden="true">
                                {item.icon}
                              </span>
                            </div>

                            <span className="service-ref-arrow-badge" aria-hidden="true">
                              <svg
                                className="service-ref-arrow-svg"
                                viewBox="0 0 24 24"
                                width="16"
                                height="16"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.1"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="13 6 19 12 13 18" />
                              </svg>
                            </span>
                          </div>

                          <div className="service-ref-body">
                            <h4 className="service-ref-title">{item.title}</h4>
                            <p className="service-ref-desc">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
            </div>
        </section>

        {/* BRANDS WHO BELIEVE IN US */}
        <section id="brands-section" className="portfolio-brands-section">
          <div className="portfolio-brands-container">
            <div className="top_clint">
              <h5>
                Brands Who <span>Believe</span> in Us
              </h5>
            </div>
            <div className="brands-marquee-container">
              <div className="brands-marquee-track" id="brands-marquee-track">
                {brands.map((b) => {
                  const imgSrc = resolveBrandImageSrc(b.src || b.fallbackSrc);
                  const fallbackSrc = resolveBrandImageSrc(b.fallbackSrc);
                  const companySlug = b.companyId || b.company_id || "independent";
                  const isFullCard = b.fitMode === "full-card";
                  return (
                    <div
                      key={b.id}
                      className={
                        isFullCard
                          ? "brand-marquee-item brand-fit-fullcard"
                          : "brand-marquee-item"
                      }
                      data-brand-id={b.id}
                      onClick={() => router.push(`/portfolio/${companySlug}`)}
                      style={{
                        cursor: "pointer",
                        ...(isFullCard && b.cardBg
                          ? { backgroundColor: b.cardBg }
                          : {}),
                      }}
                    >
                      <img
                        src={imgSrc}
                        alt={b.name || b.companyName || "Brand Logo"}
                        className="brand-logo-img"
                        style={parseBrandStyle(b.style)}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          if (
                            fallbackSrc &&
                            fallbackSrc !== imgSrc &&
                            e.currentTarget.dataset.fallbackApplied !== "1"
                          ) {
                            e.currentTarget.dataset.fallbackApplied = "1";
                            e.currentTarget.src = fallbackSrc;
                          }
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* PROCESS */}
        <section id="process">
          <h6
            className="section__header"
            style={{
              fontSize: "1rem",
              color: "var(--primary-color)",
              textTransform: "uppercase",
              letterSpacing: "2px",
              marginBottom: "0.5rem",
            }}
          >
            Our Process
          </h6>

          <h3 className="section__header">
            How We Partner With <span>Ambitious Brands</span>
          </h3>

          <div className="process__grid">
            <div className="process__card">
              <div className="process__num">01</div>
              <div className="process__icon">
                <i className="ri-compass-3-line"></i>
              </div>
              <h4>Brand Foundation</h4>
              <div className="process__audience">
                For new businesses entering the market.
              </div>
              <p>
                Market research, positioning, naming, identity, messaging and launch
                strategy.
              </p>
            </div>

            <div className="process__card">
              <div className="process__num">02</div>
              <div className="process__icon">
                <i className="ri-refresh-line"></i>
              </div>
              <h4>Brand Transformation</h4>
              <div className="process__audience">
                For existing businesses struggling with their market perception.
              </div>
              <p>
                Brand audit, repositioning, rebranding, communication strategy and
                relaunch.
              </p>
            </div>

            <div className="process__card">
              <div className="process__num">03</div>
              <div className="process__icon">
                <i className="ri-line-chart-line"></i>
              </div>
              <h4>Brand Growth Retainer</h4>
              <div className="process__audience">
                For businesses requiring a long-term marketing partner.
              </div>
              <p>
                Ongoing strategy, campaigns, creative production, digital marketing
                and monthly growth reviews.
              </p>
            </div>

            <div className="process__card">
              <div className="process__num">04</div>
              <div className="process__icon">
                <i className="ri-team-line"></i>
              </div>
              <h4>Outsourced Marketing Department</h4>
              <div className="process__audience">
                For premium businesses without an effective internal marketing team.
              </div>
              <p>
                Complete marketing management, strategic direction, campaign planning,
                execution and performance accountability.
              </p>
            </div>
          </div>
        </section>

        {/* SUBSCRIBE */}
        <section className="section__container6 subscribe__container" id="subscribe">
          <div className="subscribe__content">
            <h2 className="section__header">Register Now to Access Our Services</h2>

            <form onSubmit={handleSubscribe}>
              <input
                type="email"
                name="email"
                placeholder="Enter your email here..."
                value={subscribeEmail}
                onChange={(e) => setSubscribeEmail(e.target.value)}
                required
              />

              <button className="btn" type="submit">
                Continue
                <span>
                  <i className="ri-arrow-right-long-line"></i>
                </span>
              </button>
            </form>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact">
          <div className="container">
            <div className="content3">
              <div className="left-side">
                <div className="address details">
                  <i className="fas fa-map-marker-alt"></i>
                  <div className="topic">Address</div>
                  <div className="text-one">Calicut</div>
                </div>

                <div className="phone details">
                  <i className="fas fa-phone-alt"></i>
                  <div className="topic">Phone</div>
                  <div className="text-one">+918590417077</div>
                </div>

                <a
                  href="mailto:Betroverse@gmail.com"
                  className="email details"
                  onClick={() => trackEmailClick("home_contact_section")}
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  <i className="fas fa-envelope"></i>
                  <div className="topic">Email</div>
                  <div className="text-one">Betroverse@gmail.com</div>
                </a>
              </div>

              <div className="right-side">
                <div className="topic-text">Send us a message</div>

                <form id="home-contact-form" onSubmit={handleHomeContactSubmit}>
                  <div className="input-box">
                    <input
                      type="text"
                      id="home-contact-name"
                      name="name"
                      placeholder="Enter your name"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="input-box">
                    <input
                      type="email"
                      id="home-contact-email"
                      name="email"
                      placeholder="Enter your email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="input-box message-box">
                    <textarea
                      id="home-contact-message"
                      name="message"
                      placeholder="Enter your message"
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="btn"
                    disabled={sending}
                    style={{
                      width: "100%",
                      borderRadius: "5px",
                      padding: "1rem 2rem",
                      cursor: "pointer",
                    }}
                  >
                    {sending ? "Sending..." : "Send Now"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer>
          <div className="section__container7 footer__container">
            <div className="footer__col">
              <div className="footer__logo">
                <a href="#home">Betroverse</a>
              </div>

              <ul className="footer__socials">
                <li>
                  <a href="#" aria-label="Facebook">
                    <i className="ri-facebook-fill"></i>
                  </a>
                </li>
                <li>
                  <a href="#" aria-label="Twitter">
                    <i className="ri-twitter-fill"></i>
                  </a>
                </li>
                <li>
                  <a href="#" aria-label="Instagram">
                    <i className="ri-instagram-line"></i>
                  </a>
                </li>
                <li>
                  <a href="#" aria-label="Behance">
                    <i className="ri-behance-fill"></i>
                  </a>
                </li>
                <li>
                  <a href="#" aria-label="Dribbble">
                    <i className="ri-dribbble-fill"></i>
                  </a>
                </li>
              </ul>
            </div>

            <div className="footer__col">
              <h4>Quick Links</h4>
              <ul className="footer__links">
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#services">Services</a></li>
                <li><Link href="/portfolio">Portfolio</Link></li>
                <li><a href="#process">Process</a></li>
                <li>
                  <a href="#contact" onClick={() => trackContactClick("home_footer_contact")}>
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div className="footer__col">
              <h4>Support</h4>
              <ul className="footer__links">
                <li>
                  <a href="#contact" onClick={() => trackContactClick("home_footer_help_center")}>
                    Help Center
                  </a>
                </li>
                <li><a href="#">Privacy Policy</a></li>
                <li>
                  <a href="#contact" onClick={() => trackContactClick("home_footer_report_issue")}>
                    Report an Issue
                  </a>
                </li>
                <li>
                  <a href="#contact" onClick={() => trackContactClick("home_footer_get_quote")}>
                    Get a Quote
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer__bar">
            Copyright © 2027 Betroverse. All rights reserved.
          </div>
        </footer>
      </>
      );
}
