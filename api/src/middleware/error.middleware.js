// this middleware intercepts the error and finds out more information about that error

const errorMiddleware = (err, req, res, next) => {
    try{
        let statusCode = err.statusCode || 500;
        let message = err.message || 'Internal Server Error';
        let code = err.code;

        // Handle Mongoose validation errors
        if (err.name === 'ValidationError') {
            statusCode = 400;
            message = Object.values(err.errors).map(e => e.message).join(', ');
            code = 'VALIDATION_ERROR';
        }

        // Handle Mongoose duplicate key errors
        if (err.code === 11000) {
            statusCode = 409;
            const field = Object.keys(err.keyValue)[0];
            message = `${field} already exists`;
            code = 'DUPLICATE_ERROR';
        }

        // Handle Mongoose CastError (invalid ObjectId format)
        if (err.name === 'CastError') {
            statusCode = 400;
            message = `Invalid ${err.path}: ${err.value}`;
            code = 'INVALID_ID';
        }

        const response = {
            success: false,
            message,
        };

        if (code) {
            response.code = code;
        }

        res.status(statusCode).json(response);
    }catch(error){
        next(error);
    }
};

export default errorMiddleware;