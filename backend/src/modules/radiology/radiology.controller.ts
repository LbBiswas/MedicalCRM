/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import type {
  ApproveRadiologyResultDto,
  CancelRadiologyOrderDto,
  CreateRadiologyOrderDto,
  CreateRadiologyTestDto,
  EnterRadiologyResultDto,
  SearchRadiologyOrdersDto,
  SearchRadiologyTestsDto,
  UpdateRadiologyOrderStatusDto,
  UpdateRadiologyResultDto,
  UpdateRadiologyTestDto
} from "./radiology.dto";
import type {
  CreateRadiologyServiceCategoryDto,
  CreateRadiologyServiceDto,
  SearchRadiologyServiceCategoriesDto,
  SearchRadiologyServicesDto,
  UpdateRadiologyServiceCategoryDto,
  UpdateRadiologyServiceDto
} from "./radiology-service-master.dto";
import type { UpsertRadiologyBillingMappingDto } from "./radiology-billing-mapping.dto";
import { radiologyService, type RadiologyService } from "./radiology.service";
import {
  radiologyServiceMasterService,
  type RadiologyServiceMasterService
} from "./radiology-service-master.service";
import {
  radiologyBillingMappingService,
  type RadiologyBillingMappingService
} from "./radiology-billing-mapping.service";
import type { RadiologyServiceContext } from "./radiology.types";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

function serviceContext(request: Request): RadiologyServiceContext {
  return {
    actorUserId: request.context.user?.id ?? "",
    hospitalId: request.context.hospital?.id ?? "",
    requestId: request.context.requestId,
    correlationId: request.context.correlationId
  };
}

export class RadiologyController {
  public constructor(
    private readonly service: RadiologyService = radiologyService,
    private readonly serviceMaster: RadiologyServiceMasterService = radiologyServiceMasterService,
    private readonly billingMapping: RadiologyBillingMappingService = radiologyBillingMappingService
  ) {}

