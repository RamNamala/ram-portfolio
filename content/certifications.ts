import { certificationSchema, type Certification } from "@/lib/schemas";

const certs: Certification[] = [
  {
    name: "Azure AI Engineer Associate (AI-102)",
    issuer: "Microsoft Certified",
    status: "earned",
  },
  {
    name: "Machine Learning Engineer – Associate",
    issuer: "AWS Certified",
    status: "in-progress",
  },
];

export const certifications: Certification[] = certs.map((c) => certificationSchema.parse(c));
