import { useState, useEffect } from 'react';

// Fetch functions
const fetchServerConfigs = async () => {
  const response = await fetch('/api/pricing/server-config?public=true');
  if (!response.ok) throw new Error('Failed to fetch server configs');
  const data = await response.json();
  return Array.isArray(data) ? data.sort((a, b) => a.price - b.price) : [];
};

const fetchOperatingSystems = async () => {
  const response = await fetch('/api/pricing/os?public=true');
  if (!response.ok) throw new Error('Failed to fetch operating systems');
  return response.json();
};

const fetchBillingCycles = async () => {
  const response = await fetch('/api/pricing/billing-cycle?public=true');
  if (!response.ok) throw new Error('Failed to fetch billing cycles');
  const data = await response.json();
  return Array.isArray(data) ? data.sort((a, b) => a.multiplier - b.multiplier) : [];
};

const fetchLocations = async (type: string) => {
  const response = await fetch('/api/locations/all-locations');
  if (!response.ok) throw new Error('Failed to fetch locations');
  const data = await response.json();
  return data[type] || [];
};

const fetchAdditionalOptions = async (optionType: string, serverType: string) => {
  const response = await fetch(`/api/pricing/${optionType}?public=true&serverType=${serverType}`);
  if (!response.ok) throw new Error(`Failed to fetch ${optionType}`);
  const data = await response.json();
  return Array.isArray(data) ? data : [];
};

// Custom hooks using standard fetch
export const useServerConfigs = () => {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchServerConfigs()
      .then(setData)
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, []);

  return { data, isLoading, error };
};

export const useOperatingSystems = () => {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchOperatingSystems()
      .then(setData)
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, []);

  return { data, isLoading, error };
};

export const useBillingCycles = () => {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchBillingCycles()
      .then(setData)
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, []);

  return { data, isLoading, error };
};

export const useLocations = (type: string) => {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchLocations(type)
      .then(setData)
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, [type]);

  return { data, isLoading, error };
};

export const useAdditionalOptions = (optionType: string, serverType: string, enabled: boolean = true) => {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    fetchAdditionalOptions(optionType, serverType)
      .then(setData)
      .catch(setError)
      .finally(() => setIsLoading(false));
  }, [optionType, serverType, enabled]);

  return { data, isLoading, error };
};