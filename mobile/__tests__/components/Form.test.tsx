import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import Form from '../../components/Form';
import { useNewLottery } from '../../hooks/useNewLottery';

jest.mock('../../hooks/useNewLottery');

describe('Form', () => {
  const mockCreateNewLottery = jest.fn();
  const mockOnSubmit = jest.fn();
  const mockOnNavigateBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useNewLottery as jest.Mock).mockReturnValue({
      error: undefined,
      loading: false,
      createNewLottery: mockCreateNewLottery,
    });
  });

  it('should render form with title and inputs', () => {
    const { getByText, getByPlaceholderText } = render(
      <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
    );

    expect(getByText('Add new lottery')).toBeTruthy();
    expect(getByPlaceholderText('Lottery Name')).toBeTruthy();
    expect(getByPlaceholderText('Lottery Prize')).toBeTruthy();
  });

  it('should have disabled button initially', async () => {
    const { getByRole } = render(
      <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
    );

    await waitFor(() => {
      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });
  });

  it('should enable button when form is valid', async () => {
    const { getByPlaceholderText, getByRole } = render(
      <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
    );

    const nameInput = getByPlaceholderText('Lottery Name');
    const prizeInput = getByPlaceholderText('Lottery Prize');

    act(() => {
      fireEvent.changeText(nameInput, 'Test Lottery');
      fireEvent.changeText(prizeInput, 'Test Prize');
    });

    await waitFor(() => {
      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(false);
    });
  });

  it('should show validation errors when fields are touched with invalid values', async () => {
    const { getByPlaceholderText, getByRole } = render(
      <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
    );

    const nameInput = getByPlaceholderText('Lottery Name');
    const prizeInput = getByPlaceholderText('Lottery Prize');

    act(() => {
      fireEvent.changeText(nameInput, 'abc');
      fireEvent.changeText(prizeInput, 'Valid Prize');
    });

    await waitFor(() => {
      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });
  });

  it('should call createNewLottery and callbacks on valid submit', async () => {
    mockCreateNewLottery.mockResolvedValue({});

    const { getByPlaceholderText, getByText } = render(
      <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
    );

    const nameInput = getByPlaceholderText('Lottery Name');
    const prizeInput = getByPlaceholderText('Lottery Prize');

    act(() => {
      fireEvent.changeText(nameInput, 'Test Lottery');
      fireEvent.changeText(prizeInput, 'Test Prize');
    });

    await waitFor(() => {
      const button = getByText('ADD');
      act(() => {
        fireEvent.press(button);
      });
    });

    await waitFor(() => {
      expect(mockCreateNewLottery).toHaveBeenCalledWith({
        name: 'Test Lottery',
        prize: 'Test Prize',
      });
      expect(mockOnSubmit).toHaveBeenCalled();
      expect(mockOnNavigateBack).toHaveBeenCalled();
    });
  });

  it('should show loading indicator when submitting', () => {
    (useNewLottery as jest.Mock).mockReturnValue({
      error: undefined,
      loading: true,
      createNewLottery: mockCreateNewLottery,
    });

    const { UNSAFE_getByType } = render(
      <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
    );

    const { ActivityIndicator } = require('react-native');
    const loader = UNSAFE_getByType(ActivityIndicator);
    expect(loader).toBeTruthy();
  });

  it('should display error message when there is an error', () => {
    (useNewLottery as jest.Mock).mockReturnValue({
      error: 'Creation failed',
      loading: false,
      createNewLottery: mockCreateNewLottery,
    });

    const { getByText } = render(
      <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
    );

    expect(getByText('error')).toBeTruthy();
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot in initial state', () => {
      const { toJSON } = render(
        <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
      );
      expect(toJSON()).toMatchSnapshot();
    });

    it('should match snapshot with validation errors', async () => {
      const { toJSON, getByPlaceholderText, getByRole } = render(
        <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
      );

      const nameInput = getByPlaceholderText('Lottery Name');
      const prizeInput = getByPlaceholderText('Lottery Prize');

      await act(async () => {
        fireEvent.changeText(nameInput, 'abc');
        fireEvent.changeText(prizeInput, 'ab');
      });

      await waitFor(() => {
        const button = getByRole('button');
        expect(button.props.accessibilityState.disabled).toBe(true);
      });

      expect(toJSON()).toMatchSnapshot();
    });

    it('should match snapshot in loading state', async () => {
      (useNewLottery as jest.Mock).mockReturnValue({
        error: undefined,
        loading: true,
        createNewLottery: mockCreateNewLottery,
      });

      const { toJSON } = render(
        <Form onSubmit={mockOnSubmit} onNavigateBack={mockOnNavigateBack} />
      );

      await waitFor(() => {
        expect(toJSON()).toMatchSnapshot();
      });
    });
  });
});
