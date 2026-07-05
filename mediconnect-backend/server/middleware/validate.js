const Joi = require('joi');

const validate = (schema) => (req, res, next) => {
  if (!schema) return next();

  const { error, value } = schema.validate(req.body, {
    abortEarly:    false,
    stripUnknown:  true,
  });

  if (error) {
    const message = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ success: false, message });
  }

  req.body = value;
  next();
};

const registerSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(50).required(),
  lastName:  Joi.string().trim().min(2).max(50).required(),
  email:     Joi.string().email().lowercase().required(),
  password:  Joi.string().min(6).required(),
  phone:     Joi.string().allow('', null).optional(),
  role:      Joi.string().valid('patient', 'doctor').default('patient'),
});

const loginSchema = Joi.object({
  email:    Joi.string().email().required(),
  password: Joi.string().required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

const resetPasswordSchema = Joi.object({
  password:        Joi.string().min(6).required(),
  confirmPassword: Joi.string().allow('', null).optional(),
});

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};