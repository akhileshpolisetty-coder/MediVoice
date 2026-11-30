import { NextResponse } from "next/server"
import { getAnthropicApiKeyStatus } from "@storage/server-api-keys"

export async function GET() {
  try {
    const status = getAnthropicApiKeyStatus()
    const noteModelKey = process.env.NOTE_MODEL_API_KEY?.trim() || ""
    const noteModelKeyConfigured =
      noteModelKey.length > 0 && !/^(your[_-]|replace[_-]|placeholder)/i.test(noteModelKey)
    const noteModelProvider = process.env.NOTE_MODEL_PROVIDER?.trim().toLowerCase() || "anthropic"
    const hasNoteGenerationKey =
      noteModelProvider === "anthropic"
        ? status.hasAnthropicKeyConfigured || noteModelKeyConfigured
        : noteModelKeyConfigured
    return NextResponse.json({
      hasAnthropicKeyConfigured: status.hasAnthropicKeyConfigured,
      hasNoteModelApiKeyConfigured: hasNoteGenerationKey,
      source: status.source === "none" && hasNoteGenerationKey ? "env" : status.source,
    })
  } catch {
    return NextResponse.json(
      {
        hasAnthropicKeyConfigured: false,
        hasNoteModelApiKeyConfigured: false,
        source: "none",
      },
      { status: 200 },
    )
  }
}
