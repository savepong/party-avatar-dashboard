import * as functions from "firebase-functions";
import App from "./app";
const app = new App();

export const api = functions
  .region("asia-northeast1")
  .https
  .onRequest(app.getServer());
