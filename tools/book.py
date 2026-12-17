from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from pathlib import Path
import json,os
os.chdir(Path(__file__).resolve().parents[1])
for k,f in [('n','NotoSans-Regular'),('b','NotoSans-Bold'),('s','NotoSerif-Bold'),('i','NotoSerif-Italic')]:
 fm.registerFont(TTFont(k,str(Path(os.getenv('NOTO_FONTS','/usr/share/fonts/truetype/noto'))/(f+'.ttf'))))
C=canvas.Canvas('docs/Carsamba-Sofrasi.pdf',pagesize=(600,840),pageCompression=1)
C.setTitle('Çarşamba Sofrası  /  Oyun tasarım kitabı');C.setAuthor('İzleme Kulübü')
ink='#32132a';dark='#48203b'; red='#983a36'; gold='#ffca74';cream='#fff4db'; paper='#fff9ed';muted='#72515a';teal='#145f55';mint='#a5e3c9';line='#e6cfb0'
def get(n): return json.load(open(n+'.json',encoding='utf-8'))
P,H,A,E,B,R=[get('data/'+n) for n in ('characters','personal','common','episodes','bonds','rules')]
T=R['tags']; O=get('docs/report'); X=get('data/retorts')
def name(id):return P[id-1]['name']
def rect(x,y,w,h,c,r=0):
 C.setFillColor(HexColor(c)); C.roundRect(x,840-y-h,w,h,r,fill=1,stroke=0)
def txt(x,y,t,z=11,f='n',c=ink,w=None):
 t=str(t).replace('−','-');sz=z
 assert all(ord(ch) in fm.getFont(f).face.charWidths for ch in t),repr(t)
 if w:sz=min(sz,w*z/max(1,fm.stringWidth(t,f,z)))
 if sz<z*.77:print('small',t,sz)
 C.setFillColor(HexColor(c));C.setFont(f,sz);C.drawString(x,840-y-sz,t)
def par(x,y,w,t,z=11,f='n',c=ink,l=None,lim=99):
 l=l or z*1.41;words=t.split();rows=[];r=''
 for wd in words:
  a=(r+' '+wd).strip()
  if fm.stringWidth(a,f,z)>w and r: rows.append(r);r=wd
  else:r=a
 if r:rows.append(r)
 if len(rows)>lim:return par(x,y,w,t,z-.25,f,c,l,lim)
 for a in rows: txt(x,y,a,z,f,c); y+=l
 return y
