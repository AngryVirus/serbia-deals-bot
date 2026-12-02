// Store preferences are independent of price-feed availability.
export const stores=[
 {id:'lidl',name:'Lidl',local:'Лидл',feed:true},
 {id:'maxi',name:'Maxi',local:'Макси',feed:true},
 {id:'aman',name:'Aman',local:'Аман',feed:true},
 {id:'mixmarkt',name:'Mix Markt',local:'Микс Маркт',feed:false},
 {id:'metro',name:'METRO',local:'Метро',feed:true},
 {id:'matijevic',name:'Matijević',local:'Матиевич',feed:true},
 {id:'gomex',name:'Gomex',local:'Гомекс',feed:true}
];
export const storeNames=Object.fromEntries(stores.map(s=>[s.id,s.name]));
