import { Pressable, Text } from 'react-native';
import { styles } from '../styles';

export default function Button({ label, onPress, active = false, icon }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={icon ? styles.tab : [styles.button, active && styles.active]} onPress={onPress}>
      {icon && <Text accessible={false} style={[styles.tabIcon, active && styles.active]}>{icon}</Text>}
      <Text style={icon ? styles.tabText : styles.buttonText}>{label}</Text>
    </Pressable>
  );
}
