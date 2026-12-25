const MIC_ERROR_MESSAGES: Record<string, string> = {
  NotAllowedError:
    "Microphone access is blocked. Allow it in your browser’s site settings, then try again.",
  PermissionDeniedError:
    "Microphone access is blocked. Allow it in your browser’s site settings, then try again.",
  NotFoundError: "Connect a microphone, then try again.",
  DevicesNotFoundError: "Connect a microphone, then try again.",
  OverconstrainedError: "Connect a microphone, then try again.",
  NotReadableError: "Close other apps using your microphone, then try again.",
};

const getErrorName = (error: unknown): string =>
  (error as { name?: string } | null)?.name ?? "";

export function isMicError(error: unknown): boolean {
  return getErrorName(error) in MIC_ERROR_MESSAGES;
}

export function describeMicError(error: unknown): string {
  const byName = MIC_ERROR_MESSAGES[getErrorName(error)];
  if (byName) return byName;
  if (error instanceof Error && error.message) return error.message;
  return "Failed to connect real-time transcription";
}
