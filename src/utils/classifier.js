export function classifyPrompt(text) {
  if (!text) return 'other'

  const lowerText = text.toLowerCase()

  if (
    lowerText.includes('write code') ||
    lowerText.includes('function') ||
    lowerText.includes('debug') ||
    lowerText.includes('error') ||
    lowerText.includes('syntax') ||
    lowerText.includes('bug') ||
    lowerText.includes('implement')
  ) {
    return 'coding'
  }

  if (
    lowerText.includes('summarize') ||
    lowerText.includes('tldr') ||
    lowerText.includes('key points') ||
    lowerText.includes('brief') ||
    lowerText.includes('summary')
  ) {
    return 'summarization'
  }

  if (
    lowerText.includes('write a story') ||
    lowerText.includes('poem') ||
    lowerText.includes('creative') ||
    lowerText.includes('imagine') ||
    lowerText.includes('fiction')
  ) {
    return 'creative'
  }

  if (
    lowerText.includes('explain') ||
    lowerText.includes('why') ||
    lowerText.includes('how does') ||
    lowerText.includes('compare') ||
    lowerText.includes('analyze') ||
    lowerText.includes('difference')
  ) {
    return 'reasoning'
  }

  const words = text.trim().split(/\s+/)
  if (words.length < 15 && text.includes('?')) {
    return 'simple_qa'
  }

  return 'other'
}
