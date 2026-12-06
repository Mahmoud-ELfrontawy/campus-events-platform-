import type { RequestInput } from "../types/request.types";

export function validateRequestInput(input: RequestInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.title.trim()) errors.title = "Enter a request title.";
  if (input.title.trim().length > 120) errors.title = "Title must be 120 characters or fewer.";
  if (!input.type) errors.type = "Choose a request type.";
  if (!input.description.trim()) errors.description = "Describe the request.";
  if (input.description.length > 3000) errors.description = "Description must be 3,000 characters or fewer.";
  return errors;
}
