import sys, zlib, struct
from PIL import Image

def paeth(a, b, c):
    p = a + b - c
    pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
    if pa <= pb and pa <= pc:
        return a
    if pb <= pc:
        return b
    return c

def filt_rows(raw, w, h, bpp, ft):
    stride = w * bpp
    out = bytearray()
    prev = bytes(stride)
    for y in range(h):
        cur = raw[y * stride:(y + 1) * stride]
        out.append(ft)
        if ft == 0:
            out += cur
        elif ft == 1:
            out += bytes((cur[x] - (cur[x - bpp] if x >= bpp else 0)) & 0xFF for x in range(stride))
        elif ft == 2:
            out += bytes((cur[x] - prev[x]) & 0xFF for x in range(stride))
        elif ft == 3:
            out += bytes((cur[x] - (((cur[x - bpp] if x >= bpp else 0) + prev[x]) >> 1)) & 0xFF for x in range(stride))
        else:
            out += bytes((cur[x] - paeth(cur[x - bpp] if x >= bpp else 0, prev[x], prev[x - bpp] if x >= bpp else 0)) & 0xFF for x in range(stride))
        prev = cur
    return bytes(out)

def chunk(t, d):
    c = zlib.crc32(t + d) & 0xFFFFFFFF
    return struct.pack('>I', len(d)) + t + d + struct.pack('>I', c)

def encode(img, ft):
    img = img.convert('RGB')
    w, h = img.size
    raw = img.tobytes()
    data = filt_rows(raw, w, h, 3, ft)
    z = zlib.compress(data, 9)
    ihdr = struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', z) + chunk(b'IEND', b'')

def best(img):
    cands = [(ft, encode(img, ft)) for ft in (0, 1, 2, 3, 4)]
    for ft, b in cands:
        print('  filter', ft, len(b), 'bytes')
    return min(cands, key=lambda p: len(p[1]))

if __name__ == '__main__':
    src, = sys.argv[1:2]
    dst = sys.argv[2] if len(sys.argv) > 2 else None
    im = Image.open(src)
    ft, b = best(im)
    print('best filter', ft, len(b))
    if dst:
        open(dst, 'wb').write(b)
        print('wrote', dst)
