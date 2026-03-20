export type FieldType = "string" | "date" | "integer" | "select";
export type FieldLocation = "query" | "body" | "path";

export interface EndpointField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  description?: string;
  options?: string[]; // for "select" type
  defaultValue?: string;
  location: FieldLocation;
}

export interface ServiceEndpoint {
  id: string;
  service: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  summary: string;
  description: string;
  fields: EndpointField[];
  /** POST/PUT endpoints that return 202 with an empty body */
  emptyBodyOk?: boolean;
}

/** Registry of all sandbox-testable endpoints, grouped by service.
 *  To add a new service, append entries here with a new `service` value.
 */
export const SERVICE_REGISTRY: ServiceEndpoint[] = [
  // ── Clients ──────────────────────────────────────────────────────────────
  {
    id: "clients-register",
    service: "Clients",
    method: "POST",
    path: "/api/v1/clients/sandbox",
    summary: "Register Client",
    description:
      "Stores a test client registration for 24 hours. Returns 202 Accepted with no body.",
    emptyBodyOk: true,
    fields: [
      {
        name: "firstName",
        label: "First Name",
        type: "string",
        required: true,
        location: "body",
      },
      {
        name: "lastName",
        label: "Last Name",
        type: "string",
        required: true,
        location: "body",
      },
      {
        name: "dateOfBirth",
        label: "Date of Birth",
        type: "date",
        required: true,
        location: "body",
        description: "Format: yyyy-MM-dd",
      },
      {
        name: "sex",
        label: "Sex",
        type: "select",
        required: true,
        location: "body",
        options: ["M", "F"],
      },
      {
        name: "mflCode",
        label: "MFL Code",
        type: "string",
        required: true,
        location: "body",
        description: "Master Facility List code",
      },
      {
        name: "hmisCode",
        label: "HMIS Code",
        type: "string",
        required: false,
        location: "body",
        description: "HMIS facility code (optional)",
      },
      {
        name: "nrcNumber",
        label: "NRC Number",
        type: "string",
        required: false,
        location: "body",
        description: "National Registration Card number (optional)",
      },
    ],
  },
  {
    id: "clients-search",
    service: "Clients",
    method: "GET",
    path: "/api/v1/clients/sandbox",
    summary: "Search Clients",
    description:
      "Search sandbox clients. Returns dummy seed data plus any registrations made in the last 24 hours.",
    fields: [
      {
        name: "firstName",
        label: "First Name",
        type: "string",
        required: false,
        location: "query",
        description: "Substring match",
      },
      {
        name: "lastName",
        label: "Last Name",
        type: "string",
        required: false,
        location: "query",
        description: "Substring match",
      },
      {
        name: "dateOfBirth",
        label: "Date of Birth",
        type: "date",
        required: false,
        location: "query",
        description: "Format: yyyy-MM-dd",
      },
      {
        name: "sex",
        label: "Sex",
        type: "select",
        required: false,
        location: "query",
        options: ["", "M", "F"],
      },
      {
        name: "mflCode",
        label: "MFL Code",
        type: "string",
        required: false,
        location: "query",
      },
      {
        name: "hmisCode",
        label: "HMIS Code",
        type: "string",
        required: false,
        location: "query",
      },
      {
        name: "nrcNumber",
        label: "NRC Number",
        type: "string",
        required: false,
        location: "query",
      },
      {
        name: "patientId",
        label: "Patient ID",
        type: "string",
        required: false,
        location: "query",
      },
      {
        name: "page",
        label: "Page",
        type: "integer",
        required: false,
        location: "query",
        defaultValue: "0",
        description: "0-based page number",
      },
      {
        name: "size",
        label: "Page Size",
        type: "integer",
        required: false,
        location: "query",
        defaultValue: "20",
      },
    ],
  },
];

/** Unique services present in the registry, in declaration order. */
export const SERVICES = [...new Set(SERVICE_REGISTRY.map((e) => e.service))];

/** Endpoints grouped by service name. */
export function getEndpointsByService(): Record<string, ServiceEndpoint[]> {
  return SERVICE_REGISTRY.reduce<Record<string, ServiceEndpoint[]>>(
    (acc, ep) => {
      (acc[ep.service] ??= []).push(ep);
      return acc;
    },
    {}
  );
}
