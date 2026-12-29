import React, { memo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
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
import PrimaryButton from '../../../../components/common/primary-button';
import Colors from '../../../../constants/Colors';
import { scale } from '../../../../constants/Layout';
import { VIDEO_PRESETS } from '../../constants';

import type { StreamKeySheetProps } from './interfaces';
import styles from './styles';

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

export default StreamKeySheet;
