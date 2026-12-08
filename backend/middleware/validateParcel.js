const validateParcel = (req, res, next) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { destinationCity, weightKg, serviceType } = body;
  const errors = [];

  // Validate destinationCity
  if (typeof destinationCity !== 'string' || destinationCity.trim().length < 2) {
    errors.push('destinationCity is required and must be at least 2 characters long.');
  }

  // Validate weightKg (reject booleans, null, empty strings, NaN, Infinity)
  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    typeof weightKg === 'boolean' ||
    !Number.isFinite(parsedWeight)
  ) {
    errors.push('weightKg is required and must be a valid number.');
  } else if (parsedWeight < 0.1 || parsedWeight > 30) {
    errors.push('weightKg must be between 0.1 and 30 kg.');
  }

  // Validate serviceType (default to standard if omitted, otherwise must be standard or express)
  const resolvedServiceType =
    serviceType === undefined || serviceType === '' ? 'standard' : serviceType;
  if (typeof resolvedServiceType !== 'string' || !['standard', 'express'].includes(resolvedServiceType)) {
    errors.push('serviceType must be either "standard" or "express".');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  // Normalize validated values on req.body
  req.body = {
    ...body,
    destinationCity: destinationCity.trim(),
    weightKg: parsedWeight,
    serviceType: resolvedServiceType,
  };

  return next();
};

module.exports = validateParcel;
