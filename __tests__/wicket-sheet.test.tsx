import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import WicketSheet from '../src/components/creator/wicket-sheet';

const striker = {
  id: 1,
  team: 10,
  name: 'Aarav Shah',
  role: 'captain' as const,
};
const partner = { id: 2, team: 10, name: 'Dev Rao', role: 'vice' as const };
const incoming = {
  id: 3,
  team: 10,
  name: 'Ishan Mehta',
  role: 'player' as const,
};
const bowler = {
  id: 20,
  team: 20,
  name: 'Kabir Ali',
  role: 'captain' as const,
};
const fielder = {
  id: 21,
  team: 20,
  name: 'Rohan Nair',
  role: 'player' as const,
};

const eligibleBowlers = [
  {
    id: 21,
    name: 'Rohan Nair',
    oversLabel: 'Yet to bowl',
    quotaExhausted: false,
    isPrevious: false,
  },
];

function getText(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAll(node => String(node.type) === 'Text')
    .map(n =>
      Array.isArray(n.props.children)
        ? n.props.children.join('')
        : String(n.props.children ?? ''),
    );
}

describe('WicketSheet', () => {
  it('requires catcher selection for Caught and supports Caught & Bowled', async () => {
    const onConfirm = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <WicketSheet
          visible
          isFreeHit={false}
          currentBalls={3}
          totalBalls={60}
          currentWickets={0}
          maxWickets={10}
          currentRuns={24}
          target={0}
          striker={striker}
          partner={partner}
          currentBowler={bowler}
          availableBatters={[incoming]}
          fieldingTeam={[bowler, fielder]}
          eligibleBowlers={eligibleBowlers}
          onClose={jest.fn()}
          onConfirm={onConfirm}
        />,
      );
    });

    // Disabled until catcher is chosen
    let confirmBtn = renderer.root.find(
      node => node.props.title === 'Confirm Wicket',
    );
    expect(confirmBtn.props.disabled).toBe(true);
    expect(getText(renderer)).toContain('Select who took the catch');

    // Tap Caught & Bowled shortcut
    const cbBtn = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'Caught and bowled by Kabir Ali',
    );
    await ReactTestRenderer.act(async () => {
      cbBtn.props.onPress();
    });

    confirmBtn = renderer.root.find(
      node => node.props.title === 'Confirm Wicket',
    );
    expect(confirmBtn.props.disabled).toBe(false);
    expect(getText(renderer).some(t => t.includes('c & b Kabir Ali'))).toBe(
      true,
    );

    await ReactTestRenderer.act(async () => {
      confirmBtn.props.onPress();
    });

    expect(onConfirm).toHaveBeenCalledWith({
      wicket: 'caught',
      out: 1,
      fielder: 20,
      incomingBatter: 3,
      nextBowler: undefined,
      runs: 0,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('restricts Free Hit wickets to Run Out and supports non-striker run out on No Ball', async () => {
    const onConfirm = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <WicketSheet
          visible
          isFreeHit
          currentBalls={5}
          totalBalls={60}
          currentWickets={0}
          maxWickets={10}
          currentRuns={24}
          target={0}
          striker={striker}
          partner={partner}
          currentBowler={bowler}
          availableBatters={[incoming]}
          fieldingTeam={[bowler, fielder]}
          eligibleBowlers={eligibleBowlers}
          onClose={jest.fn()}
          onConfirm={onConfirm}
        />,
      );
    });

    const radios = renderer.root.findAll(
      node => node.props.accessibilityRole === 'radio',
    );
    expect(radios.some(r => r.props.accessibilityLabel === 'Caught')).toBe(
      false,
    );

    // Choose non-striker
    const partnerRadio = radios.find(
      r => r.props.accessibilityLabel === 'Run out Dev Rao',
    );
    expect(partnerRadio).toBeDefined();

    // Tap No Ball, 1 run, No (extra) — take the innermost matching Pressable
    const findPressableByText = (label: string | number) => {
      const matches = renderer.root.findAll(
        node =>
          typeof node.props.onPress === 'function' &&
          node
            .findAll(n => String(n.type) === 'Text')
            .some(t => t.props.children === label),
      );
      return matches[matches.length - 1];
    };

    await ReactTestRenderer.act(async () => {
      partnerRadio!.props.onPress();
      findPressableByText('No Ball')!.props.onPress();
    });

    await ReactTestRenderer.act(async () => {
      findPressableByText(1)!.props.onPress();
      findPressableByText('No (extra)')!.props.onPress();
    });

    const confirmBtn = renderer.root.find(
      node => node.props.title === 'Confirm Wicket',
    );
    await ReactTestRenderer.act(async () => {
      confirmBtn.props.onPress();
    });

    // No ball is illegal on ball 5, so nextBowler must be omitted
    expect(onConfirm).toHaveBeenCalledWith({
      wicket: 'runOut',
      out: 2,
      fielder: undefined,
      incomingBatter: 3,
      nextBowler: undefined,
      runs: 1,
      extra: 'noBall',
      offBat: false,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('requires both incoming batter and next bowler on an over-end wicket', async () => {
    const onConfirm = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <WicketSheet
          visible
          isFreeHit={false}
          currentBalls={5}
          totalBalls={60}
          currentWickets={0}
          maxWickets={10}
          currentRuns={24}
          target={0}
          striker={striker}
          partner={partner}
          currentBowler={bowler}
          availableBatters={[incoming]}
          fieldingTeam={[bowler, fielder]}
          eligibleBowlers={eligibleBowlers}
          onClose={jest.fn()}
          onConfirm={onConfirm}
        />,
      );
    });

    // Pick Bowled (no fielder needed) — single incoming batter & single next bowler auto-selected
    const bowledRadio = renderer.root.find(
      node => node.props.accessibilityLabel === 'Bowled',
    );
    await ReactTestRenderer.act(async () => {
      bowledRadio.props.onPress();
    });

    expect(getText(renderer)).toContain('Wicket at Over End');
    expect(
      getText(renderer).some(t => t.includes('Aarav Shah b Kabir Ali')),
    ).toBe(true);

    const confirmBtn = renderer.root.find(
      node => node.props.title === 'Confirm Wicket',
    );
    await ReactTestRenderer.act(async () => {
      confirmBtn.props.onPress();
    });

    expect(onConfirm).toHaveBeenCalledWith({
      wicket: 'bowled',
      out: 1,
      fielder: undefined,
      incomingBatter: 3,
      nextBowler: 21,
      runs: 0,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('closes innings automatically on final wicket without asking for replacements', async () => {
    const onConfirm = jest.fn();
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <WicketSheet
          visible
          isFreeHit={false}
          currentBalls={10}
          totalBalls={60}
          currentWickets={9}
          maxWickets={10}
          currentRuns={80}
          target={0}
          striker={striker}
          partner={partner}
          currentBowler={bowler}
          availableBatters={[]}
          fieldingTeam={[bowler, fielder]}
          eligibleBowlers={eligibleBowlers}
          onClose={jest.fn()}
          onConfirm={onConfirm}
        />,
      );
    });

    const lbwRadio = renderer.root.find(
      node => node.props.accessibilityLabel === 'LBW',
    );
    await ReactTestRenderer.act(async () => {
      lbwRadio.props.onPress();
    });

    expect(
      getText(renderer).some(t =>
        t.includes('innings will close automatically'),
      ),
    ).toBe(true);

    const confirmBtn = renderer.root.find(
      node => node.props.title === 'Confirm Wicket & Close',
    );
    await ReactTestRenderer.act(async () => {
      confirmBtn.props.onPress();
    });

    expect(onConfirm).toHaveBeenCalledWith({
      wicket: 'lbw',
      out: 1,
      fielder: undefined,
      incomingBatter: undefined,
      nextBowler: undefined,
      runs: 0,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
