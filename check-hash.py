import re,hashlib,base64,json,sys
h=open('index.html',encoding='utf-8').read()
want=[base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode() for m in re.finditer(r'<script>([\s\S]*?)</script>',h)]
v=json.load(open('vercel.json',encoding='utf-8'))
csp=[x['value'] for x in v['headers'][0]['headers'] if x['key']=='Content-Security-Policy'][0]
have=re.findall(r"'sha256-([^']+)'",csp)
print('want',want); print('have',have)
sys.exit(0 if sorted(want)==sorted(have) else 1)
