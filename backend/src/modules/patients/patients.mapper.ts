import type { Patient, PatientDocument } from "@prisma/client";

type PatientWithDocuments = Patient & {
  readonly documents: readonly PatientDocument[];
};

export function mapPatient(patient: Patient) {
  return {
    id: patient.id,
    patientId: patient.patientId,
    firstName: patient.firstName,
    lastName: patient.lastName,
    email: patient.email,
    phone: patient.phone,
    dateOfBirth: patient.dateOfBirth.toISOString().slice(0, 10),
    gender: patient.genderCode,
    genderCode: { commonCode: patient.genderCode, commonDesc: patient.genderCode },
    address: patient.address ?? "",
    emergencyContact: patient.emergencyContact ?? "",
    emergencyPhone: patient.emergencyPhone ?? "",
    bloodType: patient.bloodTypeCode ?? "",
    bloodTypeCode: patient.bloodTypeCode
      ? { commonCode: patient.bloodTypeCode, commonDesc: patient.bloodTypeCode }
      : null,
    allergies: patient.allergies ?? "",
    medicalHistory: patient.medicalHistory ?? "",
    status: patient.status,
    createdAt: patient.createdAt.toISOString(),
    updatedAt: patient.updatedAt.toISOString()
  };
}

export function mapPatientDocument(document: PatientDocument) {
  return {
    id: document.id,
    type: document.documentTypeCode,
    documentTypeCode: document.documentTypeCode,
    documentNumber: document.documentNumber,
    isVerified: document.isVerified,
    verifiedBy: document.verifiedBy,
    verifiedAt: document.verifiedAt?.toISOString() ?? null,
    fileId: document.fileId
  };
}

export function mapPatientWithDocuments(patient: PatientWithDocuments) {
  return {
    patientDTO: mapPatient(patient),
    patientDocumentDTO: patient.documents.map(mapPatientDocument)
  };
}
