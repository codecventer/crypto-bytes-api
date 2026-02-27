//INDICATORS BY RECENT TRADES:
//MA (EMA / SMA)
export function calculateMovingAverageByTrades(data, period) {
  let periodTime;

  switch (period) {
    case "1":
      periodTime = 10;
      break;
    case "2":
      periodTime = 20;
      break;
    case "3":
      periodTime = 50;
      break;
  }

  if (data.asks.length === 0 || data.bids.length === 0) {
    return 0;
  }

  // extract bids & asks prices
  const askPrices = data.asks.map((ask) => parseFloat(ask.price));
  const bidPrices = data.bids.map((bid) => parseFloat(bid.price));

  // calculate moving average
  const askMovingAverage = calculateAverage(askPrices.slice(-periodTime));
  const bidMovingAverage = calculateAverage(bidPrices.slice(-periodTime));

  if (askMovingAverage > bidMovingAverage) {
    return 1;
  } else if (askMovingAverage < bidMovingAverage) {
    return 2;
  } else {
    return 0;
  }
}

function calculateAverage(prices) {
  const sum = prices.reduce((total, price) => total + price, 0);
  return sum / prices.length;
}

//MACD
export function calculateMACDByTrades(data) {
  const prices = data.asks.map((ask) => parseFloat(ask.price));

  // calculate 2-day EMA (initially 12)
  const twelveDayEMA = calculateEMA(prices, 2);

  // calculate 5-day EMA (initially 26)
  const twentySixDayEMA = calculateEMA(prices, 5);

  // calculate MACD line
  const macdLine = twelveDayEMA.map(
    (ema, index) => ema - twentySixDayEMA[index]
  );

  // calculate 9-day EMA of MACD line
  const signalLine = calculateEMA(macdLine, 9);

  // calculate MACD histogram
  const macdHistogram = macdLine.map((macd, index) => macd - signalLine[index]);

  // determine buy or sell order
  const lastHistogramValue = macdHistogram[macdHistogram.length - 1];

  if (lastHistogramValue > 0) {
    return 2;
  } else {
    return 1;
  }
}

function calculateEMA(data, period) {
  const multiplier = 2 / (period + 1);
  let ema = [data[0]];

  for (let i = 1; i < data.length; i++) {
    const previousEMA = ema[i - 1];
    ema[i] = data[i] * multiplier + previousEMA * (1 - multiplier);
  }

  return ema;
}

//RSI
export function calculatePairRSIByTrades(pair, data, period, sensitivity) {
  let threshold;

  switch (sensitivity) {
    case "1":
      threshold = 20;
      break;
    case "2":
      threshold = 30;
      break;
    case "3":
      threshold = 40;
      break;
  }

  try {
    const trades = data.trades.map((trade) => parseFloat(trade.price));
    const rsi = calculateRSI(trades, pair, period);

    if (rsi <= threshold) {
      return 2;
    } else if (rsi >= 100 - threshold) {
      return 1;
    } else {
      return 0;
    }
  } catch (error) {
    console.error("An error occurred trying to calculate RSI: ", error);
  }
}

function calculateRSI(data, pair, period) {
  let periodTime;

  switch (period) {
    case "1":
      periodTime = 14;
      break;
    case "2":
      periodTime = 20;
      break;
    case "3":
      periodTime = 30;
      break;
  }

  if (!Array.isArray(data) || data.length <= periodTime) {
    throw new Error(`Insufficient data for RSI calculation of ${pair}`);
  }

  const changes = [];
  for (let i = 1; i < data.length; i++) {
    const change = data[i] - data[i - 1];
    changes.push(change);
  }

  const gains = changes.filter((change) => change > 0);
  const losses = changes.filter((change) => change < 0);

  if (gains.length === 0) {
    return 0;
  }

  if (losses.length === 0) {
    return 100;
  }

  const avgGain = gains.reduce((sum, gain) => sum + gain, 0) / periodTime;
  const avgLoss = Math.abs(
    losses.reduce((sum, loss) => sum + loss, 0) / periodTime
  );

  const relativeStrength = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + relativeStrength);

  return rsi;
}

