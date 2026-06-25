// Lógica pura extraída de server/routes/civicPoints.ts para testes unitários

function calculateBalance(transactions: { type: "earned" | "redeemed"; points: number }[]): number {
  return transactions.reduce(
    (sum, t) => sum + (t.type === "earned" ? t.points : -t.points),
    0
  );
}

function canRedeem(balance: number, pointsToRedeem: number): boolean {
  return pointsToRedeem >= 100 && balance >= pointsToRedeem;
}

describe("calculateBalance", () => {
  it("retorna 0 para lista vazia", () => {
    expect(calculateBalance([])).toBe(0);
  });

  it("soma corretamente pontos ganhos", () => {
    const t: { type: "earned" | "redeemed"; points: number }[] = [
      { type: "earned", points: 50 },
      { type: "earned", points: 20 },
    ];
    expect(calculateBalance(t)).toBe(70);
  });

  it("subtrai corretamente pontos resgatados", () => {
    const t: { type: "earned" | "redeemed"; points: number }[] = [
      { type: "earned", points: 150 },
      { type: "redeemed", points: 100 },
    ];
    expect(calculateBalance(t)).toBe(50);
  });

  it("retorna negativo quando resgates excedem ganhos", () => {
    const t: { type: "earned" | "redeemed"; points: number }[] = [
      { type: "earned", points: 10 },
      { type: "redeemed", points: 30 },
    ];
    expect(calculateBalance(t)).toBe(-20);
  });
});

describe("canRedeem", () => {
  it("não permite resgatar menos de 100 pontos", () => {
    expect(canRedeem(500, 50)).toBe(false);
  });

  it("não permite resgatar quando saldo é insuficiente", () => {
    expect(canRedeem(80, 100)).toBe(false);
  });

  it("permite resgatar quando saldo é suficiente e valor >= 100", () => {
    expect(canRedeem(200, 100)).toBe(true);
  });

  it("permite resgatar exatamente o saldo disponível", () => {
    expect(canRedeem(100, 100)).toBe(true);
  });
});
