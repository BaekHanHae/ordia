export type StagedDocument = { name: string; text: string };

type PreviewDetail = {
  status?: unknown;
  rc?: unknown;
  error?: unknown;
  persist_error?: unknown;
  mode?: unknown;
  diff?: unknown;
};

type DiffEntry = {
  name?: unknown;
  kind?: unknown;
  memory_proposal?: unknown;
  staging_text?: unknown;
};

// The existing host supplies text excerpts, not a typed artifact or file URL.
// Select one unambiguous, complete-looking text snapshot, without opening a path.
export function selectStagedDocument(detail: PreviewDetail): StagedDocument | undefined {
  if (detail.status !== 'finished' || detail.rc !== 0 || detail.error || detail.persist_error || detail.mode !== 'act'
      || !Array.isArray(detail.diff)) return;
  const candidates: DiffEntry[] = detail.diff.filter((entry: DiffEntry | null) =>
    entry && !entry.memory_proposal && (entry.kind === 'new' || entry.kind === 'modified')
    && typeof entry.name === 'string' && /\.(?:md|markdown|txt)$/i.test(entry.name));
  if (candidates.length !== 1) return;
  const { name, staging_text: text } = candidates[0];
  if (typeof name !== 'string' || /[:\\\x00-\x1f\x7f]/.test(name) ||
      name.split('/').some(part => !part || part.startsWith('.'))) return;
  // A snapshot at the host's limit can be truncated. Keep it in the manual
  // Result view instead of presenting it as the complete document.
  if (typeof text !== 'string' || !text.trim() || text.length >= 20_000 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\ufffd]/.test(text)) return;
  return { name, text };
}
