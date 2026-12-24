# NeoTable

37 jeux de société en pixel art, contre l’ordinateur ou entre amis.

*English version: [README.en.md](README.en.md)*

## Les jeux

- **Stratégie** : Échecs, Dames, Puissance 4, Reversi, Gomoku, Go, Hex, Moulin, Awalé, Dames chinoises, Bousculade, Bataille navale, Couloirs, Shogi, Conquête
- **Dés et parcours** : Backgammon, Petits chevaux, Serpents et échelles, Yams, Dix mille, Dés menteurs, Le Grand Quartier, Dominos, Paires
- **Cartes** : Réussite, Président, Dame de pique, Belote, Huit américain, Menteur, Rami, Tarot, Poker (avec des jetons pour de faux)
- **Ambiance**, entre amis seulement : Dessine et devine, Téléphone dessiné, Le mot interdit, L’intrus

Chaque jeu a sa table et son paysage.

## Jouer entre amis

- **Un seul salon pour tous les jeux.** Ouvre-le, donne le code, ou invite depuis la page Amis de NeoDex. Jusqu’à 8 personnes.
- L’hôte choisit le jeu, les autres peuvent en proposer un. Le score de la soirée reste affiché.
- L’ordinateur prend les places libres. S’il y a trop de monde, les autres regardent et jouent à la partie suivante.
- Si l’hôte part, la partie continue avec un autre hôte.

## Seul, ou sur le même PC

- Chaque jeu a ses adversaires, classés par Elo du débutant au plus fort. Ces Elo viennent de vraies parties jouées entre eux (`tools/test-elo.mjs`) : ils se comparent dans NeoTable, pas avec ceux d’un site d’échecs. Ton propre Elo monte et descend avec tes parties contre l’ordinateur.
- Entre amis, chacun peut proposer de recommencer, et la partie repart quand tout le monde est d’accord.
- À plusieurs devant le même écran, les mains sont cachées entre deux tours.
- Clique une pièce puis sa case, ou fais-la glisser. Les coups possibles s’affichent. Ctrl+Z annule un coup dans les jeux de stratégie, sauf la Bataille navale et Conquête.
- Ta partie contre l’ordinateur t’attend quand tu reviens.
- 28 succès et 2 records. Ta progression est synchronisée par NeoDex.

## Autorisations

- **Enregistrer ses données** : victoires, réglages, parties en cours
- **Lire ses fichiers** : les images et les sons livrés avec l’appli
- **Salons entre amis** : passe par le serveur de NeoDex, seulement quand tu ouvres ou rejoins un salon. Il transmet ton nom de joueur et les coups joués.

## Sources

- Paysages : [« Overworld - Grass Biome »](https://opengameart.org/content/overworld-grass-biome), Beast, CC0
- Animaux : [« Tiny Creatures »](https://opengameart.org/content/tiny-creatures), Clint Bellanger, CC0
- Cartes et croupier : [« Asset Pack Pixel Poker »](https://opengameart.org/content/asset-pack-pixel-poker), Chasersgaming, CC0
- Pièces d’échecs, animaux de Bousculade et navires : repris des anciens jeux de NeoDex. Le reste est dessiné par l’appli.
- Sons : « Wood and Metal Sound Effects Volume 2 » et Kenney RPG Sounds ([OpenGameArt](https://opengameart.org)), CC0
- Police : Jersey 10, SIL Open Font License 1.1
- Musique de la vidéo : « Minstrel Guild », [Kevin MacLeod](https://incompetech.com), CC BY 4.0
