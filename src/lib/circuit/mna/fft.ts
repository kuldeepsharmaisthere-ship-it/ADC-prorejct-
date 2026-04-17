/**
 * Specialized Radix-2 Fast Fourier Transform implementation
 */

export interface Complex {
  re: number;
  im: number;
}

export function fft(input: number[]): Complex[] {
  const n = input.length;
  if (n <= 1) return [{ re: input[0] || 0, im: 0 }];

  // Ensure n is a power of 2
  const isPowerOfTwo = (n & (n - 1)) === 0;
  if (!isPowerOfTwo) {
    // Pad to next power of 2
    const nextN = Math.pow(2, Math.ceil(Math.log2(n)));
    const padded = new Array(nextN).fill(0);
    for (let i = 0; i < n; i++) padded[i] = input[i];
    return fft(padded);
  }

  const even = input.filter((_, i) => i % 2 === 0);
  const odd = input.filter((_, i) => i % 2 !== 0);

  const resEven = fft(even);
  const resOdd = fft(odd);

  const results = new Array(n);
  for (let k = 0; k < n / 2; k++) {
    const angle = (-2 * Math.PI * k) / n;
    const t = {
      re: Math.cos(angle) * resOdd[k].re - Math.sin(angle) * resOdd[k].im,
      im: Math.sin(angle) * resOdd[k].re + Math.cos(angle) * resOdd[k].im,
    };

    results[k] = {
      re: resEven[k].re + t.re,
      im: resEven[k].im + t.im,
    };
    results[k + n / 2] = {
      re: resEven[k].re - t.re,
      im: resEven[k].im - t.im,
    };
  }

  return results;
}

export function getMagnitude(complex: Complex[]): number[] {
  // Return magnitude of first half (Nyquist limit)
  const n = complex.length / 2;
  const result = new Array(n);
  for (let i = 0; i < n; i++) {
    result[i] = Math.sqrt(complex[i].re ** 2 + complex[i].im ** 2);
  }
  return result;
}
