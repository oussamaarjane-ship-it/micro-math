/* Contenu des manuels Micro Math : niveaux, unités, leçons.
   Chaque leçon : [n°, titre, générateur, je retiens, page du manuel]
   Une évaluation : ['E', titre, 'eval' | 'evalS' | 'evalA', '', page] */
const LEVELS = [
{id:'cp', name:'1re année', short:'CP', color:'#e0343f', units:[
 {u:'I', s:1, items:[
  [1,'Classement des objets (couleur, forme, volume, longueur)','tri','On peut ranger ensemble les objets qui ont la même couleur, la même forme, la même taille ou la même longueur.',7],
  [2,'Correspondance terme à terme','corresp','Pour savoir s\'il y a autant d\'objets, on relie chaque objet à un seul autre. S\'il en reste d\'un côté, ce côté en a plus.',12],
  [3,'Les nombres de 1 à 5 : représentation, lecture, écriture','compte:5','Chaque nombre a un nom et un chiffre : 1 un, 2 deux, 3 trois, 4 quatre, 5 cinq.',17],
  [4,'Comparaison et rangement des nombres de 1 à 5','cmp:5','Le signe < veut dire « plus petit que », le signe > « plus grand que ».\nExemple : 2 < 4 et 5 > 3',22],
  ['E','Évaluation, soutien et enrichissement U.D 1','eval','',27]]},
 {u:'II', s:1, items:[
  [5,'Positionnement dans l\'espace','pos','Pour dire où se trouve un objet, on utilise : dans, sur, sous, au-dessus, au-dessous, devant, derrière, entre.',30],
  [6,'Écritures additives de 1 à 5','add:5','Un nombre peut s\'écrire de plusieurs façons.\nExemple : 5 = 4 + 1 = 3 + 2',35],
  [7,'Les nombres de 6 à 9 : représentation, lecture, écriture','compte:9','6 six, 7 sept, 8 huit, 9 neuf.\nExemple : 6 c\'est 5 et encore 1',40],
  [8,'Comparaison et rangement des nombres de 1 à 9','cmp:9','Ranger dans l\'ordre croissant, c\'est aller du plus petit au plus grand.\nExemple : 2 < 5 < 8',45],
  ['E','Évaluation, soutien et enrichissement U.D 2','eval','',50]]},
 {u:'III', s:1, items:[
  [9,'Calcul d\'une somme de deux nombres sans dépasser 9','add:9','Additionner, c\'est réunir deux quantités.\nExemple : 3 + 4 = 7, on lit « trois plus quatre égale sept »',53],
  [10,'Comparaison des longueurs','long','Pour comparer deux longueurs, on place les objets côte à côte, en partant du même point.',58],
  [11,'Les nombres 0 et 10 : représentation, lecture, écriture','compte:10','0 zéro : il n\'y a rien. 10 dix : c\'est 9 et encore 1, c\'est une dizaine.',63],
  [12,'Comparaison et rangement des nombres de 0 à 10','cmp:10','0 est le plus petit nombre.\nExemple : 0 < 3 < 7 < 10',68],
  ['E','Évaluation, soutien et enrichissement U.D 3','eval','',73],
  ['E','Évaluation et soutien du 1er semestre','evalS','',76]]},
 {u:'IV', s:2, items:[
  [13,'Les nombres de 11 à 20 : représentation, lecture, écriture','num:20','12, c\'est 1 dizaine et 2 unités : 10 + 2. On lit « douze ».',80],
  [14,'Comparaison et rangement des nombres de 0 à 20','cmp:20','On compare d\'abord les dizaines, puis les unités.\nExemple : 17 > 14',85],
  [15,'Formes géométriques et classification des solides','formes:1','Le triangle a 3 côtés, le carré 4 côtés égaux, le rectangle 4 côtés, le cercle est rond.',90],
  [16,'L\'addition des nombres de 0 à 20 : technique usuelle','add:20','On pose les unités sous les unités, les dizaines sous les dizaines, et on commence par les unités.\nExemple : 12 + 5 = 17',95],
  ['E','Évaluation, soutien et enrichissement U.D 4','eval','',100]]},
 {u:'V', s:2, items:[
  [17,'Les nombres de 21 à 50 : représentation, lecture, écriture','num:50','Dans 34, il y a 3 dizaines et 4 unités : trente-quatre.',103],
  [18,'Les nombres de 51 à 99 : représentation, lecture, écriture','num:99','Dans 73, il y a 7 dizaines et 3 unités : soixante-treize.',105],
  [19,'Comparaison des nombres de 0 à 99','cmp:99','Le nombre qui a le plus de dizaines est le plus grand. Si les dizaines sont égales, on compare les unités.\nExemple : 58 < 62',108],
  [20,'Utilisation de la règle : tracer une ligne entre deux points','regle:1','On pose la règle sur les deux points, on la tient bien et on trace d\'un seul trait.',110],
  [21,'L\'addition des nombres de 0 à 99 sans retenue','add:99n','On additionne les unités, puis les dizaines.\nExemple : 34 + 25 = 59',113],
  [22,'Mesure de masses : lourd, léger, aussi lourd que','balance','Sur une balance, le plateau le plus lourd descend. Si les plateaux sont au même niveau, les objets sont aussi lourds.',115],
  [23,'L\'addition des nombres de 0 à 99 avec retenue (1)','add:99r','Quand les unités font 10 ou plus, on écrit les unités et on retient 1 dizaine.\nExemple : 27 + 15 = 42',118],
  [24,'Classification des objets selon un critère','tri','Pour classer, on choisit un critère (couleur, forme, taille) et on met ensemble les objets qui se ressemblent.',120],
  ['E','Évaluation, soutien et enrichissement U.D 5','eval','',123]]},
 {u:'VI', s:2, items:[
  [25,'L\'addition des nombres de 0 à 99 avec retenue (2)','add:99r','N\'oublie pas d\'ajouter la retenue aux dizaines.\nExemple : 48 + 36 = 84',126],
  [26,'Le temps : le jour, la semaine, le mois, l\'année','cal:1','Une semaine a 7 jours. Une année a 12 mois.',128],
  [27,'Vers la soustraction','sub:10','Soustraire, c\'est enlever.\nExemple : j\'ai 7 billes, j\'en donne 3, il m\'en reste 7 − 3 = 4',131],
  [28,'Organisation et présentation des données dans un tableau','tableau:1','Un tableau range les informations en lignes et en colonnes. On lit la case où la ligne et la colonne se croisent.',133],
  [29,'La soustraction sans retenue : la technique usuelle','sub:99n','On soustrait les unités, puis les dizaines.\nExemple : 58 − 23 = 35',136],
  [30,'Figures géométriques : dessin sur quadrillage','quad:1','Sur un quadrillage, on repère une case par sa colonne (lettre) et sa ligne (nombre).',138],
  [31,'Calcul de la différence de deux nombres sans retenue','sub:99n','La différence entre deux nombres, c\'est le résultat de la soustraction.\nExemple : 76 − 45 = 31',141],
  [32,'L\'heure sans minutes','heure:1','Quand la grande aiguille est sur le 12, la petite aiguille indique l\'heure juste.',143],
  ['E','Évaluation, soutien et enrichissement U.D 6','eval','',146],
  ['E','Évaluation et soutien du 2e semestre','evalS','',149],
  ['E','Activités de fin d\'année','evalA','',153]]}
]},
{id:'ce1', name:'2e année', short:'CE1', color:'#d9480f', units:[
 {u:'I', s:1, items:[
  [1,'Les nombres de 0 à 99','num:99','Un nombre à deux chiffres = dizaines et unités.\nExemple : 87 = 8 d et 7 u = 80 + 7, quatre-vingt-sept',12],
  [2,'Le nombre 100 : la centaine','decomp:100','10 dizaines = 1 centaine = 100.\nExemple : 100 = 90 + 10 = 50 + 50',17],
  [3,'Les figures planes simples','formes:1','Le carré, le rectangle, le triangle et le cercle sont des figures planes.',22],
  [4,'Les nombres de 101 à 999','num:999','Un nombre à trois chiffres = centaines, dizaines et unités.\nExemple : 354 = 3 c + 5 d + 4 u',27],
  ['E','Évaluation, soutien et enrichissement U.D 1','eval','',32]]},
 {u:'II', s:1, items:[
  [5,'Comparer et ranger les nombres de 0 à 999','cmp:999','On compare d\'abord les centaines, puis les dizaines, puis les unités.\nExemple : 482 > 467',37],
  [6,'Mesurer des longueurs : le mètre, le centimètre','regle:2','1 m = 100 cm. On mesure avec une règle graduée en centimètres, en partant du 0.',42],
  [7,'Technique de l\'addition sans et avec retenue de 0 à 999','add:999','On aligne les chiffres en colonnes (c, d, u) et on commence par les unités, sans oublier les retenues.\nExemple : 258 + 136 = 394',47],
  [8,'Technique de la soustraction sans retenue de 0 à 999','sub:999n','On soustrait colonne par colonne en commençant par les unités.\nExemple : 587 − 243 = 344',52],
  ['E','Évaluation, soutien et enrichissement U.D 2','eval','',57]]},
 {u:'III', s:1, items:[
  [9,'Mesurer une masse : g et kg','conv:mass1','1 kg = 1 000 g.\nExemple : 2 kg = 2 000 g',62],
  [10,'Technique de la soustraction avec retenue','sub:999','Quand le chiffre du haut est plus petit, on ajoute 10 en haut et on retient 1 en bas dans la colonne suivante.\nExemple : 352 − 128 = 224',67],
  [11,'La multiplication : additions répétées et écriture multiplicative','mulrep','Une addition répétée s\'écrit avec ×.\nExemple : 4 + 4 + 4 = 3 × 4 = 12',72],
  [12,'Multiplier par 2, par 5 et par 10','mul:2,5,10','Multiplier par 10, c\'est ajouter un 0 à droite.\nExemple : 7 × 10 = 70 ; 6 × 5 = 30',77],
  ['E','Évaluation, soutien et enrichissement U.D 3','eval','',82],
  ['E','Activités d\'évaluation et de soutien du 1er semestre','evalS','',87]]},
 {u:'IV', s:2, items:[
  [13,'Multiplier par 3 et par 4','mul:3,4','Multiplier par 4, c\'est doubler deux fois.\nExemple : 6 × 4 = 12 + 12 = 24',92],
  [14,'Se repérer et se déplacer sur un quadrillage','quad:2','Un trajet se code avec des flèches. Une case se repère par une lettre et un nombre, comme B3.',97],
  [15,'Multiplier par 6 et par 7','mul:6,7','On peut s\'appuyer sur les tables connues.\nExemple : 7 × 6 = 7 × 5 + 7 = 42',102],
  [16,'Résoudre des problèmes et utiliser des tableaux','prob:2','Je lis l\'énoncé, je cherche la question, je choisis l\'opération, je calcule et je rédige la réponse.',107],
  ['E','Évaluation, soutien et enrichissement U.D 4','eval','',112]]},
 {u:'V', s:2, items:[
  [17,'Multiplier par 8 et par 9','mul:8,9','Astuce : 9 × n = 10 × n − n.\nExemple : 9 × 7 = 70 − 7 = 63',117],
  [18,'L\'horloge numérique et analogique : 15, 30 et 45 minutes','heure:2','Un quart d\'heure = 15 min, une demi-heure = 30 min, trois quarts d\'heure = 45 min.',119],
  [19,'Multiplication : technique usuelle','mulpose:2','On multiplie d\'abord les unités, puis les dizaines.\nExemple : 23 × 3 = 69',122],
  [20,'Dessiner des frises','frise','Une frise est un motif qui se répète toujours dans le même ordre.',124],
  [21,'Les solides','solides:1','Le cube, le pavé, la boule, le cylindre et le cône sont des solides.',127],
  [22,'Mesurer la capacité : cl et l','conv:cap1','1 l = 100 cl.\nExemple : une bouteille de 1 l contient 100 cl',129],
  [23,'Technique usuelle de la multiplication sans retenue de 0 à 999','mulpose:2','On multiplie chaque chiffre, des unités vers les centaines.\nExemple : 312 × 3 = 936',132],
  [24,'Construire des formes géométriques : droite, segment et triangle','ligne','Un segment a deux extrémités. Une droite n\'a pas de fin. Un triangle est formé de 3 segments.',134],
  ['E','Évaluation, soutien et enrichissement U.D 5','eval','',137]]},
 {u:'VI', s:2, items:[
  [25,'L\'addition, la soustraction et la multiplication (1)','ops:2','Pour bien calculer, on pose l\'opération en colonnes et on n\'oublie pas les retenues.',143],
  [26,'Le temps : le jour, la semaine, le mois','cal:2','1 jour = 24 heures, 1 semaine = 7 jours, 1 an = 12 mois.',145],
  [27,'L\'addition, la soustraction et la multiplication (2) de 0 à 999','ops:2','Je vérifie une soustraction par une addition.\nExemple : 500 − 175 = 325 car 325 + 175 = 500',148],
  [28,'Utiliser la monnaie','monnaie:1','Au Maroc, on paie en dirhams (DH).\nExemple : 1 billet de 20 DH + 2 pièces de 5 DH = 30 DH',150],
  [29,'L\'angle droit','angle:1','L\'angle droit est l\'angle du coin d\'un carré. On le vérifie avec l\'équerre.',153],
  [30,'Lire et interpréter les données d\'un tableau','tableau:2','Pour répondre, on trouve la bonne ligne et la bonne colonne, puis on lit la case.',155],
  [31,'Résoudre des problèmes','prob:2','Ajouter, retirer, partager ou répéter : je choisis l\'opération qui correspond à l\'histoire.',158],
  [32,'Construire des figures géométriques','formes:2','Le carré a 4 côtés égaux et 4 angles droits. Le rectangle a 4 angles droits et ses côtés opposés égaux.',160],
  ['E','Évaluation, soutien et enrichissement U.D 6','eval','',163],
  ['E','Activités d\'évaluation et de soutien du 2e semestre','evalS','',168],
  ['E','Activités de fin d\'année','evalA','',171]]}
]},
{id:'ce2', name:'3e année', short:'CE2', color:'#0f8a5f', units:[
 {u:'I', s:1, items:[
  [1,'Les nombres de 0 à 999 : lecture et écriture','num:999','On lit un nombre de gauche à droite : centaines, dizaines, unités.\nExemple : 897 = 8 c 9 d 7 u',10],
  [1,'Les nombres de 0 à 999 : ordre et comparaison','cmp:999','Pour comparer, on regarde d\'abord les centaines.\nExemple : 712 > 698',12],
  [2,'L\'addition des nombres de 0 à 999','add:999','On aligne les unités sous les unités et on additionne en commençant par la droite.\nExemple : 456 + 278 = 734',14],
  [2,'La soustraction des nombres de 0 à 999','sub:999','On peut vérifier une soustraction avec une addition.\nExemple : 734 − 278 = 456',16],
  [3,'Figures géométriques : droites perpendiculaires','droites','Deux droites perpendiculaires se coupent en formant 4 angles droits.',18],
  [3,'Figures géométriques : droites parallèles','droites','Deux droites parallèles ne se coupent jamais, l\'écart entre elles reste le même.',20],
  [4,'La multiplication par un nombre à un chiffre (0 à 999)','mulpose:3','On multiplie les unités, puis les dizaines, puis les centaines, en ajoutant les retenues.\nExemple : 127 × 4 = 508',22],
  ['E','Évaluation et soutien de l\'unité 1','eval','',26]]},
 {u:'II', s:1, items:[
  [5,'Les mesures de longueurs : le mètre et ses sous-multiples','conv:len2','1 m = 10 dm = 100 cm = 1 000 mm.\nExemple : 3 m = 300 cm',28],
  [6,'Les nombres de 0 à 9 999 : lecture et écriture','num:9999','Le 4e chiffre en partant de la droite est celui des unités de mille.\nExemple : 4 052 = quatre mille cinquante-deux',32],
  [6,'Les nombres de 0 à 9 999 : ordre et comparaison','cmp:9999','On compare d\'abord les milliers, puis les centaines…\nExemple : 5 210 > 5 129',34],
  [7,'Les angles','angle:2','Un angle peut être droit, aigu (plus petit que l\'angle droit) ou obtus (plus grand).',36],
  [8,'Nombres de 0 à 9 999 : technique usuelle de l\'addition (1)','add:9999','Les retenues passent d\'une colonne à la suivante.\nExemple : 2 476 + 1 385 = 3 861',40],
  [8,'Nombres de 0 à 9 999 : technique usuelle de l\'addition (2)','add:9999','On peut additionner plusieurs nombres à la fois en les alignant bien.',42],
  ['E','Évaluation et soutien de l\'unité 2','eval','',44]]},
 {u:'III', s:1, items:[
  [9,'Les nombres de 0 à 9 999 : la soustraction posée sans retenue','sub:9999n','Chaque chiffre du haut est plus grand que celui du bas.\nExemple : 5 876 − 2 351 = 3 525',46],
  [9,'Les nombres de 0 à 9 999 : la soustraction posée avec retenue','sub:9999','On ajoute 10 en haut et 1 en bas dans la colonne suivante.\nExemple : 6 302 − 2 457 = 3 845',48],
  [10,'Organisation et présentation des données','graph:3','Un diagramme en barres permet de comparer des quantités d\'un seul coup d\'œil.',50],
  [11,'Le temps : heures et durées','heure:3','1 h = 60 min. La petite aiguille donne les heures, la grande les minutes.',54],
  [11,'Le temps : le calendrier','cal:3','Une année a 12 mois et 365 jours (366 les années bissextiles).',56],
  [12,'Les nombres de 0 à 9 999 : technique de la multiplication','mulpose:3','On multiplie chaque chiffre par le multiplicateur, en ajoutant les retenues.\nExemple : 1 204 × 3 = 3 612',58],
  [12,'Multiplication à 2 chiffres au multiplicateur','mulpose:4','On multiplie par les unités, puis par les dizaines (on décale d\'un rang), puis on additionne.\nExemple : 23 × 14 = 92 + 230 = 322',60],
  ['E','Évaluation et soutien de l\'unité 3','eval','',62],
  ['E','Évaluation et soutien du premier semestre','evalS','',64]]},
 {u:'IV', s:2, items:[
  [13,'Les partages : préparation à la division','partage','Partager en parts égales, c\'est chercher combien chacun reçoit.\nExemple : 12 bonbons pour 3 enfants : 4 chacun',68],
  [14,'Périmètre du carré et du rectangle','perim:1','Périmètre du carré = côté × 4. Périmètre du rectangle = (longueur + largeur) × 2.',72],
  [15,'Division : calcul du quotient exact','div:3','Diviser, c\'est chercher combien de fois un nombre est contenu dans un autre.\nExemple : 56 ÷ 7 = 8 car 7 × 8 = 56',76],
  [16,'Les fractions','frac:1','Une fraction indique des parts égales : le dénominateur (en bas) dit en combien de parts on coupe, le numérateur (en haut) combien on en prend.',80],
  ['E','Évaluation et soutien de l\'unité 4','eval','',84]]},
 {u:'V', s:2, items:[
  [17,'Mesure des masses : les sous-multiples du kg','conv:mass2','1 kg = 10 hg = 100 dag = 1 000 g.\nExemple : 3 kg = 3 000 g',86],
  [18,'Lecture et interprétation de données pour résoudre un problème','tableau:3','On cherche dans le tableau les nombres utiles, puis on calcule.',88],
  [19,'Les fractions : comparaison et rangement','fraccmp:1','Avec le même dénominateur, la plus grande fraction est celle qui a le plus grand numérateur.\nExemple : 3/8 < 5/8',90],
  [20,'Cubes et pavés droits','solides:2','Le cube et le pavé ont 6 faces, 12 arêtes et 8 sommets. Les faces du cube sont des carrés.',92],
  [21,'L\'addition des fractions','fracadd:1','Avec le même dénominateur, on additionne les numérateurs.\nExemple : 2/7 + 3/7 = 5/7',94],
  [22,'Mesure des masses : multiples et sous-multiples du kg','conv:mass3','1 t = 10 q = 1 000 kg ; 1 kg = 1 000 g.\nExemple : 2 t = 2 000 kg',96],
  [23,'Les triangles','triangles','Triangle équilatéral : 3 côtés égaux. Isocèle : 2 côtés égaux. Rectangle : un angle droit.',98],
  [24,'Mesure des longueurs : le mètre, ses multiples et sous-multiples','conv:len3','km, hm, dam, m, dm, cm, mm : chaque unité vaut 10 fois la suivante.\nExemple : 1 km = 1 000 m',100],
  ['E','Évaluation et soutien de l\'unité 5','eval','',102]]},
 {u:'VI', s:2, items:[
  [25,'Soustraction des fractions','fracsub:1','Avec le même dénominateur, on soustrait les numérateurs.\nExemple : 7/9 − 4/9 = 3/9',104],
  [26,'Axe de symétrie','sym','Un axe de symétrie partage une figure en deux parties qui se superposent quand on plie.',106],
  [27,'Division par un nombre à un seul chiffre','div:3','On divise de gauche à droite et on vérifie : dividende = diviseur × quotient + reste.\nExemple : 84 ÷ 4 = 21',108],
  [28,'Mesure de contenances','conv:cap2','1 l = 10 dl = 100 cl = 1 000 ml.\nExemple : 2 l = 200 cl',110],
  [29,'Vers la proportionnalité : les relations numériques','prop:1','Si 1 cahier coûte 6 DH, 3 cahiers coûtent 3 fois plus : 18 DH.',112],
  [30,'Le cercle et le disque','cercle:1','Le diamètre vaut 2 fois le rayon. Le cercle est la ligne, le disque est la surface à l\'intérieur.',114],
  [31,'Présentation de la proportionnalité : tableau de nombres proportionnels','prop:1','Dans un tableau de proportionnalité, on passe d\'une ligne à l\'autre en multipliant toujours par le même nombre.',116],
  [32,'Mesure de longueurs, de masses et de contenances','conv:mix','Pour convertir, on utilise le tableau des unités et on place un chiffre par colonne.',118],
  ['E','Évaluation et soutien de l\'unité 6','eval','',120],
  ['E','Évaluation et soutien du 2e semestre','evalS','',123]]}
]},
{id:'cm1', name:'4e année', short:'CM1', color:'#0077b6', units:[
 {u:'I', s:1, items:[
  [1,'Les nombres de 0 à 9 999','num:9999','Un nombre à 4 chiffres : unités de mille, centaines, dizaines, unités.\nExemple : 3 654 = trois mille six cent cinquante-quatre',12],
  [2,'Quadrilatères usuels','formes:3','Un quadrilatère a 4 côtés, 4 sommets et 4 angles. Carré, rectangle, losange et parallélogramme sont des quadrilatères particuliers.',16],
  [3,'Les nombres de 0 à 999 999','num:999999','Les grands nombres se lisent par classes de 3 chiffres.\nExemple : 514 068 = cinq cent quatorze mille soixante-huit',20],
  [3,'Comparer les nombres de 0 à 999 999','cmp:999999','Le nombre qui a le plus de chiffres est le plus grand. S\'ils ont autant de chiffres, on compare chiffre à chiffre en partant de la gauche.\nExemple : 275 000 > 255 900',22],
  [4,'Organisation et traitement des données (1)','graph:4','On peut représenter des données par un tableau, un diagramme en barres ou une courbe.',24],
  ['E','Évaluation et soutien de l\'unité 1','eval','',28]]},
 {u:'II', s:1, items:[
  [5,'Technique usuelle de l\'addition et de la soustraction','ops:4','On commence par les unités, puis les dizaines, et ainsi de suite, sans oublier les retenues.\nExemple : 26 875 + 24 746 = 51 621',32],
  [6,'Mesure des aires : le mètre carré','aire:1','L\'aire mesure l\'étendue d\'une surface. On peut compter des carreaux ou utiliser le m².',36],
  [7,'Les multiples et les diviseurs','multdiv','Un multiple de 8 est dans la table de 8 : 8, 16, 24… Les diviseurs de 20 sont 1, 2, 4, 5, 10 et 20.',40],
  [8,'Les fractions (1)','frac:2','Une fraction a/b : on partage l\'unité en b parts égales et on en prend a.',44],
  ['E','Évaluation et soutien de l\'unité 2','eval','',48]]},
 {u:'III', s:1, items:[
  [9,'Technique usuelle de multiplication des nombres de 0 à 999 999','mulpose:5','On multiplie par chaque chiffre du multiplicateur en décalant d\'un rang, puis on additionne.\nExemple : 245 × 32 = 7 840',52],
  [10,'Les translations et les rotations','transl','Une translation fait glisser une figure sans la tourner. Une rotation la fait tourner autour d\'un point.',56],
  [11,'Les fractions (2)','fraccmp:2','Une fraction est plus petite que 1 quand le numérateur est plus petit que le dénominateur.\nExemple : 3/4 < 1 < 5/4',60],
  [12,'Mesure de masses (1)','conv:mass3','1 t = 10 q = 1 000 kg. Le tableau des unités aide à convertir.\nExemple : 6 045 g = 6 kg 45 g',64],
  ['E','Évaluation et soutien de l\'unité 3','eval','',68],
  ['E','Évaluation et soutien du 1er semestre','evalS','',70]]},
 {u:'IV', s:2, items:[
  [13,'La division (1)','div:4','Dividende = diviseur × quotient + reste, avec reste < diviseur.\nExemple : 157 = 12 × 13 + 1',74],
  [14,'Organisation et traitement des données (2)','graph:4','Pour lire un diagramme, on regarde la hauteur de chaque barre sur l\'axe gradué.',78],
  [15,'Les nombres décimaux (1)','dec:1','Un nombre décimal a une partie entière et une partie décimale séparées par une virgule.\nExemple : 3,25 = 3 unités, 2 dixièmes, 5 centièmes',82],
  [16,'Aires du rectangle et du carré','aire:1','Aire du rectangle = longueur × largeur. Aire du carré = côté × côté.\nExemple : 14 m × 14 m = 196 m²',86],
  ['E','Évaluation et soutien de l\'unité 4','eval','',90]]},
 {u:'V', s:2, items:[
  [17,'Les nombres décimaux (2)','deccmp','Pour comparer deux décimaux, on compare les parties entières, puis les dixièmes, puis les centièmes.\nExemple : 4,7 > 4,65',94],
  [18,'Périmètres du carré, du rectangle et du triangle','perim:2','Le périmètre est la longueur du tour de la figure : on additionne les côtés.',96],
  [19,'La division (2)','div:5','On divise en commençant par la gauche, chiffre par chiffre.\nExemple : 936 ÷ 4 = 234',98],
  [20,'Présentation et traitement des données (3)','tableau:4','On lit, on compare et on calcule à partir des données d\'un tableau.',100],
  [21,'Agrandissement - réduction','agrand:1','Agrandir, c\'est multiplier toutes les longueurs par le même nombre. Réduire, c\'est les diviser par le même nombre.',102],
  [22,'Les fractions : addition et soustraction','fracadd:2','Pour additionner ou soustraire des fractions de même dénominateur, on calcule avec les numérateurs.\nExemple : 5/6 − 2/6 = 3/6',104],
  [23,'Mesure de l\'aire du carré et du rectangle','aire:2','1 m² = 100 dm² = 10 000 cm². Dans le tableau des aires, il y a deux chiffres par colonne.',106],
  [24,'Pyramide et prisme','solides:3','Une pyramide a une base et des faces triangulaires qui se rejoignent au sommet. Un prisme a deux bases identiques.',108],
  ['E','Évaluation et soutien de l\'unité 5','eval','',110]]},
 {u:'VI', s:2, items:[
  [25,'La proportionnalité','prop:2','Deux grandeurs sont proportionnelles si on passe de l\'une à l\'autre en multipliant par un même nombre.',116],
  [26,'Le cube et le parallélépipède','solfaces','Cube et parallélépipède : 6 faces, 12 arêtes, 8 sommets.',118],
  [27,'Les nombres décimaux (3) : addition','decadd','On aligne les virgules les unes sous les autres, puis on additionne.\nExemple : 12,5 + 3,75 = 16,25',120],
  [28,'Mesure de capacités','conv:cap3','1 hl = 100 l ; 1 l = 100 cl = 1 000 ml.\nExemple : 3 hl = 300 l',122],
  [29,'Les nombres décimaux (4) : soustraction','decsub','On aligne les virgules et on complète avec des zéros si besoin.\nExemple : 8,4 − 2,75 = 5,65',124],
  [30,'Mesure des distances sur un plan','echelle:1','L\'échelle indique combien représente 1 cm du plan dans la réalité.\nExemple : 1 cm pour 50 m',126],
  [31,'Le cercle - le disque','cercle:1','Tous les points du cercle sont à la même distance du centre : c\'est le rayon. Diamètre = 2 × rayon.',128],
  [32,'Le temps : lire l\'heure','heure:4','1 h = 60 min ; 1 min = 60 s. On lit l\'heure à la minute près.',130],
  ['E','Évaluation et soutien de l\'unité 6','eval','',132],
  ['E','Évaluation et soutien du 2e semestre','evalS','',136]]}
]},
{id:'cm2', name:'5e année', short:'CM2', color:'#7b2cbf', units:[
 {u:'1', s:1, items:[
  [1,'Les grands nombres','num:1e9','Les classes se lisent de gauche à droite : millions, mille, unités.\nExemple : 2 405 300 = deux millions quatre cent cinq mille trois cents',10],
  [2,'Les angles','angle:3','Angle aigu < 90°, angle droit = 90°, angle obtus > 90°. On mesure un angle avec un rapporteur.',14],
  [3,'Mesure de longueurs, de masses et d\'aires','conv:mix2','Longueurs et masses : un chiffre par colonne. Aires : deux chiffres par colonne.',18],
  [4,'Entiers et décimaux : la somme et la différence','decaddsub','L\'addition est commutative et associative : on peut changer l\'ordre des termes. Pas la soustraction.',22],
  ['E','Évaluation et soutien de l\'unité 1','eval','',26]]},
 {u:'2', s:1, items:[
  [5,'Les multiples et les diviseurs : divisibilité par 2, 3, 4, 5, 6 et 9','divis','Divisible par 2 : se termine par 0, 2, 4, 6, 8. Par 3 (ou 9) : la somme des chiffres est dans la table de 3 (ou 9). Par 5 : se termine par 0 ou 5.',30],
  [6,'Les triangles','triangles','La somme des angles d\'un triangle est 180°. Il y a des triangles équilatéraux, isocèles et rectangles.',34],
  [7,'Les quadrilatères : parallélogramme, trapèze, losange','formes:3','Parallélogramme : côtés opposés parallèles. Trapèze : deux côtés parallèles. Losange : 4 côtés égaux.',38],
  [8,'Les nombres entiers : la division','div:5','Dans une division euclidienne : dividende = diviseur × quotient + reste.',42],
  ['E','Évaluation et soutien de l\'unité 2','eval','',46]]},
 {u:'3', s:1, items:[
  [9,'Les nombres décimaux : le produit','decmul','On multiplie sans s\'occuper de la virgule, puis on place autant de chiffres après la virgule qu\'il y en a dans les deux facteurs.\nExemple : 2,5 × 1,2 = 3,00',50],
  [10,'Les nombres décimaux : la division','decdiv','Pour diviser par 10, 100, 1 000, on déplace la virgule de 1, 2, 3 rangs vers la gauche.\nExemple : 45,6 ÷ 10 = 4,56',54],
  [11,'Polygones (triangle, losange) : périmètre et aire','airepoly:1','Aire du triangle = base × hauteur ÷ 2. Aire du losange = grande diagonale × petite diagonale ÷ 2.',58],
  [12,'Aires des polygones usuels : triangle, parallélogramme, losange, trapèze','airepoly:2','Parallélogramme : base × hauteur. Trapèze : (grande base + petite base) × hauteur ÷ 2.',62],
  ['E','Évaluation et soutien de l\'unité 3','eval','',66],
  ['E','Évaluation et soutien du 1er semestre','evalS','',68]]},
 {u:'4', s:2, items:[
  [13,'Les puissances 2 et 3 (carré et cube)','puiss','Le carré de 5 : 5² = 5 × 5 = 25. Le cube de 3 : 3³ = 3 × 3 × 3 = 27.',71],
  [14,'Organisation et traitement des données (1)','graph:5','Un diagramme permet de comparer des données et de repérer la plus grande ou la plus petite.',75],
  [15,'Le cercle et le disque : caractéristiques, périmètre, aire (1)','cercle:2','Périmètre du cercle = diamètre × 3,14.\nExemple : d = 10 cm, P = 31,4 cm',79],
  [16,'Périmètre du cercle et aire du disque (2)','cercle:3','Aire du disque = rayon × rayon × 3,14.\nExemple : r = 2 cm, A = 12,56 cm²',83],
  ['E','Évaluation et soutien de l\'unité 4','eval','',87]]},
 {u:'5', s:2, items:[
  [17,'Les fractions : produit et quotient','fracmul','Produit : on multiplie les numérateurs entre eux et les dénominateurs entre eux.\nExemple : 2/3 × 4/5 = 8/15',91],
  [18,'Agrandissement et réduction des formes géométriques','agrand:2','Le coefficient d\'agrandissement est plus grand que 1, celui de réduction plus petit que 1.',93],
  [19,'Mesure de durées : addition et soustraction des nombres sexagésimaux','sexa','1 h = 60 min. Quand on dépasse 60 min, on convertit en heures.\nExemple : 1 h 45 min + 30 min = 2 h 15 min',95],
  [20,'Organisation et traitement des données (2)','moyenne','La moyenne = somme des valeurs ÷ nombre de valeurs.\nExemple : (12 + 14 + 16) ÷ 3 = 14',97],
  [21,'Entiers et décimaux : le produit, caractéristiques et technique usuelle','decmul','Multiplier par 10, 100, 1 000, c\'est déplacer la virgule de 1, 2, 3 rangs vers la droite.\nExemple : 3,75 × 100 = 375',99],
  [22,'La symétrie axiale et la translation','sym','Le symétrique d\'un point est à la même distance de l\'axe, de l\'autre côté, sur une perpendiculaire.',101],
  [23,'Proportionnalité : coefficient, pourcentage','pct','Prendre 20 % d\'un nombre, c\'est le multiplier par 20 puis diviser par 100.\nExemple : 20 % de 150 = 30',103],
  [24,'Unités agraires : conversion, ordre et comparaison','conv:agr','1 ha = 100 a = 10 000 ca. 1 a = 100 m², 1 ca = 1 m².',105],
  ['E','Évaluation et soutien de l\'unité 5','eval','',107]]},
 {u:'6', s:2, items:[
  [25,'Parallélogramme et trapèze : périmètre et aire','airepoly:2','Aire du parallélogramme = base × hauteur. Aire du trapèze = (B + b) × h ÷ 2.',110],
  [26,'Mesure de capacités','conv:cap3','1 hl = 100 l, 1 l = 1 000 ml. Un chiffre par colonne dans le tableau.',112],
  [27,'Prisme droit et cylindre','solides:4','Le prisme droit a deux bases polygonales identiques ; le cylindre a deux bases en forme de disque.',114],
  [28,'Organisation et traitement des données (3)','moyenne','Pour comparer deux séries, on peut comparer leurs moyennes.',116],
  [29,'Les fractions : addition, soustraction, multiplication et division','fracops','Diviser par une fraction, c\'est multiplier par son inverse.\nExemple : 2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12',118],
  [30,'Cylindre et prisme droit','solides:4','Le patron d\'un cylindre : un rectangle et deux disques.',120],
  [31,'La proportionnalité : vitesse moyenne, échelle','vitesse','Vitesse moyenne = distance ÷ durée.\nExemple : 120 km en 2 h, v = 60 km/h',122],
  [32,'Aire latérale et aire totale d\'un prisme droit et d\'un cylindre droit','airelat','Aire latérale = périmètre de la base × hauteur. Aire totale = aire latérale + aire des 2 bases.',124],
  ['E','Évaluation et soutien de l\'unité 6','eval','',126],
  ['E','Évaluation et soutien du 2e semestre','evalS','',128],
  ['E','Activités de fin d\'année','evalA','',132]]}
]},
{id:'6e', name:'6e année', short:'CE6', color:'#1b2fa6', units:[
 {u:'1', s:1, items:[
  [1,'Les nombres entiers naturels (millions, milliards)','num:1e12','Classes : milliards, millions, mille, unités.\nExemple : 3 000 000 000 = trois milliards',10],
  [2,'Parallélisme et orthogonalité','droites','Deux droites perpendiculaires à une même droite sont parallèles entre elles.',14],
  [3,'Capacité de stockage numérique, longueurs, masses et aires','conv:data','1 Ko = 1 000 octets, 1 Mo = 1 000 Ko, 1 Go = 1 000 Mo, 1 To = 1 000 Go.',18],
  [4,'Les nombres décimaux : addition, soustraction et multiplication','decops','On aligne les virgules pour additionner et soustraire. Pour multiplier, on compte les chiffres après la virgule.',22],
  ['E','Évaluation et soutien de l\'unité 1','eval','',26]]},
 {u:'2', s:1, items:[
  [5,'Multiples et diviseurs : divisibilité, nombres pairs, impairs et premiers','premier','Un nombre premier a exactement deux diviseurs : 1 et lui-même.\nExemple : 2, 3, 5, 7, 11, 13',30],
  [6,'La division (1) : dividende et diviseur entiers ou décimaux','decdiv','Pour diviser par un décimal, on multiplie le dividende et le diviseur par 10, 100… pour rendre le diviseur entier.\nExemple : 7,5 ÷ 0,5 = 75 ÷ 5 = 15',34],
  [7,'Périmètres et aires des polygones usuels','airepoly:2','Chaque polygone a sa formule d\'aire : rectangle L × l, triangle b × h ÷ 2, trapèze (B + b) × h ÷ 2.',38],
  [8,'Entiers et décimaux : addition, soustraction et multiplication','decops','Une estimation (arrondi) permet de vérifier si un résultat est vraisemblable.',42],
  ['E','Évaluation et soutien de l\'unité 2','eval','',46]]},
 {u:'3', s:1, items:[
  [9,'Unités de mesure de volume et de capacité (m³)','conv:vol','1 m³ = 1 000 dm³ ; 1 dm³ = 1 l. Dans le tableau des volumes : 3 chiffres par colonne.',50],
  [10,'Le cube et le parallélépipède : le volume','volume:1','Volume du pavé = L × l × h. Volume du cube = c × c × c.\nExemple : 5 × 4 × 3 = 60 cm³',54],
  [11,'Les fractions : addition, soustraction, multiplication et division','fracops','Pour additionner deux fractions, on les met au même dénominateur.\nExemple : 1/2 + 1/3 = 3/6 + 2/6 = 5/6',58],
  [12,'Organisation et traitement des données (1)','moyenne','Moyenne, effectif, fréquence : des outils pour résumer une série de données.',62],
  ['E','Évaluation et soutien de l\'unité 3','eval','',66],
  ['E','Évaluation et soutien du 1er semestre','evalS','',70]]},
 {u:'4', s:2, items:[
  [13,'La proportionnalité (1) : le capital et le taux d\'intérêt','interet','Intérêt annuel = capital × taux ÷ 100.\nExemple : 2 000 DH à 5 % : 100 DH par an',74],
  [14,'Les angles','angle:4','Deux angles complémentaires font 90°, deux angles supplémentaires font 180°.',78],
  [15,'Constructions géométriques (1)','triangles','Pour construire un triangle, on utilise la règle, l\'équerre et le compas.',82],
  [16,'La proportionnalité (2) : masse volumique et échelle','massevol','Masse volumique = masse ÷ volume. Échelle = distance sur le plan ÷ distance réelle.',86],
  ['E','Évaluation et soutien de l\'unité 4','eval','',90]]},
 {u:'5', s:2, items:[
  [17,'La puissance 2 et la puissance 3','puiss','n² = n × n et n³ = n × n × n.\nExemple : 4² = 16 ; 2³ = 8',94],
  [18,'La symétrie axiale','sym','La symétrie axiale conserve les longueurs, les angles et les aires.',96],
  [19,'Constructions géométriques (2)','formes:3','Pour construire un quadrilatère, on vérifie les côtés, les angles droits et les côtés parallèles.',98],
  [20,'Calcul du périmètre du cercle et de l\'aire du disque','cercle:3','P = 2 × r × 3,14 et A = r × r × 3,14.',100],
  [21,'Les nombres sexagésimaux : addition et soustraction','sexa','On calcule séparément les heures, les minutes et les secondes, puis on convertit : 60 s = 1 min, 60 min = 1 h.',102],
  [22,'Prisme droit et cylindre droit (1) : surface latérale et totale','airelat','Aire latérale du cylindre = 2 × r × 3,14 × h.',104],
  [23,'Prisme droit et cylindre droit (2) : volume','volume:2','Volume = aire de la base × hauteur.',106],
  [24,'Organisation et traitement des données (2)','graph:5','Un diagramme circulaire montre la part de chaque catégorie dans le tout.',108],
  ['E','Évaluation et soutien de l\'unité 5','eval','',110]]},
 {u:'6', s:2, items:[
  [25,'La division (2) : la division euclidienne','diveu','a = b × q + r avec r < b.\nExemple : 250 = 12 × 20 + 10',114],
  [26,'Prisme droit et cylindre droit : volume et capacité','volume:2','1 dm³ = 1 l. Un cylindre de 1 000 cm³ contient 1 litre.',116],
  [27,'La relation entre les angles des figures géométriques usuelles','angle:4','Somme des angles : 180° dans un triangle, 360° dans un quadrilatère.',118],
  [28,'Organisation et traitement des données (3)','moyenne','Une moyenne peut être un nombre décimal.',120],
  [29,'La division (3) : quotient décimal exact et quotient approché','quotapp','Quotient approché à 0,1 près par défaut : on garde un chiffre après la virgule sans arrondir.\nExemple : 10 ÷ 3 ≈ 3,3',122],
  [30,'Agrandissement et réduction, translation et glissement','agrand:2','Dans un agrandissement de coefficient k, les longueurs sont multipliées par k et les aires par k × k.',124],
  [31,'La proportionnalité (3) : le pourcentage et la vitesse moyenne','pctv','Pourcentage : part ÷ total × 100. Vitesse = distance ÷ durée.',126],
  [32,'Organisation et traitement des données (4)','tableau:6','On interprète un tableau pour comparer, calculer un total ou une moyenne.',128],
  ['E','Évaluation et soutien de l\'unité 6','eval','',130],
  ['E','Évaluation et soutien du 2e semestre','evalS','',134]]}
]}
];

