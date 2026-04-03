import * as chrono from 'chrono-node';

export interface ParsedReminder {
  title: string;
  scheduledTime: Date;
  category: 'work' | 'health' | 'personal' | 'finance';
  confidence: number;
  requiresConfirmation: boolean;
  recurrence?: 'once' | 'daily' | 'weekly' | 'monthly';
}

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  work: ['meeting', 'call', 'standup', 'email', 'deadline', 'report', 'project', 'work', 'office'],
  health: ['medicine', 'doctor', 'appointment', 'vaccine', 'pills', 'yoga', 'exercise', 'gym', 'water', 'doctor', 'hospital'],
  finance: ['payment', 'bill', 'tax', 'invoice', 'loan', 'budget', 'rent', 'salary', 'bank'],
  personal: ['mom', 'dad', 'family', 'grocery', 'laundry', 'birthday', 'call', 'dinner', 'lunch', 'party'],
};

/**
 * Natural Language Processing service for parsing reminders.
 * Uses Chrono.js for time extraction and custom keyword matching for intent detection.
 */
export class NLPParser {
  /**
   * Parse a raw text input into a structured reminder.
   * Handles multi-language input through flexible time and keyword extraction.
   */
  static parse(text: string, locale: string = 'en'): ParsedReminder {
    let lowerText = text.toLowerCase();

    // 0. Pre-processing: Normalize ambiguous relative time phrases for Chrono
    // Converts "after 3 week" -> "in 3 weeks", "after two day" -> "in two days"
    lowerText = lowerText
      .replace(/\b(?:after|in|from now)\s+(\d+)\s+(min|minute|hour|day|week|month|year)s?\b/gi, 'in $1 $2s')
      .replace(/\b(?:after|in|from now)\s+(a|one|two|three|four|five|six|seven|eight|nine|ten)\s+(min|minute|hour|day|week|month|year)s?\b/gi, 'in $1 $2s');

    // 1. Extract time expression using Chrono
    // Chrono handles various formats like "tomorrow at 3pm", "in 2 hours", etc.
    const chronoResults = chrono.parse(lowerText);
    let scheduledTime: Date;

    if (chronoResults.length === 0) {
      // Default to tomorrow at the current hour if no time is found
      scheduledTime = new Date();
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    } else {
      scheduledTime = chronoResults[0].start.date();
    }

    // 2. Extract title by removing the time expression from the text
    let title = text;
    if (chronoResults.length > 0) {
      title = text.replace(chronoResults[0].text, '').trim();
    }

    // 3. Clean up common reminder prefixes
    title = title
      .replace(/^(remind me to|remember to|alert|task|note|please)\s+/i, '')
      .replace(/\s+(at|on|for)\s*$/i, '')
      .trim();

    // 4. Infer category from keywords (Simple Intent Detection)
    let category: ParsedReminder['category'] = 'personal';
    let highestMatches = 0;

    for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
      const matches = keywords.filter(kw => lowerText.includes(kw)).length;
      if (matches > highestMatches) {
        category = cat as ParsedReminder['category'];
        highestMatches = matches;
      }
    }

    // 5. Detect recurrence patterns
    let recurrence: ParsedReminder['recurrence'] = 'once';
    const recurrenceRegex = /\b(every|daily|weekly|monthly)\b/i;
    const match = text.match(recurrenceRegex);
    
    if (match) {
      const keyword = match[0].toLowerCase();
      if (keyword === 'daily' || (keyword === 'every' && lowerText.includes('day'))) recurrence = 'daily';
      else if (keyword === 'weekly' || (keyword === 'every' && lowerText.includes('week'))) recurrence = 'weekly';
      else if (keyword === 'monthly' || (keyword === 'every' && lowerText.includes('month'))) recurrence = 'monthly';
      else if (keyword === 'every') {
        // Fallback for "every Monday" etc. -> weekly
        recurrence = 'weekly';
      }
    }

    // 6. Confidence scoring (heuristic)
    let confidence = 0.5;
    if (chronoResults.length > 0) {
      confidence += 0.3;
    }
    if (title.length > 5) confidence += 0.1;
    if (highestMatches > 0) confidence += 0.1;

    // Ensure score is between 0 and 1
    confidence = Math.min(Math.max(confidence, 0), 1);

    return {
      title: title || 'New Reminder',
      scheduledTime,
      category,
      confidence,
      requiresConfirmation: confidence < 0.7,
      recurrence,
    };
  }

  /**
   * Check if a parsed time is valid (in the future).
   */
  static isFuture(date: Date): boolean {
    return date.getTime() > Date.now();
  }
}
