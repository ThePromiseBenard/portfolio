import type { Instrumentation } from "next";
import { reportFailure } from "./lib/monitoring";

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  reportFailure(request.path, context.routeType, error);
};
