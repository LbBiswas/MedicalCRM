export interface TaxRates {
  sgstRate: number;
  cgstRate: number;
  igstRate: number;
  serviceTaxRate: number;
}

export interface TaxCalculationResult {
  baseAmount: number;
  sgstAmount: number;
  cgstAmount: number;
  igstAmount: number;
  serviceTaxAmount: number;
  totalTaxAmount: number;
  totalAmount: number;
}

export const calculateTax = (
  baseAmount: number,
  taxRates: TaxRates,
  isInterState: boolean = false
): TaxCalculationResult => {
  let sgstAmount = 0;
  let cgstAmount = 0;
  let igstAmount = 0;
  let serviceTaxAmount = 0;

  if (isInterState) {
    // For inter-state transactions, use IGST
    igstAmount = (baseAmount * taxRates.igstRate) / 100;
  } else {
    // For intra-state transactions, use SGST + CGST
    sgstAmount = (baseAmount * taxRates.sgstRate) / 100;
    cgstAmount = (baseAmount * taxRates.cgstRate) / 100;
  }

  serviceTaxAmount = (baseAmount * taxRates.serviceTaxRate) / 100;
  const totalTaxAmount = sgstAmount + cgstAmount + igstAmount + serviceTaxAmount;
  const totalAmount = baseAmount + totalTaxAmount;

  return {
    baseAmount,
    sgstAmount,
    cgstAmount,
    igstAmount,
    serviceTaxAmount,
    totalTaxAmount,
    totalAmount,
  };
};

export const calculateBillTotals = (
  items: Array<{
    quantity: number;
    unitPrice: number;
    sgstRate: number;
    cgstRate: number;
    igstRate: number;
    serviceTaxRate: number;
  }>,
  discount: number = 0,
  discountType: 'percentage' | 'amount' = 'amount',
  isInterState: boolean = false
) => {
  let subtotal = 0;
  let totalSgst = 0;
  let totalCgst = 0;
  let totalIgst = 0;
  let totalServiceTax = 0;

  items.forEach((item) => {
    const itemTotal = item.quantity * item.unitPrice;
    subtotal += itemTotal;

    const taxResult = calculateTax(
      itemTotal,
      {
        sgstRate: item.sgstRate,
        cgstRate: item.cgstRate,
        igstRate: item.igstRate,
        serviceTaxRate: item.serviceTaxRate,
      },
      isInterState
    );

    totalSgst += taxResult.sgstAmount;
    totalCgst += taxResult.cgstAmount;
    totalIgst += taxResult.igstAmount;
    totalServiceTax += taxResult.serviceTaxAmount;
  });

  // Apply discount
  let discountAmount = 0;
  if (discountType === 'percentage') {
    discountAmount = (subtotal * discount) / 100;
  } else {
    discountAmount = discount;
  }

  const discountedSubtotal = subtotal - discountAmount;
  const totalTax = totalSgst + totalCgst + totalIgst + totalServiceTax;
  const totalAmount = discountedSubtotal + totalTax;

  return {
    subtotal,
    totalSgst,
    totalCgst,
    totalIgst,
    totalServiceTax,
    totalTax,
    discount: discountAmount,
    totalAmount,
  };
};

export const generatePatientId = (): string => {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  return `PAT${year}${randomNum}`;
};

export const validateDocument = (type: string, number: string): boolean => {
  const patterns = {
    aadhaar: /^\d{12}$/,
    pan: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
    voter: /^[A-Z]{3}[0-9]{7}$/,
    ration: /^[A-Z0-9]{10,15}$/,
    driving_license: /^[A-Z]{2}[0-9]{2}[0-9]{11}$/,
    passport: /^[A-Z]{1}[0-9]{7}$/,
  };

  // Map backend/commonDesc values to pattern keys
  const typeMap: Record<string, keyof typeof patterns> = {
    AADHAAR: 'aadhaar',
    PAN: 'pan',
    VOTER: 'voter',
    RATION: 'ration',
    'DRIVING LICENSE': 'driving_license',
    PASSPORT: 'passport',
  };

  // Normalize type to match pattern keys
  // Debug logging
  const trimmedType = type.trim();
  let normalizedType = trimmedType.toUpperCase();
  normalizedType = typeMap[normalizedType] || trimmedType.toLowerCase();
  const normalizedNumber = number.replace(/\s/g, '');
  const pattern = patterns[normalizedType as keyof typeof patterns];
  const result = pattern ? pattern.test(normalizedNumber) : false;

  // ...existing code...
  return result;
};
