export const recordFunctionError = (error) => {
  console.error("[FINOVA Server Function Error]", error);
};

export const recordRequestError = (request, error) => {
  console.error("[FINOVA Request Error]", error);
};

export const recordRouteError = (request, error, route) => {
  console.error(`[FINOVA Route Error: ${route}]`, error);
};

export const recordErrorResponse = (request, result) => {
  if (result?.response?.status >= 500) {
    console.error("[FINOVA Server Response Error]", result.response.status);
  }
};
