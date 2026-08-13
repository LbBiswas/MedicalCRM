import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/app.constants";
import { sendSuccess } from "../../shared/response/api-response";
import { appointmentsService } from "./appointments.service";
import type {
  AppointmentCancelInput,
  AppointmentRegisterInput,
  AppointmentSearchInput,
  AppointmentUpdateInput
} from "./appointments.validators";

const param = (request: Request, key: string): string => {
  const value = request.params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
};

export class AppointmentsController {
  public async search(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Appointments loaded",
      await appointmentsService.search(request.body as AppointmentSearchInput)
    );
  }

  public async get(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Appointment loaded",
      await appointmentsService.get(request, param(request, "id"))
    );
  }

  public async getByNumber(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Appointment loaded",
      await appointmentsService.getByNumber(request, param(request, "appointmentNumber"))
    );
  }

  public async register(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.CREATED,
      "Appointment registered",
      await appointmentsService.register(request, request.body as AppointmentRegisterInput)
    );
  }

  public async update(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Appointment updated",
      await appointmentsService.update(
        request,
        param(request, "id"),
        request.body as AppointmentUpdateInput
      )
    );
  }

  public async cancel(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Appointment cancelled",
      await appointmentsService.cancel(
        request,
        param(request, "id"),
        request.body as AppointmentCancelInput
      )
    );
  }

  public async countByDate(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Appointment count loaded",
      await appointmentsService.countByDate(param(request, "hospitalId"), param(request, "date"))
    );
  }

  public async countByDateAndStatus(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Appointment count loaded",
      await appointmentsService.countByDateAndStatus(
        param(request, "hospitalId"),
        param(request, "date"),
        param(request, "status") as never
      )
    );
  }

  public async statusCountsByMonth(request: Request, response: Response): Promise<void> {
    sendSuccess(
      response,
      HTTP_STATUS.OK,
      "Appointment status counts loaded",
      await appointmentsService.statusCountsByMonth(
        param(request, "hospitalId"),
        Number(param(request, "year")),
        Number(param(request, "month"))
      )
    );
  }
}

export const appointmentsController = new AppointmentsController();
