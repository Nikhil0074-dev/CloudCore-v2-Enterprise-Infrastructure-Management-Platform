const AppError = require("../utils/AppError");

/**
 * validate(schema) — validates req.body against a Joi schema
 * Usage: router.post("/", validate(mySchema), controller)
 */
const validate = (schema) => (req, _res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const message = error.details.map((d) => d.message).join("; ");
    return next(new AppError(message, 400));
  }

  req.body = value;
  next();
};

module.exports = validate;
