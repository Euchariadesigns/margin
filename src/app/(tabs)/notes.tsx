/**
 * Notes: every saved page (Figma: the two Notes screens).
 *
 * Two ways to look, switched with the round button at the top right:
 *
 * 1. One at a time (the default): a big card with the photo, the question
 *    and the date, and a strip of small frames below. Swipe the card or
 *    the strip, or tap a frame; the two move together. It opens on the
 *    newest note; swiping right goes back in time, to Day 1.
 * 2. Grid: two columns, "This week" or "All notes". Today's note is blue.
 *    The ••• on a note offers to add or retake its photo.
 *
 * Tapping a note opens it full screen. Before the first note: the empty
 * Notes screen.
 */
import { router, useFocusEffect, useIsFocused } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  ActionSheetIOS,
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { EmptyNotes } from '@/components/empty-notes';
import { FirstTimeGuide } from '@/components/first-time-guide';
import { longDate, NotePicture, shortDate } from '@/components/note-visuals';
import { PaperBackground } from '@/components/paper-background';
import { useTabBarRoom } from '@/components/tab-bar';
import { GridIcon, MoreIcon, OneNoteIcon } from '@/components/ui/icons';
import { RoundButton } from '@/components/ui/round-button';
import { TopBar } from '@/components/ui/top-bar';
import { QuestionText } from '@/components/ui/text';
import { fillWithSampleNotes } from '@/data/sample-notes';
import { listSessions, type SavedSession } from '@/data/sessions';
import { useGuideTarget } from '@/logic/guide-targets';
import { localDayKey } from '@/lib/dates';
import { weekStartKey } from '@/logic/weeks';
import { rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

/** The blue of "today" (the app icon's blue). */
const TODAY_BLUE = '#007AFF';
type Layout = 'focus' | 'grid';

export default function NotesScreen() {
  const db = useSQLiteContext();
  // Oldest first. null while loading, so the empty screen doesn't flash.
  const [notes, setNotes] = useState<SavedSession[] | null>(null);
  const [view, setView] = useState<Layout>('focus');
  const layoutTarget = useGuideTarget('layout');
  const focused = useIsFocused();

  const reload = useCallback(() => {
    listSessions(db).then((newestFirst) => setNotes([...newestFirst].reverse()));
  }, [db]);

  // Reload every time this tab is opened.
  useFocusEffect(reload);

  async function fillWithSamples() {
    setNotes(null);
    await fillWithSampleNotes(db);
    reload();
  }

  if (notes === null) return <PaperBackground />;
  if (notes.length === 0) return <EmptyNotes onFillWithSamples={fillWithSamples} />;

  const switchButton = (
    // The first-time guide points at this switch.
    <View {...layoutTarget} collapsable={false}>
      <RoundButton
        icon={view === 'focus' ? <GridIcon /> : <OneNoteIcon />}
        label={view === 'focus' ? 'Show as grid' : 'Show one at a time'}
        onPress={() => setView(view === 'focus' ? 'grid' : 'focus')}
      />
    </View>
  );

  return (
    <PaperBackground>
      <StatusBar style="dark" />
      {view === 'focus' ? (
        <FocusView notes={notes} switchButton={switchButton} />
      ) : (
        <GridView notes={notes} switchButton={switchButton} />
      )}
      {/* The first time there are notes: what the switch does. */}
      <FirstTimeGuide name="notes" ready={focused} />
    </PaperBackground>
  );
}

function openNote(note: SavedSession) {
  router.push(`/note/${note.id}`);
}

// ---------------------------------------------------------------------------
// 1. One at a time
// ---------------------------------------------------------------------------

/** Card size from Figma: 280 × 420 on a 375-wide phone. */
const CARD_WIDTH_SHARE = 280 / 375;
const THUMB = 81;
const THUMB_GAP = 8;
const THUMB_STEP = THUMB + THUMB_GAP;

function FocusView({ notes, switchButton }: { notes: SavedSession[]; switchButton: ReactNode }) {
  const { width } = useWindowDimensions();
  const tabBarRoom = useTabBarRoom();
  const [index, setIndex] = useState(notes.length - 1); // newest
  const stripPlaced = useRef(false);
  const [areaHeight, setAreaHeight] = useState(0);
  const pager = useRef<ComponentRef<typeof FlatList<SavedSession>>>(null);
  const strip = useRef<ComponentRef<typeof FlatList<SavedSession>>>(null);

  // The card keeps its 2:3 shape, and shrinks on short phones.
  const cardHeight = Math.min(width * CARD_WIDTH_SHARE * 1.5, Math.max(areaHeight - 8, 0));
  const cardWidth = cardHeight / 1.5;

  function goTo(i: number, from: 'pager' | 'strip' | 'tap') {
    setIndex(i);
    if (from !== 'pager') pager.current?.scrollToIndex({ index: i, animated: true });
    if (from !== 'strip') strip.current?.scrollToOffset({ offset: i * THUMB_STEP, animated: true });
  }

  const onPagerEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    goTo(Math.round(e.nativeEvent.contentOffset.x / width), 'pager');
  const onStripEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / THUMB_STEP);
    goTo(Math.min(Math.max(i, 0), notes.length - 1), 'strip');
  };

  return (
    <>
      <TopBar title="Notes" right={switchButton} />
      <View
        style={styles.cardArea}
        onLayout={(e: LayoutChangeEvent) => setAreaHeight(e.nativeEvent.layout.height)}>
        {cardHeight > 0 && (
          <FlatList
            ref={pager}
            style={{ flexGrow: 0, height: cardHeight }}
            data={notes}
            keyExtractor={(n) => String(n.id)}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={notes.length - 1}
            getItemLayout={(_d, i) => ({ length: width, offset: width * i, index: i })}
            onMomentumScrollEnd={onPagerEnd}
            renderItem={({ item }) => (
              <View style={[styles.page, { width }]}>
                <FocusCard note={item} width={cardWidth} height={cardHeight} />
              </View>
            )}
          />
        )}
      </View>
      <FlatList
        ref={strip}
        data={notes}
        keyExtractor={(n) => String(n.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.strip}
        contentContainerStyle={{ paddingHorizontal: (width - THUMB) / 2, gap: THUMB_GAP }}
        snapToInterval={THUMB_STEP}
        decelerationRate="fast"
        onLayout={() => {
          // Start on the newest note, centred.
          if (stripPlaced.current) return;
          stripPlaced.current = true;
          strip.current?.scrollToOffset({ offset: index * THUMB_STEP, animated: false });
        }}
        onMomentumScrollEnd={onStripEnd}
        renderItem={({ item, index: i }) => (
          <Pressable
            onPress={() => goTo(i, 'tap')}
            accessibilityRole="button"
            accessibilityLabel={`Note from ${longDate(item.day)}`}
            accessibilityState={{ selected: i === index }}
            style={[styles.thumb, i === index && styles.thumbSelected]}>
            <NotePicture note={item} lines={3} />
          </Pressable>
        )}
      />
      {/* Room for the tab bar, plus a clear gap between the frames and the bar. */}
      <View style={{ height: tabBarRoom + 4 }} />
    </>
  );
}

