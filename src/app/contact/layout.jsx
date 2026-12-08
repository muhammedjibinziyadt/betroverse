import FloatingScrollNav from "@/components/FloatingScrollNav";

export default function ContactLayout({ children }) {
  return (
    <>
      <link rel="stylesheet" href="/css/service.css?v=3.5" />
      {children}
      <FloatingScrollNav />
    </>
  );
}
