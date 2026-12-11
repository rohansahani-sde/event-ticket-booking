const errorHandler = async ( err, req, res, next) =>{

    const statusCode = err.statusCode || 500 ;
    const message = err.statusCode ? statusCode : "Something went wrong on the server";
    
    if(!err.statusCode){
        console.log(err);
    }

    res.status(statusCode).json({message});

}

export default errorHandler