import { StreamChunkCallback } from './suggestionsService';
import { GEMINI_GENERATION_CONFIG } from './orchestrator';

const SYSTEM_INSTRUCTION =
  '你是一位專業攀岩教練助理。根據攀岩者的程度與風格偏好，推薦適合的攀岩路線。' +
  '回應格式必須為 JSON 陣列，每個元素包含：name、grade、style、reason（繁體中文）。' +
  '只回應 JSON 陣列本身，不要有任何前言或後記。';

export interface GeminiClient {
  complete(userPrompt: string): Promise<string>;
  completeStream(userPrompt: string, onChunk: StreamChunkCallback): Promise<string>;
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function createGeminiClient(): GeminiClient {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_VERTEX_AI_KEY;
  // Use flash-lite: higher free-tier RPM than flash
  const modelName = 'gemini-2.0-flash-lite';
  const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}`;

  function buildBody(prompt: string) {
    return JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: `${SYSTEM_INSTRUCTION}\n\n${prompt}` }] }],
      generationConfig: GEMINI_GENERATION_CONFIG,
    });
  }

  async function fetchWithRetry(url: string, init: RequestInit, retries = 2): Promise<Response> {
    for (let attempt = 0; attempt <= retries; attempt++) {
      const res = await fetch(url, init);
      if (res.status !== 429 || attempt === retries) return res;
      // Exponential backoff: 2s, 4s
      await sleep(2000 * Math.pow(2, attempt));
    }
    throw new Error('Max retries exceeded');
  }

  async function complete(userPrompt: string): Promise<string> {
    const response = await fetchWithRetry(`${baseUrl}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: buildBody(userPrompt),
    });
    if (!response.ok) throw new Error(`Gemini error: ${response.status}`);
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('AI 回傳空白回應');
    return text;
  }

  async function completeStream(userPrompt: string, onChunk: StreamChunkCallback): Promise<string> {
    const response = await fetchWithRetry(`${baseUrl}:streamGenerateContent?alt=sse&key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: buildBody(userPrompt),
    });

    if (!response.ok) throw new Error(`Gemini error: ${response.status}`);
    if (!response.body) throw new Error('No response body');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      for (const line of chunk.split('\n')) {
        if (!line.startsWith('data: ')) continue;
        const jsonStr = line.slice(6).trim();
        if (jsonStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(jsonStr);
          const part = parsed.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          if (part) { fullText += part; onChunk(part); }
        } catch { /* skip malformed SSE line */ }
      }
    }

    return fullText;
  }

  return { complete, completeStream };
}
