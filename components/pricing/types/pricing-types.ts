// Pricing Calculator Type Definitions

export type ServerConfig = {
  id: string;
  name: string;
  description?: string;
  cpu: number;
  ram: number;
  storage: number;
  bandwidth: number;
  bandwidthDescription?: string;
  price: number;
  isActive?: boolean;
  isFree?: boolean;
  tierDays?: number;
  storageType?: string;
  alternativeStorage?: number;
  primaryStorageSize?: number;
  defaultStorageSize?: number;
  tags?: string[];
  dataTransferNote?: string;
  storageOptions?: Array<{
    type: string;
    size: number;
    price: number;
  }>;
  locationPriceMultiplier?: number;
  locationId?: string | string[];
  locationPrice?: string | number[];
  selectedLocations?: Array<{
    id: string;
    name: string;
    price: number;
  }>;
};

export type AdditionalStorageOption = {
  id: string;
  size: number;
  type: 'SSD' | 'NVMe';
  price: number;
  serverType?: string;
};

export type OSVersion = {
  id: string;
  version: string;
  osId: string;
  isActive: boolean;
  price?: number;
};

export type OperatingSystem = {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  price: number;
  isActive?: boolean;
  versions: OSVersion[];
};

export type ControlPanel = {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  price: number;
  isActive?: boolean;
  versions?: {
    id: string;
    version: string;
    price: number;
    isActive?: boolean;
  }[];
};

export type Application = {
  id: string;
  name: string;
  description?: string;
  category: string;
  logo?: string;
  price: number;
  isActive?: boolean;
};

export type BillingCycle = {
  id: string;
  name: string;
  multiplier: number;
  discount: number;
};

export type ServerLocation = {
  id: string;
  name: string;
  description: string;
  city?: string;
  region?: string;
  flag?: string;
  price: number;
  priceMultiplier?: number;
};

export type DedicatedServerConfig = {
  id: string;
  name: string;
  description?: string;
  cpu: number;
  ram: number;
  storage: number;
  bandwidth: number;
  bandwidthDescription?: string;
  price: number;
  isActive?: boolean;
  port?: string;
  gpu?: GPUOption;
  supportedGPUs?: GPUOption[];
  cpuModel?: string;
  ramType?: string;
  maxRam?: number;
  maxBandwidth?: number;
  baseRam?: number;
  selectedRam?: RAMOption;
  supportedRAM?: RAMOption[];
  baseStorage?: number;
  selectedStorage?: number;
  selectedStorageType?: string;
  supportedStorage?: number[];
  storageConfigs?: StorageOption[];
  StorageConfig?: StorageOption[];
  selectedStorageOptions?: StorageOption[];
  dataTransferNote?: string;
  locationPriceMultiplier?: number;
  bandwidthOptions?: {
    id: string;
    amount: number;
    customPrice?: number;
  }[];
};

export type StorageServerConfig = {
  id: string;
  name: string;
  description?: string;
  cpu: number;
  ram: number;
  storage: number;
  bandwidth: number;
  bandwidthDescription?: string;
  port?: string;
  price: number;
  isActive?: boolean;
  dataTransferNote?: string;
  locationPriceMultiplier?: number;
  storageType?: string;
  capacityType?: string;
  storageDescription?: string;
};

export type AdditionalBandwidthOption = {
  id: string;
  amount: number;
  price: number;
  serverType?: string;
};

export type AdditionalIPv4Option = {
  id: string;
  quantity: number;
  price: number;
  serverType?: string;
};

export type BackupSpaceOption = {
  id: string;
  size: number;
  price: number;
  serverType?: string;
};

export type KVMOption = {
  id: string;
  name: string;
  description?: string;
  price: number;
  serverType?: string;
};

export type GPUOption = 'None' | 'NVIDIA RTX 4060' | 'NVIDIA RTX 4070' | 'NVIDIA RTX 4080' | 'NVIDIA RTX 4090' | 'AMD Radeon RX 6800 XT' | 'AMD Radeon RX 7900 XTX' | 'Nvidia Tesla A2 16GB';

export type RAMOption = 32 | 64 | 128 | 256 | 512 | 768;

export type StorageOption = {
  id: string;
  size: number;
  type: 'SSD' | 'NVMe' | 'HDD';
  price: number;
  isActive?: boolean;
  isSelected?: boolean;
};

export interface ApiServerLocation {
  id: string;
  name: string;
  city?: string;
  region?: string;
  code?: string;
  description?: string;
  pricingType?: 'free' | 'paid';
  pricingPeriod?: 'one-time' | 'monthly';
  price: number;
  priceMultiplier?: number;
  isActive?: boolean;
  isDefault?: boolean;
  serverType?: string;
  flag?: string;
}

export interface DraggablePlanDisplayProps {
  serverTypeTab: string;
  selectedConfig: any;
  selectedDedicatedConfig: any;
  selectedBareMetalConfig: any;
  selectedStorageConfig: any;
  selectedObjectStorageConfig: any;
  customStorageEnabled: boolean;
  customStorageSize: number;
  selectedBillingCycle: any;
  formatPrice: (price: number) => string;
  calculateTotalPrice: () => any;
  onClose: () => void;
}