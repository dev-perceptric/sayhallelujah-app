import * as Haptics from 'expo-haptics';
import { StyleSheet, View } from 'react-native';

import type { CoverKey } from '@/data/covers';
import { TOPICS, type Topic } from '@/data/verses';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Cover } from './Cover';
import { Icon } from './Icon';
import { Press } from './Press';
import { T } from './T';

const COVERS: Record<Topic, CoverKey> = {
  Anxiety: 'peace',
  Family: 'family',
  Health: 'healing',
  Money: 'money',
  Grief: 'grief',
  Work: 'work',
  Relationships: 'relationships',
  Thankfulness: 'thanks',
  Purpose: 'purpose',
  Sleep: 'sleep',
};

/** Pick the topics that shape the daily verse and prayer. The same drawings appear in the Library. */
export function TopicTiles() {
  const topics = useApp((s) => s.topics);
  return (
    <View style={styles.grid}>
      {TOPICS.map((topic) => {
        const on = topics.includes(topic);
        return (
          <Press
            key={topic}
            accessibilityRole="checkbox"
            accessibilityLabel={topic}
            accessibilityState={{ checked: on }}
            onPress={() => {
              Haptics.selectionAsync();
              actions.toggleTopic(topic);
            }}
            style={[styles.item, on && styles.itemOn]}>
            <Cover name={COVERS[topic]} crop="tile" scrim="tile" radius={radius.md - space.xs} style={styles.cover}>
              <View style={[styles.check, on && styles.checkOn]}>{on ? <Icon name="check" size={size.iconSmall} color={colors.night} weight="semibold" /> : null}</View>
              <T variant="headline" color={colors.white}>{topic}</T>
            </Cover>
          </Press>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  item: { flexBasis: '45%', flexGrow: 1, padding: space.xxs, borderRadius: radius.md, borderWidth: space.xxs, borderColor: 'transparent' },
  itemOn: { borderColor: colors.ink },
  cover: { minHeight: size.category, padding: space.md, justifyContent: 'space-between' },
  check: { width: size.iconLarge, height: size.iconLarge, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.white, backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.white },
});
