"use client";

import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function ForgotPasswordPage() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Check for dark mode using media query or document class
    const isDarkMode = document.documentElement.classList.contains('dark') ||
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(isDarkMode);
  }, []);

  if (!mounted) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="animate-pulse space-y-4">
            <div className="h-4 w-32 mx-auto bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-8 w-48 mx-auto bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Logo and heading outside the form container */}
      <div className="flex justify-center mb-6">
        <Link href="/" className="cursor-pointer group">
          <div className="relative transition-all duration-300 group-hover:scale-105">
            <svg
              viewBox="0 0 708.07 79.81"
              className="h-4 w-auto"
              aria-label="Nodesail Logo"
            >
              <path
                fill={isDark ? "#ffffff" : "#326CE5"}
                d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z"
              />
              <path
                fill={isDark ? "#ffffff" : "#326CE5"}
                d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z"
              />
              <path
                fill={isDark ? "#ffffff" : "#326CE5"}
                d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z"
              />
              <polygon
                fill={isDark ? "#ffffff" : "#326CE5"}
                points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5"
              />
              <path
                fill={isDark ? "#ffffff" : "#326CE5"}
                d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z"
              />
              <path
                fill={isDark ? "#ffffff" : "#326CE5"}
                d="m604.73,79.81V.02h21.48v79.79h-21.48Z"
              />
              <path
                fill={isDark ? "#ffffff" : "#326CE5"}
                d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z"
              />
              <polygon
                fill={isDark ? "#ffffff" : "#326CE5"}
                points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0"
              />
            </svg>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-40 blur-[8px] bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-400 rounded-md transition-all duration-300 -z-10"></div>
          </div>
        </Link>
      </div>
       
      <h1 className="text-2xl font-light text-center text-gray-900/70 dark:text-white/70 mb-4">
        Reset your password
      </h1>
      
      <div className="w-full max-w-md overflow-hidden shadow-2xl rounded-lg">
        <div className="w-full p-10 bg-[rgba(var(--bg-color),0.8)] backdrop-blur-sm border border-[rgba(var(--primary),0.1)] rounded-lg">
          <ForgotPasswordForm />
        </div>
      </div>
      
      {/* Footer Links */}
      <div className="mt-6 text-center">
        <div className="flex items-center justify-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
          <a href="/terms" className="hover:text-blue-500 hover:underline transition-colors">
            Terms of Service
          </a>
          <span className="text-gray-300 dark:text-gray-600">•</span>
          <a href="/privacy" className="hover:text-blue-500 hover:underline transition-colors">
            Privacy Policy
          </a>
          <span className="text-gray-300 dark:text-gray-600">•</span>
          <a href="https://support.nodesail.com" target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 hover:underline transition-colors">
            Support
          </a>
        </div>
      </div>
    </div>
  );
}
