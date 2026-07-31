export interface PackDto {
  id: number;
  name: string | null;
}

export interface LevelDto {
  id: number;
  name: string;
  color: string;
  packs: PackDto[];
}

export interface TierDto {
  id: number;
  name: string;
  levels: LevelDto[];
}

export interface TaxonomyDto {
  tiers: TierDto[];
}

export interface CardDto {
  id: number;
  hebrew: string;
  english: string;
}
