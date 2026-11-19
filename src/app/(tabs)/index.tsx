/**
 * Practice: today's question (Figma: "practice screen").
 *
 * - "Close today's gap" at the top: the reason Margin exists, every day.
 *   The gear on the right opens Settings.
 * - The question, big, in the serif.
 * - What Margin is for and how it works, in a card, every day (so
 *   people who skipped the intro still know what it's for).
 * - "Start · 1 min" opens the session (the time is chosen in Settings).
 *   The question glides into it.
 *
 * The very first time, a short guide shows where things are (it lives in
 * the tabs layout: components/first-time-guide).
 *
 * Also shows: a session already in progress ("Continue"), "Gap closed."
 * once today's note is saved (with a peek at it), and the rare "More
 * soon." when every question has been answered.
 */
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, type ComponentRef } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';

import { BlankPage } from '@/components/blank-page';
import { NotePicture } from '@/components/note-visuals';
import { PaperBackground } from '@/components/paper-background';
import { useTabBarRoom } from '@/components/tab-bar';
import { Card } from '@/components/ui/card';
import { BellIcon, ClockIcon, GearIcon } from '@/components/ui/icons';
import { PillButton, SecondaryButton, TextButton } from '@/components/ui/pill-button';
import { RoundButton } from '@/components/ui/round-button';
import { TopBar } from '@/components/ui/top-bar';
import { BodyText, Headline, QuestionText } from '@/components/ui/text';
import { sayHello } from '@/lib/hello';
import { homeScreenOffer } from '@/lib/carry';
import { REMINDERS_AVAILABLE } from '@/lib/notifications';
import { useGuideTarget } from '@/logic/guide-targets';
import { rememberQuestionPosition } from '@/logic/question-handoff';
import { formatReminderTime } from '@/logic/reminders';
import { usePractice } from '@/logic/use-practice';
import { layout } from '@/theme/tokens';


