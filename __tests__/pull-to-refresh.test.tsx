import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { usePullToRefresh } from '../src/hooks/usePullToRefresh';

let latest: ReturnType<typeof usePullToRefresh>;
const Probe: React.FC<{
  task: () => Array<Promise<unknown>> | Promise<unknown>;
  maxMs?: number;
}> = ({ task, maxMs }) => {
  latest = usePullToRefresh(task, maxMs);
  return null;
};

describe('usePullToRefresh', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('waits for all refetch promises (including rejections) and resets refreshing cleanly', async () => {
    let resolveA!: () => void;
    let rejectB!: (err: Error) => void;
    const task = jest.fn(() => [
      new Promise<void>(r => {
        resolveA = r;
      }),
      new Promise<void>((_, r) => {
        rejectB = r;
      }),
    ]);

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Probe task={task} />);
    });
    expect(latest.refreshing).toBe(false);

    let pending!: Promise<void>;
    await ReactTestRenderer.act(async () => {
      pending = latest.onRefresh();
    });
    expect(latest.refreshing).toBe(true);

    // Double-pull while in flight must not invoke task twice
    await ReactTestRenderer.act(async () => {
      latest.onRefresh();
    });
    expect(task).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      resolveA();
      rejectB(new Error('network error'));
      await pending;
    });
    expect(latest.refreshing).toBe(false);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('force-stops refreshing after safety timeout if a query hangs', async () => {
    const task = () => [new Promise<void>(() => {})];
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Probe task={task} maxMs={500} />);
    });

    let pending!: Promise<void>;
    await ReactTestRenderer.act(async () => {
      pending = latest.onRefresh();
    });
    expect(latest.refreshing).toBe(true);

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(500);
      await pending;
    });
    expect(latest.refreshing).toBe(false);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('clears pending timeout safely on unmount with zero post-unmount updates', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const task = () => [new Promise<void>(() => {})];
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Probe task={task} maxMs={5000} />);
    });

    await ReactTestRenderer.act(async () => {
      latest.onRefresh();
    });
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
      jest.advanceTimersByTime(6000);
    });

    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
