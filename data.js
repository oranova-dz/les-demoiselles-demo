/* Les Demoiselles — catalogue de démonstration */
window.LD = {
  phone: "33627571473",
  freeShip: 15000,
  categories: [
    { id: "robes", name: "Robes", img: "img/photos/p09.webp" },
    { id: "ensembles", name: "Ensembles", img: "img/photos/p01.webp" },
    { id: "manteaux", name: "Manteaux & vestes", img: "img/photos/p02.webp" },
    { id: "mailles", name: "Hauts & mailles", img: "img/photos/p06.webp" }
  ],
  products: [
    { id: "p01", name: "Tailleur Lina", cat: "ensembles", price: 12900, tag: "Nouveau", color: "Beige sable", hex: "#d9c7ae", desc: "Blazer structuré et pantalon droit taille haute, coupe fluide. Un ensemble qui passe du bureau au dîner." },
    { id: "p02", name: "Manteau Camille", cat: "manteaux", price: 16500, color: "Camel", hex: "#b88a5a", desc: "Manteau mi-long en drap de laine mélangée, col tailleur et poches passepoilées." },
    { id: "p03", name: "Trench Margaux", cat: "manteaux", price: 14900, old: 17500, color: "Sable", hex: "#cdb89a", desc: "Le trench intemporel : épaulettes, ceinture à nouer et doublure légère." },
    { id: "p04", name: "Robe-chemise Inès", cat: "robes", price: 7900, color: "Écru", hex: "#efe7d8", desc: "Robe-chemise en lin lavé, manches trois-quarts et poche poitrine. Se porte ceinturée ou ouverte." },
    { id: "p05", name: "Ensemble Yasmine", cat: "ensembles", price: 11500, tag: "Nouveau", color: "Taupe", hex: "#a89480", desc: "Veste longue et pantalon large en lin texturé. Foulard assorti offert." },
    { id: "p06", name: "Pull Chloé", cat: "mailles", price: 5900, color: "Crème", hex: "#f1ebe0", desc: "Grosse maille côtelée, col montant et manches bouffantes. Douce et chaude." },
    { id: "p07", name: "Blazer Sofia", cat: "manteaux", price: 8900, tag: "Best-seller", color: "Beige rosé", hex: "#d8bfae", desc: "Blazer oversize épaulé, se porte sur un top noir comme sur une robe." },
    { id: "p08", name: "Ensemble Selma", cat: "ensembles", price: 9900, color: "Rouille", hex: "#a5533b", desc: "Chemise courte et pantalon coulissé en tissu gaufré. La couleur de la saison." },
    { id: "p09", name: "Robe Nour", cat: "robes", price: 10500, tag: "Nouveau", color: "Émeraude", hex: "#2f7a6d", desc: "Robe longue en mousseline, encolure portefeuille et jupe volantée qui danse à chaque pas." },
    { id: "p10", name: "Robe Amira", cat: "robes", price: 13900, color: "Rouge", hex: "#b4232f", desc: "Robe de soirée longue, manches longues et ceinture drapée. Pour les grandes occasions." },
    { id: "p11", name: "Blouse Rose", cat: "mailles", price: 6500, color: "Blanc", hex: "#f7f5f0", desc: "Blouse en dentelle brodée, manches longues légèrement transparentes." },
    { id: "p12", name: "Trench Alix", cat: "manteaux", price: 15900, tag: "Best-seller", color: "Kaki", hex: "#6d6452", desc: "Trench long à double boutonnage, volume ample et ceinture à boucle." },
    { id: "p13", name: "Manteau Léa", cat: "manteaux", price: 13500, old: 16000, color: "Blanc cassé", hex: "#eeeae3", desc: "Manteau court oversize, boutonnage croisé, un basique chic pour l'hiver." },
    { id: "p14", name: "Tailleur Maya", cat: "ensembles", price: 14500, color: "Chocolat", hex: "#5a3d2b", desc: "Tailleur-pantalon couleur chocolat, coupe ajustée et pantalon évasé." },
    { id: "p15", name: "Gilet Romane", cat: "mailles", price: 6900, old: 7900, color: "Ivoire", hex: "#efe9dc", desc: "Gilet long en maille aérée, à porter sur une robe ou un jean." },
    { id: "p16", name: "Manteau Jade", cat: "manteaux", price: 15500, color: "Camel", hex: "#a77b4f", desc: "Manteau long ceinturé, porté ouvert sur une robe-pull." }
  ],
  sizes: ["S", "M", "L", "XL"],
  reviews: [
    { n: "Sarah B.", t: "Des pièces magnifiques et un accueil adorable. J'ai commandé depuis Alger, reçu en 48 h." },
    { n: "Amel K.", t: "Le tailleur est encore plus beau en vrai. La qualité du tissu est top, je recommande à 100 %." },
    { n: "Nesrine M.", t: "Boutique très élégante, on se sent comme à Paris. Toujours de nouvelles pièces chaque semaine." },
    { n: "Lydia H.", t: "Paiement à la livraison, échange de taille sans problème. Service vraiment pro." },
    { n: "Imane D.", t: "Ma boutique préférée à Oran. Les conseils sont justes et les prix raisonnables." }
  ],
  wilayas: ["Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Béjaïa","Biskra","Béchar","Blida","Bouira","Tamanrasset","Tébessa","Tlemcen","Tiaret","Tizi Ouzou","Alger","Djelfa","Jijel","Sétif","Saïda","Skikda","Sidi Bel Abbès","Annaba","Guelma","Constantine","Médéa","Mostaganem","M'Sila","Mascara","Ouargla","Oran","El Bayadh","Illizi","Bordj Bou Arréridj","Boumerdès","El Tarf","Tindouf","Tissemsilt","El Oued","Khenchela","Souk Ahras","Tipaza","Mila","Aïn Defla","Naâma","Aïn Témouchent","Ghardaïa","Relizane","Timimoun","Bordj Badji Mokhtar","Ouled Djellal","Béni Abbès","In Salah","In Guezzam","Touggourt","Djanet","El M'Ghair","El Meniaa"]
};

/* Tarifs de livraison (DA) : [domicile, stop-desk] */
window.LD.ship = function (w) {
  const i = window.LD.wilayas.indexOf(w) + 1;
  if (!i) return [0, 0];
  if (i === 31) return [400, 250];
  const ouest = [13, 22, 27, 29, 46, 48, 20, 14, 2, 38, 45, 32];
  const sud = [1, 8, 11, 30, 33, 37, 39, 47, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 3, 17];
  if (ouest.includes(i)) return [600, 400];
  if (sud.includes(i)) return [1000, 700];
  return [750, 500];
};
