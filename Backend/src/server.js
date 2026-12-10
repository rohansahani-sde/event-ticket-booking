import app from './app.js'
import { connectDB } from './config/database.js';

import config from './config/environment.js';

const startServer = async () => {
    try{
        await connectDB();
        console.log("MongoDB Connected")


        app.listen(config.port, ()=>{
            console.log(`Server running on port ${config.port}`)
        })

    }catch(err){
        console.log("Failed to start server : ", err.message)
        process.exit(1)
    }
}

startServer()
