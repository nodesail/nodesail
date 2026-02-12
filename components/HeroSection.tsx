"use client"

import React, { useState } from 'react'
import Link from 'next/link'
import { Container, Compass, Package, Anchor, Ship, Map, Sailboat, Shield, Navigation, ArrowRight, Clock, RefreshCw, Activity, ShieldCheck, Github, BarChart, ExternalLink, X } from 'lucide-react'
import { Button } from './ui/button'
import Image from 'next/image'

// Define this interface before its first use in the component
// New CircularNode Component with precise angle-based positioning
interface CircularNodeProps {
  angle: number; // in degrees
  radius: number;
  icon: string;
  label: string;
  description: string;
  color: string;
  delay: number;
  glowColor: string;
  fallbackIcon?: React.ReactNode;
  children?: React.ReactNode;
  labelPosition?: 'top' | 'topRight' | 'right' | 'bottomRight' | 'bottom' | 'bottomLeft' | 'left' | 'topLeft';
}

const HeroSection = () => {
  const [activeStage, setActiveStage] = useState(0)
  const [showCICDModal, setShowCICDModal] = useState(false)

  // Voyage stages (replacing technical CI/CD with nautical metaphor)
  const voyageStages = [
    { 
      name: "Planning", 
      icon: <Map className="h-8 w-8" aria-hidden="true" />, 
      description: "Chart your course and prepare your vessel",
      color: "rgb(var(--primary))"
    },
    { 
      name: "Building", 
      icon: <Ship className="h-8 w-8" aria-hidden="true" />, 
      description: "Construct and load containers",
      color: "rgb(var(--sea-teal))"
    },
    { 
      name: "Testing", 
      icon: <Compass className="h-8 w-8" aria-hidden="true" />, 
      description: "Navigate treacherous waters",
      color: "rgb(var(--accent))"
    },
    { 
      name: "Deploying", 
      icon: <Anchor className="h-8 w-8" aria-hidden="true" />, 
      description: "Anchor at destination ports",
      color: "rgb(var(--container-orange))"
    },
    { 
      name: "Monitoring", 
      icon: <Navigation className="h-8 w-8" aria-hidden="true" />, 
      description: "Keep watch over your fleet",
      color: "rgb(var(--ship-red))"
    }
  ]

  // CI/CD features for the modal
  const cicdFeatures = [
    {
      title: "Continuous Integration",
      description: "Automatically build and test code changes to ensure quality and prevent integration issues.",
      icon: <RefreshCw className="h-5 w-5" />,
      tools: ["Jenkins", "GitHub Actions", "GitLab CI"]
    },
    {
      title: "Continuous Delivery",
      description: "Automate release processes to deploy applications to production with minimal human intervention.",
      icon: <Ship className="h-5 w-5" />,
      tools: ["ArgoCD", "FluxCD", "Spinnaker"]
    },
    {
      title: "Infrastructure as Code",
      description: "Manage infrastructure using code and version control, ensuring consistency and repeatability.",
      icon: <Package className="h-5 w-5" />,
      tools: ["Terraform", "Pulumi", "CloudFormation"]
    },
    {
      title: "Observability & Monitoring",
      description: "Gain insights into application performance and health with comprehensive monitoring solutions.",
      icon: <Activity className="h-5 w-5" />,
      tools: ["Prometheus", "Grafana", "Datadog"]
    }
  ]
  
  // Function to toggle the CI/CD features modal
  const toggleCICDModal = () => {
    setShowCICDModal(!showCICDModal)
  }

  return (
    <section 
      className="relative overflow-hidden" 
    style={{ 
      backgroundColor: 'rgb(var(--bg-color))'
      }}
      aria-label="Nodesail Hero Section"
      data-theme-aware="true"
    >
      {/* Modern geometric background */}
      <div className="absolute inset-0 opacity-10 dark:opacity-10 light:opacity-5 overflow-hidden" aria-hidden="true">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(var(--primary), 0.3)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect x="0" y="0" width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Hero content */}
      <div className="container mx-auto px-4 sm:px-6 pt-6 sm:pt-8 md:pt-10 pb-8 sm:pb-10 md:pb-12 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-3 sm:mb-4 md:mb-5 leading-tight md:leading-tight text-center font-display dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
              Cloud <span className="relative inline-block">
                <span style={{ 
                  color: 'rgb(var(--sea-teal))'
                }}>Shipping</span>
              </span> <span className="relative inline-block">
                <span className="bg-gradient-text">Services</span>
              </span>
            </h1>
          </div>
          
          <div>
            <p className="text-lg sm:text-xl md:text-2xl mb-4 sm:mb-5 md:mb-6 text-center max-w-3xl mx-auto leading-relaxed dark:text-[rgba(var(--cloud-white),0.85)] text-[rgba(var(--deep-sea),0.85)]">
              Build once. Deploy anywhere. Scale effortlessly.
            </p>
          </div>
          
          <div className="flex flex-row justify-center gap-4 sm:gap-6 mt-2 sm:mt-3 md:mt-4">
            {/* Primary action button */}
            <Link href="/free-tier">
              <Button 
                variant="default"
                className="border-none rounded-lg py-2 sm:py-4 px-3 sm:px-6 w-auto sm:w-full text-xs sm:text-base transition-all duration-300 group relative overflow-hidden bg-[#326CE5] hover:bg-gradient-to-r hover:from-[#326CE5] hover:to-[#4F46E5] dark:bg-gradient-to-r dark:from-[#326CE5] dark:to-[#4F46E5] dark:hover:bg-[#326CE5]"
              >
                <span className="relative z-10 flex items-center justify-center gap-1 sm:gap-2 font-semibold"
                  style={{
                    color: 'white',
                    textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                  }}
                >
                <Container className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  <span>Get Free Tier</span>
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-300 group-hover:translate-x-1" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </span>
              </Button>
            </Link>
            
            {/* Pricing Calculator button */}
            <Link href="/pricing-calculator">
              <Button 
                variant="outline"
                className="border-2 border-[rgba(var(--primary),0.5)] dark:text-[rgba(var(--cloud-white),0.9)] text-[rgba(var(--deep-sea),0.9)] bg-transparent backdrop-blur-sm rounded-lg py-2 sm:py-4 px-3 sm:px-6 w-auto sm:w-full text-xs sm:text-base transition-all duration-300 hover:border-[rgba(var(--primary),0.7)] relative group overflow-hidden"
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-[rgba(var(--primary),0.05)] to-[rgba(var(--accent),0.05)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                <span className="relative z-10 flex items-center justify-center gap-1 sm:gap-2">
                <Package className="h-4 w-4 sm:h-5 sm:w-5 transition-colors duration-300" aria-hidden="true" />
                <span>Pricing Calculator</span>
                </span>
              </Button>
            </Link>
          </div>

          {/* New DevOps CI/CD Pipeline Diagram */}
          <div className="mt-6 sm:mt-8 md:mt-10 relative">
            {/* Redesigned CI/CD section header */}
            <div className="relative overflow-hidden mb-3 sm:mb-4 md:mb-5">
              {/* Title with badge */}
              <div className="flex flex-col items-center">
                <h2 className="text-center text-xl sm:text-2xl md:text-3xl font-bold font-display dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
                  <span className="relative">
                    Intelligent <span className="bg-gradient-text">CI/CD</span> Pipeline
                    <span className="absolute -z-10 bottom-0 left-0 w-full h-[6px] sm:h-[8px] bg-[rgba(var(--primary),0.2)]"></span>
                  </span>
                </h2>
                

                {/* Description */}
                <p className="text-center max-w-2xl mx-auto mt-2 sm:mt-3 md:mt-4 text-sm sm:text-base md:text-lg leading-relaxed dark:text-[rgba(var(--cloud-white),0.8)] text-[rgba(var(--deep-sea),0.8)] px-4 sm:px-0">
                  From commit to production in minutes with intelligent workflows 
                  that adapt to your development patterns and scale with your team.
                </p>
              </div>
            </div>
            
            {/* CI/CD Features Modal */}
            {showCICDModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-[rgb(var(--bg-color))] border border-[rgba(var(--primary),0.2)] p-6 h-80 shadow-2xl">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h3 className="text-2xl font-bold font-display dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
                        CI/CD Platform Features
                      </h3>
                      <p className="mt-2 text-[rgba(var(--deep-sea),0.7)] dark:text-[rgba(var(--cloud-white),0.7)]">
                        Modern DevOps capabilities for your development workflow
                      </p>
                    </div>
                    <button 
                      onClick={toggleCICDModal}
                      className="p-2 rounded-full hover:bg-[rgba(var(--deep-sea),0.1)] dark:hover:bg-[rgba(var(--cloud-white),0.1)]"
                    >
                      <X className="h-5 w-5 dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]" />
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-80">
                    {cicdFeatures.map((feature, index) => (
                      <div 
                        key={index} 
                        className="p-5 rounded-xl border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)]"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-[rgba(var(--primary),0.1)] flex items-center justify-center">
                            {feature.icon}
                          </div>
                          <h4 className="text-lg font-medium dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
                            {feature.title}
                          </h4>
                        </div>
                        
                        <p className="mb-4 text-sm dark:text-[rgba(var(--cloud-white),0.8)] text-[rgba(var(--deep-sea),0.8)]">
                          {feature.description}
                        </p>
                        
                        <div className="flex flex-wrap gap-2">
                          {feature.tools.map((tool, idx) => (
                            <span 
                              key={idx} 
                              className="px-3 py-1 text-xs rounded-full bg-[rgba(var(--primary),0.1)] dark:text-[rgba(var(--cloud-white),0.9)] text-[rgba(var(--deep-sea),0.9)]"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-[rgba(var(--primary),0.1)] flex justify-between items-center">
                    <p className="text-sm dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
                      Ready to modernize your deployment pipeline?
                    </p>
                    <Button 
                      variant="gradient"
                      size="sm"
                      className="rounded-lg font-medium"
                      onClick={toggleCICDModal}
                    >
                      Get Started
                    </Button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Pipeline visualization - individual glass cards */}
            <div className="relative">
              {/* Pipeline stages */}
              {/* Desktop: Grid layout */}
              <div className="hidden lg:grid grid-cols-5 gap-4 relative">
                
                {/* Stage 1: Code Commit */}
                <Link href="/cicd/github" className="relative z-10 flex flex-col items-center">
                  <div 
                    className="p-6 h-80 rounded-lg border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                    style={{ transition: 'all 0.3s ease' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '';
                    }}
                  >
                    <div className="flex flex-col items-center gap-0">
                      <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                        <Image src="/icons/github-icon.svg" alt="GitHub" width={90} height={90} priority className="transition-transform duration-300 hover:scale-110" />
                      </div>
                      <div className="flex flex-col items-center">
                        <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">GitHub</h4>
                        <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">Git source control with version tracking and collaboration</p>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Stage 2: Build & Test */}
                <Link href="/cicd/argocd" className="relative z-10 flex flex-col items-center">
                  <div 
                    className="p-6 h-80 rounded-lg border border-[rgba(var(--primary-light),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                    style={{ transition: 'all 0.3s ease' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '';
                    }}
                  >
                    <div className="flex flex-col items-center gap-0">
                      <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                        <Image src="/icons/argocd-icon.svg" alt="ArgoCD" width={90} height={90} className="transition-transform duration-300 hover:scale-110" />
                      </div>
                      <div className="flex flex-col items-center">
                        <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">ArgoCD</h4>
                        <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">GitOps continuous delivery platform for automated deployments</p>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Stage 3: Package */}
                <Link href="/cicd/docker" className="relative z-10 flex flex-col items-center">
                  <div 
                    className="p-6 h-80 rounded-lg border border-[rgba(var(--sea-teal),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                    style={{ transition: 'all 0.3s ease' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '';
                    }}
                  >
                    <div className="flex flex-col items-center gap-0">
                      <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                        <Image src="/icons/docker-icon.svg" alt="Docker" width={90} height={90} className="transition-transform duration-300 hover:scale-110" />
                      </div>
                      <div className="flex flex-col items-center">
                        <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">Docker</h4>
                        <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">Lightweight container packaging for application deployment</p>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Stage 4: Deploy */}
                <Link href="/cicd/kubernetes" className="relative z-10 flex flex-col items-center">
                  <div 
                    className="p-6 h-80 rounded-lg border border-[rgba(var(--accent),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                    style={{ transition: 'all 0.3s ease' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '';
                    }}
                  >
                    <div className="flex flex-col items-center gap-0">
                      <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                        <Image src="/icons/kubernetes-icon.svg" alt="Kubernetes" width={90} height={90} className="transition-transform duration-300 hover:scale-110" />
                      </div>
                      <div className="flex flex-col items-center">
                        <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">Kubernetes</h4>
                        <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">Container orchestration with automated scaling and management</p>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* Stage 5: Monitor */}
                <Link href="/cicd/grafana" className="relative z-10 flex flex-col items-center">
                  <div 
                    className="p-6 h-80 rounded-lg border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                    style={{ transition: 'all 0.3s ease' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '';
                    }}
                  >
                    <div className="flex flex-col items-center gap-0">
                      <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                        <Image src="/icons/grafana-icon.svg" alt="Grafana" width={90} height={90} className="transition-transform duration-300 hover:scale-110" />
                      </div>
                      <div className="flex flex-col items-center">
                        <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">Grafana</h4>
                        <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">Real-time monitoring platform with alerting and analytics</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Mobile & Tablet: Horizontal Carousel */}
              <div className="lg:hidden relative">
                <div className="overflow-x-auto scrollbar-hide px-2">
                  <div className="flex gap-4 pb-4" style={{ width: 'max-content' }}>
                    
                    {/* Stage 1: Code Commit */}
                    <Link href="/cicd/github" className="relative z-10 flex flex-col items-center w-56 flex-shrink-0">
                      <div 
                        className="p-6 h-80 w-full rounded-lg border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                        style={{ transition: 'all 0.3s ease' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = '';
                        }}
                      >
                        <div className="flex flex-col items-center gap-0">
                          <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                            <Image src="/icons/github-icon.svg" alt="GitHub" width={90} height={90} className="transition-transform duration-300 hover:scale-110" />
                          </div>
                          <div className="flex flex-col items-center">
                            <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">GitHub</h4>
                            <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">Git source control with version tracking and collaboration</p>
                          </div>
                        </div>
                      </div>
                    </Link>

                    {/* Stage 2: Build & Test */}
                    <Link href="/cicd/argocd" className="relative z-10 flex flex-col items-center w-56 flex-shrink-0">
                      <div 
                        className="p-6 h-80 w-full rounded-lg border border-[rgba(var(--primary-light),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                        style={{ transition: 'all 0.3s ease' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = '';
                        }}
                      >
                        <div className="flex flex-col items-center gap-0">
                          <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                            <Image src="/icons/argocd-icon.svg" alt="ArgoCD" width={90} height={90} className="transition-transform duration-300 hover:scale-110" />
                          </div>
                          <div className="flex flex-col items-center">
                            <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">ArgoCD</h4>
                            <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">GitOps continuous delivery platform for automated deployments</p>
                          </div>
                        </div>
                      </div>
                    </Link>

                    {/* Stage 3: Package */}
                    <Link href="/cicd/docker" className="relative z-10 flex flex-col items-center w-56 flex-shrink-0">
                      <div 
                        className="p-6 h-80 w-full rounded-lg border border-[rgba(var(--sea-teal),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                        style={{ transition: 'all 0.3s ease' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = '';
                        }}
                      >
                        <div className="flex flex-col items-center gap-0">
                          <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                            <Image src="/icons/docker-icon.svg" alt="Docker" width={90} height={90} className="transition-transform duration-300 hover:scale-110" />
                          </div>
                          <div className="flex flex-col items-center">
                            <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">Docker</h4>
                            <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">Lightweight container packaging for application deployment</p>
                          </div>
                        </div>
                      </div>
                    </Link>

                    {/* Stage 4: Deploy */}
                    <Link href="/cicd/kubernetes" className="relative z-10 flex flex-col items-center w-56 flex-shrink-0">
                      <div 
                        className="p-6 h-80 w-full rounded-lg border border-[rgba(var(--accent),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                        style={{ transition: 'all 0.3s ease' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = '';
                        }}
                      >
                        <div className="flex flex-col items-center gap-0">
                          <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                            <Image src="/icons/kubernetes-icon.svg" alt="Kubernetes" width={90} height={90} className="transition-transform duration-300 hover:scale-110" />
                          </div>
                          <div className="flex flex-col items-center">
                            <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">Kubernetes</h4>
                            <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">Container orchestration with automated scaling and management</p>
                          </div>
                        </div>
                      </div>
                    </Link>

                    {/* Stage 5: Monitor */}
                    <Link href="/cicd/grafana" className="relative z-10 flex flex-col items-center w-56 flex-shrink-0">
                      <div 
                        className="p-6 h-80 w-full rounded-lg border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.3)] backdrop-blur-lg hover:bg-[rgba(var(--bg-color),0.4)] transition-all duration-300 shadow-xl hover:shadow-2xl flex flex-col justify-between hover:scale-[1.02] cursor-pointer"
                        style={{ transition: 'all 0.3s ease' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = '0 0 15px rgba(147, 197, 253, 0.08), 0 0 25px rgba(191, 219, 254, 0.04)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = '';
                        }}
                      >
                        <div className="flex flex-col items-center gap-0">
                          <div className="w-32 h-32 flex items-center justify-center mb-3 flex-shrink-0">
                            <Image src="/icons/grafana-icon.svg" alt="Grafana" width={90} height={90} className="transition-transform duration-300 hover:scale-110" />
                          </div>
                          <div className="flex flex-col items-center">
                            <h4 className="text-xl font-bold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))] mb-2">Grafana</h4>
                            <p className="text-sm text-center mt-1 dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">Real-time monitoring platform with alerting and analytics</p>
                          </div>
                        </div>
                      </div>
                    </Link>
                    
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animations - removed */}
      <style jsx global>{`
        .bg-gradient-text {
          background: linear-gradient(90deg, rgb(var(--primary)), rgb(var(--accent)));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: inline-block;
          filter: drop-shadow(0 0 8px rgba(var(--primary), 0.15));
        }
        
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  )
}

export default HeroSection

