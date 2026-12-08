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
  const aboutRef = useRef(null);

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
      const clearCardRevealStyles = (el) => {
        el.style.transform = "";
        el.style.transition = "";
      };
      sr.reveal(".room__card", {
        ...opt,
        interval: 80,
        delay: 100,
        afterReveal: clearCardRevealStyles,
      });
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
        <div className="hero-ref-backdrop" aria-hidden="true">
          <div className="hero-ref-ambient-glow"></div>

          {/* Concentric thin orbital rings */}
          <div className="hero-ref-orbits">
            <span className="hero-orbit-ring orbit-1"></span>
            <span className="hero-orbit-ring orbit-2"></span>
            <span className="hero-orbit-ring orbit-3"></span>
          </div>

          {/* Left glowing emerald multi-point starburst */}
          <svg
            className="hero-deco hero-deco-burst"
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="betroBurstGrad" x1="12" y1="12" x2="108" y2="108" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#86f5aa" />
                <stop offset="55%" stopColor="#4ec873" />
                <stop offset="100%" stopColor="#1b7439" />
              </linearGradient>
            </defs>
            <path
              d="M60 4 L71 31 L98 16 L84 44 L115 56 L86 69 L101 97 L72 86 L60 116 L48 86 L19 97 L34 69 L5 56 L36 44 L22 16 L49 31 Z"
              fill="url(#betroBurstGrad)"
            />
          </svg>

          {/* Upper-right subtle 4-point white sparkle */}
          <svg
            className="hero-deco hero-deco-sparkle"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M18 0 C19.5 13 23 16.5 36 18 C23 19.5 19.5 23 18 36 C16.5 23 13 19.5 0 18 C13 16.5 16.5 13 18 0 Z"
              fill="#ffffff"
            />
          </svg>

          {/* Lower-right glowing 4-point emerald diamond star */}
          <svg
            className="hero-deco hero-deco-star"
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="betroStarGrad" x1="15" y1="15" x2="105" y2="105" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#7cf2a1" />
                <stop offset="52%" stopColor="#4ec873" />
                <stop offset="100%" stopColor="#1f7b3e" />
              </linearGradient>
            </defs>
            <path
              d="M60 4 C64 42 78 56 116 60 C78 64 64 78 60 116 C56 78 42 64 4 60 C42 56 56 42 60 4 Z"
              fill="url(#betroStarGrad)"
            />
          </svg>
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
              <h3 className="about-pillar-title">Born to Challenge the Ordinary.</h3>
              <p className="about-pillar-desc">
                BetroVerse was founded on a simple belief: ambitious businesses
                deserve extraordinary thinking. We bring strategy, creativity, and
                technology together to build brands with purpose, personality, and
                the potential to transcend boundaries.
              </p>
            </article>

            <article className="about-pillar-card" style={{ "--card-idx": 1 }}>
              <div className="about-pillar-top">
                <span className="about-pillar-tag">02 — OUR MISSION</span>
                <span className="about-pillar-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="12" cy="12" r="1.5" />
                  </svg>
                </span>
              </div>
              <h3 className="about-pillar-title">Turn Ambition Into Impact.</h3>
              <p className="about-pillar-desc">
                To empower businesses through transformative brand strategies,
                distinctive creative experiences, and intelligent growth solutions
                that deliver meaningful and lasting value.
              </p>
            </article>

            <article className="about-pillar-card" style={{ "--card-idx": 2 }}>
              <div className="about-pillar-top">
                <span className="about-pillar-tag">03 — OUR VISION</span>
                <span className="about-pillar-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </span>
              </div>
              <h3 className="about-pillar-title">
                Shape Brands. Influence Markets. Inspire the Future.
              </h3>
              <p className="about-pillar-desc">
                To become a globally recognized brand strategy and growth
                consultancy, shaping the next generation of influential and
                forward-thinking businesses.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services">
        <section className="section__container3 room__container">
          <h3>Comprehensive solutions designed to tackle any business hurdle</h3>

          <div className="room__grid">
            <div className="room__card">
              <div className="room__card__image">
                <img src="/images/personal-branding.png" alt="Personal Branding" />
                <div className="room__card__icons"></div>
              </div>
              <div className="room__card__details">
                <h4>Personal Branding</h4>
                <p>
                  Build a powerful personal identity through strategic branding,
                  professional content creation and digital storytelling that helps
                  individuals establish credibility and connect with their audience.
                </p>
              </div>
            </div>

            <div className="room__card">
              <div className="room__card__image">
                <img src="/images/socialm.png" alt="Social Media" />
                <div className="room__card__icons"></div>
              </div>
              <div className="room__card__details">
                <h4>Social Media</h4>
                <p>
                  Complete social media management, creative content development and
                  strategic campaigns designed to increase engagement, grow your
                  audience and strengthen your online presence.
                </p>
              </div>
            </div>

            <div className="room__card">
              <div className="room__card__image">
                <img src="/images/marketting.png" alt="Performance Marketing" />
                <div className="room__card__icons"></div>
              </div>
              <div className="room__card__details">
                <h4>Performance Marketing</h4>
                <p>
                  Data-driven advertising campaigns and targeted marketing
                  strategies designed to generate quality leads, increase
                  conversions and maximise business growth.
                </p>
              </div>
            </div>

            <div className="room__card">
              <div className="room__card__image">
                <img src="/images/graphic.png" alt="Logo Branding" />
                <div className="room__card__icons"></div>
              </div>
              <div className="room__card__details">
                <h4>Logo Branding</h4>
                <p>
                  Professional logo design and complete visual identity solutions
                  that communicate your brand&apos;s personality and create a
                  memorable impression.
                </p>
              </div>
            </div>

            <div className="room__card">
              <div className="room__card__image">
                <img src="/images/web-app-dev.png" alt="Web & App Development" />
                <div className="room__card__icons"></div>
              </div>
              <div className="room__card__details">
                <h4>Web &amp; App Development</h4>
                <p>
                  Modern, responsive website and application development solutions
                  designed to improve user experience, strengthen your digital
                  presence and support business growth.
                </p>
              </div>
            </div>

            <div className="room__card">
              <div className="room__card__image">
                <img src="/images/ai-reels.png" alt="AI Reels" />
                <div className="room__card__icons"></div>
              </div>
              <div className="room__card__details">
                <h4>AI Reels</h4>
                <p>
                  Creative AI-powered reels, engaging short-form videos and
                  innovative visual storytelling designed to capture attention and
                  promote your brand across digital platforms.
                </p>
              </div>
            </div>

            <div className="room__card">
              <div className="room__card__image">
                <img src="/images/influencer-marketing.png" alt="Influencer Marketing" />
                <div className="room__card__icons"></div>
              </div>
              <div className="room__card__details">
                <h4>Influencer Marketing</h4>
                <p>
                  Strategic influencer collaborations and creator-led campaigns that
                  expand brand awareness, build audience trust and increase customer
                  engagement.
                </p>
              </div>
            </div>

            <div className="room__card">
              <div className="room__card__image">
                <img src="/images/brandv.png" alt="Brand Promotional Videos" />
                <div className="room__card__icons"></div>
              </div>
              <div className="room__card__details">
                <h4>Brand Promotional Videos</h4>
                <p>
                  Engaging promotional videos that highlight your brand, products,
                  or campaigns — designed to grab attention and drive conversions.
                </p>
              </div>
            </div>

            <div className="room__card">
              <div className="room__card__image">
                <img src="/images/prodect.png" alt="Product Shoot Videos" />
                <div className="room__card__icons"></div>
              </div>
              <div className="room__card__details">
                <h4>Product Shoot Videos</h4>
                <p>
                  High-quality product videos that focus on details, features, and
                  benefits, helping customers understand and connect with your
                  products.
                </p>
              </div>
            </div>
          </div>
        </section>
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
