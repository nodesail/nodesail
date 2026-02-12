'use client';

import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function VerificationErrorPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ErrorContent />
    </Suspense>
  );
}

function ErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams?.get('error') || 'unknown';
  
  // Map error codes to user-friendly messages
  const errorMessages: Record<string, string> = {
    'missing_parameters': 'The verification link is missing required parameters.',
    'invalid_token': 'The verification token is invalid or has expired.',
    'user_not_found': 'We could not find a user associated with this email.',
    'server_error': 'A server error occurred during verification.',
    'unknown': 'An unknown error occurred during verification.',
  };
  
  const message = errorMessages[error] || errorMessages.unknown;

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <AlertTriangle className="h-16 w-16 text-amber-500" />
          </div>
          <CardTitle className="text-2xl">Verification Failed</CardTitle>
          <CardDescription>
            We couldn't verify your email address
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <p>
            {message}
          </p>
          <p className="mt-4">
            Please try again or contact support if the problem persists.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col space-y-2">
          <Link href="/auth/login" className="w-full">
            <Button className="w-full">
              Back to Sign In
            </Button>
          </Link>
          <Link href="/" className="w-full">
            <Button variant="outline" className="w-full">
              Go to Homepage
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}