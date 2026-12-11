export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  category: 'history' | 'culture' | 'landmark';
  coordinates: Coordinates;
  xp: number;
  discovered: boolean;
}
