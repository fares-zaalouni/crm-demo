import { NoteSnapshot } from "./noteSnapshot";

export class Note {
  private id: string | undefined;
  private leadId: string | null;
  private content: string;
  private createdAt: Date;
  private updatedAt: Date;

  private constructor(
    id: string | undefined,
    leadId: string | null,
    content: string,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.leadId = leadId;
    this.content = content;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  // Factory for new note
  public static create(content: string, leadId: string | null = null): Note {
    const now = new Date();
    return new Note(undefined, leadId, content, now, now);
  }

  // Rehydrate from snapshot
  public static rehydrate(snapshot: NoteSnapshot): Note {
    return new Note(
      snapshot.id,
      snapshot.leadId,
      snapshot.content,
      snapshot.createdAt,
      snapshot.updatedAt
    );
  }

  // Getters
  public getId(): string | undefined { return this.id; }
  public getLeadId(): string | null { return this.leadId; }
  public getContent(): string { return this.content; }
  public getCreatedAt(): Date { return this.createdAt; }
  public getUpdatedAt(): Date { return this.updatedAt; }

  // Update content
  public updateContent(newContent: string) {
    this.content = newContent;
    this.updatedAt = new Date();
  }
}
