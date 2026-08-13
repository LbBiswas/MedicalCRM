import type { BadgeVariant } from '../../../components/shared/Badge/Badge.types';
import {
  CHARGE_SHEET_MAX_ITEMS,
  CHARGE_SHEET_STATUS,
  CHARGE_SHEET_UUID_PATTERN,
} from '../constants';
import type {
  BillingServiceVersionLookupDto,
  ChargeSheetItemDto,
  ChargeSheetResponseDto,
  ChargeSheetSourceModule,
  ChargeSheetStatus,
  CreateChargeSheetDto,
  CreateChargeSheetItemDto,
  UpdateChargeSheetDto,
} from '../types';

export function formatChargeSheetCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
    style: 'currency',
  }).format(value);
}

export function formatChargeSheetDate(value: string | null): string {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function getChargeSheetPatientName(chargeSheet: ChargeSheetResponseDto): string {
  const patient = chargeSheet.patient;
  if (!patient) return chargeSheet.patientId;

  const fullName = `${patient.firstName} ${patient.lastName}`.trim();
  return fullName || patient.patientId;
}

export function getChargeSheetStatusLabel(status: string): string {
  return status
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getChargeSheetStatusVariant(status: ChargeSheetStatus): BadgeVariant {
  if (status === CHARGE_SHEET_STATUS.POSTED || status === CHARGE_SHEET_STATUS.VERIFIED)
    return 'success';
  if (status === CHARGE_SHEET_STATUS.SUBMITTED) return 'info';
  if (status === CHARGE_SHEET_STATUS.CANCELLED) return 'danger';
  if (status === CHARGE_SHEET_STATUS.ARCHIVED) return 'outline';
  return 'warning';
}

export function getChargeSheetItemServiceName(item: ChargeSheetItemDto): string {
  const snapshot = item.serviceSnapshot;
  if (
    typeof snapshot === 'object' &&
    snapshot !== null &&
    'serviceName' in snapshot &&
    typeof snapshot.serviceName === 'string'
  ) {
    return snapshot.serviceName;
  }

  return item.serviceVersionId ?? 'N/A';
}

export function formatChargeSheetSourceModule(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export interface ChargeSheetItemFormState {
  readonly serviceVersionId: string;
  readonly quantity: string;
  readonly sourceReference: string;
  readonly selectedService?: BillingServiceVersionLookupDto | null;
}

export interface ChargeSheetFormState {
  readonly patientId: string;
  readonly sourceDepartmentId: string;
  readonly sourceModule: ChargeSheetSourceModule | '';
  readonly sourceReference: string;
  readonly expectedVersion: string;
  readonly items: readonly ChargeSheetItemFormState[];
}

export type ChargeSheetFormErrors = Partial<
  Record<
    | 'patientId'
    | 'sourceDepartmentId'
    | 'sourceModule'
    | 'sourceReference'
    | 'expectedVersion'
    | 'items',
    string
  >
>;

export function createEmptyChargeSheetItem(): ChargeSheetItemFormState {
  return {
    quantity: '1',
    serviceVersionId: '',
    sourceReference: '',
    selectedService: null,
  };
}

export function createInitialChargeSheetFormState(
  sourceModule: ChargeSheetSourceModule
): ChargeSheetFormState {
  return {
    expectedVersion: '',
    items: [createEmptyChargeSheetItem()],
    patientId: '',
    sourceDepartmentId: '',
    sourceModule,
    sourceReference: '',
  };
}

export function mapChargeSheetToFormState(
  chargeSheet: ChargeSheetResponseDto
): ChargeSheetFormState {
  const items = chargeSheet.items
    .filter((item) => Boolean(item.serviceVersionId))
    .map((item) => ({
      quantity: String(item.quantity),
      serviceVersionId: item.serviceVersionId ?? '',
      selectedService: mapServiceSnapshotToLookup(item),
      sourceReference: item.sourceReference ?? '',
    }));

  return {
    expectedVersion: String(chargeSheet.version),
    items: items.length > 0 ? items : [createEmptyChargeSheetItem()],
    patientId: chargeSheet.patientId,
    sourceDepartmentId: chargeSheet.sourceDepartmentId ?? '',
    sourceModule: chargeSheet.sourceModule,
    sourceReference: chargeSheet.sourceReference ?? '',
  };
}

function validateOptionalUuid(value: string): boolean {
  return value.trim() === '' || CHARGE_SHEET_UUID_PATTERN.test(value.trim());
}

export function validateChargeSheetForm(
  state: ChargeSheetFormState,
  mode: 'create' | 'update'
): ChargeSheetFormErrors {
  const errors: ChargeSheetFormErrors = {};

  if (mode === 'create') {
    const patientId = state.patientId.trim();
    if (!patientId) {
      errors.patientId = 'Patient selection is required.';
    } else if (!CHARGE_SHEET_UUID_PATTERN.test(patientId)) {
      errors.patientId = 'Selected patient is invalid. Search and select the patient again.';
    }
  }

  if (!validateOptionalUuid(state.sourceDepartmentId)) {
    errors.sourceDepartmentId = 'Source department reference is not valid.';
  }

  if (!state.sourceModule) {
    errors.sourceModule = 'Source module is required.';
  }

  if (state.sourceReference.trim().length > 120) {
    errors.sourceReference = 'Source reference must be 120 characters or fewer.';
  }

  if (mode === 'update') {
    const version = Number(state.expectedVersion);
    if (!Number.isInteger(version) || version < 1) {
      errors.expectedVersion = 'Expected version is required for optimistic locking.';
    }
  }

  if (state.items.length < 1) {
    errors.items = 'At least one charge item is required.';
  } else if (state.items.length > CHARGE_SHEET_MAX_ITEMS) {
    errors.items = `A charge sheet can contain at most ${CHARGE_SHEET_MAX_ITEMS} items.`;
  } else {
    const serviceVersionIds = state.items
      .map((item) => item.serviceVersionId.trim())
      .filter(Boolean);
    if (serviceVersionIds.length !== state.items.length) {
      errors.items = 'Every item requires a selected billing service.';
    } else if (!serviceVersionIds.every((id) => CHARGE_SHEET_UUID_PATTERN.test(id))) {
      errors.items =
        'Every selected billing service is invalid. Search and select the service again.';
    } else if (new Set(serviceVersionIds).size !== serviceVersionIds.length) {
      errors.items = 'Duplicate service versions are not allowed.';
    } else if (
      state.items.some((item) => {
        const quantity = Number(item.quantity);
        return !Number.isFinite(quantity) || quantity <= 0;
      })
    ) {
      errors.items = 'Every item quantity must be greater than zero.';
    } else if (state.items.some((item) => item.sourceReference.trim().length > 120)) {
      errors.items = 'Item source references must be 120 characters or fewer.';
    }
  }

  return errors;
}

function mapServiceSnapshotToLookup(
  item: ChargeSheetItemDto
): BillingServiceVersionLookupDto | null {
  const snapshot = item.serviceSnapshot;
  if (typeof snapshot !== 'object' || snapshot === null || !item.serviceVersionId) return null;

  const record = snapshot as Record<string, unknown>;
  const serviceName = typeof record.serviceName === 'string' ? record.serviceName : undefined;
  const serviceCode = typeof record.serviceCode === 'string' ? record.serviceCode : undefined;
  const category = typeof record.category === 'string' ? record.category : undefined;
  const unit = typeof record.unit === 'string' ? record.unit : undefined;
  const price =
    typeof record.price === 'number' ? record.price : item.amount / Math.max(item.quantity, 1);

  if (!serviceName || !serviceCode || !category || !unit) return null;

  return {
    approvalStatus: 'APPROVED',
    category,
    effectiveFrom: item.createdAt,
    effectiveTo: null,
    price,
    serviceCode,
    serviceId: '',
    serviceName,
    serviceVersionId: item.serviceVersionId,
    status: 'ACTIVE',
    unit,
    versionNumber: 1,
  };
}

export function hasChargeSheetFormErrors(errors: ChargeSheetFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}

function mapItemsForRequest(
  items: readonly ChargeSheetItemFormState[]
): readonly CreateChargeSheetItemDto[] {
  return items.map((item) => ({
    quantity: Number(item.quantity),
    serviceVersionId: item.serviceVersionId.trim(),
    ...(item.sourceReference.trim() ? { sourceReference: item.sourceReference.trim() } : {}),
  }));
}

export function buildCreateChargeSheetPayload(state: ChargeSheetFormState): CreateChargeSheetDto {
  return {
    items: mapItemsForRequest(state.items),
    patientId: state.patientId.trim(),
    sourceModule: state.sourceModule as ChargeSheetSourceModule,
    ...(state.sourceDepartmentId.trim()
      ? { sourceDepartmentId: state.sourceDepartmentId.trim() }
      : {}),
    ...(state.sourceReference.trim() ? { sourceReference: state.sourceReference.trim() } : {}),
  };
}

export function buildUpdateChargeSheetPayload(state: ChargeSheetFormState): UpdateChargeSheetDto {
  return {
    expectedVersion: Number(state.expectedVersion),
    items: mapItemsForRequest(state.items),
    sourceDepartmentId: state.sourceDepartmentId.trim() || null,
    sourceReference: state.sourceReference.trim() || null,
  };
}
