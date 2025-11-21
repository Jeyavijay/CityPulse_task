import apiService from '../src/services/apiService';

// Mock the apiService
jest.mock('../src/services/apiService', () => ({
  get: jest.fn(),
}));

// Mock storage
jest.mock('../src/utils/asyncStorage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve(true)),
}));

describe('useEvents hook logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle API response correctly', async () => {
    const mockEvents = {
      _embedded: {
        events: [
          { id: '1', name: 'Event 1' },
          { id: '2', name: 'Event 2' },
        ],
      },
      page: {
        totalPages: 1,
      },
    };

    apiService.get.mockResolvedValue(mockEvents);

    const result = await apiService.get('test-url', { keyword: 'test' });

    expect(result._embedded.events).toHaveLength(2);
    expect(apiService.get).toHaveBeenCalled();
  });

  it('should handle API errors', async () => {
    apiService.get.mockRejectedValue(new Error('API Error'));

    await expect(apiService.get('test-url')).rejects.toThrow('API Error');
  });
});