//Bollinger Bands
export function calculateBollingerBandsByTrades(data, period) {
  let periodTime;

  switch (period) {
    case "1":
      periodTime = 5;
      break;
    case "2":
      periodTime = 20;
      break;
    case "3":
      periodTime = 50;
      break;
  }

  const prices = data.trades.map((data) => parseFloat(data.price));

  // calculate Bollinger Bands indicators
  const sma = calculateSMA(prices, periodTime);
  const stdDev = calculateStandardDeviation(prices, sma, periodTime);
  const upperBand = sma.map((value, index) => value + 2 * stdDev[index]);
  const lowerBand = sma.map((value, index) => value - 2 * stdDev[index]);

  // determine if buy or sell order based on current price
  const currentPrice = prices[prices.length - 1];
  const previousPrice = prices[prices.length - 2];

  if (
    currentPrice > upperBand[upperBand.length - 1] &&
    previousPrice <= upperBand[upperBand.length - 2]
  ) {
    return 1;
  } else if (
    currentPrice < lowerBand[lowerBand.length - 1] &&
    previousPrice >= lowerBand[lowerBand.length - 2]
  ) {
    return 2;
  } else {
    return 0;
  }
}

function calculateSMA(prices, period) {
  const sma = [];

  for (let i = period - 1; i < prices.length; i++) {
    const sum = prices
      .slice(i - period + 1, i + 1)
      .reduce((acc, price) => acc + price, 0);
    sma.push(sum / period);
  }

  return sma;
}

function calculateStandardDeviation(prices, sma, period) {
  const stdDev = [];

  for (let i = period - 1; i < prices.length; i++) {
    const sum = prices
      .slice(i - period + 1, i + 1)
      .reduce(
        (acc, price) => acc + Math.pow(price - sma[i - (period - 1)], 2),
        0
      );
    stdDev.push(Math.sqrt(sum / period));
  }

  return stdDev;
}

//VWAP
export function calculateVWAPByTrades(data) {
  const prices = data.trades.map((data) => parseFloat(data.price));
  const currentPrice = prices[prices.length - 1];

  const vwap = calculateVWAPHelper(data);

  if (currentPrice > vwap) {
    return 1;
  } else {
    return 2;
  }
}

function calculateVWAPHelper(tradeData) {
  let totalVolume = 0;
  let cumulativePV = 0;

  for (let i = 0; i < tradeData.trades.length; i++) {
    const trade = tradeData.trades[i];

    const price = parseFloat(trade.price);
    const volume = parseFloat(trade.volume);

    totalVolume += volume;
    cumulativePV += price * volume;
  }

  const vwap = cumulativePV / totalVolume;

  return vwap;
}

//OBV
export function calculateOBVByTrades(data) {
  let obv = 0;
  let previousValue = 0;

  for (let i = 1; i < data.length; i++) {
    const currentTrade = data[i];

    if (currentTrade.is_buy) {
      obv += previousValue + parseFloat(currentTrade.volume);
    } else {
      obv += previousValue - parseFloat(currentTrade.volume);
    }

    previousValue = obv;
  }

  if (obv > 0) {
    return 2;
  } else if (obv < 0) {
    return 1;
  } else {
    return 0;
  }
}

//Stochastic Oscillator
export function calculateStochasticOscillatorByTrades(data) {
  const trades = data.trades;

  // calculate highest and lowest prices
  let highestPrice = Number.MIN_VALUE;
  let lowestPrice = Number.MAX_VALUE;

  trades.forEach((trade) => {
    const price = parseFloat(trade.price);
    if (price > highestPrice) {
      highestPrice = price;
    }
    if (price < lowestPrice) {
      lowestPrice = price;
    }
  });

  // calculate Stochastic oscillator
  const currentPrice = parseFloat(trades[trades.length - 1].price);
  const stochasticOscillator =
    ((currentPrice - lowestPrice) / (highestPrice - lowestPrice)) * 100;

  if (stochasticOscillator < 20) {
    return 2;
  } else if (stochasticOscillator > 80) {
    return 1;
  } else {
    return 0;
  }
}

//High Frequency Trading
export function calculateHighFrequencyTradingByTrades(data) {
  const trades = data.trades;
  const latestTrade = trades[trades.length - 1];
  const previousTrade = trades[trades.length - 2];

  const currentPrice = parseFloat(latestTrade.price);
  const previousPrice = parseFloat(previousTrade.price);

  const priceDifference = currentPrice - previousPrice;

  if (priceDifference > 0) {
    if (latestTrade.is_buy) {
      return 1;
    } else {
      return 0;
    }
  } else if (priceDifference < 0) {
    if (latestTrade.is_buy) {
      return 0;
    } else {
      return 2;
    }
  } else {
    return 0;
  }
}

