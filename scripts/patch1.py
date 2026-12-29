import io

p = 'scripts/fabric.py'
s = open(p).read()
s = s.replace("cw, ch = 900, 1200", "cw, ch = 620, 1265")
s = s.replace("k = min((ch - 20) / out.height, (cw - 20) / out.width)",
              "k = min((ch - 8) / out.height, (cw - 8) / out.width)")
open(p, 'w').write(s)

p = 'src/styles/global.css'
s = open(p).read()
a = ".cg-mark { position: absolute; inset-block-start: 5px; inset-inline: 0; text-align: center; color: #fff; font-size: 27px; font-weight: 700; letter-spacing: .05em; line-height: 1.15; }"
b = ".cg-mark { position: absolute; inset-block-start: 12px; inset-inline: 0; text-align: center; color: #fff; font-size: 19px; font-weight: 700; letter-spacing: .06em; line-height: 1.15; }"
assert a in s
s = s.replace(a, b)
a2 = ".cg-media .casephoto { padding: 16px 0 20px; }\n.cg-media .casephoto img { width: 100%; height: 100%; object-fit: contain; object-position: 50% 50%; }"
b2 = ".cg-media .casephoto img { position: absolute; left: 50%; top: 21%; transform: translateX(-50%); width: 68%; height: auto; object-fit: fill; }"
assert a2 in s
s = s.replace(a2, b2)
a3 = "  .cg-mark { font-size: 40px; inset-block-start: 16px; letter-spacing: .08em; }"
b3 = "  .cg-mark { font-size: 30px; inset-block-start: 18px; letter-spacing: .08em; }"
assert a3 in s
s = s.replace(a3, b3)
open(p, 'w').write(s)
print('patched')
