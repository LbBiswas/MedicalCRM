import type {
  LabOrderItemResponseDto,
  LabOrderResponseDto,
  LabResultResponseDto,
  LabTestResponseDto,
  PatientLabHistoryResponseDto,
} from './api';

export interface SelectOptionViewModel {
  readonly label: string;
  readonly value: string;
  readonly disabled?: boolean;
}

export interface StatusDisplayViewModel {
  readonly label: string;
  readonly variant: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
}

export interface LabTestViewModel extends LabTestResponseDto {
  readonly displayName: string;
  readonly categoryLabel: string;
  readonly priceLabel: string;
  readonly activeLabel: string;
}

export interface LabOrderViewModel extends LabOrderResponseDto {
  readonly patientName: string;
  readonly doctorName: string;
  readonly statusDisplay: StatusDisplayViewModel;
  readonly priorityDisplay: StatusDisplayViewModel;
  readonly orderDateLabel: string;
}

export interface LabOrderItemViewModel extends LabOrderItemResponseDto {
  readonly testDisplayName: string;
  readonly statusDisplay: StatusDisplayViewModel;
}

export interface LabResultViewModel extends LabResultResponseDto {
  readonly resultSummary: string;
  readonly statusDisplay: StatusDisplayViewModel;
}

export interface PatientLabHistoryViewModel extends PatientLabHistoryResponseDto {
  readonly doctorName: string;
  readonly verifiedAtLabel: string;
  readonly publishedAtLabel: string;
}
