import { getTopOrderBook, listRecentTrades, getCandles } from "./accounts.js";
import {
  calculateMovingAverageByTrades,
  calculateMACDByTrades,
  calculatePairRSIByTrades,
  calculateBollingerBandsByTrades,
  calculateVWAPByTrades,
  calculateOBVByTrades,
  calculateStochasticOscillatorByTrades,
  calculateHighFrequencyTradingByTrades,
  calculateFibonacciRetracementByTrades,
  calculateIchimokuCloudByTrades,
  calculateATRByTrades,
  calculateElliotWaveByTrades,
  calculateMovingAverageByCandles,
  calculateMACDByCandles,
  calculateRSIByCandles,
  calculateBollingerBandsByCandles,
  calculateVWAPByCandles,
  calculateOBVByCandles,
  calculateStochasticOscillatorByCandles,
  calculateHighFrequencyTradingByCandles,
  calculateFibonacciRetracementByCandles,
  calculateIchimokuCloudByCandles,
  calculateATRByCandles,
  calculateElliotWaveByCandles,
} from "./indicators.js";
import * as dotenv from "dotenv";
dotenv.config();

// existing ZA ticker pairs
const tickerPairs = [
  {
    pair: "SOLZAR",
  },
  {
    pair: "ADAZAR",
  },
  {
    pair: "LTCZAR",
  },
  {
    pair: "XRPZAR",
  },
  {
    pair: "ETHZAR",
  },
  {
    pair: "XBTZAR",
  },
];

//Ticker Request
export async function tickerFunction(period, sensitivity, ticker) {
  const tickerList = [
    {
      pair: `${ticker}ZAR`,
    },
  ];

  return await marketFunction(period, sensitivity, tickerList);
}

