// Token counting for the "Estimate a prompt" tab.
//
// This is an APPROXIMATION unless the model is known to use OpenAI's public o200k_base
// tokenizer (GPT-4o family). Other providers use their own tokenizers: Anthropic documents that
// its 4.7-and-later models produce about 30% more tokens than earlier ones for the same text,
// and the exact count differs by content. The only exact numbers are the `usage` values an API
// returns, which is what the "Real usage" tab uses.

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
    const exact = model?.tokenizer === 'o200k'
    return {
      tokens,
      exact,
      method: exact
        ? 'o200k_base tokenizer (matches this model)'
        : 'Approximate: o200k_base proxy, not this model\'s own tokenizer'
    }
  } catch {
    return {
      tokens: Math.ceil(text.length / 4),
      exact: false,
      method: 'Rough guess: characters / 4 (tokenizer failed to load)'
    }
  }
}
