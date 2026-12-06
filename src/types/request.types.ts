export const REQUEST_STATUSES = ["Pending", "Under Review", "Approved", "Rejected"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];
export const REQUEST_TYPES = ["Event Approval", "Event Modification", "Other"] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];

export interface RequestNote {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

export interface RequestHistoryEntry {
  id: string;
  action: string;
  actorName: string;
  createdAt: string;
}

export interface RequestAttachment {
  id: string;
  name: string;
  type: string;
  url: string;
}

export interface CampusRequest {
  id: string;
  title: string;
  type: RequestType;
  description: string;
  submittedBy: string;
  submitterEmail: string;
  submitterId: string;
  relatedEventId?: string;
  attachments: RequestAttachment[];
  notes: RequestNote[];
  history: RequestHistoryEntry[];
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export type RequestInput = Pick<
  CampusRequest,
  "title" | "type" | "description" | "relatedEventId" | "attachments"
> & { initialNote?: string };
