import jsPDF from 'jspdf';
import { toast } from '@/components/ui/use-toast';

// Interface for invoice data
interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  customerInfo?: {
    name: string;
    email: string;
    address?: string;
  };
  companyInfo?: {
    name: string;
    address: string;
    phone?: string;
    email?: string;
  };
  items: InvoiceItem[];
  subtotal: number;
  tax?: number;
  taxRate?: number;
  total: number;
  currency: string;
  notes?: string;
}

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  category?: string;
}

// Validation function for invoice data
const validateInvoiceData = (data: InvoiceData): { isValid: boolean; missingFields: string[] } => {
  const missingFields: string[] = [];
  
  if (!data.invoiceNumber) missingFields.push('Invoice Number');
  if (!data.invoiceDate) missingFields.push('Invoice Date');
  if (!data.items || data.items.length === 0) missingFields.push('Invoice Items');
  if (!data.subtotal && data.subtotal !== 0) missingFields.push('Subtotal');
  if (!data.total && data.total !== 0) missingFields.push('Total');
  if (!data.currency) missingFields.push('Currency');
  
  // Validate each item
  data.items?.forEach((item, index) => {
    if (!item.description) missingFields.push(`Item ${index + 1} Description`);
    if (!item.quantity && item.quantity !== 0) missingFields.push(`Item ${index + 1} Quantity`);
    if (!item.unitPrice && item.unitPrice !== 0) missingFields.push(`Item ${index + 1} Unit Price`);
    if (!item.total && item.total !== 0) missingFields.push(`Item ${index + 1} Total`);
  });
  
  return {
    isValid: missingFields.length === 0,
    missingFields
  };
};

// Helper function to format currency
const formatCurrency = (amount: number, currency: string): string => {
  const currencySymbols: { [key: string]: string } = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'BDT': '৳'
  };
  
  const symbol = currencySymbols[currency] || currency;
  return `${symbol}${amount.toFixed(2)}`;
};

