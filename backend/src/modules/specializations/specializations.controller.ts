import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { specializationsService } from "./specializations.service";
import type {
  SpecializationRestSearchInput,
  SpecializationRestUpdateInput,
  SpecializationRestWriteInput,
  SpecializationSearchInput,
  SpecializationStatusInput,
  SpecializationUpdateInput,
  SpecializationWriteInput
} from "./specializations.validators";

const idParam = (request: Request): string => {
  const value = request.params.id;
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

export class SpecializationsController {
  public async search(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Specializations loaded",
      await specializationsService.search(request.body as SpecializationSearchInput)
    );
  }

  public async searchRest(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Specializations loaded",
      await specializationsService.searchRest(
        request.context.hospital?.id ?? "",
        request.query as unknown as SpecializationRestSearchInput
      )
    );
  }

  public async get(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Specialization loaded",
      await specializationsService.get(request.context.hospital?.id ?? "", idParam(request))
    );
  }

  public async create(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Specialization created",
      await specializationsService.create(request, request.body as SpecializationWriteInput)
    );
  }

  public async createRest(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Specialization created",
      await specializationsService.createRest(request, request.body as SpecializationRestWriteInput)
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Specialization updated",
      await specializationsService.update(
        request,
        idParam(request),
        request.body as SpecializationUpdateInput
      )
    );
  }

  public async updateRest(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Specialization updated",
      await specializationsService.updateRest(
        request,
        idParam(request),
        request.body as SpecializationRestUpdateInput
      )
    );
  }

  public async updateStatus(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Specialization status updated",
      await specializationsService.updateStatus(
        request,
        idParam(request),
        request.body as SpecializationStatusInput
      )
    );
  }

  public async softDelete(request: Request, response: Response): Promise<void> {
    await specializationsService.softDelete(request, idParam(request));
    sendSuccess(response, HTTP_STATUS.OK, "Specialization deleted", {});
  }
}

export const specializationsController = new SpecializationsController();
