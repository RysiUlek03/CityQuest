import { isQuestRevealed, QUEST_REVEAL_RADIUS_METERS } from '../questVisibility';

describe('quest fog of war', () => {
  it('reveals a quest exactly at the configured radius', () => {
    expect(isQuestRevealed(QUEST_REVEAL_RADIUS_METERS)).toBe(true);
  });

  it('keeps quest details hidden beyond the configured radius', () => {
    expect(isQuestRevealed(QUEST_REVEAL_RADIUS_METERS + 1)).toBe(false);
  });
});
