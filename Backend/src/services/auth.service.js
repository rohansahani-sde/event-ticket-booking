import User from "../models/User.js"
import ApiError from "../utils/ApiError.js";
import bcrypt from 'bcryptjs'
import generateToken from "../utils/generateToken.js";


const formatUser = (user) => ({
    id:user._id,
    name: user.name,
    email: user.email,
    role: user.role,
})

export const registerUser = async( {name, email, password}) =>{
    const existingUser = await User.findOne({email: email.toLowerCase() }); 
    if(existingUser){
        throw new ApiError(409, 'Email is allready registered')
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({name, email, password: hashedPassword})

    return {token: generateToken(user), user: formatUser(user) };
}


export const loginUser = async ({email, password}) =>{
    const user = await User.findOne({email: email.toLowerCase()});
    const isMatch = user && (await bcrypt.compare(password, user.password));

    if(!isMatch){
        throw new ApiError(401, 'Invalid email or password');
    }
    return {token : generateToken(user), user: formatUser(user) };
}