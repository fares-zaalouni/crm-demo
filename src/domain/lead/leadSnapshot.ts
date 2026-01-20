import { LeadStatus } from "./leadStatus.enum";

export type LeadSnapshot = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
  status: LeadStatus;
};