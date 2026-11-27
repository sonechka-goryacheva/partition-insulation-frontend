import {
  env,
  AutoTokenizer,
  AutoProcessor,
  SiglipTextModel,
  SiglipVisionModel,
  RawImage,
} from "@huggingface/transformers";

env.allowLocalModels = false;
env.allowRemoteModels = true;

const MODEL_ID = "Xenova/siglip-base-patch16-224";

interface PartitionSearchSource {
  id: number;
  description: string;
}

class SiglipService {
  static tokenizer: Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>> | null = null;
  static processor: Awaited<ReturnType<typeof AutoProcessor.from_pretrained>> | null = null;
  static textModel: Awaited<ReturnType<typeof SiglipTextModel.from_pretrained>> | null = null;
  static visionModel: Awaited<ReturnType<typeof SiglipVisionModel.from_pretrained>> | null = null;

  static async init(progress_callback?: (data: unknown) => void) {
    if (!this.tokenizer) {
      // q8 и wasm: баланс качества и скорости в webview Tauri
      const options = { device: "wasm", dtype: "q8" } as const;

      this.tokenizer = await AutoTokenizer.from_pretrained(MODEL_ID, { progress_callback });
      this.processor = await AutoProcessor.from_pretrained(MODEL_ID, { progress_callback });
      this.textModel = await SiglipTextModel.from_pretrained(MODEL_ID, { ...options, progress_callback });
      this.visionModel = await SiglipVisionModel.from_pretrained(MODEL_ID, { ...options, progress_callback });
    }
  }
}

self.addEventListener("message", async (event: MessageEvent<{ type: string; data: unknown }>) => {
  const { type, data } = event.data;

  try {
    if (type === "init") {
      await SiglipService.init((msg) => {
        self.postMessage({ type: "progress", data: msg });
      });

      const items = data as PartitionSearchSource[];
      const embeddings: Record<number, number[]> = {};
      const descriptions = items.map((item) => item.description);

      const textInputs = await SiglipService.tokenizer!(descriptions, {
        padding: "max_length",
        truncation: true,
      });

      const { pooler_output: textOutput } = await SiglipService.textModel!(textInputs);
      const embeddingSize = 768;

      for (let i = 0; i < items.length; i++) {
        const start = i * embeddingSize;
        const end = start + embeddingSize;
        embeddings[items[i].id] = Array.from(textOutput.data.slice(start, end) as ArrayLike<number>);
      }

      self.postMessage({ type: "text_embeddings_ready", data: embeddings });
    }

    if (type === "image") {
      const imageUrl = URL.createObjectURL(data as Blob);
      const image = await RawImage.read(imageUrl);
      const imageInputs = await SiglipService.processor!(image);
      const { pooler_output } = await SiglipService.visionModel!(imageInputs);

      self.postMessage({
        type: "image_embedding_ready",
        data: Array.from(pooler_output.data as ArrayLike<number>),
      });

      URL.revokeObjectURL(imageUrl);
    }
  } catch (error) {
    console.error(error);
    self.postMessage({ type: "error", data: error instanceof Error ? error.message : "Поиск по фото не выполнился" });
  }
});
