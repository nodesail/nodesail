"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UserPlus, Eye, EyeOff, Shuffle } from "lucide-react";
import { SocialButtons } from "./SocialButtons";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

// Define the RegisterFormData interface
interface RegisterFormData {
  name: string;
  email: string;
  password: string;
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  
  // Get the 'from' parameter from the URL
  const fromPath = searchParams?.get('from') || "/dashboard";

  // Actual implementation of the registration function that calls the API endpoint
  const registerUser = async (userData: RegisterFormData) => {
    console.log('Attempting to register user:', userData.email);
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        },
        body: JSON.stringify(userData),
        cache: 'no-store'
      });
      
      console.log('Raw response status:', response.status);
      console.log('Raw response ok:', response.ok);
      console.log('Raw response headers:', Object.fromEntries(response.headers.entries()));
      
      // Check if response is ok first, then parse JSON
      let data;
      try {
        const textResponse = await response.text();
        console.log('Raw response text:', textResponse);
        data = textResponse ? JSON.parse(textResponse) : {};
      } catch (parseError) {
        console.error('Failed to parse response JSON:', parseError);
        return { 
          success: false, 
          error: `Server response error: ${response.status} ${response.statusText}` 
        };
      }
      
      console.log('Parsed registration response:', data);
      
      if (response.ok) {
        console.log('Registration successful, will redirect to verify page');
        setSuccess('Registration successful! Please check your email for verification.');
        const email = userData.email;
        
        // Redirect to verification page after a short delay
        setTimeout(() => {
          console.log(`Redirecting to /auth/verify?email=${encodeURIComponent(email)}`);
          router.push(`/auth/verify?email=${encodeURIComponent(email)}`);
        }, 2000);
        return { success: true };
      } else {
        console.error('Registration failed with status:', response.status, 'Data:', data);
        
        // Handle different error scenarios
        let errorMessage = 'Registration failed. Please try again later.';
        
        if (data && typeof data === 'object') {
          if (data.error) {
            errorMessage = data.details ? `${data.error}: ${data.details}` : data.error;
          } else if (data.message) {
            errorMessage = data.message;
          }
        } else if (typeof data === 'string') {
          errorMessage = data;
        }
        
        // Handle specific status codes
        if (response.status === 429) {
          errorMessage = errorMessage || 'Too many requests. Please wait a moment before trying again.';
        } else if (response.status === 503) {
          errorMessage = 'Service temporarily unavailable. Please try again later.';
        } else if (response.status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        }
        
        return { success: false, error: errorMessage };
      }
    } catch (error: any) {
      console.error('Network or other error during registration:', error);
      return { 
        success: false, 
        error: error.message || 'Network error. Please check your connection and try again.' 
      };
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Reset states
    setError(null);
    setSuccess(null);
    
    setLoading(true);
    
    try {
      const result = await registerUser({ name, email, password });
      
      if (result.success) {
        // Clear form
        setName("");
        setEmail("");
        setPassword("");
      } else {
        setError(result.error || "Registration failed");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const generatePassword = () => {
    const length = 12;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let result = "";
    
    // Ensure at least one character from each category
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*";
    
    result += lowercase[Math.floor(Math.random() * lowercase.length)];
    result += uppercase[Math.floor(Math.random() * uppercase.length)];
    result += numbers[Math.floor(Math.random() * numbers.length)];
    result += symbols[Math.floor(Math.random() * symbols.length)];
    
    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
      result += charset[Math.floor(Math.random() * charset.length)];
    }
    
    // Shuffle the result
    const shuffled = result.split('').sort(() => Math.random() - 0.5).join('');
    setPassword(shuffled);
    setShowPassword(true); // Show the generated password
  };


  
  return (
    <div className="space-y-4 w-full max-w-xl mx-auto">
      
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Full Name
            </Label>
            <Input
              id="name"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
              className="h-11 px-4 border-gray-300 dark:border-gray-600 bg-transparent rounded-lg shadow-sm focus:ring-2 focus:ring-primary/30 focus:border-primary/70 transition-all duration-200"
            />
          </div>
          
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              className="h-11 px-4 border-gray-300 dark:border-gray-600 bg-transparent rounded-lg shadow-sm focus:ring-2 focus:ring-primary/30 focus:border-primary/70 transition-all duration-200"
            />
          </div>
          
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Password
              </Label>
              <Button
                type="button"
                variant="link"
                onClick={generatePassword}
                disabled={loading}
                className="px-0 h-auto text-xs text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                <Shuffle className="h-3 w-3 mr-1" />
                Generate
              </Button>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="h-11 px-4 pr-10 border-gray-300 dark:border-gray-600 bg-transparent rounded-lg shadow-sm focus:ring-2 focus:ring-primary/30 focus:border-primary/70 transition-all duration-200"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
          
          <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-medium rounded-md transition-colors mt-1"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Creating account...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <UserPlus className="h-4 w-4" /> Register with Email
                </span>
              )}
            </Button>
        </div>
      </form>
      
      {/* Simple divider like in the image */}
      <div className="flex items-center my-3">
        <div className="h-px bg-gray-600/30 w-24"></div>
        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium px-3">
          OR CONTINUE WITH
        </div>
        <div className="h-px bg-gray-600/30 w-24"></div>
      </div>
      
      {/* Social buttons with better styling */}
      <div>
        <SocialButtons 
          label="Sign up"
          callbackUrl={fromPath}
          onSuccess={() => {
            const decodedPath = decodeURIComponent(fromPath);
            router.push(decodedPath);
          }}
        />
      </div>
    </div>
  );
}