export type LearningKind =
  | 'learning-objectives'
  | 'prerequisites'
  | 'problem-scenario'
  | 'concept'
  | 'under-the-hood'
  | 'engineering-insight'
  | 'trade-off'
  | 'practical-exercise'
  | 'knowledge-check'
  | 'further-reading';

export interface LearningPanelProps {
  kind: LearningKind;
  title: string;
  id: string;
  eyebrow?: string;
  headingLevel?: 2 | 3 | 4;
  class?: string;
}

export interface TeachingPanelProps {
  title?: string;
  id?: string;
  eyebrow?: string;
  headingLevel?: 2 | 3 | 4;
  class?: string;
}
