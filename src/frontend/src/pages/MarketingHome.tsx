import { useRef } from 'react';
import SiteHeader from '../components/layout/SiteHeader';
import SiteFooter from '../components/layout/SiteFooter';
import ServicesSection from '../components/sections/ServicesSection';
import WhyChooseUsSection from '../components/sections/WhyChooseUsSection';
import ContactSection from '../components/sections/ContactSection';
import LeadCaptureForm from '../components/leads/LeadCaptureForm';

export default function MarketingHome() {
  const applyFormRef = useRef<HTMLDivElement>(null);

  const scrollToApply = () => {
    applyFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader onApplyClick={scrollToApply} />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-background via-secondary/30 to-background py-16 md:py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                  Fast, Reliable, and Flexible Loan Solutions You Can Trust
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground">
                  At S.R Financial Solutions, we believe financial support should be simple, transparent, and stress-free. 
                  Get the funds you need with competitive rates and minimal documentation.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={scrollToApply}
                    className="px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
                  >
                    Apply Now
                  </button>
                  <button
                    onClick={scrollToApply}
                    className="px-8 py-4 bg-secondary text-secondary-foreground rounded-lg font-semibold text-lg hover:bg-secondary/80 transition-colors"
                  >
                    Free Consultation
                  </button>
                </div>
              </div>
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="/assets/generated/sr-financial-hero.dim_1600x900.png"
                  alt="Financial stability and support"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <ServicesSection />

        {/* Why Choose Us Section */}
        <WhyChooseUsSection />

        {/* Trust Statement */}
        <section className="py-16 bg-accent/10">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                Your Goals. Your Future. Our Support.
              </h2>
              <p className="text-lg text-muted-foreground">
                At S.R Financial Solutions, we believe financial empowerment opens the door to new opportunities. 
                Our mission is to help you move forward with confidence and peace of mind.
              </p>
              <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
                <p className="text-xl font-semibold text-foreground mb-2">
                  We are committed to building trust through transparency.
                </p>
                <p className="text-muted-foreground">
                  No hidden terms. No unnecessary requirements. Just fast, honest, and dependable financial assistance you can rely on.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Lead Capture Form Section */}
        <section ref={applyFormRef} id="apply" className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Get Started Today
                </h2>
                <p className="text-lg text-muted-foreground">
                  Need funds urgently? Have questions about the right loan for you? 
                  Fill out the form below and we'll get back to you shortly.
                </p>
              </div>
              <LeadCaptureForm />
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <ContactSection />
      </main>

      <SiteFooter />
    </div>
  );
}
