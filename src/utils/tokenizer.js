// Token counting.
//
// OpenAI's o200k_base tokenizer is public, so counts for OpenAI-style tokenization are exact
// for the models that use it (GPT-4o / 4.1 era). For newer OpenAI models it is the best public
// proxy. Anthropic and Google tokenizers are not published as offline libraries, so for those
// the o200k_base count is only an approximation.
//
// The only way to get exact counts for any model is the `usage` object the API returns.
// That's what the "Real usage" tab is for.

let encoderPromise = null

async function getEncoder() {
  if (!encoderPromise) {
    encoderPromise = (async () => {
      const [{ Tiktoken }, { default: ranks }] = await Promise.all([
        import('js-tiktoken/lite'),
        import('js-tiktoken/ranks/o200k_base')
      ])
      return new Tiktoken(ranks)
    })().catch(err => {
      encoderPromise = null
      throw err
    })
  }
  return encoderPromise
}

// Returns { tokens, method, exact }.
export async function countTokens(text, model) {
  if (!text) return { tokens: 0, method: 'empty', exact: true }
  try {
    const enc = await getEncoder()
    const tokens = enc.encode(text, [], []).length
    const isOpenAI = model?.provider === 'OpenAI'
    return {
      tokens,
      method: isOpenAI
        ? 'o200k_base (OpenAI public tokenizer; exact for GPT-4o-era, proxy for newer models)'
        : 'o200k_base proxy (this provider\'s own tokenizer is not public, so this is approximate)',
      exact: false
    }
  } catch {
    // Tokenizer failed to load (offline, blocked). Fall back to the rough rule of thumb and say so.
    return {
      tokens: Math.ceil(text.length / 4),
      method: 'characters / 4 fallback (tokenizer unavailable)',
      exact: false
    }
  }
}
