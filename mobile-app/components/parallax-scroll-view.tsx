import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
} from 'react-native';

import { ThemedView } from '@/components/themed-view';

type Props = ScrollViewProps & {
  headerImage?: React.ReactNode;
  headerBackgroundColor?: {
    light: string;
    dark: string;
  };
  children: React.ReactNode;
};

export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor,
  contentContainerStyle,
  ...scrollViewProps
}: Props) {
  return (
    <ThemedView style={styles.container}>
      <ScrollView
        {...scrollViewProps}
        contentContainerStyle={[
          styles.contentContainer,
          contentContainerStyle,
        ]}
      >
        {headerImage && (
          <View
            style={[
              styles.header,
              {
                backgroundColor:
                  headerBackgroundColor?.light ?? '#E5E7EB',
              },
            ]}
          >
            {headerImage}
          </View>
        )}

        {children}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  contentContainer: {
    paddingBottom: 32,
  },

  header: {
    minHeight: 250,
    overflow: 'hidden',
  },
});