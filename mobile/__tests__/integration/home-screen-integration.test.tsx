/// <reference path="../../test/integration/global.d.ts" />
import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import Home from '../../screens/Home';
import {
  mockGetLotteriesSuccess,
  resetAllMocks,
  clearAllStorage,
  createMockLottery,
  setupStorageWithRegistrations,
  mockLotteriesResponse,
} from '../../test/integration/helpers';

const mockNavigate = jest.fn();
let mockIsFocused = true;

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: mockNavigate,
    }),
    useIsFocused: () => mockIsFocused,
  };
});

describe('Home Screen Integration Tests', () => {
  beforeEach(async () => {
    await clearAllStorage();
    resetAllMocks();
    mockNavigate.mockClear();
    mockIsFocused = true;
  });

  afterEach(async () => {
    await clearAllStorage();
    resetAllMocks();
  });

  it('should fetch and display lotteries from API', async () => {
    const lotteries = [
      createMockLottery({ id: 'lottery-1', name: 'First Lottery', prize: '$1000' }),
      createMockLottery({ id: 'lottery-2', name: 'Second Lottery', prize: '$2000' }),
    ];

    mockGetLotteriesSuccess(lotteries);

    const { getByText } = render(<Home />);

    await waitFor(() => {
      expect(getByText('First Lottery')).toBeTruthy();
      expect(getByText('Second Lottery')).toBeTruthy();
      expect(getByText('$1000')).toBeTruthy();
      expect(getByText('$2000')).toBeTruthy();
    });

    expect(global.fetch).toHaveBeenCalled();
  });

  it('should show loading state during initial fetch', async () => {
    let resolveResponse: any;
    global.fetch = jest.fn(
      () =>
        new Promise((resolve) => {
          resolveResponse = resolve;
        })
    ) as jest.Mock;

    const { UNSAFE_queryAllByType } = render(<Home />);

    await waitFor(() => {
      const activityIndicators = UNSAFE_queryAllByType('ActivityIndicator' as any);
      expect(activityIndicators.length).toBeGreaterThan(0);
    });

    await act(async () => {
      resolveResponse({
        ok: true,
        json: async () => mockLotteriesResponse,
      });
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });
  });

  it('should load AsyncStorage data on mount', async () => {
    const lotteries = [
      createMockLottery({ id: 'lottery-1', name: 'Stored Lottery', prize: '$100' }),
    ];

    await setupStorageWithRegistrations(['lottery-1']);
    mockGetLotteriesSuccess(lotteries);

    const { getByText } = render(<Home />);

    await waitFor(() => {
      expect(getByText('Stored Lottery')).toBeTruthy();
    });

    expect(global.fetch).toHaveBeenCalled();
  });

  it('should show empty state when no lotteries exist', async () => {
    mockGetLotteriesSuccess([]);

    const { getByText } = render(<Home />);

    await waitFor(() => {
      expect(getByText('There are no lotteries currently')).toBeTruthy();
    });
  });

  it('should filter lotteries with search input', async () => {
    const lotteries = [
      createMockLottery({ id: 'l1', name: 'Mega Prize', prize: '$1000' }),
      createMockLottery({ id: 'l2', name: 'Small Jackpot', prize: '$500' }),
      createMockLottery({ id: 'l3', name: 'Mega Bonus', prize: '$2000' }),
    ];

    mockGetLotteriesSuccess(lotteries);

    const { getByText, getByPlaceholderText, queryByText } = render(<Home />);

    await waitFor(() => {
      expect(getByText('Mega Prize')).toBeTruthy();
      expect(getByText('Small Jackpot')).toBeTruthy();
      expect(getByText('Mega Bonus')).toBeTruthy();
    });

    const searchInput = getByPlaceholderText('Filter lotteries');
    await act(async () => {
      fireEvent.changeText(searchInput, 'Mega');
    });

    await waitFor(() => {
      expect(getByText('Mega Prize')).toBeTruthy();
      expect(getByText('Mega Bonus')).toBeTruthy();
      expect(queryByText('Small Jackpot')).toBeNull();
    });
  });
});
