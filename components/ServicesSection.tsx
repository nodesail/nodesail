"use client"

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import DomainCheckerBanner from './DomainCheckerBanner'
import { apiCache } from '@/lib/api-cache'

// Default services if API call fails
const defaultServices = [
  {
    icon: "/icons/docker-icon.svg",
    title: "Containerization",
    description: "Simplify application deployment with Docker and Docker Swarm for efficient container management and orchestration.",
    color: "#2496ED", // Docker blue
    gradientFrom: "#2496ED",
    gradientTo: "#1E7CE8",
    path: "/docs/containerization"
  },
  {
    icon: "/icons/kubernetes-icon.svg",
    title: "Orchestration",
    description: "Scale and manage containerized applications with Kubernetes, the industry-standard container orchestration platform.",
    color: "#326CE5", // Kubernetes blue
    gradientFrom: "#326CE5",
    gradientTo: "#4285F4",
    path: "/docs/orchestration"
  },
  {
    icon: "/icons/argocd-icon.svg",
    title: "Continuous Deployment/Delivery",
    description: "Automate your software delivery pipeline with integrated CI/CD solutions using GitHub, GitLab, Jenkins, and ArgoCD.",
    color: "#EF7B4D", // ArgoCD orange
    gradientFrom: "#EF7B4D",
    gradientTo: "#F39C12",
    path: "/docs/ci-cd"
  },
  {
    icon: "/icons/terraform-icon.svg",
    title: "Infrastructure as Code",
    description: "Manage your infrastructure consistently and reliably with Terraform-based IaC solutions.",
    color: "#9B59B6", // Brighter Terraform purple
    gradientFrom: "#9B59B6",
    gradientTo: "#8E44AD",
    path: "/docs/infrastructure-as-code"
  },
  {
    icon: "/icons/grafana-icon.svg",
    title: "Monitoring & Logging",
    description: "Gain comprehensive visibility into your applications and infrastructure with Prometheus and Grafana.",
    color: "#F46800", // Grafana orange
    gradientFrom: "#F46800",
    gradientTo: "#FF9500",
    path: "/docs/monitoring-logging"
  },
  {
    icon: "/icons/postgresql-icon.svg",
    title: "Database Management",
    description: "Deploy, manage, and optimize PostgreSQL, MySQL, and MongoDB databases for your applications.",
    color: "#4A90A4", // Brighter PostgreSQL blue
    gradientFrom: "#4A90A4",
    gradientTo: "#5DADE2",
    path: "/docs/database-management"
  }
];

// Default section settings
const defaultSectionSettings = {
  title: "Cloud-Native Services",
  subtitle: "OUR OFFERINGS",
  description: "Enterprise-grade infrastructure and solutions to power your modern applications"
};

