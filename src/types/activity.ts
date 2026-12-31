export interface ActivityTypeRef {
  _id: string;
  name: string;
  slug?: string;
  unitType: number;
}

export interface Activity {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  reps?: number | null;
  distance?: number | null;
  duration?: number | null;
  type: string | ActivityTypeRef;
  createdAt: string;
  updatedAt?: string;
}

export type CreateActivityInput = Pick<Activity, 'title' | 'description' | 'type'| 'duration' | 'reps' | 'distance'>;
export type UpdateActivityInput = Partial<CreateActivityInput>;