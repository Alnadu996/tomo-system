import torch,random,json,torch.nn as nn
torch.set_num_threads(3);torch.manual_seed(8);random.seed(8)
products={'بطاطس':['بطاطس','بطاطس تحمير'],'خيار':['خيار','خيار بلدي'],'برتقال':['برتقال','برتقان'],'موز':['موز'],'بصل':['بصل','بصل احمر'],'جزر':['جزر'],'كوسة':['كوسة','كوسه'],'طماطم جامدة':['طماطم للسلطة','طماطم جامدة','طماطم ماسكة'],'طماطم طرية':['طماطم طرية','طماطم للتسبيكة']}
amounts={'500':['نص كيلو','نصف كيلو'],'1000':['كيلو','كيلو واحد'],'1500':['كيلو ونص'],'2000':['كيلوين','اتنين كيلو','٢ كيلو'],'3000':['تلاتة كيلو','٣ كيلو','تلات كيلو'],'4000':['٤ كيلو','اربعة كيلو'],'4250':['اربعة كيلو وربع','٤ كيلو وربع']}
filler='يا تومو ممكن تجيبلي عايز عايزة هاتلي محتاج لو سمحت معلش ياريت كمان ومعاهم و حطلي عندك بقى بعد اذنك من فضلك عاوز شوية بس هات لنا انا احنا للبيت عاوزين'.split()
words=['_','^','$']+sorted(set(' '.join(sum(products.values(),[])+sum(amounts.values(),[])+list(products)+list(amounts)+filler+['جرام ،']).split()))
idx={v:k for k,v in enumerate(words)}
def sample():
 a=random.choices(filler,k=random.randrange(4));b=[]
 for p in random.sample(list(products),random.choice([1,2,2,2,2])):
  g=random.choice(list(amounts))
  if b:a+=random.choice(['و','ومعاهم','و كمان']).split();b.append('،')
  x,y=random.choice(amounts[g]).split(),random.choice(products[p]).split()
  a+=(x+y if random.random()<.8 else y+x);b+=[g,'جرام']+p.split()
 a+=random.choices(filler,k=random.randrange(3))
 return [0]*(22-len(a))+[idx[z] for z in a],[1]+[idx[z] for z in b]+[2]+[0]*(9-len(b))
class Net(nn.Module):
 def __init__(self):
  super().__init__()
  self.emb=nn.Embedding(len(words),24,padding_idx=0)
  self.enc=nn.GRU(24,60,batch_first=True)
  self.dec=nn.GRU(24,60,batch_first=True)
  self.out=nn.Linear(60,len(words))
 def forward(self,x,y):
  h=self.enc(self.emb(x))[1];return self.out(self.dec(self.emb(y),h)[0])
m=Net();opt=torch.optim.Adam(m.parameters(),lr=.009)
for i in range(1801):
 x,y=map(torch.tensor,zip(*(sample() for _ in range(96))))
 z=m(x,y[:,:-1]);l=nn.functional.cross_entropy(z.transpose(1,2),y[:,1:],ignore_index=0)
 opt.zero_grad();l.backward();opt.step()
 if i%200==0:
  print(i,l.item(),flush=True)
  data={'vocab':words,'step':i}
  for k,v in m.state_dict().items():
   scale=float(v.abs().max())/127
   data[k]=[scale,(v/scale).round().to(torch.int8).flatten().tolist()]
  json.dump(data,open('weights.json','w'),ensure_ascii=False)
