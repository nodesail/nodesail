import { Suspense } from "react";
import HeroSection from "@/components/HeroSection";
import WorkflowAutomationSection from "@/components/WorkflowAutomationSection";
import ApplicationsSection from "@/components/ApplicationsSection";
import LogoCarouselSection from "@/components/LogoCarouselSection";
import DomainBannerSection from "@/components/DomainBannerSection";
import CustomAppBannerHome from "@/components/CustomAppBannerHome";
import CustomAppBannerHomeSkeleton from "@/components/CustomAppBannerHomeSkeleton";

export default function Home() {
  return (
    <>
      <HeroSection />
      <WorkflowAutomationSection />
      <ApplicationsSection isFullPage={false} />
      <LogoCarouselSection />
      <DomainBannerSection />
    </>
  );
}
