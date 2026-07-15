export interface Workspace {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export type DreamStatus = 'draft' | 'active' | 'completed';

export interface Dream {
  id: string;
  workspace_id: string;
  name: string;
  category: string;
  description: string;
  status: DreamStatus;
  created_at: string;
  updated_at: string;
}

export interface Blueprint {
  id: string;
  dream_id: string;
  step_number: number;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface Checklist {
  id: string;
  blueprint_id: string;
  dream_id: string;
  title: string;
  due_date: string; // YYYY-MM-DD
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  calendar_event_id?: string | null;
}

export interface Budget {
  id: string;
  dream_id: string;
  name: string;
  amount: number;
  actual: number;
  created_at: string;
  updated_at: string;
}

export interface SavingPlan {
  id: string;
  dream_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  currency: 'IDR' | 'USD';
  due_date: string; // YYYY-MM-DD
  created_at: string;
  updated_at: string;
}

export interface Journal {
  id: string;
  dream_id: string;
  title: string;
  content: string;
  image_url: string;
  drive_file_id: string;
  created_at: string;
  updated_at: string;
}

export interface Mood {
  id: string;
  score: number; // 1-5
  note: string;
  date: string; // YYYY-MM-DD
  created_at: string;
  updated_at: string;
}

export interface Gratitude {
  id: string;
  content: string;
  date: string; // YYYY-MM-DD
  created_at: string;
  updated_at: string;
}

export interface Reflection {
  id: string;
  dream_id: string;
  type: 'weekly' | 'monthly';
  questions_answers: string; // JSON string
  created_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: string;
  dream_id: string;
  image_url: string;
  drive_file_id: string;
  caption: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseState {
  workspaces: Workspace[];
  dreams: Dream[];
  blueprints: Blueprint[];
  checklists: Checklist[];
  budgets: Budget[];
  savings: SavingPlan[];
  journals: Journal[];
  moods: Mood[];
  gratitude: Gratitude[];
  reflections: Reflection[];
  gallery: GalleryItem[];
}
