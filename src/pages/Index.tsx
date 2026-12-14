import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import FAQ from "@/components/FAQ";
import ExtraServices from "@/components/ExtraServices";
import Standards from "@/components/Standards";
import ServiceArea from "@/components/ServiceArea";
import Gallery from "@/components/Gallery";
import OurWork from "@/components/OurWork";
import Testimonial from "@/components/Testimonial";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { buildHomepageSchema } from "@/lib/schema";
import { RESTORATION_SERVICES } from "@/data/services";
import { BUSINESS } from "@/data/business";

const Index = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null;
    if (state?.scrollTo) {
      document.getElementById(state.scrollTo)?.scrollIntoView({ behavior: "smooth" });
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen">
      <JsonLd data={buildHomepageSchema("Mobile Car Detailing Ryde NSW | Ryde Car Detailing")} />
      <Header />
      <main>
        {/* Ordered by the questions a first-time customer asks, in order:
            1. What is it, where, and can I trust it at a glance?  Hero (with the quote form)
            2. What can I book and what does it cost?              Services + Headlight Restoration
            3. Is the work any good?                               Our Work
            4. Do you come to me, and is there a travel fee?       Service area (completes the price)
            5. What do other customers say?                        Reviews, then before/after
            6. Why you?                                            Standards
            7. Anything else I'm unsure about?                     FAQ (its intro links to the guides)
            8. Anything I can add?                                 Add-on extras
            9. Ready.                                              Final call to action */}
        <Hero />
        <Services />
        <Services
          headless
          sectionId="restoration"
          services={RESTORATION_SERVICES}
        />
        <OurWork />
        <ServiceArea />
        <Testimonial />
        <Gallery />
        <Standards />
        <FAQ
          tone="plain"
          description={
            <>
              If your question is not here, call{" "}
              <a href={BUSINESS.phoneHref} className="text-primary">
                {BUSINESS.phoneDisplay}
              </a>
              , or read our{" "}
              <Link to="/guides" className="text-primary underline underline-offset-4">
                car detailing guides
              </Link>
              .
            </>
          }
        />
        <ExtraServices />
        <CTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
