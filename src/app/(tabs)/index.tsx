/**
 * Practice: today's question (Figma: "practice screen").
 *
 * - "Close today's gap" at the top: the reason Margin exists, every day.
 * - The question, big, in the serif.
 * - How it works, in a card: only on the first few days, after that
 *   people know and it would just be noise.
 * - "Start · 10 min" opens the session. The question glides into it.
 *
 * Also shows: a session already in progress ("Continue"), done for today,
 * and the rare "all questions done" state.
 */
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/components/paper-background';
import { Card } from '@/components/ui/card';
import { ClockIcon } from '@/components/ui/icons';
import { PillButton, TextButton } from '@/components/ui/pill-button';
import { BodyText, Eyebrow, Headline, QuestionText } from '@/components/ui/text';
import { DEV_THINKING_MINUTES } from '@/config';
import { rememberQuestionPosition } from '@/logic/question-handoff';
import { usePractice } from '@/logic/use-practice';
import { layout } from '@/theme/tokens';

/** The how-it-works card shows on Day 1 to this day, then goes away. */
const SHOW_HOW_IT_WORKS_UNTIL_DAY = 3;

export default function PracticeScreen() {
  const insets = useSafeAreaInsets();
  const { loading, today, active, actions } = usePractice();
  const questionRef = useRef<ComponentRef<typeof View>>(null);
  const questionY = useRef<number | null>(null);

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
  } else if (today?.kind === 'ready') {
    const minutes = DEV_THINKING_MINUTES ?? today.prompt.thinkingMinutes;
    content = (
      <>
        <View ref={questionRef} onLayout={measureQuestion}>
          <QuestionText>{today.prompt.text}</QuestionText>
        </View>
        {today.dayNumber <= SHOW_HOW_IT_WORKS_UNTIL_DAY && (
          <Card>
            <BodyText>
              Take {minutesText(minutes)} to think. Then write your answer by hand in your notebook
              and take a photo. That’s it for today.
            </BodyText>
          </Card>
        )}
        <View style={styles.buttonGap}>
          <PillButton label={`Start · ${minutes} min`} icon={<ClockIcon />} onPress={start} />
        </View>
      </>
    );
  } else if (today?.kind === 'doneForToday') {
    content = (
      <>
        <Headline>Gap closed.</Headline>
        <BodyText style={styles.center}>Your next question arrives after midnight.</BodyText>
        {/* Only while developing, so the flow can be tried again and again. */}
        {__DEV__ && (
          <TextButton label="Practice again (test)" onPress={actions.startOverForTesting} />
        )}
      </>
    );
  } else if (today?.kind === 'allDone') {
    content = (
      <>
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
      <View
        style={[styles.screen, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 16 }]}>
        <Eyebrow>Close today’s gap</Eyebrow>
        <View style={styles.spacer} />
        <View style={styles.group}>{content}</View>
        <View style={styles.spacerBelow} />
      </View>
    </PaperBackground>
  );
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
});
