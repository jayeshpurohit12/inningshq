import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import ScorecardView from '../src/components/common/scorecard-view';
import RetireSheet from '../src/components/creator/retire-sheet';
import RetiredReturnModal from '../src/components/creator/retired-return-modal';

function getAllText(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAll(node => String(node.type) === 'Text')
    .map(n =>
      Array.isArray(n.props.children)
        ? n.props.children.join('')
        : String(n.props.children ?? ''),
    );
}

describe('Retire flow components', () => {
  const striker = { id: 1, team: 10, name: 'Aarav', role: 'captain' as const };
  const partner = { id: 2, team: 10, name: 'Vihaan', role: 'player' as const };
  const bench = { id: 3, team: 10, name: 'Kabir', role: 'player' as const };

  it('RetireSheet supports retiring non-striker as Retired Out', async () => {
    const onConfirm = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <RetireSheet
          visible
          striker={striker}
          partner={partner}
          currentWickets={2}
          maxWickets={10}
          unusedBatters={[bench]}
          retiredHurtBatters={[]}
          onClose={jest.fn()}
          onConfirm={onConfirm}
        />,
      );
    });

    const nonStrikerBtn = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'Retire Vihaan' &&
        typeof n.props.onPress === 'function',
    );
    const retiredOutBtn = renderer.root.find(
      n =>
        n.props.accessibilityLabel === 'Retired Out' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      nonStrikerBtn.props.onPress();
      retiredOutBtn.props.onPress();
    });

    const confirmBtn = renderer.root.find(
      n =>
        n.props.title === 'Confirm Retired Out' &&
        typeof n.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      confirmBtn.props.onPress();
    });

    expect(onConfirm).toHaveBeenCalledWith({
      batter: 2,
      kind: 'retiredOut',
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('RetiredReturnModal calls onReturn for Yes and onEndInnings for No', async () => {
    const onReturn = jest.fn();
    const onEndInnings = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <RetiredReturnModal
          visible
          wickets={9}
          retiredBatters={[striker]}
          batStats={{
            '1': {
              runs: 24,
              balls: 18,
              fours: 3,
              sixes: 0,
              retiredHurt: true,
            },
          }}
          onReturn={onReturn}
          onEndInnings={onEndInnings}
          onDismiss={jest.fn()}
        />,
      );
    });

    expect(getAllText(renderer)).toContain('Will Aarav return to bat?');

    const yesBtn = renderer.root.find(
      n =>
        n.props.title === 'Yes, bring Aarav back' &&
        typeof n.props.onPress === 'function',
    );
    const noBtn = renderer.root.find(
      n =>
        n.props.title === 'No, End Innings' &&
        typeof n.props.onPress === 'function',
    );

    await ReactTestRenderer.act(async () => {
      yesBtn.props.onPress();
      noBtn.props.onPress();
    });

    expect(onReturn).toHaveBeenCalledWith(1);
    expect(onEndInnings).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('ScorecardView labels retired hurt and retired out distinctly', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ScorecardView
          innings={[
            {
              team: 10,
              field: 20,
              target: 0,
              superOver: false,
              started: true,
              runs: 30,
              balls: 18,
              wickets: 1,
              extras: 0,
              freeHit: false,
              striker: 3,
              partner: null,
              bowler: 21,
              bat: {
                '1': {
                  runs: 12,
                  balls: 8,
                  fours: 1,
                  sixes: 0,
                  retiredHurt: true,
                },
                '2': {
                  runs: 10,
                  balls: 6,
                  fours: 2,
                  sixes: 0,
                  out: { kind: 'retiredOut' },
                },
                '3': { runs: 8, balls: 4, fours: 1, sixes: 0 },
              },
              bowl: {
                '21': { runs: 30, balls: 18, wickets: 0 },
              },
              recent: [],
            },
          ]}
          teams={[
            { id: 10, cup: 1, name: 'Tigers', icon: '' },
            { id: 20, cup: 1, name: 'Kings', icon: '' },
          ]}
          players={[
            striker,
            partner,
            bench,
            { id: 21, team: 20, name: 'Bowler', role: 'player' },
          ]}
          matchOvers={5}
          isLive
        />,
      );
    });

    const texts = getAllText(renderer);
    expect(texts).toContain('retired hurt');
    expect(texts).toContain('retired out');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
