
import { useState } from 'react';
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits';

function PercentageCalculator() {
  const [percentage, setPercentage] = useState('');
  const [number, setNumber] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Percentage Calculator')
  );

  const calculatePercentage = () => {
    setError('');
    setResult(null);

    if (percentage.trim() === '' || number.trim() === '') {
      setError('Please enter both values.');
      return;
    }

    const p = Number(percentage);
    const n = Number(number);

    if (!Number.isFinite(p) || !Number.isFinite(n)) {
      setError('Please enter valid numbers.');
      return;
    }

    const currentUsage = getUsageStatus('Percentage Calculator');
    setUsage(currentUsage);

    if (!currentUsage.allowed) {
      setError(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      );
      return;
    }

    const calculatedResult = (p / 100) * n;

    if (!Number.isFinite(calculatedResult)) {
      setError('Unable to calculate. Please check your values.');
      return;
    }

    const recorded = recordToolUsage('Percentage Calculator');

    if (!recorded) {
      setUsage(getUsageStatus('Percentage Calculator'));
      setError('Daily usage limit reached. Please try again tomorrow.');
      return;
    }

    setResult(calculatedResult);
    setUsage(getUsageStatus('Percentage Calculator'));
  };

  const clearAll = () => {
    setPercentage('');
    setNumber('');
    setResult(null);
    setError('');
    setUsage(getUsageStatus('Percentage Calculator'));
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-lg border border-purple-100 p-6">
        <h2 className="text-2xl font-bold text-purple-700 mb-2">
          Percentage Calculator
        </h2>

        <p className="text-gray-600 mb-4">
          Calculate what percentage of a number is.
        </p>

        <p className="text-purple-700 text-sm font-semibold mb-5">
          Today's remaining uses: {usage.totalRemaining} / 10 total
          {' | '}
          {usage.toolRemaining} / 3 for Percentage Calculator
        </p>

        <label className="block text-gray-700 font-medium mb-2">
          Percentage (%)
        </label>
        <input
          type="number"
          placeholder="Enter percentage"
          value={percentage}
          onChange={(e) => {
            setPercentage(e.target.value);
            setResult(null);
            setError('');
          }}
          className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        <label className="block text-gray-700 font-medium mb-2">
          Number
        </label>
        <input
          type="number"
          placeholder="Enter number"
          value={number}
          onChange={(e) => {
            setNumber(e.target.value);
            setResult(null);
            setError('');
          }}
          className="w-full border border-gray-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        <div className="flex gap-3 flex-wrap">
          <button
            onClick={calculatePercentage}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Calculate
          </button>

          <button
            onClick={clearAll}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold px-6 py-3 rounded-lg transition"
          >
            Clear
          </button>
        </div>

        {error && (
          <p className="text-red-600 mt-4 font-medium">{error}</p>
        )}

        {result !== null && (
          <div className="mt-6 bg-purple-50 border border-purple-200 rounded-xl p-5">
            <h3 className="text-lg font-bold text-purple-800 mb-2">
              Result
            </h3>
            <p className="text-3xl font-bold text-purple-700 break-words">
              {Number(result.toFixed(8)).toLocaleString('en-IN')}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {percentage}% of {number}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PercentageCalculator;
