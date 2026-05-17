import { renderHook, waitFor, act } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useAsyncStorage from '../../hooks/useAsyncStorage';

jest.mock('@react-native-async-storage/async-storage');

const STORAGE_KEY = '@selectedLotteries';

describe('useAsyncStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with undefined storedData', () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

    const { result } = renderHook(() => useAsyncStorage());

    expect(result.current.storedData).toBeUndefined();
  });

  it('should load stored data on mount', async () => {
    const mockData = ['lottery1', 'lottery2'];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockData));

    const { result } = renderHook(() => useAsyncStorage());

    await waitFor(() => {
      expect(result.current.storedData).toEqual(mockData);
    });

    expect(AsyncStorage.getItem).toHaveBeenCalledWith(STORAGE_KEY);
  });

  it('should handle null stored data', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

    const { result } = renderHook(() => useAsyncStorage());

    await waitFor(() => {
      expect(result.current.storedData).toBeNull();
    });
  });

  it('should store new data', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

    const { result } = renderHook(() => useAsyncStorage());
    const newIds = ['lottery3', 'lottery4'];

    await act(async () => {
      await result.current.storeData(newIds);
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify(newIds)
    );
  });

  it('should append data to existing stored data', async () => {
    const existingData = ['lottery1', 'lottery2'];
    const newData = ['lottery3'];
    const expectedData = [...existingData, ...newData];

    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(existingData));
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

    const { result } = renderHook(() => useAsyncStorage());

    await act(async () => {
      await result.current.storeData(newData);
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify(expectedData)
    );
  });

  it('should handle errors when storing data', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    const error = new Error('Storage error');
    (AsyncStorage.getItem as jest.Mock).mockRejectedValue(error);

    const { result } = renderHook(() => useAsyncStorage());

    await act(async () => {
      await result.current.storeData(['lottery1']);
    });

    expect(consoleErrorSpy).toHaveBeenCalledWith(error);
    consoleErrorSpy.mockRestore();
  });

  it('should handle errors when getting stored data', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    const error = new Error('Get error');
    (AsyncStorage.getItem as jest.Mock).mockRejectedValue(error);

    renderHook(() => useAsyncStorage());

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(error);
    });

    consoleErrorSpy.mockRestore();
  });

  it('should refresh stored data when getStoredData is called', async () => {
    const initialData = ['lottery1'];
    const updatedData = ['lottery1', 'lottery2'];

    (AsyncStorage.getItem as jest.Mock)
      .mockResolvedValueOnce(JSON.stringify(initialData))
      .mockResolvedValueOnce(JSON.stringify(updatedData));

    const { result } = renderHook(() => useAsyncStorage());

    await waitFor(() => {
      expect(result.current.storedData).toEqual(initialData);
    });

    await act(async () => {
      await result.current.getStoredData();
    });

    await waitFor(() => {
      expect(result.current.storedData).toEqual(updatedData);
    });
  });
});
