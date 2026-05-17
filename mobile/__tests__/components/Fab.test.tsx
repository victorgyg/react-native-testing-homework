import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import FAB from '../../components/Fab';

describe('FAB', () => {
  it('should render correctly', () => {
    const { getByRole } = render(<FAB onPress={() => {}} />);

    const button = getByRole('button');
    expect(button).toBeTruthy();
  });

  it('should call onPress when pressed', () => {
    const onPressMock = jest.fn();
    const { getByRole } = render(<FAB onPress={onPressMock} />);

    const button = getByRole('button');
    fireEvent.press(button);

    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('should render add icon', () => {
    const { UNSAFE_getByType } = render(<FAB onPress={() => {}} />);
    const { Ionicons } = require('@expo/vector-icons');

    const icon = UNSAFE_getByType(Ionicons);
    expect(icon.props.name).toBe('add');
    expect(icon.props.size).toBe(30);
    expect(icon.props.color).toBe('#FFF');
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot', () => {
      const { toJSON } = render(<FAB onPress={() => {}} />);
      expect(toJSON()).toMatchSnapshot();
    });
  });
});
