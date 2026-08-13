import { NotFoundError } from "../../src/shared/errors/app-error";
import { HospitalContextService, mapHospitalContext } from "../../src/modules/hospital-context";

const hospitalId = "11111111-1111-4111-8111-111111111111";
const patientId = "22222222-2222-4222-8222-222222222222";
const doctorId = "33333333-3333-4333-8333-333333333333";
const departmentId = "44444444-4444-4444-8444-444444444444";
const appointmentId = "55555555-5555-4555-8555-555555555555";
const encounterId = "66666666-6666-4666-8666-666666666666";

function contextRecord() {
  return {
    patient: {
      patientId: "PAT2026000001",
      firstName: "Ani",
      lastName: "Test",
      phone: "9999999999",
      dateOfBirth: new Date("2000-01-01T00:00:00.000Z"),
      genderCode: "FEMALE",
      status: "active"
    },
    appointment: {
      id: appointmentId,
      hospitalId,
      appointmentNumber: "APT2026000001",
      patientId,
      doctorId,
      departmentId,
      specializationId: null,
      appointmentDate: new Date("2026-08-01T00:00:00.000Z"),
      appointmentTime: new Date("1970-01-01T10:00:00.000Z"),
      durationMinutes: 15,
      status: "checked_in",
      reason: "Consultation",
      notes: null,
      cancellationReason: null,
      cancelledBy: null,
      cancelledAt: null,
      createdAt: new Date("2026-08-01T09:00:00.000Z"),
      updatedAt: new Date("2026-08-01T09:00:00.000Z"),
      deletedAt: null,
      doctor: {
        doctorCode: "DOC2026000001",
        firstName: "Rina",
        lastName: "Shah",
        specializations: [
          {
            doctorId,
            specializationId: "77777777-7777-4777-8777-777777777777",
            specialization: { speciality: "Cardiology" }
          }
        ]
      },
      department: { deptCode: "CARD", name: "Cardiology" }
    },
    encounter: {
      id: encounterId,
      hospitalId,
      encounterNumber: "ENC2026000001",
      patientId,
      doctorId,
      appointmentId,
      encounterType: "OPD",
      status: "open",
      chiefComplaint: "Fever",
      startedAt: new Date("2026-08-01T10:15:00.000Z"),
      closedAt: null,
      createdAt: new Date("2026-08-01T10:15:00.000Z"),
      updatedAt: new Date("2026-08-01T10:15:00.000Z"),
      doctor: {
        doctorCode: "DOC2026000001",
        firstName: "Rina",
        lastName: "Shah",
        department: { deptCode: "CARD", name: "Cardiology" },
        specializations: [
          {
            doctorId,
            specializationId: "77777777-7777-4777-8777-777777777777",
            specialization: { speciality: "Cardiology" }
          }
        ]
      },
      appointment: {
        appointmentNumber: "APT2026000001",
        appointmentDate: new Date("2026-08-01T00:00:00.000Z"),
        appointmentTime: new Date("1970-01-01T10:00:00.000Z"),
        status: "checked_in",
        department: { deptCode: "CARD", name: "Cardiology" }
      }
    }
  };
}

describe("hospital context service", () => {
  it("maps authoritative hospital context using business identifiers only", () => {
    const result = mapHospitalContext(contextRecord());

    expect(result.patient).toMatchObject({
      patientNumber: "PAT2026000001",
      displayName: "Ani Test",
      genderCode: "FEMALE",
      patientStatus: "active"
    });
    expect(result.visit).toMatchObject({
      visitNumber: "APT2026000001",
      visitType: "OPD",
      visitStatus: "checked_in",
      currentVisit: true,
      visitBusinessIdentifier: "APT2026000001"
    });
    expect(result.encounter).toMatchObject({
      encounterNumber: "ENC2026000001",
      encounterType: "OPD",
      encounterStatus: "open",
      currentEncounter: true
    });
    expect(result.doctor).toMatchObject({
      doctorBusinessId: "DOC2026000001",
      doctorDisplayName: "Rina Shah",
      specialization: "Cardiology",
      currentAssignment: true
    });
    expect(result.department).toMatchObject({
      departmentCode: "CARD",
      departmentName: "Cardiology",
      currentDepartment: true
    });
    expect(result.admission.admissionNumber).toBeNull();
    expect(result.roomBed.bedNumber).toBeNull();
    expect(JSON.stringify(result)).not.toContain(patientId);
    expect(JSON.stringify(result)).not.toContain(doctorId);
    expect(JSON.stringify(result)).not.toContain(departmentId);
    expect(JSON.stringify(result)).not.toContain(appointmentId);
    expect(JSON.stringify(result)).not.toContain(encounterId);
  });

  it("documents missing admission and room bed ownership gaps without fabricating values", () => {
    const result = mapHospitalContext({ ...contextRecord(), appointment: null, encounter: null });

    expect(result.visit.visitNumber).toBeNull();
    expect(result.doctor.doctorBusinessId).toBeNull();
    expect(result.department.departmentCode).toBeNull();
    expect(result.gaps).toContain("Admission/IPD model is not present.");
    expect(result.ownership.admission).toBe("Admission/IPD");
    expect(result.ownership.room).toBe("Admission/IPD");
    expect(result.ownership.bed).toBe("Admission/IPD");
  });

  it("uses repository hospital isolation and throws when patient is missing", async () => {
    const repository = {
      findPatientContext: jest.fn().mockResolvedValue({
        patient: null,
        appointment: null,
        encounter: null
      })
    };
    const service = new HospitalContextService(repository);

    await expect(service.getPatientContext({ hospitalId, patientId })).rejects.toBeInstanceOf(
      NotFoundError
    );
    expect(repository.findPatientContext).toHaveBeenCalledWith({ hospitalId, patientId });
  });
});
