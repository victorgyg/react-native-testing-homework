import { createNewLottery, getLottieries, registerToLottery } from '../../services/lottery';

const mockFetch = jest.fn();
globalThis.fetch = mockFetch as any;

describe('lottery service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (mockFetch as jest.Mock).mockClear();
  });

  describe('createNewLottery', () => {
    it('should create a new lottery successfully', async () => {
      const mockLottery = { id: '1', name: 'Test Lottery', prize: 'Test Prize' };
      (mockFetch as jest.Mock).mockResolvedValue({
        json: jest.fn().mockResolvedValue(mockLottery),
      });

      const result = await createNewLottery({
        name: 'Test Lottery',
        prize: 'Test Prize',
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/lotteries'),
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'simple',
            name: 'Test Lottery',
            prize: 'Test Prize',
          }),
        })
      );
      expect(result).toEqual(mockLottery);
    });

    it('should throw error when request fails', async () => {
      const error = new Error('Network error');
      (mockFetch as jest.Mock).mockRejectedValue(error);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(
        createNewLottery({ name: 'Test', prize: 'Prize' })
      ).rejects.toThrow(error);

      expect(consoleErrorSpy).toHaveBeenCalledWith(error);
      consoleErrorSpy.mockRestore();
    });
  });

  describe('getLottieries', () => {
    it('should fetch lotteries successfully', async () => {
      const mockLotteries = [
        { id: '1', name: 'Lottery 1', prize: 'Prize 1' },
        { id: '2', name: 'Lottery 2', prize: 'Prize 2' },
      ];
      (mockFetch as jest.Mock).mockResolvedValue({
        json: jest.fn().mockResolvedValue(mockLotteries),
      });

      const result = await getLottieries();

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/lotteries')
      );
      expect(result).toEqual(mockLotteries);
    });

    it('should throw error when request fails', async () => {
      const error = new Error('Network error');
      (mockFetch as jest.Mock).mockRejectedValue(error);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(getLottieries()).rejects.toThrow(error);

      expect(consoleErrorSpy).toHaveBeenCalledWith(error);
      consoleErrorSpy.mockRestore();
    });
  });

  describe('registerToLottery', () => {
    it('should register to lottery successfully', async () => {
      (mockFetch as jest.Mock).mockResolvedValue({
        ok: true,
      });

      await registerToLottery({ name: 'John', lotteryId: '123' });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/register'),
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name: 'John', lotteryId: '123' }),
        })
      );
    });

    it('should throw error when response is not ok', async () => {
      (mockFetch as jest.Mock).mockResolvedValue({
        ok: false,
        statusText: 'Bad Request',
      });
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(
        registerToLottery({ name: 'John', lotteryId: '123' })
      ).rejects.toThrow('Bad Request');

      expect(consoleErrorSpy).toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });

    it('should throw error when request fails', async () => {
      const error = new Error('Network error');
      (mockFetch as jest.Mock).mockRejectedValue(error);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(
        registerToLottery({ name: 'John', lotteryId: '123' })
      ).rejects.toThrow(error);

      expect(consoleErrorSpy).toHaveBeenCalledWith(error);
      consoleErrorSpy.mockRestore();
    });
  });
});
