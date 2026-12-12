// Catches every error and sends a clean JSON response
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid id';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
  } else if (!err.statusCode) {
    console.error(err);
    message = 'Something went wrong on the server';
  }

  res.status(statusCode).json({ message });
};

export default errorHandler;