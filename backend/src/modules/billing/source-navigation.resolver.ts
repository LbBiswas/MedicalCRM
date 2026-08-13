import { BillingSourceModule } from "@prisma/client";
import { prisma } from "../../database/prisma";
import type { PendingChargeSourceNavigationReadModel } from "./charge-aggregation.types";

export interface SourceNavigationResolutionInput {
  readonly hospitalId: string;
  readonly sourceModule: BillingSourceModule;
  readonly sourceReference: string | null;
}

export interface SourceNavigationResolver {
  resolve(
    input: readonly SourceNavigationResolutionInput[]
  ): Promise<ReadonlyMap<string, PendingChargeSourceNavigationReadModel>>;
}

const RADIOLOGY_ORDER_PERMISSION = "radiology.orders.read";
const LAB_ORDER_PERMISSION = "lab_orders.read";
const APPOINTMENT_PERMISSION = "appointments.read";

export class PrismaSourceNavigationResolver implements SourceNavigationResolver {
  public async resolve(
    input: readonly SourceNavigationResolutionInput[]
  ): Promise<ReadonlyMap<string, PendingChargeSourceNavigationReadModel>> {
    const entries = await Promise.all(input.map((item) => this.resolveOne(item)));
    return new Map(
      entries.map((entry) => [
        sourceNavigationKey(entry.sourceModule, entry.sourceReference),
        entry
      ])
    );
  }

  private async resolveOne(
    input: SourceNavigationResolutionInput
  ): Promise<PendingChargeSourceNavigationReadModel> {
    if (input.sourceModule === BillingSourceModule.RADIOLOGY) {
      return this.resolveRadiology(input);
    }
    if (input.sourceModule === BillingSourceModule.LABORATORY) {
      return this.resolveLaboratory(input);
    }
    if (input.sourceModule === BillingSourceModule.APPOINTMENT) {
      return this.resolveAppointment(input);
    }

    return baseNavigation(input);
  }

  private async resolveRadiology(
    input: SourceNavigationResolutionInput
  ): Promise<PendingChargeSourceNavigationReadModel> {
    const parsed = parseRadiologySourceReference(input.sourceReference);
    if (!parsed) return baseNavigation(input);

    const order = await prisma.radiologyOrder.findFirst({
      where: {
        hospitalId: input.hospitalId,
        orderNumber: parsed.orderNumber,
        deletedAt: null
      },
      select: {
        orderNumber: true,
        items: {
          where: { lineNumber: parsed.lineNumber },
          select: {
            lineNumber: true,
            serviceNumberSnapshot: true,
            serviceNameSnapshot: true,
            testNameSnapshot: true
          },
          take: 1
        }
      }
    });

    const item = order?.items[0];
    if (!order || !item) return baseNavigation(input);

    return {
      sourceModule: input.sourceModule,
      sourceReference: input.sourceReference,
      sourceBusinessIdentifier: order.orderNumber,
      sourceLineNumber: item.lineNumber,
      sourceServiceIdentifier: item.serviceNumberSnapshot,
      sourceDisplayName: item.serviceNameSnapshot,
      targetRoute: `/radiology/orders/${order.orderNumber}`,
      requiredPermission: RADIOLOGY_ORDER_PERMISSION
    };
  }

  private async resolveLaboratory(
    input: SourceNavigationResolutionInput
  ): Promise<PendingChargeSourceNavigationReadModel> {
    const parsed = parseLaboratorySourceReference(input.sourceReference);
    if (!parsed) return baseNavigation(input);

    const order = await prisma.labOrder.findFirst({
      where: {
        hospitalId: input.hospitalId,
        orderNumber: parsed.orderNumber,
        deletedAt: null
      },
      select: {
        orderNumber: true,
        items: {
          where: { lineNumber: parsed.lineNumber },
          select: {
            lineNumber: true,
            testCodeSnapshot: true,
            testNameSnapshot: true
          },
          take: 1
        }
      }
    });

    const item = order?.items[0];
    if (!order || !item) return baseNavigation(input);

    return {
      sourceModule: input.sourceModule,
      sourceReference: input.sourceReference,
      sourceBusinessIdentifier: order.orderNumber,
      sourceLineNumber: item.lineNumber,
      sourceServiceIdentifier: item.testCodeSnapshot,
      sourceDisplayName: item.testNameSnapshot,
      targetRoute: `/laboratory/orders/${order.orderNumber}`,
      requiredPermission: LAB_ORDER_PERMISSION
    };
  }

  private async resolveAppointment(
    input: SourceNavigationResolutionInput
  ): Promise<PendingChargeSourceNavigationReadModel> {
    const parsed = parseAppointmentSourceReference(input.sourceReference);
    if (!parsed) return baseNavigation(input);

    const appointment = await prisma.appointment.findFirst({
      where: {
        hospitalId: input.hospitalId,
        appointmentNumber: parsed.appointmentNumber,
        deletedAt: null
      },
      select: {
        appointmentNumber: true
      }
    });

    if (!appointment) return baseNavigation(input);

    return {
      sourceModule: input.sourceModule,
      sourceReference: input.sourceReference,
      sourceBusinessIdentifier: appointment.appointmentNumber,
      sourceLineNumber: null,
      sourceServiceIdentifier: null,
      sourceDisplayName: "Consultation",
      targetRoute: `/appointments/${appointment.appointmentNumber}`,
      requiredPermission: APPOINTMENT_PERMISSION
    };
  }
}

export function sourceNavigationKey(
  sourceModule: BillingSourceModule,
  sourceReference: string | null
): string {
  return `${sourceModule}:${sourceReference ?? ""}`;
}

function baseNavigation(
  input: SourceNavigationResolutionInput
): PendingChargeSourceNavigationReadModel {
  return {
    sourceModule: input.sourceModule,
    sourceReference: input.sourceReference,
    sourceBusinessIdentifier: null,
    sourceLineNumber: null,
    sourceServiceIdentifier: null,
    sourceDisplayName: null,
    targetRoute: null,
    requiredPermission: null
  };
}

function parseRadiologySourceReference(
  sourceReference: string | null
): { readonly orderNumber: string; readonly lineNumber: number } | null {
  if (!sourceReference) return null;
  const match = /^(RAD\d+):ITEM:(\d+):RADIOLOGY$/.exec(sourceReference);
  if (!match) return null;
  const [, orderNumber, line] = match;
  if (!orderNumber || !line) return null;
  return { orderNumber, lineNumber: Number(line) };
}

function parseLaboratorySourceReference(
  sourceReference: string | null
): { readonly orderNumber: string; readonly lineNumber: number } | null {
  if (!sourceReference) return null;
  const match = /^(LAB\d+):ITEM:(\d+):LAB(?:ORATORY)?$/.exec(sourceReference);
  if (!match) return null;
  const [, orderNumber, line] = match;
  if (!orderNumber || !line) return null;
  return { orderNumber, lineNumber: Number(line) };
}

function parseAppointmentSourceReference(
  sourceReference: string | null
): { readonly appointmentNumber: string } | null {
  if (!sourceReference) return null;
  const match = /^(APT\d+):CONSULTATION$/.exec(sourceReference);
  if (!match) return null;
  const [, appointmentNumber] = match;
  if (!appointmentNumber) return null;
  return { appointmentNumber };
}

export const sourceNavigationResolver = new PrismaSourceNavigationResolver();
