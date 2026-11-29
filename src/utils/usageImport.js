import { findModel } from './models'

// Parse real API usage into rows of exact token counts.
//
// Accepted input:
//  - JSON: one API response/usage object, or an array of them. Reads `model` and `usage`.
//      OpenAI:    usage.prompt_tokens / completion_tokens (or input_tokens / output_tokens),
//                 cached = usage.prompt_tokens_details.cached_tokens (included in prompt_tokens)
//      Anthropic: usage.input_tokens / output_tokens, cache_read_input_tokens,
//                 cache_creation_input_tokens (all separate from input_tokens).
//                 If usage.cache_creation.ephemeral_1h_input_tokens is present, those
//                 tokens are priced at the 1-hour cache-write rate.
//  - CSV with a header row: model,input_tokens,output_tokens[,cached_tokens]
//      cached_tokens is treated as a SUBSET of input_tokens (OpenAI style).

const num = v => {
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

function fromUsageObject(obj) {
  const usage = obj.usage || obj
  const modelName = obj.model || usage.model || ''

  const rawIn = usage.input_tokens ?? usage.prompt_tokens
  const rawOut = usage.output_tokens ?? usage.completion_tokens
  if (rawIn === undefined && rawOut === undefined) return null

  const anthropicStyle =
    usage.cache_read_input_tokens !== undefined || usage.cache_creation_input_tokens !== undefined

  let input = num(rawIn)
  let cached = 0
  let cacheWrite = 0
  let cacheWrite1h = 0

  if (anthropicStyle) {
    // Anthropic: input_tokens excludes cache reads and writes.
    cached = num(usage.cache_read_input_tokens)
    const totalWrite = num(usage.cache_creation_input_tokens)
    cacheWrite1h = Math.min(totalWrite, num(usage.cache_creation?.ephemeral_1h_input_tokens))
    cacheWrite = totalWrite - cacheWrite1h
  } else {
    // OpenAI: cached tokens are already counted inside the input/prompt total.
    cached = num(
      usage.prompt_tokens_details?.cached_tokens ?? usage.input_tokens_details?.cached_tokens
    )
    input = Math.max(0, input - cached)
  }

  return { modelName, input, output: num(rawOut), cached, cacheWrite, cacheWrite1h }
}

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/).filter(Boolean)
  if (lines.length < 2) throw new Error('CSV needs a header row and at least one data row.')
  const header = lines[0].split(',').map(h => h.trim().toLowerCase())
  const idx = names => header.findIndex(h => names.includes(h))
  const iModel = idx(['model'])
  const iIn = idx(['input_tokens', 'prompt_tokens', 'input'])
  const iOut = idx(['output_tokens', 'completion_tokens', 'output'])
  const iCached = idx(['cached_tokens', 'cached_input_tokens', 'cache_read_input_tokens'])
  if (iIn === -1 || iOut === -1) {
    throw new Error('CSV header must include input_tokens and output_tokens columns.')
  }
  return lines.slice(1).map(line => {
    const c = line.split(',').map(x => x.trim())
    const cached = iCached === -1 ? 0 : num(c[iCached])
    return {
      modelName: iModel === -1 ? '' : c[iModel],
      input: Math.max(0, num(c[iIn]) - cached),
      output: num(c[iOut]),
      cached,
      cacheWrite: 0,
      cacheWrite1h: 0
    }
  })
}

// Returns { rows, errors }. Each row: { model, modelName, assumedModel, input, output, cached, cacheWrite, cacheWrite1h }
export function parseUsage(text, defaultModel, models) {
  const trimmed = (text || '').trim()
  if (!trimmed) return { rows: [], errors: ['Nothing to parse.'] }

  let raw = []
  const errors = []

  try {
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      const parsed = JSON.parse(trimmed)
      const list = Array.isArray(parsed) ? parsed : [parsed]
      list.forEach((obj, i) => {
        const row = obj && typeof obj === 'object' ? fromUsageObject(obj) : null
        if (row) raw.push(row)
        else errors.push(`Item ${i + 1}: no usage fields found (expected input/output tokens).`)
      })
    } else {
      raw = parseCSV(trimmed)
    }
  } catch (e) {
    return { rows: [], errors: [e.message || 'Could not parse input.'] }
  }

  const rows = raw.map(r => {
    const found = findModel(r.modelName, models)
    return {
      ...r,
      model: found || defaultModel,
      assumedModel: !found
    }
  })

  if (rows.length === 0 && errors.length === 0) errors.push('No usable rows found.')
  return { rows, errors }
}
