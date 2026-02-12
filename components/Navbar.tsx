"use client"

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from './ui/button'
import { LogOut, Menu, X } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useAuth, useLogout } from '@/lib/auth/hooks'
import ThemeToggle from './ThemeToggle'
import CurrencySelector from './CurrencySelector'

import { motion } from 'framer-motion'

const Navbar = () => {
  const { theme, resolvedTheme } = useTheme()
  const isDark = theme === 'dark' || resolvedTheme === 'dark'
  const [mounted, setMounted] = useState(false)
  const { user, isAuthenticated, isLoading } = useAuth()
  const logout = useLogout()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)

  // Only show theme-dependent content after hydration to avoid mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Close profile dropdown when clicking outside
      if (profileDropdownOpen) {
        const profileContainers = document.querySelectorAll('.profile-dropdown-container');
        let clickedInsideProfile = false;

        profileContainers.forEach(container => {
          if (container.contains(target)) {
            clickedInsideProfile = true;
          }
        });

        if (!clickedInsideProfile) {
          setProfileDropdownOpen(false);
        }
      }

      // Only close mobile menu if clicking outside the mobile menu container
      // but not if clicking on profile dropdown elements
      if (mobileMenuOpen) {
        const menuContainer = document.querySelector('.mobile-menu-container');
        const profileContainers = document.querySelectorAll('.profile-dropdown-container');

        let clickedInsideProfile = false;
        profileContainers.forEach(container => {
          if (container.contains(target)) {
            clickedInsideProfile = true;
          }
        });

        if (menuContainer && !menuContainer.contains(target) && !clickedInsideProfile) {
          setMobileMenuOpen(false);
          setProfileDropdownOpen(false);
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileMenuOpen, profileDropdownOpen]);

  const toggleMobileMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMobileMenuOpen(!mobileMenuOpen);
  }

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{
        backgroundColor: 'rgba(var(--bg-color), 0.7)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(var(--primary), 0.08)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)'
      }}
    >
      {/* Subtle gradient line at the top */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[rgba(var(--primary),0.3)] to-transparent"></div>

      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo section */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <motion.div
            className="relative flex items-center"
            whileHover={{ scale: 1.02 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Enhanced logo glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[rgba(var(--primary),0.3)] to-[rgba(var(--accent),0.3)] rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

            {/* Theme-based logo */}
            <div className="relative">
              {mounted ? (
                isDark ? (
                  <svg
                    viewBox="0 0 708.07 79.81"
                    className="h-4 w-auto"
                    aria-label="Nodesail Logo"
                  >
                    <path
                      fill="#ffffff"
                      d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z"
                    />
                    <path
                      fill="#ffffff"
                      d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z"
                    />
                    <path
                      fill="#ffffff"
                      d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z"
                    />
                    <polygon
                      fill="#ffffff"
                      points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5"
                    />
                    <path
                      fill="#ffffff"
                      d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z"
                    />
                    <path
                      fill="#ffffff"
                      d="m604.73,79.81V.02h21.48v79.79h-21.48Z"
                    />
                    <path
                      fill="#ffffff"
                      d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z"
                    />
                    <polygon
                      fill="#ffffff"
                      points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0"
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 708.07 79.81"
                    className="h-4 w-auto"
                    aria-label="Nodesail Logo"
                  >
                    <path
                      fill="#326CE5"
                      d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z"
                    />
                    <path
                      fill="#326CE5"
                      d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z"
                    />
                    <path
                      fill="#326CE5"
                      d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z"
                    />
                    <polygon
                      fill="#326CE5"
                      points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5"
                    />
                    <path
                      fill="#326CE5"
                      d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z"
                    />
                    <path
                      fill="#326CE5"
                      d="m604.73,79.81V.02h21.48v79.79h-21.48Z"
                    />
                    <path
                      fill="#326CE5"
                      d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z"
                    />
                    <polygon
                      fill="#326CE5"
                      points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0"
                    />
                  </svg>
                )
              ) : (
                <svg
                  viewBox="0 0 708.07 79.81"
                  className="h-4 w-auto"
                  aria-label="Nodesail Logo"
                >
                  <path
                    fill="#326CE5"
                    d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z"
                  />
                  <path
                    fill="#326CE5"
                    d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z"
                  />
                  <path
                    fill="#326CE5"
                    d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z"
                  />
                  <polygon
                    fill="#326CE5"
                    points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5"
                  />
                  <path
                    fill="#326CE5"
                    d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z"
                  />
                  <path
                    fill="#326CE5"
                    d="m604.73,79.81V.02h21.48v79.79h-21.48Z"
                  />
                  <path
                    fill="#326CE5"
                    d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z"
                  />
                  <polygon
                    fill="#326CE5"
                    points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0"
                  />
                </svg>
              )}
            </div>


          </motion.div>
        </Link>

        {/* Mobile menu button - only visible on small screens */}
        <div className="md:hidden">
          <button
            onClick={toggleMobileMenu}
            className="p-2 rounded-md text-[rgba(var(--primary),0.9)]"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Desktop navigation - hidden on mobile */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated && (
            <>
              {/* Dashboard Button */}
              <Link href="/dashboard">
                <Button
                  variant="ghost"
                  size="sm"
                  className="nav-glow px-4 py-2 rounded-lg text-[#326CE5] dark:!text-white hover:bg-transparent !text-[#326CE5] dark:!text-white text-xs sm:text-sm"
                >
                  <span className="font-semibold">Dashboard</span>
                </Button>
              </Link>
            </>
          )}

          {!isAuthenticated && (
            <>
              {/* Login button */}
              <Link href="/auth/login" className="w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 border-2 border-[rgba(var(--primary),0.5)] dark:text-[rgba(var(--cloud-white),0.9)] text-[rgba(var(--deep-sea),0.9)] bg-transparent backdrop-blur-sm rounded-lg px-4 text-xs sm:text-sm transition-all duration-300 hover:border-[rgba(var(--primary),0.7)] relative group overflow-hidden"
                >
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[rgba(var(--primary),0.05)] to-[rgba(var(--accent),0.05)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                  <span className="relative z-10 font-semibold">Login</span>
                </Button>
              </Link>

              {/* Register button */}
              <Link href="/auth/register" className="w-auto">
                <Button
                  variant="default"
                  size="sm"
                  className="h-9 border-none rounded-lg px-4 text-xs sm:text-sm transition-all duration-300 group relative overflow-hidden bg-[#326CE5] hover:bg-gradient-to-r hover:from-[#326CE5] hover:to-[#4F46E5] dark:bg-gradient-to-r dark:from-[#326CE5] dark:to-[#4F46E5] dark:hover:bg-[#326CE5]"
                >
                  <span className="relative z-10 flex items-center justify-center gap-1 sm:gap-2 font-semibold"
                    style={{
                      color: 'white',
                      textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                    }}
                  >
                    <span>Register</span>
                  </span>
                </Button>
              </Link>
            </>
          )}

          <div className="relative">
            <CurrencySelector />
          </div>
          <div className="relative">
            <Link href="https://community.nodesail.com" className="nav-glow flex items-center justify-center h-8 w-8" target="_blank" rel="noopener noreferrer" title="Community">
              <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" className="text-[#326CE5] dark:!text-white transition-colors duration-200">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" fill="none" d="M7.0317,5.8761H40.9683a1.5188,1.5188,0,0,1,1.5162,1.5214V32.187a1.5188,1.5188,0,0,1-1.5162,1.5214H5.5155V7.3975A1.5188,1.5188,0,0,1,7.0317,5.8761Z" />
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" fill="none" d="M16.06,33.7233v8.4006L5.5155,33.7084" />
                <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" x1="12" y1="16" x2="36" y2="16" />
                <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" x1="12" y1="24" x2="36" y2="24" />
              </svg>
            </Link>
          </div>
          <div className="relative">
            <Link href="https://support.nodesail.com" className="nav-glow flex items-center justify-center h-8 w-8" target="_blank" rel="noopener noreferrer" title="Support">
              <svg
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 272 272"
                className="h-5 w-5 text-[#326CE5] dark:!text-white"
                aria-label="Support Icon"
                fill="currentColor"
              >
                <path
                  opacity="0.4"
                  d="M249.9,77.6c-32.2-63.1-109.5-88-172.5-55.8s-88,109.5-55.8,172.5s109.5,88,172.5,55.8C237,228.2,264,184.2,264,136C264,115.7,259.2,95.7,249.9,77.6z M171.9,193.7c-22,13.7-49.8,13.7-71.8,0c-8.8-5.5-16.3-13-21.8-21.8c-13.7-22-13.7-49.8,0-71.8c5.5-8.8,13-16.3,21.8-21.8c22-13.7,49.8-13.7,71.8,0c8.8,5.5,16.3,13,21.8,21.8c13.7,22,13.7,49.8,0,71.8C188.2,180.7,180.8,188.2,171.9,193.7L171.9,193.7z"
                />
                <path
                  d="M194.4,22.1l-22.5,56.2c-22-13.7-49.8-13.7-71.8,0L77.6,22.1C114.3,3.3,157.7,3.3,194.4,22.1z"
                />
                <path
                  d="M194.4,249.9c-36.7,18.7-80.1,18.7-116.8,0l22.5-56.2c22,13.7,49.8,13.7,71.8,0L194.4,249.9z"
                />
                <path
                  d="M68,136c0,12.7,3.5,25.1,10.3,35.9l-56.2,22.5c-18.7-36.7-18.7-80.1,0-116.8l56.2,22.5C71.5,110.9,68,123.3,68,136z"
                />
                <path
                  d="M264,136c0,20.3-4.8,40.3-14.1,58.4l-56.2-22.5c13.7-22,13.7-49.8,0-71.8l56.2-22.5C259.2,95.7,264,115.7,264,136z"
                />
              </svg>
            </Link>
          </div>
          <div className="relative">
            <Link href="https://echo.nodesail.com" className="nav-glow flex items-center justify-center h-8 w-8 group" target="_blank" rel="noopener noreferrer" title="Echo AI">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 85.85 85.85"
                className="h-5 w-5 group-hover:animate-pulse-zoom"
                aria-label="Echo AI Icon"
              >
                <path className="fill-[#326CE5] dark:fill-white" d="m46.22,2.52v80.81c0,1.11-.95,2.05-2.25,2.39-.33.08-.68.13-1.05.13s-.72-.05-1.05-.13c-1.31-.33-2.25-1.28-2.25-2.39V2.52c0-1.39,1.48-2.52,3.3-2.52s3.3,1.13,3.3,2.52Z"/>
                <path className="fill-[#326CE5] dark:fill-white" d="m59.43,15.44v54.96c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51V15.44c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                <path className="fill-[#326CE5] dark:fill-white" d="m85.85,26.9v32.05c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51V26.9c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                <path className="fill-[#326CE5] dark:fill-white" d="m85.85,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                <path className="fill-[#326CE5] dark:fill-white" d="m72.64,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                <path className="fill-[#326CE5] dark:fill-white" d="m33.02,15.44v54.96c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51V15.44c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                <path className="fill-[#326CE5] dark:fill-white" d="m6.6,26.9v32.05c0,1.39-1.48,2.51-3.3,2.51S0,60.34,0,58.95V26.9C0,25.51,1.48,24.39,3.3,24.39s3.3,1.13,3.3,2.51Z"/>
                <path className="fill-[#326CE5] dark:fill-white" d="m6.6,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                <path className="fill-[#326CE5] dark:fill-white" d="m19.81,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
              </svg>
            </Link>
          </div>
          <div className="relative">
            <ThemeToggle />
          </div>

          {isAuthenticated && (
            <>
              {/* Profile Dropdown */}
              <div className="relative profile-dropdown-container">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setProfileDropdownOpen(!profileDropdownOpen);
                  }}
                  className="flex items-center gap-1 px-2 h-8 rounded-md text-sm"
                  title={user?.name || 'Account'}
                  aria-label={`Account menu for ${user?.name || 'user'}`}
                  aria-expanded={profileDropdownOpen}
                  aria-haspopup="menu"
                >
                  <div className="w-8 h-8 rounded-full bg-transparent flex items-center justify-center overflow-hidden border border-[#326CE5] dark:border-white">
                    {user?.image ? (
                      <img
                        src={user.image}
                        alt={user.name || 'Profile'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[#326CE5] dark:text-white font-semibold text-sm flex items-center justify-center w-full h-full">
                        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </span>
                    )}
                  </div>
                </button>

                {profileDropdownOpen && (
                  <div
                    className="absolute right-0 mt-1 bg-white dark:bg-gray-900 rounded-md shadow-lg border border-[rgba(var(--primary),0.1)] min-w-[160px] z-50"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* User Info */}
                    <div className="px-3 py-2">
                      <p className="font-medium text-[rgb(31,41,55)] dark:!text-white text-sm" style={{ lineHeight: '1.2', margin: '0', padding: '0' }}>{user?.name || 'User'}</p>
                      {user?.email && (
                        <p className="text-xs text-[rgba(var(--primary),0.5)] dark:text-gray-400 mt-0.5" style={{ lineHeight: '1.2', margin: '0', padding: '0' }}>{user.email}</p>
                      )}
                      {user?.role === 'admin' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[rgba(var(--primary),0.08)] dark:bg-indigo-900/20 text-[rgba(var(--primary),1)] dark:text-indigo-300 mt-1">
                          Admin
                        </span>
                      )}
                    </div>

                    {/* Menu Items */}
                    <div className="py-1 border-t border-[rgba(var(--primary),0.1)]">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          logout();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-sm rounded-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center gap-2 transition-colors"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile menu - Slide down when open */}
      <div
        className={`md:hidden absolute w-full bg-white dark:bg-gray-900 shadow-lg transform transition-all duration-300 ease-in-out mobile-menu-container ${mobileMenuOpen
          ? 'opacity-100 translate-y-0 max-h-[500px]'
          : 'opacity-0 -translate-y-4 max-h-0 overflow-hidden pointer-events-none'
          }`}
      >
        <div className="container mx-auto py-4 px-4 space-y-4 flex flex-col" onClick={(e) => e.stopPropagation()}>
          {isAuthenticated ? (
            <>
              {/* Mobile Navigation Section */}
              <div className="flex items-center justify-center gap-4 w-full my-4">
                {/* Dashboard Button */}
                <Link href="/dashboard">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="nav-glow px-4 py-2 rounded-lg text-[#326CE5] dark:!text-white hover:bg-transparent !text-[#326CE5] dark:!text-white"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className="font-medium">Dashboard</span>
                  </Button>
                </Link>

                {/* Mobile Profile Dropdown */}
                <div className="relative group profile-dropdown-container">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setProfileDropdownOpen(!profileDropdownOpen);
                    }}
                    className="flex items-center gap-1 px-2 h-8 rounded-md text-sm"
                    aria-label={`Account menu for ${user?.name || 'user'}`}
                    aria-expanded={profileDropdownOpen}
                    aria-haspopup="menu"
                  >
                    <div className="w-8 h-8 rounded-full bg-transparent flex items-center justify-center overflow-hidden border border-[#326CE5] dark:border-white">
                      {user?.image ? (
                        <img
                          src={user.image}
                          alt={user.name || 'Profile'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[#326CE5] dark:text-white font-semibold text-sm flex items-center justify-center w-full h-full">
                          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </span>
                      )}
                    </div>
                  </button>

                  {profileDropdownOpen && (
                    <div
                      className="absolute right-0 mt-1 bg-white dark:bg-gray-900 rounded-md shadow-lg border border-[rgba(var(--primary),0.1)] min-w-[200px] z-50"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* User Info */}
                      <div className="px-3 py-3">
                        <p className="font-medium text-[rgb(31,41,55)] dark:!text-white text-sm" style={{ lineHeight: '1.2', margin: '0', padding: '0' }}>{user?.name || 'User'}</p>
                        {user?.email && (
                          <p className="text-xs text-[rgba(var(--primary),0.5)] dark:text-gray-400 mt-0.5" style={{ lineHeight: '1.2', margin: '0', padding: '0' }}>{user.email}</p>
                        )}
                        {user?.role === 'admin' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[rgba(var(--primary),0.08)] dark:bg-indigo-900/20 text-[rgba(var(--primary),1)] dark:text-indigo-300 mt-1">
                            Admin
                          </span>
                        )}
                      </div>

                      {/* Menu Items */}
                      <div className="py-1 border-t border-[rgba(var(--primary),0.1)]">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            logout();
                            setProfileDropdownOpen(false);
                            setMobileMenuOpen(false);
                          }}
                          className="w-full text-left px-3 py-1.5 text-sm rounded-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center gap-2 transition-colors"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Login and Register buttons */}
              <div className="flex flex-row items-center justify-center gap-3 w-full my-2">
                <Link href="/auth/login" className="w-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 sm:h-10 border-2 border-[rgba(var(--primary),0.5)] dark:text-[rgba(var(--cloud-white),0.9)] text-[rgba(var(--deep-sea),0.9)] bg-transparent backdrop-blur-sm rounded-lg px-3 sm:px-6 w-auto sm:w-full text-xs sm:text-sm transition-all duration-300 hover:border-[rgba(var(--primary),0.7)] relative group overflow-hidden"
                  >
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[rgba(var(--primary),0.05)] to-[rgba(var(--accent),0.05)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                    <span className="relative z-10 font-semibold">Login</span>
                  </Button>
                </Link>

                <Link href="/auth/register" className="w-auto">
                  <Button
                    variant="default"
                    size="sm"
                    className="h-9 sm:h-10 border-none rounded-lg px-3 sm:px-6 w-auto sm:w-full text-xs sm:text-sm transition-all duration-300 group relative overflow-hidden bg-[#326CE5] hover:bg-gradient-to-r hover:from-[#326CE5] hover:to-[#4F46E5] dark:bg-gradient-to-r dark:from-[#326CE5] dark:to-[#4F46E5] dark:hover:bg-[#326CE5]"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-1 sm:gap-2 font-semibold"
                      style={{
                        color: 'white',
                        textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                      }}
                    >
                      <span>Register</span>
                    </span>
                  </Button>
                </Link>
              </div>
            </>
          )}

          {/* Controls row - Place all controls in one flex row */}
          <div className="flex items-center gap-4 mt-3 mb-1 justify-center">
            <CurrencySelector />

            <div className="relative">
              <Link href="https://community.nodesail.com" className="nav-glow flex items-center justify-center h-8 w-8 rounded-full" target="_blank" rel="noopener noreferrer" title="Community">
                <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" className="text-[#326CE5] dark:!text-white transition-colors duration-200">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" fill="none" d="M7.0317,5.8761H40.9683a1.5188,1.5188,0,0,1,1.5162,1.5214V32.187a1.5188,1.5188,0,0,1-1.5162,1.5214H5.5155V7.3975A1.5188,1.5188,0,0,1,7.0317,5.8761Z" />
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" fill="none" d="M16.06,33.7233v8.4006L5.5155,33.7084" />
                  <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" x1="12" y1="16" x2="36" y2="16" />
                  <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" x1="12" y1="24" x2="36" y2="24" />
                </svg>
              </Link>
            </div>

            <div className="relative">
              <Link href="https://support.nodesail.com" className="nav-glow flex items-center justify-center h-8 w-8 rounded-full" target="_blank" rel="noopener noreferrer" title="Support">
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 272 272"
                  className="h-5 w-5 text-[#326CE5] dark:!text-white"
                  aria-label="Support Icon"
                  fill="currentColor"
                >
                  <path
                    opacity="0.4"
                    d="M249.9,77.6c-32.2-63.1-109.5-88-172.5-55.8s-88,109.5-55.8,172.5s109.5,88,172.5,55.8C237,228.2,264,184.2,264,136C264,115.7,259.2,95.7,249.9,77.6z M171.9,193.7c-22,13.7-49.8,13.7-71.8,0c-8.8-5.5-16.3-13-21.8-21.8c-13.7-22-13.7-49.8,0-71.8c5.5-8.8,13-16.3,21.8-21.8c22-13.7,49.8-13.7,71.8,0c8.8,5.5,16.3,13,21.8,21.8c13.7,22,13.7,49.8,0,71.8C188.2,180.7,180.8,188.2,171.9,193.7L171.9,193.7z"
                  />
                  <path
                    d="M194.4,22.1l-22.5,56.2c-22-13.7-49.8-13.7-71.8,0L77.6,22.1C114.3,3.3,157.7,3.3,194.4,22.1z"
                  />
                  <path
                    d="M194.4,249.9c-36.7,18.7-80.1,18.7-116.8,0l22.5-56.2c22,13.7,49.8,13.7,71.8,0L194.4,249.9z"
                  />
                  <path
                    d="M68,136c0,12.7,3.5,25.1,10.3,35.9l-56.2,22.5c-18.7-36.7-18.7-80.1,0-116.8l56.2,22.5C71.5,110.9,68,123.3,68,136z"
                  />
                  <path
                    d="M264,136c0,20.3-4.8,40.3-14.1,58.4l-56.2-22.5c13.7-22,13.7-49.8,0-71.8l56.2-22.5C259.2,95.7,264,115.7,264,136z"
                  />
                </svg>
              </Link>
            </div>

            <div className="relative">
              <Link href="https://echo.nodesail.com" className="nav-glow flex items-center justify-center h-8 w-8 rounded-full group" target="_blank" rel="noopener noreferrer" title="Echo AI">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 85.85 85.85"
                  className="h-5 w-5 group-hover:animate-pulse-zoom"
                  aria-label="Echo AI Icon"
                >
                  <path className="fill-[#326CE5] dark:fill-white" d="m46.22,2.52v80.81c0,1.11-.95,2.05-2.25,2.39-.33.08-.68.13-1.05.13s-.72-.05-1.05-.13c-1.31-.33-2.25-1.28-2.25-2.39V2.52c0-1.39,1.48-2.52,3.3-2.52s3.3,1.13,3.3,2.52Z"/>
                  <path className="fill-[#326CE5] dark:fill-white" d="m59.43,15.44v54.96c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51V15.44c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                  <path className="fill-[#326CE5] dark:fill-white" d="m85.85,26.9v32.05c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51V26.9c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                  <path className="fill-[#326CE5] dark:fill-white" d="m85.85,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                  <path className="fill-[#326CE5] dark:fill-white" d="m72.64,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                  <path className="fill-[#326CE5] dark:fill-white" d="m33.02,15.44v54.96c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51V15.44c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                  <path className="fill-[#326CE5] dark:fill-white" d="m6.6,26.9v32.05c0,1.39-1.48,2.51-3.3,2.51S0,60.34,0,58.95V26.9C0,25.51,1.48,24.39,3.3,24.39s3.3,1.13,3.3,2.51Z"/>
                  <path className="fill-[#326CE5] dark:fill-white" d="m6.6,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                  <path className="fill-[#326CE5] dark:fill-white" d="m19.81,33.07v19.71c0,1.39-1.48,2.51-3.3,2.51s-3.3-1.13-3.3-2.51v-19.71c0-1.39,1.48-2.51,3.3-2.51s3.3,1.13,3.3,2.51Z"/>
                </svg>
              </Link>
            </div>

            <ThemeToggle />
          </div>
        </div>
      </div>
    </header >
  )
}

export default Navbar