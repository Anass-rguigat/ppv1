import { lazy, Suspense } from "react";
import HomeHeroSection from "./components/HomeHeroSection";
import HomeStatsBar from "./components/HomeStatsBar";
import homeStatsStyles from "./components/HomeStatsBar.module.css";
import DomainesSection from "./components/DomainesSection";
import DeferredMount from "../../../components/DeferredMount";
import { usePortalPageContent } from "../../../ims/usePortalPageContent";

const VisionSection = lazy(() => import("./components/VisionSection"));
const HowItWorksSection = lazy(() => import("./components/HowItWorksSection"));
const StrategicToolsSection = lazy(() => import("./components/StrategicToolsSection"));
const ElearningSection = lazy(() => import("./components/ElearningSection"));
const NewsResourcesSection = lazy(() => import("./components/NewsResourcesSection"));

export default function HomePage() {
  const { content: homeContent } = usePortalPageContent("home");

  return (
    <div className="container home-container">
      <div className={homeStatsStyles.heroStack}>
        <HomeHeroSection content={homeContent} />
        <HomeStatsBar />
      </div>
      <DomainesSection content={homeContent?.domains} />
      <DeferredMount minHeight={440}>
        <Suspense fallback={null}>
          <VisionSection content={homeContent?.vision} />
        </Suspense>
      </DeferredMount>
      <DeferredMount minHeight={320}>
        <Suspense fallback={null}>
          <HowItWorksSection content={homeContent?.how_it_works} />
        </Suspense>
      </DeferredMount>
      <DeferredMount minHeight={360}>
        <Suspense fallback={null}>
          <StrategicToolsSection content={homeContent?.strategic_tools} />
        </Suspense>
      </DeferredMount>
      <DeferredMount minHeight={280}>
        <Suspense fallback={null}>
          <ElearningSection content={homeContent?.elearning} />
        </Suspense>
      </DeferredMount>
      <DeferredMount minHeight={360}>
        <Suspense fallback={null}>
          <NewsResourcesSection content={homeContent?.news} />
        </Suspense>
      </DeferredMount>
    </div>
  );
}
