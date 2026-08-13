import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma";

export class SpecializationsRepository {
  public async search(input: {
    readonly hospitalId: string;
    readonly departmentId?: string;
    readonly search?: string;
    readonly active?: boolean;
    readonly skip: number;
    readonly take: number;
    readonly sortBy?: "name" | "speciality" | "code" | "createdAt";
    readonly sortDirection?: "asc" | "desc";
  }) {
    const orderField = ["name", "code"].includes(input.sortBy ?? "")
      ? "speciality"
      : (input.sortBy ?? "speciality");
    const where: Prisma.SpecializationWhereInput = {
      hospitalId: input.hospitalId,
      departmentId: input.departmentId,
      active: input.active,
      ...(input.search ? { speciality: { contains: input.search, mode: "insensitive" } } : {})
    };
    const [content, totalElements] = await prisma.$transaction([
      prisma.specialization.findMany({
        where,
        skip: input.skip,
        take: input.take,
        orderBy: { [orderField]: input.sortDirection ?? "asc" },
        include: { department: true }
      }),
      prisma.specialization.count({ where })
    ]);
    return { content, totalElements };
  }

  public findById(hospitalId: string, id: string) {
    return prisma.specialization.findFirst({
      where: { id, hospitalId },
      include: { department: true }
    });
  }

  public findBySpeciality(hospitalId: string, departmentId: string, speciality: string) {
    return prisma.specialization.findFirst({
      where: { hospitalId, departmentId, speciality },
      include: { department: true }
    });
  }

  public countDoctorReferences(hospitalId: string, id: string) {
    return prisma.doctorSpecialization.count({
      where: {
        specializationId: id,
        doctor: { hospitalId, deletedAt: null }
      }
    });
  }

  public create(data: Prisma.SpecializationCreateInput) {
    return prisma.specialization.create({ data, include: { department: true } });
  }

  public update(id: string, data: Prisma.SpecializationUpdateInput) {
    return prisma.specialization.update({ where: { id }, data, include: { department: true } });
  }

  public softDelete(id: string) {
    return prisma.specialization.update({
      where: { id },
      data: { active: false },
      include: { department: true }
    });
  }
}
