import React, { memo, useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertCircle, Check, X } from 'lucide-react-native';
import PrimaryButton from '../../common/primary-button';
import PlayerPickerRow from '../player-picker-row';
import SelectModal from '../../common/select-modal';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import {
  BALL_OPTIONS,
  OVERS_OPTIONS,
  PLAYOFF_FORMAT_OPTIONS,
  POINTS_OPTIONS,
  SIZE_OPTIONS,
} from '../../../constants/Tournament';
import type { BallType, Cup, PlayoffFormat } from '../../../types/api';
import { getErrorMessage } from '../../../utils/error';

export interface EditTournamentPayload {
  name: string;
  venue: string;
  overs: number;
  size: number;
  ballType: BallType;
  pointsPerWin: number;
  format: PlayoffFormat;
}

export interface EditTournamentModalProps {
  visible: boolean;
  cup: Cup;
  hasTeams: boolean;
  onSave: (payload: EditTournamentPayload) => Promise<void>;
  onClose: () => void;
}

type ActivePicker = null | 'overs' | 'size' | 'ball' | 'points' | 'format';

/**
 * Editable tournament settings sheet shown while NO match has started.
 * Reuses the app's SelectModal & PlayerPickerRow so rules stay consistent
 * with CreateTournamentScreen with zero duplicated option lists.
 */
