import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NumberFormat } from './money-format';

describe('NumberFormat arithmetic', () => {
  it('subtracts numbers and NumberFormat values', () => {
    assert.equal(new NumberFormat(100).minus(30, new NumberFormat(20)).toFloat(), 50);
  });

  it('returns null variation when the previous value is zero', () => {
    assert.equal(new NumberFormat(10).variationFrom(new NumberFormat(0)), null);
    assert.equal(new NumberFormat(150).variationFrom(new NumberFormat(100))?.toFloat(), 50);
  });

  it('averages the variation between each consecutive value', () => {
    const series = [100, 150, 75].map(value => new NumberFormat(value));
    // (50% + -50%) / 2
    assert.equal(NumberFormat.averageVariation(series)?.toFloat(), 0);
  });

  it('returns null average with fewer than two values', () => {
    assert.equal(NumberFormat.averageVariation([new NumberFormat(100)]), null);
  });
});
