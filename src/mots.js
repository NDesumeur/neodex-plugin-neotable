// les mots à dessiner (français|anglais) et les phrases du téléphone dessiné : le même numéro pour tout le monde, chacun le lit dans sa langue
const L = t => t.trim().split(/\s*\n\s*|\s*;\s*/).map(x => x.split('|'));
export const MOTS = L(`
chat|cat;chien|dog;éléphant|elephant;girafe|giraffe;serpent|snake;tortue|turtle;lapin|rabbit;escargot|snail;papillon|butterfly;araignée|spider;abeille|bee;pingouin|penguin;hibou|owl;requin|shark;baleine|whale;pieuvre|octopus;crabe|crab;crocodile|crocodile;canard|duck;coq|rooster
cochon|pig;mouton|sheep;vache|cow;cheval|horse;souris|mouse;hérisson|hedgehog;écureuil|squirrel;renard|fox;ours|bear;lion|lion;singe|monkey;chauve-souris|bat;dauphin|dolphin;grenouille|frog;fourmi|ant;coccinelle|ladybug;dinosaure|dinosaur;dragon|dragon;licorne|unicorn;méduse|jellyfish
soleil|sun;lune|moon;étoile|star;nuage|cloud;arc-en-ciel|rainbow;pluie|rain;neige|snow;éclair|lightning;tornade|tornado;volcan|volcano;montagne|mountain;île|island;désert|desert;forêt|forest;cascade|waterfall;rivière|river;plage|beach;grotte|cave;arbre|tree;fleur|flower
cactus|cactus;champignon|mushroom;feuille|leaf;sapin|fir tree;palmier|palm tree;tournesol|sunflower;herbe|grass;feu|fire;vague|wave;planète|planet;pomme|apple;banane|banana;fraise|strawberry;cerise|cherry;ananas|pineapple;citron|lemon;raisin|grapes;pastèque|watermelon;poire|pear;carotte|carrot
tomate|tomato;maïs|corn;citrouille|pumpkin;oignon|onion;pain|bread;fromage|cheese;œuf|egg;pizza|pizza;hamburger|burger;frites|fries;glace|ice cream;gâteau|cake;croissant|croissant;bonbon|candy;chocolat|chocolate;sucette|lollipop;crêpe|pancake;saucisse|sausage;sushi|sushi;spaghetti|spaghetti
maison|house;château|castle;église|church;phare|lighthouse;moulin|windmill;pont|bridge;tente|tent;igloo|igloo;école|school;hôpital|hospital;prison|prison;ferme|farm;gratte-ciel|skyscraper;tour Eiffel|Eiffel Tower;pyramide|pyramid;cabane|hut;puits|well;échelle|ladder;escalier|stairs;porte|door
fenêtre|window;clé|key;cadenas|padlock;lit|bed;chaise|chair;table|table;canapé|sofa;lampe|lamp;bougie|candle;horloge|clock;miroir|mirror;baignoire|bathtub;douche|shower;toilettes|toilet;télévision|television;ordinateur|computer;téléphone|phone;manette|controller;casque|headphones;appareil photo|camera
livre|book;crayon|pencil;ciseaux|scissors;règle|ruler;gomme|eraser;cartable|schoolbag;lettre|letter;cadeau|gift;ballon|ball;parapluie|umbrella;lunettes|glasses;chapeau|hat;chaussure|shoe;chaussette|sock;pantalon|trousers;robe|dress;cravate|tie;gant|glove;écharpe|scarf;bague|ring
couronne|crown;montre|watch;sac à dos|backpack;valise|suitcase;fourchette|fork;couteau|knife;cuillère|spoon;assiette|plate;verre|glass;bouteille|bottle;poêle|frying pan;théière|teapot;balai|broom;marteau|hammer;scie|saw;tournevis|screwdriver;hache|axe;pelle|shovel;aimant|magnet;ampoule|light bulb
voiture|car;camion|truck;bus|bus;vélo|bicycle;moto|motorcycle;train|train;avion|plane;hélicoptère|helicopter;bateau|boat;sous-marin|submarine;fusée|rocket;montgolfière|hot air balloon;tracteur|tractor;ambulance|ambulance;trottinette|scooter;skateboard|skateboard;parachute|parachute;ancre|anchor;feu rouge|traffic light;soucoupe volante|flying saucer
guitare|guitar;piano|piano;tambour|drum;trompette|trumpet;violon|violin;flûte|flute;micro|microphone;note de musique|music note;football|football;basket|basketball;tennis|tennis;ski|skiing;boxe|boxing;natation|swimming;pêche|fishing;golf|golf;médaille|medal;coupe|trophy;dé|dice;échecs|chess
œil|eye;nez|nose;bouche|mouth;oreille|ear;main|hand;pied|foot;dent|tooth;cœur|heart;cerveau|brain;squelette|skeleton;moustache|mustache;barbe|beard;fantôme|ghost;vampire|vampire;sorcière|witch;zombie|zombie;robot|robot;pirate|pirate;chevalier|knight;princesse|princess
roi|king;ninja|ninja;sirène|mermaid;extraterrestre|alien;ange|angel;clown|clown;pompier|firefighter;policier|police officer;médecin|doctor;cuisinier|chef;astronaute|astronaut;magicien|magician;bébé|baby;père Noël|Santa Claus;bonhomme de neige|snowman;épouvantail|scarecrow;momie|mummy;cow-boy|cowboy;voleur|thief;danseuse|dancer
dormir|sleep;manger|eat;courir|run;sauter|jump;pleurer|cry;rire|laugh;lire|read;danser|dance;nager|swim;voler|fly;épée|sword;bouclier|shield;arc|bow;canon|cannon;bombe|bomb;trésor|treasure;carte au trésor|treasure map;potion|potion;baguette magique|magic wand;tapis volant|flying carpet
toile d’araignée|spider web;nid|nest;niche|doghouse;aquarium|aquarium;cage|cage;os|bone;plume|feather;coquillage|seashell;corail|coral;château de sable|sandcastle;feu de camp|campfire;barbecue|barbecue;pique-nique|picnic;balançoire|swing;toboggan|slide;manège|carousel;grande roue|Ferris wheel;cirque|circus;cinéma|cinema;feu d’artifice|fireworks
aimer|love;froid|cold;chaud|hot;nuit|night;ombre|shadow;bulle|bubble;poubelle|trash can;boîte aux lettres|mailbox;drapeau|flag;panneau|sign;panier|basket;poussette|stroller;tétine|pacifier;pansement|bandage;seringue|syringe;thermomètre|thermometer;béquille|crutch;fauteuil roulant|wheelchair;loupe|magnifying glass;boussole|compass
`);
export const PHRASES = L(`
Un chat qui conduit un bus|A cat driving a bus
Un pingouin perdu dans le désert|A penguin lost in the desert
Une pizza qui a peur du four|A pizza afraid of the oven
Un éléphant sur un vélo|An elephant on a bicycle
Un robot amoureux d’une machine à laver|A robot in love with a washing machine
Un dragon qui souffle ses bougies|A dragon blowing out its candles
Une vache sur la lune|A cow on the moon
Un fantôme qui a peur du noir|A ghost afraid of the dark
Un requin chez le dentiste|A shark at the dentist
Un pirate qui a le mal de mer|A seasick pirate
Une girafe dans un ascenseur|A giraffe in an elevator
Un vampire à la plage|A vampire at the beach
Une souris qui chasse un chat|A mouse chasing a cat
Un bonhomme de neige en vacances|A snowman on holiday
Un escargot qui gagne une course|A snail winning a race
Un ours qui fait la sieste dans un hamac|A bear napping in a hammock
Une grand-mère en skateboard|A grandma on a skateboard
Un cactus qui veut un câlin|A cactus that wants a hug
Un extraterrestre qui fait ses courses|An alien doing the shopping
Une licorne coincée dans une porte|A unicorn stuck in a door
Un chien qui promène son maître|A dog walking its owner
Un mouton chez le coiffeur|A sheep at the hairdresser
Une carotte qui poursuit un lapin|A carrot chasing a rabbit
Un hibou qui n’arrive pas à dormir|An owl that cannot sleep
Un poulpe qui joue de la batterie|An octopus playing the drums
Un chevalier contre une fourmi géante|A knight against a giant ant
Une banane détective|A detective banana
Un singe qui répare une voiture|A monkey fixing a car
Une sorcière en panne de balai|A witch with a broken broom
Un poisson qui apprend à voler|A fish learning to fly
Un cochon dans un ballon|A pig in a hot air balloon
Le père Noël coincé dans la cheminée|Santa Claus stuck in the chimney
Une momie qui se déroule|A mummy coming undone
Un canard à la tête d’une armée|A duck leading an army
Un dinosaure au supermarché|A dinosaur at the supermarket
Un crabe qui coupe les cheveux|A crab cutting hair
Un volcan qui crache des bonbons|A volcano spitting candy
Une fusée tirée par des chevaux|A rocket pulled by horses
Un ninja qui se cache très mal|A ninja hiding very badly
Un roi qui a perdu son château|A king who lost his castle
`);
