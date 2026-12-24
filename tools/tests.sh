#!/bin/sh
# tous les tests sans écran, en quatre paquets lancés en même temps : sh tools/tests.sh
cd "$(dirname "$0")/.."; for l in awale,bousculade,chinoises,dames,echecs,flotte,reversi,menteurs,menteur go,gomoku,hex,moulin,puissance4,backgammon,chevaux,couloirs echelles,yams,dixmille,dominos,paires,reussite,quartier,conquete president,damepique,belote,huit,poker,rami,tarot,shogi; do node tools/test-salon.mjs $l & done; node tools/test-dessin.mjs & wait
