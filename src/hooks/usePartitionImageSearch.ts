import { useEffect, useMemo, useRef, useState } from "react";
import {
  PARTITION_SEARCH_TOP_K,
  PARTITION_SIMILARITY_THRESHOLD,
  cosineSimilarity,
} from "../modules/partitionSimilarity";

export interface PartitionSearchSource {
  id: number;
  description: string;
}

export interface PartitionSearchHit {
  id: number;
  score: number;
}

// Эмбеддинги английских описаний текущей страницы каталога и поиск по загруженному фото.
export const usePartitionImageSearch = (catalogItems: PartitionSearchSource[]) => {
  const [embeddings, setEmbeddings] = useState<Record<number, number[]>>({});
  const [imageEmbedding, setImageEmbedding] = useState<number[] | null>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const catalogKey = catalogItems.map((item) => `${item.id}:${item.description}`).join("|");
  const catalogRef = useRef(catalogItems);
  catalogRef.current = catalogItems;

  useEffect(() => {
    const worker = new Worker(new URL("../workers/partitionSearch.worker.ts", import.meta.url), {
      type: "module",
    });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<{ type: string; data: unknown }>) => {
      const { type, data } = event.data;
      if (type === "progress") {
        const message = data as { status?: string; progress?: number };
        if (message.status === "progress" && typeof message.progress === "number") {
          setProgress(message.progress);
        }
      } else if (type === "text_embeddings_ready") {
        setEmbeddings(data as Record<number, number[]>);
        setReady(true);
        setError(null);
      } else if (type === "image_embedding_ready") {
        setImageEmbedding(data as number[]);
      } else if (type === "error") {
        setError(typeof data === "string" ? data : "Поиск по фото не выполнился");
      }
    };

    return () => worker.terminate();
  }, []);

  useEffect(() => {
    const items = catalogRef.current.filter((item) => item.description);
    if (!items.length) return;
    setReady(false);
    workerRef.current?.postMessage({ type: "init", data: items });
  }, [catalogKey]);

  const scored = useMemo<PartitionSearchHit[] | null>(() => {
    if (!imageEmbedding) return null;
    return catalogRef.current
      .filter((item) => embeddings[item.id])
      .map((item) => ({
        id: item.id,
        score: cosineSimilarity(imageEmbedding, embeddings[item.id]),
      }))
      .sort((a, b) => b.score - a.score);
  }, [imageEmbedding, embeddings, catalogKey]);

  const hits = scored
    ? scored.filter((item) => item.score >= PARTITION_SIMILARITY_THRESHOLD).slice(0, PARTITION_SEARCH_TOP_K)
    : null;

  const searchByImage = (file: File) => {
    setError(null);
    workerRef.current?.postMessage({ type: "image", data: file });
  };

  const resetSearch = () => {
    setImageEmbedding(null);
    setError(null);
  };

  return {
    hits,
    bestScore: scored?.[0]?.score ?? null,
    ready,
    progress,
    error,
    searchByImage,
    resetSearch,
  };
};
