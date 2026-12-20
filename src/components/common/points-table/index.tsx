import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { formatNrr } from '../../../utils/cricket';
import TeamCrest from '../team-crest';

import styles from './styles';
import type { PointsTableProps, PointsTableRowProps } from './interfaces';

const PointsTableRow = memo(
  ({ rank, row, icon, isMyTeam, isLast }: PointsTableRowProps) => {
    const isFinal = row.qualification === 'clinched_final';
    const isQual = isFinal || row.qualification === 'qualified';

    return (
      <View
        style={[
          styles.tblRow,
          isQual && styles.tblRowQual,
          isMyTeam && styles.tblRowMine,
          isLast && styles.tblRowLast,
        ]}
      >
        <Text style={[styles.tdRank, isQual && styles.tdRankQual]}>{rank}</Text>
        <View style={styles.teamCell}>
          <TeamCrest name={row.name} size={24} seed={row.id} imageUri={icon} />
          <Text style={styles.tdTeam} numberOfLines={1}>
            {row.name}
          </Text>
          {isQual ? (
            <View style={styles.qualBadge}>
              <Text style={styles.qualBadgeText}>{isFinal ? 'F' : 'Q'}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.tdNum}>{row.played}</Text>
        <Text style={styles.tdNum}>{row.won}</Text>
        <Text style={styles.tdNum}>{row.lost}</Text>
        <View style={styles.tdPtsWrap}>
          <Text style={styles.tdPts}>{row.points}</Text>
        </View>
        <Text style={[styles.tdNrr, row.nrr < 0 && styles.tdNrrNeg]}>
          {formatNrr(row.nrr)}
        </Text>
      </View>
    );
  },
);

export const PointsTable = memo(
  ({
    rows,
    teamMap,
    myTeamIds,
    metaLabel,
    emptyTitle = 'No teams registered yet',
    emptySubtitle = 'Standings appear once teams are added to the tournament.',
    emptyActionLabel,
    onEmptyAction,
  }: PointsTableProps) => (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Points Table</Text>
        <Text style={styles.meta}>
          {metaLabel ??
            `${rows.length} ${rows.length === 1 ? 'team' : 'teams'}`}
        </Text>
      </View>

      {rows.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>{emptyTitle}</Text>
          <Text style={styles.emptyText}>{emptySubtitle}</Text>
          {emptyActionLabel && onEmptyAction ? (
            <Pressable onPress={onEmptyAction} style={styles.actionBtn}>
              <Text style={styles.actionBtnText}>{emptyActionLabel}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <>
          <View style={styles.tblHeader}>
            <Text style={styles.thRank}>#</Text>
            <Text style={styles.thTeam}>Team</Text>
            <Text style={styles.thNum}>P</Text>
            <Text style={styles.thNum}>W</Text>
            <Text style={styles.thNum}>L</Text>
            <Text style={styles.thPts}>Pts</Text>
            <Text style={styles.thNrr}>NRR</Text>
          </View>
          {rows.map((row, idx) => (
            <PointsTableRow
              key={row.id}
              rank={idx + 1}
              row={row}
              icon={teamMap.get(row.id)?.icon}
              isMyTeam={Boolean(myTeamIds?.has(row.id))}
              isLast={idx === rows.length - 1}
            />
          ))}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={styles.qualBadge}>
                <Text style={styles.qualBadgeText}>F</Text>
              </View>
              <Text style={styles.legendText}>Direct Final</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={styles.qualBadge}>
                <Text style={styles.qualBadgeText}>Q</Text>
              </View>
              <Text style={styles.legendText}>Qualified</Text>
            </View>
          </View>
        </>
      )}
    </View>
  ),
);

export default PointsTable;
