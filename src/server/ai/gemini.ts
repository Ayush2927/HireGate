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
