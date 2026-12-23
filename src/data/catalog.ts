export interface ConstantItem {
  symbol: string;
  name: string;
  value: string;
  unit: string;
  insert: string;
}

export interface ConversionItem {
  id: string;
  label: string;
  fromUnit: string;
  toUnit: string;
  factor?: number;
  convert: (v: number) => number;
}

export interface CatalogFunction {
  name: string;
  syntax: string;
  insert: string;
  cursorOffset: number;
  description: string;
  category: string;
}

export const SCIENTIFIC_CONSTANTS: ConstantItem[] = [
  { symbol: 'π', name: 'Pi', value: '3.1415926536', unit: '', insert: 'π' },
  { symbol: 'e', name: "Euler's number", value: '2.7182818285', unit: '', insert: 'e' },
  { symbol: 'φ', name: 'Golden ratio', value: '1.6180339887', unit: '', insert: 'phi' },
  { symbol: 'c₀', name: 'Speed of light in vacuum', value: '299792458', unit: 'm/s', insert: 'c0' },
  { symbol: 'G', name: 'Gravitational constant', value: '6.67430×10⁻¹¹', unit: 'm³/(kg·s²)', insert: 'G0' },
  { symbol: 'h', name: 'Planck constant', value: '6.62607×10⁻³⁴', unit: 'J·s', insert: 'h0' },
  { symbol: 'g', name: 'Standard gravity', value: '9.80665', unit: 'm/s²', insert: 'g0' },
  { symbol: 'Nₐ', name: 'Avogadro constant', value: '6.02214×10²³', unit: '1/mol', insert: 'NA' },
  { symbol: 'k_B', name: 'Boltzmann constant', value: '1.38065×10⁻²³', unit: 'J/K', insert: 'kB' },
  { symbol: 'R', name: 'Molar gas constant', value: '8.31446', unit: 'J/(mol·K)', insert: 'R_gas' },
  { symbol: 'qₑ', name: 'Elementary charge', value: '1.60218×10⁻¹⁹', unit: 'C', insert: 'qe' },
  { symbol: 'mₑ', name: 'Electron mass', value: '9.10938×10⁻³¹', unit: 'kg', insert: 'me' },
  { symbol: 'mₚ', name: 'Proton mass', value: '1.67262×10⁻²⁷', unit: 'kg', insert: 'mp' },
  { symbol: 'ε₀', name: 'Vacuum permittivity', value: '8.85419×10⁻¹²', unit: 'F/m', insert: 'eps0' },
  { symbol: 'μ₀', name: 'Vacuum permeability', value: '1.25664×10⁻⁶', unit: 'N/A²', insert: 'mu0' },
];

export const UNIT_CONVERSIONS: ConversionItem[] = [
  { id: 'in-cm', label: 'in → cm', fromUnit: 'in', toUnit: 'cm', convert: (v) => v * 2.54 },
  { id: 'cm-in', label: 'cm → in', fromUnit: 'cm', toUnit: 'in', convert: (v) => v / 2.54 },
  { id: 'ft-m', label: 'ft → m', fromUnit: 'ft', toUnit: 'm', convert: (v) => v * 0.3048 },
  { id: 'm-ft', label: 'm → ft', fromUnit: 'm', toUnit: 'ft', convert: (v) => v / 0.3048 },
  { id: 'mi-km', label: 'mi → km', fromUnit: 'mi', toUnit: 'km', convert: (v) => v * 1.609344 },
  { id: 'km-mi', label: 'km → mi', fromUnit: 'km', toUnit: 'mi', convert: (v) => v / 1.609344 },
  { id: 'lb-kg', label: 'lb → kg', fromUnit: 'lb', toUnit: 'kg', convert: (v) => v * 0.45359237 },
  { id: 'kg-lb', label: 'kg → lb', fromUnit: 'kg', toUnit: 'lb', convert: (v) => v / 0.45359237 },
  { id: 'c-f', label: '°C → °F', fromUnit: '°C', toUnit: '°F', convert: (v) => (v * 9) / 5 + 32 },
  { id: 'f-c', label: '°F → °C', fromUnit: '°F', toUnit: '°C', convert: (v) => ((v - 32) * 5) / 9 },
  { id: 'c-k', label: '°C → K', fromUnit: '°C', toUnit: 'K', convert: (v) => v + 273.15 },
  { id: 'k-c', label: 'K → °C', fromUnit: 'K', toUnit: '°C', convert: (v) => v - 273.15 },
  { id: 'kmh-ms', label: 'km/h → m/s', fromUnit: 'km/h', toUnit: 'm/s', convert: (v) => v / 3.6 },
  { id: 'ms-kmh', label: 'm/s → km/h', fromUnit: 'm/s', toUnit: 'km/h', convert: (v) => v * 3.6 },
  { id: 'cal-j', label: 'cal → J', fromUnit: 'cal', toUnit: 'J', convert: (v) => v * 4.184 },
  { id: 'j-cal', label: 'J → cal', fromUnit: 'J', toUnit: 'cal', convert: (v) => v / 4.184 },
  { id: 'atm-kpa', label: 'atm → kPa', fromUnit: 'atm', toUnit: 'kPa', convert: (v) => v * 101.325 },
  { id: 'deg-rad', label: 'deg → rad', fromUnit: 'deg', toUnit: 'rad', convert: (v) => (v * Math.PI) / 180 },
];

