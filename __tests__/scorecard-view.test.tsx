import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import ScorecardView from '../src/components/common/scorecard-view';
import type { InningsState } from '../src/types/api';

const teams = [
  { id: 10, cup: 1, icon: '', name: 'Harbour Tigers' },
  { id: 20, cup: 1, icon: '', name: 'Coast Kings' },
];

const players = [
  { id: 1, team: 10, name: 'Aarav Shah', role: 'captain' as const },
  { id: 2, team: 10, name: 'Dev Rao', role: 'vice' as const },
  { id: 3, team: 10, name: 'Ishan Mehta', role: 'player' as const },
  { id: 4, team: 10, name: 'Kunal Desai', role: 'player' as const },
  { id: 21, team: 20, name: 'Kabir Ali', role: 'captain' as const },
  { id: 22, team: 20, name: 'Rohan Nair', role: 'player' as const },
];

const firstInnings: InningsState = {
  team: 10,
  field: 20,
  target: 0,
  superOver: false,
  started: true,
  closed: true,
  runs: 48,
  balls: 18,
  wickets: 2,
  extras: 4,
  freeHit: false,
  striker: 3,
  partner: null,
  bowler: 22,
  bat: {
    '1': {
      runs: 22,
      balls: 8,
      fours: 2,
      sixes: 2,
      out: { kind: 'caught', bowler: 21, fielder: 22 },
    },
    '2': {
      runs: 14,
      balls: 7,
      fours: 2,
      sixes: 0,
      out: { kind: 'caught', bowler: 21, fielder: 21 },
    },
    '3': { runs: 8, balls: 3, fours: 1, sixes: 0 },
  },
  bowl: {
    '21': { runs: 28, balls: 12, wickets: 2 },
    '22': { runs: 16, balls: 6, wickets: 0 },
  },
  recent: [],
};

const secondInnings: InningsState = {
  team: 20,
  field: 10,
  target: 49,
  superOver: false,
  started: true,
  runs: 18,
  balls: 6,
  wickets: 0,
  extras: 2,
  freeHit: false,
  striker: 21,
  partner: 22,
  bowler: 1,
  bat: {
    '21': { runs: 12, balls: 4, fours: 1, sixes: 1 },
    '22': { runs: 4, balls: 2, fours: 0, sixes: 0 },
  },
  bowl: {
    '1': { runs: 16, balls: 6, wickets: 0 },
  },
  recent: [],
};

function getAllText(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAll(node => String(node.type) === 'Text')
    .map(n =>
      Array.isArray(n.props.children)
        ? n.props.children.join('')
        : String(n.props.children ?? ''),
    );
}

describe('ScorecardView', () => {
  it('renders batters, dismissals, bowling overs, economy, and switches innings', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ScorecardView
          innings={[firstInnings, secondInnings]}
          teams={teams}
          players={players}
          matchOvers={10}
          isLive
        />,
      );
    });

    // Defaults to latest (2nd innings)
    let texts = getAllText(renderer);
    expect(texts.some(t => t.includes('Kabir Ali *'))).toBe(true);
    expect(texts.some(t => t.includes('Target 49'))).toBe(true);
    expect(texts.some(t => t.includes('1 over done'))).toBe(true);
    expect(texts).toContain('16.0');

    // Switch back to 1st innings
    const firstTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === '1st Inn Harbour Tigers' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      firstTab.props.onPress();
    });

    texts = getAllText(renderer);
    expect(texts.some(t => t.includes('c Rohan Nair b Kabir Ali'))).toBe(true);
    expect(texts.some(t => t.includes('c & b Kabir Ali'))).toBe(true);
    expect(texts.some(t => t.includes('2 overs done (Max)'))).toBe(true);
    expect(texts).toContain('Kunal Desai'); // Yet to bat
    expect(texts).toContain('14.0'); // Kabir Ali economy (28 / 2 ov)
    expect(texts).toContain('16.0'); // Rohan Nair economy (16 / 1 ov)

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('shows empty state before any innings starts', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ScorecardView
          innings={[]}
          teams={teams}
          players={players}
          matchOvers={10}
        />,
      );
    });

    expect(
      getAllText(renderer).some(t =>
        t.includes('Scorecard will appear once the first ball is bowled.'),
      ),
    ).toBe(true);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
