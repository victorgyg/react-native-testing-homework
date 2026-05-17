import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import SearchInput from '../../components/SearchInput';

describe('SearchInput', () => {
  it('should render with placeholder text', () => {
    const { getByPlaceholderText } = render(
      <SearchInput value="" onSearch={() => {}} />
    );

    const input = getByPlaceholderText('Filter lotteries');
    expect(input).toBeTruthy();
  });

  it('should display the value prop', () => {
    const { getByDisplayValue } = render(
      <SearchInput value="test value" onSearch={() => {}} />
    );

    const input = getByDisplayValue('test value');
    expect(input).toBeTruthy();
  });

  it('should call onSearch when text changes', () => {
    const onSearchMock = jest.fn();
    const { getByLabelText } = render(
      <SearchInput value="" onSearch={onSearchMock} />
    );

    const input = getByLabelText('Text input field');
    fireEvent.changeText(input, 'new search');

    expect(onSearchMock).toHaveBeenCalledWith('new search');
  });

  it('should render search icon', () => {
    const { UNSAFE_getByType } = render(
      <SearchInput value="" onSearch={() => {}} />
    );
    const { Ionicons } = require('@expo/vector-icons');

    const icon = UNSAFE_getByType(Ionicons);
    expect(icon.props.name).toBe('search');
    expect(icon.props.size).toBe(16);
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with empty value', () => {
      const { toJSON } = render(
        <SearchInput value="" onSearch={() => {}} />
      );
      expect(toJSON()).toMatchSnapshot();
    });

    it('should match snapshot with search value', () => {
      const { toJSON } = render(
        <SearchInput value="Mega Prize" onSearch={() => {}} />
      );
      expect(toJSON()).toMatchSnapshot();
    });
  });
});
