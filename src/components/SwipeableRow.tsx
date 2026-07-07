import { useRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

interface SwipeableRowProps {
  children: ReactNode;
  onEdit?: () => void;
  onDelete?: () => void;
  editLabel?: string;
  deleteLabel?: string;
}

export function SwipeableRow({
  children,
  onEdit,
  onDelete,
  editLabel = 'Edit',
  deleteLabel = 'Delete',
}: SwipeableRowProps) {
  const swipeRef = useRef<SwipeableMethods>(null);

  if (!onEdit && !onDelete) {
    return <>{children}</>;
  }

  function renderRightActions() {
    return (
      <View style={styles.actions}>
        {onEdit ? (
          <Pressable
            style={styles.editAction}
            onPress={() => {
              swipeRef.current?.close();
              onEdit();
            }}
          >
            <Text style={styles.actionText}>{editLabel}</Text>
          </Pressable>
        ) : null}
        {onDelete ? (
          <Pressable
            style={styles.deleteAction}
            onPress={() => {
              swipeRef.current?.close();
              onDelete();
            }}
          >
            <Text style={styles.actionText}>{deleteLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <ReanimatedSwipeable
      ref={swipeRef}
      renderRightActions={renderRightActions}
      overshootRight={false}
    >
      {children}
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  editAction: {
    backgroundColor: '#1565C0',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  deleteAction: {
    backgroundColor: '#C62828',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  actionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});
