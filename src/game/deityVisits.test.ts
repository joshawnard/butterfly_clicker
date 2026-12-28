import { DEITY_VISIT, deityVisit } from './deityVisits';

const { everySec, staySec } = DEITY_VISIT;

describe('visits from past deities', () => {
  test('nobody comes until a blessing has carried over', () => {
    expect(deityVisit([], 'sun', 0)).toBeNull();
  });

  test('each comes in turn, stays a while and leaves', () => {
    const at = (t: number) => deityVisit(['sun', 'water'], null, t)?.deity;
    expect(at(1)).toBe('sun');
    expect(at(staySec - 1)).toBe('sun');
    expect(at(staySec + 1)).toBeUndefined();
    expect(at(everySec + 1)).toBe('water');
    expect(at(2 * everySec + 1)).toBe('sun');
  });

  test('the one you follow is there already', () => {
    expect(deityVisit(['sun'], 'sun', 1)).toBeNull();
    expect(deityVisit(['sun', 'earth'], 'sun', 1)?.deity).toBe('earth');
  });
});
