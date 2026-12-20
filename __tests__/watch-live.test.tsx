import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useCupDetailsQuery,
  useMatchSnapshotQuery,
} from '../src/hooks/useTournamentQueries';
import WatchLiveScreen from '../src/screens/viewer/watch-live';

jest.mock('../src/hooks/useLiveMatch', () => ({
  useLiveMatch: () => 'live',
}));

jest.mock('../src/hooks/useTournamentQueries', () => {
  const actual = jest.requireActual('../src/hooks/useTournamentQueries');
  return {
    ...actual,
    useCupDetailsQuery: jest.fn(),
    useMatchSnapshotQuery: jest.fn(),
  };
});

jest.mock('react-native-tab-view', () => {
  const MockReact = require('react');
  const { View, Text, Pressable } = require('react-native');
  return {
    TabBar: ({ navigationState, onIndexChange }: any) =>
      MockReact.createElement(
        View,
        null,
        navigationState.routes.map((route: any, i: number) =>
          MockReact.createElement(
            Pressable,
            { key: route.key, onPress: () => onIndexChange(i) },
            MockReact.createElement(Text, null, route.title),
          ),
        ),
      ),
    TabView: ({ navigationState, renderScene, onIndexChange }: any) =>
      MockReact.createElement(
        View,
        null,
        MockReact.createElement(
          View,
          null,
          navigationState.routes.map((route: any, i: number) =>
            MockReact.createElement(
              Pressable,
              {
                key: route.key,
                accessibilityLabel: `watch-tab-${route.key}`,
                onPress: () => onIndexChange(i),
              },
              MockReact.createElement(Text, null, route.title),
            ),
          ),
        ),
        renderScene({ route: navigationState.routes[navigationState.index] }),
      ),
  };
});

function getAllText(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAll(node => String(node.type) === 'Text')
    .map(n =>
      Array.isArray(n.props.children)
        ? n.props.children.join('')
        : String(n.props.children ?? ''),
    );
}