const V4DATA=/*CATALOG*/null/*ENDCAT*/;
// Sommaire de Micro Maths CM1, Les Juniors, unité et numéro de leçon vérifiés.
// https://cdnc.heyzine.com/files/uploaded/v2/560fb8eb450e7b5ed73d547d8eacdbb5519acb2d.pdf#page=3
// Les pages couplées correspondent à une seule étape numérique du catalogue.
const mmPrintIndex={
  'cm1:0:0':['num:9999',12], 'cm1:0:1':['formes:3',16], 'cm1:0:5':['eval',28],
  'cm1:1:2':['multdiv',40,42], 'cm1:1:3':['frac:2',44], 'cm1:1:4':['eval',48],
  'cm1:2:0':['mulpose:5',52], 'cm1:2:1':['transl',56,58], 'cm1:2:2':['fraccmp:2',60,62],
  'cm1:2:3':['conv:mass3',64,66], 'cm1:2:4':['eval',68], 'cm1:2:5':['evalS',70]
};
function mmCompletePages(data){
  if(data.printIndex===1)return data;
  for(const l of data.books){
    if(l.id!=='cm1'||l.edition)continue;
    for(const u of l.units)for(const r of u.items){
      const entry=mmPrintIndex[r[5]];
      if(entry&&r[2]===entry[0]&&r[4]==null)r[4]=entry[1];
    }
  }
  data.printIndex=1;
  return data;
}
function mmPrintPages(l,it){
  if(!it.page)return [];
  const row=mmPrintIndex[it.key];
  return !l.edition&&row&&row[0]===it.gen&&row[1]===it.page?row.slice(1):[it.page];
}
// Dernière page de chaque manuel imprimé.
const mmLastPage={cp:160,ce1:176,ce2:125,cm1:143,cm2:137,'6e':137};
// Une leçon va de sa première page jusqu'à la page qui précède la leçon suivante.
function mmFindPage(l,rows,p){
  const starts=rows.flatMap(({it})=>mmPrintPages(l,it)),first=Math.min(...starts),last=Math.max(...starts,l.edition?0:mmLastPage[l.id]||0);
  const start=p>last?0:Math.max(0,...starts.filter(n=>n<=p));
  return {first,last,matches:rows.filter(({it})=>mmPrintPages(l,it).includes(start))};
}

