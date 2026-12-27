export const HANDLE_MIN = 3;
export const HANDLE_MAX = 20;

/** Says what's wrong with a handle, or null if it's fine. The database checks again. */
export function handleProblem(handle: string): string | null {
  if (handle.length < HANDLE_MIN) {
    return `Too short. Use at least ${HANDLE_MIN} characters.`;
  }
  if (handle.length > HANDLE_MAX) {
    return `Too long. Use ${HANDLE_MAX} characters or fewer.`;
  }
  if (/[A-Z]/.test(handle)) return "Use lowercase letters only.";
  if (!/^[a-z0-9_]+$/.test(handle)) {
    return "Use only letters a to z, numbers and underscores.";
  }
  return null;
}
