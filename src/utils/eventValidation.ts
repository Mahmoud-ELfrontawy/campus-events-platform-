import type { EventInput } from "../types/event.types";
import { localDateString } from "./dateUtils";

export type EventFormErrors = Partial<Record<keyof EventInput | "form", string>>;

export function validateEventInput(input: EventInput, minimumCapacity = 0): EventFormErrors {
  const errors: EventFormErrors = {};
  if (!input.eventName.trim()) errors.eventName = "Enter an event name.";
  if (input.eventName.trim().length > 80) errors.eventName = "Event name must be 80 characters or fewer.";
  if (!input.title.trim()) errors.title = "Enter an event title.";
  if (input.title.trim().length > 100) errors.title = "Title must be 100 characters or fewer.";
  if (!input.category) errors.category = "Choose a category.";
  if (!input.description.trim()) errors.description = "Enter an event description.";
  if (input.description.length > 2000) errors.description = "Description must be 2,000 characters or fewer.";
  if (!input.date) errors.date = "Choose an event date.";
  else if (input.date < localDateString()) errors.date = "Choose today or a future date.";
  if (!input.startTime) errors.startTime = "Choose a start time.";
  if (!input.endTime) errors.endTime = "Choose an end time.";
  if (input.startTime && input.endTime && input.endTime <= input.startTime) errors.endTime = "End time must be after the start time.";
  if (!Number.isInteger(input.capacity) || input.capacity <= 0) errors.capacity = "Capacity must be a positive whole number.";
  else if (input.capacity < minimumCapacity) errors.capacity = `Capacity cannot be below the ${minimumCapacity} active registrations.`;
  if (input.eventType === "Offline" && !input.location?.trim()) errors.location = "Enter the event location.";
  if (input.eventType === "Online") {
    if (!input.meetingUrl?.trim()) errors.meetingUrl = "Enter the meeting URL.";
    else {
      try {
        const url = new URL(input.meetingUrl);
        if (url.protocol !== "https:" && url.protocol !== "http:") errors.meetingUrl = "Use a valid http or https URL.";
      } catch {
        errors.meetingUrl = "Enter a valid meeting URL.";
      }
    }
  }
  return errors;
}
