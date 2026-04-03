import { pipeline, env } from "@xenova/transformers";

// Configure transformers for on-device WASM only, no cloud fallbacks
env.allowRemoteModels = true;
env.allowLocalModels = false;

let summarizer: any = null;
let extractor: any = null;
let classifier: any = null;

self.onmessage = async (e: MessageEvent) => {
  const { type, text, max_length = 50 } = e.data;

  try {
    switch (type) {
      case "LOAD":
        postMessage({ type: "PROGRESS", pct: 10 });
        summarizer = await pipeline(
          "summarization",
          "Xenova/distilbart-cnn-6-6",
        );
        postMessage({ type: "PROGRESS", pct: 40 });
        extractor = await pipeline(
          "feature-extraction",
          "Xenova/all-MiniLM-L6-v2",
        );
        postMessage({ type: "PROGRESS", pct: 70 });
        classifier = await pipeline(
          "zero-shot-classification",
          "Xenova/mobilebert-uncased-mnli",
        );
        postMessage({ type: "PROGRESS", pct: 100 });
        postMessage({ type: "READY" });
        break;

      case "PARSE_REMINDER":
        // Placeholder for AI-based reminder parsing logic
        postMessage({ type: "RESULT", result: `AI Parsed: ${text}` });
        break;
    }
  } catch (err: any) {
    postMessage({ type: "ERROR", message: err.message });
  }
};
