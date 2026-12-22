import { aloftHabit, perchedHabit, wingHabit, wingPose } from './wings';

describe('wing habits', () => {
  const flock = Array.from({ length: 90 }, (_, i) => wingHabit(i));

  test('a third rest, in both poses, and never move', () => {
    const resting = flock.filter((h) => h.resting);
    expect(resting).toHaveLength(30);
    expect(new Set(resting.map((h) => h.resting)).size).toBe(2);
    for (const h of resting)
      for (let t = 0; t < 10; t += 0.1) expect(wingPose(h, t)).toBe(h.resting);
  });

  test('most of the flock rests at night, day resters among them', () => {
    const night = Array.from({ length: 90 }, (_, i) => wingHabit(i, true));
    expect(night.filter((h) => h.resting).length).toBeGreaterThan(70);
    expect(night.some((h) => !h.resting)).toBe(true);
    flock.forEach((h, i) => {
      if (h.resting) expect(night[i].resting).toBe(h.resting);
    });
  });

  test('the others keep their own time, so few beat at once', () => {
    const flying = flock.filter((h) => !h.resting);
    expect(new Set(flying.map((h) => h.cycle)).size).toBe(flying.length);
    for (let t = 0; t < 20; t += 0.5) {
      const closed = flying.filter((h) => wingPose(h, t) === 'closed');
      expect(closed.length / flock.length).toBeLessThan(0.25);
    }
  });

  test('over a plot, flyers flap every few seconds and sitters rarely', () => {
    for (let i = 0; i < 90; i++) {
      const air = aloftHabit(i);
      expect(air.resting).toBeNull();
      expect(air.cycle).toBeLessThanOrEqual(3);
      const sitter = perchedHabit(i);
      expect(sitter.resting).not.toBeNull();
      expect(sitter.cycle).toBeGreaterThanOrEqual(30);
    }
  });

  test('every one of them does flap', () => {
    for (const h of flock.filter((f) => !f.resting)) {
      const poses = new Set<string>();
      for (let t = 0; t < h.cycle; t += 0.05) poses.add(wingPose(h, t));
      expect(poses.size).toBe(2);
    }
  });
});
