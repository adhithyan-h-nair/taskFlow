import { ApiError } from "../utils/ApiError.js";

export const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);
    if(!result.success){
        const details = result.error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
        }));
        return next(new ApiError(400, "Validation Error", "VALIDATION_ERROR", details));
    }
    req.body = result.data;
    next();
}