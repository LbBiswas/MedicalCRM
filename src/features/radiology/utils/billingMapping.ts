export interface RadiologyBillingMappingFormInput {
  readonly billingServiceVersionSelected: boolean;
  readonly effectiveFrom: string;
  readonly effectiveTo?: string;
}

export function validateRadiologyBillingMappingForm(
  input: RadiologyBillingMappingFormInput
): string | null {
  if (!input.billingServiceVersionSelected) return 'Select an approved billing service version.';
  if (!input.effectiveFrom) return 'Effective From is required.';
  if (input.effectiveTo && input.effectiveTo < input.effectiveFrom) {
    return 'Effective To must be greater than or equal to Effective From.';
  }
  return null;
}
