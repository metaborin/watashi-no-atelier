// 公開版と件数や単元のリンクがずれないように、教材から一覧を作る。
import lessonData from './load.cjs';
const {G,L,S}=lessonData;
const portal='https://metaborin.github.io/watashi-no-atelier/';
const title={
  国語:{
    '知1':'言葉の働き、表記・漢字、語句・文法、音読。ローマ字は３年',
    '知2':'理由・事例、分類、記録、引用と出典、辞書・事典',
    '知3':'言語文化、漢字の組み立て、書写、読書',
    話:'話すこと・聞くこと',書:'書くこと',読:'読むこと'
  },
  算数:{
    3:{A1:'万・億と数の大きさ',A2:'整数の加減',A3:'乗法',A4:'除法',A5:'小数',A6:'分数',A7:'数量の関係と式',A8:'そろばん',B1:'三角形、角、円と球',C1:'量と測定',C2:'時刻と時間',D1:'表と棒グラフ'},
    4:{A1:'億・兆と十進法',A2:'概数',A3:'整数の除法',A4:'小数',A5:'分数',A6:'式と公式',A7:'四則計算の性質',A8:'そろばん',B1:'平面図形',B2:'立体図形',B3:'位置',B4:'面積',B5:'角度',C1:'変化と対応',C2:'簡単な割合',D1:'二次元の表と折れ線グラフ'}
  },
  理科:{
    3:{A1:'物の性質',A2:'風・ゴム',A3:'光・音',A4:'磁石',A5:'電気の通り道',B1:'身の回りの生物',B2:'太陽と地面'},
    4:{A1:'空気と水',A2:'金属・水・空気と温度',A3:'電流',B1:'体と運動',B2:'季節と生物',B3:'雨水と地面',B4:'天気と水の変化',B5:'月と星'}
  },
  社会:{
    3:{社1:'身近な地域と市',社2:'生産と販売',社3:'火災・事故からの安全',社4:'市と生活の変化'},
    4:{社1:'県と47都道府県',社2:'健康と生活環境を支える事業',社3:'自然災害と防災',社4:'文化と先人',社5:'特色ある地域'}
  }
};
const sum=units=>units.reduce((n,u)=>n+u.questions.length,0);
export function unitIndex(){
  const lines=[
    '# 教科・単元から学ぶ','',
    `[教科を選ぶ画面へ](${portal}#study)　｜　[ホームで遊ぶ](${portal})　｜　[使い方](../README.md)`,'',
    `単元名を押すと、その練習を開けます。小学３年生・４年生で計 **${L.units.length}単元、${sum(L.units).toLocaleString('ja-JP')}問** です。お話の80問は含みません。`,'',
    '## 学びたい学年と教科を選ぶ','',
    '| 学年 | 国語 | 算数 | 理科 | 社会 | 合計 |','| --- | --- | --- | --- | --- | --- |'
  ];
  for(const g of [3,4]){
    const columns=G.subjectNames.map(subject=>{
      const course=S.list(S.initial(),g,subject);
      return `[${course.length}単元・${sum(course)}問](#${g}年生の${subject})`;
    });
    const year=L.units.filter(u=>u.grade===g);
    lines.push(`| ${g}年生 | ${columns.join(' | ')} | ${year.length}単元・${sum(year).toLocaleString('ja-JP')}問 |`);
  }
  lines.push('','## 範囲と使い方','',
    '- [文部科学省の小学校学習指導要領](https://www.mext.go.jp/content/20230120-mxt_kyoiku02-100002604_01.pdf)の各教科「２ 内容」と[教科別の解説](https://www.mext.go.jp/a_menu/shotou/new-cs/1387014.htm)を基に、練習しやすいまとまりに分けています。表の記号は内容項目の見出しと番号を短く表したものです。小項目を一つずつ採点する表ではありません。',
    '- 国語の多くは３・４年生共通の内容です。文章の長さや、考える手順を学年に合わせました。３年の200字と４年の202字には、１字ごとに読みと書き取りの問題があります。',
    '- 出版社によって教材の題名や学習の順序が異なります。物語・説明文はオリジナルです。社会の地域調査は例を参考に、お住まいの市区町村や都道府県の資料でも取り組んでください。',
    '- すべての単元に「じっさいに やってみよう」があります。作文、実際の発表、毛筆、作図、観察、実験、調査などは家族や先生と取り組む課題です。選択・数値入力の採点とは別です。手書きした漢字の形はお手本と見比べます。',
    '- 単元へのリンクにお子さんの記録は含みません。記録は、開いた端末とブラウザに残ります。','');
  for(const g of [3,4])for(const subject of G.subjectNames){
    const units=S.list(S.initial(),g,subject);
    const codes=subject==='国語'?title.国語:title[subject][g];
    lines.push(`## ${g}年生の${subject}`,'',`**${units.length}単元・${sum(units)}問**`,'',
      ...Object.entries(codes).map(([k,v])=>`- **${k}**　${v}`),'',
      '| 分野 | 練習を開く | 問題数 | 内容項目 |','| --- | --- | ---: | --- |');
    const seen=new Set();
    for(const group of new Set(units.map(u=>u.group))){
      for(const u of units.filter(u=>u.group===group)){
        for(const code of u.areas){
          if(!Object.hasOwn(codes,code))throw Error(u.id+' '+code);
          seen.add(code);
        }
        lines.push(`| ${group} | [${u.name}](${portal}#unit-${u.id}) | ${u.questions.length} | ${u.areas.join('・')} |`);
      }
    }
    if(seen.size!==Object.keys(codes).length)throw Error('対応する単元がありません '+g+subject);
    lines.push('','[学年・教科の一覧に戻る](#学びたい学年と教科を選ぶ)','');
  }
  lines.push('## 教材の参考資料','',
    '- 理科の観測は[気象庁の気象観測の解説](https://www.jma.go.jp/jma/kishou/know/faq/faq11.html)と[国立天文台の恒星の解説](https://eco.mtk.nao.ac.jp/koyomi/faq/stars.html)などを参考にしています。',
    '- 社会の具体例は、[玉川上水](https://www.gsi.go.jp/KIDS/MEMORI/tamagawa.htm)、[京都市の祇園祭](https://www.city.kyoto.lg.jp/tokei/cmsfiles/contents/0000282/282924/02_1_r.pdf)、[有田焼](https://www.town.arita.lg.jp/rekishi/kiji0031943/3_1943_75_sarayama-0075.pdf)、[白川郷](https://www.pref.gifu.lg.jp/page/5840.html)、[横浜市の国際交流](https://www.city.yokohama.lg.jp/city-info/seisaku/kokusai/kokusai/shimai/sandiego.html)などの資料を参考にしています。',
    '- 都道府県の略図は [Japan prefectures.svg](https://commons.wikimedia.org/wiki/File:Japan_prefectures.svg)（Golbez、Andreasl01、[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)）の地形と境界データを使い、位置を表す印と拡大図を加えました。一部の離島を省略し、沖縄は別枠に示しています。位置の印は県庁所在地を指すものではありません。',
    '- 国語の短歌・俳句などには、山部赤人、松尾芭蕉などの古典を含みます。','');
  return lines.join('\n');
}
