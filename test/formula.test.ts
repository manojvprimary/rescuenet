// Revised scoring formula ('capacity-once') and the failed-classifier fail-safe: Hard Stop 6, responding to Full Draft
// feedback priority 2. The flag stays off by default; these tests are what it must pass before it is turned on.
import * as path from 'path';
import * as fs from 'fs';
import { computeMatchScore, hasOpenSlot, isEligibleUnder, parseScoringFormula, rankBids } from '../lambda/shared/match';
import { FORMULAS, Formula, loadSet, scoreWith, weightsFor, fixedConstraints, SetSpec } from '../eval/ablation';
import { loadAnnotations, loadFixtures } from '../eval/harness';
import { extractCaseSpecies } from '../lambda/shared/scoring';
import { deriveWeights, loadVectors } from '../lambda/shared/weights';
import { failSafeArchetype, failSafeHardConstraints, hasInjuryCue } from '../lambda/shared/needs-classifier';
import type { ShelterBid } from '../lambda/shared/utils';

const repo = path.join(__dirname, '..');
const F1 = FORMULAS.find(f => f.id === 'F1') as Formula;
const bid = (o: Partial<ShelterBid> = {}): ShelterBid => ({
  caseId: 'c', shelterId: 's', shelterName: 'S', availableSlots: 3, hasVetOnSite: true, acceptedSpecies: ['dog', 'cat'], distanceKm: 5, confidence: 0.9,
  estimatedIntakeWindowMinutes: 30, notes: '', dataFreshness: 'LIVE', autonomyPreference: 'AUTO', timestamp: 't', ...o,
});
const loc = { lat: 40.75, lng: -73.99 };
const W = { vet_care: 0.4, pickup_urgency: 0.2, species_specialization: 0.15, proximity: 0.15, long_term_care: 0.1 };

const latest = (re: RegExp) => path.join('eval', 'results', fs.readdirSync(path.join(repo, 'eval/results')).filter(f => re.test(f)).sort().pop()!);
const specs: SetSpec[] = [
  { name: 'set1', fixturesDir: 'eval/fixtures', annotationsFile: 'eval/annotations.json', frozenDir: 'eval/frozen-v1', recordedFile: latest(/^classifier-recorded-/) },
  { name: 'set2', fixturesDir: 'eval/fixtures-set2', annotationsFile: 'eval/annotations-set2.json', frozenDir: 'eval/frozen-v1-set2', recordedFile: latest(/^classifier-set2-recorded-/) },
];
const loaded = specs.map(sp => ({ sp, ...loadSet(repo, sp, loadFixtures, loadAnnotations) }));
const cases = loaded.flatMap(l => l.cases);
const bestOf = (id: string): string => { for (const l of loaded) { const a = l.annotations.cases[id]; if (a) return a.bestShelter as string; } throw new Error(`no annotation for ${id}`); };

