/// <reference path="./global.d.ts" />
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { render } from '@testing-library/react-native';
import { ToastProvider } from 'react-native-toast-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Lottery, RootStackParamList } from '../../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

interface RenderWithProvidersOptions {
  initialRouteName?: keyof RootStackParamList;
  initialParams?: any;
  screens?: {
    Home?: React.ComponentType<any>;
    AddLottery?: React.ComponentType<any>;
    Register?: React.ComponentType<any>;
  };
}

export function renderWithProviders(
  Component: React.ComponentType<any>,
  options: RenderWithProvidersOptions = {}
) {
  const { initialRouteName = 'Home', initialParams, screens = {} } = options;

  const TestComponent = () => (
    <ToastProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName={initialRouteName}>
          <Stack.Screen name="Home" component={screens.Home || Component} />
          <Stack.Screen name="AddLottery" component={screens.AddLottery || Component} />
          <Stack.Screen
            name="Register"
            component={screens.Register || Component}
            initialParams={initialParams}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </ToastProvider>
  );

  return render(<TestComponent />);
}

export function mockGetLotteriesSuccess(lotteries: Lottery[]) {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: async () => lotteries,
    })
  ) as jest.Mock;
}

export function mockCreateLotterySuccess(lottery: Lottery) {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: async () => lottery,
    })
  ) as jest.Mock;
}

export function mockRegisterSuccess() {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => ({}),
    } as Response)
  ) as jest.Mock;
}

export function mockApiError(status: number, message: string) {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: false,
      status,
      statusText: message,
      json: async () => ({ error: message }),
    })
  ) as jest.Mock;
}

export function mockNetworkError(message = 'Network request failed') {
  global.fetch = jest.fn(() =>
    Promise.reject(new Error(message))
  ) as jest.Mock;
}

export function resetAllMocks() {
  jest.clearAllMocks();
  if (global.fetch && jest.isMockFunction(global.fetch)) {
    (global.fetch as jest.Mock).mockClear();
  }
}

const STORAGE_KEY = '@selectedLotteries';

export async function setupStorageWithRegistrations(lotteryIds: string[]) {
  const existingData = await AsyncStorage.getItem(STORAGE_KEY);
  const existing = existingData ? JSON.parse(existingData) : [];
  const combined = Array.from(new Set([...existing, ...lotteryIds]));
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(combined));
}

export async function expectStorageToContain(lotteryIds: string[]) {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  expect(data).toBeTruthy();
  const stored = JSON.parse(data!);
  lotteryIds.forEach(id => {
    expect(stored).toContain(id);
  });
}

export async function expectStorageNotToContain(lotteryIds: string[]) {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  if (!data) {
    return;
  }
  const stored = JSON.parse(data);
  lotteryIds.forEach(id => {
    expect(stored).not.toContain(id);
  });
}

export async function clearAllStorage() {
  await AsyncStorage.clear();
}

export async function getStoredLotteryIds(): Promise<string[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function createMockLottery(overrides: Partial<Lottery> = {}): Lottery {
  return {
    id: `lottery-${Date.now()}-${Math.random()}`,
    name: 'Test Lottery',
    prize: '$1000',
    type: 'simple',
    status: 'running',
    ...overrides,
  };
}

export const mockLotteriesResponse: Lottery[] = [
  {
    id: 'lottery-1',
    name: 'Mega Jackpot',
    prize: '$10000',
    type: 'simple',
    status: 'running',
  },
  {
    id: 'lottery-2',
    name: 'Weekly Draw',
    prize: '$5000',
    type: 'simple',
    status: 'running',
  },
  {
    id: 'lottery-3',
    name: 'Daily Lucky',
    prize: '$1000',
    type: 'simple',
    status: 'running',
  },
  {
    id: 'lottery-4',
    name: 'Monthly Prize',
    prize: '$25000',
    type: 'simple',
    status: 'running',
  },
];

export const mockUserData = {
  name: 'John Doe',
  email: 'john@example.com',
  age: '25',
};
