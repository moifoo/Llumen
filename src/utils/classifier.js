export const taskTypeLabels = {
  simple_qa: 'Simple Q&A',
  coding: 'Coding',
  creative: 'Creative',
  reasoning: 'Reasoning',
  summarization: 'Summarization',
  other: 'Other'
}

export function classifyPrompt(text) {
  if (!text) return 'other'

  const lowerText = text.toLowerCase()

  // 1. CODING
  const codingKeywords = [
    "write code", "write a function", "write a script", "debug", 
    "fix this code", "syntax error", "programming", "algorithm", "implement this",
    "function that", "class that", "array", "loop", "recursion", "compile", 
    "runtime error", "stack overflow", "git", "api endpoint", "sql query",
    "regex", "bash", "python", "javascript", "typescript", "java", "c++", "html", "css"
  ]
  if (codingKeywords.some(kw => lowerText.includes(kw))) {
    return 'coding'
  }

  // 2. SUMMARIZATION
  const summarizationKeywords = [
    "summarize", "summary", "tldr", "tl;dr", "key points", "key takeaways",
    "brief overview", "in short", "condense", "shorten", "main points", "overview of"
  ]
  if (summarizationKeywords.some(kw => lowerText.includes(kw))) {
    return 'summarization'
  }

  // 3. CREATIVE
  const creativeKeywords = [
    "write a story", "write a poem", "write a song", "write an essay",
    "creative writing", "imagine", "fiction", "narrative", "once upon", "write me a",
    "compose a", "draft a story", "invent"
  ]
  if (creativeKeywords.some(kw => lowerText.includes(kw))) {
    return 'creative'
  }

  // 4. REASONING
  const reasoningKeywords = [
    "explain", "why", "how does", "what causes", "compare", "contrast",
    "analyze", "analyse", "difference between", "pros and cons", "should i", 
    "is it worth", "what do you think", "opinion", "argument", "debate",
    "important", "impact of", "effect of", "consequence", "evaluate", "assess",
    "tell me about", "what happened", "history of", "who was", "what is the",
    "how did", "why did", "what was"
  ]
  if (reasoningKeywords.some(kw => lowerText.includes(kw))) {
    return 'reasoning'
  }

  // 5. SIMPLE_QA
  const words = text.trim().split(/\s+/)
  const startsWithQa = [
    "what is", "who is", "when did", "where is", "how many",
    "what year", "what country", "what city"
  ]
  
  if (words.length < 12 && text.includes('?')) {
    return 'simple_qa'
  }
  
  if (words.length < 10 && startsWithQa.some(prefix => lowerText.startsWith(prefix))) {
    return 'simple_qa'
  }

  // 6. OTHER
  return 'other'
}
