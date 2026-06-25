// Lógica pura extraída de server/routes/bookings.ts para testes unitários

function calculateTotalPrice(checkIn: string, checkOut: string, pricePerNight: number): number {
  const nights = Math.ceil(
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)
  );
  return nights * pricePerNight;
}

function isValidDateRange(checkIn: string, checkOut: string): boolean {
  return new Date(checkOut) > new Date(checkIn);
}

describe("calculateTotalPrice", () => {
  it("calcula corretamente para 1 noite", () => {
    expect(calculateTotalPrice("2026-07-01", "2026-07-02", 200)).toBe(200);
  });

  it("calcula corretamente para múltiplas noites", () => {
    expect(calculateTotalPrice("2026-07-01", "2026-07-05", 150)).toBe(600);
  });

  it("lida com valores decimais de diária", () => {
    expect(calculateTotalPrice("2026-08-10", "2026-08-13", 99.9)).toBeCloseTo(299.7, 2);
  });

  it("retorna 0 quando check-in e check-out são no mesmo dia", () => {
    expect(calculateTotalPrice("2026-09-01", "2026-09-01", 300)).toBe(0);
  });
});

describe("isValidDateRange", () => {
  it("retorna true quando check-out é depois do check-in", () => {
    expect(isValidDateRange("2026-07-01", "2026-07-10")).toBe(true);
  });

  it("retorna false quando check-out é antes do check-in", () => {
    expect(isValidDateRange("2026-07-10", "2026-07-01")).toBe(false);
  });

  it("retorna false quando datas são iguais", () => {
    expect(isValidDateRange("2026-07-01", "2026-07-01")).toBe(false);
  });
});