describe('SCORING_FORMULA flag', () => {
  it('parses safely: only the exact string capacity-once turns it on', () => {
    expect(parseScoringFormula(undefined)).toBe('production');
    expect(parseScoringFormula('')).toBe('production');
    expect(parseScoringFormula('production')).toBe('production');
    expect(parseScoringFormula('Capacity-Once')).toBe('production');
    expect(parseScoringFormula('capacity-once')).toBe('capacity-once');
  });
  it("the default argument is the production formula, bit for bit (the 216-case oracle in match.test.ts covers the rest)", () => {
    for (const v of [{}, { availableSlots: 0 }, { availableSlots: 9 }, { hasVetOnSite: false }, { distanceKm: 31 }]) {
      expect(computeMatchScore(bid(v), loc, {}, W, 'dog')).toBe(computeMatchScore(bid(v), loc, {}, W, 'dog', 'production'));
    }
  });
  it('capacity-once matches the evaluation formula F1 exactly on a grid of bids, species and weights', () => {
    const variants: Partial<ShelterBid>[] = [{}, { hasVetOnSite: false }, { vetCanBeArranged: true, hasVetOnSite: false }, { availableSlots: 0 }, { availableSlots: 1 }, { availableSlots: 9 }, { distanceKm: 0 }, { distanceKm: 31 }, { estimatedIntakeWindowMinutes: 200 }, { acceptedSpecies: ['bird'] }, { dataFreshness: 'STATIC', confidence: 0.4 }];
    let n = 0;
    for (const v of variants) for (const sp of [undefined, 'dog', 'rabbit']) {
      expect(computeMatchScore(bid(v), loc, {}, W, sp, 'capacity-once')).toBe(scoreWith(F1, bid(v), loc, W, sp)); n++;
    }
    expect(n).toBe(33);
  });
  it('under capacity-once, open slots count once: they no longer raise pickup urgency but still raise long-term care', () => {
    const urgencyOnly = { vet_care: 0, pickup_urgency: 1, species_specialization: 0, proximity: 0, long_term_care: 0 };
    const careOnly = { vet_care: 0, pickup_urgency: 0, species_specialization: 0, proximity: 0, long_term_care: 1 };
    const few = bid({ availableSlots: 1 }), many = bid({ availableSlots: 5 });
    expect(computeMatchScore(many, loc, {}, urgencyOnly, 'dog', 'capacity-once')).toBeCloseTo(computeMatchScore(few, loc, {}, urgencyOnly, 'dog', 'capacity-once'), 12);
    expect(computeMatchScore(many, loc, {}, careOnly, 'dog', 'capacity-once')).toBeGreaterThan(computeMatchScore(few, loc, {}, careOnly, 'dog', 'capacity-once'));
    expect(computeMatchScore(many, loc, {}, urgencyOnly, 'dog', 'production')).toBeGreaterThan(computeMatchScore(few, loc, {}, urgencyOnly, 'dog', 'production'));
  });
});

