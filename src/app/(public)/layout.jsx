import FloatingScrollNav from "@/components/FloatingScrollNav";

export default function PublicLayout({ children }) {
  return (
    <>
      <link rel="stylesheet" href="/css/style.css?v=5.0" />
      <link rel="stylesheet" href="/css/portfolio-redesign.css?v=5.1" />
      <link rel="stylesheet" href="/css/interactions.css?v=1.2" />
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css"
      />
      {children}
      <FloatingScrollNav />
    </>
  );
}
