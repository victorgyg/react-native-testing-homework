/// <reference path="../../test/integration/global.d.ts" />
import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import RegisterModal from '../../screens/RegisterModal';
import {
  mockRegisterSuccess,
  clearAllStorage,
  expectStorageToContain,
  getStoredLotteryIds,
  resetAllMocks,
  mockApiError,
} from '../../test/integration/helpers';

const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      goBack: mockGoBack,
    }),
    useRoute: () => ({
      params: {
        selectedLotteries: ['lottery-1', 'lottery-2'],
      },
    }),
  };
});

describe('Registration Flow Integration Tests', () => {
  beforeEach(async () => {
    await clearAllStorage();
    resetAllMocks();
    mockGoBack.mockClear();
  });

  afterEach(async () => {
    await clearAllStorage();
    resetAllMocks();
  });

  it('should integrate form validation, parallel API calls, and AsyncStorage persistence', async () => {
    mockRegisterSuccess();

    const { getByPlaceholderText, getByRole } = render(<RegisterModal />);

    const nameInput = getByPlaceholderText('Enter your name');
    await act(async () => {
      fireEvent.changeText(nameInput, 'Joe');
    });

    await waitFor(() => {
      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    await act(async () => {
      fireEvent.changeText(nameInput, 'John Doe');
    });

    await waitFor(() => {
      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(false);
    });

    const button = getByRole('button');
    await act(async () => {
      fireEvent.press(button);
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/register'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'John Doe', lotteryId: 'lottery-1' }),
      })
    );

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/register'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'John Doe', lotteryId: 'lottery-2' }),
      })
    );

    await waitFor(async () => {
      const stored = await getStoredLotteryIds();
      expect(stored).toHaveLength(2);
    });

    await expectStorageToContain(['lottery-1', 'lottery-2']);

    await waitFor(() => {
      expect(mockGoBack).toHaveBeenCalled();
    });
  });

  it('should handle API errors and display error message', async () => {
    mockApiError(500, 'Internal Server Error');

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

  it('should handle partial registration failure atomically', async () => {
    let callCount = 0;
    global.fetch = jest.fn(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          json: async () => ({}),
        } as Response);
      } else {
        return Promise.resolve({
          ok: false,
          status: 500,
          statusText: 'Internal Server Error',
          json: async () => ({ error: 'Server error' }),
        } as Response);
      }
    }) as jest.Mock;

    const { getByPlaceholderText, getByRole, getByText } = render(<RegisterModal />);

    const nameInput = getByPlaceholderText('Enter your name');
    await act(async () => {
      fireEvent.changeText(nameInput, 'Jane Smith');
    });

    const button = getByRole('button');
    await act(async () => {
      fireEvent.press(button);
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    await waitFor(() => {
      expect(getByText('error')).toBeTruthy();
    });

    const stored = await getStoredLotteryIds();
    expect(stored).toHaveLength(0);

    expect(mockGoBack).not.toHaveBeenCalled();
  });
});
