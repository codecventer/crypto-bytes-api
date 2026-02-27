import { listTransactions } from "../controllers/accounts.js";

//Balance Check
export function isBalanceEmpty(balance) {
  if (balance === null || balance === undefined) {
    return true;
  }
  const numberString = balance.toString();
  const sanitizedString = numberString.replace(".", "");

  return sanitizedString.split("").every((char) => char === "0");
}

//Buy Order Limit Reached
export async function isBuyLimitReached(accountId) {
  const transactions = await listTransactions(accountId);
  let hasRecentSellOrder = false;
  let buyCount = 0;

  if (transactions.transactions != null) {
    transactions.transactions.map((data, index) => {
      if (
        index >= transactions.transactions.length - 10 &&
        data.description.includes("Sold")
      ) {
        hasRecentSellOrder = true;
      }
      if (data.description.includes("Bought")) {
        buyCount++;
      }
    });
  }

  if (buyCount >= 10 && !hasRecentSellOrder) {
    return true;
  } else {
    return false;
  }
}

//Balance Greater Than Sell Volume
export function balanceGreaterThanSellVolume(balance, minSellVolume) {
  // compare two float numbers using small tolerance to handle floating-point precision issues
  const tolerance = 1e-8;

  // calculate difference between two float numbers
  const difference = balance - minSellVolume;

  // check difference greater than tolerance (i.e., if balance > minSellVolume)
  const isBalanceBigger = difference > tolerance;

  return isBalanceBigger;
}

//Sell Order Profitable
export function sellOrderProfitable(balance, minSellVolume, takerFee) {
  const difference = Math.abs(balance - minSellVolume);
  return difference > takerFee;
}

//Adjust Sell Amount to Min. Sell Volume
export function adjustAmountDecimal(sellAmount, minSellVolume) {
  const minSellDecimalPlaces =
    minSellVolume.toString().split(".")[1]?.length || 0;

  const multiplier = 10 ** minSellDecimalPlaces;
  const adjustedSellAmount = Math.floor(sellAmount * multiplier) / multiplier;

  return adjustedSellAmount;
}

//Amount Has Min. Decimal Places
export function orderAmountContainsMinDecimalPlaces(
  orderAmount,
  minSellDecimal
) {
  let result = false;

  // if decimalPlace 0
  if (minSellDecimal === 0) {
    const integer = Math.floor(orderAmount);

    // check if float whole number > 0
    if (integer > 0) {
      result = true;
    }
  } else {
    // count float decimal places
    const decimalString = orderAmount.toString().split(".")[1];
    const decimalCount = decimalString ? decimalString.length : 0;

    if (decimalCount >= minSellDecimal) {
      result = true;
    }
  }

  return result;
}

//Valid Period or Sensitivity Request Parameter
export function isValidPeriodOrSensitivity(parameter) {
  switch (parameter) {
    case "1":
    case "2":
    case "3":
      return true;
    default:
      return false;
  }
}
