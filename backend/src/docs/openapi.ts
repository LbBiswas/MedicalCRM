import { APPLICATION_NAME } from "../shared/constants/app.constants";

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: APPLICATION_NAME,
    version: "0.0.0",
    description: "Sprint 1 IAM APIs for the Medical CRM / Hospital Management System."
  },
  servers: [
    {
      url: "/hms/api",
      description: "Compatibility API prefix"
    },
    {
      url: "/hms/api/v1",
      description: "Versioned API prefix"
    }
  ],
  tags: [
    { name: "Billing - Payments", description: "Payment collection and lifecycle APIs" },
    { name: "Billing - Allocations", description: "Payment allocation APIs" },
    { name: "Billing - Receipts", description: "Immutable receipt APIs" },
    { name: "Billing - Refunds", description: "Refund request and lifecycle APIs" },
    { name: "Billing - Ledger", description: "Read-only immutable financial ledger APIs" }
  ],
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        tags: ["Foundation"],
        responses: {
          "200": {
            description: "Service is healthy"
          }
        }
      }
    },
    "/ready": {
      get: {
        summary: "Readiness check",
        tags: ["Foundation"],
        responses: {
          "200": {
            description: "Service dependencies are available"
          },
          "503": {
            description: "One or more dependencies are unavailable"
          }
        }
      }
    },
    "/auth/login": {
      post: {
        summary: "Authenticate user and create a refresh-token backed session",
        tags: ["Authentication"],
        responses: {
          "200": { description: "Login successful" },
          "401": { description: "Invalid credentials" },
          "403": { description: "Inactive, locked, or membership denied" }
        }
      }
    },
    "/auth/me": {
      get: {
        summary: "Return authenticated user profile",
        tags: ["Authentication"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Profile loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission denied" }
        }
      }
    },
    "/auth/refresh": {
      post: {
        summary: "Rotate refresh token and issue a new access token",
        tags: ["Authentication"],
        responses: {
          "200": { description: "Token refreshed" },
          "401": { description: "Refresh token invalid, expired, reused, or revoked" }
        }
      }
    },
    "/auth/logout": {
      post: {
        summary: "Revoke the active session",
        tags: ["Authentication"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Logout successful" },
          "401": { description: "Authentication required" }
        }
      }
    },
    "/auth/change-password": {
      post: {
        summary: "Change current user's password and revoke existing sessions",
        tags: ["Authentication"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Password changed" },
          "401": { description: "Invalid current password" }
        }
      }
    },
    "/auth/forgot-password": {
      post: {
        summary: "Record password reset request without account enumeration",
        tags: ["Authentication"],
        responses: {
          "200": { description: "Generic reset response" }
        }
      }
    },
    "/auth/reset-password": {
      post: {
        summary: "Privileged password reset",
        tags: ["Authentication"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Password reset" },
          "403": { description: "Permission denied" }
        }
      }
    },
    "/doctor-workspace/me": {
      get: {
        summary: "Resolve authenticated Doctor identity for the active hospital",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" },
            description: "Active hospital id or code used by existing tenant middleware"
          }
        ],
        responses: {
          "200": { description: "Doctor identity resolved" },
          "401": { description: "Authentication required" },
          "403": { description: "Doctor role, hospital membership, or active profile required" },
          "409": { description: "Ambiguous active doctor profile detected" }
        }
      }
    },
    "/doctor-workspace/appointments/search": {
      post: {
        summary: "Search appointments for the authenticated Doctor in the active hospital",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" },
            description: "Active hospital id or code used by existing tenant middleware"
          }
        ],
        responses: {
          "200": { description: "Doctor-scoped appointments loaded" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "Doctor role, hospital membership, or active profile required" },
          "409": { description: "Ambiguous active doctor profile detected" }
        }
      }
    },
    "/doctor-workspace/appointments/{appointmentNumber}": {
      get: {
        summary: "Get one authenticated Doctor-owned appointment by business identifier",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" }
          },
          {
            name: "appointmentNumber",
            in: "path",
            required: true,
            schema: { type: "string", example: "VIS202600001" }
          }
        ],
        responses: {
          "200": { description: "Doctor appointment loaded" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "Doctor role, hospital membership, or active profile required" },
          "404": { description: "Appointment not found for authenticated Doctor" },
          "409": { description: "Ambiguous active doctor profile detected" }
        }
      }
    },
    "/doctor-workspace/patients/search": {
      post: {
        summary: "Search patients authorized for the authenticated Doctor",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" },
            description: "Active hospital id or code used by existing tenant middleware"
          }
        ],
        responses: {
          "200": { description: "Relationship-authorized patients loaded" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "Doctor role, hospital membership, or active profile required" },
          "409": { description: "Ambiguous active doctor profile detected" }
        }
      }
    },
    "/doctor-workspace/patients/{patientNumber}": {
      get: {
        summary: "Get one relationship-authorized patient by business identifier",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" }
          },
          {
            name: "patientNumber",
            in: "path",
            required: true,
            schema: { type: "string", example: "PAT202600001" }
          }
        ],
        responses: {
          "200": { description: "Doctor-authorized patient loaded" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "No approved Doctor-to-Patient relationship" },
          "404": { description: "Patient not found in active hospital" },
          "409": { description: "Ambiguous active doctor profile detected" }
        }
      }
    },
    "/doctor-workspace/appointments/{appointmentNumber}/consultation/start": {
      post: {
        summary: "Start or resume the clinical consultation for a checked-in appointment",
        description:
          "Doctor Portal clinical foundation endpoint. The authenticated Doctor is derived from IAM context; client-supplied doctor scope is not accepted. Requires a Doctor-owned checked-in appointment and creates or reuses the Encounter plus primary draft MedicalRecord.",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" }
          },
          {
            name: "appointmentNumber",
            in: "path",
            required: true,
            schema: { type: "string", example: "APT202600001" }
          }
        ],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                additionalProperties: false,
                properties: {
                  chiefComplaint: { type: "string", maxLength: 2000 },
                  recordDate: { type: "string", format: "date" }
                }
              }
            }
          }
        },
        responses: {
          "201": { description: "Consultation started or resumed" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "Doctor role, hospital membership, or active profile required" },
          "404": { description: "Appointment not found for authenticated Doctor" },
          "409": { description: "Ownership or doctor profile conflict" },
          "422": { description: "Appointment is not checked in" }
        }
      }
    },
    "/doctor-workspace/consultations/{medicalRecordId}": {
      get: {
        summary: "Get an authenticated Doctor-owned consultation record",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" }
          },
          {
            name: "medicalRecordId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          }
        ],
        responses: {
          "200": { description: "Consultation loaded" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "Doctor role, hospital membership, or active profile required" },
          "404": { description: "Consultation not found for authenticated Doctor" },
          "409": { description: "Ambiguous active doctor profile detected" }
        }
      },
      patch: {
        summary: "Save an authenticated Doctor-owned consultation draft",
        description:
          "Updates draft/in-progress MedicalRecord content with optimistic version validation. Finalized consultations cannot be modified through this endpoint.",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" }
          },
          {
            name: "medicalRecordId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                additionalProperties: false,
                required: ["expectedVersion"],
                properties: {
                  diagnosis: { type: "string", maxLength: 8000 },
                  treatment: { type: "string", maxLength: 8000 },
                  notes: { type: "string", maxLength: 8000 },
                  expectedVersion: { type: "integer", minimum: 1 }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Consultation saved" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "Doctor role, hospital membership, or active profile required" },
          "404": { description: "Consultation not found for authenticated Doctor" },
          "409": { description: "Consultation version conflict" },
          "422": { description: "Finalized consultation cannot be modified" }
        }
      }
    },
    "/doctor-workspace/consultations/{medicalRecordId}/finalize": {
      post: {
        summary: "Finalize an authenticated Doctor-owned consultation",
        description:
          "Transitions the consultation MedicalRecord to completed after expectedVersion, diagnosis, and treatment validation. Lock/amendment workflow remains in the MedicalRecord module.",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" }
          },
          {
            name: "medicalRecordId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                additionalProperties: false,
                required: ["expectedVersion"],
                properties: {
                  diagnosis: { type: "string", maxLength: 8000 },
                  treatment: { type: "string", maxLength: 8000 },
                  notes: { type: "string", maxLength: 8000 },
                  expectedVersion: { type: "integer", minimum: 1 }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Consultation finalized" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "Doctor role, hospital membership, or active profile required" },
          "404": { description: "Consultation not found for authenticated Doctor" },
          "409": { description: "Consultation version conflict" },
          "422": { description: "Diagnosis, treatment, or lifecycle rule failed" }
        }
      }
    },
    "/doctor-workspace/consultations/{medicalRecordId}/prescriptions": {
      post: {
        summary: "Create a prescription for an authenticated Doctor-owned consultation",
        description:
          "Creates a Prescription using the existing Prescription module and server-derived patient, doctor, encounter, and medical record context. No frontend-supplied ownership identifiers are accepted.",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" }
          },
          {
            name: "medicalRecordId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                additionalProperties: false,
                required: ["items"],
                properties: {
                  status: {
                    type: "string",
                    enum: ["DRAFT", "ACTIVE"],
                    default: "ACTIVE"
                  },
                  notes: { type: "string", maxLength: 4000 },
                  prescribedAt: { type: "string", format: "date-time" },
                  items: {
                    type: "array",
                    minItems: 1,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      required: ["lineNumber", "medicineName"],
                      properties: {
                        lineNumber: { type: "integer", minimum: 1 },
                        medicineName: { type: "string", maxLength: 200 },
                        dosage: { type: "string", maxLength: 120 },
                        frequency: { type: "string", maxLength: 120 },
                        duration: { type: "string", maxLength: 120 },
                        route: { type: "string", maxLength: 120 },
                        instructions: { type: "string", maxLength: 1000 },
                        quantity: { type: "number", exclusiveMinimum: 0 },
                        startDate: { type: "string", format: "date-time" },
                        endDate: { type: "string", format: "date-time" }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        responses: {
          "201": { description: "Consultation prescription created" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "Doctor role, hospital membership, or active profile required" },
          "404": { description: "Consultation not found for authenticated Doctor" },
          "409": { description: "Consultation ownership or encounter linkage conflict" },
          "422": { description: "Prescription validation or lifecycle rule failed" }
        }
      }
    },
    "/doctor-workspace/patients/{patientNumber}/clinical-history": {
      get: {
        summary: "Get authorized clinical history for a patient",
        description:
          "Returns bounded MedicalRecord and Prescription history only after the existing Doctor-patient authorization service confirms a current or historical clinical relationship. Laboratory and Radiology history remain explicitly deferred until a Doctor Portal-safe read path is certified.",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "X-Hospital-Id",
            in: "header",
            required: true,
            schema: { type: "string" }
          },
          {
            name: "patientNumber",
            in: "path",
            required: true,
            schema: { type: "string", example: "PAT202600001" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 50, default: 20 }
          }
        ],
        responses: {
          "200": { description: "Authorized clinical history loaded" },
          "400": { description: "Validation error" },
          "401": { description: "Authentication required" },
          "403": { description: "No active or historical doctor-patient relationship" },
          "404": { description: "Patient not found" },
          "409": { description: "Ambiguous active doctor profile detected" }
        }
      }
    },
    "/users": {
      get: {
        summary: "List hospital-scoped users",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Users loaded" } }
      },
      post: {
        summary: "Create user and hospital-scoped role membership",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "User created" } }
      }
    },
    "/users/{id}": {
      get: {
        summary: "Get user",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "User loaded" },
          "404": { description: "User not found" }
        }
      },
      patch: {
        summary: "Update user",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "User updated" } }
      },
      delete: {
        summary: "Soft delete user",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "User deleted" } }
      }
    },
    "/users/{id}/activate": {
      patch: {
        summary: "Activate user",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "User activated" } }
      }
    },
    "/users/{id}/deactivate": {
      patch: {
        summary: "Deactivate user",
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "User deactivated" } }
      }
    },
    "/users/{id}/hospital-roles": {
      put: {
        summary: "Assign hospital-scoped roles to user",
        tags: ["Users", "RBAC"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "User hospital roles updated" } }
      }
    },
    "/user-hospitals/{username}/hospitals": {
      get: {
        summary: "List active hospitals for a user",
        tags: ["Hospitals"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "User hospitals loaded" } }
      }
    },
    "/hospitals": {
      get: {
        summary: "List hospitals",
        tags: ["Hospitals"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Hospitals loaded" } }
      }
    },
    "/hospital": {
      post: {
        summary: "Create hospital",
        tags: ["Hospitals"],
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Hospital created" } }
      }
    },
    "/hospitals/{id}": {
      get: {
        summary: "Get hospital",
        tags: ["Hospitals"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Hospital loaded" } }
      },
      patch: {
        summary: "Update hospital",
        tags: ["Hospitals"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Hospital updated" } }
      }
    },
    "/hospitals/{id}/deactivate": {
      patch: {
        summary: "Deactivate hospital",
        tags: ["Hospitals"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Hospital deactivated" } }
      }
    },
    "/roles": {
      get: {
        summary: "List roles",
        tags: ["RBAC"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Roles loaded" } }
      }
    },
    "/permissions": {
      get: {
        summary: "List permissions",
        tags: ["RBAC"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Permissions loaded" } }
      }
    },
    "/commons/fetch-by-types/{type}": {
      get: {
        summary: "List common masters by type",
        tags: ["Masters"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Masters loaded" } }
      },
      post: {
        summary: "Create common master value",
        tags: ["Masters"],
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Master created" } }
      }
    },
    "/commons/{id}": {
      patch: {
        summary: "Update common master value",
        tags: ["Masters"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Master updated" } }
      }
    },
    "/tax/active": {
      get: {
        summary: "List active taxes",
        tags: ["Taxes"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Active taxes loaded" } }
      }
    },
    "/tax": {
      post: {
        summary: "Create tax",
        tags: ["Taxes"],
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Tax created" } }
      }
    },
    "/tax/{id}": {
      patch: {
        summary: "Update tax",
        tags: ["Taxes"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Tax updated" } }
      }
    },
    "/department/search": {
      post: {
        summary: "Search departments",
        tags: ["Departments"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Departments loaded" } }
      }
    },
    "/department/by-hospital/{hospitalId}": {
      get: {
        summary: "List active departments by hospital",
        tags: ["Departments"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Departments loaded" } }
      }
    },
    "/department/{id}": {
      get: {
        summary: "Get department",
        tags: ["Departments"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Department loaded" } }
      },
      put: {
        summary: "Update department",
        tags: ["Departments"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Department updated" } }
      },
      delete: {
        summary: "Soft delete department",
        tags: ["Departments"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Department deleted" } }
      }
    },
    "/department": {
      post: {
        summary: "Create department",
        tags: ["Departments"],
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Department created" } }
      }
    },
    "/specialization/search": {
      post: {
        summary: "Search specializations",
        tags: ["Specializations"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Specializations loaded" } }
      }
    },
    "/specialization/register": {
      post: {
        summary: "Create specialization",
        tags: ["Specializations"],
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Specialization created" } }
      }
    },
    "/specialization/{id}": {
      put: {
        summary: "Update specialization",
        tags: ["Specializations"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Specialization updated" } }
      }
    },
    "/staff": {
      get: {
        summary: "List staff profiles",
        tags: ["Staff"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Staff loaded" } }
      },
      post: {
        summary: "Create staff profile",
        tags: ["Staff"],
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Staff profile created" } }
      }
    },
    "/staff/{id}": {
      patch: {
        summary: "Update staff profile",
        tags: ["Staff"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Staff profile updated" } }
      }
    },
    "/doctor/search": {
      post: {
        summary: "Search doctors",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Doctors loaded" } }
      }
    },
    "/doctor/{id}": {
      get: {
        summary: "Get doctor",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Doctor loaded" } }
      },
      delete: {
        summary: "Soft delete doctor",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Doctor deleted" } }
      }
    },
    "/doctor/register": {
      post: {
        summary: "Create doctor with degrees, specializations, availability, and leave",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Doctor created" } }
      }
    },
    "/doctor/register-with-account": {
      post: {
        summary: "Atomically provision a doctor profile with an IAM account",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        responses: {
          "201": { description: "Doctor account provisioned" },
          "400": { description: "Validation error" },
          "403": { description: "Doctor, user, or role permission denied" },
          "409": { description: "Duplicate or conflicting doctor account request" },
          "422": { description: "Doctor role configuration missing" }
        }
      }
    },
    "/doctor/update/{id}": {
      put: {
        summary: "Update doctor with transactional child replacement",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Doctor updated" } }
      }
    },
    "/doctor/stats/{hospitalId}": {
      get: {
        summary: "Get doctor counts for a hospital",
        tags: ["Doctors"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Doctor stats loaded" } }
      }
    },
    "/patients/search": {
      post: {
        summary: "Search hospital-scoped patients with documents",
        tags: ["Patients"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Patients loaded" },
          "400": { description: "Invalid search filters" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/patients/fetch-by-id/{id}": {
      get: {
        summary: "Fetch patient details with identity documents",
        tags: ["Patients"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Patient fetched successfully" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient not found" }
        }
      }
    },
    "/patients/register": {
      post: {
        summary: "Register patient and identity documents transactionally",
        tags: ["Patients"],
        security: [{ bearerAuth: [] }],
        responses: {
          "201": { description: "Patient registered" },
          "400": { description: "Invalid patient or document payload" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "409": { description: "Duplicate patient or document conflict" }
        }
      }
    },
    "/patients/{id}": {
      put: {
        summary: "Update patient and optionally replace identity documents",
        tags: ["Patients"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Patient updated" },
          "400": { description: "Invalid patient or document payload" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient not found" },
          "409": { description: "Duplicate patient or document conflict" }
        }
      },
      delete: {
        summary: "Soft delete patient",
        tags: ["Patients"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Patient deleted" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient not found" }
        }
      }
    },
    "/appointment/search": {
      post: {
        summary: "Search appointments with minimum patient information",
        tags: ["Appointments"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Appointments loaded" },
          "400": { description: "Invalid filters" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/appointment/{id}": {
      get: {
        summary: "Get appointment detail",
        tags: ["Appointments"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Appointment loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Appointment not found" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/appointment/register": {
      post: {
        summary: "Register an appointment with simple doctor slot conflict detection",
        tags: ["Appointments"],
        security: [{ bearerAuth: [] }],
        responses: {
          "201": { description: "Appointment registered" },
          "400": { description: "Invalid appointment payload" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient, doctor, department, or specialization not found" },
          "409": { description: "Doctor slot conflict" },
          "422": { description: "Business rule violation" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/appointment/update/{id}": {
      put: {
        summary: "Update appointment and enforce valid status lifecycle transitions",
        tags: ["Appointments"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Appointment updated" },
          "400": { description: "Invalid appointment payload" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Appointment or related resource not found" },
          "409": { description: "Doctor slot conflict" },
          "422": { description: "Invalid status transition" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/appointments/{id}/cancel": {
      patch: {
        summary: "Cancel appointment with cancellation reason",
        tags: ["Appointments"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Appointment cancelled" },
          "400": { description: "Invalid cancellation payload" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Appointment not found" },
          "422": { description: "Invalid status transition" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/appointment/search/{hospitalId}/{date}/count": {
      get: {
        summary: "Count appointments for a hospital and date",
        tags: ["Appointments"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Appointment count loaded" },
          "400": { description: "Invalid params" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/appointment/search/{hospitalId}/{date}/{status}/count": {
      get: {
        summary: "Count appointments for a hospital, date, and status",
        tags: ["Appointments"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Appointment count loaded" },
          "400": { description: "Invalid params" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/appointment/search/{hospitalId}/{year}/{month}/status/count": {
      get: {
        summary: "Count appointments by status for a hospital month",
        tags: ["Appointments"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Appointment status counts loaded" },
          "400": { description: "Invalid params" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/medical-records": {
      get: {
        summary: "Search medical records with PHI-minimized list response",
        description:
          "Permission required: medical_records.read. Returns hospital-scoped medical record summaries without diagnosis, treatment, notes, version metadata, or audit metadata.",
        tags: ["Medical Records"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "hospitalId",
            in: "query",
            required: true,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "patientId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "doctorId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "appointmentId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "encounterId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "recordType",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["opd", "emergency"] }
          },
          {
            name: "status",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["draft", "in_progress", "completed", "locked", "amended"]
            }
          },
          {
            name: "dateFrom",
            in: "query",
            required: false,
            schema: { type: "string", format: "date" }
          },
          {
            name: "dateTo",
            in: "query",
            required: false,
            schema: { type: "string", format: "date" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          },
          {
            name: "sort",
            in: "query",
            required: false,
            schema: { type: "string", example: "recordDate,desc" }
          }
        ],
        responses: {
          "200": {
            description: "Medical records loaded",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Medical records loaded",
                  data: {
                    content: [
                      {
                        id: "66666666-6666-4666-8666-666666666666",
                        hospitalId: "11111111-1111-4111-8111-111111111111",
                        patientId: "22222222-2222-4222-8222-222222222222",
                        doctorId: "33333333-3333-4333-8333-333333333333",
                        appointmentId: null,
                        encounterId: "55555555-5555-4555-8555-555555555555",
                        recordType: "opd",
                        status: "completed",
                        recordDate: "2026-07-17",
                        createdAt: "2026-07-17T10:00:00.000Z",
                        updatedAt: "2026-07-17T10:00:00.000Z"
                      }
                    ],
                    page: 0,
                    size: 20,
                    totalElements: 1,
                    totalPages: 1
                  }
                }
              }
            }
          },
          "400": { description: "Invalid filters" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "422": { description: "Business rule violation" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/medical-records/register": {
      post: {
        summary: "Register a medical record through the clinical service layer",
        description:
          "Permission required: medical_records.create. Reuses or creates the internal encounter through the frozen service layer.",
        tags: ["Medical Records"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                hospitalId: "11111111-1111-4111-8111-111111111111",
                patientId: "22222222-2222-4222-8222-222222222222",
                doctorId: "33333333-3333-4333-8333-333333333333",
                appointmentId: "44444444-4444-4444-8444-444444444444",
                recordType: "opd",
                diagnosis: "Hypertension",
                treatment: "Medication adjusted",
                notes: "Follow up in two weeks",
                recordDate: "2026-07-17"
              }
            }
          }
        },
        responses: {
          "201": { description: "Medical record registered" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Hospital, patient, doctor, appointment, or encounter not found" },
          "409": { description: "Tenant, ownership, or version conflict" },
          "422": { description: "Business rule violation" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/medical-records/{id}": {
      get: {
        summary: "Get medical record detail",
        description:
          "Permission required: medical_records.read. Returns the full authorized medical record DTO.",
        tags: ["Medical Records"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Medical record loaded" },
          "400": { description: "Invalid record id" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Medical record not found" },
          "500": { description: "Unexpected server error" }
        }
      },
      patch: {
        summary: "Update draft or in-progress medical record fields/status",
        description:
          "Permission required: medical_records.update. Business lifecycle validation is performed by the service layer.",
        tags: ["Medical Records"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                diagnosis: "Updated diagnosis",
                treatment: "Updated treatment",
                notes: "Updated notes",
                status: "in_progress",
                expectedVersion: 1
              }
            }
          }
        },
        responses: {
          "200": { description: "Medical record updated" },
          "400": { description: "Invalid request" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Medical record not found" },
          "409": { description: "Version conflict" },
          "422": { description: "Invalid lifecycle transition or locked record" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/medical-records/{id}/lock": {
      post: {
        summary: "Lock a completed medical record",
        description:
          "Permission required: medical_records.lock. Only completed records may be locked.",
        tags: ["Medical Records"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                lockedBy: "77777777-7777-4777-8777-777777777777",
                expectedVersion: 2
              }
            }
          }
        },
        responses: {
          "200": { description: "Medical record locked" },
          "400": { description: "Invalid request" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Medical record not found" },
          "409": { description: "Actor or version conflict" },
          "422": { description: "Only completed records may be locked" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/medical-records/{id}/amendments": {
      post: {
        summary: "Create a new amendment version for a locked medical record",
        description:
          "Permission required: medical_records.amend. The original locked record is never modified.",
        tags: ["Medical Records"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                recordType: "opd",
                diagnosis: "Corrected diagnosis",
                treatment: "Corrected treatment",
                notes: "Correction note",
                recordDate: "2026-07-17",
                createdBy: "77777777-7777-4777-8777-777777777777",
                expectedParentVersion: 2
              }
            }
          }
        },
        responses: {
          "201": { description: "Medical record amendment created" },
          "400": { description: "Invalid request" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Parent medical record not found" },
          "409": { description: "Version conflict" },
          "422": { description: "Only locked records may be amended" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/prescriptions": {
      get: {
        summary: "List prescriptions",
        description:
          "Permission required: prescriptions.read. Hospital context is resolved from authenticated tenant context, not request query/body.",
        tags: ["Prescriptions"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "patientId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "doctorId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "status",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["DRAFT", "ACTIVE", "CANCELLED"] }
          },
          {
            name: "dateFrom",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "dateTo",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          }
        ],
        responses: {
          "200": {
            description:
              "Prescriptions loaded. Response items include version for optimistic locking.",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Prescriptions loaded",
                  data: {
                    content: [
                      {
                        id: "44444444-4444-4444-8444-444444444444",
                        prescriptionNumber: "RX2026000001",
                        patientId: "22222222-2222-4222-8222-222222222222",
                        doctorId: "33333333-3333-4333-8333-333333333333",
                        status: "ACTIVE",
                        prescribedAt: "2026-07-20T10:00:00.000Z",
                        version: 1,
                        items: []
                      }
                    ],
                    page: 0,
                    size: 20,
                    totalElements: 1,
                    totalPages: 1
                  }
                }
              }
            }
          },
          "400": { description: "Invalid query or unknown field" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "500": { description: "Unexpected server error" }
        }
      },
      post: {
        summary: "Create prescription",
        description:
          "Permission required: prescriptions.create. Rejects client-supplied hospitalId, createdBy, cancelledBy, dispensedQuantity, version, audit, and soft-delete fields.",
        tags: ["Prescriptions"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                patientId: "22222222-2222-4222-8222-222222222222",
                doctorId: "33333333-3333-4333-8333-333333333333",
                medicalRecordId: "66666666-6666-4666-8666-666666666666",
                status: "ACTIVE",
                notes: "After meals",
                items: [
                  {
                    lineNumber: 1,
                    medicineName: "Paracetamol",
                    dosage: "500mg",
                    frequency: "BID",
                    duration: "3 days",
                    quantity: 10,
                    instructions: "Take after food"
                  }
                ]
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Prescription created. Response includes version for optimistic locking.",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Prescription created",
                  data: {
                    id: "44444444-4444-4444-8444-444444444444",
                    prescriptionNumber: "RX2026000001",
                    patientId: "22222222-2222-4222-8222-222222222222",
                    doctorId: "33333333-3333-4333-8333-333333333333",
                    status: "ACTIVE",
                    prescribedAt: "2026-07-20T10:00:00.000Z",
                    version: 1,
                    items: []
                  }
                }
              }
            }
          },
          "400": { description: "Invalid request body or unknown field" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": {
            description: "Hospital, patient, doctor, encounter, or medical record not found"
          },
          "409": { description: "Tenant, duplicate, lifecycle, or version conflict" },
          "422": { description: "Business rule violation" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/prescriptions/{id}": {
      get: {
        summary: "Get prescription by id",
        description: "Permission required: prescriptions.read.",
        tags: ["Prescriptions"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": {
            description: "Prescription loaded. Response includes version for optimistic locking.",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Prescription loaded",
                  data: {
                    id: "44444444-4444-4444-8444-444444444444",
                    prescriptionNumber: "RX2026000001",
                    patientId: "22222222-2222-4222-8222-222222222222",
                    doctorId: "33333333-3333-4333-8333-333333333333",
                    status: "ACTIVE",
                    prescribedAt: "2026-07-20T10:00:00.000Z",
                    version: 1,
                    items: []
                  }
                }
              }
            }
          },
          "400": { description: "Invalid prescription id" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Prescription not found" },
          "500": { description: "Unexpected server error" }
        }
      },
      put: {
        summary: "Update prescription",
        description:
          "Permission required: prescriptions.update. Requires expectedVersion and rejects server-owned fields.",
        tags: ["Prescriptions"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                expectedVersion: 1,
                status: "ACTIVE",
                notes: "Updated notes",
                items: [{ lineNumber: 1, medicineName: "Paracetamol", quantity: 10 }]
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Prescription updated. Response includes version for optimistic locking."
          },
          "400": { description: "Invalid request body or unknown field" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Prescription not found" },
          "409": { description: "Version or lifecycle conflict" },
          "422": { description: "Business rule violation" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/prescriptions/number/{prescriptionNumber}": {
      get: {
        summary: "Get prescription by prescription number",
        description: "Permission required: prescriptions.read.",
        tags: ["Prescriptions"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "prescriptionNumber", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": {
            description: "Prescription loaded. Response includes version for optimistic locking.",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Prescription loaded",
                  data: {
                    id: "44444444-4444-4444-8444-444444444444",
                    prescriptionNumber: "RX2026000001",
                    patientId: "22222222-2222-4222-8222-222222222222",
                    doctorId: "33333333-3333-4333-8333-333333333333",
                    status: "ACTIVE",
                    prescribedAt: "2026-07-20T10:00:00.000Z",
                    version: 1,
                    items: []
                  }
                }
              }
            }
          },
          "400": { description: "Invalid prescription number" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Prescription not found" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/patients/{patientId}/prescriptions": {
      get: {
        summary: "List patient prescription history",
        description:
          "Permission required: prescriptions.read. Patient id is path-scoped and hospital context is tenant-scoped.",
        tags: ["Prescriptions"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "patientId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "status",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["DRAFT", "ACTIVE", "CANCELLED"] }
          },
          {
            name: "dateFrom",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "dateTo",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          }
        ],
        responses: {
          "200": {
            description:
              "Patient prescriptions loaded. Response items include version for optimistic locking.",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Patient prescriptions loaded",
                  data: {
                    content: [
                      {
                        id: "44444444-4444-4444-8444-444444444444",
                        prescriptionNumber: "RX2026000001",
                        patientId: "22222222-2222-4222-8222-222222222222",
                        doctorId: "33333333-3333-4333-8333-333333333333",
                        status: "ACTIVE",
                        prescribedAt: "2026-07-20T10:00:00.000Z",
                        version: 1,
                        items: []
                      }
                    ],
                    page: 0,
                    size: 20,
                    totalElements: 1,
                    totalPages: 1
                  }
                }
              }
            }
          },
          "400": { description: "Invalid request" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/prescriptions/{id}/cancel": {
      post: {
        summary: "Cancel prescription",
        description:
          "Permission required: prescriptions.cancel. Requires expectedVersion and server derives cancelledBy/cancelledAt.",
        tags: ["Prescriptions"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { expectedVersion: 1, cancellationReason: "Entered in error" }
            }
          }
        },
        responses: {
          "200": {
            description: "Prescription cancelled. Response includes version for optimistic locking."
          },
          "400": { description: "Invalid request body or unknown field" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Prescription not found" },
          "409": { description: "Already cancelled or version conflict" },
          "422": { description: "Business rule violation" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/lab-tests/search": {
      post: {
        summary: "Search lab tests",
        description:
          "Permission required: lab_tests.read. Foundation endpoint uses tenant hospital context.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { example: { page: 0, size: 20 } } }
        },
        responses: {
          "200": { description: "Lab tests loaded" },
          "400": { description: "Invalid request" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/lab-tests/{id}": {
      get: {
        summary: "Get lab test",
        description: "Permission required: lab_tests.read.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Lab test loaded" },
          "404": { description: "Lab test not found" }
        }
      },
      put: {
        summary: "Update lab test",
        description:
          "Permission required: lab_tests.update. Workflow body requires expectedVersion.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1, name: "CBC" } } }
        },
        responses: {
          "200": { description: "Lab test updated" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-tests": {
      post: {
        summary: "Create lab test",
        description: "Permission required: lab_tests.create.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                testCode: "CBC",
                name: "Complete Blood Count",
                categoryCode: "BLOOD",
                price: 250
              }
            }
          }
        },
        responses: {
          "201": { description: "Lab test created" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-tests/{id}/activate": {
      patch: {
        summary: "Activate lab test",
        description: "Permission required: lab_tests.update.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Lab test activated" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-tests/{id}/deactivate": {
      patch: {
        summary: "Deactivate lab test",
        description: "Permission required: lab_tests.update.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Lab test deactivated" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-orders/search": {
      post: {
        summary: "Search lab orders",
        description:
          "Permission required: lab_orders.read. List responses avoid result payload PHI.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { example: { page: 0, size: 20 } } }
        },
        responses: { "200": { description: "Lab orders loaded" } }
      }
    },
    "/lab-orders/{id}": {
      get: {
        summary: "Get lab order",
        description: "Permission required: lab_orders.read.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Lab order loaded" },
          "404": { description: "Lab order not found" }
        }
      }
    },
    "/lab-orders": {
      post: {
        summary: "Create lab order",
        description: "Permission required: lab_orders.create. Workflow implemented in Sprint 5B.3.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                patientId: "uuid",
                priority: "ROUTINE",
                items: [{ labTestId: "uuid", lineNumber: 1 }]
              }
            }
          }
        },
        responses: {
          "201": { description: "Lab order created" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-orders/{id}/status": {
      patch: {
        summary: "Update lab order status",
        description: "Permission required: lab_orders.update_status.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { status: "SAMPLE_COLLECTED", expectedVersion: 1 } }
          }
        },
        responses: {
          "200": { description: "Lab order status updated" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-orders/{id}/cancel": {
      post: {
        summary: "Cancel lab order",
        description: "Permission required: lab_orders.cancel.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { cancellationReason: "Duplicate order", expectedVersion: 1 }
            }
          }
        },
        responses: {
          "200": { description: "Lab order cancelled" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-order-items/{id}": {
      get: {
        summary: "Get lab order item",
        description: "Permission required: lab_orders.read.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Lab order item loaded" },
          "404": { description: "Lab order item not found" }
        }
      }
    },
    "/lab-order-items/{id}/status": {
      patch: {
        summary: "Update lab order item status",
        description: "Permission required: lab_orders.update_status.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { status: "SAMPLE_RECEIVED", expectedVersion: 1 } }
          }
        },
        responses: {
          "200": { description: "Lab order item status updated" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-order-items/{id}/results": {
      post: {
        summary: "Enter lab result",
        description: "Permission required: lab_results.create.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { resultText: "Normal", abnormalFlag: false } }
          }
        },
        responses: {
          "201": { description: "Lab result entered" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-results/{id}": {
      get: {
        summary: "Get lab result",
        description: "Permission required: lab_results.read.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Lab result loaded" },
          "404": { description: "Lab result not found" }
        }
      },
      put: {
        summary: "Update lab result",
        description: "Permission required: lab_results.update.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { resultText: "Normal", expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Lab result updated" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/lab-results/{id}/verify": {
      post: {
        summary: "Verify lab result",
        description: "Permission required: lab_results.verify.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { verificationNotes: "Reviewed", expectedVersion: 1 } }
          }
        },
        responses: {
          "200": { description: "Lab result verified" },
          "501": { description: "Implemented in Sprint 5B.3" }
        }
      }
    },
    "/patients/{patientId}/lab-results": {
      get: {
        summary: "Get patient lab history",
        description:
          "Permission required: lab_results.read. Returns only verified and published lab results for the tenant-scoped patient. Response intentionally excludes audit actor ids, verification notes, deleted fields, and version.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "patientId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "dateFrom",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "dateTo",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "categoryCode",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["BLOOD", "URINE", "IMAGING", "CARDIAC", "NEUROLOGICAL", "OTHER"]
            }
          },
          {
            name: "doctorId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          { name: "abnormalFlag", in: "query", required: false, schema: { type: "boolean" } },
          {
            name: "sortBy",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["verifiedAt", "publishedAt", "orderDate", "testName"],
              default: "verifiedAt"
            }
          },
          {
            name: "sortDirection",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["asc", "desc"], default: "desc" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          }
        ],
        responses: {
          "200": {
            description: "Patient lab history loaded",
            content: {
              "application/json": {
                example: {
                  success: true,
                  message: "Patient lab history loaded",
                  data: {
                    content: [
                      {
                        resultId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
                        labOrderId: "99999999-9999-4999-8999-999999999999",
                        labOrderItemId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                        orderNumber: "LAB2026000001",
                        orderDate: "2026-07-20T09:00:00.000Z",
                        testName: "Complete Blood Count",
                        testCode: "CBC",
                        category: "BLOOD",
                        doctor: {
                          id: "77777777-7777-4777-8777-777777777777",
                          doctorCode: "DOC001",
                          firstName: "Doc",
                          lastName: "One"
                        },
                        verifiedAt: "2026-07-20T12:00:00.000Z",
                        publishedAt: "2026-07-20T12:05:00.000Z",
                        resultText: "Normal",
                        resultJson: null,
                        unit: "g/dL",
                        referenceRange: "13-17",
                        interpretation: "Within normal limits",
                        abnormalFlag: false
                      }
                    ],
                    page: 0,
                    size: 20,
                    totalElements: 1,
                    totalPages: 1
                  }
                }
              }
            }
          },
          "400": {
            description: "Invalid patient id, query filter, pagination, sort, or date range"
          },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient not found" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/radiology/service-categories/search": {
      post: {
        summary: "Search radiology service categories",
        description:
          "Permission required: radiology.service-master.read. Clinical master data only; no billing or pricing configuration.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                search: "XRAY",
                active: true,
                page: 0,
                size: 20,
                sortBy: "name",
                sortDirection: "asc"
              }
            }
          }
        },
        responses: {
          "200": { description: "Radiology service categories loaded" },
          "400": { description: "Invalid request" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/radiology/service-categories": {
      post: {
        summary: "Create radiology service category",
        description:
          "Permission required: radiology.service-category.manage. Creates clinical category metadata only.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { businessCode: "XRAY", name: "X-Ray", description: "Plain radiography" }
            }
          }
        },
        responses: {
          "201": { description: "Radiology service category created" },
          "409": { description: "Duplicate category code or name" }
        }
      }
    },
    "/radiology/service-categories/{id}": {
      get: {
        summary: "Get radiology service category",
        description: "Permission required: radiology.service-master.read.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Radiology service category loaded" },
          "404": { description: "Radiology service category not found" }
        }
      },
      put: {
        summary: "Update radiology service category",
        description:
          "Permission required: radiology.service-category.manage. Requires expectedVersion.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { name: "Diagnostic X-Ray", expectedVersion: 1 } }
          }
        },
        responses: {
          "200": { description: "Radiology service category updated" },
          "409": { description: "Version conflict or duplicate category" }
        }
      }
    },
    "/radiology/service-categories/{id}/deactivate": {
      patch: {
        summary: "Deactivate radiology service category",
        description:
          "Permission required: radiology.service-master.deactivate. Deactivation is blocked while active services remain in the category.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Radiology service category deactivated" },
          "409": { description: "Version conflict or active services exist" }
        }
      }
    },
    "/radiology/services/search": {
      post: {
        summary: "Search radiology services",
        description:
          "Permission required: radiology.service-master.read. Returns clinical radiology service master data only.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                search: "Chest",
                status: "ACTIVE",
                page: 0,
                size: 20,
                sortBy: "displayOrder",
                sortDirection: "asc"
              }
            }
          }
        },
        responses: {
          "200": { description: "Radiology services loaded" },
          "400": { description: "Invalid request" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/radiology/services": {
      post: {
        summary: "Create radiology service",
        description:
          "Permission required: radiology.service-master.create. Creates clinical service metadata only; no price, charge, billing, or package behavior.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                serviceName: "Chest X-Ray PA View",
                categoryId: "uuid",
                estimatedDurationMinutes: 15,
                requiresConsent: false
              }
            }
          }
        },
        responses: {
          "201": { description: "Radiology service created" },
          "409": { description: "Duplicate service name" },
          "422": { description: "Referenced category or department is invalid" }
        }
      }
    },
    "/radiology/services/{id}": {
      get: {
        summary: "Get radiology service",
        description: "Permission required: radiology.service-master.read.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Radiology service loaded" },
          "404": { description: "Radiology service not found" }
        }
      },
      put: {
        summary: "Update radiology service",
        description:
          "Permission required: radiology.service-master.update. Requires expectedVersion.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { preparationInstructions: "Fast for 6 hours", expectedVersion: 1 }
            }
          }
        },
        responses: {
          "200": { description: "Radiology service updated" },
          "409": { description: "Version conflict or duplicate service" }
        }
      }
    },
    "/radiology/services/{id}/deactivate": {
      patch: {
        summary: "Deactivate radiology service",
        description:
          "Permission required: radiology.service-master.deactivate. Soft-deletes the clinical service master record.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Radiology service deactivated" },
          "409": { description: "Version conflict" }
        }
      }
    },
    "/radiology/tests/search": {
      post: {
        summary: "Search radiology tests",
        description:
          "Permission required: radiology.tests.read. Tenant hospital context is derived from authentication.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { example: { page: 0, size: 20, active: true } } }
        },
        responses: {
          "200": { description: "Radiology tests loaded" },
          "400": { description: "Invalid request" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/radiology/tests": {
      post: {
        summary: "Create radiology test",
        description:
          "Permission required: radiology.tests.create. Creates clinical test catalog entry only.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                testCode: "XR-CHEST",
                name: "Chest X-Ray",
                categoryCode: "XRAY",
                price: 500
              }
            }
          }
        },
        responses: {
          "201": { description: "Radiology test created" },
          "409": { description: "Duplicate test code" }
        }
      }
    },
    "/radiology/tests/{id}": {
      get: {
        summary: "Get radiology test",
        description: "Permission required: radiology.tests.read.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Radiology test loaded" },
          "404": { description: "Radiology test not found" }
        }
      },
      put: {
        summary: "Update radiology test",
        description: "Permission required: radiology.tests.update. Requires expectedVersion.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { name: "Chest X-Ray PA", expectedVersion: 1 } }
          }
        },
        responses: {
          "200": { description: "Radiology test updated" },
          "409": { description: "Version conflict" }
        }
      }
    },
    "/radiology/orders/search": {
      post: {
        summary: "Search radiology orders",
        description:
          "Permission required: radiology.orders.read. Supports order number, patient number/name, doctor, department, status, date, and pagination filters.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { search: "RAD2026000001", status: "ORDERED", page: 0, size: 20 }
            }
          }
        },
        responses: {
          "200": { description: "Radiology orders loaded" },
          "400": { description: "Invalid request" }
        }
      }
    },
    "/radiology/orders": {
      post: {
        summary: "Create radiology order",
        description:
          "Permission required: radiology.orders.create. Clinical order only; no Billing Charge Intake is invoked in Sprint8.3B.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                patientId: "uuid",
                priority: "ROUTINE",
                items: [{ radiologyServiceId: "uuid", lineNumber: 1 }]
              }
            }
          }
        },
        responses: {
          "201": { description: "Radiology order created" },
          "422": { description: "Business rule violation" }
        }
      }
    },
    "/radiology/orders/{id}": {
      get: {
        summary: "Get radiology order",
        description: "Permission required: radiology.orders.read.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Radiology order loaded" },
          "404": { description: "Radiology order not found" }
        }
      }
    },
    "/radiology/orders/{id}/status": {
      patch: {
        summary: "Update radiology order status",
        description:
          "Permission required: radiology.orders.update_status. Enforces approved status lifecycle.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { status: "SCHEDULED", expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Radiology order status updated" },
          "422": { description: "Invalid lifecycle transition" }
        }
      }
    },
    "/radiology/orders/{id}/cancel": {
      post: {
        summary: "Cancel radiology order",
        description: "Permission required: radiology.orders.cancel.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { cancellationReason: "Duplicate order", expectedVersion: 1 }
            }
          }
        },
        responses: {
          "200": { description: "Radiology order cancelled" },
          "409": { description: "Already cancelled or version conflict" }
        }
      }
    },
    "/radiology/order-items/{id}/results": {
      post: {
        summary: "Enter radiology result",
        description:
          "Permission required: radiology.results.create. Result entry is clinical only.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                findings: "No focal consolidation",
                impression: "No acute cardiopulmonary abnormality"
              }
            }
          }
        },
        responses: {
          "201": { description: "Radiology result entered" },
          "422": { description: "Result content missing or lifecycle invalid" }
        }
      }
    },
    "/radiology/results/{id}": {
      put: {
        summary: "Update radiology result",
        description:
          "Permission required: radiology.results.update. Approved results cannot be updated.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { impression: "Reviewed impression", expectedVersion: 1 }
            }
          }
        },
        responses: {
          "200": { description: "Radiology result updated" },
          "422": { description: "Approved result cannot be updated" }
        }
      }
    },
    "/radiology/results/{id}/approve": {
      post: {
        summary: "Approve radiology result",
        description:
          "Permission required: radiology.results.approve. Approval does not create Billing charges in Sprint8.3B.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { approvalNotes: "Reviewed", expectedVersion: 1 } }
          }
        },
        responses: {
          "200": { description: "Radiology result approved" },
          "409": { description: "Already approved or version conflict" }
        }
      }
    },
    "/patients/{patientId}/radiology-results": {
      get: {
        summary: "Get patient radiology history",
        description:
          "Permission required: radiology.results.read. Returns approved and published radiology results for the tenant-scoped patient.",
        tags: ["Radiology"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "patientId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          }
        ],
        responses: {
          "200": { description: "Patient radiology history loaded" },
          "404": { description: "Patient not found" }
        }
      }
    },
    "/billing/patient-financial-accounts/search": {
      post: {
        summary: "Search patient financial accounts",
        description:
          "Permission required: billing.pfa.read. Tenant scope is derived from hospital context.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { search: "PFA2026000001", status: "ACTIVE", page: 0, size: 20 }
            }
          }
        },
        responses: {
          "200": { description: "Patient financial accounts loaded" },
          "400": { description: "Invalid search request" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/billing/patient-financial-accounts": {
      post: {
        summary: "Create patient financial account",
        description:
          "Permission required: billing.pfa.create. PFA number is generated server-side using the governed number generator.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { patientId: "22222222-2222-4222-8222-222222222222" }
            }
          }
        },
        responses: {
          "201": { description: "Patient financial account created" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient not found" },
          "409": { description: "Patient financial account already exists" }
        }
      }
    },
    "/billing/patient-financial-accounts/patient/{patientId}": {
      get: {
        summary: "Get patient financial account by patient",
        description: "Permission required: billing.pfa.read.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "patientId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          }
        ],
        responses: {
          "200": { description: "Patient financial account loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient financial account not found" }
        }
      }
    },
    "/billing/patient-financial-accounts/{id}": {
      get: {
        summary: "Get patient financial account",
        description: "Permission required: billing.pfa.read.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Patient financial account loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient financial account not found" }
        }
      },
      delete: {
        summary: "Soft delete patient financial account",
        description:
          "Permission required: billing.pfa.delete. Requires expectedVersion and is blocked when financial activity exists.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Patient financial account deleted" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient financial account not found" },
          "409": { description: "Version conflict or account has financial activity" }
        }
      }
    },
    "/billing/patient-financial-accounts/{pfaId}/pending-charges": {
      get: {
        summary: "Get enterprise pending charges for a patient financial account",
        description:
          "Permission required: billing.pfa.read. Read-only endpoint backed by Enterprise Charge Aggregation. The path identifier may be an internal PFA id or business PFA number; response payload exposes business identifiers only.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "pfaId", in: "path", required: true, schema: { type: "string" } },
          { name: "department", in: "query", schema: { type: "string", format: "uuid" } },
          { name: "status", in: "query", schema: { type: "string" } },
          { name: "sourceModule", in: "query", schema: { type: "string" } },
          { name: "chargeNumber", in: "query", schema: { type: "string" } },
          { name: "patient", in: "query", schema: { type: "string", format: "uuid" } },
          { name: "dateFrom", in: "query", schema: { type: "string", format: "date-time" } },
          { name: "dateTo", in: "query", schema: { type: "string", format: "date-time" } },
          { name: "groupBy", in: "query", schema: { type: "string", default: "department" } },
          { name: "sortBy", in: "query", schema: { type: "string", default: "date" } },
          {
            name: "sortDirection",
            in: "query",
            schema: { type: "string", enum: ["asc", "desc"], default: "desc" }
          },
          { name: "page", in: "query", schema: { type: "integer", default: 0 } },
          { name: "pageSize", in: "query", schema: { type: "integer", default: 20 } }
        ],
        responses: {
          "200": {
            description:
              "Pending charges loaded with summary, departmentGroups, charges, metadata, and pagination"
          },
          "400": { description: "Invalid pending charge query" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient financial account not found" }
        }
      }
    },
    "/billing/patient-financial-accounts/{id}/status": {
      patch: {
        summary: "Update patient financial account status",
        description: "Permission required: billing.pfa.update. Requires expectedVersion.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { status: "ON_HOLD", expectedVersion: 1 }
            }
          }
        },
        responses: {
          "200": { description: "Patient financial account status updated" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient financial account not found" },
          "409": { description: "Version conflict or invalid status transition" }
        }
      }
    },
    "/billing/charge-sheets/search": {
      post: {
        summary: "Search charge sheets",
        description:
          "Permission required: billing.charge-sheet.read. Tenant scope is derived from hospital context.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { status: "DRAFT", sourceModule: "LABORATORY", page: 0, size: 20 }
            }
          }
        },
        responses: {
          "200": { description: "Charge sheets loaded" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/billing/service-versions/search": {
      post: {
        summary: "Search billing service versions",
        description:
          "Permission required: billing.service-version.search. Tenant scope is derived from hospital context. Returns active approved billing service versions for charge item selection.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                search: "CBC",
                category: "LAB",
                approvalStatus: "APPROVED",
                status: "ACTIVE",
                page: 0,
                size: 20,
                sortBy: "serviceName",
                sortDirection: "asc"
              }
            }
          }
        },
        responses: {
          "200": {
            description:
              "Billing service versions loaded. Response data contains content, page, size, totalElements, and totalPages."
          },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "No billing service versions found" },
          "500": { description: "Unexpected server error" }
        }
      }
    },
    "/billing/charge-sheets": {
      post: {
        summary: "Create charge sheet",
        description:
          "Permission required: billing.charge-sheet.create. Charge sheet and charge numbers are generated server-side.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                patientId: "33333333-3333-4333-8333-333333333333",
                sourceModule: "LABORATORY",
                items: [{ serviceVersionId: "55555555-5555-4555-8555-555555555555", quantity: 1 }]
              }
            }
          }
        },
        responses: {
          "201": { description: "Charge sheet created" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient, department, or catalog version not found" },
          "409": { description: "Duplicate charge item" },
          "422": { description: "Active patient financial account is required" }
        }
      }
    },
    "/billing/charge-sheets/{id}": {
      get: {
        summary: "Get charge sheet",
        description: "Permission required: billing.charge-sheet.read.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Charge sheet loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Charge sheet not found" }
        }
      },
      put: {
        summary: "Update draft charge sheet",
        description: "Permission required: billing.charge-sheet.update. Requires expectedVersion.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                expectedVersion: 1,
                items: [{ serviceVersionId: "55555555-5555-4555-8555-555555555555", quantity: 2 }]
              }
            }
          }
        },
        responses: {
          "200": { description: "Charge sheet updated" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Charge sheet or catalog version not found" },
          "409": { description: "Version conflict, duplicate charge item, or non-draft update" }
        }
      },
      delete: {
        summary: "Soft delete charge sheet",
        description:
          "Permission required: billing.charge-sheet.delete. Requires expectedVersion and is blocked by invoice activity.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Charge sheet deleted" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Charge sheet not found" },
          "409": { description: "Version conflict or downstream financial activity exists" }
        }
      }
    },
    "/billing/charge-sheets/{id}/submit": {
      patch: {
        summary: "Submit charge sheet",
        description: "Permission required: billing.charge-sheet.update. Moves DRAFT to SUBMITTED.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Charge sheet submitted" },
          "409": { description: "Version conflict or invalid lifecycle transition" }
        }
      }
    },
    "/billing/charge-sheets/{id}/verify": {
      patch: {
        summary: "Verify charge sheet",
        description:
          "Permission required: billing.charge-sheet.finalize. Moves SUBMITTED to VERIFIED.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 2 } } }
        },
        responses: {
          "200": { description: "Charge sheet verified" },
          "409": { description: "Version conflict or invalid lifecycle transition" }
        }
      }
    },
    "/billing/charge-sheets/{id}/post": {
      patch: {
        summary: "Post charge sheet",
        description:
          "Permission required: billing.charge-sheet.finalize. Moves VERIFIED to POSTED.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 3 } } }
        },
        responses: {
          "200": { description: "Charge sheet posted" },
          "409": { description: "Version conflict or invalid lifecycle transition" }
        }
      }
    },
    "/billing/invoices/search": {
      post: {
        summary: "Search invoices",
        description:
          "Permission required: billing.invoice.search. Tenant scope is derived from hospital context.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { status: "PENDING", page: 0, size: 20 }
            }
          }
        },
        responses: {
          "200": { description: "Invoices loaded" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/billing/invoices/from-charge-sheet": {
      post: {
        summary: "Create invoice from posted charge sheet",
        description:
          "Permission required: billing.invoice.create. Invoice number is generated server-side and invoice lines snapshot posted charges.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { chargeSheetId: "33333333-3333-4333-8333-333333333333" }
            }
          }
        },
        responses: {
          "201": { description: "Invoice created" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Charge sheet not found" },
          "409": {
            description: "Charge sheet not posted, duplicate invoice, or non-invoiceable charges"
          },
          "422": { description: "Active patient financial account is required" }
        }
      }
    },
    "/billing/invoices/{invoiceNumber}": {
      get: {
        summary: "Get invoice",
        description:
          "Permission required: billing.invoice.read. Browser-facing clients should use invoiceNumber.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "invoiceNumber",
            in: "path",
            required: true,
            schema: { type: "string", example: "INV2026000004" }
          }
        ],
        responses: {
          "200": { description: "Invoice loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Invoice not found" }
        }
      }
    },
    "/billing/invoices/{invoiceNumber}/cancel": {
      patch: {
        summary: "Cancel invoice",
        description:
          "Permission required: billing.invoice.cancel. Requires expectedVersion and reason. Only Draft/Pending invoices without financial activity can be cancelled. Browser-facing clients should use invoiceNumber.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "invoiceNumber",
            in: "path",
            required: true,
            schema: { type: "string", example: "INV2026000004" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { expectedVersion: 1, reason: "Incorrect invoice" } }
          }
        },
        responses: {
          "200": { description: "Invoice cancelled" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Invoice not found" },
          "409": { description: "Version conflict or invoice cannot be cancelled" }
        }
      }
    },
    "/billing/invoices/{invoiceNumber}/void": {
      patch: {
        summary: "Void invoice",
        description:
          "Permission required: billing.invoice.void. The approved invoice lifecycle does not support void, so this endpoint returns a business-rule error. Browser-facing clients should use invoiceNumber.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "invoiceNumber",
            in: "path",
            required: true,
            schema: { type: "string", example: "INV2026000004" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { expectedVersion: 1, reason: "Void requested" } }
          }
        },
        responses: {
          "422": {
            description: "Invoice void workflow is not supported by the approved invoice lifecycle"
          }
        }
      }
    },
    "/billing/payments/search": {
      post: {
        summary: "Search payments",
        description:
          "Permission required: billing.payment.search. Tenant scope is derived from hospital context.",
        tags: ["Billing - Payments"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { status: "COMPLETED", paymentMethod: "CASH", page: 0, size: 20 }
            }
          }
        },
        responses: {
          "200": { description: "Payments loaded" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/billing/payments": {
      get: {
        summary: "List payments",
        description:
          "Permission required: billing.payment.search. Returns hospital-scoped payments using query-string filters.",
        operationId: "listPayments",
        tags: ["Billing - Payments"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "search",
            in: "query",
            required: false,
            schema: { type: "string", minLength: 1, maxLength: 120 }
          },
          {
            name: "pfaId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "invoiceId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "status",
            in: "query",
            required: false,
            schema: { $ref: "#/components/schemas/PaymentStatus" }
          },
          {
            name: "paymentMethod",
            in: "query",
            required: false,
            schema: { $ref: "#/components/schemas/PaymentMethod" }
          },
          {
            name: "dateFrom",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "dateTo",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          },
          {
            name: "sortBy",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["createdAt", "updatedAt", "paymentDate", "paymentNumber"],
              default: "createdAt"
            }
          },
          {
            name: "sortDirection",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["asc", "desc"], default: "desc" }
          }
        ],
        responses: {
          "200": { description: "Payments loaded" },
          "400": { description: "Invalid request query" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      },
      post: {
        summary: "Create payment",
        description:
          "Permission required: billing.payment.create. Payment number is generated server-side using the governed number generator.",
        operationId: "createPayment",
        tags: ["Billing - Payments"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                pfaId: "44444444-4444-4444-8444-444444444444",
                invoiceId: "33333333-3333-4333-8333-333333333333",
                currencyCode: "INR",
                paymentMethod: "CASH",
                amount: 100,
                externalReference: "CASH-COUNTER-001"
              }
            }
          }
        },
        responses: {
          "201": { description: "Payment created" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Invoice not found" },
          "409": { description: "Payment amount exceeds invoice outstanding balance" },
          "422": { description: "Active patient financial account is required" }
        }
      }
    },
    "/billing/payments/{id}": {
      get: {
        summary: "Get payment",
        description: "Permission required: billing.payment.read.",
        operationId: "getPayment",
        tags: ["Billing - Payments"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Payment loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Payment not found" }
        }
      }
    },
    "/billing/payments/{id}/allocations": {
      post: {
        summary: "Allocate payment to invoice",
        description:
          "Permission required: billing.payment.allocate. Allocation updates payment availability and invoice balance atomically.",
        operationId: "allocatePaymentFromPayment",
        tags: ["Billing - Allocations"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                invoiceId: "33333333-3333-4333-8333-333333333333",
                amount: 50,
                reason: "Partial payment",
                expectedPaymentVersion: 1,
                expectedInvoiceVersion: 1
              }
            }
          }
        },
        responses: {
          "200": { description: "Payment allocated" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Payment or invoice not found" },
          "409": { description: "Duplicate allocation, over-allocation, or version conflict" }
        }
      }
    },
    "/billing/payments/{id}/complete": {
      post: {
        summary: "Complete payment",
        description:
          "Permission required: billing.payment.update. Marks an existing payment as completed using optimistic locking.",
        operationId: "completePayment",
        tags: ["Billing - Payments"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Payment completed" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Payment not found" },
          "409": { description: "Payment version conflict" }
        }
      }
    },
    "/billing/payments/{id}/cancel": {
      post: {
        summary: "Cancel payment",
        description:
          "Permission required: billing.payment.update. Cancels a payment through the payment service lifecycle adapter.",
        operationId: "cancelPayment",
        tags: ["Billing - Payments"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { expectedVersion: 1, reason: "Operator cancellation" } }
          }
        },
        responses: {
          "200": { description: "Payment cancelled" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Payment not found" },
          "409": { description: "Payment version conflict" }
        }
      }
    },
    "/billing/payments/{id}/void": {
      post: {
        summary: "Void payment",
        description:
          "Permission required: billing.payment.update. Voids a payment through the payment service lifecycle adapter.",
        operationId: "voidPayment",
        tags: ["Billing - Payments"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { expectedVersion: 1, reason: "Duplicate capture" } }
          }
        },
        responses: {
          "200": { description: "Payment voided" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Payment not found" },
          "409": { description: "Payment version conflict" }
        }
      }
    },
    "/billing/payments/{id}/fail": {
      post: {
        summary: "Fail payment",
        description:
          "Permission required: billing.payment.update. Marks a payment as failed through the payment service lifecycle adapter.",
        operationId: "failPayment",
        tags: ["Billing - Payments"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { expectedVersion: 1, reason: "Bank decline" } }
          }
        },
        responses: {
          "200": { description: "Payment failed" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Payment not found" },
          "409": { description: "Payment version conflict" }
        }
      }
    },
    "/billing/allocations": {
      get: {
        summary: "List allocations",
        description:
          "Permission required: billing.payment.search. Returns hospital-scoped payment allocation records.",
        operationId: "listAllocations",
        tags: ["Billing - Allocations"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "paymentId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "invoiceId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "status",
            in: "query",
            required: false,
            schema: { $ref: "#/components/schemas/AllocationStatus" }
          },
          {
            name: "dateFrom",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "dateTo",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          }
        ],
        responses: {
          "200": { description: "Allocations loaded" },
          "400": { description: "Invalid request query" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      },
      post: {
        summary: "Create allocation",
        description:
          "Permission required: billing.payment.allocate. Creates an allocation using the Allocation Service transaction boundary.",
        operationId: "createAllocation",
        tags: ["Billing - Allocations"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                paymentId: "33333333-3333-4333-8333-333333333333",
                invoiceId: "44444444-4444-4444-8444-444444444444",
                amount: 50,
                reason: "Partial payment",
                expectedPaymentVersion: 1,
                expectedInvoiceVersion: 1
              }
            }
          }
        },
        responses: {
          "201": { description: "Allocation created" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Payment or invoice not found" },
          "409": { description: "Duplicate allocation, over-allocation, or version conflict" }
        }
      }
    },
    "/billing/allocations/{id}": {
      get: {
        summary: "Get allocation",
        description: "Permission required: billing.payment.read.",
        operationId: "getAllocation",
        tags: ["Billing - Allocations"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Allocation loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Allocation not found" }
        }
      },
      put: {
        summary: "Update allocation lifecycle",
        description:
          "Permission required: billing.payment.update. Thin controller adapter for allocation lifecycle service support.",
        operationId: "updateAllocation",
        tags: ["Billing - Allocations"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1, reason: "Correction" } } }
        },
        responses: {
          "200": { description: "Allocation updated" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Allocation not found" }
        }
      },
      delete: {
        summary: "Cancel allocation",
        description:
          "Permission required: billing.payment.delete. Cancels allocation through the Allocation Service adapter.",
        operationId: "deleteAllocation",
        tags: ["Billing - Allocations"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Allocation cancelled" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Allocation not found" }
        }
      }
    },
    "/billing/receipts/search": {
      post: {
        summary: "Search receipts",
        description:
          "Permission required: billing.receipt.search. Receipt search is hospital-scoped and supports pagination, status, payment, invoice, date range, and receipt/payment number search.",
        tags: ["Billing - Receipts"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                status: "ISSUED",
                paymentId: "33333333-3333-4333-8333-333333333333",
                issuedFrom: "2026-07-01T00:00:00.000Z",
                issuedTo: "2026-07-31T23:59:59.999Z",
                page: 0,
                size: 20
              }
            }
          }
        },
        responses: {
          "200": { description: "Receipts loaded" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/billing/receipts": {
      get: {
        summary: "List receipts",
        description:
          "Permission required: billing.receipt.search. Returns hospital-scoped immutable receipt records.",
        operationId: "listReceipts",
        tags: ["Billing - Receipts"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "search",
            in: "query",
            required: false,
            schema: { type: "string", minLength: 1, maxLength: 120 }
          },
          {
            name: "paymentId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "invoiceId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "status",
            in: "query",
            required: false,
            schema: { $ref: "#/components/schemas/ReceiptStatus" }
          },
          {
            name: "issuedFrom",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "issuedTo",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          }
        ],
        responses: {
          "200": { description: "Receipts loaded" },
          "400": { description: "Invalid request query" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      },
      post: {
        summary: "Create receipt",
        description:
          "Permission required: billing.receipt.create. Receipt number is generated server-side after successful payment validation using the governed number generator.",
        operationId: "createReceipt",
        tags: ["Billing - Receipts"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                paymentId: "33333333-3333-4333-8333-333333333333"
              }
            }
          }
        },
        responses: {
          "201": { description: "Receipt created" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Payment not found" },
          "409": { description: "Payment is not completed or receipt already exists" },
          "422": {
            description: "Active patient financial account or approved allocation is required"
          }
        }
      }
    },
    "/billing/receipts/number/{receiptNumber}": {
      get: {
        summary: "Get receipt by receipt number",
        description:
          "Permission required: billing.receipt.read. Looks up an immutable receipt by hospital-scoped receipt number.",
        operationId: "getReceiptByNumber",
        tags: ["Billing - Receipts"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "receiptNumber",
            in: "path",
            required: true,
            schema: { type: "string", minLength: 1, maxLength: 60 }
          }
        ],
        responses: {
          "200": { description: "Receipt loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Receipt not found" }
        }
      }
    },
    "/billing/receipts/{id}": {
      get: {
        summary: "Get receipt",
        description: "Permission required: billing.receipt.read.",
        operationId: "getReceipt",
        tags: ["Billing - Receipts"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Receipt loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Receipt not found" }
        }
      }
    },
    "/billing/receipts/{id}/reprint": {
      post: {
        summary: "Reissue receipt copy",
        description:
          "Permission required: billing.receipt.reprint. Reprint creates a marked receipt copy without mutating the original financial receipt.",
        operationId: "reprintReceipt",
        tags: ["Billing - Receipts"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              example: {
                reason: "Patient requested copy"
              }
            }
          }
        },
        responses: {
          "201": { description: "Receipt copy reissued" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Receipt not found" }
        }
      }
    },
    "/billing/refunds/search": {
      post: {
        summary: "Search refunds",
        description:
          "Permission required: billing.refund.search. Refund search is hospital-scoped and supports pagination, status, payment, invoice, date range, and refund/payment number search.",
        tags: ["Billing - Refunds"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                status: "REQUESTED",
                paymentId: "33333333-3333-4333-8333-333333333333",
                page: 0,
                size: 20
              }
            }
          }
        },
        responses: {
          "200": { description: "Refunds loaded" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/billing/refunds": {
      get: {
        summary: "List refunds",
        description:
          "Permission required: billing.refund.search. Returns hospital-scoped refund records.",
        operationId: "listRefunds",
        tags: ["Billing - Refunds"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "search",
            in: "query",
            required: false,
            schema: { type: "string", minLength: 1, maxLength: 120 }
          },
          {
            name: "paymentId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "invoiceId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "status",
            in: "query",
            required: false,
            schema: { $ref: "#/components/schemas/RefundStatus" }
          },
          {
            name: "createdFrom",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "createdTo",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          }
        ],
        responses: {
          "200": { description: "Refunds loaded" },
          "400": { description: "Invalid request query" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      },
      post: {
        summary: "Create refund request",
        description:
          "Permission required: billing.refund.create. Refund number is generated server-side and cumulative active refunds cannot exceed the original payment.",
        operationId: "createRefund",
        tags: ["Billing - Refunds"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                paymentId: "33333333-3333-4333-8333-333333333333",
                amount: 25,
                reason: "Duplicate payment collected",
                expectedPaymentVersion: 1
              }
            }
          }
        },
        responses: {
          "201": { description: "Refund requested" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Payment not found" },
          "409": {
            description: "Duplicate refund, version conflict, or refund exceeds refundable balance"
          },
          "422": { description: "Active patient financial account is required" }
        }
      }
    },
    "/billing/refunds/{id}": {
      get: {
        summary: "Get refund",
        description: "Permission required: billing.refund.read.",
        operationId: "getRefund",
        tags: ["Billing - Refunds"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Refund loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Refund not found" }
        }
      }
    },
    "/billing/refunds/{id}/approve": {
      post: {
        summary: "Approve refund",
        description:
          "Permission required: billing.refund.create. Approves a refund request using optimistic locking.",
        operationId: "approveRefund",
        tags: ["Billing - Refunds"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { expectedVersion: 1, reason: "Approved by supervisor" }
            }
          }
        },
        responses: {
          "200": { description: "Refund approved" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Refund not found" },
          "409": { description: "Refund version conflict" }
        }
      }
    },
    "/billing/refunds/{id}/reject": {
      post: {
        summary: "Reject refund",
        description:
          "Permission required: billing.refund.create. Rejects a refund request using optimistic locking.",
        operationId: "rejectRefund",
        tags: ["Billing - Refunds"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { expectedVersion: 1, reason: "Not eligible" } }
          }
        },
        responses: {
          "200": { description: "Refund rejected" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Refund not found" },
          "409": { description: "Refund version conflict" }
        }
      }
    },
    "/billing/refunds/{id}/process": {
      post: {
        summary: "Process refund",
        description:
          "Permission required: billing.refund.create. Processes an approved refund as a compensating financial event.",
        operationId: "processRefund",
        tags: ["Billing - Refunds"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { example: { expectedVersion: 1 } } }
        },
        responses: {
          "200": { description: "Refund processed" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Refund not found" },
          "409": { description: "Refund version conflict" }
        }
      }
    },
    "/billing/ledger": {
      get: {
        summary: "Search ledger",
        description:
          "Permission required: billing.payment.read. Ledger is read-only from HTTP, append-only, and represents immutable financial history.",
        operationId: "searchLedger",
        tags: ["Billing - Ledger"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "pfaId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "paymentId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "invoiceId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "sourceAggregate",
            in: "query",
            required: false,
            schema: { type: "string", minLength: 1, maxLength: 80 }
          },
          {
            name: "sourceAggregateId",
            in: "query",
            required: false,
            schema: { type: "string", format: "uuid" }
          },
          {
            name: "eventType",
            in: "query",
            required: false,
            schema: { $ref: "#/components/schemas/LedgerEventType" }
          },
          {
            name: "correlationId",
            in: "query",
            required: false,
            schema: { type: "string", minLength: 1, maxLength: 100 }
          },
          {
            name: "eventFrom",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "eventTo",
            in: "query",
            required: false,
            schema: { type: "string", format: "date-time" }
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 }
          },
          {
            name: "size",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          },
          {
            name: "sortBy",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["createdAt", "updatedAt", "eventTimestamp", "eventType"],
              default: "eventTimestamp"
            }
          },
          {
            name: "sortDirection",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["asc", "desc"], default: "desc" }
          }
        ],
        responses: {
          "200": { description: "Ledger entries loaded" },
          "400": { description: "Invalid request query" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/billing/ledger/{id}": {
      get: {
        summary: "Get ledger entry",
        description:
          "Permission required: billing.payment.read. Loads a single immutable ledger event by id within the active hospital scope.",
        operationId: "getLedgerEntry",
        tags: ["Billing - Ledger"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Ledger entry loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Ledger entry not found" }
        }
      }
    },
    "/billing/ledger/source/{aggregate}/{aggregateId}": {
      get: {
        summary: "Get ledger entries by source",
        description:
          "Permission required: billing.payment.read. Returns immutable ledger facts for a source aggregate and source aggregate id.",
        operationId: "getLedgerBySource",
        tags: ["Billing - Ledger"],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "aggregate",
            in: "path",
            required: true,
            schema: { type: "string", minLength: 1, maxLength: 80 }
          },
          {
            name: "aggregateId",
            in: "path",
            required: true,
            schema: { type: "string", format: "uuid" }
          }
        ],
        responses: {
          "200": { description: "Ledger source entries loaded" },
          "400": { description: "Invalid request params" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/billing/adjustments/search": {
      post: {
        summary: "Search adjustments",
        description:
          "Permission required: billing.adjustment.search. Adjustment search is hospital-scoped and supports pagination, status, original transaction, date range, and adjustment/transaction number search.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                status: "REQUESTED",
                originalTransactionId: "33333333-3333-4333-8333-333333333333",
                page: 0,
                size: 20
              }
            }
          }
        },
        responses: {
          "200": { description: "Adjustments loaded" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" }
        }
      }
    },
    "/billing/adjustments": {
      post: {
        summary: "Create adjustment request",
        description:
          "Permission required: billing.adjustment.create. Adjustment number is generated server-side and the original financial transaction remains immutable.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                originalTransactionId: "33333333-3333-4333-8333-333333333333",
                amount: 10,
                reason: "Approved billing correction"
              }
            }
          }
        },
        responses: {
          "201": { description: "Adjustment requested" },
          "400": { description: "Invalid request body" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Financial transaction not found" },
          "409": { description: "Duplicate adjustment or non-adjustable transaction" },
          "422": { description: "Active patient financial account is required" }
        }
      }
    },
    "/billing/adjustments/{id}": {
      get: {
        summary: "Get adjustment",
        description: "Permission required: billing.adjustment.read.",
        tags: ["Billing"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          "200": { description: "Adjustment loaded" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Adjustment not found" }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    schemas: {
      Money: {
        type: "number",
        format: "decimal",
        multipleOf: 0.01,
        example: 100
      },
      PaymentStatus: {
        type: "string",
        description: "Payment lifecycle status.",
        enum: ["PENDING", "COMPLETED", "FAILED", "VOID", "PARTIALLY_REFUNDED", "REFUNDED"],
        example: "COMPLETED"
      },
      AllocationStatus: {
        type: "string",
        description: "Payment allocation status.",
        enum: ["APPLIED", "REVERSED"],
        example: "APPLIED"
      },
      ReceiptStatus: {
        type: "string",
        description: "Immutable receipt status.",
        enum: ["ISSUED", "REISSUED_COPY"],
        example: "ISSUED"
      },
      RefundStatus: {
        type: "string",
        description: "Refund lifecycle status.",
        enum: ["REQUESTED", "APPROVED", "REJECTED", "COMPLETED", "FAILED", "CANCELLED"],
        example: "REQUESTED"
      },
      PaymentMethod: {
        type: "string",
        description: "Supported payment collection method.",
        enum: [
          "CASH",
          "CARD",
          "UPI",
          "BANK_TRANSFER",
          "INSURANCE",
          "CORPORATE",
          "ADVANCE",
          "OTHER"
        ],
        example: "CASH"
      },
      LedgerEventType: {
        type: "string",
        description: "Immutable financial ledger event type.",
        enum: [
          "PAYMENT_CREATED",
          "PAYMENT_ALLOCATED",
          "RECEIPT_ISSUED",
          "RECEIPT_REPRINTED",
          "REFUND_PROCESSED"
        ],
        example: "PAYMENT_CREATED"
      },
      Payment: {
        type: "object",
        required: [
          "id",
          "pfaId",
          "currencyCode",
          "paymentNumber",
          "status",
          "paymentMethod",
          "amount",
          "availableAllocationAmount",
          "paymentDate",
          "createdAt",
          "updatedAt",
          "version",
          "allocations"
        ],
        properties: {
          id: { type: "string", format: "uuid" },
          pfaId: { type: "string", format: "uuid" },
          invoiceId: { type: ["string", "null"], format: "uuid" },
          currencyId: { type: ["string", "null"], format: "uuid" },
          currencyCode: { type: "string", example: "INR" },
          paymentNumber: { type: "string", example: "PAY-000001" },
          status: { $ref: "#/components/schemas/PaymentStatus" },
          paymentMethod: { $ref: "#/components/schemas/PaymentMethod" },
          amount: { $ref: "#/components/schemas/Money" },
          availableAllocationAmount: { $ref: "#/components/schemas/Money" },
          externalReference: { type: ["string", "null"], example: "CASH-COUNTER-001" },
          paymentDate: { type: "string", format: "date-time" },
          settlementStatus: { type: ["string", "null"] },
          completedBy: { type: ["string", "null"], format: "uuid" },
          completedAt: { type: ["string", "null"], format: "date-time" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          version: { type: "integer", minimum: 1 },
          allocations: { type: "array", items: { $ref: "#/components/schemas/Allocation" } }
        }
      },
      Allocation: {
        type: "object",
        required: [
          "id",
          "paymentId",
          "invoiceId",
          "allocationNumber",
          "amount",
          "allocationDate",
          "createdBy",
          "createdAt"
        ],
        properties: {
          id: { type: "string", format: "uuid" },
          paymentId: { type: "string", format: "uuid" },
          invoiceId: { type: "string", format: "uuid" },
          allocationNumber: { type: "string", example: "PAY-000001-A001" },
          status: { $ref: "#/components/schemas/AllocationStatus" },
          amount: { $ref: "#/components/schemas/Money" },
          allocationDate: { type: "string", format: "date-time" },
          reason: { type: ["string", "null"], maxLength: 500 },
          createdBy: { type: "string", format: "uuid" },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      Receipt: {
        type: "object",
        required: [
          "id",
          "paymentId",
          "pfaId",
          "receiptNumber",
          "status",
          "receiptAmount",
          "issuedBy",
          "issuedAt",
          "isReissue",
          "createdAt",
          "payment"
        ],
        properties: {
          id: { type: "string", format: "uuid" },
          paymentId: { type: "string", format: "uuid" },
          invoiceId: { type: ["string", "null"], format: "uuid" },
          pfaId: { type: "string", format: "uuid" },
          receiptNumber: { type: "string", example: "RCT-000001" },
          status: { $ref: "#/components/schemas/ReceiptStatus" },
          receiptAmount: { $ref: "#/components/schemas/Money" },
          issuedBy: { type: "string", format: "uuid" },
          issuedAt: { type: "string", format: "date-time" },
          isReissue: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          payment: { type: "object" }
        }
      },
      Refund: {
        type: "object",
        required: [
          "id",
          "paymentId",
          "pfaId",
          "refundNumber",
          "status",
          "amount",
          "reason",
          "createdBy",
          "createdAt",
          "updatedAt",
          "version",
          "payment"
        ],
        properties: {
          id: { type: "string", format: "uuid" },
          paymentId: { type: "string", format: "uuid" },
          invoiceId: { type: ["string", "null"], format: "uuid" },
          pfaId: { type: "string", format: "uuid" },
          refundNumber: { type: "string", example: "REF-000001" },
          status: { $ref: "#/components/schemas/RefundStatus" },
          amount: { $ref: "#/components/schemas/Money" },
          reason: { type: "string", maxLength: 500 },
          completedAt: { type: ["string", "null"], format: "date-time" },
          createdBy: { type: "string", format: "uuid" },
          updatedBy: { type: ["string", "null"], format: "uuid" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          version: { type: "integer", minimum: 1 },
          payment: { type: "object" }
        }
      },
      Ledger: {
        type: "object",
        description:
          "Read-only immutable financial ledger event. Ledger entries are append-only and have no HTTP update/delete API.",
        required: [
          "id",
          "hospitalId",
          "pfaId",
          "sourceAggregate",
          "sourceAggregateId",
          "eventType",
          "eventTimestamp",
          "amount",
          "currencyCode",
          "createdAt"
        ],
        properties: {
          id: { type: "string", format: "uuid" },
          hospitalId: { type: "string", format: "uuid" },
          pfaId: { type: "string", format: "uuid" },
          paymentId: { type: ["string", "null"], format: "uuid" },
          invoiceId: { type: ["string", "null"], format: "uuid" },
          sourceAggregate: { type: "string", example: "Payment" },
          sourceAggregateId: { type: "string", format: "uuid" },
          eventType: { $ref: "#/components/schemas/LedgerEventType" },
          eventTimestamp: { type: "string", format: "date-time" },
          amount: { $ref: "#/components/schemas/Money" },
          currencyCode: { type: "string", example: "INR" },
          actorId: { type: ["string", "null"], format: "uuid" },
          correlationId: { type: ["string", "null"], maxLength: 100 },
          metadata: { type: ["object", "null"] },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      Pagination: {
        type: "object",
        properties: {
          page: { type: "integer", minimum: 0, example: 0 },
          size: { type: "integer", minimum: 1, maximum: 100, example: 20 },
          totalElements: { type: "integer", minimum: 0 },
          totalPages: { type: "integer", minimum: 0 }
        }
      },
      SearchResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: {
            allOf: [
              { $ref: "#/components/schemas/Pagination" },
              {
                type: "object",
                properties: {
                  content: { type: "array", items: { type: "object" } }
                }
              }
            ]
          }
        }
      },
      ValidationError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Invalid request body" },
          errors: { type: "array", items: { type: "object" } },
          requestId: { type: "string" }
        }
      },
      ConflictError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Resource conflict" },
          errors: { type: "array", items: { type: "object" } },
          requestId: { type: "string" }
        }
      },
      NotFoundError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Resource not found" },
          errors: { type: "array", items: { type: "object" } },
          requestId: { type: "string" }
        }
      },
      ForbiddenError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Permission denied" },
          errors: { type: "array", items: { type: "object" } },
          requestId: { type: "string" }
        }
      },
      UnauthorizedError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Authentication required" },
          errors: { type: "array", items: { type: "object" } },
          requestId: { type: "string" }
        }
      }
    }
  }
} as const;
