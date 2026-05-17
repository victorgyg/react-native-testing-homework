import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import LotteryList from '../../components/LotteryList';

describe('LotteryList', () => {
  const mockLotteries = [
    { id: '1', name: 'Lottery 1', prize: 'Prize 1', type: 'simple', status: 'running' as const },
    { id: '2', name: 'Lottery 2', prize: 'Prize 2', type: 'simple', status: 'running' as const },
    { id: '3', name: 'Lottery 3', prize: 'Prize 3', type: 'simple', status: 'finished' as const },
  ];

  const defaultProps = {
    lotteries: mockLotteries,
    loading: false,
    onPress: jest.fn(),
    selectedLotteries: [],
    registeredLotteries: [],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render lottery items', () => {
    const { getByText } = render(<LotteryList {...defaultProps} />);

    expect(getByText('Lottery 1')).toBeTruthy();
    expect(getByText('Lottery 2')).toBeTruthy();
    expect(getByText('Lottery 3')).toBeTruthy();
  });

  it('should render title and search input', () => {
    const { getByText, getByPlaceholderText } = render(
      <LotteryList {...defaultProps} />
    );

    expect(getByText('Lotteries')).toBeTruthy();
    expect(getByPlaceholderText('Filter lotteries')).toBeTruthy();
  });

  it('should call onPress when lottery item is pressed', () => {
    const onPressMock = jest.fn();
    const { getByText } = render(
      <LotteryList {...defaultProps} onPress={onPressMock} />
    );

    const lotteryItem = getByText('Lottery 1');
    fireEvent.press(lotteryItem.parent!);

    expect(onPressMock).toHaveBeenCalledWith('1');
  });

  it('should filter lotteries based on search input', () => {
    const { getByPlaceholderText, getByText, queryByText } = render(
      <LotteryList {...defaultProps} />
    );

    const searchInput = getByPlaceholderText('Filter lotteries');
    fireEvent.changeText(searchInput, 'Lottery 1');

    expect(getByText('Lottery 1')).toBeTruthy();
    expect(queryByText('Lottery 2')).toBeNull();
    expect(queryByText('Lottery 3')).toBeNull();
  });

  it('should show no results message when filter has no matches', () => {
    const { getByPlaceholderText, getByText } = render(
      <LotteryList {...defaultProps} />
    );

    const searchInput = getByPlaceholderText('Filter lotteries');
    fireEvent.changeText(searchInput, 'nonexistent');

    expect(getByText(/No search results for `nonexistent`/i)).toBeTruthy();
  });

  it('should show empty state when no lotteries exist', () => {
    const { getByText } = render(
      <LotteryList {...defaultProps} lotteries={[]} />
    );

    expect(getByText('There are no lotteries currently')).toBeTruthy();
  });

  it('should disable finished lotteries', () => {
    const onPressMock = jest.fn();
    const { getByText } = render(
      <LotteryList {...defaultProps} onPress={onPressMock} />
    );

    const finishedLottery = getByText('Lottery 3');
    fireEvent.press(finishedLottery.parent!);

    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('should disable registered lotteries', () => {
    const onPressMock = jest.fn();
    const { getByText } = render(
      <LotteryList
        {...defaultProps}
        registeredLotteries={['1']}
        onPress={onPressMock}
      />
    );

    const registeredLottery = getByText('Lottery 1');
    fireEvent.press(registeredLottery.parent!);

    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('should render running icon for running lotteries', () => {
    const { UNSAFE_getAllByType } = render(<LotteryList {...defaultProps} />);
    const { AntDesign } = require('@expo/vector-icons');

    const icons = UNSAFE_getAllByType(AntDesign);
    const syncIcon = icons.find((icon: any) => icon.props.name === 'sync');
    expect(syncIcon).toBeTruthy();
  });

  it('should render done icon for finished lotteries', () => {
    const { UNSAFE_getAllByType } = render(<LotteryList {...defaultProps} />);
    const { MaterialIcons } = require('@expo/vector-icons');

    const icons = UNSAFE_getAllByType(MaterialIcons);
    const doneIcon = icons.find((icon: any) => icon.props.name === 'done');
    expect(doneIcon).toBeTruthy();
  });
});
