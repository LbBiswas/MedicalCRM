import { LAB_ORDER_ITEM_STATUS, LAB_ORDER_STATUS } from '../constants';
import type { LabOrderItemStatus, LabOrderStatus } from '../types';

export const isTerminalLabOrderStatus = (status: LabOrderStatus): boolean =>
  status === LAB_ORDER_STATUS.COMPLETED || status === LAB_ORDER_STATUS.CANCELLED;

export const isTerminalLabOrderItemStatus = (status: LabOrderItemStatus): boolean =>
  status === LAB_ORDER_ITEM_STATUS.COMPLETED || status === LAB_ORDER_ITEM_STATUS.CANCELLED;
