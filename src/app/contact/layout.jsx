import FloatingScrollNav from "@/components/FloatingScrollNav";

export default function ContactLayout({ children }) {
  return (
    <>
      <link rel="stylesheet" href="/css/service.css?v=3.5" />
      <link rel="stylesheet" href="/css/interactions.css?v=1.2" />
      {children}
      <FloatingScrollNav />
    </>
  );
}
