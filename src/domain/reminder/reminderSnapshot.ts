export interface ReminderSnapshot {
  id: string;
  leadId: string;
  title: string;
  message: string | null;
  remindAt: Date;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}
