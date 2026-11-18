/**
 * Website, first visit, on an iPhone in a browser tab (or inside an app
 * like Instagram): "Put Margin on your Home Screen" before the intro.
 * See lib/install-hint for when it shows.
 *
 * Same look as the intro: the notebook and a title at the top, a white
 * card with three numbered steps, and a quiet way to carry on here.
 * Inside an app, the first step is opening Margin in Safari, with a
 * "Copy link" button in case that's easier.
 */
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NotebookIcon, PaperBackground } from '@/components/paper-background';
import { Card } from '@/components/ui/card';
import { ShareIcon } from '@/components/ui/icons';
import { SecondaryButton, TextButton } from '@/components/ui/pill-button';
import { BodyText } from '@/components/ui/text';
import { APP_SHARE_LINK } from '@/config';
import type { InstallHint } from '@/lib/install-hint';
import { rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

export function AddToHomeScreen({ hint, onContinue }: { hint: InstallHint; onContinue: () => void }) {
  const insets = useSafeAreaInsets();
  const [copied, setCopied] = useState(false);
  const inApp = hint.kind === 'openInBrowser';
  const browser = inApp ? hint.browser : 'Safari';

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(APP_SHARE_LINK ?? window.location.origin);
      setCopied(true);
    } catch {
      // Copying isn't allowed here: the steps still work.
    }
  }

  return (
    <PaperBackground>
      <View
        style={[
          styles.page,
          { paddingTop: Math.max(insets.top, 24) + 8, paddingBottom: Math.max(insets.bottom, 16) + 28 },
        ]}>
        <View style={styles.header}>
          <NotebookIcon size={49} />
          <Text style={styles.title} accessibilityRole="header">
            {inApp ? `Open Margin in ${browser}` : 'Put Margin on your Home Screen'}
          </Text>
          <BodyText style={styles.intro}>
            {inApp
              ? `Margin can’t be added to your Home Screen from inside ${hint.app ?? 'this app'}. Open it in ${browser} first.`
              : 'It opens full screen, like an app, and it’s the only way to get a daily reminder. Start there, because notes made in Safari stay in Safari.'}
          </BodyText>
        </View>

        <Card style={styles.card}>
          {inApp ? (
            <>
              <Step number={1}>
                Tap <Strong>•••</Strong> in the top or bottom corner.
              </Step>
              <Step number={2}>
                Choose <Strong>Open in {browser === 'Safari' ? 'Safari' : 'browser'}</Strong>.
              </Step>
              <Step number={3}>Then add Margin to your Home Screen from there.</Step>
            </>
          ) : (
            <>
              <Step number={1} icon={<ShareIcon />}>
                Tap <Strong>Share</Strong>. In Safari, it may be under <Strong>•••</Strong>.
              </Step>
              <Step number={2}>
                Scroll down and tap <Strong>Add to Home Screen</Strong>.
              </Step>
              <Step number={3}>Open Margin from your Home Screen.</Step>
            </>
          )}
        </Card>

        <View style={styles.spacer} />
        <View style={styles.actions}>
          {inApp && (
            <SecondaryButton label={copied ? 'Link copied' : 'Copy link'} onPress={copyLink} />
          )}
          {inApp && copied && (
            <BodyText style={styles.center}>Paste it in {browser}’s address bar.</BodyText>
          )}
          <TextButton
            label={inApp ? 'Continue here anyway' : 'Continue in Safari'}
            onPress={onContinue}
          />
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
  page: { flex: 1, paddingHorizontal: layout.screenMargin },
  header: { alignItems: 'center', gap: 16 },
  title: {
    ...rounded('semibold'),
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: 0.33,
    color: brand.ink,
    textAlign: 'center',
    maxWidth: 300,
  },
  intro: { textAlign: 'center', maxWidth: 320 },
  card: { marginTop: 28, gap: 18 },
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
  spacer: { flex: 1, minHeight: 24 },
  actions: { alignItems: 'center', gap: 12 },
  center: { textAlign: 'center' },
});
