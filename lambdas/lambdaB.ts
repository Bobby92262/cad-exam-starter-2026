import { SQSBatchItemFailure, SQSHandler } from "aws-lambda";
import { DBEventItem } from "/opt/types";
import { createDDbDocClient } from "/opt/db";
import { PutCommand } from "@aws-sdk/lib-dynamodb";

const ddbDocClient = createDDbDocClient();

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  const FailedEventsQ: SQSBatchItemFailure[] = []; 
  
  for (const record of event.Records){
    try{
      const recordBody = JSON.parse(record.body);
      const event = JSON.parse(recordBody.Message) as DBEventItem
    
      if(
        event.eventType == "Sport" &&
        event.venueType == "Theatre"
      ){
        throw new Error (`Invalid combination of event and venue`)
      }

      await ddbDocClient.send(
        new PutCommand({
          TableName: process.env.TABLE_NAME,
          Item: event,
        })
      );
    } catch (error){
      FailedEventsQ.push({ itemIdentifier: record.messageId});
    }
  
  }
  return {FailedEventsQ};
};