/** The big card: photo, then the question and date on a soft white fade. */
function FocusCard({ note, width, height }: { note: SavedSession; width: number; height: number }) {
  const hasPhoto = note.photoUri !== null;
  return (
    <Pressable
      onPress={() => openNote(note)}
      accessibilityRole="button"
      accessibilityLabel={`${note.promptText}. ${longDate(note.day)}. Open note.`}
      style={({ pressed }) => [styles.card, { width, height }, pressed && styles.pressed]}>
      {hasPhoto ? (
        <>
          <NotePicture note={note} />
          <View style={styles.fade} pointerEvents="none" />
          <View style={styles.cardText}>
            <Text style={styles.cardQuestion} numberOfLines={3}>
              {note.promptText}
            </Text>
            <Text style={styles.cardDate}>{longDate(note.day)}</Text>
          </View>
        </>
      ) : (
        // No photo: the question takes the photo's place.
        <View style={styles.noPhoto}>
          <View style={styles.spacer} />
          <QuestionText style={styles.noPhotoQuestion}>{note.promptText}</QuestionText>
          <Text style={styles.cardDate}>{longDate(note.day)}</Text>
          <View style={styles.spacer} />
          <Text style={styles.addPhoto}>Add a photo of your page</Text>
        </View>
      )}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// 2. Grid
// ---------------------------------------------------------------------------

function GridView({ notes, switchButton }: { notes: SavedSession[]; switchButton: ReactNode }) {
  const { width } = useWindowDimensions();
  const tabBarRoom = useTabBarRoom();
  const [range, setRange] = useState<'week' | 'all'>('week');
  const today = localDayKey();
  const thisWeek = weekStartKey(today);
  const newestFirst = [...notes].reverse();
  const shown =
    range === 'week' ? newestFirst.filter((n) => weekStartKey(n.day) === thisWeek) : newestFirst;
  const cardWidth = (width - layout.screenMargin * 2 - 12) / 2;

  return (
    <>
      <TopBar
        left={
          <View style={styles.rangeRow}>
            <RangeTab label="This week" on={range === 'week'} onPress={() => setRange('week')} />
            <Text style={styles.rangeDots}>⋮</Text>
            <RangeTab label="All notes" on={range === 'all'} onPress={() => setRange('all')} />
          </View>
        }
        right={switchButton}
      />
      <FlatList
        data={shown}
        keyExtractor={(n) => String(n.id)}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={[styles.grid, { paddingBottom: tabBarRoom }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyWeek}>No notes yet this week. Today’s question is waiting.</Text>
        }
        renderItem={({ item }) => (
          <GridCard note={item} width={cardWidth} today={item.day === today} />
        )}
      />
    </>
  );
}

function RangeTab({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}>
      <Text style={[styles.rangeLabel, !on && styles.rangeOff]}>{label}</Text>
    </Pressable>
  );
}

function GridCard({ note, width, today }: { note: SavedSession; width: number; today: boolean }) {
  const ink = today ? '#FFFFFF' : brand.ink;
  const soft = today ? 'rgba(255, 255, 255, 0.8)' : brand.inkSoft;
  const hasPhoto = note.photoUri !== null;
  return (
    <Pressable
      onPress={() => openNote(note)}
      accessibilityRole="button"
      accessibilityLabel={`${note.promptText}. ${today ? 'Today' : longDate(note.day)}.`}
      style={({ pressed }) => [
        styles.gridCard,
        { width },
        today && styles.gridToday,
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.gridQuestion, { color: ink }]} numberOfLines={2}>
        {note.promptText}
      </Text>
      <View style={styles.gridPicture}>
        <NotePicture note={note} lines={3} />
      </View>
      <View style={styles.gridFooter}>
        <Text style={[styles.gridDate, { color: soft }]}>
          {today ? 'Today' : shortDate(note.day)}
        </Text>
        <Pressable
          onPress={() => photoMenu(note, hasPhoto)}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="More">
          <MoreIcon color={soft} />
        </Pressable>
      </View>
    </Pressable>
  );
}

/** The ••• menu: add or retake the photo. */
function photoMenu(note: SavedSession, hasPhoto: boolean) {
  const label = hasPhoto ? 'Retake photo' : 'Add a photo';
  const go = () => router.push(`/note/${note.id}?photo=1`);
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      { options: ['Cancel', label], cancelButtonIndex: 0 },
      (i) => i === 1 && go(),
    );
  } else {
    Alert.alert(note.promptText, undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: label, onPress: go },
    ]);
  }
}

