import { BillingSourceModule } from "@prisma/client";
import { AppointmentConsultationChargeAutomationService } from "../../src/modules/appointments/appointments-consultation-charge.service";
import { BusinessRuleError } from "../../src/shared/errors/app-error";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const doctorId = "33333333-3333-4333-8333-333333333333";
const otherDoctorId = "33333333-3333-4333-8333-333333333334";
const departmentId = "44444444-4444-4444-8444-444444444444";
const userId = "55555555-5555-4555-8555-555555555555";
const serviceVersionId = "66666666-6666-4666-8666-666666666666";
const doctorServiceVersionId = "77777777-7777-4777-8777-777777777777";
const departmentServiceVersionId = "77777777-7777-4777-8777-777777777778";
const invalidServiceVersionId = "77777777-7777-4777-8777-777777777779";

const appointment = {
  id: "88888888-8888-4888-8888-888888888888",
  hospitalId,
  patientId,
  doctorId,
  departmentId,
  appointmentNumber: "VIS2026000001",
  status: "confirmed",
  deletedAt: null
};

const context = {
  hospitalId,
  actorUserId: userId,
  requestId: "REQ-1",
  correlationId: "CORR-1"
};

function configuration(value: Record<string, unknown>) {
  return {
    id: "99999999-9999-4999-8999-999999999999",
    hospitalId,
    configurationCode: "OPD_CONSULTATION_SERVICE_MAPPING",
    configurationCategory: "CONSULTATION",
    configurationValue: value,
    status: "ACTIVE",
    effectiveFrom: null,
    effectiveTo: null,
    createdBy: userId,
    updatedBy: null,
    createdAt: new Date("2026-08-01T00:00:00.000Z"),
    updatedAt: new Date("2026-08-01T00:00:00.000Z"),
    version: 1
  } as never;
}

function fixture(
  input: {
    readonly existingCharge?: unknown;
    readonly configurations?: readonly unknown[];
  } = {}
) {
  const repository = {
    findPatientChargeBySourceReference: jest.fn().mockResolvedValue(input.existingCharge ?? null),
    findActiveBillingConfigurations: jest
      .fn()
      .mockResolvedValue(
        input.configurations ?? [configuration({ defaultServiceVersionId: serviceVersionId })]
      ),
    findApprovedBillingServiceVersion: jest.fn().mockImplementation((_, id: string) => {
      if (id === invalidServiceVersionId) return Promise.resolve(null);
      return Promise.resolve({ id });
    })
  };
  const chargeIntake = {
    submitToBillingCore: jest.fn().mockResolvedValue({
      id: "charge-sheet-id",
      chargeSheetNumber: "CS2026000001"
    })
  };
  const service = new AppointmentConsultationChargeAutomationService(repository, chargeIntake);
  return { service, repository, chargeIntake };
}

