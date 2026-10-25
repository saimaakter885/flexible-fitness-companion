export type Exercise = {
  id: number;
  exercise_id: string;
  name: string;
  level: string;
  category: string;
  equipment: string | null;
  force: string | null;
  mechanic: string | null;
  primary_muscles: string[];
  secondary_muscles: string[];
  instructions: string[];
  images: string[];
  required_items: string[];
  locations: string[];
  fitness_goals: string[];
  estimated_duration: number;
};