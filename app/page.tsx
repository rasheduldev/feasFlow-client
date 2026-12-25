import { FeaturedPackages } from "@/components/home/featured-packages";
import { Hero } from "@/components/home/hero";
import { PopularCategories } from "@/components/home/popular-categories";

export default function Page() {
  return (
    <main>
      <Hero />
      <PopularCategories />
      <FeaturedPackages />
    </main>
  );
}
