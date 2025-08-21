// Define cumulative distribution function (CDF) for standard normal distribution
function normCDF(x) {
  return 0.5 * (1 + erf(x / Math.sqrt(2)));
}

// Define probability density function (PDF) for standard normal distribution
function normPDF(x) {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

// Define error function (erf) for normal distribution
function erf(x) {
  // save the sign of x
  var sign = (x >= 0) ? 1 : -1;
  x = Math.abs(x);

  // constants
  var a1 =  0.254829592;
  var a2 = -0.284496736;
  var a3 =  1.421413741;
  var a4 = -1.453152027;
  var a5 =  1.061405429;
  var p  =  0.3275911;

  // A&S formula 7.1.26
  var t = 1.0/(1.0 + p*x);
  var y = 1.0 - (((((a5*t + a4)*t) + a3)*t + a2)*t + a1)*t*Math.exp(-x*x);

  return sign * y; // erf(-x) = -erf(x);
}

// Function to calculate Delta of an option
function optionDelta(type, S, X, r, T, sigma) {
  var d1 = (Math.log(S / X) + (r + 0.5 * Math.pow(sigma, 2)) * T) / (sigma * Math.sqrt(T));
  if (type == "call") {
    return Math.exp(-r * T) * normCDF(d1);
  } else if (type == "put") {
    return Math.exp(-r * T) * (normCDF(d1) - 1);
  } else {
    return "Invalid option type";
  }
}

// Function to calculate Gamma of an option
function optionGamma(S, X, r, T, sigma) {
  var d1 = (Math.log(S / X) + (r + 0.5 * Math.pow(sigma, 2)) * T) / (sigma * Math.sqrt(T));
  return Math.exp(-r * T) * normPDF(d1) / (S * sigma * Math.sqrt(T));
}

// Function to calculate Theta of an option
function optionTheta(type, S, X, r, T, sigma) {
  var d1 = (Math.log(S / X) + (r + 0.5 * Math.pow(sigma, 2)) * T) / (sigma * Math.sqrt(T));
  var d2 = d1 - sigma * Math.sqrt(T);
  if (type == "call") {
    return (-(S * normPDF(d1) * sigma) / (2 * Math.sqrt(T)) - r * X * Math.exp(-r * T) * normCDF(d2))/365;
  } else if (type == "put") {
    return (-(S * normPDF(d1) * sigma) / (2 * Math.sqrt(T)) + r * X * Math.exp(-r * T) * normCDF(-d2))/365;
  } else {
    return "Invalid option type";
  }
}

// Function to calculate Vega of an option
function optionVega(S, X, r, T, sigma) {
  var d1 = (Math.log(S / X) + (r + 0.5 * Math.pow(sigma, 2)) * T) / (sigma * Math.sqrt(T));
  return (S * Math.sqrt(T) * normPDF(d1))/100;
}

// Function to calculate Rho of an option
function optionRho(type, S, X, r, T, sigma) {
  var d2 = (Math.log(S / X) + (r - 0.5 * Math.pow(sigma, 2)) * T) / (sigma * Math.sqrt(T));
  if (type == "call") {
    return (T * X * Math.exp(-r * T) * normCDF(d2))/10000;
  } else if (type == "put") {
    return (-T * X * Math.exp(-r * T) * normCDF(-d2))/10000;
  } else {
    return "Invalid option type";
  }
}

// Function to calculate the Black-Scholes theoretical price of an option
function blackScholes(type, S, X, r, T, sigma) {
  var d1 = (Math.log(S / X) + (r + 0.5 * Math.pow(sigma, 2)) * T) / (sigma * Math.sqrt(T));
  var d2 = d1 - sigma * Math.sqrt(T);
  if (type == "call") {
    return S * normCDF(d1) - X * Math.exp(-r * T) * normCDF(d2);
  } else if (type == "put") {
    return X * Math.exp(-r * T) * normCDF(-d2) - S * normCDF(-d1);
  } else {
    return "Invalid option type";
  }
}

// Function to calculate implied volatility using Newton-Raphson method
function calculateImpliedVolatility(optionType, S, K, r, T, price, tol=1e-6, maxIter=100) {
    var sigma = 0.5; // Initial guess for volatility
    for (var i = 0; i < maxIter; i++) {
        var priceEst = blackScholes(optionType, S, K, r, T, sigma);
        var vega = S * Math.sqrt(T) * normPDF((Math.log(S / K) + (r + 0.5 * Math.pow(sigma, 2)) * T) / (sigma * Math.sqrt(T)));
        if (Math.abs(priceEst - price) < tol) {
            return sigma;
        }
        sigma -= (priceEst - price) / vega;
    }
    return null;
}

// Custom function to calculate implied volatility
function IMPLIED_VOLATILITY(optionType, S, K, r, T, price) {
    return calculateImpliedVolatility(optionType, S, K, r, T, price);
}
