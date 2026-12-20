export function getCurrentTime(): string {
  const now = new Date();
  return now.toISOString();
}

export async function getMenuTimings(itemId: string): Promise<string> {
  console.log(`Fetching menu timings for item ${itemId}...`);
  const response = await fetch("http://127.0.0.1:4003/timing.json");
  const menuTimingsData = await response.json();
  return menuTimingsData[itemId] || "Timings not available";
}
