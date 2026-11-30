# MediVoice note providers

MediVoice uses Anthropic by default when `ANTHROPIC_API_KEY` is configured.
An OpenAI-compatible provider can be selected with the `NOTE_MODEL_*`
environment variables.

## No-key sample mode

The Docker prototype runs without an API key. In that case, the note action
creates a local sample draft from the supplied transcript and marks it
**Key not set**. It does not call a cloud model or invent exam findings,
assessment, or treatment. The draft must be reviewed by a clinician.

## Anthropic

Set `ANTHROPIC_API_KEY` in your local environment to enable cloud note
generation. Never commit real API credentials.

## OpenAI-compatible provider

Set all provider-specific values:

```dotenv
NOTE_MODEL_PROVIDER=provider-name
NOTE_MODEL_BASE_URL=https://provider.example/v1
NOTE_MODEL_NAME=model-name
NOTE_MODEL_API_KEY=your-provider-key
```

Non-default providers require a model name, API key, and HTTPS base URL.
Loopback HTTP endpoints are allowed for local development. Provider errors and
invalid configuration are reported; they do not silently become successful
cloud generations.

## Transcription

The root Docker Compose setup uses the local Whisper service and does not
require a transcription API key. This is independent of the optional cloud
note provider.
