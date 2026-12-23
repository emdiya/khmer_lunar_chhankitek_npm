import sys, base64,json
columns=[{} for _ in range(17)]
data=bytearray()
for line in sys.stdin:
    fields=line.rstrip('\n').split('|')
    values=fields[:-1]+fields[-1].rsplit(' ',4)[0].split(' ',1)+fields[-1].rsplit(' ',4)[1:]
    assert len(values)==17
    for col,val in zip(columns,values):
        data.append(col.setdefault(val,len(col)))
assert len(data)==73414*17
tables=list(map(list,columns))
encoded=base64.b64encode(data).decode()
with open('calendar.json','w') as f:
    json.dump([tables,encoded],f,ensure_ascii=False)
