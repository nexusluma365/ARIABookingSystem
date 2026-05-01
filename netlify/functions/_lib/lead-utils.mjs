function safeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function extractLeadFieldsFromText(text, seed = {}) {
  const next = { ...seed };
  const input = safeString(text);

  if (!input) return next;

  const email = input.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const name = input.match(/(?:my name is|i am|i'm|this is)\s+([a-z][a-z '\-]{1,40})/i);
  const business = input.match(/(?:business name is|company name is|my business is|my company is|we are called|it's called)\s+([^,.!?]{2,70})/i);
  const location = input.match(/(?:located in|location is|we are in|i'm in|i am in|based in)\s+([^,.!?]{2,60})/i);

  if (email) next.email = email[0];
  if (name && !next.name) next.name = name[1].trim();
  if (business && !next.businessName) next.businessName = business[1].trim();
  if (location && !next.location) next.location = location[1].trim();
  if (/\b(book|booking|appointment|schedule|calendar|call|consultation)\b/i.test(input)) {
    next.bookingIntent = true;
  }

  return next;
}

export function summarizeMessages(messages = []) {
  return messages
    .map((item) => {
      const role = safeString(item.role || item.speaker || "unknown");
      const message = safeString(item.message || item.content || item.text || item.transcript);
      return message ? `${role}: ${message}` : "";
    })
    .filter(Boolean)
    .join("\n");
}

export function normalizeQuestionnaireAnswers(context = {}) {
  const answers = context && context.questionnaire && context.questionnaire.answers
    ? context.questionnaire.answers
    : {};

  return {
    questionnaireName: safeString(answers.name),
    businessType: safeString(answers.biz),
    service: safeString(answers.service),
    pain: safeString(answers.pain),
    spend: safeString(answers.spend)
  };
}

export function buildSheetRow({
  source,
  eventType,
  occurredAt,
  bookingLead = {},
  context = {},
  transcript = "",
  endedReason = "",
  callId = "",
  recordingUrl = ""
}) {
  const normalized = normalizeQuestionnaireAnswers(context);
  const finalLead = {
    name: safeString(bookingLead.name) || normalized.questionnaireName,
    businessName: safeString(bookingLead.businessName) || normalized.businessType,
    location: safeString(bookingLead.location),
    email: safeString(bookingLead.email) || safeString(context.homepageEmail),
    bookingIntent: bookingLead.bookingIntent ? "yes" : "no"
  };

  return [
    safeString(occurredAt) || new Date().toISOString(),
    safeString(source),
    safeString(eventType),
    safeString(callId),
    safeString(finalLead.name),
    safeString(finalLead.businessName),
    safeString(normalized.service),
    safeString(normalized.pain),
    safeString(normalized.spend),
    safeString(finalLead.location),
    safeString(finalLead.email),
    finalLead.bookingIntent,
    safeString(endedReason),
    safeString(recordingUrl),
    safeString(transcript)
  ];
}

