// Porządkowanie LaTeX-u z odpowiedzi AI (src/lib/tex-tidy.ts) i budowa odpowiedzi z bloków (src/lib/rich-text.ts):
// ułamki piętrowe → dzielenie (bez zmiany wartości), długie rachunki → linia pod linią, bloki $$…$$ pod krokami listy.
import katex from "katex";
import { describe, expect, it } from "vitest";
import { parseRichText, type RichBlock } from "@/lib/rich-text";
import { isLongCalculation, tidyInlineMath, tidyTex } from "@/lib/tex-tidy";

/** Wzór musi dać się złożyć w KaTeX-u bez błędu – inaczej uczeń zobaczyłby czerwony komunikat zamiast rachunku. */
function renders(tex: string, displayMode = false) {
  expect(() => katex.renderToString(tex, { displayMode, throwOnError: true }), tex).not.toThrow();
}

describe("ułamki piętrowe → dzielenie", () => {
  it.each([
    // [wejście, wynik w zdaniu]
    ["\\frac{\\dfrac{1}{2}}{\\dfrac{3}{4}}", "\\frac{1}{2} : \\frac{3}{4}"],
    ["\\frac{\\frac{a}{b}}{c}", "\\frac{a}{b} : c"],
    ["\\frac{1 + \\frac{1}{x}}{x - 1}", "\\left(1 + \\frac{1}{x}\\right) : \\left(x - 1\\right)"],
    ["\\frac{-\\frac{1}{2}}{3}", "-\\frac{1}{2} : 3"],
    ["\\frac{(a+b)}{\\frac{1}{2}}", "(a+b) : \\frac{1}{2}"],
    ["\\frac{\\frac{1}{2}}{2x}", "\\frac{1}{2} : \\left(2x\\right)"],
    ["\\frac{\\frac{1}{2}}{x^2}", "\\frac{1}{2} : x^2"],
    ["\\frac{\\frac{1}{2}}{\\sqrt{3}}", "\\frac{1}{2} : \\sqrt{3}"],
    ["\\frac{\\frac{a}{b} : c}{d}", "\\left(\\frac{a}{b} : c\\right) : d"],
  ])("%s → %s", (input, output) => {
    expect(tidyTex(input, "inline")).toBe(output);
    renders(output);
  });

  it("nawias tam, gdzie bez niego zmieniłaby się kolejność działań (mnożenie, potęga przy ułamku)", () => {
    expect(tidyTex("2\\frac{\\frac{a}{b}}{c}", "inline")).toBe("2\\left(\\frac{a}{b} : c\\right)");
    expect(tidyTex("\\frac{\\frac{a}{b}}{c}^2", "inline")).toBe("\\left(\\frac{a}{b} : c\\right)^2");
    expect(tidyTex("d : \\frac{\\frac{a}{b}}{c}", "inline")).toBe("d : \\left(\\frac{a}{b} : c\\right)");
    // bez potrzeby nawiasu nie dokładamy: suma, relacja, mnożenie ze znakiem
    expect(tidyTex("x = \\frac{\\frac{a}{b}}{c} + 1", "inline")).toBe("x = \\frac{a}{b} : c + 1");
    expect(tidyTex("3 \\cdot \\frac{\\frac{a}{b}}{c}", "inline")).toBe("3 \\cdot \\frac{a}{b} : c");
  });

  it("ułamek w wykładniku i w nawiasie – grupa ogranicza dzielenie, nawias zbędny", () => {
    expect(tidyTex("2^{\\frac{\\frac{1}{2}}{3}}", "inline")).toBe("2^{\\frac{1}{2} : 3}");
    expect(tidyTex("\\left(\\frac{\\frac{1}{2}}{3}\\right)", "inline")).toBe("\\left(\\frac{1}{2} : 3\\right)");
  });

  it("zwykłe ułamki zostają nietknięte; w zdaniu \\dfrac i \\displaystyle znikają (rozpychały linię)", () => {
    expect(tidyTex("\\frac{a}{b} + \\frac{c}{d}", "inline")).toBe("\\frac{a}{b} + \\frac{c}{d}");
    expect(tidyTex("\\displaystyle \\dfrac{1}{2}", "inline")).toBe("\\frac{1}{2}");
    expect(tidyTex("\\sqrt{\\frac{1}{2}}", "inline")).toBe("\\sqrt{\\frac{1}{2}}");
  });

  it("procent w LaTeX-u to komentarz – zamieniamy na znak procentu; zepsuty zapis wraca bez zmian", () => {
    expect(tidyTex("50%", "inline")).toBe("50\\%");
    expect(tidyTex("50\\%", "inline")).toBe("50\\%");
    expect(tidyTex("\\frac{\\frac{1}{2}{3}", "inline")).toBe("\\frac{\\frac{1}{2}{3}");
  });
});

