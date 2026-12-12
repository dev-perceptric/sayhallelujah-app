import { ActionSheetIOS, Alert, Platform } from 'react-native';

/** Shows a native list of choices: an action sheet on iOS, an alert elsewhere. */
export const pick = <T extends string>(title: string, choices: readonly T[], onPick: (choice: T) => void): void => {
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions({ title, options: [...choices, 'Cancel'], cancelButtonIndex: choices.length }, (index) => {
      const choice = choices[index];
      if (choice !== undefined) onPick(choice);
    });
    return;
  }
  Alert.alert(title, undefined, [...choices.map((choice) => ({ text: choice, onPress: () => onPick(choice) })), { text: 'Cancel', style: 'cancel' as const }]);
};

export type MenuItem = { label: string; destructive?: boolean; run: () => void };

/** Shows a native menu of actions, with destructive ones in red. */
export const showMenu = (title: string | undefined, items: readonly MenuItem[]): void => {
  if (Platform.OS === 'ios') {
    const destructive = items.findIndex((item) => item.destructive);
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title,
        options: [...items.map((item) => item.label), 'Cancel'],
        cancelButtonIndex: items.length,
        destructiveButtonIndex: destructive >= 0 ? destructive : undefined,
      },
      (index) => items[index]?.run(),
    );
    return;
  }
  Alert.alert(title ?? '', undefined, [
    ...items.map((item) => ({ text: item.label, style: item.destructive ? ('destructive' as const) : ('default' as const), onPress: item.run })),
    { text: 'Cancel', style: 'cancel' as const },
  ]);
};
