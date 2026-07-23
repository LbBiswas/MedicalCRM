import {
  buildMasterDataPermissions,
  mapMasterDataRecord,
  masterDataCreateSchema,
  masterDataSearchSchema
} from "../../src/shared/master-data";

describe("master data foundation", () => {
  it("builds the standard RBAC permission template", () => {
    expect(buildMasterDataPermissions("appointment-types")).toEqual({
      create: "appointment-types.create",
      read: "appointment-types.read",
      update: "appointment-types.update",
      delete: "appointment-types.delete"
    });
  });

  it("normalizes search defaults for reusable master data APIs", () => {
    const input = masterDataSearchSchema.parse({
      hospitalId: "3d7a7a8c-7f3c-42e8-92b9-8a18a0db3f22"
    });

    expect(input).toEqual({
      hospitalId: "3d7a7a8c-7f3c-42e8-92b9-8a18a0db3f22",
      page: 0,
      size: 20,
      sortBy: "name",
      sortDirection: "asc"
    });
  });

  it("validates the standard create payload", () => {
    const input = masterDataCreateSchema.parse({
      code: "BLOOD_GROUP_A_POS",
      name: "A Positive",
      description: "Blood group master"
    });

    expect(input).toEqual({
      code: "BLOOD_GROUP_A_POS",
      name: "A Positive",
      description: "Blood group master",
      status: "ACTIVE"
    });
  });

  it("maps audit fields without exposing hospital scope", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");

    expect(
      mapMasterDataRecord({
        id: "master-1",
        hospitalId: "hospital-1",
        code: "ROOM_TYPE_PRIVATE",
        name: "Private Room",
        description: null,
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        createdBy: "user-1",
        updatedBy: null
      })
    ).toEqual({
      id: "master-1",
      code: "ROOM_TYPE_PRIVATE",
      name: "Private Room",
      description: null,
      status: "ACTIVE",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      deletedAt: null,
      createdBy: "user-1",
      updatedBy: null
    });
  });
});
