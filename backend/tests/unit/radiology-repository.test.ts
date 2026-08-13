import { RADIOLOGY_ORDER_STATUS } from "../../src/modules/radiology/radiology.constants";
import { PrismaRadiologyRepository } from "../../src/modules/radiology/radiology.repository";

describe("PrismaRadiologyRepository", () => {
  it("persists the resolved radiology service charge as the order item price snapshot", async () => {
    const hospitalId = "11111111-1111-4111-8111-111111111111";
    const orderId = "22222222-2222-4222-8222-222222222222";
    const patientId = "33333333-3333-4333-8333-333333333333";
    const serviceId = "44444444-4444-4444-8444-444444444444";
    const actorUserId = "55555555-5555-4555-8555-555555555555";
    const queryRawUnsafe = jest
      .fn<Promise<Record<string, unknown>[]>, [string, ...unknown[]]>()
      .mockResolvedValueOnce([{ id: orderId }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          id: orderId,
          hospital_id: hospitalId,
          order_number: "RAD2026000100",
          patient_id: patientId,
          doctor_id: null,
          department_id: null,
          appointment_id: null,
          encounter_id: null,
          pfa_id: null,
          status: RADIOLOGY_ORDER_STATUS.ORDERED,
          source_type: null,
          source_reference: null,
          priority: "ROUTINE",
          order_date: new Date("2026-08-10T09:00:00.000Z"),
          scheduled_at: null,
          imaging_started_at: null,
          imaging_completed_at: null,
          result_pending_at: null,
          approved_at: null,
          notes: null,
          cancellation_reason: null,
          cancelled_at: null,
          cancelled_by: null,
          rejection_reason: null,
          repeat_reason: null,
          created_by: actorUserId,
          updated_by: null,
          deleted_by: null,
          created_at: new Date("2026-08-10T09:00:00.000Z"),
          updated_at: new Date("2026-08-10T09:00:00.000Z"),
          version: 1,
          patientBusinessId: "PAT20260001",
          patientFirstName: "QA",
          patientLastName: "Patient"
        }
      ])
      .mockResolvedValueOnce([
        {
          id: "66666666-6666-4666-8666-666666666666",
          radiologyOrderId: orderId,
          radiologyTestId: null,
          radiologyServiceId: serviceId,
          lineNumber: 1,
          status: RADIOLOGY_ORDER_STATUS.ORDERED,
          priceSnapshot: 3500,
          testCodeSnapshot: "RSV2026000100",
          testNameSnapshot: "MRI Brain Enterprise Certification QA",
          categorySnapshot: "OTHER",
          serviceNumberSnapshot: "RSV2026000100",
          serviceNameSnapshot: "MRI Brain Enterprise Certification QA",
          serviceCategorySnapshot: "MRI",
          clinicalDescriptionSnapshot: null,
          preparationInstructionsSnapshot: null,
          estimatedDurationMinutesSnapshot: 45,
          modalitySnapshot: null,
          bodyPartSnapshot: null,
          imagingStartedAt: null,
          imagingCompletedAt: null,
          resultPendingAt: null,
          approvedAt: null,
          cancellationReason: null,
          cancelledAt: null,
          rejectionReason: null,
          repeatReason: null,
          updatedBy: null,
          createdAt: new Date("2026-08-10T09:00:00.000Z"),
          updatedAt: new Date("2026-08-10T09:00:00.000Z"),
          version: 1
        }
      ]);
    const repository = new PrismaRadiologyRepository({ $queryRawUnsafe: queryRawUnsafe } as never);

    const result = await repository.createRadiologyOrderFromServices({
      hospitalId,
      patientId,
      createdBy: actorUserId,
      orderNumber: "RAD2026000100",
      status: RADIOLOGY_ORDER_STATUS.ORDERED,
      priority: "ROUTINE",
      items: [
        {
          radiologyServiceId: serviceId,
          lineNumber: 1,
          serviceNumberSnapshot: "RSV2026000100",
          serviceNameSnapshot: "MRI Brain Enterprise Certification QA",
          serviceCategorySnapshot: "MRI",
          clinicalDescriptionSnapshot: null,
          preparationInstructionsSnapshot: null,
          estimatedDurationMinutesSnapshot: 45,
          priceSnapshot: 3500
        }
      ]
    });

    expect(queryRawUnsafe.mock.calls[1]).toEqual([
      expect.stringContaining("price_snapshot"),
      orderId,
      serviceId,
      1,
      RADIOLOGY_ORDER_STATUS.ORDERED,
      3500,
      "RSV2026000100",
      "MRI Brain Enterprise Certification QA",
      "MRI",
      null,
      null,
      45
    ]);
    expect(result.items[0]?.priceSnapshot).toBe(3500);
  });
});