// Les clés historiques sont fixées avant toute opération de classement.
const initialCatalog = LEVELS.map(l => ({...l, state:'visible',edition:'',units:l.units.map((u,j)=>({...u,
  id:l.id+'-u'+j,items:u.items.map((row,i)=>[...row.slice(0,4),row[4]||null,l.id+':'+j+':'+i])}))}));
const defaultFeatures={manual:true,parents:true,android:true,yanis:true,list:true,design:true,bounds:true};
const courseTypes = new Set(initialCatalog.flatMap(l=>l.units.flatMap(u=>u.items.map(row=>row[2]))));
const initialKeys = new Map(initialCatalog.flatMap(l=>l.units.flatMap(u=>u.items.map(r=>[r[5],l.id]))));
const coverValid = s=>!s || (typeof s==='string' && s.length<800000 && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(s));
function validateCatalog(data){
  const check=(test,msg)=>{if(!test)throw Error(msg)};
  const txt=(v,n=120)=>typeof v==='string' && v.trim().length && v.length<=n && !/[<>]/.test(v);
  check(data?.version===4 && Array.isArray(data.books) && data.books.length<=100,'Format de catalogue inconnu.');
  check(data.features && Object.keys(defaultFeatures).every(k=>typeof data.features[k]==='boolean'),'Options incomplètes.');
  const ids=new Set(),keys=new Set(),shorts=new Set(),uids=new Set();
  for(const l of data.books){
    const live=l.state==='visible';
    check(['visible','draft','hidden'].includes(l.state),'État inconnu.');
    check(typeof l.id==='string' && /^[a-z0-9]{1,10}$/.test(l.id) && !ids.has(l.id) && (initialCatalog.some(b=>b.id===l.id)||/^n[a-f0-9]{9}$/.test(l.id)),'Identifiant de niveau invalide ou en double.');
    ids.add(l.id);
    check(txt(l.name,60)&&txt(l.short,14)&&/^[A-Za-z0-9]+$/.test(l.short)&&!shorts.has(l.short.trim().toUpperCase())&&initialCatalog.every(x=>x.id!==l.id||x.short===l.short) && (!l.edition||txt(l.edition,60)),'Vérifiez le nom et l’abréviation unique, en lettres et chiffres. Les abréviations historiques sont fixes.');
    shorts.add(l.short.trim().toUpperCase());
    check(typeof l.color==='string'&&/^#[0-9a-f]{6}$/i.test(l.color) && coverValid(l.image),'Couleur ou couverture invalide.');
    check(!l.guide || typeof l.guide==='string'&&/^https:\/\/(?:micromathma\.com|micromath\.ma)\/guides\/[a-zA-Z0-9_-]+\.pdf$/.test(l.guide),'Utilisez un PDF du dossier guides de micromathma.com.');
    check(Array.isArray(l.units)&&(!live||l.units.length),'Ajoutez une unité avant affichage.');
    let fam=false; const names=new Set();
    for(const u of l.units){
      check(txt(u.u,60)&&!names.has(u.u.trim())&&[1,2].includes(u.s)&&/^[a-z0-9-]+$/.test(u.id)&&!uids.has(u.id),'Unité invalide ou en double.');
      names.add(u.u.trim());uids.add(u.id);
      check(Array.isArray(u.items)&&(!live||u.items.some(r=>!r[2].startsWith('eval'))),'Chaque unité visible doit avoir une leçon.');
      const titles=new Set();
      for(const row of u.items){
        const [n,t,g,r,p,key,a]=row;
        check((Number.isInteger(n)&&n>=0||txt(n,18))&&txt(t,200)&&!titles.has(t.trim().toLowerCase()),'Leçon sans titre ou titre en double dans une unité.');
        titles.add(t.trim().toLowerCase());
        check(courseTypes.has(g)&&typeof r==='string'&&(g.startsWith('eval')||!live||r.trim()),'Choisissez un exercice et rédigez la règle.');
        check(p===null || (Number.isInteger(p)&&p>0&&p<10000),'Saisissez une page valide ou laissez-la vide.');
        check(typeof key==='string'&&!keys.has(key)&&(initialKeys.get(key)===l.id||new RegExp('^'+l.id+':x[a-f0-9]{16}$').test(key)),'Identifiant de leçon invalide ou en double.');
        keys.add(key);
        if(a){check(!g.startsWith('eval')&&txt(a.question,500)&&txt(a.answer,900)&&(!a.help||txt(a.help,500))&&coverValid(a.image),'Activité incomplète. Vérifiez la phrase et la réponse.');fam=true}
        if(['multdiv','divis','diveu','partage'].includes(g)||/^(cmp|sub|add):/.test(g))fam=true;
      }
    }
    check(!live||fam,'Ajoutez une activité familiale à une leçon avant affichage.');
  }
  check(initialCatalog.every(l=>ids.has(l.id)) && [...initialKeys.keys()].every(k=>keys.has(k)),'Des références historiques sont absentes.');
  check(data.books.some(l=>l.state==='visible'),'Gardez au moins une année visible.');
  return data;
}
const currentCatalog=mmCompletePages(V4DATA?validateCatalog(V4DATA):{version:4,books:initialCatalog,features:{...defaultFeatures}});
const features=currentCatalog.features;
const unavailable=id=>currentCatalog.books.find(l=>l.id===id && l.state!=='visible');
const hiddenBook=id=>!!unavailable(id);
LEVELS.splice(0,LEVELS.length,...currentCatalog.books.filter(l=>l.state==='visible'));
