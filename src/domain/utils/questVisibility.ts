export const QUEST_REVEAL_RADIUS_METERS = 25;

export function isQuestRevealed(distanceInMeters: number): boolean {
  return distanceInMeters <= QUEST_REVEAL_RADIUS_METERS;
}
