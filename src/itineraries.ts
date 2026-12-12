import { normalize,type Catalog,type Item } from './catalog';
const examples: [string,string,string,string,string[]][] = [
 ['İstanbul Kültür Rotası','TR','Kültür','hagia',['İstanbul','Ayasofya','Topkapı Sarayı','Galata Kulesi']],
 ['Kapadokya Rotası','TR','Doğa','cappadocia',['Nevşehir','Göreme Millî Parkı','Kayseri']],
 ['Ege Kıyıları','TR','Doğa','',['İzmir','Aydın','Muğla']],
 ['Likya Kıyıları','TR','Doğa','',['Fethiye','Antalya']],
 ['Marmara Kentleri','TR','Klasik','istanbul',['İstanbul','Bursa','Çanakkale']],
 ['Trakya ve Boğaz','TR','Kültür','istanbul',['Edirne','İstanbul']],
 ['Pamukkale ve Ege','TR','Doğa','',['İzmir','Denizli','Pamukkale']],
 ['İç Anadolu','TR','Kültür','',['Ankara','Konya','Kayseri']],
 ['Güneydoğu Kentleri','TR','Kültür','',['Gaziantep','Şanlıurfa','Mardin']],
 ['Doğu Karadeniz','TR','Doğa','',['Trabzon','Rize','Artvin']],
 ['İtalya Klasikleri','IT','Klasik','rome',['Roma','Kolezyum','Floransa','Venedik']],
 ['Antik Roma ve Pompeii','IT','Kültür','rome',['Roma','Kolezyum','Napoli','Pompeii']],
 ['Campania Kıyıları','IT','Doğa','coast',['Napoli','Sorrento','Salerno']],
 ['Kuzey İtalya Kentleri','IT','Klasik','',['Milano','Torino','Venedik']],
 ['Japonya Kültür Rotası','JP','Kültür','japan',['Tokyo','Kyoto','Nara','Osaka']],
 ['Tokyo ve Fuji','JP','Doğa','japan',['Tokyo','Yokohama','Fuji Dağı']],
 ['Japonya’nın Batısı','JP','Klasik','',['Osaka','Hiroshima']],
 ['Fransa’nın Akdeniz’i','FR','Doğa','',['Marseille','Nice']],
 ['Paris ve Kuzey Fransa','FR','Kültür','',['Paris','Eyfel Kulesi','Lille']],
 ['Fransa’nın Büyük Kentleri','FR','Klasik','',['Paris','Lyon','Marseille']],
 ['Antik Mısır','EG','Kültür','egypt',['Kahire','Gize Piramitleri','Luxor','Aswan']],
 ['Nil ve Akdeniz','EG','Klasik','',['Kahire','Alexandria','Gize Piramitleri']],
 ['Peru ve İnka Mirası','PE','Kültür','peru',['Lima','Cusco','Machu Picchu']],
 ['Peru’nun Büyük Kentleri','PE','Klasik','',['Lima','Arequipa','Trujillo']],
 ['Antik Yunanistan','GR','Kültür','',['Atina','Atina Akropolisi','Thessaloniki']],
 ['Yunanistan Kentleri','GR','Klasik','',['Atina','Patra','Thessaloniki']],
 ['Norveç Kentleri','NO','Doğa','norway',['Oslo','Bergen','Trondheim']],
 ['İsviçre Kentleri','CH','Klasik','',['Bern','Zürich','Genève']],
 ['Endülüs Kültür Rotası','ES','Kültür','',['Sevilla','Córdoba','Granada']],
 ['İberya’nın Doğusu','ES','Klasik','',['Barcelona','Valencia']],
 ['Portekiz’in Kuzeyi','PT','Kültür','',['Porto','Braga']],
 ['Portekiz Klasikleri','PT','Klasik','',['Lizbon','Porto']],
 ['İngiltere Kentleri','GB','Kültür','',['Londra','Birmingham','Manchester']],
 ['Avustralya’nın Doğu Kıyısı','AU','Doğa','',['Sydney','Melbourne','Brisbane']],
 ['Brezilya’nın Büyük Kentleri','BR','Klasik','',['Rio de Janeiro','São Paulo','Brasília']],
 ['Güney Afrika Klasikleri','ZA','Klasik','',['Pretoria','Cape Town','Johannesburg']],
 ['Güney Kore Kentleri','KR','Kültür','',['Seul','Busan','Incheon']],
 ['Kanada’nın Doğusu','CA','Klasik','',['Ottawa','Toronto','Montréal']],
 ['Almanya Kentleri','DE','Kültür','',['Berlin','Hamburg','Münih']],
 ['Çin’in Büyük Kentleri','CN','Klasik','',['Pekin','Shanghai','Guangzhou']]
];
export function curated(catalog:Catalog) {
  const routes=examples.flatMap(([title,countryId,category,image,names],index)=>{
    const stops=names.map(name=>catalog.items.find(i=>i.kind!=='country'&&i.countryId===countryId&&[i.name,i.english,...(i.aliases??[])].some(n=>normalize(n)===normalize(name)))).filter((i):i is Item=>!!i);
    if(stops.length!==names.length)return [];
    return [{id:'atlas-'+(index+1),title,category,image,countryId,stops,days:stops.length,description:stops.map(i=>i.name).join(' · ')}];
  });
  const priority=['atlas-13','atlas-2','atlas-1','atlas-11','atlas-15','atlas-21','atlas-23'];
  return [...routes].sort((a,b)=>(priority.indexOf(a.id)+1||99)-(priority.indexOf(b.id)+1||99));
}
