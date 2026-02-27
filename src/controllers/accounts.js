import axios from "axios";
import * as dotenv from "dotenv";
dotenv.config();

const LUNO_API_URL = process.env.LUNO_API_BASE_URL;

//Markets Information
export async function getMarketsInfo(pair, apiKey, apiSecret) {
  try {
    const response = await axios.get(
      `${LUNO_API_URL}/exchange/1/markets?pair=${pair}`,
      {
        auth: {
          username: apiKey,
          password: apiSecret,
        },
      }
    );

    // markets[base_currency, counter_currency, fee_scale, market_id, max_price, max_volume, min_price, min_volume, price_scale, trading_status, volume_scale]
    const marketsInfo = response.data;
    return marketsInfo;
  } catch (error) {
    console.error("An error occurred trying to fetch account balance: ", error);
  }
}

//Current Price
export async function getCurrentPrice(pair, apiKey, apiSecret) {
  try {
    const response = await getTickerForCurrencyPair(pair, apiKey, apiSecret);
    const lastTrade = response.last_trade;
    const currentPrice = parseFloat(lastTrade);

    return currentPrice;
  } catch (error) {
    console.error("An error occurred trying to fetch current price: ", error);
    throw error;
  }
}

//Account Balance
export async function getAccountBalance(pair, apiKey, apiSecret) {
  const marketsInfo = await getMarketsInfo(pair);
  const baseCurrency = marketsInfo.markets[0].base_currency;

  try {
    const response = await axios.get(
      `${LUNO_API_URL}/1/balance?assets=${baseCurrency}`,
      {
        auth: {
          username: apiKey,
          password: apiSecret,
        },
      }
    );

    // balance[account_id, asset, balance, name, reserved, unconfirmed]
    const accountBalance = response.data;
    return accountBalance;
  } catch (error) {
    console.error("An error occurred trying to fetch account balance: ", error);
  }
}

//Ticker for Currency Pair
export async function getTickerForCurrencyPair(pair, apiKey, apiSecret) {
  try {
    const response = await axios.get(`${LUNO_API_URL}/1/ticker?pair=${pair}`, {
      auth: {
        username: apiKey,
        password: apiSecret,
      },
    });

    // pair, timestamp, bid, ask, last_trade, rolling_24_hour_volume
    const tickerData = response.data;
    return tickerData;
  } catch (error) {
    console.error(
      "An error occurred trying to fetch ticker pair data: ",
      error
    );
  }
}

//Full Order Book
export async function getFullOrderBook(pair, apiKey, apiSecret) {
  try {
    const response = await axios.get(
      `${LUNO_API_URL}/1/orderbook?pair=${pair}`,
      {
        auth: {
          username: apiKey,
          password: apiSecret,
        },
      }
    );

    // asks[price, volume], bids[price, volume], timestamp
    const fullOrderBook = response.data;
    return fullOrderBook;
  } catch (error) {
    console.error("An error occurred trying to fetch full order book: ", error);
  }
}

//Top Order Book
export async function getTopOrderBook(pair, apiKey, apiSecret) {
  try {
    const response = await axios.get(
      `${LUNO_API_URL}/1/orderbook_top?pair=${pair}`,
      {
        auth: {
          username: apiKey,
          password: apiSecret,
        },
      }
    );

    // asks[price, volume], bids[price, volume], timestamp
    const topOrderBook = response.data;
    return topOrderBook;
  } catch (error) {
    console.error("An error occurred trying to fetch top order book: ", error);
  }
}

//List Recent Trades
export async function listRecentTrades(pair, apiKey, apiSecret) {
  try {
    const response = await axios.get(`${LUNO_API_URL}/1/trades?pair=${pair}`, {
      auth: {
        username: apiKey,
        password: apiSecret,
      },
    });

    // trades[is_buy, price, sequence, timestamp, volume]
    const recentTrades = response.data;
    return recentTrades;
  } catch (error) {
    console.error("An error occurred trying to fetch recent trades: ", error);
  }
}

//Candle Information
export async function getCandles(pair, apiKey, apiSecret, period) {
  let subtractTime;
  let duration;

  switch (period) {
    case "1": // 5 minutes
      subtractTime = 5;
      duration = 300;
      break;
    case "2": // 30 minutes
      subtractTime = 30;
      duration = 1800;
      break;
    case "3": // 60 minutes
      subtractTime = 60;
      duration = 3600;
      break;
  }

  const minutesAgo = new Date(new Date().getTime() - subtractTime * 60 * 1000);
  const timestamp = Math.floor(minutesAgo.getTime() / 1000); // convert to Unix timestamp

  try {
    const response = await axios.get(
      `${LUNO_API_URL}/exchange/1/candles?pair=${pair}&since=${timestamp}&duration=${duration}`,
      {
        auth: {
          username: apiKey,
          password: apiSecret,
        },
      }
    );

    // candles[close, high, low, open, timestamp, volume], duration, pair
    const candles = response.data;
    return candles;
  } catch (error) {
    console.error("An error occurred trying to fetch candles: ", error);
  }
}

//List Transactions
export async function listTransactions(accountId, apiKey, apiSecret) {
  const minRow = -20; // 20 most recent transactions
  const maxRow = 0;

  let config = {
    method: "get",
    maxBodyLength: Infinity,
    url: `${LUNO_API_URL}/1/accounts/${accountId}/transactions?min_row=${minRow}&max_row=${maxRow}`,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString(
        "base64"
      )}`,
    },
  };

  try {
    const response = await axios.request(config);
    const transactions = response.data;
    return transactions;
  } catch (error) {
    console.error("An error occurred trying to fetch transactions: " + error);
    throw error;
  }
}

//Fee Information
export async function getFeeInformation(pair, apiKey, apiSecret) {
  try {
    const response = await axios.get(
      `${LUNO_API_URL}/1/fee_info?pair=${pair}`,
      {
        auth: {
          username: apiKey,
          password: apiSecret,
        },
      }
    );

    // maker_fee, taker_fee, thirty_day_volume
    const feeInformation = response.data;
    return feeInformation;
  } catch (error) {
    console.error("An error occurred trying to fetch fee information: ", error);
  }
}