//Fibonacci Retracement
export function calculateFibonacciRetracementByTrades(data) {
  const tradePrice = parseFloat(data.trades[0].price);

  // calculate Fibonacci levels
  const fib382 = tradePrice + 0.382 * tradePrice;
  const fib618 = tradePrice + 0.618 * tradePrice;
  const fib786 = tradePrice + 0.786 * tradePrice;

  if (tradePrice <= fib382) {
    if (data.trades[0].is_buy) {
      return 2; // price at or below 38.2% Fibonacci level, previous action was buy
    } else {
      return 1; // price at or below 38.2% Fibonacci level, previous action was sell
    }
  } else if (tradePrice >= fib618) {
    if (data.trades[0].is_buy) {
      return 1; // price at or above 61.8% Fibonacci level, previous action was buy
    } else {
      return 2; // price at or above 61.8% Fibonacci level, previous action was sell
    }
  } else if (tradePrice >= fib786) {
    if (data.trades[0].is_buy) {
      return 1; // price at or above 78.6% Fibonacci level, previous action was buy
    } else {
      return 2; // price at or above 78.6% Fibonacci level, previous action was sell
    }
  } else {
    return 0; // price between Fibonacci levels, no action needed
  }
}

//Ichimoku Cloud
export function calculateIchimokuCloudByTrades(trades) {
  const tradeData = trades.trades;
  const highPrices = [];
  const lowPrices = [];
  const closes = [];

  // extract high, low, close prices
  tradeData.forEach((trade) => {
    const price = parseFloat(trade.price);
    highPrices.push(price);
    lowPrices.push(price);
    closes.push(price);
  });

  // calculate Ichimoku Cloud values
  const conversionLine = (Math.max(...highPrices) + Math.min(...lowPrices)) / 2;
  const baseLine = (Math.max(...highPrices) + Math.min(...lowPrices)) / 2;
  const leadingSpanA = (conversionLine + baseLine) / 2;
  const leadingSpanB = (Math.max(...highPrices) + Math.min(...lowPrices)) / 2;
  const currentPrice = parseFloat(tradeData[0].price);

  if (currentPrice > leadingSpanA && currentPrice > leadingSpanB) {
    return 2;
  } else if (currentPrice < leadingSpanA && currentPrice < leadingSpanB) {
    return 1;
  } else {
    return 0;
  }
}

//Average True Range (ATR)
export function calculateATRByTrades(trades, sensitivity) {
  let threshold;

  switch (sensitivity) {
    case "1":
      threshold = 1.5;
      break;
    case "2":
      threshold = 2;
      break;
    case "3":
      threshold = 3;
      break;
  }

  // calculate Average True Range for each trade
  const trueRanges = trades.trades.map((trade, index) => {
    const currentPrice = parseFloat(trade.price);
    const prevPrice =
      index === 0 ? currentPrice : parseFloat(trades.trades[index - 1].price);
    return Math.abs(currentPrice - prevPrice);
  });

  // calculate Average True Range
  const atr =
    trueRanges.reduce((sum, trueRange) => sum + trueRange, 0) /
    trueRanges.length;

  if (atr > threshold) {
    return 1;
  } else {
    return 2;
  }
}

//Elliot Wave Theory
export function calculateElliotWaveByTrades(trades) {
  const tradeData = trades.trades;

  // calculate total volume of buy and sell trades
  let totalBuyVolume = 0;
  let totalSellVolume = 0;

  tradeData.forEach((trade) => {
    const volume = parseFloat(trade.volume);
    if (trade.is_buy) {
      totalBuyVolume += volume;
    } else {
      totalSellVolume += volume;
    }
  });

  if (totalBuyVolume > totalSellVolume) {
    return 1;
  } else if (totalSellVolume > totalBuyVolume) {
    return 2;
  } else {
    return 0;
  }
}

//INDICATORS BY CANDLES:
//MA (EMA / SMA)
export function calculateMovingAverageByCandles(candles, period) {
  const sma = calculateSMAByCandles(candles.candles);
  const ema = calculateEMAByCandles(candles.candles, period);
  const shouldBuy = ema > sma;

  return shouldBuy ? 2 : 1;
}

