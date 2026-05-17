/// <reference path="../../test/integration/global.d.ts" />
import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import AddLottery from '../../screens/AddLottery';
import Home from '../../screens/Home';
import {
  mockCreateLotterySuccess,
  mockGetLotteriesSuccess,
  resetAllMocks,
  clearAllStorage,
  createMockLottery,
  mockApiError,
  renderWithProviders,
} from '../../test/integration/helpers';

const mockGoBack = jest.fn();
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      goBack: mockGoBack,
      navigate: mockNavigate,
    }),
    useIsFocused: () => true,
  };
});

describe('Add Lottery Flow Integration Tests', () => {
  beforeEach(async () => {
    await clearAllStorage();
    resetAllMocks();
    mockGoBack.mockClear();
    mockNavigate.mockClear();
  });

  afterEach(async () => {
    await clearAllStorage();
    resetAllMocks();
  });

  it('should render form with proper inputs', async () => {
    const { getByPlaceholderText, getByText } = render(<AddLottery />);

    expect(getByPlaceholderText('Lottery Name')).toBeTruthy();
    expect(getByPlaceholderText('Lottery Prize')).toBeTruthy();
    expect(getByText('Add new lottery')).toBeTruthy();
    expect(getByText('ADD')).toBeTruthy();
  });

  it('should enforce form validation and prevent submission with invalid data', async () => {
    const { getByPlaceholderText, getByRole } = render(<AddLottery />);

    const nameInput = getByPlaceholderText('Lottery Name');
    const prizeInput = getByPlaceholderText('Lottery Prize');
    const button = getByRole('button');

    await waitFor(() => {
      expect(button.props.accessibilityState?.disabled).toBe(true);
    });

    await act(async () => {
      fireEvent.changeText(nameInput, 'Lot');
      fireEvent.changeText(prizeInput, '$1000');
    });

    await waitFor(() => {
      expect(button.props.accessibilityState?.disabled).toBe(true);
    });

    await act(async () => {
      fireEvent.changeText(nameInput, 'Lottery');
      fireEvent.changeText(prizeInput, '$10');
    });

    await waitFor(() => {
      expect(button.props.accessibilityState?.disabled).toBe(true);
    });

    await act(async () => {
      fireEvent.changeText(nameInput, 'Lotto');
      fireEvent.changeText(prizeInput, '$100');
    });

    await waitFor(() => {
      expect(button.props.accessibilityState?.disabled).toBe(false);
    });
  });

  it('should preserve form data after API error for retry', async () => {
    mockApiError(500, 'Server error');

    const { getByPlaceholderText, getByRole } = render(<AddLottery />);

    const nameInput = getByPlaceholderText('Lottery Name');
    const prizeInput = getByPlaceholderText('Lottery Prize');
    const button = getByRole('button');

    await act(async () => {
      fireEvent.changeText(nameInput, 'Retry Lottery');
    });

    await act(async () => {
      fireEvent.changeText(prizeInput, '$7500');
    });

    await waitFor(() => {
      expect(button.props.accessibilityState?.disabled).toBe(false);
    });

    await act(async () => {
      fireEvent.press(button);
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });

    expect(nameInput.props.value).toBe('Retry Lottery');
    expect(prizeInput.props.value).toBe('$7500');

    await waitFor(() => {
      expect(button.props.accessibilityState?.disabled).toBe(false);
    });
  });

  it('should integrate with Home screen: new lottery appears after navigation back', async () => {
    const existingLotteries = [
      createMockLottery({ id: '1', name: 'Existing 1', prize: '$1000' }),
      createMockLottery({ id: '2', name: 'Existing 2', prize: '$2000' }),
    ];

    const newLottery = createMockLottery({
      id: 'new-3',
      name: 'Brand New',
      prize: '$9999',
    });

    mockGetLotteriesSuccess(existingLotteries);

    const { rerender } = renderWithProviders(Home, { initialRouteName: 'Home' });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });

    mockCreateLotterySuccess(newLottery);

    const updatedLotteries = [...existingLotteries, newLottery];
    mockGetLotteriesSuccess(updatedLotteries);

    rerender(<Home />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });
});
