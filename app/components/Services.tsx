"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import Image from "next/image";

const services = [
  {
    id: "consulting",
    title: "Consulting",
    description: "Expert advice on cloud-native technologies, architecture design, and DevOps strategies.",
    icon: "/icons/consulting.svg",
    features: [
      "Cloud-native architecture design",
      "DevOps transformation strategy",
      "Infrastructure assessment",
      "Performance optimization",
      "Security best practices",
    ]
  },
  {
    id: "development",
    title: "Development",
    description: "Custom development services for cloud-native applications and DevOps automation tools.",
    icon: "/icons/development.svg",
    features: [
      "Microservices development",
      "Container orchestration",
      "CI/CD pipeline automation",
      "Infrastructure as Code (IaC)",
      "Custom DevOps tooling",
    ]
  },
  {
    id: "training",
    title: "Training",
    description: "Comprehensive training programs for teams to master cloud-native technologies.",
    icon: "/icons/training.svg",
    features: [
      "Kubernetes fundamentals",
      "Docker and containerization",
      "GitOps workflows",
      "Cloud platform expertise",
      "DevSecOps practices",
    ]
  },
  {
    id: "support",
    title: "Support",
    description: "Reliable ongoing support for your cloud infrastructure and DevOps workflows.",
    icon: "/icons/support.svg",
    features: [
      "24/7 monitoring and alerts",
      "Incident response",
      "System maintenance",
      "Security patching",
      "Performance tuning",
    ]
  }
];

export function Services() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Our Services</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Comprehensive cloud-native and DevOps services to help your business innovate faster
            </p>
          </div>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl items-start gap-8">
          <Tabs defaultValue="consulting" className="mx-auto w-full max-w-4xl">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
              {services.map((service) => (
                <TabsTrigger key={service.id} value={service.id} className="flex items-center gap-2">
                  <Image
                    src={service.icon}
                    alt={service.title}
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                  <span className="hidden md:inline">{service.title}</span>
                </TabsTrigger>
              ))}
            </TabsList>
            {services.map((service) => (
              <TabsContent key={service.id} value={service.id} className="mt-6">
                <div className="glass-effect rounded-lg p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <Image
                      src={service.icon}
                      alt={service.title}
                      width={24}
                      height={24}
                      className="h-6 w-6"
                    />
                    <h3 className="text-2xl font-bold">{service.title}</h3>
                  </div>
                  <p className="mb-6 text-muted-foreground">{service.description}</p>
                  <div className="grid gap-4 md:grid-cols-2">
                    {service.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-5 w-5 text-primary"
                        >
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </section>
  );
} 