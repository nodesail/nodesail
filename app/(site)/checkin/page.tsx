'use client';

import { useState, useEffect } from 'react';

interface CheckInService {
  id: string;
  title: string;
  description: string;
  link?: string | null;
  order: number;
}

export default function ServicesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [services, setServices] = useState<CheckInService[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.title = 'Check-in | Nodesail';
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/checkin-services');
      if (!response.ok) throw new Error('Failed to fetch services');
      const data = await response.json();
      setServices(data);
    } catch (error) {
      console.error('Error fetching check-in services:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredServices = services.filter(service => {
    const query = searchQuery.toLowerCase();
    return (
      service.title.toLowerCase().includes(query) ||
      service.description.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen py-8 md:py-16 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6">
            Check-in Services We Have Involved
          </h1>
        </div>

        {/* Search Bar */}
        <div className="mb-8 md:mb-16">
          <input
            type="text"
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 md:px-6 py-3 md:py-4 text-base md:text-lg border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
          />
        </div>

        {/* Services List */}
        <div className="space-y-3 md:space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400">
                Loading services...
              </p>
            </div>
          ) : filteredServices.length > 0 ? (
            filteredServices.map((service) => {
              const ServiceWrapper = service.link ? 'a' : 'div';
              const wrapperProps = service.link
                ? {
                    href: service.link,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    className: 'block py-2 cursor-pointer group',
                  }
                : {
                    className: 'py-2',
                  };

              return (
                <ServiceWrapper
                  key={service.id}
                  id={service.id}
                  {...wrapperProps}
                >
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-xl md:text-2xl lg:text-3xl font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {service.title}
                    </h2>
                    {service.link && (
                      <svg
                        className="h-5 w-5 md:h-6 md:w-6 text-gray-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex-shrink-0 mt-1 transition-colors"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                      </svg>
                    )}
                  </div>
                  <p className="text-base md:text-lg lg:text-xl text-gray-700 dark:text-gray-300 leading-relaxed mt-2 md:mt-3">
                    {service.description}
                  </p>
                </ServiceWrapper>
              );
            })
          ) : (
            <div className="text-center py-12">
              <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400">
                No services found matching "{searchQuery}"
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
