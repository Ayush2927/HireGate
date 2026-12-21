import { GoogleGenAI } from '@google/genai'
import { z } from 'zod';
import { checkAiRateLimit, redis } from '../redis';

function getGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not configured in .env');
    }
    return new GoogleGenAI({ apiKey });
}

export async function generateStructuredJson<T>(options: {
    userId: string;
    prompt: string;
    schema: z.ZodType<T>;
    pdfUrl?: string;
    cacheKey?: string;
    cacheTtlSeconds?: number;
}): Promise<{ success: true; data: T } | { success: false; error: string }> {
    const { userId, prompt, schema, pdfUrl, cacheKey, cacheTtlSeconds = 3600 } = options;

    if (cacheKey && redis) {
        const cached = await redis.get<T>(cacheKey);
        if (cached) {
            const validCached = schema.safeParse(cached);
            if (validCached.success) {
                return { success: true, data: validCached.data };
            }
        }
    }

    const rate = await checkAiRateLimit(userId);
    if (!rate.allowed) {
        return {
            success: false,
            error: 'Too many AI requests. Please wait a minute and try again.',
        };
    }

    try {
        const ai = getGeminiClient();

        const parts: Array<
            | { text: string }
            | { inlineData: { mimeType: string; data: string } }
        > = [{ text: prompt }];

        if (pdfUrl) {
            const pdfRes = await fetch(pdfUrl);
            if (!pdfRes.ok) {
                return { success: false, error: 'Could not download resume PDF for analysis.' };
            }
            const buffer = Buffer.from(await pdfRes.arrayBuffer());
            parts.push({
                inlineData: {
                    mimeType: 'application/pdf',
                    data: buffer.toString('base64'),
                },
            });
        }

        const models = [
            'gemini-3.5-flash-lite',
            'gemini-3.5-flash',
            'gemini-flash-latest',
        ] as const;

        let rawText: string | undefined;
        let lastError: unknown;

        for (const model of models) {
            try {
                const response = await ai.models.generateContent({
                    model,
                    contents: [{ role: 'user', parts }],
                    config: {
                        responseMimeType: 'application/json',
                        temperature: 0.2,
                    },
                });
                if (response.text) {
                    rawText = response.text;
                    break;
                }
            } catch (err) {
                lastError = err;
                const msg = err instanceof Error ? err.message : String(err);
                const isRetryable =
                    msg.includes('503') ||
                    msg.includes('UNAVAILABLE') ||
                    msg.includes('429') ||
                    msg.includes('404') ||
                    msg.includes('NOT_FOUND') ||
                    msg.toLowerCase().includes('high demand');

                if (!isRetryable) {
                    throw err;
                }
                await new Promise((resolve) => setTimeout(resolve, 400));
            }
        }

        if (!rawText) {
            const detail = lastError instanceof Error ? lastError.message : '';
            if (detail.includes('503') || detail.includes('UNAVAILABLE')) {
                return {
                    success: false,
                    error: 'AI service is temporarily busy. Please try again in a few seconds.',
                };
            }
            return { success: false, error: 'AI returned an empty response. Please try again.' };
        }

        const parsed = schema.safeParse(JSON.parse(rawText));
        if (!parsed.success) {
            return { success: false, error: 'AI response did not match expected format.' };
        }

        if (cacheKey && redis) {
            await redis.set(cacheKey, parsed.data, { ex: cacheTtlSeconds });
        }

        return { success: true, data: parsed.data };
    } catch (err) {
        const message = err instanceof Error ? err.message : 'AI request failed.';
        return { success: false, error: message };
    }
}