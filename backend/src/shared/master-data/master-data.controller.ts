import type { Request, Response } from "express";
import { HTTP_STATUS } from "../constants/app.constants";
import { AuthenticationError } from "../errors/app-error";
import { sendSuccess } from "../response/api-response";
import type {
  MasterDataCreateInput,
  MasterDataServicePort,
  MasterDataSearchInput,
  MasterDataUpdateInput,
  MasterDataDto
} from "./master-data.types";

const getParam = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

const getActorContext = (request: Request) => {
  const hospitalId = request.context.hospital?.id;
  const userId = request.context.user?.id;
  if (!hospitalId || !userId) throw new AuthenticationError();
  return { hospitalId, userId };
};

export interface MasterDataControllerMessages {
  readonly search: string;
  readonly get: string;
  readonly create: string;
  readonly update: string;
  readonly delete: string;
}

export class BaseMasterDataController<
  TDto extends MasterDataDto,
  TCreateInput extends MasterDataCreateInput,
  TUpdateInput extends MasterDataUpdateInput
> {
  public constructor(
    private readonly service: MasterDataServicePort<TDto, TCreateInput, TUpdateInput>,
    private readonly messages: MasterDataControllerMessages
  ) {}

  public async search(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      this.messages.search,
      await this.service.search(request.body as MasterDataSearchInput)
    );
  }

  public async get(request: Request, response: Response): Promise<void> {
    const context = getActorContext(request);
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      this.messages.get,
      await this.service.get(context.hospitalId, getParam(request, "id"))
    );
  }

  public async create(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      this.messages.create,
      await this.service.create(request.body as TCreateInput, getActorContext(request))
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    const context = getActorContext(request);
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      this.messages.update,
      await this.service.update(
        context.hospitalId,
        getParam(request, "id"),
        request.body as TUpdateInput,
        context
      )
    );
  }

  public async softDelete(request: Request, response: Response): Promise<void> {
    const context = getActorContext(request);
    await this.service.softDelete(context.hospitalId, getParam(request, "id"), context);
    sendSuccess(response, HTTP_STATUS.OK, this.messages.delete, {});
  }
}