describe("appointment consultation charge automation", () => {
  it("creates a consultation charge through charge intake for confirmed appointments", async () => {
    const { service, repository, chargeIntake } = fixture();

    const result = await service.provisionForConfirmedAppointment(context, appointment);

    expect(repository.findPatientChargeBySourceReference).toHaveBeenCalledWith(
      hospitalId,
      "VIS2026000001:CONSULTATION"
    );
    expect(chargeIntake.submitToBillingCore).toHaveBeenCalledWith(context, {
      patientId,
      sourceModule: BillingSourceModule.APPOINTMENT,
      sourceDepartmentId: departmentId,
      sourceReference: "VIS2026000001:CONSULTATION",
      items: [
        {
          serviceVersionId,
          quantity: 1,
          sourceReference: "VIS2026000001:CONSULTATION"
        }
      ]
    });
    expect(result).toMatchObject({
      status: "created",
      sourceReference: "VIS2026000001:CONSULTATION",
      chargeSheetNumber: "CS2026000001"
    });
  });

  it("does not create duplicate consultation charges for repeated confirmation events", async () => {
    const { service, chargeIntake } = fixture({
      existingCharge: { id: "charge-id", chargeNumber: "CHG2026000001" }
    });

    const result = await service.provisionForConfirmedAppointment(context, appointment);

    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      status: "existing",
      chargeNumber: "CHG2026000001"
    });
  });

  it("uses doctor-specific consultation service mapping before default mapping", async () => {
    const { service, chargeIntake } = fixture({
      configurations: [
        configuration({
          defaultServiceVersionId: serviceVersionId,
          doctorMappings: {
            [otherDoctorId]: serviceVersionId,
            [doctorId]: doctorServiceVersionId
          }
        })
      ]
    });

    await service.provisionForConfirmedAppointment(context, appointment);

    expect(chargeIntake.submitToBillingCore).toHaveBeenCalledWith(
      context,
      expect.objectContaining({
        items: [expect.objectContaining({ serviceVersionId: doctorServiceVersionId })]
      })
    );
  });

  it("uses enterprise doctor mapping before department and hospital default mappings", async () => {
    const { service, chargeIntake } = fixture({
      configurations: [
        configuration({
          mappings: [
            {
              configurationKey: "OPD_CONSULTATION",
              hospitalId,
              departmentId,
              serviceVersionId: departmentServiceVersionId,
              status: "ACTIVE",
              priority: 10,
              businessIdentifier: "CFG-CONS-DEPT-001"
            },
            {
              configurationKey: "OPD_CONSULTATION",
              hospitalId,
              doctorId,
              serviceVersionId: doctorServiceVersionId,
              status: "ACTIVE",
              priority: 1,
              businessIdentifier: "CFG-CONS-DOC-001"
            },
            {
              configurationKey: "OPD_CONSULTATION",
              hospitalId,
              serviceVersionId,
              status: "ACTIVE",
              priority: 100,
              businessIdentifier: "CFG-CONS-HOSP-001"
            }
          ]
        })
      ]
    });

    await service.provisionForConfirmedAppointment(context, appointment);

    expect(chargeIntake.submitToBillingCore).toHaveBeenCalledWith(
      context,
      expect.objectContaining({
        items: [expect.objectContaining({ serviceVersionId: doctorServiceVersionId })]
      })
    );
  });

  it("uses department mapping before hospital default when doctor mapping is absent", async () => {
    const { service, chargeIntake } = fixture({
      configurations: [
        configuration({
          mappings: [
            {
              configurationKey: "OPD_CONSULTATION",
              hospitalId,
              departmentId,
              serviceVersionId: departmentServiceVersionId,
              status: "ACTIVE"
            },
            {
              configurationKey: "OPD_CONSULTATION",
              hospitalId,
              serviceVersionId,
              status: "ACTIVE"
            }
          ]
        })
      ]
    });

    await service.provisionForConfirmedAppointment(context, appointment);

    expect(chargeIntake.submitToBillingCore).toHaveBeenCalledWith(
      context,
      expect.objectContaining({
        items: [expect.objectContaining({ serviceVersionId: departmentServiceVersionId })]
      })
    );
  });

  it("ignores inactive, expired, and wrong-hospital mappings", async () => {
    const { service, chargeIntake } = fixture({
      configurations: [
        configuration({
          mappings: [
            {
              hospitalId,
              doctorId,
              serviceVersionId: invalidServiceVersionId,
              status: "INACTIVE"
            },
            {
              hospitalId,
              doctorId,
              serviceVersionId: invalidServiceVersionId,
              status: "ACTIVE",
              effectiveTo: "2026-07-31"
            },
            {
              hospitalId: "11111111-1111-4111-8111-111111111112",
              doctorId,
              serviceVersionId: invalidServiceVersionId,
              status: "ACTIVE"
            },
            {
              hospitalId,
              serviceVersionId,
              status: "ACTIVE"
            }
          ]
        })
      ]
    });

    await service.provisionForConfirmedAppointment(context, appointment);

    expect(chargeIntake.submitToBillingCore).toHaveBeenCalledWith(
      context,
      expect.objectContaining({
        items: [expect.objectContaining({ serviceVersionId })]
      })
    );
  });

  it("rejects duplicate active mappings with the same scope and priority", async () => {
    const { service, chargeIntake } = fixture({
      configurations: [
        configuration({
          mappings: [
            {
              hospitalId,
              doctorId,
              serviceVersionId: doctorServiceVersionId,
              status: "ACTIVE",
              priority: 5
            },
            { hospitalId, doctorId, serviceVersionId, status: "ACTIVE", priority: 5 }
          ]
        })
      ]
    });

    await expect(
      service.provisionForConfirmedAppointment(context, appointment)
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });

  it("rejects mappings pointing to inactive or unapproved service versions", async () => {
    const { service, chargeIntake } = fixture({
      configurations: [
        configuration({
          mappings: [
            { hospitalId, doctorId, serviceVersionId: invalidServiceVersionId, status: "ACTIVE" }
          ]
        })
      ]
    });

    await expect(
      service.provisionForConfirmedAppointment(context, appointment)
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });

  it("rejects confirmed appointments when consultation mapping configuration is missing", async () => {
    const { service, chargeIntake } = fixture({ configurations: [] });

    await expect(
      service.provisionForConfirmedAppointment(context, appointment)
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });

  it("skips appointments that are not confirmed", async () => {
    const { service, chargeIntake } = fixture();

    const result = await service.provisionForConfirmedAppointment(context, {
      ...appointment,
      status: "scheduled"
    });

    expect(result).toEqual({ status: "skipped" });
    expect(chargeIntake.submitToBillingCore).not.toHaveBeenCalled();
  });
});
