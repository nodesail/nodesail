import jsPDF from 'jspdf';
import { toast } from '@/components/ui/use-toast';

// Interface for configuration data
interface ConfigurationData {
  configId: string;
  configDate: string;
  userDetails?: {
    name: string;
    email: string;
  };
  serverType?: string;
  serverName?: string;
  serverSpecs?: {
    cpu?: string;
    ram?: string;
    storage?: string;
    bandwidth?: string;
    additionalStorage?: string;
  };
  baseServerDetails?: {
    name: string;
    price: number;
    currency?: string;
  };
  location?: string;
  locationDetails?: {
    name: string;
    price: number;
    currency?: string;
    city?: string;
  };
  operatingSystem?: string;
  operatingSystemDetails?: {
    name: string;
    version?: string;
    price: number;
    currency?: string;
  };
  controlPanel?: string;
  controlPanelDetails?: {
    name: string;
    version?: string;
    price: number;
    currency?: string;
  };
  applications?: string;
  applicationsDetails?: {
    name: string;
    price: number;
    currency?: string;
  }[];
  additionalServices?: {
    storage?: string;
    ipv4?: string;
    bandwidth?: string;
    backups?: string;
    managedSupport?: string;
    ssl?: string;
    kvm?: string;
    sslDetails?: {
      name: string;
      variant?: string;
      price: number;
      currency?: string;
    };
    storageDetails?: {
      name: string;
      price: number;
      currency?: string;
    };
    ipv4Details?: {
      name: string;
      price: number;
      currency?: string;
    };
    bandwidthDetails?: {
      name: string;
      price: number;
      currency?: string;
    };
    backupsDetails?: {
      name: string;
      price: number;
      currency?: string;
    };
    managedSupportDetails?: {
      name: string;
      variant?: string;
      price: number;
      currency?: string;
    };
    kvmDetails?: {
      name: string;
      price: number;
      currency?: string;
    };
  };
  upgrades?: {
    ram?: string;
    gpu?: string;
    storage?: string;
    extendedStorage?: string;
    ramDetails?: {
      name: string;
      price: number;
      currency?: string;
    };
    gpuDetails?: {
      name: string;
      price: number;
      currency?: string;
    };
    storageDetails?: {
      name: string;
      price: number;
      currency?: string;
    };
    extendedStorageDetails?: {
      name: string;
      price: number;
      currency?: string;
    };
  };
  pricing?: {
    basePrice?: number;
    totalPrice?: number;
    currency?: string;
    baseMonthly?: number;
    discount?: number;
    discountPercentage?: number;
    total?: number;
    allBillingCycles?: {
      monthly: {
        price: number;
        discount: number;
        discountPercentage: number;
      };
      quarterly: {
        price: number;
        discount: number;
        discountPercentage: number;
      };
      halfYearly: {
        price: number;
        discount: number;
        discountPercentage: number;
      };
      yearly: {
        price: number;
        discount: number;
        discountPercentage: number;
      };
    };
  };
  billingCycle?: string;
  selectedCurrency?: string;
}

// Validation function to ensure all required data is present
const validateConfigurationData = (data: ConfigurationData): { isValid: boolean; missingFields: string[] } => {
  const missingFields: string[] = [];
  
  // Required fields validation
  if (!data.configId) missingFields.push('Invoice ID');
  if (!data.configDate) missingFields.push('Configuration Date');
  if (!data.serverType) missingFields.push('Server Type');
  if (!data.serverName) missingFields.push('Server Model');
  if (!data.location) missingFields.push('Location');
  
  // Server specs validation (skip for object-storage as it has different structure)
  if (data.serverType !== 'object-storage') {
    if (!data.serverSpecs?.cpu) missingFields.push('CPU');
    if (!data.serverSpecs?.ram) missingFields.push('RAM');
    if (!data.serverSpecs?.storage) missingFields.push('Storage');
    if (!data.serverSpecs?.bandwidth) missingFields.push('Bandwidth');
    
    // Software validation (only for non-object-storage servers)
    if (!data.operatingSystem) missingFields.push('Operating System');
  }
  
  return {
    isValid: missingFields.length === 0,
    missingFields
  };
};

// Helper function to safely get value or return 'Not Selected'
const getValue = (value: string | undefined | null): string => {
  if (!value || value === 'None' || value === 'No' || value === '') {
    return 'Not Selected';
  }
  return value;
};

// Helper function to get currency symbol
const getCurrencySymbol = (currency?: string): string => {
  // Always return USD symbol regardless of input currency
  return '$';
};

// Helper function to format price display
const formatPrice = (price?: number, currency?: string): string => {
  if (price === undefined || price === null) return '';
  if (price === 0) return 'Free';
  
  // Always use $ symbol regardless of input currency
  return `$${price.toFixed(2)}`;
};

