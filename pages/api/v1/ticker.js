import { isValidPeriodOrSensitivity } from "../../../src/utils/helpers.js";
import { tickerFunction } from "../../../src/controllers/main.js";
import { writeToDb } from "../../../src/utils/aws/dynamodb.js";

// existing ZA ticker pairs
const tickerList = ["SOL", "ADA", "LTC", "XRP", "ETH", "XBT"];

export default async function handler(req, res) {
  const ticker = req.query.ticker;
  const period = req.query.period;
  const sensitivity = req.query.sensitivity;

  if (req.method === "POST") {
    return res
      .status(400)
      .setHeader("Content-Type", "application/json")
      .send(JSON.parse('{"message": "Invalid request"}'));
  }

  if (ticker == null) {
    return res
      .status(400)
      .setHeader("Content-Type", "application/json")
      .send(JSON.parse('{"message": "Ticker parameter required"}'));
  }

  if (!tickerList.includes(ticker)) {
    return res
      .status(400)
      .setHeader("Content-Type", "application/json")
      .send(JSON.parse('{"message": "Invalid ticker"}'));
  }

  if (period == null) {
    return res
      .status(400)
      .setHeader("Content-Type", "application/json")
      .send(JSON.parse('{"message": "Period parameter required"}'));
  }

  if (sensitivity == null) {
    return res
      .status(400)
      .setHeader("Content-Type", "application/json")
      .send(JSON.parse('{"message": "Sensitivity parameter required"}'));
  }

  if (!isValidPeriodOrSensitivity(period)) {
    return res
      .status(400)
      .setHeader("Content-Type", "application/json")
      .send(JSON.parse('{"message": "Invalid period parameter"}'));
  }

  if (!isValidPeriodOrSensitivity(sensitivity)) {
    return res
      .status(400)
      .setHeader("Content-Type", "application/json")
      .send(JSON.parse('{"message": "Invalid sensitivity parameter"}'));
  }

  res
    .status(200)
    .setHeader("Content-Type", "application/json")
    .send(await tickerFunction(period, sensitivity, ticker));

  writeToDb("ticker", ticker);
}