export default function PracticeScreen() {
  const tabBarRoom = useTabBarRoom();
  const { loading, today, active, latest, thinkingMinutes, reminder, actions } = usePractice();
  const questionRef = useRef<ComponentRef<typeof View>>(null);
  const questionY = useRef<number | null>(null);
  const settingsTarget = useGuideTarget('settings');

  // Anonymous count (website only): opened today, and finished or not.
  const finishedToday = today?.kind === 'doneForToday';
  useEffect(() => {
    if (loading) return;
    sayHello(finishedToday);
    // Also when they come back to Margin (it may have stayed open overnight).
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') sayHello(finishedToday);
    });
    return () => listener.remove();
  }, [loading, finishedToday]);

  // Note where the question is on screen, for the glide into the session.
  function measureQuestion() {
    questionRef.current?.measureInWindow((_x, y) => {
      questionY.current = y;
    });
  }

  function openSession() {
    if (questionY.current !== null) rememberQuestionPosition(questionY.current);
    router.push('/session');
  }

  async function start() {
    if (today?.kind !== 'ready') return;
    await actions.startThinking(today.prompt);
    openSession();
  }

  let content = null;
  if (!loading && active) {
    // A session is already going (e.g. they left the app mid-session).
    content = (
      <>
        <View ref={questionRef} onLayout={measureQuestion}>
          <QuestionText>{active.promptText}</QuestionText>
        </View>
        <View style={styles.buttonGap}>
          <PillButton label="Continue" onPress={openSession} />
        </View>
      </>
    );
  } else if (today?.kind === 'ready' && thinkingMinutes) {
    const minutes = thinkingMinutes;
    content = (
      <>
        <View ref={questionRef} onLayout={measureQuestion}>
          <QuestionText>{today.prompt.text}</QuestionText>
        </View>
        <Card>
          <BodyText>
            Margin helps you get back the habit of thinking things through. Take{' '}
            {minutesText(minutes)} to think, then write your answer in your notebook and take a
            photo. That’s it for today.
          </BodyText>
        </Card>
        <View style={styles.buttonGap}>
          <PillButton label={`Start · ${minutes} min`} icon={<ClockIcon />} onPress={start} />
        </View>
      </>
    );
  } else if (today?.kind === 'doneForToday') {
    content = (
      <>
        {latest && (
          <Pressable
            onPress={() => router.push(`/note/${latest.id}`)}
            accessibilityRole="button"
            accessibilityLabel="See today’s note"
            style={({ pressed }) => [styles.peek, pressed && styles.pressed]}>
            <NotePicture note={latest} lines={5} />
          </Pressable>
        )}
        <View style={styles.doneText}>
          <Headline>Gap closed.</Headline>
          <BodyText style={styles.center}>
            {[tomorrow(today.next?.hint), reminderLine(reminder)].filter(Boolean).join(' ')}
          </BodyText>
        </View>
        {/* No reminder yet: setting one is what matters now (the peek still opens the note). */}
        {!reminder && canSetReminder ? (
          <View style={styles.buttonGap}>
            <PillButton
              label="Set a reminder"
              icon={<BellIcon />}
              onPress={() => router.push('/reminder')}
            />
          </View>
        ) : (
          latest && (
            <View style={styles.buttonGap}>
              <SecondaryButton
                label="See today’s note"
                onPress={() => router.push(`/note/${latest.id}`)}
              />
            </View>
          )
        )}
        {/* Only while developing, so the flow can be tried again and again. */}
        {__DEV__ && (
          <TextButton label="Practice again (test)" onPress={actions.startOverForTesting} />
        )}
      </>
    );
  } else if (today?.kind === 'allDone') {
    content = (
      <>
        <BlankPage />
        <Headline>More soon.</Headline>
        <BodyText style={styles.center}>
          You’ve answered every question so far. New ones are on their way.
        </BodyText>
      </>
    );
  }

  return (
    <PaperBackground>
      <StatusBar style="dark" />
      <TopBar
        title="Close today’s gap"
        right={
          // The first-time guide points at the gear.
          <View {...settingsTarget} collapsable={false}>
            <RoundButton
              icon={<GearIcon />}
              label="Settings"
              onPress={() => router.push('/settings')}
            />
          </View>
        }
      />
      <View style={[styles.screen, { paddingBottom: tabBarRoom }]}>
        <View style={styles.spacer} />
        <View style={styles.group}>{content}</View>
        <View style={styles.spacerBelow} />
      </View>
    </PaperBackground>
  );
}

/**
 * Whether "Set a reminder" can lead somewhere: the reminder itself, or (on
 * an iPhone in a browser tab) how to add Margin to the Home Screen first.
 */
const canSetReminder = REMINDERS_AVAILABLE || homeScreenOffer() !== null;

/** Under "Gap closed.": a taste of tomorrow's question, if it has a hint (prompts.ts). */
function tomorrow(hint: string | undefined): string {
  return hint ? `Tomorrow’s question is about ${hint}.` : 'See you tomorrow.';
}

/** Then: their reminder time, or why a reminder helps if they haven't set one. */
function reminderLine(reminder: ReturnType<typeof usePractice>['reminder']): string {
  if (reminder) return `We’ll remind you at ${formatReminderTime(reminder)}.`;
  if (REMINDERS_AVAILABLE) {
    return 'Habits stick when they happen every day, so set a reminder and we’ll nudge you when it’s time.';
  }
  if (canSetReminder) {
    return 'Habits stick when they happen every day. Add Margin to your Home Screen, and we can remind you when it’s time.';
  }
  return '';
}

function minutesText(minutes: number): string {
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: layout.screenMargin },
  spacer: { flex: 1 },
  // A little more room below than above, like the Figma frame.
  spacerBelow: { flex: 1.3 },
  group: { gap: 24 },
  // Extra room above the button, so it doesn't crowd the text.
  buttonGap: { marginTop: 24 },
  center: { textAlign: 'center' },
  // Today's note, small and slightly tilted, like a page set down on the desk.
  peek: {
    alignSelf: 'center',
    width: 112,
    height: 150,
    borderRadius: 14,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
    transform: [{ rotate: '-3deg' }],
    boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.08), 0px 0px 0px 0.6px rgba(0, 0, 0, 0.05)',
  },
  pressed: { opacity: 0.85 },
  doneText: { gap: 12 },
});