export const EditTournamentModal: React.FC<EditTournamentModalProps> = memo(
  ({ visible, cup, hasTeams, onSave, onClose }) => {
    const insets = useSafeAreaInsets();
    const [name, setName] = useState(cup.name);
    const [venue, setVenue] = useState(cup.venue);
    const [overs, setOvers] = useState(cup.overs);
    const [size, setSize] = useState(cup.size);
    const [ballType, setBallType] = useState<BallType>(cup.ballType);
    const [pointsPerWin, setPointsPerWin] = useState(cup.pointsPerWin);
    const [format, setFormat] = useState<PlayoffFormat>(cup.format);
    const [picker, setPicker] = useState<ActivePicker>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      if (!visible) return;
      setName(cup.name);
      setVenue(cup.venue);
      setOvers(cup.overs);
      setSize(cup.size);
      setBallType(cup.ballType);
      setPointsPerWin(cup.pointsPerWin);
      setFormat(cup.format);
      setError(null);
      setPicker(null);
    }, [visible, cup]);

    const sizeChanged = size !== cup.size;
    const bowlerMin = Math.min(5, overs);
    const needsMorePlayersForOvers = size < bowlerMin;

    const handleSave = useCallback(async () => {
      const cleanName = name.trim();
      const cleanVenue = venue.trim();
      if (cleanName.length < 2) {
        setError('Enter a valid tournament name (at least 2 characters).');
        return;
      }
      if (cleanVenue.length < 2) {
        setError('Enter a valid city / ground (at least 2 characters).');
        return;
      }
      if (needsMorePlayersForOvers) {
        setError(
          `Squad size must be at least ${bowlerMin} players for ${overs} overs.`,
        );
        return;
      }

      setSaving(true);
      setError(null);
      try {
        await onSave({
          name: cleanName,
          venue: cleanVenue,
          overs,
          size,
          ballType,
          pointsPerWin,
          format,
        });
        onClose();
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setSaving(false);
      }
    }, [
      ballType,
      bowlerMin,
      format,
      name,
      needsMorePlayersForOvers,
      onClose,
      onSave,
      overs,
      pointsPerWin,
      size,
      venue,
    ]);

    const formatLabel =
      PLAYOFF_FORMAT_OPTIONS.find(o => o.value === format)?.label ?? format;

    return (
      <Modal
        visible={visible}
        animationType="slide"
        transparent
        statusBarTranslucent
        onRequestClose={onClose}
      >
        <View style={styles.backdrop}>
          <View
            style={[
              styles.sheet,
              {
                paddingBottom: Math.max(
                  insets.bottom + verticalScale(12),
                  verticalScale(18),
                ),
              },
            ]}
          >
            <View style={styles.handle} />
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={styles.title}>Edit Tournament</Text>
                <Text style={styles.subtitle}>
                  Editable until the first match starts
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close edit tournament"
                hitSlop={10}
                onPress={onClose}
                style={styles.closeBtn}
              >
                <X size={scale(18)} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.body}
            >
              <View style={styles.field}>
                <Text style={styles.label}>Tournament Name</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter tournament name"
                  placeholderTextColor={Colors.textMuted}
                  maxLength={100}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Venue / Ground</Text>
                <TextInput
                  style={styles.input}
                  value={venue}
                  onChangeText={setVenue}
                  placeholder="City / ground name"
                  placeholderTextColor={Colors.textMuted}
                  maxLength={100}
                />
              </View>

              <View style={styles.twoCol}>
                <View style={styles.half}>
                  <PlayerPickerRow
                    label="Overs / Innings"
                    value={`${overs} ${overs === 1 ? 'over' : 'overs'}`}
                    onPress={() => setPicker('overs')}
                  />
                </View>
                <View style={styles.half}>
                  <PlayerPickerRow
                    label="Players / Team"
                    value={`${size} players`}
                    onPress={() => setPicker('size')}
                  />
                </View>
              </View>

              <View style={styles.twoCol}>
                <View style={styles.half}>
                  <PlayerPickerRow
                    label="Ball Type"
                    value={ballType === 'leather' ? 'Leather' : 'Tennis'}
                    onPress={() => setPicker('ball')}
                  />
                </View>
                <View style={styles.half}>
                  <PlayerPickerRow
                    label="Points / Win"
                    value={`${pointsPerWin} pts`}
                    onPress={() => setPicker('points')}
                  />
                </View>
              </View>

              <PlayerPickerRow
                label="Playoff Format"
                value={formatLabel}
                onPress={() => setPicker('format')}
              />

              {sizeChanged && hasTeams ? (
                <View style={styles.infoBox}>
                  <Check
                    size={scale(14)}
                    color={Colors.indigo}
                    strokeWidth={2.5}
                  />
                  <Text style={styles.infoText}>
                    Every team must have exactly {size} players before starting
                    a match. Update existing team squads after saving.
                  </Text>
                </View>
              ) : null}

              {error ? (
                <View style={styles.errorBox}>
                  <AlertCircle
                    size={scale(14)}
                    color={Colors.live}
                    strokeWidth={2.3}
                  />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.footer}>
              <PrimaryButton
                title="Save Changes"
                variant="lime"
                loading={saving}
                onPress={handleSave}
              />
            </View>
          </View>
        </View>

        <SelectModal
          visible={picker === 'overs'}
          title="Overs per innings"
          options={OVERS_OPTIONS}
          selectedValue={overs}
          onSelect={v => setOvers(v)}
          onClose={() => setPicker(null)}
        />
        <SelectModal
          visible={picker === 'size'}
          title="Players per team"
          options={SIZE_OPTIONS}
          selectedValue={size}
          onSelect={v => setSize(v)}
          onClose={() => setPicker(null)}
        />
        <SelectModal
          visible={picker === 'ball'}
          title="Ball type"
          options={BALL_OPTIONS}
          selectedValue={ballType}
          onSelect={v => setBallType(v)}
          onClose={() => setPicker(null)}
        />
        <SelectModal
          visible={picker === 'points'}
          title="Points per win"
          options={POINTS_OPTIONS}
          selectedValue={pointsPerWin}
          onSelect={v => setPointsPerWin(v)}
          onClose={() => setPicker(null)}
        />
        <SelectModal
          visible={picker === 'format'}
          title="Playoff format"
          options={PLAYOFF_FORMAT_OPTIONS}
          selectedValue={format}
          onSelect={v => setFormat(v)}
          onClose={() => setPicker(null)}
        />
      </Modal>
    );
  },
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 7, 26, 0.56)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: Colors.surface,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    paddingHorizontal: scale(18),
    paddingTop: verticalScale(10),
  },
  handle: {
    width: scale(38),
    height: 4,
    borderRadius: 999,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: verticalScale(12),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(14),
  },
  headerText: {
    flex: 1,
    paddingRight: scale(12),
  },
  title: {
    fontSize: scale(18),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: scale(12),
    fontWeight: '500',
    color: Colors.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: verticalScale(12),
    paddingBottom: verticalScale(12),
  },
  field: {
    gap: verticalScale(5),
  },
  label: {
    fontSize: scale(12),
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  input: {
    height: verticalScale(46),
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: scale(13),
    fontSize: scale(14),
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  twoCol: {
    flexDirection: 'row',
    gap: scale(10),
  },
  half: {
    flex: 1,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(8),
    padding: scale(11),
    borderRadius: scale(12),
    backgroundColor: Colors.indigoTint,
  },
  infoText: {
    flex: 1,
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.indigo,
    lineHeight: scale(17),
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: scale(8),
    padding: scale(11),
    borderRadius: scale(12),
    backgroundColor: Colors.liveSoft,
  },
  errorText: {
    flex: 1,
    fontSize: scale(12),
    fontWeight: '600',
    color: Colors.live,
    lineHeight: scale(17),
  },
  footer: {
    paddingTop: verticalScale(8),
  },
});

export default EditTournamentModal;
