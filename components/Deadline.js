import { Text, View } from 'react-native';
import { formatDate } from '../data';
import Button from './Button';
import { styles } from '../styles';

export default function Deadline({ value, onChange }) {
  const [year, month, day] = value.split('-').map(Number);

  function change(nextYear, nextMonth, nextDay) {
    const date = new Date(nextYear, nextMonth - 1, nextDay);
    const newMonth = String(date.getMonth() + 1).padStart(2, '0');
    const newDay = String(date.getDate()).padStart(2, '0');
    onChange(`${date.getFullYear()}-${newMonth}-${newDay}`);
  }

  return <View style={styles.row}>
    <Button label={'Year ' + year + ' +'} onPress={() => change(year + 1, month, day)} />
    <Button label={'Month ' + month + ' +'} onPress={() => change(year, month + 1, day)} />
    <Button label={'Day ' + day + ' +'} onPress={() => change(year, month, day + 1)} />
    <Button label="Undo one day" onPress={() => change(year, month, day - 1)} />
    <Text style={styles.text}>{formatDate(value)}</Text>
  </View>;
}
