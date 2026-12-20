import React, { memo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Trophy } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';

import styles from './styles';
import type { BracketPreviewProps } from './interfaces';

interface BracketSpec {
  badge: string;
  leftLabel: string;
  topSeedA: string;
  topSeedB?: string;
  topTag?: string;
  topIsBye?: boolean;
  bottomSeedA: string;
  bottomSeedB?: string;
  bottomIsCustom?: boolean;
}

const BRACKET_SPECS: Record<BracketPreviewProps['format'], BracketSpec> = {
  top4: {
    badge: '4 Qualify',
    leftLabel: 'SEMI-FINALS',
    topSeedA: '#1',
    topSeedB: '#3',
    bottomSeedA: '#2',
    bottomSeedB: '#4',
  },
  top3: {
    badge: '3 Qualify',
    leftLabel: 'KNOCKOUT',
    topSeedA: '#1',
    topTag: 'BYE',
    topIsBye: true,
    bottomSeedA: '#2',
    bottomSeedB: '#3',
  },
  standard: {
    badge: '4 Qualify',
    leftLabel: 'SEMI-FINALS',
    topSeedA: '#1',
    topSeedB: '#4',
    bottomSeedA: '#2',
    bottomSeedB: '#3',
  },
  custom: {
    badge: 'Flexible',
    leftLabel: 'PAIRINGS',
    topSeedA: 'Pick A',
    topTag: 'FLEX',
    bottomSeedA: 'Pick B',
    bottomIsCustom: true,
  },
};

export const BracketPreview = memo(({ format }: BracketPreviewProps) => {
  const spec = BRACKET_SPECS[format];
  const isDashed = Boolean(spec.bottomIsCustom);
  const topStroke = spec.topIsBye ? Colors.lime : Colors.whiteAlpha60;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>BRACKET PREVIEW</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{spec.badge}</Text>
        </View>
      </View>

      <View style={styles.colLabelsRow}>
        <Text style={styles.colLabelLeft}>{spec.leftLabel}</Text>
        <Text style={styles.colLabelRight}>FINAL</Text>
      </View>

      <View style={styles.grid}>
        {/* Left Knockout Column */}
        <View style={styles.leftCol}>
          <View
            style={[
              styles.matchCard,
              spec.topIsBye && styles.matchCardBye,
              isDashed && styles.matchCardCustom,
            ]}
          >
            <View style={styles.seedRow}>
              <View
                style={[styles.seedPill, spec.topIsBye && styles.seedPillLime]}
              >
                <Text
                  style={[
                    styles.seedText,
                    spec.topIsBye && styles.seedTextDark,
                  ]}
                >
                  {spec.topSeedA}
                </Text>
              </View>
              {spec.topSeedB ? (
                <>
                  <Text style={styles.vsText}>vs</Text>
                  <View style={styles.seedPill}>
                    <Text style={styles.seedText}>{spec.topSeedB}</Text>
                  </View>
                </>
              ) : (
                <Text
                  style={[styles.tagText, spec.topIsBye && styles.tagTextLime]}
                >
                  {spec.topTag}
                </Text>
              )}
            </View>
          </View>

          <View style={[styles.matchCard, isDashed && styles.matchCardCustom]}>
            <View style={styles.seedRow}>
              <View style={styles.seedPill}>
                <Text style={styles.seedText}>{spec.bottomSeedA}</Text>
              </View>
              {spec.bottomSeedB ? (
                <>
                  <Text style={styles.vsText}>vs</Text>
                  <View style={styles.seedPill}>
                    <Text style={styles.seedText}>{spec.bottomSeedB}</Text>
                  </View>
                </>
              ) : (
                <Text style={styles.tagText}>FLEX</Text>
              )}
            </View>
          </View>
        </View>

        {/* Crisp SVG Bracket Connectors */}
        <View style={styles.connectorWrap}>
          <Svg
            width={scale(36)}
            height={verticalScale(106)}
            viewBox="0 0 36 106"
          >
            <Path
              d="M0 22 H16 Q20 22 20 26 V49 Q20 53 24 53 H36"
              fill="none"
              stroke={topStroke}
              strokeWidth={1.8}
              strokeDasharray={isDashed ? '3 3' : undefined}
            />
            <Path
              d="M0 84 H16 Q20 84 20 80 V57 Q20 53 24 53 H36"
              fill="none"
              stroke={Colors.whiteAlpha60}
              strokeWidth={1.8}
              strokeDasharray={isDashed ? '3 3' : undefined}
            />
          </Svg>
        </View>

        {/* Final Trophy Node */}
        <View style={styles.rightCol}>
          <View style={styles.finalCard}>
            <View style={styles.trophyCircle}>
              <Trophy
                size={scale(18)}
                color={Colors.textOnLime}
                strokeWidth={2.4}
              />
            </View>
            <Text style={styles.finalTitle}>Final</Text>
            <Text style={styles.finalSub}>Champion</Text>
          </View>
        </View>
      </View>
    </View>
  );
});

export default BracketPreview;
