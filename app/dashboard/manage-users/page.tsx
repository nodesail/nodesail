"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth/hooks"
import Link from "next/link"
import { Home, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import UserManagement from "@/app/dashboard/components/admin/UserManagement"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export default function ManageUsersPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  
  // Redirect to login page if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login?callbackUrl=/dashboard/manage-users');
    }
  }, [isLoading, isAuthenticated, router]);
  
  // Show access denied if authenticated but not admin
  if (isAuthenticated && !isAdmin) {
    return (
      <div className="flex-1 flex items-center justify-center flex-col gap-4 py-12">
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground">You don't have permission to access the user management page.</p>
        <Button onClick={() => router.push('/dashboard')}>Return to Dashboard</Button>
      </div>
    );
  }
  
  // Show loading state
  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex-1 flex items-center justify-center py-12">
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <LoadingSpinner size={70} />
          </div>
          <h2 className="text-lg font-medium">Loading...</h2>
          <p className="text-muted-foreground">Please wait while we verify your credentials.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center gap-2 mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/dashboard')}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Dashboard
        </Button>
      </div>
      
      <div className="rounded-2xl border bg-background dark:bg-gray-800/50 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.1),inset_0_-1px_0_0_rgba(0,0,0,0.1)] dark:shadow-[0_10px_20px_-10px_rgba(0,0,0,0.3),inset_0_-1px_0_0_rgba(255,255,255,0.1)]">
        <UserManagement />
      </div>
    </div>
  );
} 