export const CATEGORY_LABELS: Record<string, string> = {
  arith: 'Arithmetic',
  algebra: 'Algebra & CAS',
  solver: 'Equation Solver',
  calculus: 'Calculus',
  list: 'List Operations',
  'linear algebra': 'Linear Algebra',
  combinatorics: 'Combinatorics',
  'stat dist': 'Statistics & Random',
  number: 'Number Theory',
  boolean: 'Boolean & Logic',
  special: 'Special Functions',
  others: 'Other Utilities',
};

export const CATALOG_FUNCTIONS: CatalogFunction[] = [
  // Arith
  { name: 'Abs', syntax: 'Abs(x)', insert: 'Abs()', cursorOffset: 1, description: 'Absolute value', category: 'arith' },
  { name: 'Sqrt', syntax: '√(x)', insert: '√()', cursorOffset: 1, description: 'Square root', category: 'arith' },
  { name: 'Cbrt', syntax: '³√(x)', insert: '³√()', cursorOffset: 1, description: 'Cube root', category: 'arith' },
  { name: 'Root', syntax: 'root(x, n)', insert: 'root(, )', cursorOffset: 3, description: 'nth root of x', category: 'arith' },
  { name: 'Mod', syntax: 'Mod(a, b)', insert: 'Mod(, )', cursorOffset: 3, description: 'Modulo remainder', category: 'arith' },
  { name: 'Ceil', syntax: 'Ceil(x)', insert: 'Ceil()', cursorOffset: 1, description: 'Round up to integer', category: 'arith' },
  { name: 'Floor', syntax: 'Floor(x)', insert: 'Floor()', cursorOffset: 1, description: 'Round down to integer', category: 'arith' },
  { name: 'Round', syntax: 'round(x, n)', insert: 'round(, )', cursorOffset: 3, description: 'Round to n decimals', category: 'arith' },

  // Algebra
  { name: 'Factor', syntax: 'FACTOR(expr)', insert: 'FACTOR()', cursorOffset: 1, description: 'Factor polynomial expression', category: 'algebra' },
  { name: 'Expand', syntax: 'EXPAND(expr)', insert: 'EXPAND()', cursorOffset: 1, description: 'Expand brackets and powers', category: 'algebra' },
  { name: 'Simplify', syntax: 'SIMPLY(expr)', insert: 'SIMPLY()', cursorOffset: 1, description: 'Algebraic simplification', category: 'algebra' },
  { name: 'PartFrac', syntax: 'partfrac(expr, x)', insert: 'partfrac(, x)', cursorOffset: 4, description: 'Partial fraction decomposition', category: 'algebra' },
  { name: 'Substitute', syntax: 'expr /. x -> val', insert: ' /. x -> ', cursorOffset: 0, description: 'Substitute value for variable', category: 'algebra' },

  // Solver
  { name: 'Solve', syntax: 'SOLVE(eq, x)', insert: 'SOLVE(, x)', cursorOffset: 4, description: 'Solve equation for variable', category: 'solver' },
  { name: 'Solve Equation', syntax: 'expr1 = expr2', insert: ' = 0', cursorOffset: 0, description: 'Implicit equation solve', category: 'solver' },

  // Calculus
  { name: 'Derivative', syntax: 'd/dx(expr, x)', insert: 'd/dx(, x)', cursorOffset: 4, description: 'Symbolic first derivative', category: 'calculus' },
  { name: 'Integral', syntax: '∫(expr, x)', insert: '∫(, x)', cursorOffset: 4, description: 'Symbolic indefinite integral', category: 'calculus' },
  { name: 'Definite Integral', syntax: '∫(expr, x, a, b)', insert: '∫(, x, 0, 1)', cursorOffset: 10, description: 'Numerical definite integral', category: 'calculus' },
  { name: 'Limit', syntax: 'Limit(expr, x, a)', insert: 'Limit(, x, 0)', cursorOffset: 7, description: 'Symbolic limit as x -> a', category: 'calculus' },
  { name: 'Sum (Σ)', syntax: 'Sum(expr, k, a, b)', insert: 'Sum(, k, 1, 10)', cursorOffset: 10, description: 'Finite summation', category: 'calculus' },
  { name: 'Product (Π)', syntax: 'Prod(expr, k, a, b)', insert: 'Prod(, k, 1, 5)', cursorOffset: 9, description: 'Finite product', category: 'calculus' },
  { name: 'Laplace', syntax: 'laplace(f, t, s)', insert: 'laplace(, t, s)', cursorOffset: 7, description: 'Laplace transform', category: 'calculus' },

  // List
  { name: 'Mean', syntax: 'mean([a, b, c])', insert: 'mean([])', cursorOffset: 2, description: 'Arithmetic mean of list', category: 'list' },
  { name: 'Median', syntax: 'median([a, b, c])', insert: 'median([])', cursorOffset: 2, description: 'Median of list', category: 'list' },
  { name: 'Std Dev', syntax: 'std([a, b, c])', insert: 'std([])', cursorOffset: 2, description: 'Standard deviation', category: 'list' },
  { name: 'Variance', syntax: 'variance([a, b, c])', insert: 'variance([])', cursorOffset: 2, description: 'Sample variance', category: 'list' },
  { name: 'Min', syntax: 'min([a, b, c])', insert: 'min([])', cursorOffset: 2, description: 'Minimum element', category: 'list' },
  { name: 'Max', syntax: 'max([a, b, c])', insert: 'max([])', cursorOffset: 2, description: 'Maximum element', category: 'list' },

  // Linear Algebra
  { name: 'Det', syntax: 'Det(M)', insert: 'Det()', cursorOffset: 1, description: 'Matrix determinant', category: 'linear algebra' },
  { name: 'Inverse', syntax: 'inv(M)', insert: 'inv()', cursorOffset: 1, description: 'Matrix inverse', category: 'linear algebra' },
  { name: 'Transpose', syntax: 'Transpose(M)', insert: 'Transpose()', cursorOffset: 1, description: 'Matrix transpose', category: 'linear algebra' },
  { name: 'Trace', syntax: 'Trace(M)', insert: 'Trace()', cursorOffset: 1, description: 'Sum of diagonal entries', category: 'linear algebra' },
  { name: 'Rank', syntax: 'Rank(M)', insert: 'Rank()', cursorOffset: 1, description: 'Matrix rank', category: 'linear algebra' },
  { name: 'RowReduce', syntax: 'RowReduce(M)', insert: 'RowReduce()', cursorOffset: 1, description: 'Reduced row echelon form', category: 'linear algebra' },
  { name: 'Eigenvalues', syntax: 'EiValues(M)', insert: 'EiValues()', cursorOffset: 1, description: 'Matrix eigenvalues', category: 'linear algebra' },
  { name: 'Eigenvectors', syntax: 'EiVectors(M)', insert: 'EiVectors()', cursorOffset: 1, description: 'Matrix eigenvectors', category: 'linear algebra' },
  { name: 'Dot Product', syntax: 'Dot(u, v)', insert: 'Dot(, )', cursorOffset: 3, description: 'Vector dot product', category: 'linear algebra' },
  { name: 'Cross Product', syntax: 'Cross(u, v)', insert: 'Cross(, )', cursorOffset: 3, description: '3D vector cross product', category: 'linear algebra' },

  // Combinatorics
  { name: 'nPr', syntax: 'nPr(n, r)', insert: 'nPr(, )', cursorOffset: 3, description: 'Permutations P(n, r)', category: 'combinatorics' },
  { name: 'nCr', syntax: 'nCr(n, r)', insert: 'nCr(, )', cursorOffset: 3, description: 'Combinations C(n, r)', category: 'combinatorics' },
  { name: 'Factorial', syntax: 'n!', insert: '!', cursorOffset: 0, description: 'Factorial n!', category: 'combinatorics' },

  // Stat & Random
  { name: 'Random', syntax: 'rand()', insert: 'rand()', cursorOffset: 0, description: 'Random float in [0, 1)', category: 'stat dist' },
  { name: 'Random Int', syntax: 'randInt(min, max)', insert: 'randInt(1, 100)', cursorOffset: 0, description: 'Random integer in [min, max]', category: 'stat dist' },

  // Number Theory
  { name: 'GCD', syntax: 'GCD(a, b)', insert: 'GCD(, )', cursorOffset: 3, description: 'Greatest common divisor', category: 'number' },
  { name: 'LCM', syntax: 'LCM(a, b)', insert: 'LCM(, )', cursorOffset: 3, description: 'Least common multiple', category: 'number' },
  { name: 'Prime Factors', syntax: 'pfactor(n)', insert: 'pfactor()', cursorOffset: 1, description: 'Prime factorization', category: 'number' },

  // Boolean
  { name: 'Equal (==)', syntax: 'a == b', insert: ' == ', cursorOffset: 0, description: 'Equality check', category: 'boolean' },
  { name: 'Not Equal (≠)', syntax: 'a ≠ b', insert: ' ≠ ', cursorOffset: 0, description: 'Inequality check', category: 'boolean' },
  { name: 'And', syntax: 'a and b', insert: ' and ', cursorOffset: 0, description: 'Logical AND', category: 'boolean' },
  { name: 'Or', syntax: 'a or b', insert: ' or ', cursorOffset: 0, description: 'Logical OR', category: 'boolean' },
  { name: 'Xor', syntax: 'a xor b', insert: ' xor ', cursorOffset: 0, description: 'Logical XOR', category: 'boolean' },

  // Special
  { name: 'Gamma', syntax: 'gamma(x)', insert: 'gamma()', cursorOffset: 1, description: 'Gamma function', category: 'special' },
  { name: 'Erf', syntax: 'erf(x)', insert: 'erf()', cursorOffset: 1, description: 'Error function', category: 'special' },
  { name: 'Sinh', syntax: 'Sinh(x)', insert: 'Sinh()', cursorOffset: 1, description: 'Hyperbolic sine', category: 'special' },
  { name: 'Cosh', syntax: 'Cosh(x)', insert: 'Cosh()', cursorOffset: 1, description: 'Hyperbolic cosine', category: 'special' },
  { name: 'Tanh', syntax: 'Tanh(x)', insert: 'Tanh()', cursorOffset: 1, description: 'Hyperbolic tangent', category: 'special' },

  // Others
  { name: 'Polar', syntax: 'Pol(x, y)', insert: 'Pol(, )', cursorOffset: 3, description: 'Convert rectangular to polar', category: 'others' },
  { name: 'Rectangular', syntax: 'Rec(r, θ)', insert: 'Rec(, )', cursorOffset: 3, description: 'Convert polar to rectangular', category: 'others' },
  { name: 'Log Base b', syntax: 'logBase(b, x)', insert: 'logBase(, )', cursorOffset: 3, description: 'Logarithm base b of x', category: 'others' },
];
