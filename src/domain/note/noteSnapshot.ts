export interface NoteSnapshot {
  id: string;
  leadId: string | null;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}
