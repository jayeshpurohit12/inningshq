import React, { memo, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { BattingLine, InningsState } from '../../../types/api';
import {
  calcEconomy,
  calcStrikeRate,
  formatOvers,
} from '../../../utils/cricket';
import TeamCrest from '../team-crest';

import styles from './styles';
import type { ScorecardViewProps } from './interfaces';

function formatDismissal(
  out: NonNullable<BattingLine['out']>,
  playerMap: Map<number, string>,
): string {
  if (out.kind === 'retiredOut') return 'retired out';
  const bowler = out.bowler
    ? playerMap.get(out.bowler) ?? `#${out.bowler}`
    : '';
  const fielder = out.fielder
    ? playerMap.get(out.fielder) ?? `#${out.fielder}`
    : undefined;
  switch (out.kind) {
    case 'caught':
      if (out.fielder && out.fielder === out.bowler) {
        return `c & b ${bowler}`;
      }
      return fielder ? `c ${fielder} b ${bowler}` : `c b ${bowler}`;
    case 'bowled':
      return `b ${bowler}`;
    case 'lbw':
      return `lbw b ${bowler}`;
    case 'stumped':
      return fielder ? `st ${fielder} b ${bowler}` : `st b ${bowler}`;
    case 'runOut':
      return fielder ? `run out (${fielder})` : 'run out';
    case 'hitWicket':
      return `hit wicket b ${bowler}`;
  }
}

function inningsLabel(inn: InningsState, idx: number): string {
  if (inn.superOver) return 'Super Over';
  return idx === 0 ? '1st Inn' : '2nd Inn';
}

export const ScorecardView = memo(
  ({
    innings,
    teams,
    players,
    matchOvers,
    isLive = false,
    defaultInningsIndex,
  }: ScorecardViewProps) => {
    const visibleInnings = useMemo(
      () =>
        innings.filter(
          inn =>
            inn.started ||
            inn.balls > 0 ||
            inn.runs > 0 ||
            Object.keys(inn.bat).length > 0,
        ),
      [innings],
    );

    const latestIdx = Math.max(visibleInnings.length - 1, 0);
    const [selectedIdx, setSelectedIdx] = useState(
      defaultInningsIndex ?? latestIdx,
    );

    useEffect(() => {
      if (selectedIdx >= visibleInnings.length) {
        setSelectedIdx(latestIdx);
      }
    }, [visibleInnings.length, selectedIdx, latestIdx]);

    const playerMap = useMemo(
      () => new Map(players.map(p => [p.id, p.name])),
      [players],
    );
    const teamMap = useMemo(() => new Map(teams.map(t => [t.id, t])), [teams]);

    const active = visibleInnings[selectedIdx] ?? visibleInnings[latestIdx];
    const isCurrentInnings =
      isLive && Boolean(active) && !active.closed && selectedIdx === latestIdx;

    const batTeam = active ? teamMap.get(active.team) : undefined;
    const totalOvers = active?.superOver ? 1 : matchOvers;
    const totalBalls = totalOvers * 6;
    const crr =
      active && active.balls > 0
        ? ((active.runs * 6) / active.balls).toFixed(2)
        : '0.00';
    const ballsLeft = active ? Math.max(totalBalls - active.balls, 0) : 0;
    const runsNeeded =
      active && active.target > 0
        ? Math.max(active.target - active.runs, 0)
        : 0;
    const rrr =
      active && active.target > 0 && !active.closed && ballsLeft > 0
        ? ((runsNeeded * 6) / ballsLeft).toFixed(2)
        : null;

    const battingRows = useMemo(() => {
      if (!active) return [];
      return Object.entries(active.bat).map(([pid, line]) => {
        const id = Number(pid);
        const isStriker = isCurrentInnings && active.striker === id;
        const isPartner = isCurrentInnings && active.partner === id;
        const dismissal = line.out
          ? formatDismissal(line.out, playerMap)
          : line.retiredHurt || line.retiredAbsent
          ? 'retired hurt'
          : isStriker
          ? 'batting *'
          : isPartner
          ? 'batting'
          : 'not out';
        return {
          id,
          name: playerMap.get(id) ?? `Player #${id}`,
          line,
          isStriker,
          isPartner,
          isOut: Boolean(line.out),
          dismissal,
          sr: calcStrikeRate(line.runs, line.balls),
        };
      });
    }, [active, isCurrentInnings, playerMap]);

    const yetToBat = useMemo(() => {
      if (!active) return [];
      return players.filter(
        p => p.team === active.team && !active.bat[String(p.id)],
      );
    }, [active, players]);

    const baseQuotaOvers = Math.floor(matchOvers / 5);
    const bonusQuotaOvers = matchOvers % 5;

    const bowlingRows = useMemo(() => {
      if (!active) return [];
      const entries = Object.entries(active.bowl);
      const bonusUsed = entries.filter(
        ([, b]) => b.balls > baseQuotaOvers * 6,
      ).length;

      return entries.map(([pid, line]) => {
        const id = Number(pid);
        const isBowlingNow = isCurrentInnings && active.bowler === id;
        const completedOvers = Math.floor(line.balls / 6);
        const maxOvers = active.superOver
          ? 1
          : line.balls > baseQuotaOvers * 6 || bonusUsed < bonusQuotaOvers
          ? Math.min(baseQuotaOvers + (bonusQuotaOvers > 0 ? 1 : 0), matchOvers)
          : baseQuotaOvers;
        const effectiveQuota = Math.max(maxOvers, 0);
        const quotaReached =
          effectiveQuota > 0 && line.balls >= effectiveQuota * 6;
        const progress =
          effectiveQuota > 0
            ? Math.min(line.balls / (effectiveQuota * 6), 1)
            : 0;

        return {
          id,
          name: playerMap.get(id) ?? `Bowler #${id}`,
          line,
          isBowlingNow,
          completedOvers,
          oversText: formatOvers(line.balls),
          econ: calcEconomy(line.runs, line.balls),
          effectiveQuota,
          quotaReached,
          progress,
        };
      });
    }, [
      active,
      isCurrentInnings,
      playerMap,
      baseQuotaOvers,
      bonusQuotaOvers,
      matchOvers,
    ]);

    const totalBowledBalls = useMemo(
      () => bowlingRows.reduce((sum, b) => sum + b.line.balls, 0),
      [bowlingRows],
    );

    if (!active) {
      return (
        <View style={styles.card}>
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Scorecard will appear once the first ball is bowled.
            </Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.root}>
        {/* Innings Switcher */}
        {visibleInnings.length > 1 ? (
          <View style={styles.innTabs}>
            {visibleInnings.map((inn, idx) => {
              const selected = idx === selectedIdx;
              const name = teamMap.get(inn.team)?.name ?? `Inn ${idx + 1}`;
              return (
                <Pressable
                  key={`${inn.team}-${idx}`}
                  accessibilityRole="tab"
                  accessibilityLabel={`${inningsLabel(inn, idx)} ${name}`}
                  accessibilityState={{ selected }}
                  onPress={() => setSelectedIdx(idx)}
                  style={[styles.innTab, selected && styles.innTabActive]}
                >
                  <Text
                    style={[
                      styles.innTabTitle,
                      selected && styles.innTabTitleActive,
                    ]}
                    numberOfLines={1}
                  >
                    {inningsLabel(inn, idx)} · {name}
                  </Text>
                  <Text
                    style={[
                      styles.innTabSub,
                      selected && styles.innTabSubActive,
                    ]}
                  >
                    {inn.runs}/{inn.wickets} ({formatOvers(inn.balls)} ov)
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {/* Innings Summary Banner */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <TeamCrest
              name={batTeam?.name ?? 'BAT'}
              size={38}
              seed={batTeam?.id ?? 1}
              imageUri={batTeam?.icon}
            />
            <View style={styles.summaryText}>
              <Text style={styles.summaryTeam} numberOfLines={1}>
                {batTeam?.name ?? 'Batting Team'}
              </Text>
              <Text style={styles.summaryMeta}>
                {inningsLabel(active, selectedIdx)}
                {active.closed
                  ? ' · Completed'
                  : isCurrentInnings
                  ? ' · In progress'
                  : ''}
              </Text>
            </View>
            <View style={styles.summaryScoreCol}>
              <Text style={styles.summaryScore}>
                {active.runs}/{active.wickets}
              </Text>
              <Text style={styles.summaryOvers}>
                {formatOvers(active.balls)} / {totalOvers} ov
              </Text>
            </View>
          </View>

          <View style={styles.summaryMetrics}>
            <Text style={styles.summaryMetricText}>CRR {crr}</Text>
            <Text style={styles.summaryMetricText}>Extras {active.extras}</Text>
            {active.target > 0 ? (
              <Text
                style={[styles.summaryMetricText, styles.summaryMetricAccent]}
              >
                Target {active.target}
                {rrr ? ` · RRR ${rrr}` : ''}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Batting Scorecard */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Batting</Text>
            <Text style={styles.cardMeta}>
              {battingRows.length}{' '}
              {battingRows.length === 1 ? 'batter' : 'batters'}
            </Text>
          </View>

          <View style={styles.tableHeader}>
            <Text style={styles.thName}>Batter</Text>
            <Text style={styles.thNum}>R</Text>
            <Text style={styles.thNum}>B</Text>
            <Text style={styles.thNum}>4s</Text>
            <Text style={styles.thNum}>6s</Text>
            <Text style={styles.thWideNum}>SR</Text>
          </View>

          {battingRows.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No batters recorded yet.</Text>
            </View>
          ) : (
            battingRows.map((b, idx) => (
              <View
                key={b.id}
                style={[
                  styles.row,
                  b.isStriker && styles.rowActive,
                  idx === battingRows.length - 1 && styles.rowLast,
                ]}
              >
                <View style={styles.nameCol}>
                  <View style={styles.nameRow}>
                    {b.isStriker ? <View style={styles.activeDot} /> : null}
                    <Text
                      style={[
                        styles.playerName,
                        b.isOut && styles.playerNameOut,
                      ]}
                      numberOfLines={1}
                    >
                      {b.name}
                      {b.isStriker ? ' *' : ''}
                    </Text>
                  </View>
                  <Text
                    style={[styles.subLine, !b.isOut && styles.notOutText]}
                    numberOfLines={1}
                  >
                    {b.dismissal}
                  </Text>
                </View>
                <Text style={[styles.tdNum, styles.tdBold]}>{b.line.runs}</Text>
                <Text style={styles.tdNum}>{b.line.balls}</Text>
                <Text style={styles.tdNum}>{b.line.fours}</Text>
                <Text style={styles.tdNum}>{b.line.sixes}</Text>
                <Text style={styles.tdWideNum}>{b.sr}</Text>
              </View>
            ))
          )}

          <View style={styles.footerRow}>
            <Text style={styles.footerLabel}>Extras</Text>
            <Text style={styles.footerValue}>{active.extras}</Text>
          </View>
          <View style={[styles.footerRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.footerValue}>
              {active.runs}/{active.wickets} ({formatOvers(active.balls)} ov ·
              RR {crr})
            </Text>
          </View>

          {yetToBat.length > 0 ? (
            <View style={styles.yetToBatWrap}>
              <Text style={styles.yetToBatTitle}>Yet to bat</Text>
              <View style={styles.chipsRow}>
                {yetToBat.map(p => (
                  <View key={p.id} style={styles.chip}>
                    <Text style={styles.chipText}>{p.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>

        {/* Bowling Scorecard */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Bowling</Text>
            <Text style={styles.cardMeta}>
              {bowlingRows.length}{' '}
              {bowlingRows.length === 1 ? 'bowler' : 'bowlers'} ·{' '}
              {formatOvers(totalBowledBalls)} ov
            </Text>
          </View>

          <View style={styles.tableHeader}>
            <Text style={styles.thName}>Bowler</Text>
            <Text style={styles.thWideNum}>O</Text>
            <Text style={styles.thNum}>R</Text>
            <Text style={styles.thNum}>W</Text>
            <Text style={styles.thWideNum}>Econ</Text>
          </View>

          {bowlingRows.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No bowlers recorded yet.</Text>
            </View>
          ) : (
            bowlingRows.map((bw, idx) => (
              <View
                key={bw.id}
                style={[
                  styles.row,
                  bw.isBowlingNow && styles.rowBowlerActive,
                  idx === bowlingRows.length - 1 && styles.rowLast,
                ]}
              >
                <View style={styles.nameCol}>
                  <View style={styles.nameRow}>
                    {bw.isBowlingNow ? <View style={styles.bowlerDot} /> : null}
                    <Text style={styles.playerName} numberOfLines={1}>
                      {bw.name}
                    </Text>
                  </View>
                  <View style={styles.bowlerMetaRow}>
                    <Text
                      style={[
                        styles.subLine,
                        bw.quotaReached && styles.quotaDoneText,
                      ]}
                    >
                      {bw.isBowlingNow ? 'Bowling · ' : ''}
                      {bw.completedOvers}{' '}
                      {bw.completedOvers === 1 ? 'over' : 'overs'} done
                      {bw.quotaReached ? ' (Max)' : ''}
                    </Text>
                    {bw.effectiveQuota > 0 ? (
                      <View style={styles.quotaTrack}>
                        <View
                          style={[
                            styles.quotaFill,
                            bw.quotaReached && styles.quotaFillDone,
                            { width: `${Math.round(bw.progress * 100)}%` },
                          ]}
                        />
                      </View>
                    ) : null}
                  </View>
                </View>
                <Text style={[styles.tdWideNum, styles.tdBold]}>
                  {bw.oversText}
                </Text>
                <Text style={styles.tdNum}>{bw.line.runs}</Text>
                <Text
                  style={[styles.tdNum, bw.line.wickets > 0 && styles.tdWicket]}
                >
                  {bw.line.wickets}
                </Text>
                <Text style={styles.tdWideNum}>{bw.econ}</Text>
              </View>
            ))
          )}
        </View>
      </View>
    );
  },
);

export default ScorecardView;
