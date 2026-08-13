import { BillingSourceModule } from "@prisma/client";
import { BusinessRuleError } from "../../shared/errors/app-error";
import type { DepartmentChargeEvent, FinancialChargeIntakeContext } from "./charge-intake.types";

export interface FinancialChargeAdapter {
  supports(input: DepartmentChargeEvent): boolean;
  validate(context: FinancialChargeIntakeContext, input: DepartmentChargeEvent): Promise<void>;
  normalize(
    context: FinancialChargeIntakeContext,
    input: DepartmentChargeEvent
  ): Promise<DepartmentChargeEvent>;
}

export abstract class UnsupportedFinancialChargeAdapter implements FinancialChargeAdapter {
  public supports(input: DepartmentChargeEvent): boolean {
    void input;
    return false;
  }

  public validate(
    context: FinancialChargeIntakeContext,
    input: DepartmentChargeEvent
  ): Promise<void> {
    void context;
    void input;
    return Promise.reject(
      new BusinessRuleError(`${this.adapterName} charge adapter is not implemented`)
    );
  }

  public normalize(
    context: FinancialChargeIntakeContext,
    input: DepartmentChargeEvent
  ): Promise<DepartmentChargeEvent> {
    void context;
    void input;
    return Promise.reject(
      new BusinessRuleError(`${this.adapterName} charge adapter is not implemented`)
    );
  }

  protected abstract readonly adapterName: string;
}

export class DoctorChargeAdapter extends UnsupportedFinancialChargeAdapter {
  protected readonly adapterName = "Doctor";
}

export class LaboratoryChargeAdapter extends UnsupportedFinancialChargeAdapter {
  protected readonly adapterName = "Laboratory";

  public override supports(input: DepartmentChargeEvent): boolean {
    return input.sourceModule === BillingSourceModule.LABORATORY;
  }

  public override validate(
    context: FinancialChargeIntakeContext,
    input: DepartmentChargeEvent
  ): Promise<void> {
    void context;
    if (!this.supports(input)) {
      return Promise.reject(
        new BusinessRuleError("Laboratory charge adapter only supports laboratory events")
      );
    }
    if (!input.sourceReference) {
      return Promise.reject(new BusinessRuleError("Laboratory source reference is required"));
    }
    if (input.items.length !== 1) {
      return Promise.reject(
        new BusinessRuleError("Laboratory charge events must contain one lab order item")
      );
    }
    if (!input.items[0]?.sourceReference) {
      return Promise.reject(new BusinessRuleError("Laboratory item source reference is required"));
    }
    return Promise.resolve();
  }

  public override normalize(
    context: FinancialChargeIntakeContext,
    input: DepartmentChargeEvent
  ): Promise<DepartmentChargeEvent> {
    void context;
    return Promise.resolve(input);
  }
}

export class RadiologyChargeAdapter extends UnsupportedFinancialChargeAdapter {
  protected readonly adapterName = "Radiology";

  public override supports(input: DepartmentChargeEvent): boolean {
    return input.sourceModule === BillingSourceModule.RADIOLOGY;
  }

  public override validate(
    context: FinancialChargeIntakeContext,
    input: DepartmentChargeEvent
  ): Promise<void> {
    void context;
    if (!this.supports(input)) {
      return Promise.reject(
        new BusinessRuleError("Radiology charge adapter only supports radiology events")
      );
    }
    if (!input.sourceReference) {
      return Promise.reject(new BusinessRuleError("Radiology source reference is required"));
    }
    if (input.items.length !== 1) {
      return Promise.reject(
        new BusinessRuleError("Radiology charge events must contain one radiology order item")
      );
    }
    if (!input.items[0]?.sourceReference) {
      return Promise.reject(new BusinessRuleError("Radiology item source reference is required"));
    }
    return Promise.resolve();
  }

  public override normalize(
    context: FinancialChargeIntakeContext,
    input: DepartmentChargeEvent
  ): Promise<DepartmentChargeEvent> {
    void context;
    return Promise.resolve(input);
  }
}

export class PharmacyChargeAdapter extends UnsupportedFinancialChargeAdapter {
  protected readonly adapterName = "Pharmacy";
}

export class ProcedureChargeAdapter extends UnsupportedFinancialChargeAdapter {
  protected readonly adapterName = "Procedure";
}

export class RoomChargeAdapter extends UnsupportedFinancialChargeAdapter {
  protected readonly adapterName = "Room";
}

export class NursingChargeAdapter extends UnsupportedFinancialChargeAdapter {
  protected readonly adapterName = "Nursing";
}

export const financialChargeAdapters: readonly FinancialChargeAdapter[] = [
  new DoctorChargeAdapter(),
  new LaboratoryChargeAdapter(),
  new RadiologyChargeAdapter(),
  new PharmacyChargeAdapter(),
  new ProcedureChargeAdapter(),
  new RoomChargeAdapter(),
  new NursingChargeAdapter()
];
