export interface PublicProjectCard {
  id: number;
  title: string;
  description: string;
  year: number;
  category: { id: number; name: string } | null;
  technologies: { id: number; name: string }[];
  coverUrl: string | null;
}