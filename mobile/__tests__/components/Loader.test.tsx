import React from 'react';
import { render } from '@testing-library/react-native';
import Loader from '../../components/Loader';

describe('Loader', () => {
  it('should render ActivityIndicator', () => {
    const { UNSAFE_getByType } = render(<Loader />);
    const { ActivityIndicator } = require('react-native');

    const activityIndicator = UNSAFE_getByType(ActivityIndicator);
    expect(activityIndicator).toBeTruthy();
  });

  it('should have correct size and color props', () => {
    const { UNSAFE_getByType } = render(<Loader />);
    const { ActivityIndicator } = require('react-native');

    const activityIndicator = UNSAFE_getByType(ActivityIndicator);
    expect(activityIndicator.props.size).toBe('large');
    expect(activityIndicator.props.color).toBe('#1976d2');
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot', () => {
      const { toJSON } = render(<Loader />);
      expect(toJSON()).toMatchSnapshot();
    });
  });
});