function calculateSMAByCandles(candles) {
  const closingPrices = candles.map((candle) => Number(candle.close));
  const sum = closingPrices.reduce((total, price) => total + price, 0);
  const sma = sum / closingPrices.length;
  return sma;
}

function calculateEMAByCandles(candles, period) {
  let emaPeriod;

  switch (period) {
    case "1":
      emaPeriod = 5;
      break;
    case "2":
      emaPeriod = 20;
      break;
    case "3":
      emaPeriod = 100;
      break;
  }

  const closingPrices = candles.map((candle) => Number(candle.close));
  const alpha = 2 / (emaPeriod + 1);
  let ema = closingPrices[0];

  for (let i = 1; i < closingPrices.length; i++) {
    ema = alpha * closingPrices[i] + (1 - alpha) * ema;
  }

  return ema;
}

//MACD
export function calculateMACDByCandles(candles) {
  // extracting closing prices from candles
  const closingPrices = candles.candles.map((candle) =>
    parseFloat(candle.close)
  );

  // calculate 2-day EMA
  const twelveDayEma = calculateEMAHelper(closingPrices, 2);

  // calculate 5-day EMA
  const twentySixDayEma = calculateEMAHelper(closingPrices, 5);

  // calculate MACD line (2-day EMA minus 5-day EMA)
  const macdLine = twelveDayEma.map(
    (ema, index) => ema - twentySixDayEma[index]
  );

  // calculate 9-day EMA MACD line
  const signalLine = calculateEMAHelper(macdLine, 9);

  // calculate MACD histogram
  const macdHistogram = macdLine.map((macd, index) => macd - signalLine[index]);

  // determine buy or sell order based on MACD histogram values
  const lastHistogramValue = macdHistogram[macdHistogram.length - 1];
  let order;
  if (lastHistogramValue > 0) {
    order = 2;
  } else if (lastHistogramValue < 0) {
    order = 1;
  } else {
    order = 0;
  }

  return order;
}

function calculateEMAHelper(data, period) {
  const ema = [];
  const multiplier = 2 / (period + 1);
  const initialSMA =
    data.slice(0, period).reduce((sum, value) => sum + value, 0) / period;
  ema.push(initialSMA);
  for (let i = period; i < data.length; i++) {
    const currentEMA =
      (data[i] - ema[i - period]) * multiplier + ema[i - period];
    ema.push(currentEMA);
  }
  return ema;
}

//RSI
export function calculateRSIByCandles(candles) {
  const candleData = candles.candles;

  if (candleData.length < 14) {
    return 0;
  }

  // calculate price change per period
  const priceChanges = [];
  for (let i = 1; i < candleData.length; i++) {
    const currentClose = parseFloat(candleData[i].close);
    const previousClose = parseFloat(candleData[i - 1].close);
    const priceChange = currentClose - previousClose;
    priceChanges.push(priceChange);
  }

  // calculate average gains and losses
  const gains = [];
  const losses = [];
  for (let i = 0; i < priceChanges.length; i++) {
    if (priceChanges[i] > 0) {
      gains.push(priceChanges[i]);
    } else {
      losses.push(Math.abs(priceChanges[i]));
    }
  }
  const avgGain = gains.reduce((sum, gain) => sum + gain, 0) / 14;
  const avgLoss = losses.reduce((sum, loss) => sum + loss, 0) / 14;

  // calculate relative strength (RS) and RSI
  const rs = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);

  // determine buy order or sell order
  const buyThreshold = 30;
  const sellThreshold = 70;

  if (rsi < buyThreshold) {
    return 2;
  } else if (rsi > sellThreshold) {
    return 1;
  } else {
    return 0;
  }
}

//Bollinger Bands
export function calculateBollingerBandsByCandles(candles, period, sensitivity) {
  // calculate SMA
  let smaPeriod;

  switch (period) {
    case "1":
      smaPeriod = 5;
      break;
    case "2":
      smaPeriod = 10;
      break;
    case "3":
      smaPeriod = 20;
      break;
  }

  const candleData = candles.candles;
  const smaValues = candleData
    .slice(-smaPeriod)
    .map((candle) => parseFloat(candle.close));
  const sma =
    smaValues.reduce((sum, value) => sum + value, 0) / smaValues.length;

  // calculate the standard deviation
  const stdDev = Math.sqrt(
    smaValues
      .map((value) => Math.pow(value - sma, 2))
      .reduce((sum, value) => sum + value, 0) / smaValues.length
  );

  // calculate upper and lower Bollinger Bands
  let numStdDevs;

  switch (sensitivity) {
    case "1":
      numStdDevs = 2;
      break;
    case "2":
      numStdDevs = 2.5;
      break;
    case "3":
      numStdDevs = 3;
      break;
  }

  const upperBand = sma + numStdDevs * stdDev;
  const lowerBand = sma - numStdDevs * stdDev;

  const currentPrice = parseFloat(candleData[candleData.length - 1].close);

  if (currentPrice > upperBand) {
    return 1;
  } else if (currentPrice < lowerBand) {
    return 2;
  } else {
    return 0;
  }
}

