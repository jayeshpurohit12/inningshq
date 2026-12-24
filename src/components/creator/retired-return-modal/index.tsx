import React, { memo } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { HeartPulse } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import PrimaryButton from '../../common/primary-button';

import styles from './styles';
import type { RetiredReturnModalProps } from './interfaces';

export const RetiredReturnModal = memo(
  ({
    visible,
    wickets,
    retiredBatters,
    batStats,
    onReturn,
    onEndInnings,
    onDismiss,
  }: RetiredReturnModalProps) => {
    const single = retiredBatters.length === 1 ? retiredBatters[0] : null;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onDismiss}
      >
        <Pressable style={styles.backdrop} onPress={onDismiss}>
          <Pressable style={styles.card} onPress={() => {}}>
            <View style={styles.iconBox}>
              <HeartPulse
                size={scale(22)}
                color={Colors.warning}
                strokeWidth={2.3}
              />
            </View>

            <View style={styles.header}>
              <Text style={styles.eyebrow}>{wickets} Wickets Down</Text>
              <Text style={styles.title}>
                {single
                  ? `Will ${single.name} return to bat?`
                  : 'Retired hurt batter available'}
              </Text>
              <Text style={styles.body}>
                No new batters are left. Choose whether the retired-hurt batter
                will resume batting or end the innings now.
              </Text>
            </View>

            {single ? (
              <View style={styles.actions}>
                <PrimaryButton
                  title={`Yes, bring ${single.name} back`}
                  variant="lime"
                  onPress={() => onReturn(single.id)}
                />
                <PrimaryButton
                  title="No, End Innings"
                  variant="danger"
                  onPress={onEndInnings}
                />
              </View>
            ) : (
              <>
                <View style={styles.playerList}>
                  {retiredBatters.map(player => {
                    const line = batStats[String(player.id)];
                    return (
                      <Pressable
                        key={player.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Bring ${player.name} back`}
                        onPress={() => onReturn(player.id)}
                        style={({ pressed }) => [
                          styles.playerCard,
                          pressed && styles.playerCardPressed,
                        ]}
                      >
                        <View style={styles.playerInfo}>
                          <Text style={styles.playerName} numberOfLines={1}>
                            {player.name}
                          </Text>
                          <Text style={styles.playerStat}>
                            {line
                              ? `Retired hurt · ${line.runs} (${line.balls})`
                              : 'Retired hurt'}
                          </Text>
                        </View>
                        <View style={styles.yesBadge}>
                          <Text style={styles.yesBadgeText}>Return</Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
                <PrimaryButton
                  title="No, End Innings"
                  variant="danger"
                  onPress={onEndInnings}
                />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    );
  },
);

export default RetiredReturnModal;
