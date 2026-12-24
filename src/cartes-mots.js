// Le mot interdit : mot:cinq mots interdits, en français|en anglais. L'intrus : le mot des joueurs/le mot de l'intrus. Le même numéro pour tout le monde, chacun lit dans sa langue.
const lit = t => t.trim().split(/\s*\n\s*|\s*;\s*/);
export const CARTES = lit(`
abeille:miel,ruche,piquer,jaune,insecte|bee:honey,hive,sting,yellow,insect
girafe:cou,long,Afrique,taches,animal|giraffe:neck,long,Africa,spots,animal
pingouin:glace,froid,banquise,oiseau,noir|penguin:ice,cold,Antarctica,bird,black
requin:mer,dents,poisson,aileron,dangereux|shark:sea,teeth,fish,fin,dangerous
escargot:coquille,lent,bave,jardin,salade|snail:shell,slow,slime,garden,salad
éléphant:trompe,gros,gris,Afrique,défenses|elephant:trunk,big,grey,Africa,tusks
araignée:toile,pattes,peur,insecte,huit|spider:web,legs,scared,insect,eight
kangourou:Australie,sauter,poche,bébé,boxe|kangaroo:Australia,jump,pouch,baby,boxing
vache:lait,pré,ferme,meuh,herbe|cow:milk,field,farm,moo,grass
hibou:nuit,oiseau,yeux,chouette,forêt|owl:night,bird,eyes,wise,forest
dinosaure:disparu,vieux,géant,fossile,météorite|dinosaur:extinct,old,giant,fossil,meteor
dragon:feu,ailes,château,cracher,légende|dragon:fire,wings,castle,breathe,legend
caméléon:couleur,changer,lézard,langue,cacher|chameleon:colour,change,lizard,tongue,hide
moustique:piquer,sang,été,bouton,insecte|mosquito:bite,blood,summer,itch,insect
mouton:laine,dormir,compter,berger,blanc|sheep:wool,sleep,count,shepherd,white
soleil:chaud,jaune,été,briller,ciel|sun:hot,yellow,summer,shine,sky
lune:nuit,ciel,pleine,fusée,croissant|moon:night,sky,full,rocket,crescent
arc-en-ciel:pluie,couleurs,soleil,sept,ciel|rainbow:rain,colours,sun,seven,sky
volcan:lave,éruption,montagne,feu,cratère|volcano:lava,eruption,mountain,fire,crater
désert:sable,chaud,dromadaire,oasis,sec|desert:sand,hot,camel,oasis,dry
plage:sable,mer,vacances,serviette,bronzer|beach:sand,sea,holiday,towel,tan
neige:hiver,blanc,froid,flocon,ski|snow:winter,white,cold,flake,ski
orage:éclair,tonnerre,pluie,foudre,ciel|storm:lightning,thunder,rain,wind,sky
forêt:arbres,bois,champignons,verte,promenade|forest:trees,wood,mushrooms,green,walk
étoile:ciel,nuit,filante,briller,espace|star:sky,night,shooting,shine,space
pizza:Italie,fromage,tomate,ronde,four|pizza:Italy,cheese,tomato,round,oven
chocolat:cacao,noir,tablette,lait,dessert|chocolate:cocoa,dark,bar,milk,dessert
fromage:lait,souris,trous,vache,chèvre|cheese:milk,mouse,holes,cow,goat
œuf:poule,coquille,jaune,Pâques,omelette|egg:hen,shell,yolk,Easter,omelette
glace:froid,boule,cornet,été,vanille|ice cream:cold,scoop,cone,summer,vanilla
crêpe:sucre,poêle,Bretagne,sauter,pâte|pancake:sugar,pan,syrup,flip,batter
banane:jaune,singe,peau,fruit,glisser|banana:yellow,monkey,peel,fruit,slip
citron:jaune,acide,jus,fruit,presser|lemon:yellow,sour,juice,fruit,squeeze
oignon:pleurer,éplucher,légume,couper,soupe|onion:cry,peel,vegetable,cut,soup
frites:pommes,terre,ketchup,huile,belge|fries:potato,ketchup,oil,burger,salt
hamburger:pain,viande,frites,steak,fast-food|burger:bun,meat,fries,beef,fast food
café:matin,tasse,noir,réveiller,boire|coffee:morning,cup,black,wake,drink
gâteau:anniversaire,bougies,sucre,four,dessert|cake:birthday,candles,sugar,oven,dessert
sushi:Japon,riz,poisson,cru,baguettes|sushi:Japan,rice,fish,raw,chopsticks
popcorn:cinéma,maïs,film,éclater,salé|popcorn:cinema,corn,film,pop,salty
parapluie:pluie,mouillé,ouvrir,eau,abriter|umbrella:rain,wet,open,water,shelter
lunettes:yeux,voir,nez,verres,soleil|glasses:eyes,see,nose,lenses,sun
miroir:reflet,regarder,verre,salle de bain,voir|mirror:reflection,look,glass,bathroom,see
horloge:heure,temps,aiguilles,montre,tic|clock:hour,time,hands,watch,tick
bougie:cire,flamme,allumer,anniversaire,souffler|candle:wax,flame,light,birthday,blow
aspirateur:poussière,ménage,sol,bruit,nettoyer|vacuum:dust,clean,floor,noise,carpet
frigo:froid,manger,cuisine,lait,garder|fridge:cold,food,kitchen,milk,keep
oreiller:dormir,tête,lit,plumes,nuit|pillow:sleep,head,bed,feathers,night
valise:voyage,vacances,vêtements,avion,roulettes|suitcase:travel,holiday,clothes,plane,wheels
clé:porte,ouvrir,serrure,voiture,fermer|key:door,open,lock,car,close
savon:laver,mains,mousse,douche,propre|soap:wash,hands,foam,shower,clean
brosse à dents:bouche,dentifrice,matin,frotter,dentiste|toothbrush:mouth,paste,morning,scrub,dentist
téléphone:appeler,sonner,portable,écran,parler|phone:call,ring,mobile,screen,talk
ordinateur:clavier,souris,écran,internet,jouer|computer:keyboard,mouse,screen,internet,play
télévision:écran,télécommande,regarder,salon,chaîne|television:screen,remote,watch,living room,channel
avion:voler,ciel,ailes,pilote,aéroport|plane:fly,sky,wings,pilot,airport
vélo:pédales,roues,casque,rouler,guidon|bike:pedals,wheels,helmet,ride,handlebars
fusée:espace,lune,décoller,astronaute,ciel|rocket:space,moon,launch,astronaut,sky
sous-marin:mer,eau,profond,périscope,plonger|submarine:sea,water,deep,periscope,dive
train:gare,rails,wagon,voyage,billet|train:station,rails,carriage,travel,ticket
montgolfière:ballon,air,ciel,panier,voler|hot-air balloon:basket,air,sky,flame,fly
trottinette:roues,rouler,électrique,pied,guidon|scooter:wheels,ride,electric,foot,handlebars
bateau:mer,eau,voile,capitaine,naviguer|boat:sea,water,sail,captain,float
pompier:feu,camion,rouge,échelle,éteindre|firefighter:fire,truck,red,ladder,hose
dentiste:dents,carie,bouche,mal,fauteuil|dentist:teeth,cavity,mouth,pain,chair
magicien:tour,lapin,chapeau,baguette,cartes|magician:trick,rabbit,hat,wand,cards
pirate:trésor,bateau,perroquet,jambe,mer|pirate:treasure,ship,parrot,leg,sea
astronaute:espace,fusée,lune,combinaison,étoiles|astronaut:space,rocket,moon,suit,stars
cuisinier:manger,restaurant,plat,toque,recette|chef:food,restaurant,dish,hat,recipe
coiffeur:cheveux,couper,ciseaux,salon,tête|hairdresser:hair,cut,scissors,salon,head
professeur:école,élèves,classe,tableau,leçon|teacher:school,pupils,class,board,lesson
vampire:sang,dents,nuit,ail,cercueil|vampire:blood,teeth,night,garlic,coffin
fantôme:drap,peur,hanter,mort,maison|ghost:sheet,scare,haunt,dead,house
sorcière:balai,chapeau,magie,potion,nez|witch:broom,hat,magic,potion,nose
momie:Égypte,bandes,pyramide,mort,pharaon|mummy:Egypt,bandages,pyramid,dead,pharaoh
robot:machine,métal,électronique,humain,boulons|robot:machine,metal,electronic,human,bolts
ninja:Japon,noir,étoile,discret,sabre|ninja:Japan,black,star,stealthy,sword
super-héros:cape,pouvoirs,sauver,masque,film|superhero:cape,powers,save,mask,film
princesse:château,prince,robe,couronne,reine|princess:castle,royal,dress,crown,queen
clown:cirque,nez,rouge,rire,maquillage|clown:circus,nose,red,laugh,makeup
football:ballon,but,équipe,gardien,stade|football:ball,goal,team,keeper,stadium
tennis:raquette,balle,filet,court,service|tennis:racket,ball,net,court,serve
judo:ceinture,kimono,tatami,combat,prise|judo:belt,kimono,mat,fight,throw
piscine:nager,eau,maillot,plonger,chlore|swimming pool:swim,water,suit,dive,chlorine
escalade:monter,mur,corde,montagne,grimper|climbing:up,wall,rope,mountain,climb
échecs:roi,plateau,pions,mat,stratégie|chess:king,board,pawns,mate,strategy
guitare:cordes,musique,gratter,instrument,rock|guitar:strings,music,strum,instrument,rock
piano:touches,noires,musique,doigts,instrument|piano:keys,black,music,fingers,instrument
batterie:baguettes,taper,bruit,musique,cymbales|drums:sticks,hit,noise,music,cymbals
cinéma:film,écran,popcorn,salle,ticket|cinema:film,screen,popcorn,seat,ticket
Noël:sapin,cadeaux,père,décembre,renne|Christmas:tree,presents,Santa,December,reindeer
Halloween:citrouille,bonbons,costume,octobre,peur|Halloween:pumpkin,candy,costume,October,scary
anniversaire:gâteau,bougies,cadeau,âge,fête|birthday:cake,candles,present,age,party
mariage:robe,bague,église,amour,épouser|wedding:dress,ring,church,love,marry
vacances:été,plage,travail,partir,repos|holiday:summer,beach,work,leave,rest
école:élèves,classe,apprendre,professeur,cartable|school:pupils,class,learn,teacher,bag
hôpital:malade,médecin,infirmière,opérer,lit|hospital:sick,doctor,nurse,operate,bed
bibliothèque:livres,lire,silence,étagère,emprunter|library:books,read,quiet,shelf,borrow
zoo:animaux,cages,lion,visiter,singe|zoo:animals,cages,lion,visit,monkey
tour Eiffel:Paris,France,fer,haute,monument|Eiffel Tower:Paris,France,iron,tall,monument
pyramide:Égypte,triangle,pharaon,désert,pierre|pyramid:Egypt,triangle,pharaoh,desert,stone
cauchemar:rêve,peur,dormir,nuit,monstre|nightmare:dream,scared,sleep,night,monster
rire:drôle,blague,humour,bouche,pleurer|laugh:funny,joke,humour,mouth,cry
ronfler:dormir,bruit,nez,nuit,bouche|snore:sleep,noise,nose,night,mouth
secret:dire,cacher,personne,chut,garder|secret:tell,hide,nobody,hush,keep
internet:web,ordinateur,site,wifi,réseau|internet:web,computer,site,wifi,network
selfie:photo,téléphone,visage,soi,sourire|selfie:photo,phone,face,yourself,smile
embouteillage:voitures,route,attendre,klaxon,bouchon|traffic jam:cars,road,wait,horn,stuck
tatouage:peau,encre,aiguille,dessin,bras|tattoo:skin,ink,needle,drawing,arm
moustache:poils,nez,barbe,lèvre,raser|moustache:hair,nose,beard,lip,shave
`).map(l => l.split('|').map(x => { const [m, L] = x.split(':'); return [m, L.split(',')]; }));
export const PAIRES = lit(`
chat/tigre|cat/tiger;chien/loup|dog/wolf;cheval/zèbre|horse/zebra;abeille/guêpe|bee/wasp;grenouille/crapaud|frog/toad;requin/dauphin|shark/dolphin;poule/canard|hen/duck;souris/hamster|mouse/hamster;papillon/coccinelle|butterfly/ladybug;aigle/hibou|eagle/owl
crocodile/serpent|crocodile/snake;mouton/chèvre|sheep/goat;ours/panda|bear/panda;lapin/écureuil|rabbit/squirrel;pieuvre/méduse|octopus/jellyfish;café/thé|coffee/tea;pomme/poire|apple/pear;orange/citron|orange/lemon;fraise/cerise|strawberry/cherry;pizza/tarte|pizza/pie
pâtes/riz|pasta/rice;beurre/fromage|butter/cheese;hamburger/sandwich|burger/sandwich;glace/yaourt|ice cream/yogurt;chocolat/caramel|chocolate/caramel;crêpe/gaufre|pancake/waffle;pain/croissant|bread/croissant;soupe/purée|soup/mashed potatoes;frites/chips|fries/crisps;miel/confiture|honey/jam
vélo/trottinette|bike/scooter;voiture/camion|car/truck;avion/hélicoptère|plane/helicopter;train/métro|train/subway;bateau/sous-marin|boat/submarine;bus/taxi|bus/taxi;fusée/satellite|rocket/satellite;moto/quad|motorbike/quad bike;route/chemin|road/path;pont/tunnel|bridge/tunnel
piscine/mer|swimming pool/sea;lac/rivière|lake/river;montagne/colline|mountain/hill;plage/désert|beach/desert;forêt/jardin|forest/garden;île/continent|island/continent;neige/pluie|snow/rain;soleil/lune|sun/moon;orage/tornade|storm/tornado;nuage/brouillard|cloud/fog
lit/canapé|bed/sofa;chaise/tabouret|chair/stool;table/bureau|table/desk;porte/fenêtre|door/window;lampe/bougie|lamp/candle;couteau/ciseaux|knife/scissors;fourchette/cuillère|fork/spoon;assiette/bol|plate/bowl;douche/bain|shower/bath;savon/shampoing|soap/shampoo
serviette/couverture|towel/blanket;oreiller/peluche|pillow/teddy bear;miroir/photo|mirror/photo;montre/horloge|watch/clock;sac/valise|bag/suitcase;chaussures/chaussettes|shoes/socks;bonnet/casquette|beanie/cap;écharpe/cravate|scarf/tie;gants/moufles|gloves/mittens;manteau/pull|coat/sweater
livre/journal|book/newspaper;crayon/pinceau|pencil/paintbrush;gomme/correcteur|eraser/correction fluid;téléphone/tablette|phone/tablet;télévision/cinéma|television/cinema;guitare/violon|guitar/violin;piano/batterie|piano/drums;chanteur/danseur|singer/dancer;concert/théâtre|concert/theatre;musée/château|museum/castle
football/rugby|football/rugby;tennis/ping-pong|tennis/table tennis;basket/handball|basketball/handball;ski/patinage|skiing/skating;judo/boxe|judo/boxing;échecs/dames|chess/draughts;cartes/dés|cards/dice;médecin/infirmier|doctor/nurse;policier/pompier|police officer/firefighter;cuisinier/serveur|cook/waiter
professeur/directeur|teacher/headteacher;boulanger/pâtissier|baker/pastry chef;roi/président|king/president;pirate/voleur|pirate/thief;vampire/loup-garou|vampire/werewolf;fantôme/zombie|ghost/zombie;sorcière/fée|witch/fairy;robot/extraterrestre|robot/alien;ninja/samouraï|ninja/samurai;chevalier/soldat|knight/soldier
Noël/anniversaire|Christmas/birthday;Halloween/carnaval|Halloween/carnival;mariage/baptême|wedding/christening;vacances/week-end|holiday/weekend;école/université|school/university;hôpital/pharmacie|hospital/pharmacy;restaurant/cantine|restaurant/canteen;hôtel/camping|hotel/campsite;rêve/cauchemar|dream/nightmare;rire/sourire|laugh/smile
`).map(l => l.split('|').map(x => x.split('/')));