//VWAP
export function calculateVWAPByCandles(candles) {
  let totalVolume = 0;
  let cumulativePriceVolume = 0;

  for (let i = 0; i < candles.length; i++) {
    const candle = candles[i];
    const closePrice = parseFloat(candle.close);
    const volume = parseFloat(candle.volume);

    totalVolume += volume;
    cumulativePriceVolume += closePrice * volume;
  }

  const vwap = cumulativePriceVolume / totalVolume;
  const currentPrice = parseFloat(
    candles.candles[candles.candles.length - 1].close
  );

  if (currentPrice > vwap) {
    return 1;
  } else {
    return 2;
  }
}

//OBV
export function calculateOBVByCandles(candles) {
  let obv = 0;

  for (let i = 1; i < candles.length; i++) {
    const currentVolume = parseFloat(candles[i].volume);
    const previousVolume = parseFloat(candles[i - 1].volume);

    if (currentVolume > previousVolume) {
      obv += currentVolume;
    } else if (currentVolume < previousVolume) {
      obv -= currentVolume;
    }
  }

  if (obv > 0) {
    return 2;
  } else if (obv < 0) {
    return 1;
  } else {
    return 0;
  }
}

//Stochastic Oscillator
export function calculateStochasticOscillatorByCandles(candles) {
  const closePrices = candles.candles.map((candle) => parseFloat(candle.close));
  const highPrices = candles.candles.map((candle) => parseFloat(candle.high));
  const lowPrices = candles.candles.map((candle) => parseFloat(candle.low));

  // calculate %K
  const lowestLow = Math.min(...lowPrices);
  const highestHigh = Math.max(...highPrices);
  const currentClose = closePrices[closePrices.length - 1];
  const k = ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100;

  // calculate %D (3-day SMA of %K)
  const kValues = closePrices.map((_, index) => {
    const range = closePrices.slice(Math.max(0, index - 2), index + 1);
    const rangeLowestLow = Math.min(
      ...lowPrices.slice(Math.max(0, index - 2), index + 1)
    );
    const rangeHighestHigh = Math.max(
      ...highPrices.slice(Math.max(0, index - 2), index + 1)
    );
    const rangeCurrentClose = range[range.length - 1];
    const kValue =
      ((rangeCurrentClose - rangeLowestLow) /
        (rangeHighestHigh - rangeLowestLow)) *
      100;
    return isNaN(kValue) ? 0 : kValue;
  });
  const d = kValues.reduce((sum, value) => sum + value, 0) / kValues.length;

  if (k > d) {
    return 2;
  } else {
    return 1;
  }
}

//High Frequency Trading
export function calculateHighFrequencyTradingByCandles(candles) {
  const candleData = candles.candles;
  const latestCandle = candleData[candleData.length - 1];
  const previousCandle = candleData[candleData.length - 2];

  const currentPrice = parseFloat(latestCandle.close);
  const previousPrice = parseFloat(previousCandle.close);

  const priceDifference = currentPrice - previousPrice;

  if (priceDifference > 0) {
    return 2;
  } else if (priceDifference < 0) {
    return 1;
  } else {
    return 0;
  }
}

//Fibonacci Retracement
export function calculateFibonacciRetracementByCandles(candles) {
  const closePrices = candles.candles.map((candle) => parseFloat(candle.close));
  const highestPrice = Math.max(...closePrices);
  const lowestPrice = Math.min(...closePrices);
  const currentPrice = closePrices[closePrices.length - 1];

  const retracementLevels = [0.236, 0.382, 0.5, 0.618, 0.786];

  const fibonacciLevels = retracementLevels.map((level) => {
    const retracement = highestPrice - level * (highestPrice - lowestPrice);
    return retracement.toFixed(2);
  });

  if (currentPrice >= fibonacciLevels[0]) {
    return 1;
  } else if (currentPrice <= fibonacciLevels[4]) {
    return 2;
  } else {
    return 0;
  }
}

