export interface Activity {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  type: string;
  createdAt: string;
  updatedAt?: string;
}

export type CreateActivityInput = Pick<Activity, 'title' | 'description' | 'type'>;
export type UpdateActivityInput = Partial<CreateActivityInput>;