describe("długi rachunek w bloku → linia pod linią", () => {
  it("łańcuch równości dzielony przy znakach równości, wyrównany", () => {
    const tex = "x = 2 \\cdot 3 + 4 \\cdot 5 = 6 + 20 = 26";
    expect(tidyTex(tex, "display")).toBe("\\begin{aligned}x &= 2 \\cdot 3 + 4 \\cdot 5 \\\\ &= 6 + 20 \\\\ &= 26\\end{aligned}");
    renders(tidyTex(tex, "display"), true);
  });

  it("kropka albo przecinek na końcu bloku zostaje na końcu ostatniej linii; przybliżenie też dzieli", () => {
    expect(tidyTex("P = \\frac{1}{2} \\cdot 8 \\cdot 5 = 4 \\cdot 5 = 20.", "display")).toBe("\\begin{aligned}P &= \\frac{1}{2} \\cdot 8 \\cdot 5 \\\\ &= 4 \\cdot 5 \\\\ &= 20.\\end{aligned}");
    expect(tidyTex("\\sqrt{2} \\cdot 7 + 1 = 7\\sqrt{2} + 1 \\approx 10{,}9", "display")).toContain("&\\approx 10{,}9");
  });

  it("krótki łańcuch, nierówności, „lub” i gotowe układy zostają w jednej linii", () => {
    for (const tex of ["\\Delta = 25 - 16 = 9", "0 < x = 2y + 3 \\cdot 4 = 15 + 12 + 3", "x = 2 + 3 + 4 + 5 \\lor x = 3 + 4 + 5 + 6", "\\begin{aligned} a &= 1 \\\\ &= 2 \\end{aligned}"]) {
      expect(tidyTex(tex, "display")).toBe(tex);
      renders(tex, true);
    }
    expect(isLongCalculation("\\Delta = 25 - 16 = 9")).toBe(false);
    expect(isLongCalculation("\\Delta = 5^2 - 4 \\cdot 1 \\cdot 4 = 25 - 16 = 9")).toBe(true);
  });

  it("wzory w linijce tekstu porządkowane osobno, tekst bez zmian", () => {
    expect(tidyInlineMath("Mamy $\\dfrac{1}{2}$ i $\\frac{\\frac{1}{2}}{3}$ – koniec.")).toBe("Mamy $\\frac{1}{2}$ i $\\frac{1}{2} : 3$ – koniec.");
    // kropka i przecinek za wzorem wchodzą do wzoru – nie spadną samotnie do nowej linii
    expect(tidyInlineMath("To $x = 4$. A $y = 2$, czyli $z$ – i $5$zł.")).toBe("To $x = 4.$ A $y = 2,$ czyli $z$ – i $5$zł.");
  });
});

/** Krótki opis bloków do porównań w testach. */
function shape(blocks: RichBlock[]): unknown[] {
  return blocks.map((block) => {
    if (block.kind === "paragraph") return { p: block.lines };
    if (block.kind === "math") return { math: block.tex, ...(block.pending ? { pending: true } : {}) };
    return {
      [block.ordered ? "ol" : "ul"]: block.items.map((item) => ({ n: item.number, pieces: item.pieces.map((p) => (p.kind === "math" ? { math: p.tex } : p.text)) })),
    };
  });
}

