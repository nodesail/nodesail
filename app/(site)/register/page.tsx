"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RegisterForm } from "@/components/auth/RegisterForm";
import Link from "next/link";
import Image from "next/image";

// Component that uses useSearchParams
function RegisterRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams?.get('from');

  useEffect(() => {
    // Redirect to the user registration page, preserving the from parameter
    const redirectPath = from 
      ? `/auth/register?from=${encodeURIComponent(from)}`
      : "/auth/register";
    
    router.replace(redirectPath);
  }, [router, from]);

  return <div>Redirecting to registration...</div>;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RegisterRedirect />
    </Suspense>
  );
} 