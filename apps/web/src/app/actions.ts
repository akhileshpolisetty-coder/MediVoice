"use server"

import type { ClinicalNoteRequest } from "@note-core"
import { createClinicalNoteText, createLocalFallbackClinicalNote } from "@note-core"
import { getAnthropicApiKeyStatus } from "@storage/server-api-keys"
import { writeAuditEntry } from "@storage/audit-log"

/**
 * `template` carries the resolved markdown template. `templateId` is the
 * human-readable selection ("default" | "soap" | "custom") and is used for
 * audit metadata so we never write a whole markdown template into the log.
 */
export type GenerateClinicalNoteParams = ClinicalNoteRequest & {
  templateId?: string
}

function isConfiguredKey(value: string | undefined): boolean {
  const key = value?.trim()
  return Boolean(key && !/^(your[_-]|replace[_-]|placeholder)/i.test(key))
}

export async function generateClinicalNote(params: GenerateClinicalNoteParams): Promise<string> {
  const keyStatus = getAnthropicApiKeyStatus()
  const modelApiKey = process.env.NOTE_MODEL_API_KEY
  const provider = process.env.NOTE_MODEL_PROVIDER?.trim().toLowerCase() || "anthropic"
  const hasCloudKey =
    provider === "anthropic"
      ? keyStatus.hasAnthropicKeyConfigured || isConfiguredKey(modelApiKey)
      : isConfiguredKey(modelApiKey)
  const { templateId, ...request } = params
  const auditTemplateId = templateId || (request.template ? "custom" : "default")

  try {
    // Audit log: note generation started
    await writeAuditEntry({
      event_type: "note.generation_started",
      success: true,
      metadata: {
        template: auditTemplateId,
        transcript_length: params.transcript?.length || 0,
      },
    })

    const result = hasCloudKey
      ? await createClinicalNoteText({
          ...request,
          apiKey: keyStatus.anthropicApiKey || modelApiKey,
        })
      : createLocalFallbackClinicalNote(request)

    // Audit log: note generated successfully
    await writeAuditEntry({
      event_type: "note.generated",
      success: true,
      metadata: {
        template: auditTemplateId,
        note_length: result.length,
        generation_mode: hasCloudKey ? "cloud" : "local_sample",
      },
    })

    return result
  } catch (error) {
    // Audit log: note generation failed
    await writeAuditEntry({
      event_type: "note.generation_failed",
      success: false,
      error_message: error instanceof Error ? error.message : String(error),
      metadata: {
        template: auditTemplateId,
      },
    })

    throw error
  }
}
