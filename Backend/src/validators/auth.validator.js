import ApiError from "../utils/ApiError.js"

export const validateRegister = ({name, email, password}) =>{
    if(!name || !email, !password) {
        throw new ApiError(400, 'name, email and password are required')
    }
    if(!email.includes('@')){
        throw new ApiError(400, 'email is not valid')
    }
    if(password.length < 6) {
        throw new ApiError(400, 'Password must be at least 6 characters')
    }

}

export const validateLogin = ({email, password}) =>{
    if(!email || !password) throw new ApiError(400, 'email ans password are required')
}