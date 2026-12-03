import { getAllBrands, getHeroAnimationSettings } from "@/lib/db";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [brands, heroAnimation] = await Promise.all([
    getAllBrands(),
    getHeroAnimationSettings(),
  ]);
  return (
    <HomeClient
      initialBrands={brands}
      initialHeroAnimation={heroAnimation}
    />
  );
}
