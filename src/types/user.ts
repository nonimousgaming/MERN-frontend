export interface UserProfile {
  _id: string;
  email: string;
  name?: string | null;
  age?: number | null;
  weight?: number | null;
  token?: string;
}