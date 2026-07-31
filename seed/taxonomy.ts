export interface LevelDef {
  name: string;
  color: string;
  packCount: number;
}

export interface TierDef {
  name: string;
  levels: LevelDef[];
}

export const TAXONOMY: TierDef[] = [
  {
    name: 'Foundation',
    levels: [
      { name: 'Red', color: '#D6493B', packCount: 1 },
      { name: 'Orange', color: '#E8853D', packCount: 1 },
      { name: 'Pink', color: '#E17BA4', packCount: 1 },
      { name: 'Yellow', color: '#F9E24C', packCount: 1 },
    ],
  },
  {
    name: 'Flow',
    levels: [
      { name: 'Light Blue', color: '#8FC7E8', packCount: 1 },
      { name: 'Blue', color: '#3E7BC4', packCount: 1 },
      { name: 'Lime', color: '#B5D643', packCount: 1 },
      { name: 'Green', color: '#4E9E56', packCount: 1 },
    ],
  },
  {
    name: 'Freedom',
    levels: [
      { name: 'Dark Green', color: '#2F6B47', packCount: 4 },
      { name: 'Turquoise', color: '#3FB5AE', packCount: 4 },
      { name: 'Indigo', color: '#4B4E9E', packCount: 6 },
      { name: 'Purple', color: '#8455A5', packCount: 1 },
    ],
  },
];
