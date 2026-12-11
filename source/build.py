import pathlib
d=pathlib.Path(__file__).parent
s=(d/'shell.html').read_text()
for k,f in [('DATA','data.js'),('GEN','gen.js'),('APP','app.js')]:
    s=s.replace('/*%s*/'%k,(d/f).read_text())
(d.parent/'index.html').write_text(s)
print(len(s))
