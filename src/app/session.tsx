/**
 * The session, full screen with no tab bar (Figma: "thinking screen" and
 * "writing screen").
 *
 * 1. Thinking: the question, big and steady, with a quiet timer under it.
 *    The screen stays on, so the timer is there when they glance at it.
 * 2. Time's up: a soft piano chord and a gentle vibration. The question
 *    glides down, and "Now, write." appears with how to finish.
 * 3. Photo: the camera, then a look at the photo before saving.
 *
 * The question glides in from the Practice screen when the session opens,
 * and glides to its new place when thinking ends: it's the same thought
 * following you through.
 *
 * The X asks before stopping, since the thinking time would be lost.
 */
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Countdown } from '@/components/countdown';
import { PageCamera } from '@/components/page-camera';
import { PaperBackground } from '@/components/paper-background';
import { ReminderOffer } from '@/components/reminder-offer';
import { Card } from '@/components/ui/card';
import { CameraIcon, CloseIcon } from '@/components/ui/icons';
import { PillButton, TextButton } from '@/components/ui/pill-button';
import { BodyText, Headline, QuestionText } from '@/components/ui/text';
import { discardTempPhoto } from '@/data/photos';
import type { ReminderTime } from '@/data/settings';
import { describeThinkingDoneAlert } from '@/lib/notifications';
import { questionStartPosition } from '@/logic/question-handoff';
import { usePractice } from '@/logic/use-practice';
import { brand, layout } from '@/theme/tokens';

/** How the question moves: a calm spring, no bounce. */
const GLIDE = { duration: 900, dampingRatio: 1 } as const;
const QUESTION_MOVE = LinearTransition.springify(GLIDE.duration).dampingRatio(1);
const APPEAR = FadeIn.duration(500).delay(250);
const DISAPPEAR = FadeOut.duration(250);
const KEEP_AWAKE_TAG = 'thinking';

