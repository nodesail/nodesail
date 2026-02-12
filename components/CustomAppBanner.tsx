import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

export default function CustomAppBanner() {

  return (
    <div className="container mx-auto px-4 sm:px-6 pb-6">
      <div className="relative overflow-hidden rounded-xl p-6 md:p-8 shadow-lg border border-blue-200 dark:border-blue-700 bg-gradient-to-br from-blue-50/80 to-green-50/80 dark:from-blue-950/30 dark:to-green-950/30 backdrop-blur-sm">
        {/* Coordinate Grid Background Pattern */}
        <div className="absolute inset-0 opacity-[0.15] dark:opacity-[0.08]">
          <div 
            className="absolute inset-0 bg-[linear-gradient(rgba(50,108,229,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(50,108,229,0.3)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(129,140,248,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(129,140,248,0.3)_1px,transparent_1px)]"
            style={{ backgroundSize: '40px 40px' }}
          ></div>
        </div>

        {/* Subtle Glow Effect */}
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-20 blur-3xl bg-gradient-radial from-blue-400/40 to-transparent dark:from-indigo-400/40"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex-1 text-center md:text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 mb-3 px-3 py-1.5 rounded-full border border-blue-300 dark:border-blue-600 bg-blue-100/50 dark:bg-blue-900/30 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Custom Solutions
              </span>
            </div>

            {/* Title */}
            <h2 className="text-xl md:text-2xl font-bold mb-2 text-gray-900 dark:text-white">
              Need a Custom Web Application?
            </h2>

            {/* Description */}
            <p className="text-sm md:text-base max-w-2xl text-gray-700 dark:text-gray-300 leading-relaxed">
              We build custom web applications using Node.js, Python, and PHP tailored to your business requirements.
            </p>
          </div>

          {/* CTA Button */}
          <div className="flex-shrink-0">
            <Link href="/applications/custom-order">
              <Button 
                size="default"
                className="relative overflow-hidden rounded-lg px-6 py-3 text-sm font-semibold shadow-lg hover:shadow-xl transition-all duration-300 group border-none bg-blue-600 hover:bg-blue-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white"
              >
                {/* Button Glow Effect */}
                <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-blue-400/30 to-green-400/30 blur-lg"></span>
                
                <span className="relative flex items-center gap-2">
                  Get Started
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
