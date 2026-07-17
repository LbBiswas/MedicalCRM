import type { Request } from "express";
import { ConflictError, NotFoundError } from "../../shared/errors/app-error";
import { auditService } from "../audit/audit.service";
import { passwordService } from "../auth/password.service";
import { mapUser } from "./users.mapper";
import { UsersRepository } from "./users.repository";
import type {
  AssignHospitalRolesInput,
  CreateUserInput,
  ListUsersInput,
  UpdateUserInput
} from "./users.validators";

export class UsersService {
  public constructor(private readonly usersRepository = new UsersRepository()) {}

  public async list(input: ListUsersInput) {
    const size = input.size;
    const page = input.page;
    const result = await this.usersRepository.list({
      hospitalId: input.hospitalId,
      search: input.search,
      skip: page * size,
      take: size
    });
    return {
      content: result.content.map(mapUser),
      page,
      pageNumber: page,
      size,
      pageSize: size,
      totalElements: result.totalElements,
      totalPages: Math.ceil(result.totalElements / size),
      first: page === 0,
      last: (page + 1) * size >= result.totalElements,
      hasNext: (page + 1) * size < result.totalElements,
      hasPrevious: page > 0
    };
  }

  public async get(id: string) {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return mapUser(user);
  }

  public async create(request: Request, input: CreateUserInput) {
    const existing = await this.usersRepository.list({
      hospitalId: input.hospitalId,
      search: input.email,
      skip: 0,
      take: 1
    });
    if (
      existing.content.some(
        (user) => user.email === input.email || user.username === input.username
      )
    ) {
      throw new ConflictError("User email or username already exists");
    }
    const user = await this.usersRepository.create({
      ...input,
      passwordHash: await passwordService.hash(input.password)
    });
    await auditService.record(request, "users.create", "user", user.id);
    return this.get(user.id);
  }

  public async update(request: Request, id: string, input: UpdateUserInput) {
    await this.usersRepository.update(id, input);
    await auditService.record(request, "users.update", "user", id);
    return this.get(id);
  }

  public async activate(request: Request, id: string) {
    await this.usersRepository.setStatus(id, "active");
    await auditService.record(request, "users.activate", "user", id);
  }

  public async deactivate(request: Request, id: string) {
    await this.usersRepository.setStatus(id, "inactive");
    await auditService.record(request, "users.deactivate", "user", id);
  }

  public async softDelete(request: Request, id: string) {
    await this.usersRepository.softDelete(id);
    await auditService.record(request, "users.delete", "user", id);
  }

  public async assignHospitalRoles(request: Request, id: string, input: AssignHospitalRolesInput) {
    await this.usersRepository.assignHospitalRoles(id, input);
    await auditService.record(request, "users.roles.assign", "user", id, {
      hospitalId: input.hospitalId
    });
    return this.get(id);
  }
}

export const usersService = new UsersService();
