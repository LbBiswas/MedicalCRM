import { CERTIFICATION_ROLES } from "../../prisma/seed-certification-actors";
import { PERMISSIONS } from "../../src/modules/rbac/rbac.constants";

describe("Sprint 8.3C.6A certification actor RBAC seed", () => {
  it("allows approved-active service version search for catalog manager and finance approver only", () => {
    expect(CERTIFICATION_ROLES.CATALOG_MANAGER.permissions).toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_SEARCH
    );
    expect(CERTIFICATION_ROLES.FINANCE_APPROVER.permissions).toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_SEARCH
    );
    expect(CERTIFICATION_ROLES.LIMITED_VIEWER.permissions).not.toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_SEARCH
    );
  });

  it("preserves maker-checker boundaries", () => {
    expect(CERTIFICATION_ROLES.CATALOG_MANAGER.permissions).toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_SUBMIT
    );
    expect(CERTIFICATION_ROLES.CATALOG_MANAGER.permissions).not.toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_APPROVE
    );
    expect(CERTIFICATION_ROLES.CATALOG_MANAGER.permissions).not.toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_REJECT
    );

    expect(CERTIFICATION_ROLES.FINANCE_APPROVER.permissions).toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_APPROVE
    );
    expect(CERTIFICATION_ROLES.FINANCE_APPROVER.permissions).toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_REJECT
    );
    expect(CERTIFICATION_ROLES.FINANCE_APPROVER.permissions).not.toContain(
      PERMISSIONS.BILLING_SERVICE_CREATE
    );
    expect(CERTIFICATION_ROLES.FINANCE_APPROVER.permissions).not.toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_CREATE
    );
    expect(CERTIFICATION_ROLES.FINANCE_APPROVER.permissions).not.toContain(
      PERMISSIONS.BILLING_SERVICE_VERSION_SUBMIT
    );
  });
});
