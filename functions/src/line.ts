/* eslint-disable @typescript-eslint/no-var-requires */
/* eslint-disable max-len */
/* eslint-disable require-jsdoc */
import {
  Client,
  middleware,
  WebhookEvent,
  MessageAPIResponseBase,
  TextMessage,
} from "@line/bot-sdk";
import {Request, Response} from "express";
const functions = require("firebase-functions");
import DB from "./firestore";

class Line {
  private client: Client;
  private db: DB;
  private config = {
    channelAccessToken: functions.config().line.channel_access_token,
    channelSecret: functions.config().line.channel_secret,
  };

  constructor() {
    this.client = new Client(this.config);
    this.db = new DB();
  }

  public getClient() {
    return this.client;
  }

  public getMiddleWare() {
    return middleware(this.config);
  }

  private async beaconEventHandler(event: WebhookEvent): Promise<MessageAPIResponseBase | undefined> {
    if (
      event.type !== "beacon" ||
            !event.source.userId
    ) {
      return;
    }
    const {replyToken} = event;
    // get profile
    const profile = await this.client.getProfile(event.source?.userId);
    // save to db
    await this.db.createUser({
      displayName: profile.displayName,
      statusMessage: profile.statusMessage,
      userId: profile.userId,
      pictureUrl: profile.pictureUrl,
      allowNotification: false,
    });
    // reply
    const response: TextMessage = {
      type: "text",
      text: `ยินดีต้อนรับคุณ ${profile.displayName} คลิ๊กเมนู Connect! ด้านล่าง แล้วไปสนุกกันเล้ย`,
    };
    await this.client.replyMessage(replyToken, response);
    // show activity richmenu
    await this.client.linkRichMenuToUser(profile.userId, process.env.RICHMENU_ID || "");
    return;
  }

  private async messageEventHandler(event: WebhookEvent): Promise<MessageAPIResponseBase | undefined> {
    if (
      event.type !== "message" ||
            event.message.type != "text" ||
            !event.source.userId
    ) {
      return;
    }
    const {replyToken} = event;
    const {text} = event.message;
    if (text === "exit") {
      const response: TextMessage = {
        type: "text",
        text: "ขอบคุณที่มาร่วมสนุก พบกันใหม่ โอกาสหน้าครับ",
      };
      await this.client.replyMessage(replyToken, response);
      // hide activity richmenu
      await this.client.unlinkRichMenuFromUser(event.source?.userId || "");
    }
    return;
  }

  public async handler(req: Request, res: Response): Promise<Response> {
    const events: WebhookEvent[] = req.body?.events;
    for (let index = 0; index < events.length; index++) {
      const event = events[index];
      switch (event.type) {
      case "message":
        await this.messageEventHandler(event);
        break;
      case "beacon":
        await this.beaconEventHandler(event);
        break;
      }
    }
    return res;
  }
}

export default Line;
