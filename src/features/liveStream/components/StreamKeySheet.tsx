import React, { memo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Link2,
  Lock,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react-native';
import PrimaryButton from '../../../components/common/primary-button';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import { VIDEO_PRESETS } from '../constants';
import type { VideoPresetId } from '../types';

interface StreamKeySheetProps {
  visible: boolean;
  isLive?: boolean;
  hasSavedKey: boolean;
  maskedKey: string;
  keyError: string | null;
  savedWatchUrl?: string;
  watchUrlError?: string | null;
  presetId: VideoPresetId;
  onSelectPreset: (id: VideoPresetId) => void;
  onSaveKey: (rawKey: string) => Promise<boolean>;
  onClearKey: () => Promise<void>;
  onSaveWatchUrl?: (rawUrl: string) => Promise<boolean>;
  onClose: () => void;
}

/**
 * Landscape-safe secure setup sheet for YouTube RTMPS Stream Key
 * (`react-native-keychain`) and thermal-aware quality presets.
 */
export const StreamKeySheet = memo(
  ({
    visible,
    isLive = false,
    hasSavedKey,
    maskedKey,
    keyError,
    savedWatchUrl = '',
    watchUrlError = null,
    presetId,
    onSelectPreset,
    onSaveKey,
    onClearKey,
    onSaveWatchUrl,
    onClose,
  }: StreamKeySheetProps) => {
    const [draftKey, setDraftKey] = useState('');
    const [draftWatchUrl, setDraftWatchUrl] = useState(savedWatchUrl);
    const [revealInput, setRevealInput] = useState(false);
    const [saving, setSaving] = useState(false);

    React.useEffect(() => {
      if (visible) {
        setDraftWatchUrl(savedWatchUrl);
      }
    }, [savedWatchUrl, visible]);

    const handleSave = async () => {
      const nextKey = draftKey.trim();
      const nextWatch = draftWatchUrl.trim();
      const watchChanged =
        Boolean(onSaveWatchUrl) && nextWatch !== savedWatchUrl.trim();

      if (!nextKey && !watchChanged) {
        onClose();
        return;
      }

      setSaving(true);
      let ok = true;
      if (nextKey) {
        ok = await onSaveKey(nextKey);
      }
      if (ok && watchChanged && onSaveWatchUrl) {
        ok = await onSaveWatchUrl(nextWatch);
      }
      setSaving(false);

      if (ok) {
        setDraftKey('');
        setRevealInput(false);
        onClose();
      }
    };

    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        supportedOrientations={[
          'landscape-left',
          'landscape-right',
          'portrait',
        ]}
        onRequestClose={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.backdrop}
        >
          <View style={styles.sheet}>
            <View style={styles.header}>
              <View style={styles.titleRow}>
                <View style={styles.headerIconBadge}>
                  <Lock
                    size={scale(14)}
                    color={Colors.lime}
                    strokeWidth={2.4}
                  />
                </View>
                <View>
                  <Text style={styles.title}>YouTube Live Setup</Text>
                  <Text style={styles.subtitle}>
                    RTMPS TLS · Zero watermarks
                  </Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close setup"
                hitSlop={8}
                onPress={onClose}
                style={styles.closeBtn}
              >
                <X size={scale(15)} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.body}
            >
              <View style={styles.section}>
                <Text style={styles.label}>YouTube Stream Key</Text>
                <View style={styles.securityNote}>
                  <ShieldCheck size={scale(12)} color={Colors.success} />
                  <Text style={styles.hint}>
                    Get both from studio.youtube.com → Go Live → Stream. Key is
                    encrypted in Keystore / Keychain.
                  </Text>
                </View>

                {hasSavedKey && !draftKey ? (
                  <View style={styles.savedRow}>
                    <Text style={styles.savedText}>Saved: {maskedKey}</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Remove saved stream key"
                      onPress={onClearKey}
                      style={styles.clearBtn}
                    >
                      <Trash2 size={scale(13)} color={Colors.live} />
                      <Text style={styles.clearText}>Remove</Text>
                    </Pressable>
                  </View>
                ) : null}

                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    value={draftKey}
                    onChangeText={setDraftKey}
                    placeholder={
                      hasSavedKey
                        ? 'Paste new stream key to replace'
                        : 'xxxx-xxxx-xxxx-xxxx-xxxx'
                    }
                    placeholderTextColor={Colors.textMuted}
                    secureTextEntry={!revealInput}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="password"
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      revealInput ? 'Hide stream key' : 'Reveal stream key'
                    }
                    onPress={() => setRevealInput(v => !v)}
                    style={styles.eyeBtn}
                  >
                    {revealInput ? (
                      <EyeOff size={scale(15)} color={Colors.textSecondary} />
                    ) : (
                      <Eye size={scale(15)} color={Colors.textSecondary} />
                    )}
                  </Pressable>
                </View>

                {keyError ? (
                  <Text style={styles.errorText}>{keyError}</Text>
                ) : null}
              </View>

              {onSaveWatchUrl ? (
                <View style={styles.section}>
                  <Text style={styles.label}>
                    YouTube Watch Link (Optional · Add Later)
                  </Text>
                  <Text style={styles.hint}>
                    Paste the share link so viewers can watch inside InningsHQ.
                    Leave blank to add later.
                  </Text>
                  <View style={styles.inputRow}>
                    <Link2 size={scale(14)} color={Colors.textSecondary} />
                    <TextInput
                      testID="youtube-watch-url-input"
                      style={[styles.input, styles.watchInput]}
                      value={draftWatchUrl}
                      onChangeText={setDraftWatchUrl}
                      placeholder="https://youtube.com/live/..."
                      placeholderTextColor={Colors.textMuted}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                    />
                  </View>
                  {watchUrlError ? (
                    <Text style={styles.errorText}>{watchUrlError}</Text>
                  ) : null}
                </View>
              ) : null}

              <View style={styles.section}>
                <Text style={styles.label}>
                  Stream Quality (Hardware H.264)
                </Text>
                <View style={styles.presetRow}>
                  {(['720p30', '1080p30'] as const).map(id => {
                    const p = VIDEO_PRESETS[id];
                    const active = presetId === id;
                    return (
                      <Pressable
                        key={id}
                        disabled={isLive}
                        accessibilityRole="radio"
                        accessibilityState={{
                          checked: active,
                          disabled: isLive,
                        }}
                        onPress={() => onSelectPreset(id)}
                        style={[
                          styles.presetCard,
                          active && styles.presetCardActive,
                          isLive && styles.presetDisabled,
                        ]}
                      >
                        <View style={styles.presetTop}>
                          <Text
                            style={[
                              styles.presetTitle,
                              active && styles.presetTitleActive,
                            ]}
                          >
                            {p.label}
                          </Text>
                          <View
                            style={[
                              styles.presetBadge,
                              p.thermalWarning
                                ? styles.badgeHeat
                                : styles.badgeCool,
                            ]}
                          >
                            <Text
                              style={[
                                styles.presetBadgeText,
                                p.thermalWarning
                                  ? styles.badgeHeatText
                                  : styles.badgeCoolText,
                              ]}
                            >
                              {p.thermalWarning ? 'HEAT' : 'COOL'}
                            </Text>
                          </View>
                        </View>
                        <Text
                          style={[
                            styles.presetSub,
                            active && styles.presetSubActive,
                          ]}
                        >
                          {(p.videoBitrateBps / 1_000_000).toFixed(1)} Mbps ·
                          128k AAC · {p.keyframeIntervalSec}s GOP
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {VIDEO_PRESETS[presetId].thermalWarning ? (
                  <View style={styles.warnBox}>
                    <AlertTriangle size={scale(13)} color={Colors.warning} />
                    <Text style={styles.warnText}>
                      1080p@30fps uses more battery and heat on 2–3 hour outdoor
                      matches. 720p@30fps is recommended for stability.
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.actions}>
                <PrimaryButton
                  title="Cancel"
                  variant="outline"
                  onPress={onClose}
                  style={styles.flex}
                />
                <PrimaryButton
                  title={
                    draftKey.trim() ||
                    (onSaveWatchUrl &&
                      draftWatchUrl.trim() !== savedWatchUrl.trim())
                      ? 'Save'
                      : 'Done'
                  }
                  variant="lime"
                  loading={saving}
                  onPress={handleSave}
                  style={styles.flex}
                />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  },
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: scale(14),
  },
  sheet: {
    width: '100%',
    maxWidth: scale(490),
    maxHeight: '94%',
    backgroundColor: Colors.surface,
    borderRadius: scale(22),
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: scale(18),
    paddingVertical: scale(14),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: scale(10),
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    marginBottom: scale(10),
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  headerIconBadge: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(12),
    backgroundColor: Colors.indigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: scale(15),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: scale(10.5),
    fontWeight: '600',
    color: Colors.textMuted,
  },
  closeBtn: {
    width: scale(30),
    height: scale(30),
    borderRadius: scale(15),
    backgroundColor: Colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    gap: scale(12),
  },
  section: {
    gap: scale(6),
  },
  label: {
    fontSize: scale(11.5),
    fontWeight: '800',
    color: Colors.textPrimary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
  },
  hint: {
    fontSize: scale(10.5),
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(12),
    paddingVertical: scale(7),
    borderRadius: scale(10),
    backgroundColor: Colors.successSoft,
  },
  savedText: {
    fontSize: scale(11.5),
    fontWeight: '800',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  clearText: {
    fontSize: scale(11),
    fontWeight: '800',
    color: Colors.live,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    borderRadius: scale(12),
    paddingHorizontal: scale(10),
    backgroundColor: Colors.surfaceMuted,
  },
  input: {
    flex: 1,
    paddingVertical: scale(8.5),
    fontSize: scale(12.5),
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  watchInput: {
    paddingLeft: scale(8),
  },
  presetDisabled: {
    opacity: 0.55,
  },
  eyeBtn: {
    padding: scale(6),
  },
  errorText: {
    fontSize: scale(11),
    fontWeight: '700',
    color: Colors.live,
  },
  presetRow: {
    flexDirection: 'row',
    gap: scale(10),
  },
  presetCard: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: scale(14),
    padding: scale(10),
    backgroundColor: Colors.surfaceMuted,
    gap: scale(3),
  },
  presetCardActive: {
    backgroundColor: Colors.indigo,
    borderColor: Colors.indigo,
  },
  presetTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(6),
  },
  presetTitle: {
    fontSize: scale(12.5),
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  presetTitleActive: {
    color: Colors.lime,
  },
  presetBadge: {
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: 999,
  },
  badgeCool: {
    backgroundColor: Colors.successSoft,
  },
  badgeHeat: {
    backgroundColor: Colors.warningSoft,
  },
  presetBadgeText: {
    fontSize: scale(8.5),
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  badgeCoolText: {
    color: Colors.success,
  },
  badgeHeatText: {
    color: Colors.warning,
  },
  presetSub: {
    fontSize: scale(10),
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  presetSubActive: {
    color: Colors.whiteAlpha80,
  },
  warnBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    backgroundColor: Colors.warningSoft,
    borderRadius: scale(10),
    padding: scale(8.5),
  },
  warnText: {
    flex: 1,
    fontSize: scale(10.5),
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: scale(14.5),
  },
  actions: {
    flexDirection: 'row',
    gap: scale(10),
    marginTop: scale(2),
  },
  flex: {
    flex: 1,
  },
});

export default StreamKeySheet;
