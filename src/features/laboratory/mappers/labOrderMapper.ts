import type {
  LabOrderItemResponseDto,
  LabOrderItemViewModel,
  LabOrderResponseDto,
  LabOrderViewModel,
} from '../types';
import { formatLabDateTime, formatPersonName } from '../utils';
import { mapLabOrderItemStatus, mapLabOrderStatus } from './statusMapper';
import { mapLabPriority } from './priorityMapper';

export const mapLabOrderItemToViewModel = (
  item: LabOrderItemResponseDto
): LabOrderItemViewModel => ({
  ...item,
  testDisplayName: `${item.testCodeSnapshot} - ${item.testNameSnapshot}`,
  statusDisplay: mapLabOrderItemStatus(item.status),
});

export const mapLabOrderToViewModel = (order: LabOrderResponseDto): LabOrderViewModel => ({
  ...order,
  patientName: formatPersonName(order.patient),
  doctorName: formatPersonName(order.doctor),
  statusDisplay: mapLabOrderStatus(order.status),
  priorityDisplay: mapLabPriority(order.priority),
  orderDateLabel: formatLabDateTime(order.orderDate),
});
