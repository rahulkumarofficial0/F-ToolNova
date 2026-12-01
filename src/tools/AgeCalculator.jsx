
import { useState } from 'react';
import {
  getUsageStatus,
  recordToolUsage,
} from '../utils/usageLimits';

function AgeCalculator() {
  const [birthDate, setBirthDate] = useState('');
  const [age, setAge] = useState(null);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState(() =>
    getUsageStatus('Age Calculator')
  );

  const calculateAge = () => {
    setError('');
    setAge(null);

    if (!birthDate) {
      setError('Please select your date of birth.');
      return;
    }

    const birth = new Date(`${birthDate}T00:00:00`);
    const today = new Date();

    if (Number.isNaN(birth.getTime())) {
      setError('Please select a valid date of birth.');
      return;
    }

    if (birth > today) {
      setError('Date of birth cannot be in the future.');
      return;
    }

    const currentUsage = getUsageStatus('Age Calculator');
    setUsage(currentUsage);

    if (!currentUsage.allowed) {
      setError(
        'Daily usage limit reached! Free plan allows 3 uses of this tool and 10 total tool uses per day.'
      );
      return;
    }

    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const previousMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        0
      );
      days += previousMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    const recorded = recordToolUsage('Age Calculator');

    if (!recorded) {
      setUsage(getUsageStatus('Age Calculator'));
      setError('Daily usage limit reached. Please try again tomorrow.');
      return;
    }

    setAge({ years, months, days });
    setUsage(getUsageStatus('Age Calculator'));
  };

  const clearAll = () => {
    setBirthDate('');
    setAge(null);
    setError('');
    setUsage(getUsageStatus('Age Calculator'));
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-lg border border-purple-100 p-6">
        <h2 className="text-2xl font-bold text-purple-700 mb-2">
          Age Calculator
        </h2>

        <p className="text-gray-600 mb-4">
          Calculate your age in years, months and days.
        </p>

        <p className="text-purple-700 text-sm font-semibold mb-5">
          Today's remaining uses: {usage.totalRemaining} / 10 total
          {' | '}
          {usage.toolRemaining} / 3 for Age Calculator
        </p>

        <label className="block text-gray-700 font-medium mb-2">
          Enter Your Date of Birth
        </label>

        <input
          type="date"
          value={birthDate}
          max={new Date().toLocaleDateString('en-CA')}
          onChange={(e) => {
            setBirthDate(e.target.value);
            setAge(null);
            setError('');
          }}
          className="w-full border border-gray-300 rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        <div className="flex gap-3 flex-wrap">
          <button
            onClick={calculateAge}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Calculate Age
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

        {age && (
          <div className="mt-6 bg-purple-50 border border-purple-200 rounded-xl p-5">
            <h3 className="text-lg font-bold text-purple-800 mb-4">
              Your Age
            </h3>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white rounded-lg p-4">
                <p className="text-3xl font-bold text-purple-700">
                  {age.years}
                </p>
                <p className="text-sm text-gray-600">Years</p>
              </div>

              <div className="bg-white rounded-lg p-4">
                <p className="text-3xl font-bold text-purple-700">
                  {age.months}
                </p>
                <p className="text-sm text-gray-600">Months</p>
              </div>

              <div className="bg-white rounded-lg p-4">
                <p className="text-3xl font-bold text-purple-700">
                  {age.days}
                </p>
                <p className="text-sm text-gray-600">Days</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AgeCalculator;
