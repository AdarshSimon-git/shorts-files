"""Draws a preview picture of each STL for the download site. Needs numpy and opencv-python.
Usage: python thumbs.py model.stl out.png [model.stl out.png ...]"""
import struct, sys
import numpy as np, cv2

def load(path):
    data = open(path, 'rb').read()
    n = struct.unpack('<I', data[80:84])[0]
    if len(data) == 84 + 50 * n:                                          # binary STL
        rec = np.frombuffer(data[84:], dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]), count=n)
        return rec['v'].astype(float)
    pts = [list(map(float, l.split()[1:4])) for l in data.decode('ascii', 'ignore').splitlines() if l.strip().startswith('vertex')]
    return np.array(pts, float).reshape(-1, 3, 3)

def render(tris, size=720, colour=(42, 112, 232)):                       # BGR orange
    tris = tris - (tris.reshape(-1, 3).max(0) + tris.reshape(-1, 3).min(0)) / 2
    a, b = np.radians(35), np.radians(-30)                                  # look down a little, turned a little
    Rz = np.array([[np.cos(b), -np.sin(b), 0], [np.sin(b), np.cos(b), 0], [0, 0, 1]])
    Rx = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    v = tris @ (Rx @ Rz @ np.diag([1, 1, 1])).T                             # x right, y up (into screen tilted), z towards viewer after swap
    v = v[:, :, [0, 2, 1]] * [1, 1, -1]                                     # screen x, screen up, depth (bigger = nearer)
    span = np.abs(v[:, :, :2]).max(); s = 2 * size * .42 / span; big = 2 * size
    img = np.full((big, big, 3), 255, np.uint8); img[:] = (28, 24, 21)
    nrm = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12
    light = np.array([-.4, .6, .7]); light /= np.linalg.norm(light)
    shade = .28 + .72 * np.clip(np.abs(nrm @ light), 0, 1)
    for i in np.argsort(v[:, :, 2].mean(1)):                                # far ones first
        p = np.round(np.c_[big / 2 + v[i, :, 0] * s, big / 2 - v[i, :, 1] * s] * 4).astype(np.int32)
        cv2.fillConvexPoly(img, p, tuple(int(c * shade[i]) for c in colour), cv2.LINE_AA, 2)
    return cv2.resize(img, (size, size), interpolation=cv2.INTER_AREA)

if __name__ == '__main__':
    for src, out in zip(sys.argv[1::2], sys.argv[2::2]):
        cv2.imwrite(out, render(load(src)), [cv2.IMWRITE_PNG_COMPRESSION, 9]); print('wrote', out)
