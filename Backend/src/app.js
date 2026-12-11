import express from 'express'
import cors from 'cors'

import authRouter from "./routes/auth.routes.js"
import errorHandler from "./middleware/error.middleware.js"



const app = express();
app.use(cors())
app.use(express.json())

app.get("/api/health", (req, res) =>{
    res.status(200).json({ status: 'ok'})
})

app.use("/api/auth", authRouter);


app.use(errorHandler)

export default app;