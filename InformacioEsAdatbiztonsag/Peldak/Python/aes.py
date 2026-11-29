from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad
from Crypto.Random import get_random_bytes

# Bemeneti adatok és kulcsgenerálás
data = "Teszt2!"
data1 = "Teszt1!"
key = get_random_bytes(16)  # 128 bites kulcs
iv = get_random_bytes(16)   # Inicializációs vektor (IV)

# Titkosítás CBC módban
cipher = AES.new(key, AES.MODE_CBC, iv)
ciphertext = cipher.encrypt(pad(data.encode(), AES.block_size))
print("Titkosított adat (hex):", ciphertext.hex())
cipher1 = AES.new(key, AES.MODE_CBC, iv)
ciphertext1 = cipher.encrypt(pad(data1.encode(), AES.block_size))
print("Titkosított adat2 (hex):", ciphertext1.hex())

# Visszafejtés
decipher = AES.new(key, AES.MODE_CBC, iv)
plaintext = unpad(decipher.decrypt(ciphertext), AES.block_size)
print("Visszafejtett szöveg:", plaintext.decode())