// Main PDF generation function
export const downloadConfigurationPDF = async (configData: ConfigurationData, userRole?: string): Promise<void> => {
  try {
    // Validate data before generation
    const validation = validateConfigurationData(configData);
    
    if (!validation.isValid) {
      toast({
        title: "Incomplete Configuration Data",
        description: `Missing required fields: ${validation.missingFields.join(', ')}`,
        variant: "destructive"
      });
      return;
    }

    // Create new PDF document
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 20;
    const lineHeight = 7;
    const sectionSpacing = 15;
    
    // Helper function to add text with automatic page break
    const addText = (text: string, x: number, y: number, options?: any) => {
      if (y > pageHeight - 20) {
        doc.addPage();
        y = 20;
      }
      doc.text(text, x, y, options);
      return y;
    };
    
    // Helper function to add section header
    const addSectionHeader = (title: string, y: number) => {
      // Check if we need a new page for this section header
      if (y > pageHeight - 40) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(41, 128, 185); // Different blue shade (#2980b9) - distinct from logo
      doc.text(title, 20, y);
      doc.setTextColor(0, 0, 0); // Reset to black
      return y + 10;
    };
    
    // Helper function to create configuration table
    const addConfigTable = (items: Array<{label: string, value: string}>, y: number) => {
      // Check if we need a new page
      if (y > pageHeight - 60) {
        doc.addPage();
        y = 20;
      }
      
      const tableStartX = 30;
      const tableWidth = pageWidth - 60;
      const col1Width = tableWidth * 0.35; // 35% for label
      const col2Width = tableWidth * 0.65; // 65% for value
      const rowHeight = 9;
      
      // Draw table with borders
      items.forEach((item, index) => {
        // Check for page break
        if (y > pageHeight - 20) {
          doc.addPage();
          y = 20;
        }
        
        // Alternate row background
        if (index % 2 === 1) {
          doc.setFillColor(248, 249, 250);
          doc.rect(tableStartX, y, tableWidth, rowHeight, 'F');
        }
        
        // Draw borders
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.3);
        doc.line(tableStartX, y, tableStartX, y + rowHeight); // Left
        doc.line(tableStartX + tableWidth, y, tableStartX + tableWidth, y + rowHeight); // Right
        doc.line(tableStartX + col1Width, y, tableStartX + col1Width, y + rowHeight); // Middle
        
        // Label
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(60, 60, 60);
        doc.text(item.label, tableStartX + 5, y + 6);
        
        // Value
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(40, 40, 40);
        doc.text(item.value, tableStartX + col1Width + 5, y + 6);
        
        y += rowHeight;
        
        // Bottom border
        doc.setDrawColor(220, 220, 220);
        doc.line(tableStartX, y, tableStartX + tableWidth, y);
      });
      
      return y;
    };
    
    // Helper function to add field with consistent styling
    const addField = (label: string, value: string, y: number) => {
      // Check if we need a new page for this field
      if (y > pageHeight - 30) {
        doc.addPage();
        y = 20;
      }
      
      // Set consistent font for label
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      
      // Validate label before rendering
      const labelText = label && typeof label === 'string' ? label.trim() : 'Unknown';
      if (labelText) {
        doc.text(`${labelText}:`, 25, y);
      }
      
      // Set consistent font for value
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      
      // Validate value before rendering
      const displayValue = getValue(value);
      if (displayValue && typeof displayValue === 'string' && displayValue.trim() !== '') {
        doc.text(displayValue, 80, y);
      }
      
      return y + lineHeight;
    };
    
    // Helper function to add field with pricing and text wrapping
    const addFieldWithPrice = (label: string, value: string, price?: number, currency?: string, y?: number) => {
      let currentY = y || yPosition;
      
      // Check if we need a new page for this field
      if (currentY > pageHeight - 30) {
        doc.addPage();
        currentY = 20;
      }
      
      // Set consistent font for label
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      
      // Validate label before rendering
      const labelText = label && typeof label === 'string' ? label.trim() : 'Unknown';
      if (labelText) {
        doc.text(`${labelText}:`, 25, currentY);
      }
      
      // Set consistent font for value
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      
      // Clean hyphens from value text
      let cleanValue = getValue(value);
      if (cleanValue && typeof cleanValue === 'string') {
        cleanValue = cleanValue.replace(/\s*-\s*/g, ' ');
      }
      
      // Create display value without price first
      let displayValue = cleanValue;
      
      // Validate displayValue before text processing
      if (!displayValue || typeof displayValue !== 'string') {
        displayValue = 'Not Available';
      }
      
      // Format price text separately to avoid font issues
      let priceText = '';
      if (price !== undefined) {
        priceText = ` - ${formatPrice(price, 'USD')}`;
      }
      
      // Combine for total text length calculation
      const totalText = displayValue + priceText;
      
      // Handle text wrapping for long content
      const maxWidth = pageWidth - 90; // Leave margin for label and right edge
      const textLines = doc.splitTextToSize(totalText, maxWidth);
      
      // If text will wrap to multiple lines, render as wrapped text
      if (textLines.length > 1) {
        
        // Check if all lines will fit on current page
        if (currentY + (textLines.length * lineHeight) > pageHeight - 20) {
          doc.addPage();
          currentY = 20;
        }
        
        // Render each line with validation and consistent font settings
        for (let i = 0; i < textLines.length; i++) {
          if (currentY > pageHeight - 20) {
            doc.addPage();
            currentY = 20;
          }
          
          // Reset font settings before rendering each line to ensure consistency
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          
          // Validate text content before rendering
          const textContent = textLines[i];
          if (textContent && typeof textContent === 'string' && textContent.trim() !== '') {
            doc.text(textContent, 80, currentY);
          }
          
          if (i < textLines.length - 1) {
            currentY += lineHeight;
          }
        }
      } else {
        // For single line text, render value and price separately
        // First render the value part
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text(displayValue, 80, currentY);
        
        // Then add price with consistent font settings
        if (price !== undefined) {
          // Calculate the width of the value text to position the price correctly
          const valueWidth = doc.getTextWidth(displayValue);
          
          // Reset font settings before rendering price to ensure consistency
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          
          // Render the price text
          doc.text(priceText, 80 + valueWidth, currentY);
        }
      }
      
      return currentY + lineHeight;
    };

    // Add SVG logo converted to canvas and then to PNG
    const addLogo = (): Promise<void> => {
      return new Promise((resolve) => {
        try {
          // Calculate logo dimensions maintaining aspect ratio
          const logoWidth = 60;
          const logoHeight = 6;
          
          // Create SVG content with proper styling
          const svgContent = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 708.07 79.81" width="${logoWidth * 4}" height="${logoHeight * 4}">
              <path fill="#1d63ed" d="m67.47,79.8v-41.89c0-9.11-4.64-13.59-13.91-13.59h-26.7v55.48H0V.01h54.2C80.42.01,94.17,13.92,94.17,38.06v41.73h-26.7Z"/>
              <path fill="#1d63ed" d="m148.03,79.8c-24.43,0-42.23-16.08-42.23-39.89S123.6,0,148.03,0h11.54c24.31,0,42.11,16.08,42.11,39.89s-17.8,39.89-42.11,39.89h-11.54Zm13.01-20.62c11.17,0,19.27-7.86,19.27-19.27s-8.1-19.4-19.27-19.4h-14.48c-11.17,0-19.4,7.86-19.4,19.4s8.1,19.27,19.4,19.27h14.48Z"/>
              <path fill="#1d63ed" d="m213.24,79.8V.01h45.91c24.3,0,42.1,16.08,42.1,39.9s-17.8,39.9-42.1,39.9h-45.91Zm47.38-20.62c11.17,0,19.15-7.86,19.15-19.27s-7.98-19.4-19.15-19.4h-25.9v38.67h25.9Z"/>
              <polygon fill="#1d63ed" points="389.63 20.5 389.63 .01 312.91 0 312.91 79.8 389.63 79.8 389.63 59.17 334.4 59.17 334.4 48.14 378.14 48.14 378.14 31.18 334.4 31.18 334.4 20.51 389.63 20.5"/>
              <path fill="#1d63ed" d="m401.3,79.8v-21.08h58.07c2.98,0,5.12-1.89,5.12-5.21s-2.14-5.33-5.12-5.33h-32.45c-14.9,0-25.62-9.81-25.62-24.02S412.02.01,426.92.01h60.59s0,21.07,0,21.07h-58.9c-3.04,0-5.11,1.82-5.11,5.21s2.07,5.33,5.11,5.33h33.33c14.92,0,25.55,9.85,25.55,23.96s-10.63,24.21-25.55,24.21h-60.64Z"/>
              <path fill="#1d63ed" d="m604.73,79.81V.02h21.48v79.79h-21.48Z"/>
              <path fill="#1d63ed" d="m637.86,79.81V.02h21.6v59.17h48.61v20.62h-70.22Z"/>
              <polygon fill="#1d63ed" points="548.97 0 548.86 .04 531.56 .04 531.56 .04 487.51 79.81 511.21 79.81 540.53 25.49 554.05 50.47 563.13 67.54 569.76 79.81 593.08 79.81 548.97 0"/>
            </svg>
          `;
          
          // Create canvas element to convert SVG to PNG
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          if (!ctx) {
            console.warn('Canvas context not available, continuing without logo');
            resolve();
            return;
          }
          
          // Set canvas dimensions for high quality
          const scale = 4;
          canvas.width = logoWidth * scale;
          canvas.height = logoHeight * scale;
          
          // Create image from SVG using data URL
          const img = new Image();
          img.onload = () => {
            try {
              // Set white background
              ctx.fillStyle = 'white';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              
              // Draw the SVG image
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              
              // Convert canvas to PNG data URL
              const pngDataUrl = canvas.toDataURL('image/png', 1.0);
              
              // Add to PDF (moved more to the left for better alignment)
              doc.addImage(pngDataUrl, 'PNG', 10, 8, logoWidth, logoHeight);
              
              // Add company address below logo - aligned vertically at same X position
              const contactStartX = 15; // Same X position for all contact info - moved right
              doc.setFontSize(9);
              doc.setFont('helvetica', 'normal');
              doc.setTextColor(80, 80, 80);
              doc.text('Old Satkhira Road, Khulna, KH 9253, Bangladesh', contactStartX, 20);
              doc.text('Email: support@nodesail.com', contactStartX, 25);
              doc.text('Phone: +880 1941-969139', contactStartX, 30);
              
              resolve();
            } catch (error) {
              console.error('Error converting SVG to PNG:', error);
              resolve(); // Continue without logo
            }
          };
          
          img.onerror = () => {
            console.warn('Failed to load SVG logo, continuing without logo');
            resolve(); // Continue without logo
          };
          
          // Convert SVG to data URL
          const svgDataUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgContent)));
          img.src = svgDataUrl;
          
        } catch (error) {
          console.error('Error adding logo:', error);
          resolve(); // Continue without logo
        }
      });
    };
     
     // Wait for logo to be added
     await addLogo();
    
    // Adjust yPosition to start after logo and address area to prevent overlap - increased top margin
    yPosition = 55; // More padding before title
    
    // Header with SERVER CONFIGURATION - center aligned
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(41, 128, 185); // Different blue shade (#2980b9) - distinct from logo
    doc.text('SERVER CONFIGURATION', pageWidth / 2, yPosition, { align: 'center' });
    
    // Minimal spacing between title and table
    yPosition += 10;
    
    // Configuration details (right aligned) - Highlight ID, reduce emphasis on date
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);

    // Render config ID - hide "#Invoice ID:" label if it contains "Temporary"
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0); // Black color
    
    // Check if configId contains "Temporary" (case-insensitive) - if so, only show the ID without label
    const isTemporary = configData.configId && configData.configId.toUpperCase().includes('TEMPORARY');
    const invoiceText = isTemporary 
      ? configData.configId 
      : `#Invoice ID: ${configData.configId}`;
    
    // Check if text is too long and adjust font size if needed
    const textWidth = doc.getTextWidth(invoiceText);
    const maxWidth = pageWidth - 30; // Leave 15px margin on each side
    if (textWidth > maxWidth) {
      // Reduce font size to fit
      doc.setFontSize(10);
    }
    
    doc.text(invoiceText, pageWidth - 15, 10, { align: 'right' });
    
    // Render the date label in gray
    doc.setTextColor(120, 120, 120); // Light gray for date label
    doc.setFontSize(10); // Increased from 9 to 10
    doc.setFont('helvetica', 'normal');
    doc.text(`Date: ${configData.configDate}`, pageWidth - 15, 18, { align: 'right' });
    
    if (configData.userDetails) {
      doc.setTextColor(80, 80, 80);
      doc.setFontSize(9);
      doc.text(`${configData.userDetails.name}`, pageWidth - 15, 23, { align: 'right' });
      doc.text(`${configData.userDetails.email}`, pageWidth - 15, 28, { align: 'right' });
    }
    
    // Check if we need a new page before starting the unified table
    if (yPosition > pageHeight - 60) {
      doc.addPage();
      yPosition = 20;
    }
    
    // Set up unified table dimensions - full width with margins and 3 columns (Description, Unit, Amount)
    const tableStartX = 20;
    const tableWidth = pageWidth - 40;
    const col1Width = tableWidth * 0.60; // 60% for description (increased)
    const col2Width = tableWidth * 0.12; // 12% for unit (reduced)
    const col3Width = tableWidth * 0.28; // 28% for amount (reduced)
    const rowHeight = 10;
    
    // Draw table header with light blue background
    doc.setFillColor(200, 220, 245);
    doc.rect(tableStartX, yPosition, tableWidth, rowHeight, 'F');
    
    // Draw header borders
    doc.setDrawColor(180, 200, 230);
    doc.setLineWidth(0.5);
    doc.line(tableStartX, yPosition, tableStartX, yPosition + rowHeight);
    doc.line(tableStartX + tableWidth, yPosition, tableStartX + tableWidth, yPosition + rowHeight);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(40, 40, 40);
    doc.text("Description", tableStartX + 8, yPosition + 6.5);
    doc.text("Unit", tableStartX + col1Width + 8, yPosition + 6.5);
    doc.text("Amount", tableStartX + col1Width + col2Width + 8, yPosition + 6.5);
    
    // Draw vertical dividers in header
    doc.setDrawColor(180, 200, 230);
    doc.setLineWidth(0.3);
    doc.line(tableStartX + col1Width, yPosition, tableStartX + col1Width, yPosition + rowHeight);
    doc.line(tableStartX + col1Width + col2Width, yPosition, tableStartX + col1Width + col2Width, yPosition + rowHeight);
    
    yPosition += rowHeight;
    doc.setDrawColor(180, 200, 230);
    doc.setLineWidth(0.5);
    doc.line(tableStartX, yPosition, tableStartX + tableWidth, yPosition);
    
    let itemCount = 0;
    
    // Helper function to add section header row in table
    const addTableSectionHeader = (title: string) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
        // Redraw table header
        doc.setFillColor(200, 220, 245);
        doc.rect(tableStartX, yPosition, tableWidth, rowHeight, 'F');
        doc.setDrawColor(180, 200, 230);
        doc.setLineWidth(0.5);
        doc.line(tableStartX, yPosition, tableStartX, yPosition + rowHeight);
        doc.line(tableStartX + tableWidth, yPosition, tableStartX + tableWidth, yPosition + rowHeight);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(40, 40, 40);
        doc.text("Description", tableStartX + 8, yPosition + 6.5);
        doc.text("Unit", tableStartX + col1Width + 8, yPosition + 6.5);
        doc.text("Amount", tableStartX + col1Width + col2Width + 8, yPosition + 6.5);
        doc.setDrawColor(180, 200, 230);
        doc.setLineWidth(0.3);
        doc.line(tableStartX + col1Width, yPosition, tableStartX + col1Width, yPosition + rowHeight);
        doc.line(tableStartX + col1Width + col2Width, yPosition, tableStartX + col1Width + col2Width, yPosition + rowHeight);
        yPosition += rowHeight;
        doc.setDrawColor(180, 200, 230);
        doc.setLineWidth(0.5);
        doc.line(tableStartX, yPosition, tableStartX + tableWidth, yPosition);
      }
      
      // Section header row with blue background
      doc.setFillColor(220, 235, 250);
      doc.rect(tableStartX, yPosition, tableWidth, rowHeight, 'F');
      
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(tableStartX, yPosition, tableStartX, yPosition + rowHeight);
      doc.line(tableStartX + tableWidth, yPosition, tableStartX + tableWidth, yPosition + rowHeight);
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(41, 128, 185);
      doc.text(title, tableStartX + 8, yPosition + 6.5);
      
      yPosition += rowHeight;
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(tableStartX, yPosition, tableStartX + tableWidth, yPosition);
    };
    
    // Helper function to redraw table header on new page
    const redrawTableHeader = () => {
      doc.setFillColor(200, 220, 245);
      doc.rect(tableStartX, yPosition, tableWidth, rowHeight, 'F');
      doc.setDrawColor(180, 200, 230);
      doc.setLineWidth(0.5);
      doc.line(tableStartX, yPosition, tableStartX, yPosition + rowHeight);
      doc.line(tableStartX + tableWidth, yPosition, tableStartX + tableWidth, yPosition + rowHeight);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(40, 40, 40);
      doc.text("Description", tableStartX + 8, yPosition + 6.5);
      doc.text("Unit", tableStartX + col1Width + 8, yPosition + 6.5);
      doc.text("Amount", tableStartX + col1Width + col2Width + 8, yPosition + 6.5);
      doc.setDrawColor(180, 200, 230);
      doc.setLineWidth(0.3);
      doc.line(tableStartX + col1Width, yPosition, tableStartX + col1Width, yPosition + rowHeight);
      doc.line(tableStartX + col1Width + col2Width, yPosition, tableStartX + col1Width + col2Width, yPosition + rowHeight);
      yPosition += rowHeight;
      doc.setDrawColor(180, 200, 230);
      doc.setLineWidth(0.5);
      doc.line(tableStartX, yPosition, tableStartX + tableWidth, yPosition);
    };
    
    // Helper function to add item row with page break handling and text wrapping
    const addItemRow = (label: string, unit: string, price: number | string, isIncluded: boolean = false, isAlternate: boolean = false) => {
      // Check if we need a new page (leave 30px margin at bottom)
      if (yPosition > pageHeight - 30) {
        doc.addPage();
        yPosition = 20;
        redrawTableHeader();
      }
      
      // Check if text needs wrapping
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const maxDescWidth = col1Width - 16; // Account for padding
      const textLines = doc.splitTextToSize(label, maxDescWidth);
      const actualRowHeight = Math.max(rowHeight, textLines.length * 5 + 5); // Dynamic height based on text lines
      
      // Alternate row background for better readability
      if (isAlternate) {
        doc.setFillColor(245, 247, 250); // Slightly darker light gray for better contrast
        doc.rect(tableStartX, yPosition, tableWidth, actualRowHeight, 'F');
      } else {
        doc.setFillColor(255, 255, 255); // White background for non-alternate rows
        doc.rect(tableStartX, yPosition, tableWidth, actualRowHeight, 'F');
      }
      
      // Draw left border
      doc.setDrawColor(200, 200, 200); // Slightly darker border for better visibility
      doc.setLineWidth(0.4);
      doc.line(tableStartX, yPosition, tableStartX, yPosition + actualRowHeight);
      
      // Draw right border
      doc.line(tableStartX + tableWidth, yPosition, tableStartX + tableWidth, yPosition + actualRowHeight);
      
      // Draw vertical dividers with lighter color
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(tableStartX + col1Width, yPosition, tableStartX + col1Width, yPosition + actualRowHeight);
      doc.line(tableStartX + col1Width + col2Width, yPosition, tableStartX + col1Width + col2Width, yPosition + actualRowHeight);
      
      // Description column with text wrapping
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(40, 40, 40);
      let textY = yPosition + 6.5;
      textLines.forEach((line: string, index: number) => {
        doc.text(line, tableStartX + 8, textY + (index * 5));
      });
      
      // Unit column (centered vertically)
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(unit, tableStartX + col1Width + 8, yPosition + (actualRowHeight / 2) + 2);
      
      // Amount column (centered vertically, right-aligned)
      const amountY = yPosition + (actualRowHeight / 2) + 2;
      if (isIncluded) {
        // "Included" for base server specs (RAM, Storage, Bandwidth)
        doc.setTextColor(34, 139, 34); // Forest green
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('Included', tableStartX + col1Width + col2Width + col3Width - 8, amountY, { align: 'right' });
        doc.setTextColor(0, 0, 0); // Reset
        doc.setFont('helvetica', 'normal');
      } else if (price === 0 || price === '0.00') {
        // "Free" for software/add-ons with $0 price
        doc.setTextColor(34, 139, 34); // Forest green
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('Free', tableStartX + col1Width + col2Width + col3Width - 8, amountY, { align: 'right' });
        doc.setTextColor(0, 0, 0); // Reset
        doc.setFont('helvetica', 'normal');
      } else {
        // Show price (right-aligned)
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(40, 40, 40);
        const priceText = typeof price === 'number' ? formatPrice(price) : price;
        doc.text(priceText, tableStartX + col1Width + col2Width + col3Width - 8, amountY, { align: 'right' });
        doc.setFont('helvetica', 'normal');
      }
      
      yPosition += actualRowHeight;
      
      // Draw bottom border of row with better visibility
      doc.setDrawColor(210, 210, 210);
      doc.setLineWidth(0.4);
      doc.line(tableStartX, yPosition, tableStartX + tableWidth, yPosition);
    };
    
    // ===== SERVER SPECIFICATIONS (BASE) =====
    addTableSectionHeader('Server Specifications');
    
    // Base Server with pricing
    if (configData.baseServerDetails) {
      addItemRow(`Server Model: ${configData.baseServerDetails.name}`, '1x', configData.baseServerDetails.price, false, itemCount % 2 === 1);
      itemCount++;
    } else if (configData.serverName) {
      addItemRow(`Server Model: ${configData.serverName}`, '1x', 0, true, itemCount % 2 === 1);
      itemCount++;
    }
    
    if (configData.serverSpecs?.cpu) {
      addItemRow(`CPU: ${configData.serverSpecs.cpu}`, '1x', 0, true, itemCount % 2 === 1);
      itemCount++;
    }
    
    if (configData.serverSpecs?.ram) {
      addItemRow(`RAM: ${configData.serverSpecs.ram}`, '1x', 0, true, itemCount % 2 === 1);
      itemCount++;
    }
    
    if (configData.serverSpecs?.storage) {
      addItemRow(`Storage: ${configData.serverSpecs.storage}`, '1x', 0, true, itemCount % 2 === 1);
      itemCount++;
    }
    
    if (configData.serverSpecs?.bandwidth) {
      addItemRow(`Bandwidth: ${configData.serverSpecs.bandwidth}`, '1x', 0, true, itemCount % 2 === 1);
      itemCount++;
    }
    
    if (configData.serverSpecs?.additionalStorage) {
      addItemRow(`Additional Storage: ${configData.serverSpecs.additionalStorage}`, '1x', 0, true, itemCount % 2 === 1);
      itemCount++;
    }
    
    // Location with pricing
    if (configData.locationDetails) {
      const locationName = configData.locationDetails.name || '';
      const locationDetails = configData.locationDetails as any;
      const cityName = locationDetails.city || '';
      const locationDisplay = cityName ? `${locationName}, ${cityName}` : locationName;
      addItemRow(`Location: ${locationDisplay}`, '1x', configData.locationDetails.price || 0, false, itemCount % 2 === 1);
      itemCount++;
    } else if (configData.location) {
      addItemRow(`Location: ${configData.location}`, '1x', 0, false, itemCount % 2 === 1);
      itemCount++;
    }
    
    // ===== HARDWARE UPGRADES =====
    if (configData.upgrades && configData.serverType !== 'storage' && configData.serverType !== 'object-storage') {
      let hasUpgrades = false;
      
      // RAM Upgrades
      if (configData.upgrades.ram && configData.upgrades.ram !== 'None') {
        if (!hasUpgrades) {
          addTableSectionHeader('Hardware Upgrades');
          hasUpgrades = true;
        }
        // Clean up RAM text: remove " -> " and replace with " to "
        const cleanRamText = configData.upgrades.ram.replace(/\s*->\s*/g, ' to ');
        addItemRow(
          `Upgrade RAM: ${cleanRamText}`,
          '1x',
          configData.upgrades.ramDetails?.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // GPU Upgrades
      if (configData.upgrades.gpu && configData.upgrades.gpu !== 'None') {
        if (!hasUpgrades) {
          addTableSectionHeader('Hardware Upgrades');
          hasUpgrades = true;
        }
        addItemRow(
          `GPU: ${configData.upgrades.gpu}`,
          '1x',
          configData.upgrades.gpuDetails?.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // Storage Upgrades
      if (configData.upgrades.storage && configData.upgrades.storage !== 'None') {
        if (!hasUpgrades) {
          addTableSectionHeader('Hardware Upgrades');
          hasUpgrades = true;
        }
        addItemRow(
          `Upgrade Storage: ${configData.upgrades.storage}`,
          '1x',
          configData.upgrades.storageDetails?.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // Extended Storage - split into separate rows
      if (configData.upgrades.extendedStorage && configData.upgrades.extendedStorage !== 'None') {
        if (!hasUpgrades) {
          addTableSectionHeader('Hardware Upgrades');
          hasUpgrades = true;
        }
        
        // Parse the storage string to extract individual items
        const storageString = configData.upgrades.extendedStorage;
        const storageItems = storageString.split(', ');
        let totalStoragePrice = 0;
        let totalStorageUnits = 0;
        
        storageItems.forEach((item: string) => {
          // Extract quantity, description, and price from each item
          // Format: "1 TB NVMe (+$20.54/mo)" or "3 × 2 TB SSD (+$118.35/mo)"
          const quantityMatch = item.match(/^(\d+)\s*×\s*(.+?)(?:\s*\(\+\$[\d.]+\/mo\))?$/);
          let quantity = 1;
          let description = item;
          
          if (quantityMatch) {
            quantity = parseInt(quantityMatch[1]);
            description = quantityMatch[2];
          }
          
          // Extract price
          const priceMatch = item.match(/\(\+\$([\d.]+)\/mo\)/);
          const itemPrice = priceMatch ? parseFloat(priceMatch[1]) : 0;
          
          // Clean description (remove price part)
          const cleanDescription = description.replace(/\s*\(\+\$[\d.]+\/mo\)/, '');
          
          addItemRow(
            `Additional Storage: ${cleanDescription}`,
            `${quantity}x`,
            itemPrice,
            false,
            itemCount % 2 === 1
          );
          itemCount++;
        });
      }
    }
    
    // âœ“ Additional Configuration Section
    if (configData.additionalServices) {
      let hasAdditionalConfig = false;
      
      // Additional Storage
      if (configData.additionalServices.storage && configData.additionalServices.storage !== 'None' && configData.additionalServices.storage !== 'No') {
        if (!hasAdditionalConfig) {
          addTableSectionHeader('Additional Configuration');
          hasAdditionalConfig = true;
        }
        addItemRow(
          `Additional Storage: ${configData.additionalServices.storage}`,
          '1x',
          configData.additionalServices.storageDetails?.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // IPv4 Addresses
      if (configData.additionalServices.ipv4 && configData.additionalServices.ipv4 !== 'None' && configData.additionalServices.ipv4 !== 'No') {
        if (!hasAdditionalConfig) {
          addTableSectionHeader('Additional Configuration');
          hasAdditionalConfig = true;
        }
        addItemRow(
          `IPv4 Address: ${configData.additionalServices.ipv4}`,
          '1x',
          configData.additionalServices.ipv4Details?.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // Additional Bandwidth
      if (configData.additionalServices.bandwidth && configData.additionalServices.bandwidth !== 'None' && configData.additionalServices.bandwidth !== 'No') {
        if (!hasAdditionalConfig) {
          addTableSectionHeader('Additional Configuration');
          hasAdditionalConfig = true;
        }
        addItemRow(
          `Additional Bandwidth: ${configData.additionalServices.bandwidth}`,
          '1x',
          configData.additionalServices.bandwidthDetails?.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // Backup Space
      if (configData.additionalServices.backups && configData.additionalServices.backups !== 'None' && configData.additionalServices.backups !== 'No') {
        if (!hasAdditionalConfig) {
          addTableSectionHeader('Additional Configuration');
          hasAdditionalConfig = true;
        }
        addItemRow(
          `Backup Space: ${configData.additionalServices.backups}`,
          '1x',
          configData.additionalServices.backupsDetails?.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // KVM Access
      if (configData.additionalServices.kvm && configData.additionalServices.kvm !== 'None' && configData.additionalServices.kvm !== 'No') {
        if (!hasAdditionalConfig) {
          addTableSectionHeader('Additional Configuration');
          hasAdditionalConfig = true;
        }
        addItemRow(
          `KVM Access: ${configData.additionalServices.kvmDetails?.name || 'Enabled'}`,
          '1x',
          configData.additionalServices.kvmDetails?.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
    }
    
    // ===== SOFTWARE & ADD-ONS =====
    if (configData.serverType !== 'object-storage') {
      let hasSoftware = false;
      
      // Operating System
      if (configData.operatingSystemDetails) {
        if (!hasSoftware) {
          addTableSectionHeader('Software & Add-ons');
          hasSoftware = true;
        }
        const osDisplayName = configData.operatingSystemDetails.version ? 
          `${configData.operatingSystemDetails.name} (${configData.operatingSystemDetails.version})` : 
          configData.operatingSystemDetails.name;
        addItemRow(
          `Operating System: ${osDisplayName}`,
          '1x',
          configData.operatingSystemDetails.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      } else if (configData.operatingSystem && configData.operatingSystem !== 'None' && configData.operatingSystem !== 'No' && configData.operatingSystem !== '') {
        if (!hasSoftware) {
          addTableSectionHeader('Software & Add-ons');
          hasSoftware = true;
        }
        addItemRow(
          `Operating System: ${getValue(configData.operatingSystem)}`,
          '1x',
          0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // Control Panel
      if (configData.controlPanelDetails) {
        if (!hasSoftware) {
          addTableSectionHeader('Software & Add-ons');
          hasSoftware = true;
        }
        const cpDisplayName = configData.controlPanelDetails.version ? 
          `${configData.controlPanelDetails.name} (${configData.controlPanelDetails.version})` : 
          configData.controlPanelDetails.name;
        addItemRow(
          `Control Panel: ${cpDisplayName}`,
          '1x',
          configData.controlPanelDetails.price || 0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      } else if (configData.controlPanel && configData.controlPanel !== 'None' && configData.controlPanel !== 'No' && configData.controlPanel !== '') {
        if (!hasSoftware) {
          addTableSectionHeader('Software & Add-ons');
          hasSoftware = true;
        }
        addItemRow(
          `Control Panel: ${getValue(configData.controlPanel)}`,
          '1x',
          0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // Applications
      if (configData.applicationsDetails && configData.applicationsDetails.length > 0) {
        if (!hasSoftware) {
          addTableSectionHeader('Software & Add-ons');
          hasSoftware = true;
        }
        configData.applicationsDetails.forEach(app => {
          addItemRow(
            `Application: ${app.name}`,
            '1x',
            app.price || 0,
            false,
            itemCount % 2 === 1
          );
          itemCount++;
        });
      } else if (configData.applications && configData.applications !== 'None' && configData.applications !== 'No' && configData.applications !== '') {
        if (!hasSoftware) {
          addTableSectionHeader('Software & Add-ons');
          hasSoftware = true;
        }
        addItemRow(
          `Application: ${configData.applications}`,
          '1x',
          0,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
    }
    
    // ===== ADDITIONAL SERVICES =====
    if (configData.additionalServices) {
      let hasServices = false;
      
      // SSL Certificate
      if (configData.additionalServices.ssl && configData.additionalServices.ssl === 'Yes') {
        if (!hasServices) {
          addTableSectionHeader('Additional Services');
          hasServices = true;
        }
        if (configData.additionalServices.sslDetails) {
          const sslDisplayName = configData.additionalServices.sslDetails.variant ? 
            `${configData.additionalServices.sslDetails.name} (${configData.additionalServices.sslDetails.variant})` : 
            configData.additionalServices.sslDetails.name;
          addItemRow(
            `SSL Certificate: ${sslDisplayName}`,
            '1x',
            configData.additionalServices.sslDetails.price || 0,
            false,
            itemCount % 2 === 1
          );
          itemCount++;
        } else {
          addItemRow(
            'SSL Certificate: Enabled',
            '1x',
            0,
            false,
            itemCount % 2 === 1
          );
          itemCount++;
        }
      }
      
      // Managed Support
      if (configData.additionalServices.managedSupport && configData.additionalServices.managedSupport === 'Yes') {
        if (!hasServices) {
          addTableSectionHeader('Additional Services');
          hasServices = true;
        }
        if (configData.additionalServices.managedSupportDetails) {
          const managedSupportDisplayName = configData.additionalServices.managedSupportDetails.variant ? 
            `${configData.additionalServices.managedSupportDetails.name} (${configData.additionalServices.managedSupportDetails.variant})` : 
            configData.additionalServices.managedSupportDetails.name;
          addItemRow(
            `Managed Support: ${managedSupportDisplayName}`,
            '1x',
            configData.additionalServices.managedSupportDetails.price || 0,
            false,
            itemCount % 2 === 1
          );
          itemCount++;
        } else {
          addItemRow(
            'Managed Support: Enabled',
            '1x',
            0,
            false,
            itemCount % 2 === 1
          );
          itemCount++;
        }
      }
    }
    
    // ===== BILLING SUMMARY =====
    if (configData.pricing) {
      addTableSectionHeader('Billing Summary');
      
      const billingCycle = configData.billingCycle || 'Monthly';
      const multiplier = billingCycle.toLowerCase() === 'quarterly' ? 3 : 
                         billingCycle.toLowerCase() === 'half-yearly' ? 6 : 
                         billingCycle.toLowerCase() === 'yearly' ? 12 : 1;
      
      // Monthly Subtotal
      addItemRow(
        'Monthly Subtotal',
        '',
        configData.pricing.baseMonthly || 0,
        false,
        itemCount % 2 === 1
      );
      itemCount++;
      
      // Billing Period (if not monthly)
      if (multiplier > 1) {
        addItemRow(
          `${billingCycle} Period`,
          `${multiplier} months`,
          `${formatPrice(configData.pricing.baseMonthly || 0)} Ã— ${multiplier}`,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // Subtotal before discount
      if (configData.pricing.discountPercentage && configData.pricing.discountPercentage > 0) {
        const originalPrice = (configData.pricing.baseMonthly || 0) * multiplier;
        addItemRow(
          'Subtotal',
          '',
          originalPrice,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
        
        // Discount
        const discountAmount = originalPrice - (configData.pricing.total || 0);
        addItemRow(
          `${billingCycle} Discount`,
          `${configData.pricing.discountPercentage}%`,
          `- ${formatPrice(discountAmount)}`,
          false,
          itemCount % 2 === 1
        );
        itemCount++;
      }
      
      // Total Price - with special styling
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
        redrawTableHeader();
      }
      
      // Total row with blue background - keep table structure
      const totalRowHeight = 16;
      doc.setFillColor(200, 220, 245);
      doc.rect(tableStartX, yPosition, tableWidth, totalRowHeight, 'F');
      
      doc.setDrawColor(180, 200, 230);
      doc.setLineWidth(0.6);
      doc.line(tableStartX, yPosition, tableStartX, yPosition + totalRowHeight);
      doc.line(tableStartX + tableWidth, yPosition, tableStartX + tableWidth, yPosition + totalRowHeight);
      doc.line(tableStartX + col1Width, yPosition, tableStartX + col1Width, yPosition + totalRowHeight);
      doc.line(tableStartX + col1Width + col2Width, yPosition, tableStartX + col1Width + col2Width, yPosition + totalRowHeight);
      
      // Total Price label - center-aligned in first column
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.text("Total Price", tableStartX + (col1Width / 2), yPosition + 10.5, { align: 'center' });
      
      // Total Price amount - center-aligned in third column
      doc.setFontSize(16);
      doc.text(formatPrice(configData.pricing.total || 0), tableStartX + col1Width + col2Width + (col3Width / 2), yPosition + 10.5, { align: 'center' });
      
      yPosition += totalRowHeight;
      doc.setDrawColor(180, 200, 230);
      doc.setLineWidth(0.6);
      doc.line(tableStartX, yPosition, tableStartX + tableWidth, yPosition);
    }
    
    // All configuration and billing details are now in the unified table above
    
    // Add page numbers in footer
    const pageCount = doc.getNumberOfPages();
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100); // Gray color
    
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    }
    
    // Save the PDF
    const filename = `Nodesail_Configuration_${configData.configId}.pdf`;
    doc.save(filename);
    
    toast({
      title: "PDF Generated Successfully",
      description: `Configuration PDF has been downloaded as ${filename}`,
      variant: "default"
    });
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    toast({
      title: "PDF Generation Failed",
      description: "An error occurred while generating the PDF. Please try again.",
      variant: "destructive"
    });
  }
};

// Export the validation function for external use
export { validateConfigurationData, type ConfigurationData };