describe('WatchLiveScreen', () => {
  const mockedCup = useCupDetailsQuery as jest.MockedFunction<
    typeof useCupDetailsQuery
  >;
  const mockedMatch = useMatchSnapshotQuery as jest.MockedFunction<
    typeof useMatchSnapshotQuery
  >;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedCup.mockReturnValue({
      data: {
        id: 10,
        name: 'Marina Cup',
        venue: 'Marine Lines',
        logo: null,
        size: 4,
        overs: 10,
        format: 'top4',
        status: 'published',
        ballType: 'tennis',
        pointsPerWin: 2,
        teams: [
          { id: 1, cup: 10, icon: '', name: 'Harbour Tigers' },
          { id: 2, cup: 10, icon: '', name: 'Coast Kings' },
        ],
        players: [
          { id: 101, team: 1, name: 'Aarav Shah', role: 'captain' },
          { id: 102, team: 1, name: 'Dev Rao', role: 'vice' },
          { id: 201, team: 2, name: 'Kabir Ali', role: 'captain' },
        ],
        standings: [],
        fixtures: [],
        awards: null,
      },
      refetch: jest.fn(),
    } as any);
  });

  it('renders live batters, bowler, metrics strip, blocks unsafe video URLs, and switches tabs', async () => {
    mockedMatch.mockReturnValue({
      data: {
        id: 55,
        cup: 10,
        stage: 'league',
        a: 1,
        b: 2,
        time: null,
        venue: 'Marine Lines',
        video: 'https://evil.example/watch?v=12345678901',
        status: 'live',
        revision: 4,
        overlay: {
          team: 1,
          teamName: 'Harbour Tigers',
          runs: 48,
          wickets: 1,
          overs: '4.0',
          runRate: 12,
          requiredRate: null,
          event: null,
          triggers: [],
          freeHit: true,
          target: 0,
          superOver: false,
        },
        state: {
          innings: [
            {
              team: 1,
              field: 2,
              target: 0,
              superOver: false,
              started: true,
              runs: 48,
              balls: 24,
              wickets: 1,
              extras: 3,
              freeHit: true,
              striker: 101,
              partner: 102,
              bowler: 201,
              bat: {
                '101': { runs: 30, balls: 14, fours: 3, sixes: 2 },
                '102': { runs: 15, balls: 10, fours: 2, sixes: 0 },
              },
              bowl: {
                '201': { runs: 22, balls: 12, wickets: 1 },
              },
              recent: [
                {
                  total: 6,
                  batRuns: 6,
                  balls: 24,
                  overCompleted: 4,
                },
              ],
            },
          ],
        },
      },
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);

    const navigation = { goBack: jest.fn(), navigate: jest.fn() } as any;
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <WatchLiveScreen
            navigation={navigation}
            route={{ params: { matchId: 55, cupId: 10 } } as any}
          />
        </QueryClientProvider>,
      );
    });

    let texts = getAllText(renderer);
    expect(texts).toContain('Aarav Shah *');
    expect(texts).toContain('Kabir Ali');
    expect(texts).toContain('12.00');
    // Unsafe video URL must NOT render a YouTube link button or WebView
    expect(texts).not.toContain('YouTube Live');
    expect(
      renderer.root.findAll(n => n.props.testID === 'youtube-webview').length,
    ).toBe(0);

    // Switch to Commentary tab
    const commTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'watch-tab-commentary' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      commTab.props.onPress();
    });

    texts = getAllText(renderer);
    expect(texts.some(t => t.includes('SIX!'))).toBe(true);
    expect(texts.some(t => t.includes('END OF OVER 4'))).toBe(true);

    // Switch to Scorecard tab
    const scTab = renderer.root.find(
      node =>
        node.props.accessibilityLabel === 'watch-tab-scorecard' &&
        typeof node.props.onPress === 'function',
    );
    await ReactTestRenderer.act(async () => {
      scTab.props.onPress();
    });

    texts = getAllText(renderer);
    expect(texts.some(t => t.includes('2 overs done'))).toBe(true);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('embeds valid YouTube Live stream with bottom TV overlay and falls back on embed error', async () => {
    mockedMatch.mockReturnValue({
      data: {
        id: 56,
        cup: 10,
        stage: 'league',
        a: 1,
        b: 2,
        time: null,
        venue: 'Marine Lines',
        video: 'https://www.youtube.com/live/dQw4w9WgXcQ',
        status: 'live',
        revision: 7,
        overlay: {
          team: 1,
          teamName: 'Harbour Tigers',
          runs: 60,
          wickets: 1,
          overs: '5.0',
          runRate: 12,
          requiredRate: null,
          event: null,
          triggers: [{ type: 'SIX', runs: 6 }],
          freeHit: false,
          target: 80,
          superOver: false,
        },
        state: {
          innings: [
            {
              team: 1,
              field: 2,
              target: 80,
              superOver: false,
              started: true,
              runs: 60,
              balls: 30,
              wickets: 1,
              extras: 2,
              freeHit: false,
              striker: 101,
              partner: 102,
              bowler: 201,
              bat: {
                '101': { runs: 36, balls: 15, fours: 3, sixes: 3 },
                '102': { runs: 22, balls: 15, fours: 2, sixes: 0 },
              },
              bowl: {
                '201': { runs: 28, balls: 18, wickets: 1 },
              },
              recent: [],
            },
          ],
        },
      },
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as any);

    const navigation = { goBack: jest.fn(), navigate: jest.fn() } as any;
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let renderer!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <WatchLiveScreen
            navigation={navigation}
            route={{ params: { matchId: 56, cupId: 10 } } as any}
          />
        </QueryClientProvider>,
      );
    });

    const webView = renderer.root.find(
      n => n.props.testID === 'youtube-webview',
    );
    expect(webView.props.source.html).toContain(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    );
    let texts = getAllText(renderer);
    expect(texts).toContain('Aarav* 36(15)');
    expect(texts).toContain('Kabir 3.0-28-1');
    expect(texts).toContain('SIX!');

    // Simulate YouTube blocking inline embedding (error 150)
    await ReactTestRenderer.act(async () => {
      webView.props.onMessage({
        nativeEvent: { data: JSON.stringify({ type: 'YT_ERROR', code: 150 }) },
      });
    });

    texts = getAllText(renderer);
    expect(texts).toContain('Open in YouTube');
    expect(
      renderer.root.findAll(n => n.props.testID === 'youtube-webview').length,
    ).toBe(0);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
