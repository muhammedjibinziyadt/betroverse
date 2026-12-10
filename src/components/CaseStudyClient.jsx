"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { trackContactClick, trackWhatsAppClick } from "@/lib/gtag";

export default function CaseStudyClient({ project, allProjects = [] }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [copied, setCopied] = useState(false);

  const data = project || allProjects[0] || {};

  const resolveUrl = (u) => {
    if (!u || typeof u !== "string") return "/images/p1.jpg";
    if (u.startsWith("images/")) return "/" + u;
    return u;
  };

  const sc = data.sectionContent || {};
  const hasCmsMeta = Boolean(data.metaVisibility && typeof data.metaVisibility === "object");
  const metaVis = data.metaVisibility || {};

  // Gallery images for Creative Showcase (prefer structured media.assets if present)
  const showcaseMedia = [];
  if (data.media && Array.isArray(data.media.assets) && data.media.assets.some((a) => a.type === "image" || a.target_section === "creative_showcase")) {
    data.media.assets
      .filter((a) => a && a.status !== "deleted" && a.visible !== false && (a.type === "image" || a.target_section === "creative_showcase") && a.url?.trim())
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
      .forEach((item, i) => {
        const lower = item.url.toLowerCase();
        if (!lower.endsWith(".mp4") && !lower.endsWith(".webm") && !lower.endsWith(".mov")) {
          showcaseMedia.push({
            id: item.id || `asset-${i}`,
            url: resolveUrl(item.url.trim()),
            title: item.caption || item.title || item.name || `${data.companyName || "Visual"} Asset ${i + 1}`,
            caption: item.caption || item.title || "",
          });
        }
      });
  } else if (data.media && Array.isArray(data.media.gallery)) {
    data.media.gallery.forEach((item, i) => {
      if (!item) return;
      if (typeof item === "object") {
        if (item.status === "deleted" || item.visible === false || item.type === "video") return;
        if (item.url?.trim()) {
          showcaseMedia.push({
            id: item.id || `asset-${i}`,
            url: resolveUrl(item.url.trim()),
            title: item.caption || item.title || item.name || `${data.companyName || "Visual"} Asset ${i + 1}`,
            caption: item.caption || item.title || "",
          });
        }
      } else if (typeof item === "string" && item.trim()) {
        const lower = item.toLowerCase();
        if (
          !lower.endsWith(".mp4") &&
          !lower.endsWith(".webm") &&
          !lower.endsWith(".mov") &&
          !lower.includes("youtube.com") &&
          !lower.includes("vimeo.com")
        ) {
          showcaseMedia.push({
            id: `asset-${i}`,
            url: resolveUrl(item.trim()),
            title: `${data.companyName || "Visual"} Asset ${i + 1}`,
            caption: "",
          });
        }
      }
    });
  }

  // Videos for Video Showcase (prefer structured media.assets if present)
  const activeVideos = [];
  if (data.media && Array.isArray(data.media.assets) && data.media.assets.some((a) => a.type === "video" || a.target_section === "video_showcase")) {
    data.media.assets
      .filter((a) => a && a.status !== "deleted" && a.visible !== false && (a.type === "video" || a.target_section === "video_showcase") && a.url?.trim())
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
      .forEach((item, idx) => {
        activeVideos.push({
          url: resolveUrl(item.url.trim()),
          title: item.title || item.caption || item.name || `${data.companyName || "Motion"} Video ${idx + 1}`,
        });
      });
  } else if (data.media && Array.isArray(data.media.videos)) {
    data.media.videos.forEach((item, idx) => {
      if (!item) return;
      if (typeof item === "object" && item.status !== "deleted" && item.visible !== false && item.url?.trim()) {
        activeVideos.push({
          url: resolveUrl(item.url.trim()),
          title: item.title || item.caption || item.name || `${data.companyName || "Motion"} Video ${idx + 1}`,
        });
      } else if (typeof item === "string" && item.trim()) {
        activeVideos.push({
          url: resolveUrl(item.trim()),
          title: `${data.companyName || "Motion"} Video ${idx + 1}`,
        });
      }
    });
  }

  // Related, Prev & Next Projects
  const currentIndex = allProjects.findIndex(
    (cs) =>
      (cs.slug && data.slug && cs.slug.toLowerCase() === data.slug.toLowerCase()) ||
      cs.id === data.id
  );
  const otherProjects = allProjects.filter(
    (cs) =>
      cs.id !== data.id &&
      (!cs.slug || !data.slug || cs.slug.toLowerCase() !== data.slug.toLowerCase())
  );
  const relatedProjects = otherProjects.slice(0, 3);
  const prevStudy = currentIndex > 0 ? allProjects[currentIndex - 1] : null;
  const nextStudy =
    currentIndex >= 0 && currentIndex < allProjects.length - 1
      ? allProjects[currentIndex + 1]
      : null;

  const rotations = [-3.5, 2.5, -1.8, 3.8, -2.4, 4.2, -1.5, 3.0, -2.8, 2.0];
  const zIndexes = [10, 8, 6, 7, 9, 5, 4, 3, 2, 1];
  const spanClasses = ["is-hero", "is-tall", "is-square", "is-wide", "is-medium"];
  const annotationsList = [
    "From Concept to Cravings ↴",
    "Designing Brands that tell Stories ↗",
    "Sweet Moments, Stronger Brands ♡",
    "More Than Dessert, A Story in Every Bite ♡",
  ];

  useEffect(() => {
    const handleKey = (e) => {
      if (lightboxIdx === null) return;
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev !== null && prev < showcaseMedia.length - 1 ? prev + 1 : 0
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev !== null && prev > 0 ? prev - 1 : showcaseMedia.length - 1
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIdx, showcaseMedia.length]);

  const vis = data.sectionVisibility || {};
  const bgConfig = data.backgroundConfig && typeof data.backgroundConfig === "object" ? data.backgroundConfig : null;
  const isFullPageBg = bgConfig?.mode === "full_page";
  const isPerSectionBg = bgConfig?.mode === "per_section";

  const getBgLayerMeta = (layer) => {
    if (!layer) return null;
    const baseStyle = {};
    if (layer.type === "solid" && layer.solidColor) {
      baseStyle.background = layer.solidColor;
    } else if (layer.type === "gradient") {
      if (layer.gradientCss && layer.gradientCss.trim()) {
        baseStyle.background = layer.gradientCss.trim();
      } else {
        const start = layer.gradientStart || "#06080d";
        const end = layer.gradientEnd || "#0d2b1d";
        baseStyle.background =
          layer.gradientType === "radial"
            ? `radial-gradient(circle at top center, ${end} 0%, ${start} 75%)`
            : `linear-gradient(${layer.gradientAngle ?? 135}deg, ${start} 0%, ${end} 100%)`;
      }
    }
    const hasImg = layer.type === "image" && layer.imageUrl && layer.imageUrl.trim();
    const imgStyle = hasImg
      ? {
          backgroundImage: `url('${resolveUrl(layer.imageUrl.trim())}')`,
          backgroundPosition: layer.position || "center center",
          backgroundSize: layer.size || "cover",
          backgroundRepeat: layer.repeat || "no-repeat",
          backgroundAttachment: layer.attachment || "scroll",
          opacity: (layer.imageOpacity ?? 40) / 100,
        }
      : null;
    const ovOpacity = Number(layer.overlayOpacity ?? 0);
    const overlayStyle =
      ovOpacity > 0
        ? {
            backgroundColor: layer.overlayColor || "#06080d",
            opacity: ovOpacity / 100,
          }
        : null;
    return { baseStyle, imgStyle, overlayStyle };
  };

  const fullPageBgMeta = isFullPageBg && bgConfig.fullPage ? getBgLayerMeta(bgConfig.fullPage) : null;
  const getSectionBgMeta = (secKey) => {
    if (!isPerSectionBg || !bgConfig?.sections?.[secKey]?.enabled) return null;
    return getBgLayerMeta(bgConfig.sections[secKey]);
  };

  const renderSectionBgStack = (secMeta) => {
    if (!secMeta || (!secMeta.imgStyle && !secMeta.overlayStyle)) return null;
    return (
      <div className="cs-sec-bg-stack" aria-hidden="true">
        {secMeta.imgStyle && <div className="cs-sec-bg-img-layer" style={secMeta.imgStyle} />}
        {secMeta.overlayStyle && <div className="cs-sec-bg-overlay-layer" style={secMeta.overlayStyle} />}
      </div>
    );
  };

  const shareUrl =
    typeof window !== "undefined" ? encodeURIComponent(window.location.href) : "";
  const shareTitle = encodeURIComponent(
    `Check out ${data.companyName || "Case Study"} by Betroverse Creative Agency`
  );

  // Normalized Dynamic Collections
  const metaItems = [];
  if (metaVis.client !== false && (data.clientName || (!hasCmsMeta && data.companyName))) {
    metaItems.push({ id: "cs-meta-client", label: "Client", value: data.clientName || data.companyName });
  }
  if (metaVis.industry !== false && (data.industry || !hasCmsMeta)) {
    metaItems.push({ id: "cs-meta-industry", label: "Industry", value: data.industry || "Creative Branding" });
  }
  if (metaVis.year !== false && (data.year || !hasCmsMeta)) {
    metaItems.push({ id: "cs-meta-year", label: "Year", value: data.year || "2024 - 2025" });
  }
  if (metaVis.date !== false && data.date) {
    metaItems.push({ id: "cs-meta-date", label: "Date", value: data.date });
  }

  const visibleServicesList =
    Array.isArray(data.serviceItems) && data.serviceItems.length > 0
      ? data.serviceItems.filter((s) => s && s.visible !== false && (s.label || "").trim()).map((s) => s.label.trim())
      : Array.isArray(data.services)
      ? data.services.map((s) => (typeof s === "string" ? s : s?.label || "")).filter(Boolean)
      : [];

  const resolvedOverviewItems = Array.isArray(data.overviewItems)
    ? data.overviewItems.filter((it) => it && it.visible !== false && ((it.title || "").trim() || (it.body || "").trim()))
    : data.overview
    ? [
        { key: "challenge", title: "Challenge", body: data.overview.challenge || "Key challenges faced prior to execution." },
        { key: "strategy", title: "Strategy", body: data.overview.strategy || "Tailored strategy developed by Betroverse." },
        { key: "solution", title: "Solution", body: data.overview.solution || "Creative solutions and digital execution." },
        { key: "execution", title: "Execution", body: data.overview.execution || "Production execution and distribution." },
        { key: "results", title: "Results", body: data.overview.results || "Key outcomes and performance milestones." },
      ]
    : [];

  const resolvedMetrics = Array.isArray(data.resultsMetrics)
    ? data.resultsMetrics.filter((m) => m && m.visible !== false && ((m.value || "").trim() || (m.label || "").trim()))
    : data.results
    ? [
        { value: data.results.stat1Num || "+500K", label: data.results.stat1Label || "Total Impressions" },
        { value: data.results.stat2Num || "+45%", label: data.results.stat2Label || "Engagement Growth" },
        { value: data.results.stat3Num || "3.5x", label: data.results.stat3Label || "ROI Increase" },
        { value: data.results.stat4Num || "100%", label: data.results.stat4Label || "Client Satisfaction" },
      ]
    : [];

  const showStoryCard = sc.aboutShowStory !== false && (hasCmsMeta ? Boolean(data.brandStory || data.fullDescription) : true);
  const showGoalsCard = sc.aboutShowGoals !== false && (hasCmsMeta ? Boolean(data.brandGoals || data.projectObjective) : true);

  const hasCustomTestimonialCms = Array.isArray(data.resultsMetrics) || Boolean(data.sectionContent);
  const resolvedQuote = data.results?.feedbackQuote || (!hasCustomTestimonialCms ? "Working with Betroverse transformed our digital presence. Their creative video production and brand strategy delivered measurable business growth!" : "");
  const resolvedAuthor = data.results?.feedbackAuthor || (!hasCustomTestimonialCms ? "Client Leadership Team" : "");
  const resolvedRole = data.results?.feedbackRole || (!hasCustomTestimonialCms ? "Founders & Marketing Directors" : "");
  const showTestimonial = vis.client_testimonial !== false && (resolvedQuote || resolvedAuthor || resolvedRole);

  return (
    <div
      className={`cs-page-wrapper ${isFullPageBg ? "cs-bg-fullpage" : ""}`}
      style={fullPageBgMeta?.baseStyle}
    >
      <link rel="stylesheet" href="/css/case-study.css?v=3.6" />
      {isFullPageBg && fullPageBgMeta && (
        <div className="cs-page-bg-stack" aria-hidden="true">
          {fullPageBgMeta.imgStyle && <div className="cs-page-bg-img-layer" style={fullPageBgMeta.imgStyle} />}
          {fullPageBgMeta.overlayStyle && <div className="cs-page-bg-overlay-layer" style={fullPageBgMeta.overlayStyle} />}
        </div>
      )}

      {/* HEADER */}
      <header className="site-header scrolled">
        <div className="header-container">
          <div className="logo-container">
            <Link href="/" className="logo-link">
              <img src="/images/logo.png" alt="Betroverse Logo" className="logo-img" />
            </Link>
          </div>
          <nav className="desktop-nav" aria-label="Main Navigation">
            <ul className="nav-menu">
              <li><Link href="/#home" className="nav-item">Home</Link></li>
              <li><Link href="/#about" className="nav-item">About</Link></li>
              <li><Link href="/#services" className="nav-item">Services</Link></li>
              <li>
                <Link
                  href="/portfolio"
                  className="nav-item active"
                  style={{ borderBottom: "2px solid var(--primary-color)" }}
                >
                  Portfolio
                </Link>
              </li>
              <li><Link href="/#process" className="nav-item">Process</Link></li>
              <li>
                <Link
                  href="/#contact"
                  className="nav-item"
                  onClick={() => trackContactClick("case_study_header_nav")}
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>
          <div className="header-actions">
            <a
              href="https://wa.me/916282528914"
              target="_blank"
              rel="noopener noreferrer"
              className="cta-btn"
              onClick={() => trackWhatsAppClick("case_study_header_get_started")}
            >
              <span>Get Started</span>
              <i className="ri-arrow-right-line"></i>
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

        {/* Mobile Drawer */}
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
            <li><Link href="/#home" className="mobile-nav-item">Home</Link></li>
            <li><Link href="/#about" className="mobile-nav-item">About</Link></li>
            <li><Link href="/#services" className="mobile-nav-item">Services</Link></li>
            <li><Link href="/portfolio" className="mobile-nav-item active">Portfolio</Link></li>
            <li><Link href="/#process" className="mobile-nav-item">Process</Link></li>
            <li>
              <Link
                href="/#contact"
                className="mobile-nav-item"
                onClick={() => {
                  setMobileMenuOpen(false);
                  trackContactClick("case_study_mobile_nav");
                }}
              >
                Contact
              </Link>
            </li>
          </ul>
          <div className="mobile-drawer-actions">
            <a
              href="https://wa.me/916282528914"
              target="_blank"
              rel="noopener noreferrer"
              className="mobile-cta-btn"
              onClick={() => trackWhatsAppClick("case_study_mobile_get_started")}
            >
              Get Started <i className="ri-arrow-right-line"></i>
            </a>
          </div>
        </div>
        <div
          className={`drawer-overlay${mobileMenuOpen ? " open" : ""}`}
          id="drawer-overlay"
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      </header>

      {/* SECTION 1: HERO SECTION & ORDERED DYNAMIC SECTIONS */}
      {(() => {
        const heroBg = getSectionBgMeta("hero");
        const heroStyle = heroBg
          ? heroBg.baseStyle
          : { backgroundImage: `url('${resolveUrl(data.heroImage)}')` };
        const categoryText = sc.heroEyebrow || data.category || (hasCmsMeta ? "" : "Brand Identity & Digital Strategy");

        const sectionNodes = {
          hero:
            vis.hero !== false ? (
              <section
                key="hero"
                className={`cs-hero ${heroBg ? "cs-sec-has-custom-bg" : ""}`}
                style={heroStyle}
              >
                {heroBg ? renderSectionBgStack(heroBg) : <div className="cs-hero-overlay"></div>}
                <div className="cs-container cs-hero-content">
                  <div className="cs-breadcrumbs">
                    <Link href="/">Home</Link>
                    <span className="cs-sep"><i className="ri-arrow-right-s-line"></i></span>
                    <Link href="/portfolio">Portfolio</Link>
                    <span className="cs-sep"><i className="ri-arrow-right-s-line"></i></span>
                    <span className="cs-active">{data.companyName}</span>
                  </div>

                  <Link href="/portfolio" className="cs-back-link">
                    <i className="ri-arrow-left-line"></i> Back to Portfolio
                  </Link>

                  <div className="cs-hero-header-badge">
                    <div className="cs-hero-logo-box">
                      <img
                        id="cs-logo"
                        src={resolveUrl(data.companyLogo || "/images/logo.png")}
                        alt={`${data.companyName || "Company"} Logo`}
                      />
                    </div>
                    {categoryText && (
                      <span id="cs-category" className="cs-category-pill">
                        {categoryText}
                      </span>
                    )}
                  </div>

                  <h1 id="cs-title" className="cs-hero-title">
                    {data.companyName || "Case Study Title"}
                  </h1>
                  {(data.shortIntro || data.fullDescription || !hasCmsMeta) && (
                    <p id="cs-intro" className="cs-hero-intro">
                      {data.shortIntro ||
                        data.fullDescription ||
                        "Short introduction paragraph outlining the project scope, brand vision, and creative partnership delivered by Betroverse."}
                    </p>
                  )}

                  {metaItems.length > 0 && (
                    <div className="cs-meta-grid">
                      {metaItems.map((m) => (
                        <div key={m.id} className="cs-meta-item">
                          <h5>{m.label}</h5>
                          <p id={m.id}>{m.value}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="cs-share-bar">
                    <span className="cs-share-label">Share Project:</span>
                    <button
                      type="button"
                      className="cs-share-btn"
                      title="Copy Link"
                      style={copied ? { background: "#4ab96c" } : undefined}
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.href).then(() => {
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        });
                      }}
                    >
                      <i className={copied ? "ri-check-line" : "ri-file-copy-line"}></i>
                    </button>
                    <a
                      href={`https://api.whatsapp.com/send?text=${shareTitle}%20${shareUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cs-share-btn"
                      title="Share on WhatsApp"
                      onClick={() => trackWhatsAppClick("case_study_share_whatsapp")}
                    >
                      <i className="ri-whatsapp-line"></i>
                    </a>
                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cs-share-btn"
                      title="Share on LinkedIn"
                    >
                      <i className="ri-linkedin-fill"></i>
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cs-share-btn"
                      title="Share on X"
                    >
                      <i className="ri-twitter-x-line"></i>
                    </a>
                  </div>
                </div>
              </section>
            ) : null,

          brand_story:
            vis.brand_story !== false && (showStoryCard || showGoalsCard)
              ? (() => {
                  const sBg = getSectionBgMeta("brand_story");
                  const cardCount = (showStoryCard ? 1 : 0) + (showGoalsCard ? 1 : 0);
                  return (
                    <section
                      key="brand_story"
                      className={`cs-section cs-reveal active ${sBg ? "cs-sec-has-custom-bg" : ""}`}
                      style={sBg?.baseStyle}
                    >
                      {renderSectionBgStack(sBg)}
                      <div className="cs-container">
                        <div className="cs-section-header">
                          <span className="cs-section-subtitle">{sc.aboutSub || "BACKGROUND & OBJECTIVES"}</span>
                          <h2 className="cs-section-title">{sc.aboutTitle || "About The Brand"}</h2>
                        </div>
                        <div
                          className="cs-about-grid"
                          style={cardCount === 1 ? { gridTemplateColumns: "1fr" } : undefined}
                        >
                          {showStoryCard && (
                            <div className="cs-card">
                              <h3>{sc.aboutStoryTitle || "Brand Story & Background"}</h3>
                              <p id="cs-brand-story">
                                {data.brandStory ||
                                  data.fullDescription ||
                                  "Detailed company description and brand background story."}
                              </p>
                            </div>
                          )}
                          {showGoalsCard && (
                            <div className="cs-card">
                              <h3>{sc.aboutGoalsTitle || "Business Goals & Objectives"}</h3>
                              <p id="cs-brand-goals" style={{ whiteSpace: "pre-line" }}>
                                {[data.brandGoals, data.projectObjective].filter(Boolean).join("\n\n") ||
                                  "Business goals and strategic project objectives."}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </section>
                  );
                })()
              : null,

          services:
            vis.services !== false && visibleServicesList.length > 0
              ? (() => {
                  const sBg = getSectionBgMeta("services");
                  return (
                    <section
                      key="services"
                      className={`cs-section cs-reveal active ${sBg ? "cs-sec-has-custom-bg" : ""}`}
                      style={sBg?.baseStyle}
                    >
                      {renderSectionBgStack(sBg)}
                      <div className="cs-container">
                        <div className="cs-section-header">
                          <span className="cs-section-subtitle">{sc.servicesSub || "CAPABILITIES"}</span>
                          <h2 className="cs-section-title">{sc.servicesTitle || "Services Provided"}</h2>
                        </div>
                        <div id="cs-services-list" className="cs-services-flex">
                          {visibleServicesList.map((svc, idx) => (
                            <span key={idx} className="cs-service-tag">
                              {svc}
                            </span>
                          ))}
                        </div>
                      </div>
                    </section>
                  );
                })()
              : null,

          project_overview:
            vis.project_overview !== false && resolvedOverviewItems.length > 0
              ? (() => {
                  const sBg = getSectionBgMeta("project_overview");
                  return (
                    <section
                      key="project_overview"
                      className={`cs-section cs-reveal active ${sBg ? "cs-sec-has-custom-bg" : ""}`}
                      style={sBg?.baseStyle}
                    >
                      {renderSectionBgStack(sBg)}
                      <div className="cs-container">
                        <div className="cs-section-header">
                          <span className="cs-section-subtitle">{sc.overviewSub || "APPROACH & EXECUTION"}</span>
                          <h2 className="cs-section-title">{sc.overviewTitle || "Project Overview"}</h2>
                        </div>
                        <div className="cs-overview-grid">
                          {resolvedOverviewItems.map((ov, idx) => (
                            <div key={ov.id || ov.key || idx} className="cs-overview-card">
                              <span className="cs-overview-num">{String(idx + 1).padStart(2, "0")}</span>
                              <h4>{ov.title}</h4>
                              <p>{ov.body}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  );
                })()
              : null,

          creative_showcase:
            vis.creative_showcase !== false && showcaseMedia.length > 0
              ? (() => {
                  const sBg = getSectionBgMeta("creative_showcase");
                  return (
                    <section
                      key="creative_showcase"
                      className={`cs-section cs-reveal active ${sBg ? "cs-sec-has-custom-bg" : ""}`}
                      style={sBg?.baseStyle}
                    >
                      {renderSectionBgStack(sBg)}
                      <div className="cs-container">
                        <div className="cs-section-header">
                          <span className="cs-section-subtitle">{sc.showcaseSub || "VISUAL ASSETS"}</span>
                          <h2 className="cs-section-title">{sc.showcaseTitle || "Creative Showcase"}</h2>
                        </div>
                        <div className="cs-showcase-grid cs-editorial-collage-wrapper">
                          <div className="cs-editorial-collage" data-count={showcaseMedia.length}>
                            {showcaseMedia.map((item, idx) => {
                              const rot = rotations[idx % rotations.length];
                              const z = zIndexes[idx % zIndexes.length];
                              const spanClass =
                                showcaseMedia.length > 3 ? spanClasses[idx % spanClasses.length] : "";
                              const ann = annotationsList[idx];
                              const annPos =
                                idx === 0
                                  ? "top-left"
                                  : idx === 1
                                  ? "top-right"
                                  : idx === 2
                                  ? "bottom-left"
                                  : idx === 3
                                  ? "bottom-right"
                                  : "";

                              return (
                                <div
                                  key={item.id}
                                  className={`cs-collage-card cs-collage-item-${idx + 1} ${spanClass}`}
                                  style={{ "--rot": `${rot}deg`, "--z": z, cursor: "pointer" }}
                                  role="button"
                                  tabIndex={0}
                                  onClick={() => setLightboxIdx(idx)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      setLightboxIdx(idx);
                                    }
                                  }}
                                >
                                  {ann && annPos && (
                                    <span className={`cs-collage-annotation ${annPos}`}>{ann}</span>
                                  )}
                                  <div className="cs-collage-frame">
                                    <img
                                      src={item.url}
                                      alt={item.title}
                                      loading={idx === 0 ? "eager" : "lazy"}
                                      decoding="async"
                                    />
                                    {item.caption && (
                                      <div className="cs-gallery-caption-bar">{item.caption}</div>
                                    )}
                                    <div className="cs-collage-overlay">
                                      <i className="ri-fullscreen-line"></i>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </section>
                  );
                })()
              : null,

          video_showcase:
            vis.video_showcase !== false && activeVideos.length > 0
              ? (() => {
                  const sBg = getSectionBgMeta("video_showcase");
                  return (
                    <section
                      key="video_showcase"
                      className={`cs-section cs-reveal active ${sBg ? "cs-sec-has-custom-bg" : ""}`}
                      style={sBg?.baseStyle}
                    >
                      {renderSectionBgStack(sBg)}
                      <div className="cs-container">
                        <div className="cs-section-header">
                          <span className="cs-section-subtitle">{sc.videoSub || "MOTION & FILM"}</span>
                          <h2 className="cs-section-title">{sc.videoTitle || "Video Showcase"}</h2>
                        </div>
                        <div className="cs-video-grid">
                          {activeVideos.map((vid, idx) => {
                            const isEmbed =
                              vid.url.includes("youtube.com") ||
                              vid.url.includes("vimeo.com") ||
                              vid.url.includes("embed");
                            const spanCol =
                              activeVideos.length === 1
                                ? "span 12"
                                : activeVideos.length === 2
                                ? "span 6"
                                : "span 4";
                            return (
                              <div
                                key={idx}
                                className="cs-video-card-item"
                                style={{
                                  gridColumn: spanCol,
                                  borderRadius: "20px",
                                  overflow: "hidden",
                                  background: "rgba(12, 15, 23, 0.8)",
                                  border: "1px solid rgba(255,255,255,0.1)",
                                  aspectRatio: "16/9",
                                }}
                              >
                                {isEmbed ? (
                                  <iframe
                                    src={vid.url}
                                    title={vid.title}
                                    loading="lazy"
                                    style={{
                                      width: "100%",
                                      height: "100%",
                                      border: "none",
                                      borderRadius: "20px",
                                    }}
                                    allowFullScreen
                                  />
                                ) : (
                                  <video
                                    src={vid.url}
                                    controls
                                    preload="metadata"
                                    playsInline
                                    style={{
                                      width: "100%",
                                      height: "100%",
                                      objectFit: "cover",
                                      borderRadius: "20px",
                                    }}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </section>
                  );
                })()
              : null,

          website_mockups:
            vis.website_mockups !== false && data.media?.mockups
              ? (() => {
                  const sBg = getSectionBgMeta("website_mockups");
                  return (
                    <section
                      key="website_mockups"
                      className={`cs-section cs-reveal active ${sBg ? "cs-sec-has-custom-bg" : ""}`}
                      style={sBg?.baseStyle}
                    >
                      {renderSectionBgStack(sBg)}
                      <div className="cs-container">
                        <div className="cs-section-header">
                          <span className="cs-section-subtitle">DIGITAL EXPERIENCE</span>
                          <h2 className="cs-section-title">Website Showcase</h2>
                        </div>
                        <div className="cs-device-mockups">
                          <div className="cs-mockup-item">
                            <div className="cs-device-bar">
                              <span className="cs-dot"></span>
                              <span className="cs-dot"></span>
                              <span className="cs-dot"></span>
                            </div>
                            <div className="cs-mockup-screen" style={{ border: "none" }}>
                              <img
                                src={resolveUrl(data.media.mockups.desktop)}
                                alt="Desktop Mockup"
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                  borderRadius: "12px",
                                }}
                              />
                            </div>
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px" }}>
                            <div className="cs-mockup-item">
                              <div
                                className="cs-mockup-screen"
                                style={{ minHeight: "220px", border: "none" }}
                              >
                                <img
                                  src={resolveUrl(
                                    data.media.mockups.tablet || data.media.mockups.desktop
                                  )}
                                  alt="Tablet Preview"
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    borderRadius: "12px",
                                  }}
                                />
                              </div>
                            </div>
                            <div className="cs-mockup-item">
                              <div
                                className="cs-mockup-screen"
                                style={{ minHeight: "220px", border: "none" }}
                              >
                                <img
                                  src={resolveUrl(
                                    data.media.mockups.mobile || data.media.mockups.desktop
                                  )}
                                  alt="Mobile Preview"
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    borderRadius: "12px",
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>
                  );
                })()
              : null,

          results_impact:
            vis.results_impact !== false && (resolvedMetrics.length > 0 || (sc.conclusionVisible !== false && (data.conclusion || data.overview?.conclusion)))
              ? (() => {
                  const sBg = getSectionBgMeta("results_impact");
                  return (
                    <section
                      key="results_impact"
                      className={`cs-section cs-reveal active ${sBg ? "cs-sec-has-custom-bg" : ""}`}
                      style={sBg?.baseStyle}
                    >
                      {renderSectionBgStack(sBg)}
                      <div className="cs-container">
                        <div className="cs-section-header">
                          <span className="cs-section-subtitle">{sc.resultsSub || "PERFORMANCE & METRICS"}</span>
                          <h2 className="cs-section-title">{sc.resultsTitle || "Results & Impact"}</h2>
                        </div>

                        {resolvedMetrics.length > 0 && (
                          <div className="cs-stats-grid">
                            {resolvedMetrics.map((m, idx) => (
                              <div key={m.id || idx} className="cs-stat-card">
                                <div className="cs-stat-number">{m.value}</div>
                                <div className="cs-stat-label">{m.label}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        {sc.conclusionVisible !== false && (data.conclusion || data.overview?.conclusion) && (
                          <div className="cs-conclusion-box">
                            {data.conclusion || data.overview?.conclusion}
                          </div>
                        )}
                      </div>
                    </section>
                  );
                })()
              : null,

          client_testimonial: showTestimonial
            ? (() => {
                const sBg = getSectionBgMeta("client_testimonial");
                return (
                  <section
                    key="client_testimonial"
                    className={`cs-section cs-reveal active ${sBg ? "cs-sec-has-custom-bg" : ""}`}
                    style={sBg?.baseStyle}
                  >
                    {renderSectionBgStack(sBg)}
                    <div className="cs-container">
                      {sc.testimonialTitle && (
                        <div className="cs-section-header" style={{ marginBottom: "2rem" }}>
                          <span className="cs-section-subtitle">CLIENT FEEDBACK</span>
                          <h2 className="cs-section-title">{sc.testimonialTitle}</h2>
                        </div>
                      )}
                      <div className="cs-feedback-card">
                        <div className="cs-quote-icon">
                          <i className="ri-double-quotes-l"></i>
                        </div>
                        {resolvedQuote && (
                          <p id="cs-feedback-text" className="cs-feedback-text">
                            &ldquo;{resolvedQuote}&rdquo;
                          </p>
                        )}
                        {resolvedAuthor && (
                          <div id="cs-feedback-author" className="cs-feedback-author">
                            {resolvedAuthor}
                          </div>
                        )}
                        {resolvedRole && (
                          <div id="cs-feedback-role" className="cs-feedback-role">
                            {resolvedRole}
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                );
              })()
            : null,

          custom_sections:
            vis.custom_sections !== false && Array.isArray(data.blocks) && data.blocks.length > 0 ? (
              <section key="custom_sections" className="cs-section cs-reveal active">
                <div className="cs-container">
                  <div className="cs-overview-grid">
                    {data.blocks.map((b, idx) => (
                      <div key={b.id || idx} className="cs-overview-card">
                        <span className="cs-overview-num">{String(idx + 1).padStart(2, "0")}</span>
                        <h4>{b.heading || "Custom Block"}</h4>
                        <p>{b.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ) : null,
        };

        const defaultOrder = [
          "hero",
          "brand_story",
          "services",
          "project_overview",
          "creative_showcase",
          "video_showcase",
          "website_mockups",
          "results_impact",
          "client_testimonial",
          "custom_sections",
        ];
        const rawOrder = Array.isArray(data.sectionOrder) && data.sectionOrder.length > 0 ? data.sectionOrder : defaultOrder;
        const orderedKeys = [...new Set([...rawOrder, ...defaultOrder])].filter((k) => k in sectionNodes);

        return orderedKeys.map((k) => sectionNodes[k]);
      })()}

      {/* RELATED PROJECTS */}
      {relatedProjects.length > 0 && (
        <section className="cs-section cs-related-section cs-reveal active">
          <div className="cs-container">
            <div className="cs-section-header" style={{ marginBottom: "2rem" }}>
              <span className="cs-section-subtitle">EXPLORE MORE WORK</span>
              <h2 className="cs-section-title">Related Projects</h2>
            </div>
            <div className="cs-related-grid">
              {relatedProjects.map((rp) => (
                <Link
                  key={rp.id}
                  href={`/portfolio/${(rp.slug || rp.id).toLowerCase()}`}
                  className="cs-related-card"
                >
                  <div
                    className="cs-related-thumb"
                    style={{
                      backgroundImage: `url('${resolveUrl(rp.heroImage || "/images/p1.jpg")}')`,
                    }}
                  ></div>
                  <div className="cs-related-body">
                    <span className="cs-related-cat">
                      {rp.category || "Creative Branding"}
                    </span>
                    <h3 className="cs-related-title">{rp.companyName}</h3>
                    <p
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--text-muted)",
                        lineHeight: 1.6,
                        marginTop: "auto",
                      }}
                    >
                      {rp.shortIntro || rp.industry || "Case study overview"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PREVIOUS / NEXT PROJECT NAV */}
      <section className="cs-section cs-project-nav-section cs-reveal active" style={{ borderBottom: "none" }}>
        <div className="cs-container">
          <div className="cs-project-nav">
            {prevStudy ? (
              <Link
                href={`/portfolio/${(prevStudy.slug || prevStudy.id).toLowerCase()}`}
                className="cs-nav-card cs-nav-prev"
              >
                <div className="cs-nav-dir">
                  <i className="ri-arrow-left-line"></i> Previous Project
                </div>
                <div className="cs-nav-title">{prevStudy.companyName}</div>
              </Link>
            ) : (
              <div
                className="cs-nav-card cs-nav-prev cs-nav-disabled"
                style={{ visibility: "hidden", pointerEvents: "none" }}
                aria-hidden="true"
              >
                <div className="cs-nav-dir">
                  <i className="ri-arrow-left-line"></i> Previous Project
                </div>
                <div className="cs-nav-title">No Previous Project</div>
              </div>
            )}

            {nextStudy ? (
              <Link
                href={`/portfolio/${(nextStudy.slug || nextStudy.id).toLowerCase()}`}
                className="cs-nav-card cs-nav-next"
                style={{ textAlign: "right" }}
              >
                <div className="cs-nav-dir">
                  Next Project <i className="ri-arrow-right-line"></i>
                </div>
                <div className="cs-nav-title">{nextStudy.companyName}</div>
              </Link>
            ) : (
              <Link
                href="/portfolio"
                className="cs-nav-card cs-nav-next"
                style={{ textAlign: "right" }}
              >
                <div className="cs-nav-dir">
                  View Portfolio <i className="ri-arrow-right-line"></i>
                </div>
                <div className="cs-nav-title">Explore All Projects</div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="section__container7 footer__container">
          <div className="footer__col">
            <div className="footer__logo">
              <Link href="/">Betroverse</Link>
            </div>
            <ul className="footer__socials">
              <li><a href="#"><i className="ri-facebook-fill"></i></a></li>
              <li><a href="#"><i className="ri-twitter-fill"></i></a></li>
              <li><a href="#"><i className="ri-instagram-line"></i></a></li>
              <li><a href="#"><i className="ri-behance-fill"></i></a></li>
              <li><a href="#"><i className="ri-dribbble-fill"></i></a></li>
            </ul>
          </div>
          <div className="footer__col">
            <h4>Quick Links</h4>
            <ul className="footer__links">
              <li><Link href="/#home">Home</Link></li>
              <li><Link href="/#about">About</Link></li>
              <li><Link href="/#services">Services</Link></li>
              <li><Link href="/portfolio">Portfolio</Link></li>
              <li>
                <Link href="/#contact" onClick={() => trackContactClick("case_study_footer")}>
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div className="footer__col">
            <h4>Support</h4>
            <ul className="footer__links">
              <li><a>Help Center</a></li>
              <li><a>Privacy Policy</a></li>
              <li><a>Report an Issue</a></li>
              <li><Link href="/">Get a Quote</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer__bar">
          Copyright © 2027 betroverse. All rights reserved.
        </div>
      </footer>

      {/* LIGHTBOX MODAL */}
      {lightboxIdx !== null && showcaseMedia[lightboxIdx] && (
        <div
          id="cs-lightbox-modal"
          className="cs-lightbox-overlay active"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(5, 8, 15, 0.94)",
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            aria-label="Close lightbox"
            onClick={() => setLightboxIdx(null)}
            style={{
              position: "absolute",
              top: "20px",
              right: "28px",
              background: "rgba(255,255,255,0.1)",
              color: "#fff",
              border: "none",
              borderRadius: "50%",
              width: "44px",
              height: "44px",
              fontSize: "1.5rem",
              cursor: "pointer",
            }}
          >
            <i className="ri-close-line"></i>
          </button>

          {showcaseMedia.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) =>
                  prev > 0 ? prev - 1 : showcaseMedia.length - 1
                );
              }}
              style={{
                position: "absolute",
                left: "20px",
                background: "rgba(255,255,255,0.1)",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: "44px",
                height: "44px",
                fontSize: "1.5rem",
                cursor: "pointer",
              }}
            >
              <i className="ri-arrow-left-s-line"></i>
            </button>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "90vw", maxHeight: "85vh", textAlign: "center" }}
          >
            <img
              src={showcaseMedia[lightboxIdx].url}
              alt={showcaseMedia[lightboxIdx].title}
              style={{
                maxWidth: "100%",
                maxHeight: "80vh",
                borderRadius: "12px",
                objectFit: "contain",
              }}
            />
            <p style={{ color: "#e2e8f0", marginTop: "12px", fontSize: "0.95rem" }}>
              {showcaseMedia[lightboxIdx].title}
            </p>
          </div>

          {showcaseMedia.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) =>
                  prev < showcaseMedia.length - 1 ? prev + 1 : 0
                );
              }}
              style={{
                position: "absolute",
                right: "20px",
                background: "rgba(255,255,255,0.1)",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: "44px",
                height: "44px",
                fontSize: "1.5rem",
                cursor: "pointer",
              }}
            >
              <i className="ri-arrow-right-s-line"></i>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