const ServicesSection = () => {
  const [services, setServices] = useState(defaultServices);
  const [sectionSettings, setSectionSettings] = useState(defaultSectionSettings);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch settings from API
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        // Use API cache to prevent duplicate requests
        const data = await apiCache.get('/api/site-settings?category=cloud-services', 30000);
        
        if (data.settings && data.settings.length > 0 && data.settings[0].value) {
          if (data.settings[0].value.services) {
            setServices(data.settings[0].value.services);
          }
          if (data.settings[0].value.sectionSettings) {
            setSectionSettings(data.settings[0].value.sectionSettings);
          }
        } else {
          console.warn('Cloud services settings not found, using defaults');
        }
      } catch (error) {
        console.error('Error fetching cloud services settings:', error);
        // Fallback to default settings in case of error
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  return (
    <section id="services" className="section relative py-24" style={{ 
      background: 'linear-gradient(180deg, rgb(var(--bg-color)), rgba(var(--secondary), 0.5))'
    }}>
      {/* Grid pattern for container yard */}
      <div className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(var(--cloud-white), 0.2) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(var(--cloud-white), 0.2) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      ></div>

      <div className="container relative z-10">
        <div className="text-center mb-20">
          <div className="inline-block mb-2 px-4 py-1.5 rounded-full"
            style={{ backgroundColor: 'rgba(var(--primary), 0.1)' }}>
            <span style={{ color: 'rgb(var(--primary))' }} className="text-sm font-semibold tracking-wider">
              {sectionSettings.subtitle}
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold mb-6 dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
            {sectionSettings.title.split(' ').map((word, i, arr) => 
              i === arr.length - 1 ? 
                <span key={i} className="bg-gradient-text">{word}</span> : 
                <span key={i}>{word} </span>
            )}
          </h2>
          <p className="max-w-2xl mx-auto text-lg dark:text-[rgba(var(--cloud-white),0.8)] text-[rgba(var(--deep-sea),0.8)]">
            {sectionSettings.description}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mx-auto max-w-6xl">
          {services.map((service, index) => (
            <Link href={service.path} key={index}>
              <div className="group relative rounded-3xl p-8 cursor-pointer transform transition-all duration-500 hover:scale-[1.02] hover:-translate-y-2 overflow-hidden"
                style={{ 
                  background: `linear-gradient(135deg, ${service.color}10 0%, ${service.gradientTo}05 100%)`,
                  border: `1px solid ${service.color}20`,
                  minHeight: '280px'
                }}>
                
                {/* Animated gradient background */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ 
                    background: `linear-gradient(135deg, ${service.color}15 0%, ${service.gradientTo}10 100%)`,
                  }}>
                </div>
                
                {/* Floating icon with modern styling */}
                <div className="relative z-10 mb-6">
                  <div className="w-20 h-20 rounded-2xl flex items-center justify-center relative overflow-hidden group-hover:scale-110 transition-transform duration-500"
                    style={{ 
                      background: `linear-gradient(135deg, ${service.color}20 0%, ${service.gradientTo}20 100%)`,
                      border: `2px solid ${service.color}30`
                    }}>
                    {/* Icon */}
                    <div className="relative z-10">
                      <Image 
                        src={service.icon} 
                        alt={`${service.title} Icon`} 
                        width={48} 
                        height={48}
                        className="h-12 w-12 object-contain filter drop-shadow-lg"
                        priority
                      />
                    </div>
                  </div>
                </div>
                
                {/* Content area */}
                <div className="relative z-10">
                  {/* Service title with modern typography */}
                  <h3 className="text-2xl font-bold mb-4 leading-tight group-hover:text-opacity-90 transition-all duration-300"
                    style={{ 
                      color: service.color,
                      textShadow: '0 2px 10px rgba(0,0,0,0.1)'
                    }}>
                    {service.title}
                    
                    {/* Modern accent line */}
                    <div className="mt-2 h-1 w-0 group-hover:w-16 transition-all duration-500 rounded-full"
                      style={{ 
                        background: `linear-gradient(90deg, ${service.color}, ${service.gradientTo})`,
                      }}>
                    </div>
                  </h3>
                  
                  {/* Service description */}
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-300">
                    {service.description}
                  </p>
                  
                  {/* Modern CTA indicator */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium opacity-70 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ color: service.color }}>
                      Learn More
                    </span>
                    
                    {/* Arrow indicator */}
                    <div className="w-8 h-8 rounded-full flex items-center justify-center transform group-hover:translate-x-2 transition-transform duration-300"
                      style={{ 
                        background: `linear-gradient(135deg, ${service.color}20, ${service.gradientTo}20)`,
                        border: `1px solid ${service.color}30`
                      }}>
                      <svg 
                        className="w-4 h-4 transform group-hover:scale-110 transition-transform duration-300" 
                        style={{ color: service.color }}
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        
        {/* Domain Checker Banner */}
        <div className="mt-20">
          <DomainCheckerBanner />
        </div>
      </div>
    </section>
  )
}

export default ServicesSection