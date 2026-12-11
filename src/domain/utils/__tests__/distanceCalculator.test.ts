import { calculateDistanceInMeters } from '../distanceCalculator';

describe('calculateDistanceInMeters', () => {
  it('returns zero for identical coordinates', () => {
    expect(calculateDistanceInMeters(54.352, 18.646, 54.352, 18.646)).toBe(0);
  });

  it('calculates approximately one degree of latitude at the equator', () => {
    expect(calculateDistanceInMeters(0, 0, 1, 0)).toBe(111195);
  });

  it('returns the same rounded distance regardless of direction', () => {
    const forward = calculateDistanceInMeters(54.352, 18.646, 54.353, 18.647);
    const reverse = calculateDistanceInMeters(54.353, 18.647, 54.352, 18.646);
    expect(forward).toBe(reverse);
  });
});
