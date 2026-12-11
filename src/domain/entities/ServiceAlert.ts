export interface ServiceAlert {
  title: string;
  summary: string;
  lines: string[];
  url?: string;
  publishFrom: string;
  publishTo: string;
}
