/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event  } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records){
    //Parse the incoming message
    const incoming = JSON.parse(record.Sns.Message) as DBEventItem;

    // DBEventItem object
    const eventItem: DBEventItem ={
      ...incoming
    };

    // Put Command
    // Save new event into DB Table
    ddbDocClient.send(
      new PutCommand({
        TableName: process.env.Table_name,
        Item: eventItem
      })
    );
  }
};

