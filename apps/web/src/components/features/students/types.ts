export type StudentSummary = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  position?: string | null;
  href: string;
};

export type StudentGroup = { letter: string; students: StudentSummary[] };

export type SkillOption = { name: string; count: number };