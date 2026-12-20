import { HeroSection } from "@/components/public/hero-section";
import { HomeSections } from "@/components/public/home-sections";
import {
  getPublicPrograms,
  getPublicTransparencyData,
} from "@/services/public-data";

export const revalidate = 60;

export default async function HomePage() {
  const [programs, transparency] = await Promise.all([
    getPublicPrograms(),
    getPublicTransparencyData(),
  ]);

  const activePrograms = programs.filter((p) => p.status === "active");
  const activeTarget = activePrograms.reduce(
    (sum, p) => sum + p.target_amount,
    0,
  );

  return (
    <>
      <HeroSection
        metrics={{
          totalCollected: transparency.summary?.total_income ?? 0,
          activeTarget,
          activeProgramsCount: activePrograms.length,
        }}
      />
      <HomeSections
        transparency={{
          income: transparency.summary?.total_income ?? 0,
          expense: transparency.summary?.total_expense ?? 0,
          balance: transparency.summary?.current_balance ?? 0,
        }}
      />
    </>
  );
}