describe("odpowiedź AI → bloki", () => {
  it("akapity po pustych liniach, w akapicie łamanie linii", () => {
    expect(shape(parseRichText("Pierwszy.\nDruga linia.\n\nNowy akapit."))).toEqual([{ p: ["Pierwszy.", "Druga linia."] }, { p: ["Nowy akapit."] }]);
  });

  it("lista numerowana z pustymi liniami między krokami to jedna lista; przerwana akapitem liczy dalej", () => {
    expect(shape(parseRichText("1. Pierwszy\n\n2. Drugi\n\n3. Trzeci"))).toEqual([{ ol: [{ n: 1, pieces: ["Pierwszy"] }, { n: 2, pieces: ["Drugi"] }, { n: 3, pieces: ["Trzeci"] }] }]);
    expect(shape(parseRichText("1. Pierwszy\n\nUwaga na dziedzinę.\n\n2. Drugi"))).toEqual([
      { ol: [{ n: 1, pieces: ["Pierwszy"] }] },
      { p: ["Uwaga na dziedzinę."] },
      { ol: [{ n: 2, pieces: ["Drugi"] }] },
    ]);
  });

  it("rachunek $$…$$ pod krokiem należy do kroku – także po pustej linii, jeśli lista idzie dalej", () => {
    const text = "1. Liczymy deltę:\n$$\\Delta = 25 - 16 = 9$$\nczyli dwa pierwiastki.\n\n2. Pierwiastki:\n\n$$x_1 = 1, \\quad x_2 = 4$$\n\n3. Odpowiedź.";
    expect(shape(parseRichText(text))).toEqual([
      {
        ol: [
          { n: 1, pieces: ["Liczymy deltę:", { math: "\\Delta = 25 - 16 = 9" }, "czyli dwa pierwiastki."] },
          { n: 2, pieces: ["Pierwiastki:", { math: "x_1 = 1, \\quad x_2 = 4" }] },
          { n: 3, pieces: ["Odpowiedź."] },
        ],
      },
    ]);
  });

  it("blok wzoru między akapitami stoi osobno; \\[ \\] i \\( \\) jak $$ $$ i $ $", () => {
    expect(shape(parseRichText("Mamy:\n\\[x^2 = 4\\]\nwięc \\(x = 2\\) lub $x = -2$."))).toEqual([{ p: ["Mamy:"] }, { math: "x^2 = 4" }, { p: ["więc $x = 2$ lub $x = -2.$"] }]);
  });

  it("długi rachunek zapisany w zdaniu trafia do bloku, przecinek za nim – do wzoru", () => {
    expect(shape(parseRichText("Mamy $\\Delta = 5^2 - 4 \\cdot 1 \\cdot 4 = 25 - 16 = 9$, więc są dwa pierwiastki."))).toEqual([
      { p: ["Mamy"] },
      { math: "\\Delta = 5^2 - 4 \\cdot 1 \\cdot 4 = 25 - 16 = 9," },
      { p: ["więc są dwa pierwiastki."] },
    ]);
    // krótki wzór zostaje w zdaniu (uporządkowany)
    expect(shape(parseRichText("Wynik: $\\dfrac{1}{2}$."))).toEqual([{ p: ["Wynik: $\\frac{1}{2}.$"] }]);
  });

  it("lista punktowana i dalszy ciąg kroku w następnej linii", () => {
    expect(shape(parseRichText("- dziedzina: $x \\neq 0$\n  pamiętaj o niej\n- wynik"))).toEqual([{ ul: [{ n: null, pieces: ["dziedzina: $x \\neq 0$", "pamiętaj o niej"] }, { n: null, pieces: ["wynik"] }] }]);
  });

  it("w trakcie odpowiedzi niedomknięty wzór nie miga surowym zapisem; po zakończeniu tekst zostaje", () => {
    expect(shape(parseRichText("Liczymy:\n$$\\frac{1", { streaming: true }))).toEqual([{ p: ["Liczymy:"] }, { math: "\\frac{1", pending: true }]);
    expect(shape(parseRichText("Wynik to $\\frac{1", { streaming: true }))).toEqual([{ p: ["Wynik to"] }]);
    expect(shape(parseRichText("Koszt to 5$ za sztukę"))).toEqual([{ p: ["Koszt to 5$ za sztukę"] }]);
  });

  it("każdy blok z przykładowej odpowiedzi daje się złożyć w KaTeX-u", () => {
    const answer = "1. Upraszczamy:\n$$\\frac{\\dfrac{1}{2} + \\dfrac{1}{3}}{\\dfrac{5}{6}} = \\frac{5}{6} : \\frac{5}{6} = 1$$\n2. Gotowe: $\\dfrac{5}{6} \\cdot 50%$.";
    for (const block of parseRichText(answer)) {
      if (block.kind !== "list") continue;
      for (const item of block.items) for (const piece of item.pieces) if (piece.kind === "math") renders(tidyTex(piece.tex, "display"), true);
    }
  });
});
