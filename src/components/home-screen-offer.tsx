/**
 * Website, after a finished day, on an iPhone in a browser tab (or inside
 * an app like Instagram): well done, then how to put Margin on the Home
 * Screen, where the daily reminder lives. Their progress goes with them
 * (see lib/carry); today's photo stays in the browser.
 *
 * Same layout as the reminder offer on the phone: "Day 1 done" at the
 * top, "Well done.", the steps in a white card, and "Not now".
 * Inside an app, the first step is opening Margin in the browser, with a
 * "Copy link" button in case that's easier.
 */
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/components/paper-background';
import { Card } from '@/components/ui/card';
import { ShareIcon } from '@/components/ui/icons';
import { SecondaryButton, TextButton } from '@/components/ui/pill-button';
import { TopBar } from '@/components/ui/top-bar';
import { BodyText, Headline } from '@/components/ui/text';
import { countSessions } from '@/data/sessions';
import { prepareCarry, type HomeScreenOffer as Offer } from '@/lib/carry';
import { rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

/** After the very first page: a reason to come back. */
const PAGE_ONE =
  'That’s page one of your notebook. In a month, you’ll look back and see how your thinking has changed.';

export function HomeScreenOffer({ offer, onDone }: { offer: Offer; onDone: () => void }) {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [day, setDay] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const inApp = offer.kind === 'openInBrowser';

  useEffect(() => {
    countSessions(db).then(setDay, () => {});
    prepareCarry(db);
  }, [db]);

  async function copyLink() {
    try {
      // The address now carries their progress, so the link does too.
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      // Copying isn't allowed here: the steps still work.
    }
  }

  return (
    <PaperBackground>
      <TopBar title={day ? `Day ${day} done` : ''} />
      <View style={[styles.screen, { paddingBottom: insets.bottom + 44 }]}>
        <View style={styles.intro}>
          <Headline style={styles.headline}>Well done.</Headline>
          <BodyText style={styles.center}>
            {day === 1 ? PAGE_ONE : 'You’ve closed today’s gap.'}{' '}
            {inApp
              ? `To keep going, open Margin in your browser and add it to your Home Screen. It can’t be added from inside ${offer.app}.`
              : 'To keep going, add Margin to your Home Screen. It opens like an app, and you can set a daily reminder there.'}
          </BodyText>
        </View>

        <Card style={styles.card}>
          {inApp ? (
            <>
              <Step number={1}>
                Tap <Strong>•••</Strong> in the corner.
              </Step>
              <Step number={2}>Choose to open it in your browser.</Step>
              <Step number={3}>
                Tap <Strong>Share</Strong>, then <Strong>Add to Home Screen</Strong>.
              </Step>
            </>
          ) : (
            <>
              <Step number={1} icon={<ShareIcon />}>
                Tap <Strong>Share</Strong>. If you don’t see it, look under <Strong>•••</Strong>.
              </Step>
              <Step number={2}>
                Tap <Strong>Add to Home Screen</Strong>. You may need to scroll down.
              </Step>
              <Step number={3}>Open Margin from your Home Screen. You’ll pick up where you left off.</Step>
            </>
          )}
        </Card>
        <BodyText style={[styles.center, styles.note]}>
          Today’s photo stays here, in your browser.
        </BodyText>

        <View style={styles.spacer} />
        <View style={styles.actions}>
          {inApp && (
            <SecondaryButton label={copied ? 'Link copied' : 'Copy link'} onPress={copyLink} />
          )}
          {inApp && copied && (
            <BodyText style={[styles.center, styles.note]}>
              Paste it in your browser’s address bar.
            </BodyText>
          )}
          <TextButton label="Not now" onPress={onDone} />
        </View>
      </View>
    </PaperBackground>
  );
}

function Step({ number, icon, children }: { number: number; icon?: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.step}>
      <View style={styles.number}>
        <Text style={styles.numberText}>{number}</Text>
      </View>
      <Text style={styles.stepText}>{children}</Text>
      {icon}
    </View>
  );
}

function Strong({ children }: { children: ReactNode }) {
  return <Text style={styles.strong}>{children}</Text>;
}

const styles = StyleSheet.create({
  // The same spacing as the reminder offer.
  screen: { flex: 1, paddingHorizontal: layout.screenMargin, paddingTop: 44 },
  intro: { gap: 12, paddingHorizontal: 21, marginBottom: 36 },
  headline: { fontSize: 36, lineHeight: 44 },
  center: { textAlign: 'center' },
  card: { gap: 18 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  number: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: brand.fill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { ...rounded('semibold'), fontSize: 14, color: brand.ink },
  stepText: { ...rounded('regular'), flex: 1, fontSize: 15, lineHeight: 22, color: brand.ink },
  strong: { ...rounded('semibold') },
  note: { fontSize: 12, lineHeight: 16, marginTop: 12 },
  spacer: { flex: 1 },
  actions: { gap: 8, alignItems: 'center', marginTop: 20 },
});