//Markets Request
export async function marketFunction(period, sensitivity, tickers) {
  const apiKey = process.env.LUNO_API_KEY;
  const apiSecret = process.env.LUNO_API_SECRET;

  // if ticker == null, process all tickers
  let tickerList;

  if (tickers == null) {
    tickerList = tickerPairs;
  } else {
    tickerList = tickers;
  }

  class BuyOrderResponse {
    constructor(
      pair,
      result,
      tradeResults,
      candleResults,
      indicatorMatchResult
    ) {
      this.pair = pair;
      this.result = result;
      this.trade_indicators = tradeResults;
      this.candle_indicators = candleResults;
      this.indicator_match = indicatorMatchResult;
    }
  }

  class SellOrderResponse {
    constructor(
      pair,
      result,
      tradeResults,
      candleResults,
      indicatorMatchResult
    ) {
      this.pair = pair;
      this.result = result;
      this.trade_indicators = tradeResults;
      this.candle_indicators = candleResults;
      this.indicator_match = indicatorMatchResult;
    }
  }

  class HoldOrderResponse {
    constructor(
      pair,
      result,
      tradeIndicators,
      candleIndicators,
      indicatorMatch
    ) {
      this.pair = pair;
      this.result = result;
      this.trade_results = tradeIndicators;
      this.candle_results = candleIndicators;
      this.indicator_match = indicatorMatch;
    }
  }

  let marketsResponseArray = new Array();

  for (let i = 0; i < tickerList.length; i++) {
    const pair = tickerList[i].pair;

    let tradeIndicatorResults = [];
    let candleIndicatorResults = [];

    let tradeResults = 0;
    let candleResults = 0;
    let indicatorMatchResult = 0;

    const candles = await getCandles(pair, apiKey, apiSecret, period);
    const topOrderBook = await getTopOrderBook(pair, apiKey, apiSecret);
    const recentTrades = await listRecentTrades(pair, apiKey, apiSecret);

    // indicators by trades
    const resultTradeMA = calculateMovingAverageByTrades(topOrderBook, period);
    tradeResults += resultTradeMA;
    tradeIndicatorResults.push(resultTradeMA);

    const resultTradeMACD = calculateMACDByTrades(topOrderBook);
    tradeResults += resultTradeMACD;
    tradeIndicatorResults.push(resultTradeMACD);

    const resultTradeRSI = calculatePairRSIByTrades(
      pair,
      recentTrades,
      period,
      sensitivity
    );
    tradeResults += resultTradeRSI;
    tradeIndicatorResults.push(resultTradeRSI);

    const resultTradeBollingerBands = calculateBollingerBandsByTrades(
      recentTrades,
      period
    );
    tradeResults += resultTradeBollingerBands;
    tradeIndicatorResults.push(resultTradeBollingerBands);

    const resultTradeVWAP = calculateVWAPByTrades(recentTrades);
    tradeResults += resultTradeVWAP;
    tradeIndicatorResults.push(resultTradeVWAP);

    const resultTradeOBV = calculateOBVByTrades(recentTrades);
    tradeResults += resultTradeOBV;
    tradeIndicatorResults.push(resultTradeOBV);

    const resultTradeStochasticOscillator =
      calculateStochasticOscillatorByTrades(recentTrades);
    tradeResults += resultTradeStochasticOscillator;
    tradeIndicatorResults.push(resultTradeStochasticOscillator);

    const resultHighFrequencyByTrades =
      calculateHighFrequencyTradingByTrades(recentTrades);
    tradeResults += resultHighFrequencyByTrades;
    tradeIndicatorResults.push(resultHighFrequencyByTrades);

    const resultFibonacciRetracementByTrades =
      calculateFibonacciRetracementByTrades(recentTrades);
    tradeResults += resultFibonacciRetracementByTrades;
    tradeIndicatorResults.push(resultFibonacciRetracementByTrades);

    const resultIchimokuCloudByTrades =
      calculateIchimokuCloudByTrades(recentTrades);
    tradeResults += resultIchimokuCloudByTrades;
    tradeIndicatorResults.push(resultIchimokuCloudByTrades);

    const resultATRByTrades = calculateATRByTrades(recentTrades, sensitivity);
    tradeResults += resultATRByTrades;
    tradeIndicatorResults.push(resultATRByTrades);

    const resultElliotWaveByTrades = calculateElliotWaveByTrades(recentTrades);
    tradeResults += resultElliotWaveByTrades;
    tradeIndicatorResults.push(resultElliotWaveByTrades);

    // indicators by candles
    const resultCandleMA = calculateMovingAverageByCandles(candles, period);
    candleResults += resultCandleMA;
    candleIndicatorResults.push(resultCandleMA);

    const resultCandleMACD = calculateMACDByCandles(candles);
    candleResults += resultCandleMACD;
    candleIndicatorResults.push(resultCandleMACD);

    const resultCandleRSI = calculateRSIByCandles(candles);
    candleResults += resultCandleRSI;
    candleIndicatorResults.push(resultCandleRSI);

    const resultCandleBollingerBands = calculateBollingerBandsByCandles(
      candles,
      period,
      sensitivity
    );
    candleResults += resultCandleBollingerBands;
    candleIndicatorResults.push(resultCandleBollingerBands);

    const resultCandleVWAP = calculateVWAPByCandles(candles);
    candleResults += resultCandleVWAP;
    candleIndicatorResults.push(resultCandleVWAP);

    const resultCandleOBV = calculateOBVByCandles(candles);
    candleResults += resultCandleOBV;
    candleIndicatorResults.push(resultCandleOBV);

    const resultCandleStochasticOscillator =
      calculateStochasticOscillatorByCandles(candles);
    candleResults += resultCandleStochasticOscillator;
    candleIndicatorResults.push(resultCandleStochasticOscillator);

    const resultHighFrequencyByCandles =
      calculateHighFrequencyTradingByCandles(candles);
    candleResults += resultHighFrequencyByCandles;
    candleIndicatorResults.push(resultHighFrequencyByCandles);

    const resultFibonacciRetracementByCandles =
      calculateFibonacciRetracementByCandles(candles);
    candleResults += resultFibonacciRetracementByCandles;
    candleIndicatorResults.push(resultFibonacciRetracementByCandles);

    const resultIchimokuCloudByCandles =
      calculateIchimokuCloudByCandles(candles);
    candleResults += resultIchimokuCloudByCandles;
    candleIndicatorResults.push(resultIchimokuCloudByCandles);

    const resultATRByCandles = calculateATRByCandles(candles, sensitivity);
    candleResults += resultATRByCandles;
    candleIndicatorResults.push(resultATRByCandles);

    const resultElliotWaveByCandles = calculateElliotWaveByCandles(candles);
    candleResults += resultElliotWaveByCandles;
    candleIndicatorResults.push(resultElliotWaveByCandles);

    // check if array rows match
    for (let i = 0; i < tradeIndicatorResults.length; i++) {
      if (tradeIndicatorResults[i] === candleIndicatorResults[i]) {
        indicatorMatchResult++;
      }
    }

    // remove ZAR from ticker pair
    let formattedPair = pair.slice(0, -3);

    if ((tradeResults > 11 || candleResults > 11) && indicatorMatchResult > 5) {
      marketsResponseArray.push(
        new BuyOrderResponse(
          `${formattedPair}`,
          "BUY",
          `${tradeResults}/24`,
          `${candleResults}/24`,
          `${indicatorMatchResult}/12`
        )
      );
    } else if ((tradeResults < 12 || candleResults < 12) && indicatorMatchResult > 5) {
      marketsResponseArray.push(
        new SellOrderResponse(
          `${formattedPair}`,
          "SELL",
          `${tradeResults}/24`,
          `${candleResults}/24`,
          `${indicatorMatchResult}/12`
        )
      );
    } else {
      marketsResponseArray.push(
        new HoldOrderResponse(
          `${formattedPair}`,
          "HOLD",
          `${tradeResults}/24`,
          `${candleResults}/24`,
          `${indicatorMatchResult}/12`
        )
      );
    }
  }

  return marketsResponseArray;
}
