/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Image } from 'react-native';
import App from '../App';

describe('App splash overlay', () => {
  test('shows the wicket animation once on startup', async () => {
    jest.useFakeTimers();
    let tree!: ReactTestRenderer.ReactTestRenderer;
    try {
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<App />);
      });
      const splash = () =>
        tree.root
          .findAllByType(Image)
          .filter(image => image.props.accessibilityLabel === 'InningsHQ');
      expect(splash()).toHaveLength(1);
      await ReactTestRenderer.act(async () => splash()[0].props.onLoad());
      await ReactTestRenderer.act(async () => {
        jest.advanceTimersByTime(2320);
      });
      expect(splash()).toHaveLength(0);
    } finally {
      await ReactTestRenderer.act(async () => tree?.unmount());
      jest.useRealTimers();
    }
  });

  test('dismisses immediately when splash image errors', async () => {
    jest.useFakeTimers();
    let tree!: ReactTestRenderer.ReactTestRenderer;
    try {
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<App />);
      });
      const splash = () =>
        tree.root
          .findAllByType(Image)
          .filter(image => image.props.accessibilityLabel === 'InningsHQ');
      expect(splash()).toHaveLength(1);
      await ReactTestRenderer.act(async () => splash()[0].props.onError());
      expect(splash()).toHaveLength(0);
    } finally {
      await ReactTestRenderer.act(async () => tree?.unmount());
      jest.useRealTimers();
    }
  });

  test('recovers automatically at 4000ms if image decoding stalls', async () => {
    jest.useFakeTimers();
    let tree!: ReactTestRenderer.ReactTestRenderer;
    try {
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<App />);
      });
      const splash = () =>
        tree.root
          .findAllByType(Image)
          .filter(image => image.props.accessibilityLabel === 'InningsHQ');
      expect(splash()).toHaveLength(1);
      await ReactTestRenderer.act(async () => {
        jest.advanceTimersByTime(4000);
      });
      expect(splash()).toHaveLength(0);
    } finally {
      await ReactTestRenderer.act(async () => tree?.unmount());
      jest.useRealTimers();
    }
  });
});
