import { useState } from 'react';

function UnitConverter() {
  const [category, setCategory] = useState('Length');
  const [fromUnit, setFromUnit] = useState('Meter');
  const [toUnit, setToUnit] = useState('Kilometer');
  const [value, setValue] = useState('1');
  const [result, setResult] = useState(null);

  const units = {
    Length: {
      Meter: 1,
      Kilometer: 1000,
      Centimeter: 0.01,
      Millimeter: 0.001,
      Mile: 1609.344,
      Foot: 0.3048,
      Inch: 0.0254,
    },
    Weight: {
      Kilogram: 1,
      Gram: 0.001,
      Milligram: 0.000001,
      Pound: 0.45359237,
      Ounce: 0.028349523125,
      Ton: 1000,
    },
    Temperature: {
      Celsius: 'C',
      Fahrenheit: 'F',
      Kelvin: 'K',
    },
  };

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);

    const firstUnit = Object.keys(units[newCategory])[0];
    const secondUnit = Object.keys(units[newCategory])[1];

    setFromUnit(firstUnit);
    setToUnit(secondUnit);
    setResult(null);
  };

  const convertTemperature = (number, from, to) => {
    let celsius;

    if (from === 'Celsius') celsius = number;
    else if (from === 'Fahrenheit') celsius = (number - 32) * 5 / 9;
    else celsius = number - 273.15;

    if (to === 'Celsius') return celsius;
    if (to === 'Fahrenheit') return (celsius * 9 / 5) + 32;

    return celsius + 273.15;
  };

  const handleConvert = () => {
    if (value.trim() === '' || !Number.isFinite(Number(value))) {
      setResult('Please enter a valid number.');
      return;
    }

    const number = Number(value);
    let converted;

    if (category === 'Temperature') {
      converted = convertTemperature(number, fromUnit, toUnit);
    } else {
      converted = (number * units[category][fromUnit]) / units[category][toUnit];
    }

    setResult(
      `${number} ${fromUnit} = ${Number(converted.toFixed(8))} ${toUnit}`
    );
  };

  const handleClear = () => {
    setValue('');
    setResult(null);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-purple-700 text-center mb-2">
          Unit Converter
        </h1>

        <p className="text-gray-500 text-center mb-6">
          Convert different units quickly and easily.
        </p>

        <label className="block font-semibold text-gray-700 mb-2">
          Select Category
        </label>

        <select
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          {Object.keys(units).map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <label className="block font-semibold text-gray-700 mb-2">
          Enter Value
        </label>

        <input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter a number"
          className="w-full border border-gray-300 rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block font-semibold text-gray-700 mb-2">
              From
            </label>

            <select
              value={fromUnit}
              onChange={(e) => {
                setFromUnit(e.target.value);
                setResult(null);
              }}
              className="w-full border border-gray-300 rounded-lg p-3"
            >
              {Object.keys(units[category]).map((unit) => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-2">
              To
            </label>

            <select
              value={toUnit}
              onChange={(e) => {
                setToUnit(e.target.value);
                setResult(null);
              }}
              className="w-full border border-gray-300 rounded-lg p-3"
            >
              {Object.keys(units[category]).map((unit) => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleConvert}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition"
          >
            Convert
          </button>

          <button
            onClick={handleClear}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 rounded-lg transition"
          >
            Clear
          </button>
        </div>

        {result !== null && (
          <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg text-center">
            <h2 className="font-semibold text-purple-700 mb-2">Result</h2>
            <p className="text-lg font-bold text-gray-800 break-words">
              {result}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default UnitConverter;