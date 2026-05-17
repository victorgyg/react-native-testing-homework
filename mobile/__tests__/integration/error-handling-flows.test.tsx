/// <reference path="../../test/integration/global.d.ts" />
import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import Home from '../../screens/Home';
import AddLottery from '../../screens/AddLottery';
import RegisterModal from '../../screens/RegisterModal';
import {
  mockGetLotteriesSuccess,
  mockApiError,
  mockNetworkError,
  resetAllMocks,
  clearAllStorage,
  getStoredLotteryIds,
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
    useRoute: () => ({
      params: {
        selectedLotteries: ['lottery-1', 'lottery-2'],
      },
    }),
    useIsFocused: () => true,
  };
});

describe('Error Handling Flows Integration Tests', () => {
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

  describe('Lottery Fetch Errors', () => {
    it('should handle network error during lottery fetch', async () => {
      mockNetworkError('Network request failed');

      const { UNSAFE_root } = render(<Home />);

      expect(global.fetch).toHaveBeenCalled();

      expect(UNSAFE_root).toBeTruthy();
    });
  });

  describe('Registration Errors', () => {
    it('should handle network error during registration and keep modal open', async () => {
      mockNetworkError('Failed to register');

      const { getByPlaceholderText, getByRole, getByText } = render(<RegisterModal />);

      const nameInput = getByPlaceholderText('Enter your name');
      await act(async () => {
        fireEvent.changeText(nameInput, 'John Doe');
      });

      const button = getByRole('button');
      await act(async () => {
        fireEvent.press(button);
      });

      await waitFor(() => {
        expect(getByText('error')).toBeTruthy();
      });

      expect(mockGoBack).not.toHaveBeenCalled();

      const stored = await getStoredLotteryIds();
      expect(stored).toHaveLength(0);
    });

    it('should allow user to retry after registration error', async () => {
      mockApiError(503, 'Service Unavailable');

      const { getByPlaceholderText, getByRole, getByText } = render(
        <RegisterModal />
      );

      const nameInput = getByPlaceholderText('Enter your name');
      await act(async () => {
        fireEvent.changeText(nameInput, 'Retry User');
      });

      const button = getByRole('button');
      await act(async () => {
        fireEvent.press(button);
      });

      await waitFor(() => {
        expect(getByText('error')).toBeTruthy();
      });

      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: async () => ({}),
        } as Response)
      ) as jest.Mock;

      await act(async () => {
        fireEvent.press(button);
      });

      await waitFor(() => {
        expect(mockGoBack).toHaveBeenCalled();
      });

      const stored = await getStoredLotteryIds();
      expect(stored).toHaveLength(2);
    });

    it('should handle partial registration failure (atomicity)', async () => {
      let callCount = 0;
      global.fetch = jest.fn(() => {
        callCount++;
        if (callCount === 1) {
          return Promise.resolve({
            ok: true,
            json: async () => ({}),
          } as Response);
        } else {
          return Promise.resolve({
            ok: false,
            status: 500,
            statusText: 'Internal Server Error',
            json: async () => ({ error: 'Failed' }),
          } as Response);
        }
      }) as jest.Mock;

      const { getByPlaceholderText, getByRole, getByText } = render(<RegisterModal />);

      const nameInput = getByPlaceholderText('Enter your name');
      await act(async () => {
        fireEvent.changeText(nameInput, 'Atomic Test');
      });

      const button = getByRole('button');
      await act(async () => {
        fireEvent.press(button);
      });

      await waitFor(() => {
        expect(getByText('error')).toBeTruthy();
      });

      expect(global.fetch).toHaveBeenCalledTimes(2);

      const stored = await getStoredLotteryIds();
      expect(stored).toHaveLength(0);

      expect(mockGoBack).not.toHaveBeenCalled();
    });
  });
});
