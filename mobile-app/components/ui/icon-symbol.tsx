import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { StyleProp, TextStyle } from 'react-native';

type IconSymbolProps = {
  name: string;
  size?: number;
  color?: string;
  weight?: string;
  style?: StyleProp<TextStyle>;
};

const MAPPING: Record<
  string,
  React.ComponentProps<typeof MaterialIcons>['name']
> = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  'chevron.left.forwardslash.chevron.right': 'code',
};

export function IconSymbol({
  name,
  size = 24,
  color = '#000',
  style,
}: IconSymbolProps) {
  const mappedName = MAPPING[name] ?? 'help-outline';

  return (
    <MaterialIcons
      name={mappedName}
      size={size}
      color={color}
      style={style}
    />
  );
}