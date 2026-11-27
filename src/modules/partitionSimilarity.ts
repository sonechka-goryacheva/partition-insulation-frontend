// Косинусное сходство эмбеддингов SigLIP: 1 — совпадение, 0 — ничего общего.
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Порог внутри диапазона задания 0.4–0.9. Нижняя граница: короткие английские
// описания конструкций лежат близко в пространстве SigLIP, и 0.4 оставляет фото
// перегородки, отсекая кадр без стены. TopK 4 меньше страницы из 10 карточек,
// поэтому после поиска каталог заметно короче.
export const PARTITION_SIMILARITY_THRESHOLD = 0.4;
export const PARTITION_SEARCH_TOP_K = 4;
