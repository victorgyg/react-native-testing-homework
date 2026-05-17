import { renderHook, waitFor, act } from '@testing-library/react-native';
import useLotteryRegister from '../../hooks/useLotteryRegister';
import * as LotteryService from '../../services/lottery';
import useAsyncStorage from '../../hooks/useAsyncStorage';

jest.mock('../../services/lottery');
jest.mock('../../hooks/useAsyncStorage');

describe('useLotteryRegister', () => {
  const mockStoreData = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAsyncStorage as jest.Mock).mockReturnValue({
      storeData: mockStoreData,
    });
  });

  it('should initialize with loading false and no error', () => {
    const { result } = renderHook(() => useLotteryRegister());

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeUndefined();
  });

  it('should register to lotteries successfully', async () => {
    const mockRegistrations = [
      { id: '1', name: 'John', lotteryId: 'lottery1' },
      { id: '2', name: 'John', lotteryId: 'lottery2' },
    ];

    (LotteryService.registerToLottery as jest.Mock).mockResolvedValue(mockRegistrations[0]);

    const { result } = renderHook(() => useLotteryRegister());

    const registrationData = {
      name: 'John',
      lotteries: ['lottery1', 'lottery2'],
    };

    let response;
    await act(async () => {
      response = await result.current.registerToLotteries(registrationData);
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(LotteryService.registerToLottery).toHaveBeenCalledTimes(2);
    expect(LotteryService.registerToLottery).toHaveBeenCalledWith({
      name: 'John',
      lotteryId: 'lottery1',
    });
    expect(LotteryService.registerToLottery).toHaveBeenCalledWith({
      name: 'John',
      lotteryId: 'lottery2',
    });
    expect(mockStoreData).toHaveBeenCalledWith(['lottery1', 'lottery2']);
    expect(response).toBeDefined();
  });

  it('should set loading to true while registering', async () => {
    (LotteryService.registerToLottery as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({}), 100))
    );

    const { result } = renderHook(() => useLotteryRegister());

    act(() => {
      result.current.registerToLotteries({
        name: 'John',
        lotteries: ['lottery1'],
      });
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(true);
    });
  });

  it('should handle errors when registering to lotteries', async () => {
    const errorMessage = 'Registration failed';
    (LotteryService.registerToLottery as jest.Mock).mockRejectedValue(
      new Error(errorMessage)
    );

    const { result } = renderHook(() => useLotteryRegister());

    await act(async () => {
      await expect(
        result.current.registerToLotteries({
          name: 'John',
          lotteries: ['lottery1'],
        })
      ).rejects.toThrow(errorMessage);
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(errorMessage);
    });

    expect(mockStoreData).not.toHaveBeenCalled();
  });

  it('should clear previous error when registering again', async () => {
    (LotteryService.registerToLottery as jest.Mock)
      .mockRejectedValueOnce(new Error('First error'))
      .mockResolvedValueOnce({});

    const { result } = renderHook(() => useLotteryRegister());

    await act(async () => {
      await expect(
        result.current.registerToLotteries({
          name: 'John',
          lotteries: ['lottery1'],
        })
      ).rejects.toThrow('First error');
    });

    await waitFor(() => {
      expect(result.current.error).toBe('First error');
    });

    await act(async () => {
      await result.current.registerToLotteries({
        name: 'John',
        lotteries: ['lottery2'],
      });
    });

    await waitFor(() => {
      expect(result.current.error).toBeUndefined();
      expect(result.current.loading).toBe(false);
    });
  });

  it('should register to multiple lotteries in parallel', async () => {
    const lotteryIds = ['lottery1', 'lottery2', 'lottery3'];
    (LotteryService.registerToLottery as jest.Mock).mockResolvedValue({});

    const { result } = renderHook(() => useLotteryRegister());

    await act(async () => {
      await result.current.registerToLotteries({
        name: 'John',
        lotteries: lotteryIds,
      });
    });

    expect(LotteryService.registerToLottery).toHaveBeenCalledTimes(3);
    expect(mockStoreData).toHaveBeenCalledWith(lotteryIds);
  });
});
