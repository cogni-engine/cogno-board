/**
 * Persist a column-order change. The board is optimistic — the UI reorders
 * immediately and this call catches up in the background; the server
 * recomputes neighbouring keys from the anchor it receives.
 */
export async function persistOrder(index: number): Promise<void> {
  try {
    await fetch('/api/board/column-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ index }),
    });
  } catch {
    // Standalone/demo mode: no API behind us — order still lives in state.
  }
}
