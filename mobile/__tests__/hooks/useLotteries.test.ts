import { renderHook, waitFor, act } from '@testing-library/react-native';
import useLotteries from '../../hooks/useLotteries';
import * as LotteryService from '../../services/lottery';

jest.mock('../../services/lottery');

describe('useLotteries', () => {
  const mockLotteries = [
    { id: '1', name: 'Lottery 1', prize: 'Prize 1' },
    { id: '2', name: 'Lottery 2', prize: 'Prize 2' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with empty data, loading false, and no error', async () => {
    (LotteryService.getLottieries as jest.Mock).mockResolvedValue([]);

    const { result } = renderHook(() => useLotteries());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual([]);
    expect(result.current.error).toBeUndefined();
  });

  it('should fetch lotteries on mount', async () => {
    (LotteryService.getLottieries as jest.Mock).mockResolvedValue(mockLotteries);

    const { result } = renderHook(() => useLotteries());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(LotteryService.getLottieries).toHaveBeenCalledTimes(1);
    expect(result.current.data).toEqual(mockLotteries);
    expect(result.current.error).toBeUndefined();
  });

  it('should set loading to true while fetching', async () => {
    (LotteryService.getLottieries as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockLotteries), 100))
    );

    const { result } = renderHook(() => useLotteries());

    await waitFor(() => {
      expect(result.current.loading).toBe(true);
    });
  });

  it('should handle errors when fetching lotteries', async () => {
    const errorMessage = 'Failed to fetch lotteries';
    (LotteryService.getLottieries as jest.Mock).mockRejectedValue(
      new Error(errorMessage)
    );

    const { result } = renderHook(() => useLotteries());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe(errorMessage);
    expect(result.current.data).toEqual([]);
  });

  it('should refetch lotteries when fetchLotteries is called', async () => {
    const initialLotteries = [mockLotteries[0]];
    const updatedLotteries = mockLotteries;

    (LotteryService.getLottieries as jest.Mock)
      .mockResolvedValueOnce(initialLotteries)
      .mockResolvedValueOnce(updatedLotteries);

    const { result } = renderHook(() => useLotteries());

    await waitFor(() => {
      expect(result.current.data).toEqual(initialLotteries);
    });

    await act(async () => {
      await result.current.fetchLotteries();
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(updatedLotteries);
    });

    expect(LotteryService.getLottieries).toHaveBeenCalledTimes(2);
  });

  it('should clear previous error when refetching', async () => {
    (LotteryService.getLottieries as jest.Mock)
      .mockRejectedValueOnce(new Error('First error'))
      .mockResolvedValueOnce(mockLotteries);

    const { result } = renderHook(() => useLotteries());

    await waitFor(() => {
      expect(result.current.error).toBe('First error');
    });

    await act(async () => {
      await result.current.fetchLotteries();
    });

    await waitFor(() => {
      expect(result.current.error).toBeUndefined();
      expect(result.current.data).toEqual(mockLotteries);
    });
  });
});
