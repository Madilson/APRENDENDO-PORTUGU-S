
export enum ModuleType {
  ALPHABETIZATION = 'ALPHABETIZATION',
  ORTHOGRAPHY = 'ORTHOGRAPHY',
  READING = 'READING',
  WRITING = 'WRITING',
  GRAMMAR = 'GRAMMAR'
}

export interface Activity {
  id: string;
  type: 'quiz' | 'drag-drop' | 'fill-gap' | 'creative' | 'highlight';
  question: string;
  content?: string;
  options?: string[];
  correctAnswer?: string;
  feedback: string;
}

export interface Module {
  id: ModuleType;
  title: string;
  description: string;
  icon: string;
  activities: Activity[];
}

export interface UserStats {
  points: number;
  completedActivities: string[];
  level: 'Iniciante' | 'Explorador' | 'Mestre das Palavras';
}
