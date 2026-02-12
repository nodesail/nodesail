import { Suspense } from "react";
import ApplicationsSection from "@/components/ApplicationsSection";
import CustomAppBanner from "@/components/CustomAppBanner";
import CustomAppBannerSkeleton from "@/components/CustomAppBannerSkeleton";

export const metadata = {
  title: "Web Application Development - NodeSail",
  description: "Professional web application development services with powerful tools and solutions to build modern, scalable applications for your business.",
};

export default function ApplicationsPage() {
  return (
    <>
      {/* Applications Page Title */}
      <div className="container mx-auto px-4 sm:px-6 pt-16 pb-8">
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-4">
            Web Application <span className="bg-gradient-to-r from-[rgb(var(--primary))] to-[rgb(var(--accent))] bg-clip-text text-transparent">Development</span>
          </h1>
          <p className="text-base sm:text-lg max-w-2xl mx-auto leading-relaxed dark:text-[rgba(var(--cloud-white),0.8)] text-[rgba(var(--deep-sea),0.8)]">
            Professional development services and tools to build modern, scalable web applications tailored to your business needs.
          </p>
        </div>
      </div>

      <ApplicationsSection isFullPage={true} />

      {/* Custom Application CTA Banner with Skeleton Loading */}
      <Suspense fallback={<CustomAppBannerSkeleton />}>
        <CustomAppBanner />
      </Suspense>
    </>
  );
}