import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import type { BreakdownPrompt, RawBreakdown } from './aiPlan'
import { BreakdownSchema } from './aiSchema'

/**
 * The only file that talks to the Claude API. It is loaded on demand (dynamic
 * import), so people who never use AI never download the SDK.
 *
 * The request goes straight from the user's browser to Anthropic with the user's
 * own key — there is no server of ours in between, so we never see the key or the goal.
 */
export const AI_MODEL = 'claude-opus-5-5'

function client(apiKey: string) {
  // Calling from a browser is safe here because the key belongs to the person using it.
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 120_000 })
}

export class AiProblem extends Error {}

export async function requestBreakdown(apiKey: string, prompt: BreakdownPrompt, signal: AbortSignal): Promise<RawBreakdown> {
  const response = await client(apiKey).beta.messages.parse(
    {
      model: AI_MODEL,
      max_tokens: 16000,
      // If the request is declined by a safety check, let Anthropic retry it on a
      // suitable fallback model instead of failing.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      thinking: { type: 'adaptive' },
      output_config: { effort: 'medium', format: betaZodOutputFormat(BreakdownSchema) },
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
    },
    { signal },
  )
  if (response.stop_reason === 'refusal') throw new AiProblem('Claude could not help with this goal. Try rewording it.')
  if (response.stop_reason === 'max_tokens') throw new AiProblem('The answer was too long and got cut off. Please try again.')
  if (!response.parsed_output) throw new AiProblem('The answer could not be read. Please try again.')
  return response.parsed_output
}

/** Checks a key without generating anything (looking up a model is free). */
export async function checkKey(apiKey: string): Promise<void> {
  await client(apiKey).models.retrieve(AI_MODEL)
}

/** A short, friendly message for any error from the calls above. */
export function friendlyError(error: unknown): string {
  if (error instanceof AiProblem) return error.message
  if (error instanceof Anthropic.APIUserAbortError) return 'Cancelled.'
  if (error instanceof Anthropic.AuthenticationError) return 'Anthropic did not accept this API key. Check it in Settings → AI.'
  if (error instanceof Anthropic.PermissionDeniedError) return 'This API key is not allowed to use this model.'
  if (error instanceof Anthropic.RateLimitError) return 'Too many requests for your API key right now. Wait a minute and try again.'
  if (error instanceof Anthropic.BadRequestError)
    return 'Anthropic could not run this request. Check that your account has credit, then try again.'
  if (error instanceof Anthropic.APIConnectionTimeoutError) return 'Claude took too long to answer. Please try again.'
  if (error instanceof Anthropic.APIConnectionError) return 'Could not reach Anthropic. Check your internet connection.'
  if (error instanceof Anthropic.APIError && (error.status ?? 0) >= 500) return 'Anthropic is busy right now. Please try again in a moment.'
  return 'Something went wrong. Please try again.'
}
