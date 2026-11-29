import random

def miller_rabin(n, k=65):
    """
    Miller-Rabin valószínűségi prímteszt.
    Visszatérési érték: False (biztosan összetett) vagy True (valószínűleg prím).
    k: a tesztelési körök száma (minél nagyobb, annál kisebb a hibalehetőség).
    """
    # Alapesetek kezelése
    if n <= 1:
        return False
    if n <= 3:
        return True
    if n % 2 == 0:
        return False

    # n - 1 felírása 2^s * d alakban, ahol d páratlan
    s = 0
    d = n - 1
    while d % 2 == 0:
        s += 1
        d //= 2

    # k darab független teszt futtatása
    for _ in range(k):
        # Véletlenszerű alap választása: 2 <= a <= n - 2
        a = random.randint(2, n - 2)
        
        # x = a^d mod n kiszámítása
        x = pow(a, d, n)
        
        # Ha az első elem 1 vagy n - 1, akkor ez az alap nem talált hibát
        if x == 1 or x == n - 1:
            continue
            
        # Négyzetre emelési lánc (s - 1 alkalommal)
        for _ in range(s - 1):
            x = pow(x, 2, n)
            if x == n - 1:
                break  # Találtunk egy erős álprím tanút, ez a kör sikeres
        else:
            # Ha a ciklus végigfutott break nélkül, a szám biztosan ÖSSZETETT
            return False
            
    # Ha minden k kör lefutott hiba nélkül, a szám nagy eséllyel PRÍM
    return True

# --- Tesztelés ---
print(f"A 61 prím-e? -> {miller_rabin(61)}")    # True (Valódi prím)
print(f"Az 561 prím-e? -> {miller_rabin(561)}")  # False (Carmichael-szám, az egyszerű Fermat-tesztet átverné!)
print(f"A 97 prím-e? -> {miller_rabin(97)}")    # True (Valódi prím)
print(f"A 101 prím-e? -> {miller_rabin(101)}")  # False (Összetett szám)
print(f"A 1415521043921637081069465701497 prím-e? -> {miller_rabin(1415521043921637081069465701497)}")  # True (Valódi prím)