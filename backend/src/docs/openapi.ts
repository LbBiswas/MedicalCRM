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
          { name: "hospitalId", in: "query", required: true, schema: { type: "string", format: "uuid" } },
          { name: "patientId", in: "query", required: false, schema: { type: "string", format: "uuid" } },
          { name: "doctorId", in: "query", required: false, schema: { type: "string", format: "uuid" } },
          { name: "appointmentId", in: "query", required: false, schema: { type: "string", format: "uuid" } },
          { name: "encounterId", in: "query", required: false, schema: { type: "string", format: "uuid" } },
          { name: "recordType", in: "query", required: false, schema: { type: "string", enum: ["opd", "emergency"] } },
          {
            name: "status",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["draft", "in_progress", "completed", "locked", "amended"] }
          },
          { name: "dateFrom", in: "query", required: false, schema: { type: "string", format: "date" } },
          { name: "dateTo", in: "query", required: false, schema: { type: "string", format: "date" } },
          { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 0, default: 0 } },
          { name: "size", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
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
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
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
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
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
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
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
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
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
          { name: "patientId", in: "query", required: false, schema: { type: "string", format: "uuid" } },
          { name: "doctorId", in: "query", required: false, schema: { type: "string", format: "uuid" } },
          { name: "status", in: "query", required: false, schema: { type: "string", enum: ["DRAFT", "ACTIVE", "CANCELLED"] } },
          { name: "dateFrom", in: "query", required: false, schema: { type: "string", format: "date-time" } },
          { name: "dateTo", in: "query", required: false, schema: { type: "string", format: "date-time" } },
          { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 0, default: 0 } },
          { name: "size", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } }
        ],
        responses: {
          "200": {
            description: "Prescriptions loaded. Response items include version for optimistic locking.",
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
          "404": { description: "Hospital, patient, doctor, encounter, or medical record not found" },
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
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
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
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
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
          "200": { description: "Prescription updated. Response includes version for optimistic locking." },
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
        parameters: [{ name: "prescriptionNumber", in: "path", required: true, schema: { type: "string" } }],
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
        description: "Permission required: prescriptions.read. Patient id is path-scoped and hospital context is tenant-scoped.",
        tags: ["Prescriptions"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "patientId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
          { name: "status", in: "query", required: false, schema: { type: "string", enum: ["DRAFT", "ACTIVE", "CANCELLED"] } },
          { name: "dateFrom", in: "query", required: false, schema: { type: "string", format: "date-time" } },
          { name: "dateTo", in: "query", required: false, schema: { type: "string", format: "date-time" } },
          { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 0, default: 0 } },
          { name: "size", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } }
        ],
        responses: {
          "200": {
            description: "Patient prescriptions loaded. Response items include version for optimistic locking.",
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
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { expectedVersion: 1, cancellationReason: "Entered in error" }
            }
          }
        },
        responses: {
          "200": { description: "Prescription cancelled. Response includes version for optimistic locking." },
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
        description: "Permission required: lab_tests.read. Foundation endpoint uses tenant hospital context.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { example: { page: 0, size: 20 } } } },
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
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Lab test loaded" }, "404": { description: "Lab test not found" } }
      },
      put: {
        summary: "Update lab test",
        description: "Permission required: lab_tests.update. Workflow body requires expectedVersion.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { example: { expectedVersion: 1, name: "CBC" } } } },
        responses: { "200": { description: "Lab test updated" }, "501": { description: "Implemented in Sprint 5B.3" } }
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
              example: { testCode: "CBC", name: "Complete Blood Count", categoryCode: "BLOOD", price: 250 }
            }
          }
        },
        responses: { "201": { description: "Lab test created" }, "501": { description: "Implemented in Sprint 5B.3" } }
      }
    },
    "/lab-tests/{id}/activate": {
      patch: {
        summary: "Activate lab test",
        description: "Permission required: lab_tests.update.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { example: { expectedVersion: 1 } } } },
        responses: { "200": { description: "Lab test activated" }, "501": { description: "Implemented in Sprint 5B.3" } }
      }
    },
    "/lab-tests/{id}/deactivate": {
      patch: {
        summary: "Deactivate lab test",
        description: "Permission required: lab_tests.update.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { example: { expectedVersion: 1 } } } },
        responses: { "200": { description: "Lab test deactivated" }, "501": { description: "Implemented in Sprint 5B.3" } }
      }
    },
    "/lab-orders/search": {
      post: {
        summary: "Search lab orders",
        description: "Permission required: lab_orders.read. List responses avoid result payload PHI.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { example: { page: 0, size: 20 } } } },
        responses: { "200": { description: "Lab orders loaded" } }
      }
    },
    "/lab-orders/{id}": {
      get: {
        summary: "Get lab order",
        description: "Permission required: lab_orders.read.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Lab order loaded" }, "404": { description: "Lab order not found" } }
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
              example: { patientId: "uuid", priority: "ROUTINE", items: [{ labTestId: "uuid", lineNumber: 1 }] }
            }
          }
        },
        responses: { "201": { description: "Lab order created" }, "501": { description: "Implemented in Sprint 5B.3" } }
      }
    },
    "/lab-orders/{id}/status": {
      patch: {
        summary: "Update lab order status",
        description: "Permission required: lab_orders.update_status.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { example: { status: "SAMPLE_COLLECTED", expectedVersion: 1 } } } },
        responses: { "200": { description: "Lab order status updated" }, "501": { description: "Implemented in Sprint 5B.3" } }
      }
    },
    "/lab-orders/{id}/cancel": {
      post: {
        summary: "Cancel lab order",
        description: "Permission required: lab_orders.cancel.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { example: { cancellationReason: "Duplicate order", expectedVersion: 1 } } } },
        responses: { "200": { description: "Lab order cancelled" }, "501": { description: "Implemented in Sprint 5B.3" } }
      }
    },
    "/lab-order-items/{id}": {
      get: {
        summary: "Get lab order item",
        description: "Permission required: lab_orders.read.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Lab order item loaded" }, "404": { description: "Lab order item not found" } }
      }
    },
    "/lab-order-items/{id}/status": {
      patch: {
        summary: "Update lab order item status",
        description: "Permission required: lab_orders.update_status.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { example: { status: "SAMPLE_RECEIVED", expectedVersion: 1 } } } },
        responses: { "200": { description: "Lab order item status updated" }, "501": { description: "Implemented in Sprint 5B.3" } }
      }
    },
    "/lab-order-items/{id}/results": {
      post: {
        summary: "Enter lab result",
        description: "Permission required: lab_results.create.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { example: { resultText: "Normal", abnormalFlag: false } } } },
        responses: { "201": { description: "Lab result entered" }, "501": { description: "Implemented in Sprint 5B.3" } }
      }
    },
    "/lab-results/{id}": {
      get: {
        summary: "Get lab result",
        description: "Permission required: lab_results.read.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { "200": { description: "Lab result loaded" }, "404": { description: "Lab result not found" } }
      },
      put: {
        summary: "Update lab result",
        description: "Permission required: lab_results.update.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { example: { resultText: "Normal", expectedVersion: 1 } } } },
        responses: { "200": { description: "Lab result updated" }, "501": { description: "Implemented in Sprint 5B.3" } }
      }
    },
    "/lab-results/{id}/verify": {
      post: {
        summary: "Verify lab result",
        description: "Permission required: lab_results.verify.",
        tags: ["Laboratory"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: { required: true, content: { "application/json": { example: { verificationNotes: "Reviewed", expectedVersion: 1 } } } },
        responses: { "200": { description: "Lab result verified" }, "501": { description: "Implemented in Sprint 5B.3" } }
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
          { name: "patientId", in: "path", required: true, schema: { type: "string", format: "uuid" } },
          { name: "dateFrom", in: "query", required: false, schema: { type: "string", format: "date-time" } },
          { name: "dateTo", in: "query", required: false, schema: { type: "string", format: "date-time" } },
          { name: "categoryCode", in: "query", required: false, schema: { type: "string", enum: ["BLOOD", "URINE", "IMAGING", "CARDIAC", "NEUROLOGICAL", "OTHER"] } },
          { name: "doctorId", in: "query", required: false, schema: { type: "string", format: "uuid" } },
          { name: "abnormalFlag", in: "query", required: false, schema: { type: "boolean" } },
          { name: "sortBy", in: "query", required: false, schema: { type: "string", enum: ["verifiedAt", "publishedAt", "orderDate", "testName"], default: "verifiedAt" } },
          { name: "sortDirection", in: "query", required: false, schema: { type: "string", enum: ["asc", "desc"], default: "desc" } },
          { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 0, default: 0 } },
          { name: "size", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } }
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
          "400": { description: "Invalid patient id, query filter, pagination, sort, or date range" },
          "401": { description: "Authentication required" },
          "403": { description: "Permission or hospital access denied" },
          "404": { description: "Patient not found" },
          "500": { description: "Unexpected server error" }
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
    }
  }
} as const;
