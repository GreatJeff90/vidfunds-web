import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import WorkflowAndTestimonials from "@/components/WorkflowAndTestimonials";
import MobileAppSection from "@/components/MobileAppSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <WorkflowAndTestimonials />
        <MobileAppSection />
      </main>
      <Footer />
    </div>
  );
}