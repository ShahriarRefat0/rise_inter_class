import express, { Application, Request, Response } from "express";
import cors from 'cors';
import cookieParser from "cookie-parser";
import { authRouther } from "./modules/auth/auth.route.js";
import { notFound } from "./middleware/notFound.js";
import { globalError } from "./middleware/globalErrorHandler.js";
import routes from "./routes/routes.js";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import fs from "node:fs";
import path from "node:path";


export const app:Application = express();


//cors
app.use(cors({
//   origin: 'http://localhost:3000', // Your frontend URL
//   methods: ['GET', 'POST', 'PUT', 'DELETE'],
//   credentials: true, // Set to true if you send cookies or auth headers
}));

//express
app.use(express.json()); //re.body data = undefined

//cookie parser
app.use(cookieParser()); //cookieparser = undefined

//urlecorded
app.use(express.urlencoded({extended: true}))   

//swagger init 
const swaggerPath = path.resolve(process.cwd(), 'swagger.yaml');
const file = fs.readFileSync(swaggerPath, 'utf-8')
const swaggerDocument = YAML.parse(file);

//swagger route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

//app route
app.use('/api/v1', routes)

app.get('/', (req: Request, res: Response) => {
    res.send({
        success: true,
        message: "Server is running on port 5000"
    })
})

app.use(notFound)

app.use(globalError);