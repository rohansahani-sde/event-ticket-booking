import env from "../config/environment.js";
import jwt from 'jsonwebtoken'
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";


const protect = async (req, res, next) =>{
    const header = req.headers.authorization;

    if(!header || !header.startsWith('Bearer ')){
        throw new ApiError(401, 'You are not logged in')
    }

    const token = header.split(' ')[1];
    let decoded;

    try {
        decoded = jwt.verify(token, env.jwtSecret);
    }
    catch(err){
        throw new ApiError(401, 'Invalid or expire token');
    }
    const user = await User.findById(decoded.id);
    if(!user){
        throw new ApiError(401, 'User no longer exists')
    }

    req.user = user;
    next();

}

export default protect