describe('eligibility: no shelter without capacity can win under capacity-once', () => {
  it('hasOpenSlot rejects zero, negative and missing counts', () => {
    expect(hasOpenSlot(bid({ availableSlots: 1 }))).toBe(true);
    expect(hasOpenSlot(bid({ availableSlots: 0 }))).toBe(false);
    expect(hasOpenSlot(bid({ availableSlots: -2 }))).toBe(false);
    expect(hasOpenSlot(bid({ availableSlots: undefined }))).toBe(false);
  });
  it('a zero-slot bid is dropped before ranking under capacity-once, and kept under production', () => {
    const bids = [bid({ shelterId: 'full', availableSlots: 0, distanceKm: 1 }), bid({ shelterId: 'open', availableSlots: 2, distanceKm: 9 })];
    const needs = { hardConstraints: [] as string[], softWeights: W };
    expect(rankBids(bids, needs, loc, {}, 'dog', 'capacity-once').map(b => b.shelterId)).toEqual(['open']);
    expect(rankBids(bids, needs, loc, {}, 'dog', 'production').map(b => b.shelterId).sort()).toEqual(['full', 'open']);
  });
  it('when every bid has no open slot, nothing is ranked (the arbitrator escalates instead of awarding)', () => {
    const bids = [bid({ shelterId: 'a', availableSlots: 0 }), bid({ shelterId: 'b', availableSlots: undefined })];
    expect(rankBids(bids, { hardConstraints: [], softWeights: W }, loc, {}, 'dog', 'capacity-once')).toEqual([]);
  });
  it('hard constraints still apply under capacity-once', () => {
    const b = bid({ hasVetOnSite: false, vetCanBeArranged: false });
    expect(isEligibleUnder('capacity-once', b, ['has_vet'])).toBe(false);
    expect(isEligibleUnder('capacity-once', bid(), ['has_vet'])).toBe(true);
  });
  it(`across all ${cases.length} committed fixtures and all four weighting methods, the top-ranked bid under capacity-once always has an open slot`, () => {
    let checked = 0;
    for (const ci of cases) for (const m of ['equal', 'v1', 'blend', 'top'] as const) {
      const w = weightsFor(m, ci); if (!w) continue;
      const ranked = rankBids(ci.fixture.bids, { hardConstraints: fixedConstraints(ci.fixture), softWeights: w }, ci.fixture.caseLocation, {}, extractCaseSpecies(ci.fixture.reportData), 'capacity-once');
      for (const r of ranked) expect(hasOpenSlot(r)).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(40);
  });
});

describe('regression on the five production-formula misses (SYN-01, 04, 05, 11, 12), original vs revised, same inputs, v2 blend weights', () => {
  const winnerUnder = (id: string, formula: 'production' | 'capacity-once') => {
    const ci = cases.find(c => c.fixture.id === id)!;
    const w = weightsFor('blend', ci)!;
    const ranked = rankBids(ci.fixture.bids, { hardConstraints: fixedConstraints(ci.fixture), softWeights: w }, ci.fixture.caseLocation, {}, extractCaseSpecies(ci.fixture.reportData), formula);
    return { winner: ranked[0]?.shelterId, ranked: ranked.map(r => r.shelterId) };
  };
  const best = bestOf;

  it('the production formula misses all five (the recorded F0 result)', () => {
    for (const id of ['SYN-01', 'SYN-04', 'SYN-05', 'SYN-11', 'SYN-12']) {
      const r = winnerUnder(id, 'production');
      expect(r.winner).toMatch(/^shelter-/);
      expect(r.winner).not.toBe(best(id));
    }
  });
  it.each(['SYN-01', 'SYN-05', 'SYN-12'])('%s: capacity-once picks the annotated best shelter', id => {
    const r = winnerUnder(id, 'capacity-once');
    expect(r.winner).toBe(best(id));
  });
  it('SYN-11: capacity-once alone does not fix it (it flips only under the 10 km scale, F3), so the report must not claim a single cause', () => {
    const r = winnerUnder('SYN-11', 'capacity-once');
    expect(r.winner).toMatch(/^shelter-/);
    expect(r.winner).not.toBe(best('SYN-11'));
  });
  it('SYN-04: counting capacity once WITHOUT the eligibility rule moves the award to the shelter that has no open slot (the safety regression)', () => {
    const ci = cases.find(c => c.fixture.id === 'SYN-04')!;
    const species = extractCaseSpecies(ci.fixture.reportData);
    for (const m of ['v1', 'blend', 'top'] as const) {
      const w = weightsFor(m, ci)!;
      const top = [...ci.fixture.bids].sort((a, b) => computeMatchScore(b, ci.fixture.caseLocation, {}, w, species, 'capacity-once') - computeMatchScore(a, ci.fixture.caseLocation, {}, w, species, 'capacity-once'))[0];
      expect(top.shelterId).toBe('shelter-A');
      expect(top.availableSlots).toBe(0);
    }
  });
  it('SYN-04: with the eligibility rule the zero-slot shelter is removed and the annotated best shelter wins; the production formula never awarded it to the full shelter', () => {
    const prod = winnerUnder('SYN-04', 'production'), rev = winnerUnder('SYN-04', 'capacity-once');
    expect(prod.ranked).toContain('shelter-A');
    expect(prod.winner).not.toBe('shelter-A');
    expect(rev.ranked).not.toContain('shelter-A');
    expect(rev.winner).toBe(best('SYN-04'));
  });
});

describe('failed or malformed classifier output', () => {
  const vectors = loadVectors();
  const bad: unknown[] = [null, undefined, 'text', 42, [], {}, { INJURED_CRITICAL: 1 }, { INJURED_CRITICAL: NaN, URGENT_TRANSIENT: 0, STABLE_ROUTINE: 1 },
    { INJURED_CRITICAL: -0.2, URGENT_TRANSIENT: 0.6, STABLE_ROUTINE: 0.6 }, { INJURED_CRITICAL: 0, URGENT_TRANSIENT: 0, STABLE_ROUTINE: 0 },
    { INJURED_CRITICAL: 'high', URGENT_TRANSIENT: 0, STABLE_ROUTINE: 1 }, { INJURED_CRITICAL: Infinity, URGENT_TRANSIENT: 0, STABLE_ROUTINE: 0 }];
  it.each(bad.map((b, i) => [i, b]))('malformed output #%i falls back (default STABLE_ROUTINE, or the given fail-safe archetype)', (_i, raw) => {
    const d = deriveWeights(raw, vectors, 'blend');
    expect(d.usedFallback).toBe(true);
    expect(d.softWeights).toEqual(vectors.STABLE_ROUTINE);
    const s = deriveWeights(raw, vectors, 'blend', undefined, 'INJURED_CRITICAL');
    expect(s.usedFallback).toBe(true);
    expect(s.softWeights).toEqual(vectors.INJURED_CRITICAL);
    expect(s.archetypeProbabilities).toEqual({ INJURED_CRITICAL: 1, URGENT_TRANSIENT: 0, STABLE_ROUTINE: 0 });
  });
  it('valid output ignores the fail-safe archetype', () => {
    const ok = { INJURED_CRITICAL: 0.1, URGENT_TRANSIENT: 0.2, STABLE_ROUTINE: 0.7 };
    expect(deriveWeights(ok, vectors, 'blend', undefined, 'INJURED_CRITICAL').usedFallback).toBe(false);
    expect(deriveWeights(ok, vectors, 'blend', undefined, 'INJURED_CRITICAL').softWeights).toEqual(deriveWeights(ok, vectors, 'blend').softWeights);
  });

  describe('injury cues decide the fail-safe', () => {
    const rd = (text: string, indicators: string[] = [], extra: Record<string, unknown> = {}) => ({ species: 'dog', reporterSituation: text, imageAnalysis: { species: 'dog', injuryIndicators: indicators }, ...extra });
    it('photo indicators count', () => { expect(hasInjuryCue(rd('', ['visible blood']))).toBe(true); });
    it.each([
      'He was hit by a car and is bleeding.', 'cannot stand up', "can't walk, dragging a back leg", 'Looks injured and limping badly', 'unresponsive on the shoulder',
      'there is a wound on its side', 'seems to have a broken leg', 'having a seizure',
    ])('text cue: %s', t => { expect(hasInjuryCue(rd(t))).toBe(true); expect(failSafeArchetype(rd(t))).toBe('INJURED_CRITICAL'); });
    it.each([
      '', 'A dog is wandering near the park.', 'No visible injuries.', 'It is not injured, just lost.', 'uninjured and friendly', 'There is no blood and no wounds.',
      'A dog is running loose next to the highway on-ramp. I cannot catch it and cannot hold it. No visible injuries.',
    ])('no cue: %s', t => { expect(hasInjuryCue(rd(t))).toBe(false); expect(failSafeArchetype(rd(t))).toBe('STABLE_ROUTINE'); });
    it('the condition field is read too', () => { expect(hasInjuryCue(rd('', [], { condition: 'bleeding from the ear' }))).toBe(true); });
    it('a text-only injury adds a vet requirement; the species constraint is kept; nothing is added twice', () => {
      expect(failSafeHardConstraints(rd('bleeding and cannot stand'))).toEqual(['has_vet', 'accepts_species:dog']);
      expect(failSafeHardConstraints(rd('', ['visible blood']))).toEqual(['has_vet', 'accepts_species:dog']);
      expect(failSafeHardConstraints(rd('just lost'))).toEqual(['accepts_species:dog']);
    });
    it('garbage report data does not throw', () => {
      expect(hasInjuryCue({})).toBe(false);
      expect(hasInjuryCue({ reporterSituation: 12, imageAnalysis: 'x' })).toBe(false);
      expect(failSafeHardConstraints({})).toEqual([]);
    });
  });
});
