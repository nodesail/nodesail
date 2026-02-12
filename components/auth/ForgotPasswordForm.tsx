"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [resetStage, setResetStage] = useState<'email' | 'code' | 'password'>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(data.message);
        if (data.success) {
          setShowCodeInput(true);
          setResetStage('code');
        }
      } else {
        setError(data.error || data.message || "Something went wrong. Please try again.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode) {
      setError("Please enter the verification code");
      return;
    }
    setResetStage('password');
    setSuccess("Please set your new password");
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: verificationCode, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess("Your password has been reset successfully.");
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

  const getStageDescription = () => {
    switch (resetStage) {
      case 'email':
        return "Enter your email address and we'll send you a code to reset your password";
      case 'code':
        return "Enter the verification code sent to your email";
      case 'password':
        return "Create your new password";
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-center dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
        {getStageDescription()}
      </p>
      
      {error && (
        <Alert variant="destructive" className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/30">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 mt-0.5 text-red-600 dark:text-red-400" />
            <AlertDescription className="text-red-700 dark:text-red-400 text-sm">
              {error}
            </AlertDescription>
          </div>
        </Alert>
      )}

      {success && (
        <p className="text-green-600 dark:text-green-400 text-sm text-center">
          {success}
        </p>
      )}

      {resetStage === 'email' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="dark:text-[rgba(var(--cloud-white),0.9)] text-[rgba(var(--deep-sea),0.9)]">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              className="bg-[rgba(var(--bg-color),0.5)] border-[rgba(var(--primary),0.2)] focus:border-[rgb(var(--primary))] dark:bg-[rgba(var(--bg-color),0.3)]"
              required
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-medium rounded-md transition-colors" 
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Sending...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Mail className="h-4 w-4" /> Send Reset Code
              </span>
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

      {resetStage === 'code' && (
        <form onSubmit={handleCodeSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code" className="dark:text-[rgba(var(--cloud-white),0.9)] text-[rgba(var(--deep-sea),0.9)]">Verification Code</Label>
            <Input
              id="code"
              type="text"
              placeholder="123456"
              value={verificationCode}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVerificationCode(e.target.value)}
              className="bg-[rgba(var(--bg-color),0.5)] border-[rgba(var(--primary),0.2)] focus:border-[rgb(var(--primary))] dark:bg-[rgba(var(--bg-color),0.3)]"
              required
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-medium rounded-md transition-colors" 
            disabled={isLoading}
          >
            Verify Code
          </Button>

          <div className="mt-8 text-center">
            <p className="text-sm dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
              <button
                type="button"
                onClick={() => setResetStage('email')}
                className="font-medium text-[rgb(var(--primary))] hover:underline"
              >
                Back to Email
              </button>
            </p>
          </div>
        </form>
      )}

      {resetStage === 'password' && (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password" className="dark:text-[rgba(var(--cloud-white),0.9)] text-[rgba(var(--deep-sea),0.9)]">New Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="********"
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
                placeholder="********"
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
              <span className="flex items-center justify-center gap-2">
                <Lock className="h-4 w-4" /> Reset Password
              </span>
            )}
          </Button>

          <div className="mt-8 text-center">
            <p className="text-sm dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
              <button
                type="button"
                onClick={() => setResetStage('code')}
                className="font-medium text-[rgb(var(--primary))] hover:underline"
              >
                Back to Verification
              </button>
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
