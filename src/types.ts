export type PageId =
  | "dai-cuong"
  | "hoa-an"
  | "thu-an"
  | "dien-an"
  | "minh-luan"
  | "thu-tich"
  | "cam-nang";

export type Discipline = "hoa-an" | "thu-an" | "dien-an";

export interface KnowledgeArticle {
  id: string;
  discipline: Discipline;
  category: string;
  title: string;
  summary: string;
  scientificNote: string;
  traditionalNote: string;
  readTime: string;
  details: string[];
}

export interface PointMarker {
  x: number;
  y: number;
  label: string;
}

export interface HoaAnResult {
  qualityOk: boolean;
  qualityLevel: string;
  qualityReason: string;
  retakeTips: string[];
  ridgePatternShape: string;
  classificationGroup: string;
  classificationSubType: string;
  commonName?: string;
  populationRate?: string;
  dominantDirection?: string;
  estimatedDensity?: string;
  coherenceScore?: number;
  clarityScore?: number;
  structuralFeatures: string;
  coreDeltaSummary: string;
  estimatedCorePoints: PointMarker[];
  estimatedDeltaPoints: PointMarker[];
  imageClarityNotes: string;
  morphologicalExplanation: string;
  classificationBasis?: string;
}

export interface HoaAnCulturalResult {
  overview: string;
  career: string;
  relationships: string;
  finance: string;
  learning: string;
  message: string;
  folkNote: string;
}

export interface TwoSidedAspect {
  positive: string;
  caution: string;
  advice: string;
}

export interface PalmLineResult {
  id: string;
  name: string;
  observed: string;
  meaning: string;
}

export interface StageInterpretation {
  title: string;
  positive: string;
  caution: string;
  advice: string;
}

export interface ThuAnResult {
  qualityOk: boolean;
  qualityNote: string;
  retakeTips: string[];
  handShapeElement: string;
  handShapeDescription: string;
  leftRightComparison: string;
  lines: PalmLineResult[];
  mountsSummary: string;
  secondaryFeatures: string;
  aspects: {
    personality: TwoSidedAspect;
    love: TwoSidedAspect;
    career: TwoSidedAspect;
    finance: TwoSidedAspect;
  };
  stages: {
    earlyLife: StageInterpretation;
    midLife: StageInterpretation;
    laterLife: StageInterpretation;
  };
}

export interface DienAnFeatureObservation {
  name: string;
  observed: string;
  traditional: string;
}

export interface DienAnResult {
  qualityOk: boolean;
  qualityNote: string;
  poseAssessment: string;
  retakeTips: string[];
  section1Proportions: {
    observed: string;
    traditional: string;
    upperMiddleLower: {
      thuongDinh: string;
      trungDinh: string;
      haDinh: string;
    };
    fiveFeatures: DienAnFeatureObservation[];
  };
  section2Personality: {
    observedBasis: string;
    positive: string;
    caution: string;
  };
  section3Career: {
    traditionalNote: string;
    suggestedDirections: string[];
    developmentAdvice: string;
  };
  section4Guidance: {
    cycleOutlook: string;
    positiveHabits: string[];
    selfImprovement: string;
  };
}

export interface ArchiveRecord {
  id: string;
  discipline: Discipline;
  title: string;
  summary: string;
  createdAt: string;
  sourceLabel: string;
  hoaAnData?: {
    result: HoaAnResult;
    cultural?: HoaAnCulturalResult;
    fingerName?: string;
    handSide?: string;
  };
  thuAnData?: {
    result: ThuAnResult;
    mode: "image" | "manual";
  };
  dienAnData?: {
    result: DienAnResult;
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ActiveChatContext {
  title: string;
  discipline: Discipline;
  summary: string;
}
