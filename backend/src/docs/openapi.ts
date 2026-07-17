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
