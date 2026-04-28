import OpenAI from 'openai';

export function getOpenAIClient(): OpenAI {
  const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;

  if (!baseURL || !apiKey) {
    throw new Error('OpenAI integration environment variables are missing.');
  }

  return new OpenAI({ baseURL, apiKey });
}
