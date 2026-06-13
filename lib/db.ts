import Dexie, { type EntityTable } from "dexie";

export interface Answer {
  id: string;
  examId: string;
  questionId: string;
  optionIndex: number | null;
  markedForReview: boolean;
  synced: boolean;
  updatedAt: number;
}

export const db = new Dexie("CodeArdorDB") as Dexie & {
  answers: EntityTable<Answer, "id">;
};

db.version(1).stores({
  answers: "id, examId, synced",
});
