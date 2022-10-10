export type GitUser = {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  email: string;
  role: number;
  photoURL: string | null;
  display_name: string | null;
} | null;
