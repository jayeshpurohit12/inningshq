import React, { memo } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import Colors from '../../../constants/Colors';
import { scale } from '../../../constants/Layout';
import styles from './styles';
import type { SelectModalProps } from './interfaces';
export type { SelectOption } from './interfaces';

function SelectModalInner<T extends string | number>({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}: SelectModalProps<T>) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>
          <FlatList
            data={options}
            keyExtractor={item => String(item.value)}
            style={styles.list}
            renderItem={({ item }) => {
              const selected = item.value === selectedValue;
              return (
                <Pressable
                  onPress={() => {
                    onSelect(item.value);
                    onClose();
                  }}
                  style={[styles.row, selected && styles.rowSelected]}
                >
                  <View style={styles.rowText}>
                    <Text
                      style={[styles.label, selected && styles.labelSelected]}
                    >
                      {item.label}
                    </Text>
                    {item.subtitle ? (
                      <Text style={styles.subtitle}>{item.subtitle}</Text>
                    ) : null}
                  </View>
                  {selected ? (
                    <Check
                      size={scale(18)}
                      color={Colors.indigo}
                      strokeWidth={2.6}
                    />
                  ) : null}
                </Pressable>
              );
            }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export const SelectModal = memo(SelectModalInner) as typeof SelectModalInner;

export default SelectModal;
