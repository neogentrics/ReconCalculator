#!/usr/bin/env python3
"""Makes test/sums.tsv, the table of sums with known answers, and checks that the committed copy is still what SymPy gives.

    pip install sympy                         (on the developer's computer; SymPy does not ship with the app)
    python3 scripts/make-sums.py              write test/sums.tsv
    python3 scripts/make-sums.py --check      fail if test/sums.tsv is not what this gives

The answers never come from the app: each row's value is worked out here with SymPy's exact rationals, from the numbers
the sum was made of, and the digits shown are rounded with Python's own decimal module.

Columns: the sum as typed, its exact value (p/q), and what the screen shows at 10 digits.
"""
import random
import sys
from decimal import ROUND_HALF_UP, Decimal, localcontext
from pathlib import Path

from sympy import Integer, Rational

TABLE = Path(__file__).resolve().parent.parent / "test" / "sums.tsv"
DIGITS = 10
random.seed(20261207)  # the same table every time

rows = []
seen = set()


def shown(value):
    """What the screen shows: an ending decimal in full (up to 200 places), otherwise rounded half up."""
    p, q = abs(int(value.p)), int(value.q)
    rest, twos, fives = q, 0, 0
    while rest % 2 == 0:
        rest //= 2
        twos += 1
    while rest % 5 == 0:
        rest //= 5
        fives += 1
    places = max(twos, fives)
    with localcontext() as ctx:
        ctx.prec = 5000
        number = Decimal(p) / Decimal(q)
        if rest != 1 or places > 200:
            places = DIGITS
            if p < q:
                places += -number.adjusted() - 1  # count from the first digit that isn't zero
        text = format(number.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP), "f")
    return ("-" if value < 0 else "") + text


def add(text, value):
    if text in seen:
        return False
    seen.add(text)
    value = Rational(value)
    rows.append((text, f"{value.p}/{value.q}", shown(value)))
    return True


def R(text):
    return Rational(text.replace(",", ""))


def pct(text):
    return R(text) / 100


# ---- Written by hand: the cases people know calculators get wrong, and every way of writing a thing.
for text, value in [
    ("0.1 + 0.2", R("0.1") + R("0.2")),
    ("0.1 + 0.2 - 0.3", 0),
    ("0.1 × 3", R("0.3")),
    ("1.1 × 1.1", R("1.21")),
    ("100 - 99.99", R("0.01")),
    ("1.005 × 1000", 1005),
    ("4.35 × 100", 435),
    ("0.57 × 100", 57),
    ("9007199254740993 + 0", Integer(9007199254740993)),
    ("9999999999999999 + 1", Integer(10) ** 16),
    ("12345678901234567890 × 98765432109876543210", Integer(12345678901234567890) * Integer(98765432109876543210)),
    ("1 ÷ 3", Rational(1, 3)),
    ("2 ÷ 3", Rational(2, 3)),
    ("1 ÷ 3 × 3", 1),
    ("1 ÷ 7", Rational(1, 7)),
    ("22 ÷ 7", Rational(22, 7)),
    ("1 ÷ 6", Rational(1, 6)),
    ("1 ÷ 11", Rational(1, 11)),
    ("1 ÷ 97", Rational(1, 97)),
    ("1 ÷ 998001", Rational(1, 998001)),
    ("1 ÷ 1024", Rational(1, 1024)),
    ("2 ÷ 3 - 1 ÷ 3 - 1 ÷ 3", 0),
    ("0.99999999999999999999 + 0.00000000000000000001", 1),
    ("1e20 + 1", Integer(10) ** 20 + 1),
    ("1e-20 + 1", 1 + Rational(1, 10**20)),
    ("1e100 - 1e100 + 1", 1),
    ("1.5e3", 1500),
    ("2.5E-3 × 2", Rational(1, 200)),
    ("1e-30 ÷ 3", Rational(1, 3 * 10**30)),
    ("1 ÷ 3e40", Rational(1, 3 * 10**40)),
    ("10000000000000000000 ÷ 3", Rational(10**19, 3)),
    ("999999999999 × 999999999999", Integer(999999999999) ** 2),
    ("1,234.50 + 1", R("1235.5")),
    ("1,000,000 ÷ 8", 125000),
    (".5 + .25", Rational(3, 4)),
    ("5. + 1", 6),
    ("007 + 3", 10),
    ("2 + 3 × 4", 14),
    ("(2 + 3) × 4", 20),
    ("2 × 3 + 4 × 5", 26),
    ("20 - 4 - 3", 13),
    ("100 ÷ 5 ÷ 2", 10),
    ("2 - 3 × 4 ÷ 6", 0),
    ("((1 + 2) × (3 + 4)) ÷ 7", 3),
    ("2(3 + 4)", 14),
    ("(1 + 1)(2 + 2)", 8),
    ("-5 + 3", -2),
    ("5 - -3", 8),
    ("5 + -3", 2),
    ("-(2 + 3)", -5),
    ("--4", 4),
    ("-3 × -3", 9),
    ("-1 ÷ 3", Rational(-1, 3)),
    ("-2 ÷ 3", Rational(-2, 3)),
    ("0 × -1", 0),
    ("−4 + 10", 6),
    ("6 x 7", 42),
    ("6 X 7", 42),
    ("6 * 7", 42),
    ("6 · 7", 42),
    ("84 / 2", 42),
    ("50 – 8", 42),
    ("  7   +   8  ", 15),
    ("2 + 2 =", 4),
    ("10%", Rational(1, 10)),
    ("12.5% of 80", 10),
    ("12.5% of 80 + 3", 13),
    ("200 + 10%", 220),
    ("200 - 10%", 180),
    ("200 × 10%", 20),
    ("200 ÷ 10%", 2000),
    ("100 + 5% + 5%", R("110.25")),
    ("100 - 50% - 50%", 25),
    ("10% + 5%", Rational(3, 20)),
    ("10% - 5%", Rational(1, 20)),
    ("10% + 100", R("100.1")),
    ("50 + 10% × 2", R("50.2")),
    ("50 + 10% of 200", 70),
    ("100 ÷ 10% of 50", 20),
    ("10% of 20% of 500", 10),
    ("100 + (10%)", R("100.1")),
    ("100 + (2 + 3)%", 105),
    ("(100 + 100) + 10%", 220),
    ("100 + -10%", 90),
    ("-10% of 50", -5),
    ("33% of 100", 33),
    ("(1 ÷ 3)%", Rational(1, 300)),
    ("7.5% of 1,999.99", pct("7.5") * R("1999.99")),
    ("80 + 8.25%", 80 * (1 + pct("8.25"))),
    ("19.99 - 15%", R("19.99") * (1 - pct("15"))),
    ("150% of 40", 60),
    ("0.5% of 0.5", Rational(1, 400)),
]:
    add(text, value)


