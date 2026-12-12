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
