import { BusinessRuleError } from "../../shared/errors/app-error";
import type { AppointmentStatus } from "./appointments.validators";

const transitions: Record<AppointmentStatus, readonly AppointmentStatus[]> = {
  draft: ["scheduled", "cancelled"],
  scheduled: ["confirmed", "cancelled", "no_show"],
  confirmed: ["checked_in", "completed", "cancelled", "no_show"],
  checked_in: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: []
};

export function assertAppointmentStatusTransition(
  currentStatus: AppointmentStatus,
  nextStatus: AppointmentStatus
): void {
  if (currentStatus === nextStatus) return;
  if (!transitions[currentStatus].includes(nextStatus)) {
    throw new BusinessRuleError(
      `Invalid appointment status transition from ${currentStatus} to ${nextStatus}`
    );
  }
}

export function isActiveSlotStatus(status: string): boolean {
  return status !== "cancelled" && status !== "no_show";
}
