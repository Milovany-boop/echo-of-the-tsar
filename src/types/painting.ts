export interface Painting {
  id: string;
  slug: string;
  title: string;
  author: string;
  year?: number;
  roomId: string;
  imageUrl: string;
  interactiveZones?: {
    x: number; 
    y: number; 
    width: number; 
    height: number; 
    description: string;
  }[];
}