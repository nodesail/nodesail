"use client";

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useCurrency } from '@/lib/contexts/CurrencyContext';
import * as Icons from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface StackSelection {
  applicationType: string;
  frontend: string[];
  backend: string[];
  database: string[];
  orchestration: string[];
  cicd: string[];
}

export default function CustomWebAppOrder() {
  const { data: session, status } = useSession();
  const { currency, formatPrice, convertPrice } = useCurrency();
  
  const [stackSelection, setStackSelection] = useState<StackSelection>({
    applicationType: '',
    frontend: [],
    backend: [],
    database: [],
    orchestration: [],
    cicd: []
  });
  
  const [projectDetails, setProjectDetails] = useState({
    projectName: '',
    description: '',
    budget: '',
    timeline: '',
    additionalNotes: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-resize textarea
  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target;
    setProjectDetails(prev => ({ ...prev, description: textarea.value }));
    
    // Auto-resize
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  };

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target;
    setProjectDetails(prev => ({ ...prev, additionalNotes: textarea.value }));
    
    // Auto-resize
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  };

  // Calculate 70% pre-order amount
  const calculatePreOrderAmount = () => {
    const budgetStr = projectDetails.budget.replace(/[^0-9.]/g, '');
    const budgetNum = parseFloat(budgetStr);
    if (isNaN(budgetNum) || budgetNum <= 0) return null;
    
    // Calculate 70% of the budget
    const preOrderUSD = budgetNum * 0.7;
    
    // Convert to selected currency
    const preOrderConverted = convertPrice(preOrderUSD);
    
    return {
      amount: preOrderConverted,
      formatted: formatPrice(preOrderUSD)
    };
  };

  const preOrderAmount = calculatePreOrderAmount();

  const applicationTypes = [
    { id: 'static', name: 'Static Web Page', icon: 'FileText' },
    { id: 'saas', name: 'Dynamic SaaS', icon: 'Cloud' },
    { id: 'custom', name: 'Custom', icon: 'Sparkles' }
  ];

  const techStack = {
    frontend: [
      { id: 'react', name: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg' },
      { id: 'nextjs', name: 'Next.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg' },
      { id: 'vue', name: 'Vue', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vuejs/vuejs-original.svg' },
      { id: 'vite', name: 'Vite', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vite/vite-original.svg' },
      { id: 'html', name: 'HTML/CSS', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg' }
    ],
    backend: [
      { id: 'next', name: 'Next.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg' },
      { id: 'express', name: 'Express', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.svg' },
      { id: 'python', name: 'Python', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg' },
      { id: 'php', name: 'PHP', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg' },
      { id: 'go', name: 'Go', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original.svg' }
    ],
    database: [
      { id: 'postgresql', name: 'PostgreSQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg' },
      { id: 'mysql', name: 'MySQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg' },
      { id: 'mongodb', name: 'MongoDB', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg' },
      { id: 'redis', name: 'Redis', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/redis/redis-original.svg' },
      { id: 'elasticsearch', name: 'Elastic', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/elasticsearch/elasticsearch-original.svg' },
      { id: 'sqlite', name: 'SQLite', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/sqlite/sqlite-original.svg' }
    ],
    orchestration: [
      { id: 'docker', name: 'Docker', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg' },
      { id: 'swarm', name: 'Docker Swarm', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg' },
      { id: 'kubernetes', name: 'Kubernetes', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/kubernetes/kubernetes-original.svg' },
      { id: 'ansible', name: 'Ansible', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/ansible/ansible-original.svg' }
    ],
    cicd: [
      { id: 'github', name: 'GitHub', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg' },
      { id: 'gitlab', name: 'GitLab', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/gitlab/gitlab-original.svg' },
      { id: 'jenkins', name: 'Jenkins', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/jenkins/jenkins-original.svg' },
      { id: 'argocd', name: 'ArgoCD', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/argocd/argocd-original.svg' },
      { id: 'circle', name: 'Circle', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/circleci/circleci-plain.svg' }
    ]
  };

  const toggleSelection = (category: keyof StackSelection, value: string) => {
    if (category === 'applicationType') {
      setStackSelection(prev => ({ ...prev, applicationType: value }));
    } else {
      setStackSelection(prev => ({
        ...prev,
        [category]: prev[category].includes(value)
          ? prev[category].filter(item => item !== value)
          : [...prev[category], value]
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!session) {
      alert("Please sign in to submit your request");
      window.location.href = '/auth/login?callbackUrl=/dashboard';
      return;
    }
    
    if (!stackSelection.applicationType || !projectDetails.projectName || !projectDetails.description) {
      alert("Please complete all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/custom-app-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: session?.user?.name || '',
          email: session?.user?.email || '',
          applicationType: stackSelection.applicationType,
          projectName: projectDetails.projectName,
          description: projectDetails.description,
          budget: projectDetails.budget,
          timeline: projectDetails.timeline,
          selectedFeatures: [
            ...stackSelection.frontend,
            ...stackSelection.backend,
            ...stackSelection.database,
            ...stackSelection.orchestration,
            ...stackSelection.cicd
          ],
          additionalNotes: `Stack: Frontend: ${stackSelection.frontend.join(', ')}, Backend: ${stackSelection.backend.join(', ')}, Database: ${stackSelection.database.join(', ')}, Orchestration: ${stackSelection.orchestration.join(', ')}, CI/CD: ${stackSelection.cicd.join(', ')}. ${projectDetails.additionalNotes}`
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Show success notification
        alert("✅ Success! Your custom application service has been created and is now available in your dashboard.");
        
        // Redirect to dashboard
        window.location.href = '/dashboard';
      } else {
        throw new Error('Failed to submit request');
      }
    } catch (error) {
      alert("Submission failed. Please try again or contact support.");
      setIsSubmitting(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'rgb(var(--bg-color))' }}>
      {/* Coordinate grid background */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(var(--cloud-white), 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(var(--cloud-white), 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      ></div>
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Application <span className="bg-gradient-text" style={{
              background: 'linear-gradient(90deg, rgb(var(--primary)), rgb(34, 197, 94))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block',
              filter: 'drop-shadow(0 0 8px rgba(var(--primary), 0.15))'
            }}>Stack Builder</span>
          </h1>
          <p className="text-sm dark:text-[rgba(var(--cloud-white),0.7)] text-[rgba(var(--deep-sea),0.7)]">
            Build your custom application stack
          </p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Column - Stack Selection */}
            <div className="space-y-4">
              {/* Application Type */}
              <Card className="border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Icons.Layers className="h-4 w-4" />
                    Application Type *
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-3">
                    {applicationTypes.map(type => {
                      const isSelected = stackSelection.applicationType === type.id;
                      const IconComponent = Icons[type.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => toggleSelection('applicationType', type.id)}
                          className={`p-4 rounded-lg border-2 transition-all text-center ${
                            isSelected 
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                              : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                          }`}
                        >
                          <div className="flex justify-center mb-2">
                            <IconComponent className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div className="text-xs font-medium dark:text-white">{type.name}</div>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Tech Stack Table */}
              <Card className="border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Icons.Code2 className="h-4 w-4" />
                    Technology Stack
                  </CardTitle>
                  <CardDescription className="text-xs">Optional - Select multiple options</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Frontend */}
                    <div>
                      <Label className="text-xs font-semibold mb-2 flex items-center gap-1">
                        <Icons.Layout className="h-3 w-3" />
                        Frontend
                      </Label>
                      <div className="grid grid-cols-5 gap-1.5">
                        {techStack.frontend.map(tech => {
                          const isSelected = stackSelection.frontend.includes(tech.id);
                          return (
                            <button
                              key={tech.id}
                              type="button"
                              onClick={() => toggleSelection('frontend', tech.id)}
                              className={`p-2 rounded border transition-all text-center ${
                                isSelected 
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                              }`}
                              title={tech.name}
                            >
                              <img src={tech.icon} alt={tech.name} className="w-6 h-6 mx-auto mb-1" />
                              <div className="text-[10px] font-medium dark:text-white truncate">{tech.name}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Backend */}
                    <div>
                      <Label className="text-xs font-semibold mb-2 flex items-center gap-1">
                        <Icons.Server className="h-3 w-3" />
                        Backend
                      </Label>
                      <div className="grid grid-cols-5 gap-1.5">
                        {techStack.backend.map(tech => {
                          const isSelected = stackSelection.backend.includes(tech.id);
                          return (
                            <button
                              key={tech.id}
                              type="button"
                              onClick={() => toggleSelection('backend', tech.id)}
                              className={`p-2 rounded border transition-all text-center ${
                                isSelected 
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                              }`}
                              title={tech.name}
                            >
                              <img src={tech.icon} alt={tech.name} className="w-6 h-6 mx-auto mb-1" />
                              <div className="text-[10px] font-medium dark:text-white truncate">{tech.name}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Database */}
                    <div>
                      <Label className="text-xs font-semibold mb-2 flex items-center gap-1">
                        <Icons.Database className="h-3 w-3" />
                        Database
                      </Label>
                      <div className="grid grid-cols-6 gap-1.5">
                        {techStack.database.map(tech => {
                          const isSelected = stackSelection.database.includes(tech.id);
                          return (
                            <button
                              key={tech.id}
                              type="button"
                              onClick={() => toggleSelection('database', tech.id)}
                              className={`p-2 rounded border transition-all text-center ${
                                isSelected 
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                              }`}
                              title={tech.name}
                            >
                              <img src={tech.icon} alt={tech.name} className="w-6 h-6 mx-auto mb-1" />
                              <div className="text-[10px] font-medium dark:text-white truncate">{tech.name}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Infrastructure */}
              <Card className="border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Icons.Box className="h-4 w-4" />
                    Infrastructure
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Orchestration */}
                    <div>
                      <Label className="text-xs font-semibold mb-2 flex items-center gap-1">
                        <Icons.Container className="h-3 w-3" />
                        Orchestration
                      </Label>
                      <div className="grid grid-cols-4 gap-2">
                        {techStack.orchestration.map(tech => {
                          const isSelected = stackSelection.orchestration.includes(tech.id);
                          return (
                            <button
                              key={tech.id}
                              type="button"
                              onClick={() => toggleSelection('orchestration', tech.id)}
                              className={`p-2 rounded border transition-all text-center ${
                                isSelected 
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                              }`}
                            >
                              <img src={tech.icon} alt={tech.name} className="w-8 h-8 mx-auto mb-1" />
                              <div className="text-[10px] font-medium dark:text-white">{tech.name}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* CI/CD */}
                    <div>
                      <Label className="text-xs font-semibold mb-2 flex items-center gap-1">
                        <Icons.GitBranch className="h-3 w-3" />
                        CI/CD Pipeline
                      </Label>
                      <div className="grid grid-cols-5 gap-2">
                        {techStack.cicd.map(tech => {
                          const isSelected = stackSelection.cicd.includes(tech.id);
                          return (
                            <button
                              key={tech.id}
                              type="button"
                              onClick={() => toggleSelection('cicd', tech.id)}
                              className={`p-2 rounded border transition-all text-center ${
                                isSelected 
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                  : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                              }`}
                            >
                              <img src={tech.icon} alt={tech.name} className="w-8 h-8 mx-auto mb-1" />
                              <div className="text-[10px] font-medium dark:text-white">{tech.name}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Project Details */}
            <div className="space-y-4">
              <Card className="border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Icons.FileText className="h-4 w-4" />
                    Project Details *
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="projectName" className="text-xs">Project Name *</Label>
                    <Input
                      id="projectName"
                      value={projectDetails.projectName}
                      onChange={(e) => setProjectDetails(prev => ({ ...prev, projectName: e.target.value }))}
                      placeholder="My Awesome Project"
                      required
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description" className="text-xs font-semibold">Description *</Label>
                    <Textarea
                      id="description"
                      value={projectDetails.description}
                      onChange={handleDescriptionChange}
                      rows={12}
                      placeholder="Describe your project goals and key features..."
                      required
                      className="mt-1 resize-none overflow-hidden bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 rounded-lg p-4 text-sm leading-relaxed transition-all"
                      style={{ minHeight: '300px' }}
                    />
                  </div>

                  <div>
                    <Label htmlFor="timeline" className="text-xs">Timeline</Label>
                    <Input
                      id="timeline"
                      value={projectDetails.timeline}
                      onChange={(e) => setProjectDetails(prev => ({ ...prev, timeline: e.target.value }))}
                      placeholder="3-6 months"
                      className="mt-1"
                    />
                  </div>

                  {/* Budget & Pre-order - Redesigned */}
                  <div className="space-y-3">
                    <Label className="text-xs font-semibold">Budget & Pre-order Amount</Label>
                    
                    {/* Budget Input with Icon */}
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <Icons.DollarSign className="h-4 w-4" />
                      </div>
                      <Input
                        id="budget"
                        type="number"
                        value={projectDetails.budget}
                        onChange={(e) => setProjectDetails(prev => ({ ...prev, budget: e.target.value }))}
                        placeholder="Enter budget amount"
                        className="pl-9 text-sm"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 dark:text-gray-400">
                        USD
                      </div>
                    </div>
                    
                    {/* Pre-order Amount Display */}
                    {preOrderAmount ? (
                      <div className="relative overflow-hidden rounded-lg border-2 border-green-500/30 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4">
                        {/* Decorative background pattern */}
                        <div className="absolute inset-0 opacity-5">
                          <div className="absolute inset-0" style={{
                            backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
                            backgroundSize: '20px 20px'
                          }}></div>
                        </div>
                        
                        <div className="relative flex items-center justify-between gap-4">
                          {/* Left: All text content */}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Icons.CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                              <span className="text-sm font-semibold text-green-700 dark:text-green-300">
                                70% Pre-order Required
                              </span>
                            </div>
                            <p className="text-xs text-green-600/80 dark:text-green-400/80">
                              To be paid before project starts
                            </p>
                            <a 
                              href="/pre-order-policy" 
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-green-700 dark:text-green-300 hover:text-green-800 dark:hover:text-green-200 underline underline-offset-2 transition-colors mt-1"
                            >
                              <Icons.FileText className="h-3 w-3" />
                              View Pre-order Policy
                            </a>
                          </div>
                          
                          {/* Right: Exact amount */}
                          <div className="text-right">
                            <div className="text-3xl font-bold text-green-700 dark:text-green-300 whitespace-nowrap">
                              {preOrderAmount.formatted}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 p-4 text-center">
                        <Icons.Calculator className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Enter budget to see pre-order amount
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="additionalNotes" className="text-xs font-semibold">Additional Notes</Label>
                    <Textarea
                      id="additionalNotes"
                      value={projectDetails.additionalNotes}
                      onChange={handleNotesChange}
                      rows={3}
                      placeholder="Any other requirements..."
                      className="mt-1 resize-none overflow-hidden bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 rounded-lg p-4 text-sm leading-relaxed transition-all"
                      style={{ minHeight: '90px' }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Selected Stack Summary */}
              {(stackSelection.frontend.length > 0 || stackSelection.backend.length > 0 || 
                stackSelection.database.length > 0 || stackSelection.orchestration.length > 0 || 
                stackSelection.cicd.length > 0) && (
                <Card className="border border-[rgba(var(--primary),0.15)] bg-[rgba(var(--bg-color),0.5)] backdrop-blur-sm shadow-xl">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Icons.Package className="h-4 w-4" />
                      Selected Stack
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-xs">
                      {stackSelection.frontend.length > 0 && (
                        <div className="flex gap-2">
                          <span className="font-semibold text-gray-600 dark:text-gray-400 min-w-[70px]">Frontend:</span>
                          <span className="text-blue-600 dark:text-blue-400">{stackSelection.frontend.join(', ')}</span>
                        </div>
                      )}
                      {stackSelection.backend.length > 0 && (
                        <div className="flex gap-2">
                          <span className="font-semibold text-gray-600 dark:text-gray-400 min-w-[70px]">Backend:</span>
                          <span className="text-blue-600 dark:text-blue-400">{stackSelection.backend.join(', ')}</span>
                        </div>
                      )}
                      {stackSelection.database.length > 0 && (
                        <div className="flex gap-2">
                          <span className="font-semibold text-gray-600 dark:text-gray-400 min-w-[70px]">Database:</span>
                          <span className="text-blue-600 dark:text-blue-400">{stackSelection.database.join(', ')}</span>
                        </div>
                      )}
                      {stackSelection.orchestration.length > 0 && (
                        <div className="flex gap-2">
                          <span className="font-semibold text-gray-600 dark:text-gray-400 min-w-[70px]">Orchestration:</span>
                          <span className="text-blue-600 dark:text-blue-400">{stackSelection.orchestration.join(', ')}</span>
                        </div>
                      )}
                      {stackSelection.cicd.length > 0 && (
                        <div className="flex gap-2">
                          <span className="font-semibold text-gray-600 dark:text-gray-400 min-w-[70px]">CI/CD:</span>
                          <span className="text-blue-600 dark:text-blue-400">{stackSelection.cicd.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Submit Button */}
              <div className="space-y-2">
                <Button
                  type="submit"
                  disabled={isSubmitting || !session}
                  className="w-full font-bold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: 'rgb(var(--primary))',
                    color: 'white',
                    borderWidth: '2px',
                    borderColor: 'rgba(var(--primary), 0.8)'
                  }}
                  size="default"
                >
                  {isSubmitting ? (
                    <>
                      <Icons.Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing Order...
                    </>
                  ) : (
                    <>
                      <Icons.ShoppingCart className="h-4 w-4 mr-2" />
                      Place Order
                    </>
                  )}
                </Button>
                
                {!session && (
                  <div className="flex items-center justify-center gap-2 text-xs text-yellow-600 dark:text-yellow-400">
                    <Icons.Lock className="h-3 w-3" />
                    <span>Please <a href="/auth/login?callbackUrl=/dashboard" className="underline font-semibold hover:text-yellow-700">login</a> to place order</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
