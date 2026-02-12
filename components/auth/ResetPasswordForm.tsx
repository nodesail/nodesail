"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (searchParams) {
      const tokenParam = searchParams.get('token');
      const emailParam = searchParams.get('email');
      
      if (tokenParam) setToken(tokenParam);
      if (emailParam) setEmail(emailParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess("Your password has been reset successfully.");
        setPassword("");
        setConfirmPassword("");
        
        setTimeout(() => {
          router.push('/auth/login?success=Your password has been reset successfully. Please log in with your new password.');
        }, 2000);
      } else {
        setError(data.error || "Failed to reset password. Please try again.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const isMissingParams = !token || !email;

  return (
    <div className="space-y-6">
      <p className="text-sm text-center dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
        Enter your new password below
      </p>
      
      {error && (
        <div className="text-red-600 dark:text-red-400 text-sm text-center py-2">
          {error}
        </div>
      )}

      {success && (
        <p className="text-green-600 dark:text-green-400 text-sm text-center">
          {success}
        </p>
      )}

      {isMissingParams ? (
        <div className="text-red-600 dark:text-red-400 text-sm text-center py-2">
          The password reset link is invalid or expired. Please request a new password reset.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password" className="dark:text-[rgba(var(--cloud-white),0.9)] text-[rgba(var(--deep-sea),0.9)]">New Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                className="bg-[rgba(var(--bg-color),0.5)] border-[rgba(var(--primary),0.2)] focus:border-[rgb(var(--primary))] dark:bg-[rgba(var(--bg-color),0.3)] pr-10"
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <p className="text-xs dark:text-[rgba(var(--cloud-white),0.5)] text-[rgba(var(--deep-sea),0.5)] mt-1">
              Password must be at least 8 characters
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="dark:text-[rgba(var(--cloud-white),0.9)] text-[rgba(var(--deep-sea),0.9)]">Confirm New Password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
                className="bg-[rgba(var(--bg-color),0.5)] border-[rgba(var(--primary),0.2)] focus:border-[rgb(var(--primary))] dark:bg-[rgba(var(--bg-color),0.3)] pr-10"
                required
              />
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                tabIndex={-1}
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-medium rounded-md transition-colors" 
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Resetting Password...
              </span>
            ) : (
              "Reset Password"
            )}
          </Button>

          <div className="mt-8 text-center">
            <p className="text-sm dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
              Remember your password?{" "}
              <Link
                href="/auth/login"
                className="font-medium text-[rgb(var(--primary))] hover:underline"
              >
                Back to Login
              </Link>
            </p>
          </div>
        </form>
      )}

      {isMissingParams && (
        <div className="mt-8 text-center">
          <p className="text-sm dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
            <Link
              href="/auth/forgot-password"
              className="font-medium text-[rgb(var(--primary))] hover:underline"
            >
              Request a new reset link
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
