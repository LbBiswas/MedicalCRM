export type WorkspaceLayoutSectionKey =
  | 'patientContext'
  | 'visitSelector'
  | 'statusRibbon'
  | 'financialSummary'
  | 'journey'
  | 'workspaceTabs'
  | 'rightRail'
  | 'smartActions'
  | 'insurancePanel'
  | 'corporatePanel'
  | 'packageBilling'
  | 'aiRecommendations'
  | 'analytics';

export interface WorkspaceLayoutSectionConfig {
  readonly key: WorkspaceLayoutSectionKey;
  readonly label: string;
  readonly enabled: boolean;
  readonly sticky?: boolean;
  readonly region: 'header' | 'top' | 'main' | 'rail' | 'future';
}

export const workspaceLayoutConfig = {
  sections: [
    { key: 'patientContext', label: 'Patient Context', enabled: true, sticky: true, region: 'top' },
    { key: 'visitSelector', label: 'Visit Selector', enabled: true, sticky: true, region: 'top' },
    {
      key: 'statusRibbon',
      label: 'Financial Status Ribbon',
      enabled: true,
      sticky: true,
      region: 'top',
    },
    {
      key: 'financialSummary',
      label: 'Financial Summary',
      enabled: true,
      sticky: true,
      region: 'top',
    },
    { key: 'smartActions', label: 'Smart Actions', enabled: true, sticky: true, region: 'top' },
    { key: 'journey', label: 'Journey', enabled: true, region: 'main' },
    { key: 'workspaceTabs', label: 'Workspace Tabs', enabled: true, sticky: true, region: 'main' },
    { key: 'rightRail', label: 'Right Rail', enabled: true, sticky: true, region: 'rail' },
    { key: 'insurancePanel', label: 'Insurance Panel', enabled: false, region: 'future' },
    { key: 'corporatePanel', label: 'Corporate Panel', enabled: false, region: 'future' },
    { key: 'packageBilling', label: 'Package Billing', enabled: false, region: 'future' },
    { key: 'aiRecommendations', label: 'AI Recommendations', enabled: false, region: 'future' },
    { key: 'analytics', label: 'Analytics', enabled: false, region: 'future' },
  ],
  breakpoints: {
    mobile: 'single-column with bottom sheet affordances',
    tablet: 'main content with collapsible rail',
    desktop: 'main content plus sticky right rail',
  },
} as const satisfies {
  readonly sections: readonly WorkspaceLayoutSectionConfig[];
  readonly breakpoints: Record<'mobile' | 'tablet' | 'desktop', string>;
};
