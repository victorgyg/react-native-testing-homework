import { renderHook, waitFor, act } from '@testing-library/react-native';
import { useNewLottery } from '../../hooks/useNewLottery';
import * as LotteryService from '../../services/lottery';

jest.mock('../../services/lottery');

describe('useNewLottery', () => {
  const mockLottery = {
    id: '1',
    name: 'New Lottery',
    prize: 'Grand Prize',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with undefined data, loading false, and no error', () => {
    const { result } = renderHook(() => useNewLottery());

    expect(result.current.data).toBeUndefined();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeUndefined();
  });

  it('should create a new lottery successfully', async () => {
    (LotteryService.createNewLottery as jest.Mock).mockResolvedValue(mockLottery);

    const { result } = renderHook(() => useNewLottery());

    const lotteryData = {
      name: 'New Lottery',
      prize: 'Grand Prize',
    };

    await act(async () => {
      await result.current.createNewLottery(lotteryData);
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(LotteryService.createNewLottery).toHaveBeenCalledWith(lotteryData);
    expect(result.current.data).toEqual(mockLottery);
    expect(result.current.error).toBeUndefined();
  });

  it('should set loading to true while creating lottery', async () => {
    (LotteryService.createNewLottery as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockLottery), 100))
    );

    const { result } = renderHook(() => useNewLottery());

    act(() => {
      result.current.createNewLottery({
        name: 'New Lottery',
        prize: 'Grand Prize',
      });
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(true);
    });
  });

  it('should handle errors when creating lottery', async () => {
    const errorMessage = 'Failed to create lottery';
    (LotteryService.createNewLottery as jest.Mock).mockRejectedValue(
      new Error(errorMessage)
    );

    const { result } = renderHook(() => useNewLottery());

    await act(async () => {
      await expect(
        result.current.createNewLottery({
          name: 'New Lottery',
          prize: 'Grand Prize',
        })
      ).rejects.toThrow(errorMessage);
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(errorMessage);
    });

    expect(result.current.data).toBeUndefined();
  });

  it('should clear previous error when creating new lottery', async () => {
    (LotteryService.createNewLottery as jest.Mock)
      .mockRejectedValueOnce(new Error('First error'))
      .mockResolvedValueOnce(mockLottery);

    const { result } = renderHook(() => useNewLottery());

    await act(async () => {
      await expect(
        result.current.createNewLottery({
          name: 'Failed Lottery',
          prize: 'Prize',
        })
      ).rejects.toThrow('First error');
    });

    await waitFor(() => {
      expect(result.current.error).toBe('First error');
    });

    await act(async () => {
      await result.current.createNewLottery({
        name: 'New Lottery',
        prize: 'Grand Prize',
      });
    });

    await waitFor(() => {
      expect(result.current.error).toBeUndefined();
      expect(result.current.data).toEqual(mockLottery);
    });
  });

  it('should update lottery data with each successful creation', async () => {
    const firstLottery = { ...mockLottery, id: '1', name: 'First Lottery' };
    const secondLottery = { ...mockLottery, id: '2', name: 'Second Lottery' };

    (LotteryService.createNewLottery as jest.Mock)
      .mockResolvedValueOnce(firstLottery)
      .mockResolvedValueOnce(secondLottery);

    const { result } = renderHook(() => useNewLottery());

    await act(async () => {
      await result.current.createNewLottery({
        name: 'First Lottery',
        prize: 'Prize',
      });
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(firstLottery);
    });

    await act(async () => {
      await result.current.createNewLottery({
        name: 'Second Lottery',
        prize: 'Prize',
      });
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(secondLottery);
    });
  });
});
