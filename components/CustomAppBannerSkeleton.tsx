import { Skeleton } from "@/components/ui/skeleton";

export default function CustomAppBannerSkeleton() {
  return (
    <div className="container mx-auto px-4 sm:px-6 pb-6">
      <div className="relative overflow-hidden rounded-xl p-6 md:p-8 shadow-lg border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-blue-50/50 to-green-50/50 dark:from-blue-950/20 dark:to-green-950/20">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex-1 text-center md:text-left space-y-3">
            {/* Badge Skeleton */}
            <div className="inline-flex items-center gap-2 mb-3">
              <Skeleton className="h-7 w-36 rounded-full" />
            </div>

            {/* Title Skeleton */}
            <Skeleton className="h-8 w-72 max-w-full mx-auto md:mx-0" />

            {/* Description Skeleton */}
            <div className="space-y-2">
              <Skeleton className="h-4 w-full max-w-2xl mx-auto md:mx-0" />
              <Skeleton className="h-4 w-3/4 max-w-xl mx-auto md:mx-0" />
            </div>
          </div>

          {/* Button Skeleton */}
          <div className="flex-shrink-0">
            <Skeleton className="h-11 w-32 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
