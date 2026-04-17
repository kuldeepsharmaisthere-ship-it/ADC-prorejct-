/**
 * Lightweight Matrix class for MNA (Modified Nodal Analysis)
 * Implements LU Decomposition for solving AX = B
 */

export class Matrix {
  private rows: number;
  private cols: number;
  private data: Float64Array;

  constructor(rows: number, cols: number) {
    this.rows = rows;
    this.cols = cols;
    this.data = new Float64Array(rows * cols);
  }

  set(r: number, c: number, val: number) {
    if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
      this.data[r * this.cols + c] = val;
    }
  }

  get(r: number, c: number): number {
    return this.data[r * this.cols + c];
  }

  add(r: number, c: number, val: number) {
    if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
      this.data[r * this.cols + c] += val;
    }
  }

  /**
   * Solve AX = B using LU Decomposition
   */
  static solve(A: Matrix, B: number[]): number[] {
    const n = A.rows;
    const lu = new Matrix(n, n);
    const pivot = new Int32Array(n);

    // Deep copy A to LU for decomposition
    lu.data.set(A.data);

    // LU decomposition with partial pivoting
    for (let i = 0; i < n; i++) pivot[i] = i;

    for (let j = 0; j < n; j++) {
      let maxIdx = j;
      let maxVal = Math.abs(lu.get(j, j));

      for (let i = j + 1; i < n; i++) {
        const val = Math.abs(lu.get(i, j));
        if (val > maxVal) {
          maxVal = val;
          maxIdx = i;
        }
      }

      if (maxIdx !== j) {
        // Swap rows in LU
        for (let k = 0; k < n; k++) {
          const temp = lu.get(j, k);
          lu.set(j, k, lu.get(maxIdx, k));
          lu.set(maxIdx, k, temp);
        }
        // Swap pivot
        const tempPivot = pivot[j];
        pivot[j] = pivot[maxIdx];
        pivot[maxIdx] = tempPivot;
      }

      const pivotVal = lu.get(j, j);
      if (Math.abs(pivotVal) < 1e-20) {
        // Singular or near-singular matrix - small regularization
        lu.add(j, j, 1e-12);
      }

      for (let i = j + 1; i < n; i++) {
        const factor = lu.get(i, j) / lu.get(j, j);
        lu.set(i, j, factor);
        for (let k = j + 1; k < n; k++) {
          lu.add(i, k, -factor * lu.get(j, k));
        }
      }
    }

    // Forward substitution (LY = PB)
    const x = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      x[i] = B[pivot[i]];
      for (let j = 0; j < i; j++) {
        x[i] -= lu.get(i, j) * x[j];
      }
    }

    // Backward substitution (UX = Y)
    for (let i = n - 1; i >= 0; i--) {
      for (let j = i + 1; j < n; j++) {
        x[i] -= lu.get(i, j) * x[j];
      }
      x[i] /= lu.get(i, i);
    }

    return x;
  }
}
