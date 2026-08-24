import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import {
  laboratoryResponseMapper,
  type LaboratoryResponseMapper
} from "./laboratory.response-mapper";
import {
  laboratoryBillingMappingService,
  type LaboratoryBillingMappingService
} from "./laboratory-billing-mapping.service";
import { laboratoryService, type LaboratoryService } from "./laboratory.service";
import type {
  CancelLabOrderDto,
  CreateLabOrderDto,
  CreateLabTestDto,
  EnterLabResultDto,
  SearchLabOrdersDto,
  SearchLabTestsDto,
  UpdateLabOrderItemStatusDto,
  UpdateLabOrderStatusDto,
  UpdateLabResultDto,
  UpdateLabTestDto,
  VerifyLabResultDto
} from "./laboratory.dto";
import type {
  LaboratoryBillingMappingPreviewDto,
  UpsertLaboratoryBillingMappingDto
} from "./laboratory-billing-mapping.dto";
import type { LaboratoryServiceContext } from "./laboratory.types";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): LaboratoryServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? ""
  };
}

export class LaboratoryController {
  public constructor(
    private readonly service: LaboratoryService = laboratoryService,
    private readonly mapper: LaboratoryResponseMapper = laboratoryResponseMapper,
    private readonly billingMapping: LaboratoryBillingMappingService = laboratoryBillingMappingService
  ) {}

  public async searchLabTests(request: Request, response: Response): Promise<void> {
    const result = await this.service.searchLabTests(
      serviceContext(request),
      request.body as SearchLabTestsDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab tests loaded",
      this.mapper.toLabTestListResponse(result)
    );
  }

  public async getLabTest(request: Request, response: Response): Promise<void> {
    const result = await this.service.getLabTest(serviceContext(request), param(request, "id"));
    sendSuccess(response, HTTP_STATUS.OK, "Lab test loaded", this.mapper.toLabTestResponse(result));
  }

