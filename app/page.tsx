import HomeHeader from "@/components/home/HomeHeader";
import HeroSection from "@/components/home/HeroSection";
import ServicesSection from "@/components/home/ServicesSection";
import WhySection from "@/components/home/WhySection";
import BlogCarousel from "@/components/home/BlogCarousel";
import ContactSection from "@/components/home/ContactSection";
import HomeFooter from "@/components/home/HomeFooter";

export default function Home() {
  return (
    <>
      <HomeHeader />
      <main>
        <HeroSection />
        <ServicesSection />
        <WhySection />
        <BlogCarousel />
        <ContactSection />
      </main>
      <HomeFooter />
    </>
  );
}