# ---- Made from random numbers, one family at a time. The value is built from the same numbers as the text.
def digits(low, high):
    n = random.randint(low, high)
    return str(random.randint(1, 9)) + "".join(random.choice("0123456789") for _ in range(n - 1))


def decimal_text(whole=(1, 5), frac=(1, 6)):
    return digits(*whole) + "." + "".join(random.choice("0123456789") for _ in range(random.randint(*frac)))


def small():
    return str(random.randint(1, 99))


def family(count, make):
    made = 0
    while made < count:
        made += add(*make())


def two(a, sign, b):
    x, y = R(a), R(b)
    value = {"+": x + y, "-": x - y, "×": x * y, "÷": x / y}[sign]
    return f"{a} {sign} {b}", value


family(50, lambda: two(decimal_text(), random.choice("+-"), decimal_text()))
family(40, lambda: two(decimal_text(), "×", decimal_text()))
family(40, lambda: two(digits(1, 12), "÷", digits(1, 6)))            # long division
family(20, lambda: two(decimal_text(), "÷", decimal_text()))
family(30, lambda: two(digits(1, 3), "÷", random.choice(["3", "6", "7", "9", "11", "13", "17", "19", "23", "29", "37", "41", "99", "101", "999"])))
family(40, lambda: two(digits(18, 40), random.choice("+-×"), digits(18, 40)))
family(10, lambda: two(digits(25, 40), "÷", digits(2, 12)))
family(30, lambda: two("0." + "0" * random.randint(8, 25) + digits(1, 6), random.choice("+-×÷"), "0." + "0" * random.randint(8, 25) + digits(1, 6)))


def mixed():
    p, q, r, s = (small() for _ in range(4))
    a, b, c, d = (R(t) for t in (p, q, r, s))
    return random.choice([
        (f"{p} + {q} × {r} - {s}", a + b * c - d),
        (f"({p} + {q}) × ({r} - {s})", (a + b) * (c - d)),
        (f"{p} × {q} + {r} ÷ {s}", a * b + c / d),
        (f"{p} - ({q} - ({r} - {s}))", a - (b - (c - d))),
        (f"{p} ÷ {q} ÷ {r} + {s}", a / b / c + d),
        (f"{p} ÷ ({q} + {r}) × {s}", a / (b + c) * d),
        (f"-{p} × ({q} - {r}) ÷ {s}", -a * (b - c) / d),
        (f"{p}({q} + {r}) - {s}", a * (b + c) - d),
        (f"{p} ÷ {q} + {r} ÷ {s}", a / b + c / d),
    ])


family(80, mixed)


def percent():
    p = random.choice([str(random.randint(1, 99)), decimal_text((1, 2), (1, 3))])
    a = random.choice([digits(1, 5), decimal_text((1, 4), (2, 2))])
    b = small()
    x, y, r = R(a), R(b), pct(p)
    return random.choice([
        (f"{p}% of {a}", r * x),
        (f"{a} + {p}%", x * (1 + r)),
        (f"{a} - {p}%", x * (1 - r)),
        (f"{a} × {p}%", x * r),
        (f"{a} ÷ {p}%", x / r),
        (f"{p}% of {a} + {b}", r * x + y),
        (f"{b} + {p}% of {a}", y + r * x),
        (f"({a} + {b}) - {p}%", (x + y) * (1 - r)),
    ])


family(60, percent)

# ---- Long chains, until there are five hundred.
def chain():
    text = decimal_text((1, 3), (1, 2))
    value = R(text)
    for _ in range(random.randint(4, 9)):
        n = decimal_text((1, 3), (1, 2))
        sign = random.choice("+-×÷")
        x = R(n)
        value = {"+": value + x, "-": value - x, "×": value * x, "÷": value / x}[sign]
        # Brackets round everything so far, so that working left to right is what the text says.
        text = f"({text}) {sign} {n}"
    return text, value


family(500 - len(rows), chain)

assert len(rows) == 500, len(rows)
table = "# Made by scripts/make-sums.py (SymPy). Do not edit by hand: change the script.\n" + "".join("\t".join(row) + "\n" for row in rows)

if "--check" in sys.argv:
    if TABLE.read_text(encoding="utf-8") != table:
        sys.exit("test/sums.tsv is not what scripts/make-sums.py gives")
    print(f"test/sums.tsv matches SymPy: {len(rows)} sums")
else:
    TABLE.write_text(table, encoding="utf-8", newline="\n")
    print(f"wrote {len(rows)} sums")
