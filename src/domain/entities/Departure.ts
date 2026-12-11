export interface Departure {
  route: string;
  destination: string;
  plannedTime: string;
  estimatedTime?: string;
  platform?: string;
}
