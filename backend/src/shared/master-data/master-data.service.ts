import { ConflictError, NotFoundError } from "../errors/app-error";
import { mapMasterDataPage } from "./master-data.mapper";
import type {
  MasterDataActorContext,
  MasterDataCreateInput,
  MasterDataDto,
  MasterDataRecord,
  MasterDataRepositoryPort,
  MasterDataSearchInput,
  MasterDataServicePort,
  MasterDataUpdateInput
} from "./master-data.types";

export interface MasterDataServiceConfig<
  TRecord extends MasterDataRecord,
  TDto extends MasterDataDto,
  TCreateInput extends MasterDataCreateInput,
  TUpdateInput extends MasterDataUpdateInput
> {
  readonly resourceName: string;
  readonly repository: MasterDataRepositoryPort<TRecord, TCreateInput, TUpdateInput>;
  readonly mapper: (record: TRecord) => TDto;
}

export class BaseMasterDataService<
  TRecord extends MasterDataRecord,
  TDto extends MasterDataDto,
  TCreateInput extends MasterDataCreateInput,
  TUpdateInput extends MasterDataUpdateInput
> implements MasterDataServicePort<TDto, TCreateInput, TUpdateInput> {
  public constructor(
    private readonly config: MasterDataServiceConfig<TRecord, TDto, TCreateInput, TUpdateInput>
  ) {}

  public async search(input: MasterDataSearchInput) {
    const result = await this.config.repository.search({
      hospitalId: input.hospitalId,
      search: input.search,
      status: input.status,
      skip: input.page * input.size,
      take: input.size,
      sortBy: input.sortBy,
      sortDirection: input.sortDirection
    });

    return mapMasterDataPage(result.content, input, result.totalElements, this.config.mapper);
  }

  public async get(hospitalId: string, id: string): Promise<TDto> {
    const record = await this.config.repository.findById(hospitalId, id);
    if (!record) throw new NotFoundError(`${this.config.resourceName} not found`);
    return this.config.mapper(record);
  }

  public async create(input: TCreateInput, context: MasterDataActorContext): Promise<TDto> {
    const existing = await this.config.repository.findByCode(context.hospitalId, input.code);
    if (existing) throw new ConflictError(`${this.config.resourceName} code already exists`);

    const record = await this.config.repository.create(input, context);
    return this.config.mapper(record);
  }

  public async update(
    hospitalId: string,
    id: string,
    input: TUpdateInput,
    context: MasterDataActorContext
  ): Promise<TDto> {
    const existing = await this.config.repository.findById(hospitalId, id);
    if (!existing) throw new NotFoundError(`${this.config.resourceName} not found`);

    if (input.code && input.code !== existing.code) {
      const duplicate = await this.config.repository.findByCode(hospitalId, input.code);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictError(`${this.config.resourceName} code already exists`);
      }
    }

    const record = await this.config.repository.update(hospitalId, id, input, context);
    return this.config.mapper(record);
  }

  public async softDelete(
    hospitalId: string,
    id: string,
    context: MasterDataActorContext
  ): Promise<void> {
    const existing = await this.config.repository.findById(hospitalId, id);
    if (!existing) throw new NotFoundError(`${this.config.resourceName} not found`);

    await this.config.repository.softDelete(hospitalId, id, context);
  }
}
