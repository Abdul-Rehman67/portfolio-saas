import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-sonnet-4-20250514";

/**
 * Generates marketing copy for a single field using Claude.
 */
export async function generateFieldCopy(input: {
  aiHint: string;
  context?: string;
}): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  const client = new Anthropic({ apiKey: key });

  const userBlock = [
    `Write concise website copy for this field type: "${input.aiHint}".`,
    input.context ? `Context about the person or company:\n${input.context}` : "",
    "Respond with the copy only, no quotes or markdown fences.",
  ]
    .filter(Boolean)
    .join("\n\n");

  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    messages: [{ role: "user", content: userBlock }],
  });

  const text = msg.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") {
    throw new Error("No text in model response");
  }

  return text.text.trim();
}
