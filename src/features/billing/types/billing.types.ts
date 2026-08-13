export type BillingFeatureAvailability = 'enabled' | 'unavailable';

export interface BillingModuleFeatureConfig {
  readonly key: string;
  readonly label: string;
  readonly requiredPermission: string;
  readonly enabled: boolean;
}

export interface BillingModuleConfig {
  readonly key: string;
  readonly name: string;
  readonly description: string;
  readonly requiredPermission: string;
  readonly features: readonly BillingModuleFeatureConfig[];
}

export interface BillingApiContractReference {
  readonly moduleKey: string;
  readonly contractStatus: 'type-reference-only';
  readonly backendAuthoritative: true;
}