export default function SessionScreen() {
  const insets = useSafeAreaInsets();
  const { loading, active, stage, actions } = usePractice();
  const [capturing, setCapturing] = useState(false);
  const [tempPhoto, setTempPhoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Set once we're on our way out, so the screen doesn't also redirect.
  const [leaving, setLeaving] = useState(false);
  const [reminderOffer, setReminderOffer] = useState<ReminderTime | null>(null);

  const thinking = stage?.stage === 'thinking';
  useTimeUpMoment(thinking);
  useKeepAwakeWhile(thinking);

  function resetCapture() {
    if (tempPhoto) discardTempPhoto(tempPhoto);
    setTempPhoto(null);
    setCapturing(false);
  }

  async function save(photo: string | null) {
    setSaving(true);
    setLeaving(true);
    try {
      const suggestedReminder = await actions.saveSession(photo);
      setTempPhoto(null);
      setCapturing(false);
      if (suggestedReminder) setReminderOffer(suggestedReminder);
      else router.back();
    } catch {
      setLeaving(false);
      Alert.alert('Couldn’t save', 'Something went wrong saving your page. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function confirmStop() {
    Alert.alert(
      'Stop this session?',
      'Your thinking time won’t be saved. You’ll get the same question next time.',
      [
        { text: 'Keep going', style: 'cancel' },
        {
          text: 'Stop session',
          style: 'destructive',
          onPress: async () => {
            setLeaving(true);
            resetCapture();
            await actions.stopSession();
            router.back();
          },
        },
      ],
    );
  }

  // First session done: congratulations and the reminder offer.
  if (reminderOffer) {
    return <ReminderOffer suggestedTime={reminderOffer} onDone={() => router.back()} />;
  }

  // Nothing in progress (e.g. opened from an old alert): back to Practice.
  if (!loading && !active && !leaving) return <Redirect href="/" />;

  const screenPadding = { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 };

  return (
    <PaperBackground>
      <StatusBar style="dark" />
      <View style={[styles.screen, screenPadding]}>
        <Pressable
          onPress={confirmStop}
          hitSlop={16}
          accessibilityRole="button"
          accessibilityLabel="Stop session"
          style={styles.close}>
          <CloseIcon />
        </Pressable>

        {active && stage && !capturing && !tempPhoto && (
          <>
            <View style={styles.spacer} />

            {!thinking && (
              <Animated.View entering={APPEAR} exiting={DISAPPEAR} style={styles.writeIntro}>
                <Headline>Now, write.</Headline>
                <Card>
                  <BodyText>
                    Write your answer by hand in your notebook, then take a photo of your page. Your
                    photo stays on your phone. Only you can see it.
                  </BodyText>
                </Card>
                <View style={styles.questionLabel}>
                  <View style={styles.divider} />
                  <BodyText style={styles.center}>Today’s question</BodyText>
                </View>
              </Animated.View>
            )}

            <Animated.View layout={QUESTION_MOVE}>
              <GlidingQuestion text={active.promptText} />
            </Animated.View>

            {thinking && stage.stage === 'thinking' && (
              <Animated.View entering={APPEAR} exiting={DISAPPEAR} style={styles.timer}>
                <Countdown remainingMs={stage.remainingMs} />
                <BodyText style={styles.center}>
                  of{' '}
                  {active.thinkingMinutes === 1 ? '1 minute' : `${active.thinkingMinutes} minutes`}
                </BodyText>
              </Animated.View>
            )}

            <View style={styles.spacer} />

            {thinking ? (
              <Animated.View entering={APPEAR} exiting={DISAPPEAR}>
                <BodyText style={[styles.center, styles.justThink]}>
                  No need to write yet. Just think.
                </BodyText>
                {__DEV__ && <AlertCheck />}
              </Animated.View>
            ) : (
              <Animated.View entering={APPEAR}>
                <PillButton
                  label="Take photo"
                  icon={<CameraIcon />}
                  onPress={() => setCapturing(true)}
                />
              </Animated.View>
            )}
          </>
        )}

        {capturing && !tempPhoto && (
          <View style={styles.capture}>
            <PageCamera onCaptured={setTempPhoto} onSaveWithoutPhoto={() => save(null)} />
            <TextButton label="Back" onPress={resetCapture} />
          </View>
        )}

        {tempPhoto && (
          <View style={styles.capture}>
            <Image source={{ uri: tempPhoto }} style={styles.review} contentFit="cover" />
            <PillButton label="Save page" onPress={() => save(tempPhoto)} disabled={saving} />
            <TextButton
              label="Retake"
              onPress={() => {
                discardTempPhoto(tempPhoto);
                setTempPhoto(null);
              }}
            />
          </View>
        )}
      </View>
    </PaperBackground>
  );
}

/**
 * The question. When the session has just been opened from Practice, it
 * starts where the question was there and glides into place.
 */
function GlidingQuestion({ text }: { text: string }) {
  const reduceMotion = useReducedMotion();
  const [startY] = useState(() => (reduceMotion ? null : questionStartPosition()));
  const ref = useRef<ComponentRef<typeof View>>(null);
  const offset = useSharedValue(0);
  const shown = useSharedValue(startY === null ? 1 : 0);
  const placed = useRef(false);

  function onLayout() {
    if (placed.current || startY === null) return;
    placed.current = true;
    ref.current?.measureInWindow((_x, y) => {
      offset.value = withSequence(withTiming(startY - y, { duration: 0 }), withSpring(0, GLIDE));
      shown.value = 1;
    });
  }

  const style = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: offset.value }],
  }));

  return (
    <Animated.View ref={ref} onLayout={onLayout} style={style}>
      <QuestionText>{text}</QuestionText>
    </Animated.View>
  );
}

/** TESTING ONLY: shows whether the "Now, write." alert is set. */
function AlertCheck() {
  const [status, setStatus] = useState('Alerts: checking…');
  useEffect(() => {
    describeThinkingDoneAlert().then(setStatus);
  }, []);
  return <BodyText style={[styles.center, styles.devNote]}>{status}</BodyText>;
}

/** When thinking time ends while they're here: a soft chord and a gentle buzz. */
function useTimeUpMoment(thinking: boolean) {
  const chord = useAudioPlayer(require('@/assets/sounds/time-up.m4a'));
  const wasThinking = useRef(thinking);
  useEffect(() => {
    if (wasThinking.current && !thinking) {
      chord.seekTo(0);
      chord.play();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    wasThinking.current = thinking;
  }, [thinking, chord]);
}

/** Keeps the screen on during thinking, so the timer doesn't go dark. */
function useKeepAwakeWhile(on: boolean) {
  useEffect(() => {
    if (!on) return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [on]);
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: layout.screenMargin },
  close: { alignSelf: 'flex-start', padding: 2 },
  spacer: { flex: 1 },
  center: { textAlign: 'center' },
  writeIntro: { gap: 24, marginBottom: 4 },
  questionLabel: { gap: 12, marginTop: 8 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: brand.hairline },
  timer: { marginTop: 32, gap: 2 },
  justThink: { color: brand.ink },
  devNote: { fontSize: 11, lineHeight: 15, marginTop: 8 },
  capture: { flex: 1, gap: 16, paddingTop: 16 },
  review: { flex: 1, borderRadius: layout.cardRadius },
});
