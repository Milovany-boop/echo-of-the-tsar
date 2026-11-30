export interface Room {
  id: string;
  slug: string;
  name: string;
  order: number;
  unlockedBy: string[];
}