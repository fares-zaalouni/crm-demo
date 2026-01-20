import { ReminderSnapshot } from './reminderSnapshot';

export class Reminder {
  private id: string | undefined;
  private leadId: string;
  private title: string;
  private message: string | null;
  private remindAt: Date;
  private completed: boolean;
  private createdAt: Date;
  private updatedAt: Date;

  private constructor(
    id: string | undefined,
    leadId: string,
    title: string,
    message: string | null,
    remindAt: Date,
    completed: boolean,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.leadId = leadId;
    this.title = title;
    this.message = message;
    this.remindAt = remindAt;
    this.completed = completed;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  // Factory for new reminder
  public static create(
    leadId: string,
    title: string,
    message: string | null,
    remindAt: Date
  ): Reminder {
    const now = new Date();
    return new Reminder(undefined, leadId, title, message, remindAt, false, now, now);
  }

  // Rehydrate from snapshot
  public static rehydrate(snapshot: ReminderSnapshot): Reminder {
    return new Reminder(
      snapshot.id,
      snapshot.leadId,
      snapshot.title,
      snapshot.message,
      snapshot.remindAt,
      snapshot.completed,
      snapshot.createdAt,
      snapshot.updatedAt
    );
  }

  // Getters
  public getId(): string | undefined { return this.id; }
  public getLeadId(): string { return this.leadId; }
  public getTitle(): string { return this.title; }
  public getMessage(): string | null { return this.message; }
  public getRemindAt(): Date { return this.remindAt; }
  public isCompleted(): boolean { return this.completed; }
  public getCreatedAt(): Date { return this.createdAt; }
  public getUpdatedAt(): Date { return this.updatedAt; }

  // Update methods
  public markCompleted() {
    this.completed = true;
    this.updatedAt = new Date();
  }

  public updateDetails(title: string, message: string | null, remindAt: Date) {
    this.title = title;
    this.message = message;
    this.remindAt = remindAt;
    this.updatedAt = new Date();
  }
}
