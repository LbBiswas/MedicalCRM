import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  AlertTriangle,
  Bed,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  CreditCard,
  FileText,
  Printer,
  ReceiptText,
  Search,
  ShieldCheck,
  UserRound,
  WalletCards,
} from 'lucide-react';
import { Badge, Button, Card, CardBody, Tooltip } from '../../../components/shared';
import { workspaceLayoutConfig } from '../config';
import {
  GlobalSearchBar,
  WorkspaceBreadcrumb,
  WorkspaceVisitSelector,
  type WorkspaceVisitOption,
} from './EnterpriseNavigationAndSearch';

const FUTURE_TOOLTIP = 'Available in future implementation phase.';

export interface WorkspaceDisplayContext {
  readonly patientName?: string;
  readonly patientNumber?: string;
  readonly uhid?: string;
  readonly pfaNumber?: string;
  readonly visitNumber?: string;
  readonly visitType?: string;
  readonly doctor?: string;
  readonly department?: string;
  readonly admissionStatus?: string;
  readonly room?: string;
  readonly bed?: string;
  readonly emergency?: boolean;
  readonly insuranceStatus?: string;
  readonly corporateStatus?: string;
}

export interface WorkspaceSummaryDisplay {
  readonly outstanding?: string;
  readonly pendingCharges?: string;
  readonly paid?: string;
  readonly advance?: string;
  readonly refund?: string;
  readonly insurance?: string;
  readonly corporate?: string;
  readonly lastPayment?: string;
}

export interface WorkspaceStatusRibbonDisplay {
  readonly states?: readonly string[];
  readonly financialHealth?: string;
}

export interface WorkspaceJourneyStepDisplay {
  readonly label: string;
  readonly state: string;
}

export interface WorkspaceRightRailDisplay {
  readonly alerts?: readonly string[];
  readonly nextBestAction?: string;
  readonly recentDocuments?: readonly string[];
}

export function WorkspaceShell({ children }: { readonly children: ReactNode }) {
  return (
    <section className="space-y-6" aria-labelledby="enterprise-billing-workspace-title">
      <a
        href="#enterprise-workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to workspace content
      </a>
      {children}
    </section>
  );
}

export function WorkspaceLayout({
  top,
  main,
  rightRail,
}: {
  readonly top: ReactNode;
  readonly main: ReactNode;
  readonly rightRail: ReactNode;
}) {
  return (
    <div className="space-y-6">
      {top}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <main
          id="enterprise-workspace-main"
          className="min-w-0 space-y-4"
          aria-label="Patient financial workspace main content"
        >
          {main}
        </main>
        <aside className="hidden xl:block" aria-label="Workspace right rail">
          <div className="sticky top-4 space-y-4">{rightRail}</div>
        </aside>
        <div className="xl:hidden" aria-label="Workspace drawer preview">
          {rightRail}
        </div>
      </div>
    </div>
  );
}

export function WorkspaceStickyTop({ children }: { readonly children: ReactNode }) {
  return (
    <div className="sticky top-0 z-20 space-y-3 rounded-b-lg border-b border-gray-200 bg-gray-50/95 pb-3 backdrop-blur">
      {children}
    </div>
  );
}

export function WorkspaceHeader({ context }: { readonly context?: WorkspaceDisplayContext }) {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
      <div>
        <WorkspaceBreadcrumb context={context} />
        <h2
          id="enterprise-billing-workspace-title"
          className="mt-1 text-2xl font-bold text-gray-900"
        >
          Patient Financial Workspace
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Enterprise billing cockpit for patient financial operations.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="success">Primary Workspace</Badge>
        <button
          type="button"
          className="inline-flex min-w-64 items-center justify-between gap-3 rounded-md border border-gray-300 bg-white px-3 py-2 text-left text-sm text-gray-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-haspopup="dialog"
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen(true)}
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-4 w-4" aria-hidden="true" />
            Search patient, UHID, PFA, invoice
          </span>
          <kbd className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-xs text-gray-500">
            Ctrl K
          </kbd>
        </button>
      </div>
      <GlobalSearchBar
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        currentContext={context}
      />
    </header>
  );
}

