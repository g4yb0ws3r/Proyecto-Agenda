
export type Priority = 'baja' | 'media' | 'alta';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  completed: boolean;
  createdAt: number;
  image?: string; // Base64 string o URL
}

export interface GeminiRefineResponse {
  refinedTitle: string;
  refinedDescription: string;
  suggestedPriority: Priority;
}