const styles = StyleSheet.create({
  spacer: { flex: 1 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },

  // One at a time
  // The card sits in the middle of the space between the title and the strip.
  cardArea: { flex: 1, marginTop: 16, justifyContent: 'center' },
  page: { alignItems: 'center' },
  card: {
    borderRadius: 21.46,
    overflow: 'hidden',
    backgroundColor: brand.card,
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.06), 0px 0px 0px 0.6px rgba(0, 0, 0, 0.04)',
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    // A short, gentle fade: just enough white under the words to read them,
    // so most of the photo stays clear.
    height: '36%',
    backgroundImage:
      'linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.55) 35%, rgba(255, 255, 255, 0.88) 62%, rgba(255, 255, 255, 0.95) 100%)',
  },
  cardText: { position: 'absolute', left: 16, right: 16, bottom: 20, gap: 10 },
  cardQuestion: {
    ...rounded('medium'),
    fontSize: 14,
    lineHeight: 20,
    color: brand.ink,
    textAlign: 'center',
  },
  cardDate: {
    ...rounded('regular'),
    fontSize: 12,
    lineHeight: 14,
    color: brand.inkMuted,
    textAlign: 'center',
  },
  noPhoto: { flex: 1, padding: 20, gap: 12 },
  noPhotoQuestion: { fontSize: 22, lineHeight: 30 },
  addPhoto: {
    ...rounded('semibold'),
    fontSize: 12,
    color: brand.inkSoft,
    textAlign: 'center',
  },
  strip: { flexGrow: 0, marginTop: 28, height: THUMB + 16 },
  thumb: {
    width: THUMB,
    height: THUMB,
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: brand.card,
    opacity: 0.7,
  },
  thumbSelected: {
    opacity: 1,
    borderWidth: 1.5,
    borderColor: TODAY_BLUE,
    transform: [{ scale: 1.1 }],
  },

  // Grid
  rangeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rangeLabel: { ...rounded('semibold'), fontSize: 18, color: brand.ink },
  rangeOff: { color: brand.inkSoft, opacity: 0.6 },
  rangeDots: { ...rounded('semibold'), fontSize: 18, color: brand.inkSoft },
  grid: {
    paddingHorizontal: layout.screenMargin,
    paddingTop: 20,
    gap: 12,
  },
  gridRow: { gap: 12 },
  gridCard: {
    backgroundColor: brand.card,
    borderRadius: 20,
    padding: 12,
    gap: 10,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05), 0px 0px 0px 0.6px rgba(0, 0, 0, 0.04)',
  },
  gridToday: { backgroundColor: TODAY_BLUE },
  gridQuestion: { ...rounded('semibold'), fontSize: 14, lineHeight: 18, minHeight: 36 },
  gridPicture: { aspectRatio: 1.08, borderRadius: 8, overflow: 'hidden' },
  gridFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gridDate: {
    ...rounded('semibold'),
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  emptyWeek: {
    ...rounded('regular'),
    fontSize: 14,
    lineHeight: 22,
    color: brand.inkMuted,
    textAlign: 'center',
    marginTop: 40,
  },
});
