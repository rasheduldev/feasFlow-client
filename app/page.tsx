import { FeaturedPackages } from "@/components/home/featured-packages";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { PartnerCta } from "@/components/home/partner-cta";
import { PopularCategories } from "@/components/home/popular-categories";
import { Testimonials } from "@/components/home/testimonials";
import { WhyChooseUs } from "@/components/home/why-choose-us";

export default function Page() {
  return (
    <main>
      <Hero />
      <PopularCategories />
      <FeaturedPackages />
      <HowItWorks />
      <WhyChooseUs />
      <Testimonials />
      <PartnerCta />
    </main>
  );
}