def face(id,x,y,sz):
 C.saveState();path=C.beginPath();path.circle(x+sz/2,840-y-sz/2,sz/2);C.clipPath(path,stroke=0)
 k=id-1;C.drawImage('design/kadro'+str(1+k//6)+'.webp',x-k%3*sz,840-y-(2-(k%6)//3)*sz,sz*3,sz*2);C.restoreState()
def pic(p,x,y,w):
 from reportlab.lib.utils import ImageReader
 a,b=ImageReader("docs/"+p+".png").getSize()
 h=w*b/a;C.drawImage('docs/'+p+'.png',x,840-y-h,w,h)
def page(tag,title,summary,bookmark=True):
 C.showPage();rect(0,0,600,840,paper);num=C.getPageNumber()
 if bookmark:C.bookmarkPage('p'+str(num));C.addOutlineEntry(title,'p'+str(num))
 txt(35,25,'ÇARŞAMBA SOFRASI     /     '+tag,9,'b',red);txt(511,25,'ÇS    '+str(num).zfill(2),9,'b',teal)
 txt(34,48,title,27,'s',ink,530);par(35,94,530,summary,11,'n',muted,15,2)
 rect(35,799,530,1,line);txt(35,807,'İZLEME KULÜBÜ     /     OYUN TASARIMI                                       İZMİR     •     18+     •     SÜRÜM  3',8,'b',muted)
def block(y,t,b,h,x=35,w=530):
 rect(x,y,w,h,cream,12);txt(x+14,y+11,t,14,'s',teal,w-28);par(x+14,y+37,w-28,b,11,'n',ink,15,int((h-41)/15))
def num(a):return ('+' if a>0 else '')+str(a).replace('-','−')
def trip(a):return '   /   '.join(num(v) for v in a)
rect(0,0,600,840,ink);rect(0,0,600,8,gold)
txt(37,34,'YAPRAK DÖKÜMÜ     /     İZLEME KULÜBÜ',11,'b',gold)
txt(454,34,'18+     •     V 3',11,'b',mint)
txt(32,79,'Çarşamba Sofrası',53,'s',cream,534)
txt(38,173,'“Ekran altı kişi için küçük, dedikodu için yeterli.”',19,'i',gold,525)
C.drawImage('design/kadro1.webp',36,232,528,352)
txt(37,609,'SOFRA YÖNETİMİ    /    AİLE HİCVİ    /    KART OYUNU',10,'b',mint)
par(36,641,520,'İzmir’de bir apartman. Eski bir televizyon. Dizi bitene kadar komşuları aynı masada tut. Yirmi dört çarşamba sonra bu odayı kimin açtığını ve içeride kimin kaldığını öğreneceksin.',15,'s',cream,23)
rect(36,752,528,1,gold);txt(36,774,'OYUN TASARIM KİTABI      /      24 AKŞAM      /      24 KARAKTER      /      192 KART',10,'b',gold)
page('01    /    BAŞLANGIÇ','Hangi koltuk boş?','Bir apartmanın izleme kulübünü yönetiyorsun. Komşuların Yaprak Dökümü izlerken kendi hayatlarını tartışmaya başlıyor. Yönetim ortak odayı depoya çevirmeden kulübü bir arada tut.')
pic('telefon',35,140,246);pic('itiraz',317,140,246)
txt(35,706,'01    /    YER DEĞİŞTİR',10,'b',red)
txt(317,706,'02    /    BİR TARAF SEÇ',10,'b',red)
par(35,729,243,'Bora’yla Şükran’a dokun. Şefin itirazı bir tur erkene gelir. Profili açıp Tarık’la neyi paylaşamadığını oku.',10.5,'n',ink,15)
par(317,729,246,'Ustaya göster. En ön sırayı kim hak ediyor? İki düğmedeki sayılar seçimin ve masa tepkisinin toplamını gösterir.',10.5,'n',ink,15)
page('02    /    DRAMATURJİ','Dizi bitince kim kalacak?','Bu bağımsız hayran oyunu diziyi beraber izleyen özgün komşuların hikâyesi. Perdedeki olaylar akşamın konusunu belirliyor. Televizyonu kapatınca kavga devam ediyor.')
block(141,'Seyir defteri','174 tanıtımdan 24 yayın seçildi. Bölümler düğmesi geçen akşamların kararlarını ve Kanal D bağlantılarını gösterir. Diziye dair okumalar ile kulübün kurmaca olaylarını ayır. Örneğin 9. bölüm bir yemeğin ekonomik bir meseleye dönüşmesi fikrini veriyor. Kulüpte Sadi, kızıyla baş başa bir akşam geçirmeye çalışırken önüne üç kira ilanı geliyor.',122)
block(275,'İki kişi konuşurken üçüncüsü dinler','20. bölümdeki kalabalık yemek iki ayrı bakışı düşündürüyor. Kulüpte Ozan’ın eski eşine baktığı an tartışılıyor. Yanına arabulucuyu oturtursan itiraz hemen geliyor. 86. bölümün iş yemeği ise iki ustanın ortak odaya fiyat vermesiyle yankılanıyor.',114)
block(401,'Hatıra fotoğrafı     /     91 ve 173','14. akşam itirazında zamanlayıcı kurduysan 23. akşamın açılışında gerilim 4 düşer, güven 5 artar. Fotoğrafçıyı kare dışında bıraktıysan gerilim 6 artar, güven 3 düşer. Tarık vardiyadayken odadakiler yeni fotoğrafı nasıl çekeceklerini seçer.',111)
block(524,'İleri sar     /     her akşam bir defa','Sosyal medya taramasında bir izleyici nasihati ileri sardığını anlatıyor. İtirazdan sonraki bir kartta kumandaya basarsan normal kart etkileri devreye girmez. Güven 6 azalır. Gerilim ilk sözde 10, aynı kişinin ikinci sözünde 15 düşer. O söz kullanılmış sayılır.',100)
block(636,'Kitabı kullanırken','Önce koltuk deneyini ve kuralları oku. 8. sayfadan itibaren üçer kişilik profiller var. 16–39 arasında her akşamın açılışını, itirazını ve iki ayrı hatırasını izle. 40–42 arası ilişkiler, 43–78 arası kişisel ve ortak kartlar. Oynanabilir dosya index.html, geliştirici notları README.md içinde.',125)
page('03    /    MASA DENEYİ','Bir koltuğun maliyeti','İki denemede de televizyonu ustaya göster. Masayı saat yönünde sol üstten oku. Aynı bölüm, aynı ilk karar ve aynı rastgelelik dizisi kullanılıyor.')
for i,(order,title,score,detail) in enumerate([
 ([1,2,3,4,5,6],'A     /     Şef bir koltuk uzakta','24    /    52    /    48','Usta kararından sonra gerilim 17. Meral ikinci sözde Kardeş payı konusunu açar. Solu seçersen Bora üçüncü söze 13 gerilim, 55 güven ve 34 kasa ile girer.'),
 ([1,2,3,5,4,6],'B     /     Şef Tarık’ın yanında','34    /    52    /    48','Usta kararından sonra gerilim 30. Bora hemen söze girer. İlk sırayı ona verirsen gerilim 28, güven 56, kasa 34 olur. Öndeki koltuklara zam yaparsan aynı değerler 40, 53 ve 50 olur.')]):
 y=143+i*209;rect(35,y,530,197,cream,12)
 txt(48,y+9,title,13,'s',teal);txt(425,y+11,score,10,'b',red)
 for j,k in enumerate(order):
  x=55+j*86;face(k,x,y+39,55);txt(x,y+98,name(k),10,'b',ink)
 par(48,y+123,500,detail,11,'n',muted,15,4)
block(564,'İki kişi, iki ayrı geçmiş','Bora ile Tarık’ın sürtüşmesi +2. Şefi ilk sıraya alırsan +1, zam yaparsan +3 olur. Bu fark o akşamın kalan komşu tepkilerine de girer. İkili 14. akşam yeniden buluştuğunda Bora ya kendisine ayrılan sıcak tabağı ya da izlemek için tencerenin kapağına muhtaç kaldığı akşamı hatırlar.',117)
block(693,'Renkler ve işaretler','Altın halka söz sahibini, portredeki işaretli sayı o dinleyicinin ham tepkisini gösterir. Sıra yaklaşırken kulak kabartan kişiyi hazırlık satırından öğrenirsin.',90)
page('04    /    KARAKTERLER','Kim susacak, kim dayanamaz?','Bir akşamda altı kişi ve sekiz söz var. Herkes en az bir, en fazla iki kez konuşur. Masa dağılmadıysa sekiz sözün tam ikisi birer kişinin ikinci konuşmasıdır.')
block(141,'Söz, öfke, incelik, inat     /     1–5','Söz, sıraya girme ağırlığını belirler. Öfke, istenmeyen bir konuya kızgınlığı artırır. İncelik, sevilen bir konuda masayı yatıştırır. İnat, başkasının açtığı hassas bir konuda bir sonraki konuşmaya aday olurken her puan için ağırlığı %12 artırır. Bu artış tek çekiliş içindir.',111)
block(264,'Sırayı koru','Açılış o gecenin sahibine aittir. İtirazcı komşuysa ikinci, uzaktaysa üçüncü söz onundur. Uzaktaki kişi aradaki turda seçilmez. İki kez konuşan elenir. Kalan söz sayısı henüz konuşmayanların sayısına eşit olunca yalnızca onlar kuraya girer.',106)
block(382,'Ağırlık bir olasılık yüzdesi değildir','Başlangıç ağırlığı 2 + Söz. Kürsü meraklısıysa 1,30 ile çarp. Daha önce konuştuysa 0,65 ile çarp. Bir önceki sözü de o aldıysa ayrıca 0,45 ile, Bir de şu var özelliği varsa 0,90 ile çarp. İnat artışını ekle. Ağırlıkların birbirine oranı çekilişi belirler.',109)
block(503,'Konu seçimi','Her kişinin üç özel kartı var. İlk uygun konuşmada birini çek. Bir daha o kişiye kaç akşam kaldığına göre diğerlerini dağıt. Ortak havuzda görülmemiş kartları öncele. Konuya göre çekiliş ağırlığı sevdiğinde 4, nötrde 2, sevmediğinde 1. Sıra hesapları tools/model.mjs içinde.',113)
block(628,'İki söz üst üste gelebilir','Ozan’ın Söz değeri 5. İlk kez aday olduğunda ağırlığı 7. Başkası aşkı açmışsa Son bir izah devreye girer, 11,2 olur. Ozan kendisi konuştuktan hemen sonra tekrar aday olursa ağırlığı 7 × 0,65 × 0,90 olur. Bu hesap yalnız serbest sözlerde kullanılır.',127)
page('05    /    DENGE','Tabağa ne kadar yansır?','Kararların üç sayısı soldan sağa gerilim, güven ve kasadır. Değerler 0–100 arasında tutulur. Gerilim 100’e varırsa veya diğerlerinden biri sıfırlanırsa akşam biter.')
block(139,'Oturma düzeni','Altı kişiyi halka olarak oku. Yan yana gelen altı çiftin sürtüşme toplamının iki katını açılış gerilimine ekle. Dünkü açılışın devreden etkisini üç göstergeye de uygula. Koltukları oynattıkça sayılar güncellenir.',96)
block(248,'Dinleyenler','Sevmediği konu için 1 + öfkenin yukarı yuvarlanmış yarısı, sevdiği için inceliğin yukarı yuvarlanmış yarısı kadar eksi gerilim ver. Komşu bu değere sürtüşmeyi ve özellik etkisini ekler. Bir koltuk ötede yalnız işaret kalır. Tam karşıda yarısını sıfıra doğru yuvarla. Konuşmacı kendine tepki vermez.',116)
block(376,'Kartı kapatırken','Ham tepkilerin toplamını -6 ile +9 arasında tut. Perdenin servis baskısını ekle. Görgü tanığı sırda +3 güven, Hesap kitap parada +3 kasa verir. Bu sayılar seçimin etkisine eklenir. İtirazda sürtüşmeyi en son güncelle. İki kişinin bağı -3 ile +3 arasında kalır.',110)
for j,(label,x) in enumerate([('Perde',43),('Açılış',264),('Servis',392),('Ek yaprak',455)]):txt(x,509,label,10,'b',red)
for j,a in enumerate(R['acts']):
 y=532+j*33;rect(35,y,530,31,cream)
 txt(43,y+7,str(j+1)+'   '+a['name'],10,'b',ink)
 txt(264,y+7,trip(a['start']).replace('+',''),10,'b',teal)
 txt(392,y+7,num(a['heat']),10,'b',red)
 txt(455,y+7,str(a['bonus'][0])+'   /   '+str(a['bonus'][1]),10,'b',teal)
block(681,'Her perde altı akşam sürer','Yemeği bitirirsen bir yaprak alırsın. Ek yaprak sütununda ilk sayı gerilim tavanı, ikincisi hem güven hem kasa için tabandır. Her koşula ayrı bir yaprak verilir. Başarısız denemelerin puanı ve hatırası sonraki denemeye taşınmaz.',104)
page('06    /    KAMPANYA','Masa unutmaz','Açılış bir sonraki akşamı etkiler. İtiraz daha uzun yaşar. Oyuncu bu akşam kasayı kurtarmak uğruna iki insanı sezon boyunca birbirine düşürebilir.')
block(142,'Hafıza','Açılış kartının ham gerilim etkisi negatifse ertesi akşam gerilim -5. Diğer halde gerilim +3, ham güven veya kasa kazancı 3’ü aşan her gösterge için ayrıca +5. İtirazla değişen ilişki kalıcıdır. 16 itiraz sonraki buluşmada hatırlanır, 8 tanesi o akşam hesapta okunur.',110)
block(264,'Üç kapanış     /     öncelik sırasıyla','Her çift için son sürtüşmeden ilk sürtüşmeyi çıkar ve farkları topla. 56 veya daha çok yaprak ve toplam fark en çok -4 ise Perde yeniden açılıyor. Aksi halde en az 42 yaprak ve fark 8’den küçükse Aynı saatte, haftaya. Geri kalan sonuç Sessiz grup. Üç ayrı çözüm docs/finals.json içinde.',113)
txt(36,396,'Başarı yüzdesi    /    128 kampanya, kumanda kullanılmadı',14,'s',teal)
for i in range(4):txt(271+i*75,430,str(i+1)+'. perde',10,'b',red)
for j,(k,label) in enumerate([('random','Değişken masa ve seçim'),('low','Düşük açılış gerilimi'),('high','Yüksek açılış gerilimi'),('smart','En zayıf göstergeyi koru'),('three','Bu stratejiyle üç yaprak')]):
 y=452+j*31;rect(35,y,530,29,cream if j<3 else '#e1efe4')
 txt(44,y+7,label,10,'b',ink)
 for i in range(4):txt(271+i*75,y+7,('%'+format(O['totals'][i][k],'.1f')).replace('.',','),10,'b',teal)
block(626,'Bu tablo neyi söylüyor?','İlk üç satır aynı sol ve sağ dizisini dener. Koltuk değişince konuşmacılar ve kartlar da değişebilir. Son iki satır, düşük gerilimle başlayıp en zayıf göstergeyi koruyan otomatik oyuncuya ait. Hiç kaybetmedi, ancak en iyi finale de bu yöntemle varamadı. İnsanlarla denemede özellikle son perdede bu taktiğin fazla güçlü olup olmadığını ölçmek gerekiyor.',142)
def cats(keys):return ', '.join(T[k] for k in keys)
for i in range(8):
 page('07    /    KADRO    •    '+str(i+1)+'/8','   ·   '.join(p['name'] for p in P[3*i:3*i+3]),'İlk özellik sürekli geçerli. İmza, belirtilen konu bir başkası tarafından açılınca etkindir. Alttaki üç başlık yalnızca bu kişiye ait kartlardır.')
 for j,p in enumerate(P[3*i:3*i+3]):
  y=135+j*221;rect(35,y,530,212,cream,12);face(p['id'],46,y+13,76)
  txt(135,y+10,p['name']+'   /   '+str(p['age'])+'   /   '+p['role'],14,'s',ink,413)
  txt(135,y+34,'Söz %d      Öfke %d      İncelik %d      İnat %d'%(p['talk'],p['temper'],p['tact'],p['insistence']),10,'b',red)
  par(135,y+53,411,p['bio'],10,'n',ink,13,3)
  txt(48,y+98,p['traitName']+'    /    '+R['traits'][p['trait']],10,'b',teal,503)
  txt(48,y+115,p['signature']+'    /    '+T[p['trigger']]+'    +%'+str(12*p['insistence']),10,'b',red,498)
  par(48,y+131,503,p['motive'],10,'n',ink,13,2)
  txt(48,y+160,'Sever    '+cats(p['likes'])+'        •        Sevmez    '+cats(p['hates']),10,'b',teal)
  txt(48,y+180,'   ·   '.join(c['title'] for c in H if c['owner']==p['id']),10.5,'i',muted,503)
for e,x in zip(E,X):
 n=e['id'];owner=name(e['focus']);other=name(x['owner'])
 page('08    /    AKŞAM '+str(n).zfill(2)+'    •    YAPRAK DÖKÜMÜ    /    '+str(e['tv'])+'. BÖLÜM',e['title'],e['intro'])
 C.linkURL(e['source'],(30,795,470,825),relative=0)
 txt(35,137,'MASA      '+'    ·    '.join(name(k) for k in e['cast']),10.5,'b',teal,525)
 rect(35,165,530,201,cream,12);face(e['focus'],48,176,49)
 txt(111,175,'AÇILIŞ    /    '+owner+'    /    '+T[e['tag']],10,'b',red)
 par(111,191,440,'“'+e['quote']+'”',11,'i',ink,14,3)
 for j,side in enumerate(['left','right']):
  a=e[side];y=242+j*60
  txt(49,y,('SOL     ' if not j else 'SAĞ    ')+a['label'],10.5,'b',teal,337)
  txt(405,y,trip(a['delta']),10,'b',red)
  par(49,y+16,499,a['reply'],10,'n',ink,12,2)
  txt(49,y+41,'Yankı   /   '+a['echo'],9,'i',muted,498)
 rect(35,378,530,112,ink,12);face(x['owner'],54,385,29)
 txt(109,390,other+'    /    '+x['title']+'    /    '+T[x['tag']],12,'s',gold,441)
 for j,side in enumerate(['left','right']):
  y=415+j*34
  txt(48,y+2,'Sol ise' if not j else 'Sağ ise',8.5,'b',mint)
  par(109,y,440,'“'+x['opening'][side]+'”',10,'n',paper,13,2)
 for j,side in enumerate(['left','right']):
  a=x[side];y=500+j*105;rect(35,y,530,98,cream,10)
  txt(48,y+8,('SOL    ' if not j else 'SAĞ    ')+a['label'],10,'b',teal,265)
  txt(322,y+8,trip(a['delta']),10,'b',red)
  txt(443,y+8,'Sürtüşme '+num(a['relationship']),10,'b',red if a['relationship']>0 else teal)
  par(48,y+26,502,a['reply'],10,'n',ink,12,2)
  par(48,y+56,502,(str(x['returnAt'])+'. akşam' if x['returnAt'] else 'Hesapta')+'    /    '+a['recall'],10,'i',muted,13,2)
 txt(35,722,'KAPANIŞ     /     '+owner+'  ×  '+other,9,'b',red)
 par(35,742,530,e['outro'],11,'s',ink,14,3)
for i in range(3):
 page('09    /    İLİŞKİLER    •    '+str(i+1)+'/3','Aynı sofraya otururlar mı?','Bağlar iki yönlüdür. Negatif sayı uyum, pozitif sayı sürtüşme demektir. Listede olmayan çiftlerin bağı sıfır kabul edilir. Bağlar seçimlerle değişebilir.',i==0)
 for j,b in enumerate(B[22*i:22*i+22]):
  y=142+j*29;rect(35,y,530,28,cream if j%2==0 else paper)
  txt(41,y+7,num(b['value']),10,'b',teal if b['value']<0 else red)
  txt(65,y+7,name(b['a'])+' · '+name(b['b']),9,'b',ink,97)
  par(169,y+3,390,b['why'],9,'n',ink,11,2)
for label,deck in [('Kişisel kartlar',H),('Ortak kartlar',A)]:
 for i in range(0,len(deck),4):
  page('10    /    KART KATALOĞU',label+'    /    '+str(i+1)+'–'+str(i+4),'Ham etkiler sırasıyla gerilim, güven ve kasa. İlk satır sol karar, ikinci satır sağ karar. Kararından sonra konuşmacının vereceği karşılık altta.',i==0)
  for j,c in enumerate(deck[i:i+4]):
   y=141+162*j;rect(35,y,530,155,cream,10)
   owner=c.get('owner',c.get('focus'))
   txt(47,y+9,(name(owner) if owner else 'Ortak')+'   /   '+T[c['tag']]+'   /   '+c['title'],12,'s',ink,450)
   txt(513,y+11,('e' if deck is E else '')+str(c['id']),9,'b',red)
   par(47,y+32,505,'“'+c['quote']+'”',10.5,'i',ink,14,2)
   for k,o in enumerate([c['left'],c['right']]):
    yy=y+67+42*k
    txt(47,yy,('Sol   ' if not k else 'Sağ   ')+o['label'],10,'b',teal,330)
    txt(412,yy,trip(o['delta']),10,'b',red)
    par(60,yy+15,484,o['reply'],9.5,'n',muted,11.8,2)
print(C.getPageNumber(),'sayfa');C.save()
