import { loginUser, registerUser } from "../services/auth.service.js";
import { validateLogin, validateRegister } from "../validators/auth.validator.js"



export const register = async (req, res) =>{
    validateRegister(req.body);
    const result = await registerUser(req.body);
    res.status(201).json(result);
}

export const login = async (req, res) =>{
    validateLogin(req.body);
    const result = await loginUser(req.body);
    
    res.status(200).json(result);
    
}

export const getMe = async (req, res) =>{
    res.status(200).json({
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
    })
}