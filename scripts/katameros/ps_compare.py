import json, re, sqlite3
refs=json.load(open('refs.json'))
cr=sqlite3.connect('file:copticreader.db?mode=ro',uri=True)
def api_ps_norm(r):
    out=[]
    for p in re.split(r'\*@\+|@',r):
        b,rest=p.split('.',1); c,v=rest.split(':')
        for s in v.split(','):
            if '-' in s:
                a,z=s.split('-'); out+=[(int(c),x) for x in range(int(a),int(z)+1)]
            else: out.append((int(c),int(s)))
    return tuple(out)
def cr_norm(ref):
    ref=re.sub(r'\s*\(\d+\)$','',ref)
    m=re.match(r'Psalms (.*)',ref); out=[]; ch=None
    for grp in m[1].split(';'):
        grp=grp.strip()
        if ':' in grp: ch,grp=grp.split(':'); ch=int(ch)
        for s in grp.split(','):
            s=s.strip()
            if '-' in s:
                a,z=s.split('-'); out+=[(ch,x) for x in range(int(a),int(z)+1)]
            else: out.append((ch,int(s)))
    return tuple(out)
