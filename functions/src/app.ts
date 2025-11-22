/* eslint-disable require-jsdoc */
import * as cors from "cors";
import * as express from "express";
import Line from "./line";

class App {
  private _basePathApi = "";
  public app: express.Application;
  public line: Line;

  constructor() {
    this.app = express();
    this.line = new Line();
    this.initializeMiddlewares();
    this.initializeRoutes();
  }

  public getServer() {
    return this.app;
  }

  private initializeMiddlewares() {
    this.app.use(cors({origin: true, credentials: true}));
    this.app.use(express.json({limit: "50mb"}));
    this.app.use(express.urlencoded({limit: "50mb", extended: true}));
  }

  private initializeRoutes() {
    this.app.use(
      `${this._basePathApi}/webhook`, this.line.getMiddleWare(),
      async (req, reply) => {
        this.line.handler(req, reply);
      }
    );
  }
}

export default App;