//Ichimoku Cloud
export function calculateIchimokuCloudByCandles(candles) {
  const closePrices = candles.candles.map((candle) => parseFloat(candle.close));
  const highPrices = candles.candles.map((candle) => parseFloat(candle.high));
  const lowPrices = candles.candles.map((candle) => parseFloat(candle.low));

  // calculate Ichimoku Cloud components
  const conversionLine =
    (Math.max(...highPrices.slice(0, 9)) + Math.min(...lowPrices.slice(0, 9))) /
    2;
  const baseLine =
    (Math.max(...highPrices.slice(0, 26)) +
      Math.min(...lowPrices.slice(0, 26))) /
    2;
  const leadingSpanA = (conversionLine + baseLine) / 2;
  const leadingSpanB =
    (Math.max(...highPrices.slice(0, 52)) +
      Math.min(...lowPrices.slice(0, 52))) /
    2;
  const currentClose = closePrices[0];
  const currentLeadingSpanA = leadingSpanA;
  const currentLeadingSpanB = leadingSpanB;

  if (
    currentClose > currentLeadingSpanA &&
    currentClose > currentLeadingSpanB
  ) {
    return 2;
  } else if (
    currentClose < currentLeadingSpanA &&
    currentClose < currentLeadingSpanB
  ) {
    return 2;
  } else {
    return 0;
  }
}

//Average True Range (ATR)
export function calculateATRByCandles(candles, sensitivity) {
  const candlesData = candles.candles;
  const numCandles = candles.length;

  if (numCandles < 2) {
    return "Insufficient data to calculate ATR";
  }

  let trueRanges = [];
  for (let i = 1; i < numCandles; i++) {
    const currentCandle = candlesData[i];
    const previousCandle = candlesData[i - 1];

    const highMinusLow = Math.abs(
      parseFloat(currentCandle.high) - parseFloat(currentCandle.low)
    );
    const highMinusPrevClose = Math.abs(
      parseFloat(currentCandle.high) - parseFloat(previousCandle.close)
    );
    const lowMinusPrevClose = Math.abs(
      parseFloat(currentCandle.low) - parseFloat(previousCandle.close)
    );

    const trueRange = Math.max(
      highMinusLow,
      highMinusPrevClose,
      lowMinusPrevClose
    );
    trueRanges.push(trueRange);
  }

  const sumTrueRanges = trueRanges.reduce(
    (acc, trueRange) => acc + trueRange,
    0
  );
  const averageTrueRange = sumTrueRanges / (numCandles - 1);
  let threshold;

  switch (sensitivity) {
    case "1":
      threshold = 1.5;
      break;
    case "2":
      threshold = 2;
      break;
    case "3":
      threshold = 3;
      break;
  }

  if (averageTrueRange > threshold) {
    return 1;
  } else {
    return 2;
  }
}

//Elliot Wave Theory
export function calculateElliotWaveByCandles(candles) {
  const candleData = candles.candles;

  // calculate price difference between consecutive candles
  const priceDifferences = candleData.map((candle, index) => {
    if (index === 0) return 0;
    const previousCandle = candleData[index - 1];
    const priceDifference = candle.close - previousCandle.close;
    return priceDifference;
  });

  // identify wave patterns
  const wavePattern = [];
  let currentWave = 0;
  let currentWaveCount = 0;

  priceDifferences.forEach((difference) => {
    if (difference > 0) {
      if (currentWave < 0) {
        wavePattern.push(currentWaveCount);
        currentWaveCount = 1;
      } else {
        currentWaveCount++;
      }
      currentWave = 1;
    } else if (difference < 0) {
      if (currentWave > 0) {
        wavePattern.push(currentWaveCount);
        currentWaveCount = 1;
      } else {
        currentWaveCount++;
      }
      currentWave = -1;
    }
  });

  // add the count of the last wave
  wavePattern.push(currentWaveCount);

  // analyze wave pattern
  const wavesCount = wavePattern.length;
  if (wavesCount < 5) {
    return 0;
  }

  const lastWave = wavePattern[wavesCount - 1];
  const secondLastWave = wavePattern[wavesCount - 2];

  if (lastWave < secondLastWave) {
    return 1;
  } else {
    return 2;
  }
}