// Main invoice PDF generation function
export const downloadInvoicePDF = async (
  invoiceData: InvoiceData,
  currency: string,
  formatPrice: (price: number) => string
): Promise<void> => {
  try {
    // Validate data before generation
    const validation = validateInvoiceData(invoiceData);
    
    if (!validation.isValid) {
      toast({
        title: "Incomplete Invoice Data",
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
      if (y > pageHeight - 30) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(65, 105, 175); // Blue color
      doc.text(title, 20, y);
      doc.setTextColor(0, 0, 0); // Reset to black
      return y + 10;
    };
    
    // Header - Company Info
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(65, 105, 175);
    yPosition = addText('INVOICE', 20, yPosition);
    
    // Company details
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    yPosition = addText('Nodesail', 20, yPosition + 10);
    yPosition = addText('Old Satkhira Road, Khulna, KH 9253, Bangladesh', 20, yPosition + 6);
    
    if (invoiceData.companyInfo?.phone) {
      yPosition = addText(`Phone: ${invoiceData.companyInfo.phone}`, 20, yPosition + 6);
    }
    if (invoiceData.companyInfo?.email) {
      yPosition = addText(`Email: ${invoiceData.companyInfo.email}`, 20, yPosition + 6);
    }
    
    // Invoice details (right aligned)
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(`Invoice #: ${invoiceData.invoiceNumber}`, pageWidth - 20, 20, { align: 'right' });
    doc.text(`Date: ${invoiceData.invoiceDate}`, pageWidth - 20, 28, { align: 'right' });
    
    if (invoiceData.dueDate) {
      doc.text(`Due Date: ${invoiceData.dueDate}`, pageWidth - 20, 36, { align: 'right' });
    }
    
    yPosition = Math.max(yPosition + 10, 60);
    
    // Divider line
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPosition, pageWidth - 20, yPosition);
    yPosition += 10;
    
    // Customer Information
    if (invoiceData.customerInfo) {
      yPosition = addSectionHeader('Bill To:', yPosition);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      yPosition = addText(invoiceData.customerInfo.name, 20, yPosition);
      yPosition = addText(invoiceData.customerInfo.email, 20, yPosition + 6);
      
      if (invoiceData.customerInfo.address) {
        yPosition = addText(invoiceData.customerInfo.address, 20, yPosition + 6);
      }
      
      yPosition += sectionSpacing;
    }
    
    // Items table header
    yPosition = addSectionHeader('Invoice Items', yPosition);
    
    // Table headers
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
    
    doc.text('Description', 25, yPosition + 5);
    doc.text('Qty', pageWidth - 80, yPosition + 5, { align: 'center' });
    doc.text('Unit Price', pageWidth - 60, yPosition + 5, { align: 'center' });
    doc.text('Total', pageWidth - 25, yPosition + 5, { align: 'right' });
    
    yPosition += 12;
    
    // Items
    doc.setFont('helvetica', 'normal');
    let itemsSubtotal = 0;
    
    for (const item of invoiceData.items) {
      if (yPosition > pageHeight - 40) {
        doc.addPage();
        yPosition = 20;
        
        // Repeat table header on new page
        doc.setFont('helvetica', 'bold');
        doc.setFillColor(240, 240, 240);
        doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
        doc.text('Description', 25, yPosition + 5);
        doc.text('Qty', pageWidth - 80, yPosition + 5, { align: 'center' });
        doc.text('Unit Price', pageWidth - 60, yPosition + 5, { align: 'center' });
        doc.text('Total', pageWidth - 25, yPosition + 5, { align: 'right' });
        yPosition += 12;
        doc.setFont('helvetica', 'normal');
      }
      
      // Item row
      const description = item.description.length > 40 ? 
        item.description.substring(0, 37) + '...' : item.description;
      
      doc.text(description, 25, yPosition);
      doc.text(item.quantity.toString(), pageWidth - 80, yPosition, { align: 'center' });
      doc.text(formatPrice(item.unitPrice), pageWidth - 60, yPosition, { align: 'center' });
      doc.text(formatPrice(item.total), pageWidth - 25, yPosition, { align: 'right' });
      
      // Add category if available
      if (item.category) {
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(`(${item.category})`, 25, yPosition + 4);
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
      }
      
      itemsSubtotal += item.total;
      yPosition += lineHeight + 2;
    }
    
    yPosition += 10;
    
    // Totals section
    const totalsStartX = pageWidth - 80;
    
    // Subtotal
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal:', totalsStartX, yPosition);
    doc.text(formatPrice(invoiceData.subtotal), pageWidth - 25, yPosition, { align: 'right' });
    yPosition += lineHeight;
    
    // Tax (if applicable)
    if (invoiceData.tax && invoiceData.tax > 0) {
      const taxLabel = invoiceData.taxRate ? `Tax (${invoiceData.taxRate}%):` : 'Tax:';
      doc.text(taxLabel, totalsStartX, yPosition);
      doc.text(formatPrice(invoiceData.tax), pageWidth - 25, yPosition, { align: 'right' });
      yPosition += lineHeight;
    }
    
    // Total
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.line(totalsStartX, yPosition, pageWidth - 20, yPosition);
    yPosition += 5;
    doc.text('Total:', totalsStartX, yPosition);
    doc.text(formatPrice(invoiceData.total), pageWidth - 25, yPosition, { align: 'right' });
    
    // Notes section
    if (invoiceData.notes) {
      yPosition += sectionSpacing + 10;
      yPosition = addSectionHeader('Notes', yPosition);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      
      // Split notes into multiple lines if needed
      const noteLines = doc.splitTextToSize(invoiceData.notes, pageWidth - 40);
      for (const line of noteLines) {
        if (yPosition > pageHeight - 20) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(line, 20, yPosition);
        yPosition += lineHeight;
      }
    }
    
    // Footer
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 100, 100);
    doc.text('Thank you for your business!', pageWidth / 2, pageHeight - 20, { align: 'center' });
    doc.text('Generated by Nodesail Billing System', pageWidth / 2, pageHeight - 10, { align: 'center' });
    
    // Save the PDF
    const filename = `Nodesail_Invoice_${invoiceData.invoiceNumber}.pdf`;
    doc.save(filename);
    
    toast({
      title: "Invoice PDF Generated",
      description: `Invoice has been downloaded as ${filename}`,
      variant: "default"
    });
    
  } catch (error) {
    console.error('Error generating invoice PDF:', error);
    toast({
      title: "Invoice Generation Failed",
      description: "An error occurred while generating the invoice PDF. Please try again.",
      variant: "destructive"
    });
  }
};

// Export validation function and types
export { validateInvoiceData, type InvoiceData, type InvoiceItem };