import { ReactNode } from "react";
import SharedLayout from "@/components/SharedLayout";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SharedLayout>
      {children}
    </SharedLayout>
  );
} 