export function PatientContextCard({ context }: { readonly context: WorkspaceDisplayContext }) {
  const patientName = context.patientName ?? 'Patient not selected';
  const patientNumber = context.patientNumber ?? 'PAT-000001';
  const pfaNumber = context.pfaNumber ?? 'PFA-000087';

  return (
    <Card shadow className="bg-white">
      <CardBody className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <UserRound className="h-5 w-5 text-blue-700" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-gray-900">{patientName}</h3>
              {context.emergency ? (
                <Badge variant="danger">Emergency</Badge>
              ) : (
                <Badge variant="outline">Routine</Badge>
              )}
              <Badge variant="outline">{context.visitType ?? 'OPD'}</Badge>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
              <span>UHID {context.uhid ?? patientNumber}</span>
              <span>{pfaNumber}</span>
              <span>{context.admissionStatus ?? 'Active'}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {['Open Profile', 'Copy IDs', 'Admission Details'].map((action) => (
              <Tooltip key={action} content={FUTURE_TOOLTIP}>
                <Button type="button" variant="secondary" size="sm" disabled>
                  {action}
                </Button>
              </Tooltip>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ContextMetric
            icon={<UserRound className="h-4 w-4" aria-hidden="true" />}
            label="Doctor"
            value={context.doctor ?? 'Not available'}
          />
          <ContextMetric
            icon={<ClipboardList className="h-4 w-4" aria-hidden="true" />}
            label="Department"
            value={context.department ?? 'Not available'}
          />
          <ContextMetric
            icon={<Bed className="h-4 w-4" aria-hidden="true" />}
            label="Room / Bed"
            value={`${context.room ?? 'N/A'} / ${context.bed ?? 'N/A'}`}
          />
          <ContextMetric
            icon={<Building2 className="h-4 w-4" aria-hidden="true" />}
            label="Payer"
            value={`${context.insuranceStatus ?? 'No insurance'} / ${context.corporateStatus ?? 'No corporate'}`}
          />
        </div>
      </CardBody>
    </Card>
  );
}

function ContextMetric({
  icon,
  label,
  value,
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-gray-200 bg-gray-50 p-3">
      <span className="mt-0.5 text-blue-700">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export function VisitSelector({ visits }: { readonly visits?: readonly WorkspaceVisitOption[] }) {
  return (
    <div className="relative">
      <CalendarDays
        className="pointer-events-none absolute left-3 top-10 z-10 h-4 w-4 text-blue-700"
        aria-hidden="true"
      />
      <WorkspaceVisitSelector visits={visits} />
      <ChevronDown
        className="pointer-events-none absolute right-3 top-10 z-10 h-4 w-4 text-gray-500"
        aria-hidden="true"
      />
    </div>
  );
}

export function FinancialStatusRibbon({
  status,
}: {
  readonly status?: WorkspaceStatusRibbonDisplay;
}) {
  const states = status?.states?.length ? status.states : ['Not Available'];

  const toneForState = (state: string) => {
    const normalized = state.toLowerCase();
    if (
      normalized.includes('settled') ||
      normalized.includes('ready') ||
      normalized.includes('healthy')
    )
      return 'green';
    if (
      normalized.includes('pending') ||
      normalized.includes('hold') ||
      normalized.includes('refund') ||
      normalized.includes('action')
    )
      return 'amber';
    return 'blue';
  };

  return (
    <div
      className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm"
      aria-label="Financial status ribbon"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase text-gray-500">Financial Health</span>
        <Badge variant="outline">{status?.financialHealth ?? 'Unknown'}</Badge>
        {states.map((state) => {
          const tone = toneForState(state);
          return (
            <span
              key={state}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                tone === 'green'
                  ? 'bg-green-50 text-green-700 ring-1 ring-green-200'
                  : tone === 'amber'
                    ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                    : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {state}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function FinancialSummaryGrid({ summary }: { readonly summary: WorkspaceSummaryDisplay }) {
  const cards = [
    ['Outstanding', summary.outstanding ?? 'Rs 0.00', 'text-amber-800'],
    ['Pending Charges', summary.pendingCharges ?? 'Rs 0.00', 'text-blue-800'],
    ['Paid', summary.paid ?? 'Not available', 'text-green-700'],
    ['Advance', summary.advance ?? 'Not available', 'text-blue-700'],
    ['Refund', summary.refund ?? 'Not available', 'text-violet-700'],
    ['Insurance', summary.insurance ?? 'Not available', 'text-gray-800'],
    ['Corporate', summary.corporate ?? 'Not available', 'text-gray-800'],
    ['Last Payment', summary.lastPayment ?? 'Not available', 'text-gray-800'],
  ] as const;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Financial summary">
      {cards.map(([label, value, color]) => (
        <Card key={label} className="bg-white">
          <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
          <p className={`mt-2 text-lg font-bold ${color}`}>{value}</p>
        </Card>
      ))}
    </div>
  );
}

export function JourneyPanel({
  steps,
}: {
  readonly steps?: readonly WorkspaceJourneyStepDisplay[];
}) {
  const displaySteps = steps?.length
    ? steps
    : [
        'Registration',
        'Consultation',
        'Lab',
        'Radiology',
        'Pharmacy',
        'Billing Review',
        'Invoice',
        'Payment',
        'Discharge',
      ].map((label) => ({ label, state: 'Pending' }));

  return (
    <section
      className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
      aria-labelledby="enterprise-journey-title"
    >
      <h3 id="enterprise-journey-title" className="text-base font-semibold text-gray-900">
        Patient Journey
      </h3>
      <div className="mt-3 overflow-x-auto">
        <ol className="flex min-w-max items-center gap-2" aria-label="Patient billing journey">
          {displaySteps.map((step, index) => (
            <li key={step.label} className="flex items-center gap-2">
              <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700">
                {step.label}
                <span className="ml-1 text-gray-500">({step.state})</span>
              </span>
              {index < displaySteps.length - 1 ? (
                <span className="text-gray-300" aria-hidden="true">
                  /
                </span>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SmartActionBar() {
  const actions = [
    ['Generate Invoice', ReceiptText],
    ['Receive Payment', CreditCard],
    ['Print Receipt', Printer],
    ['More', ClipboardList],
  ] as const;

  return (
    <div
      className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm"
      aria-label="Smart action bar"
    >
      <div className="flex flex-wrap gap-2">
        {actions.map(([label, Icon]) => (
          <Tooltip key={label} content={FUTURE_TOOLTIP}>
            <Button
              type="button"
              variant={label === 'Generate Invoice' ? 'primary' : 'secondary'}
              disabled
              leftIcon={<Icon className="h-4 w-4" aria-hidden="true" />}
            >
              {label}
            </Button>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}

export function WorkspaceRightRail({ rail }: { readonly rail?: WorkspaceRightRailDisplay }) {
  return (
    <div className="space-y-4">
      <AlertCard alerts={rail?.alerts} />
      <NextBestActionCard action={rail?.nextBestAction} />
      <RecentDocumentsCard documents={rail?.recentDocuments} />
    </div>
  );
}

export function AlertCard({ alerts }: { readonly alerts?: readonly string[] }) {
  const displayAlerts = alerts?.length ? alerts : ['No financial alerts available'];

  return (
    <Card shadow className="bg-white">
      <CardBody>
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-gray-900">Alerts</h3>
        </div>
        <ul className="mt-3 space-y-2 text-sm text-gray-600">
          {displayAlerts.map((alert) => (
            <li key={alert}>{alert}</li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}

export function NextBestActionCard({ action }: { readonly action?: string }) {
  return (
    <Card shadow className="bg-white">
      <CardBody>
        <div className="flex items-center gap-2">
          <WalletCards className="h-5 w-5 text-blue-700" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-gray-900">Next Best Action</h3>
        </div>
        <p className="mt-3 text-sm font-medium text-gray-900">
          {action ?? 'No recommendation available.'}
        </p>
        <p className="mt-1 text-sm text-gray-600">
          Read-only recommendation from currently available backend state.
        </p>
      </CardBody>
    </Card>
  );
}

export function RecentDocumentsCard({ documents }: { readonly documents?: readonly string[] }) {
  const displayDocuments = documents?.length ? documents : ['No recent documents available'];

  return (
    <Card shadow className="bg-white">
      <CardBody>
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-700" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-gray-900">Recent Documents</h3>
        </div>
        <div className="mt-3 space-y-2 text-sm text-gray-600">
          {displayDocuments.map((document) => (
            <p key={document}>{document}</p>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

export function WorkspaceLayoutConfigurationPanel() {
  return (
    <div className="sr-only" aria-label="Workspace layout configuration">
      {workspaceLayoutConfig.sections
        .filter((section) => section.enabled)
        .map((section) => (
          <span key={section.key}>{section.label}</span>
        ))}
    </div>
  );
}