  public async getLabTestByCode(request: Request, response: Response): Promise<void> {
    const result = await this.service.getLabTestByCode(
      serviceContext(request),
      param(request, "testCode")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Lab test loaded", this.mapper.toLabTestResponse(result));
  }

  public async getLabTestBillingMapping(request: Request, response: Response): Promise<void> {
    const result = await this.billingMapping.getMapping(
      serviceContext(request),
      param(request, "testCode"),
      request.query
    );
    sendSuccess(response, HTTP_STATUS.OK, "Laboratory billing mapping loaded", result);
  }

  public async previewLabTestBillingMapping(request: Request, response: Response): Promise<void> {
    const result = await this.billingMapping.previewMapping(
      serviceContext(request),
      param(request, "testCode"),
      request.body as LaboratoryBillingMappingPreviewDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Laboratory billing mapping preview loaded", result);
  }

  public async upsertLabTestBillingMapping(request: Request, response: Response): Promise<void> {
    const result = await this.billingMapping.upsertMapping(
      serviceContext(request),
      param(request, "testCode"),
      request.body as UpsertLaboratoryBillingMappingDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Laboratory billing mapping saved", result);
  }

  public async deactivateLabTestBillingMapping(request: Request, response: Response): Promise<void> {
    const body = request.body as { readonly expectedVersion: number };
    const result = await this.billingMapping.deactivateMapping(
      serviceContext(request),
      param(request, "testCode"),
      body.expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Laboratory billing mapping deactivated", result);
  }

  public async createLabTest(request: Request, response: Response): Promise<void> {
    const result = await this.service.createLabTest(
      serviceContext(request),
      request.body as CreateLabTestDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Lab test created",
      this.mapper.toLabTestResponse(result)
    );
  }

  public async updateLabTest(request: Request, response: Response): Promise<void> {
    const result = await this.service.updateLabTest(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateLabTestDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab test updated",
      this.mapper.toLabTestResponse(result)
    );
  }

  public async activateLabTest(request: Request, response: Response): Promise<void> {
    const result = await this.service.activateLabTest(
      serviceContext(request),
      param(request, "id"),
      (request.body as { readonly expectedVersion: number }).expectedVersion
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab test activated",
      this.mapper.toLabTestResponse(result)
    );
  }

  public async deactivateLabTest(request: Request, response: Response): Promise<void> {
    const result = await this.service.deactivateLabTest(
      serviceContext(request),
      param(request, "id"),
      (request.body as { readonly expectedVersion: number }).expectedVersion
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab test deactivated",
      this.mapper.toLabTestResponse(result)
    );
  }

  public async searchLabOrders(request: Request, response: Response): Promise<void> {
    const result = await this.service.searchLabOrders(
      serviceContext(request),
      request.body as SearchLabOrdersDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab orders loaded",
      this.mapper.toLabOrderListResponse(result)
    );
  }

  public async getLabOrder(request: Request, response: Response): Promise<void> {
    const result = await this.service.getLabOrder(serviceContext(request), param(request, "id"));
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab order loaded",
      this.mapper.toLabOrderDetailResponse(result)
    );
  }

  public async getLabOrderByNumber(request: Request, response: Response): Promise<void> {
    const result = await this.service.getLabOrderByNumber(
      serviceContext(request),
      param(request, "orderNumber")
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab order loaded",
      this.mapper.toLabOrderDetailResponse(result)
    );
  }

  public async createLabOrder(request: Request, response: Response): Promise<void> {
    const result = await this.service.createLabOrder(
      serviceContext(request),
      request.body as CreateLabOrderDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Lab order created",
      this.mapper.toLabOrderDetailResponse(result)
    );
  }

  public async updateLabOrderStatus(request: Request, response: Response): Promise<void> {
    const result = await this.service.updateLabOrderStatus(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateLabOrderStatusDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab order status updated",
      this.mapper.toLabOrderDetailResponse(result)
    );
  }

  public async cancelLabOrder(request: Request, response: Response): Promise<void> {
    const result = await this.service.cancelLabOrder(
      serviceContext(request),
      param(request, "id"),
      request.body as CancelLabOrderDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab order cancelled",
      this.mapper.toLabOrderDetailResponse(result)
    );
  }

  public async getLabOrderItem(request: Request, response: Response): Promise<void> {
    const result = await this.service.getLabOrderItem(
      serviceContext(request),
      param(request, "id")
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab order item loaded",
      this.mapper.toLabOrderItemResponse(result)
    );
  }

  public async updateLabOrderItemStatus(request: Request, response: Response): Promise<void> {
    const result = await this.service.updateLabOrderItemStatus(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateLabOrderItemStatusDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab order item status updated",
      this.mapper.toLabOrderItemResponse(result)
    );
  }

  public async getLabResult(request: Request, response: Response): Promise<void> {
    const result = await this.service.getLabResult(serviceContext(request), param(request, "id"));
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab result loaded",
      this.mapper.toLabResultResponse(result)
    );
  }

  public async enterLabResult(request: Request, response: Response): Promise<void> {
    const result = await this.service.enterLabResult(
      serviceContext(request),
      param(request, "id"),
      request.body as EnterLabResultDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Lab result entered",
      this.mapper.toLabResultResponse(result)
    );
  }

  public async updateLabResult(request: Request, response: Response): Promise<void> {
    const result = await this.service.updateLabResult(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateLabResultDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab result updated",
      this.mapper.toLabResultResponse(result)
    );
  }

  public async verifyLabResult(request: Request, response: Response): Promise<void> {
    const result = await this.service.verifyLabResult(
      serviceContext(request),
      param(request, "id"),
      request.body as VerifyLabResultDto
    );
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Lab result verified",
      this.mapper.toLabResultResponse(result)
    );
  }

  public async patientLabHistory(request: Request, response: Response): Promise<void> {
    const result = await this.service.getPatientLabHistory(serviceContext(request), {
      ...(request.query as unknown as Omit<
        Parameters<LaboratoryService["getPatientLabHistory"]>[1],
        "patientId"
      >),
      patientId: param(request, "patientId")
    });
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Patient lab history loaded",
      this.mapper.toPatientLabHistoryResponse(result)
    );
  }
}

export const laboratoryController = new LaboratoryController();