  public async searchServiceCategories(request: Request, response: Response): Promise<void> {
    const result = await this.serviceMaster.searchCategories(
      serviceContext(request),
      request.body as SearchRadiologyServiceCategoriesDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology service categories loaded", result);
  }

  public async getServiceCategory(request: Request, response: Response): Promise<void> {
    const result = await this.serviceMaster.getCategory(
      serviceContext(request),
      param(request, "id")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology service category loaded", result);
  }

  public async createServiceCategory(request: Request, response: Response): Promise<void> {
    const result = await this.serviceMaster.createCategory(
      serviceContext(request),
      request.body as CreateRadiologyServiceCategoryDto
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Radiology service category created", result);
  }

  public async updateServiceCategory(request: Request, response: Response): Promise<void> {
    const result = await this.serviceMaster.updateCategory(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateRadiologyServiceCategoryDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology service category updated", result);
  }

  public async deactivateServiceCategory(request: Request, response: Response): Promise<void> {
    const expectedVersion = Number(request.body?.expectedVersion);
    const result = await this.serviceMaster.deactivateCategory(
      serviceContext(request),
      param(request, "id"),
      expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology service category deactivated", result);
  }

  public async reactivateServiceCategory(request: Request, response: Response): Promise<void> {
    const expectedVersion = Number(request.body?.expectedVersion);
    const result = await this.serviceMaster.reactivateCategory(
      serviceContext(request),
      param(request, "id"),
      expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology service category reactivated", result);
  }

  public async searchServices(request: Request, response: Response): Promise<void> {
    const result = await this.serviceMaster.searchServices(
      serviceContext(request),
      request.body as SearchRadiologyServicesDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology services loaded", result);
  }

  public async getServiceMasterRecord(request: Request, response: Response): Promise<void> {
    const result = await this.serviceMaster.getService(
      serviceContext(request),
      param(request, "id")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology service loaded", result);
  }

  public async createServiceMasterRecord(request: Request, response: Response): Promise<void> {
    const result = await this.serviceMaster.createService(
      serviceContext(request),
      request.body as CreateRadiologyServiceDto
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Radiology service created", result);
  }

  public async updateServiceMasterRecord(request: Request, response: Response): Promise<void> {
    const result = await this.serviceMaster.updateService(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateRadiologyServiceDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology service updated", result);
  }

  public async deactivateServiceMasterRecord(request: Request, response: Response): Promise<void> {
    const expectedVersion = Number(request.body?.expectedVersion);
    const result = await this.serviceMaster.deactivateService(
      serviceContext(request),
      param(request, "id"),
      expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology service deactivated", result);
  }

  public async reactivateServiceMasterRecord(request: Request, response: Response): Promise<void> {
    const expectedVersion = Number(request.body?.expectedVersion);
    const result = await this.serviceMaster.reactivateService(
      serviceContext(request),
      param(request, "id"),
      expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology service reactivated", result);
  }

  public async getServiceBillingMapping(request: Request, response: Response): Promise<void> {
    const result = await this.billingMapping.getMapping(
      serviceContext(request),
      param(request, "id"),
      request.query
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology billing mapping loaded", result);
  }

  public async upsertServiceBillingMapping(request: Request, response: Response): Promise<void> {
    const result = await this.billingMapping.upsertMapping(
      serviceContext(request),
      param(request, "id"),
      request.body as UpsertRadiologyBillingMappingDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology billing mapping saved", result);
  }

  public async deactivateServiceBillingMapping(
    request: Request,
    response: Response
  ): Promise<void> {
    const expectedVersion = Number(request.body?.expectedVersion);
    const result = await this.billingMapping.deactivateMapping(
      serviceContext(request),
      param(request, "id"),
      expectedVersion
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology billing mapping deactivated", result);
  }

  public async searchRadiologyTests(request: Request, response: Response): Promise<void> {
    const result = await this.service.searchRadiologyTests(
      serviceContext(request),
      request.body as SearchRadiologyTestsDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology tests loaded", result);
  }

  public async getRadiologyTest(request: Request, response: Response): Promise<void> {
    const result = await this.service.getRadiologyTest(
      serviceContext(request),
      param(request, "id")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology test loaded", result);
  }

  public async createRadiologyTest(request: Request, response: Response): Promise<void> {
    const result = await this.service.createRadiologyTest(
      serviceContext(request),
      request.body as CreateRadiologyTestDto
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Radiology test created", result);
  }

  public async updateRadiologyTest(request: Request, response: Response): Promise<void> {
    const result = await this.service.updateRadiologyTest(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateRadiologyTestDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology test updated", result);
  }

  public async searchRadiologyOrders(request: Request, response: Response): Promise<void> {
    const result = await this.service.searchRadiologyOrders(
      serviceContext(request),
      request.body as SearchRadiologyOrdersDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology orders loaded", result);
  }

  public async getRadiologyOrder(request: Request, response: Response): Promise<void> {
    const result = await this.service.getRadiologyOrder(
      serviceContext(request),
      param(request, "id")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology order loaded", result);
  }

  public async createRadiologyOrder(request: Request, response: Response): Promise<void> {
    const result = await this.service.createRadiologyOrder(
      serviceContext(request),
      request.body as CreateRadiologyOrderDto
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Radiology order created", result);
  }

  public async updateRadiologyOrderStatus(request: Request, response: Response): Promise<void> {
    const result = await this.service.updateRadiologyOrderStatus(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateRadiologyOrderStatusDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology order status updated", result);
  }

  public async cancelRadiologyOrder(request: Request, response: Response): Promise<void> {
    const result = await this.service.cancelRadiologyOrder(
      serviceContext(request),
      param(request, "id"),
      request.body as CancelRadiologyOrderDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology order cancelled", result);
  }

  public async getRadiologyOrderItem(request: Request, response: Response): Promise<void> {
    const result = await this.service.getRadiologyOrderItem(
      serviceContext(request),
      param(request, "id")
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology order item loaded", result);
  }

  public async enterRadiologyResult(request: Request, response: Response): Promise<void> {
    const result = await this.service.enterRadiologyResult(
      serviceContext(request),
      param(request, "id"),
      request.body as EnterRadiologyResultDto
    );
    sendSuccess(response, HTTP_STATUS.CREATED, "Radiology result entered", result);
  }

  public async updateRadiologyResult(request: Request, response: Response): Promise<void> {
    const result = await this.service.updateRadiologyResult(
      serviceContext(request),
      param(request, "id"),
      request.body as UpdateRadiologyResultDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology result updated", result);
  }

  public async approveRadiologyResult(request: Request, response: Response): Promise<void> {
    const result = await this.service.approveRadiologyResult(
      serviceContext(request),
      param(request, "id"),
      request.body as ApproveRadiologyResultDto
    );
    sendSuccess(response, HTTP_STATUS.OK, "Radiology result approved", result);
  }

  public async patientRadiologyHistory(request: Request, response: Response): Promise<void> {
    const result = await this.service.getPatientRadiologyHistory(serviceContext(request), {
      ...(request.query as unknown as Omit<
        Parameters<RadiologyService["getPatientRadiologyHistory"]>[1],
        "patientId"
      >),
      patientId: param(request, "patientId")
    });
    sendSuccess(response, HTTP_STATUS.OK, "Patient radiology history loaded", result);
  }
}

export const radiologyController = new RadiologyController();
