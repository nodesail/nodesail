import { ReactNode } from "react";
import SharedLayout from "@/components/SharedLayout";

export default function StaticPageLayout({ children }: { children: ReactNode }) {
  return (
    <SharedLayout>
      {children}
    </SharedLayout>
  );
} 