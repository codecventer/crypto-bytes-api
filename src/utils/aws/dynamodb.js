import { v4 as uuidv4 } from "uuid";
import { PutItemCommand, DynamoDBClient } from "@aws-sdk/client-dynamodb";
import * as dotenv from "dotenv";
dotenv.config();

const client = new DynamoDBClient({
  region: "af-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export const writeToDb = async (requestType, ticker) => {
  const id = uuidv4();
  const currentDate = new Date();

  const command = new PutItemCommand({
    TableName: "Crypto-Bytes-Request-Log",
    Item: {
      id: { S: id },
      type: { S: requestType },
      ticker: { S: ticker },
      date: { S: currentDate },
    },
  });

  try {
    await client.send(command);
  } catch (error) {
    console.error("Error writing item: ", error);
  }
};
