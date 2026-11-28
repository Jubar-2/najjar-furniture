import type {
  ServiceBenefit,
  ServiceFaq,
  ServiceRecord,
} from "@/schemas/service.schema";

// Shared frontend types. Service content is stored in MongoDB; this module no
// longer provides a production-time hardcoded service catalog.
export type ServiceItem = ServiceRecord;
export type { ServiceBenefit, ServiceFaq };
