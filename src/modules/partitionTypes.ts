// Типы конструкции перегородки: поля совпадают с ответом веб-сервиса
// (GET /api/partitions, GET /api/partitions/feed), пустые значения — null

// Атрибут конструкции: наименование и единица из справочника + значение
export interface PartitionSystemAttribute {
  partitionAttributeId: number;
  partitionAttributeName: string;
  partitionAttributeUnit: string | null;
  partitionAttributeValue: string;
}

// Карточка конструкции перегородки
export interface PartitionSystem {
  partitionSystemId: number;
  partitionName: string;
  partitionDescription: string | null;
  partitionAcousticSummary: string | null;
  partitionThicknessMm: number | null;
  soundIndexRw: number | null;
  partitionPhotoUrl: string | null;
  partitionVideoUrl: string | null;
  partitionModelUrl: string | null;
  partitionYawDeg: number;
  partitionPitchDeg: number;
  partitionLikesCount: number;
  partitionIsLiked: 0 | 1;
  partitionIsMine: 0 | 1;
  partitionAttributes: PartitionSystemAttribute[];
}

// Страница каталога: ответ GET /api/partitions?page&limit
export interface PartitionSystemPage {
  total: number;
  page: number;
  limit: number;
  data: PartitionSystem[];
}

export const PARTITION_PAGE_LIMIT = 10;
