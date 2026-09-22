const MENU = [
  {
    "id": 1,
    "name": "Ancorada",
    "translation": "Frango com catupiry",
    "ingredients": "Molho de tomate, muçarela, frango grelhado, catupiry, parmesão ralado e orégano.",
    "category": "carne",
    "meats": [
      "frango"
    ]
  },
  {
    "id": 2,
    "name": "Andando na prancha",
    "translation": "Strogonoff de carne",
    "ingredients": "Molho de tomate, muçarela, strogonoff de carne, batata palha e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 3,
    "name": "Arcabuz",
    "translation": "Pepperoni com provolone",
    "ingredients": "Molho de tomate, muçarela, salame pepperoni, provolone e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 4,
    "name": "Águas misteriosas",
    "translation": "Espinafre",
    "ingredients": "Molho de tomate, muçarela, espinafre, tomate italiano, temper cheese de ervas finas e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 5,
    "name": "Anne Bonny",
    "translation": "Cebola caramelizada",
    "ingredients": "Molho de tomate, muçarela, cebola caramelizada e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 6,
    "name": "Armar canhões",
    "translation": "Filé com cheddar e cebola",
    "ingredients": "Molho de tomate, muçarela, iscas de filé grelhadas, cebola caramelizada, cheddar e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 7,
    "name": "Baía dos Náufragos",
    "translation": "Queijo coalho com batata frita",
    "ingredients": "Molho de tomate, muçarela, queijo coalho, batata frita, requeijão pasta de alho, catupiry e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 8,
    "name": "Bandeira Pirata",
    "translation": "Filé com gorgonzola",
    "ingredients": "Molho de tomate, muçarela, filé, gorgonzola e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 9,
    "name": "Barba Negra",
    "translation": "Bacon",
    "ingredients": "Molho de tomate, muçarela e tiras de bacon assado.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 10,
    "name": "Barbossa",
    "translation": "Palmito com quatro queijos",
    "ingredients": "Molho de tomate, muçarela, palmito, parmesão, provolone, catupiry e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 11,
    "name": "Basca",
    "translation": "Bacon com tomate e catupiry",
    "ingredients": "Molho de tomate, muçarela, bacon picado, tomate picado, catupiry, salsinha e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 12,
    "name": "Baú da morte",
    "translation": "Linguiça italiana com alho poró",
    "ingredients": "Molho de tomate, muçarela, linguiça italiana, alho poró, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 13,
    "name": "Baú do tesouro",
    "translation": "Gorgonzola com cebola caramelizada",
    "ingredients": "Molho de tomate, muçarela, gorgonzola, cebola caramelizada e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 14,
    "name": "Baú recheado",
    "translation": "Pepperoni completa",
    "ingredients": "Molho de tomate, muçarela, pepperoni, cebola, tomate picado, provolone, parmesão e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 15,
    "name": "Boca do inferno",
    "translation": "Calabresa apimentada",
    "ingredients": "Molho de tomate, muçarela, calabresa em lascas, cebola, tomate picado, ovo de codorna, molho de pimenta, pimenta em pó e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 16,
    "name": "Bombordo",
    "translation": "Alho poró com catupiry",
    "ingredients": "Molho de tomate, muçarela, alho poró, catupiry e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 17,
    "name": "Calabouço",
    "translation": "Aspargos",
    "ingredients": "Molho de tomate, muçarela, aspargos e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 18,
    "name": "Cálico Jack",
    "translation": "Filé acebolado com doritos",
    "ingredients": "Molho de tomate, muçarela, filé acebolado, provolone, parmesão, molho alho e óleo, doritos e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 19,
    "name": "Calypso",
    "translation": "Pepperoni picante com mel",
    "ingredients": "Molho de tomate, muçarela, pepperoni, calabresa picante, mel e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 20,
    "name": "Canibais",
    "translation": "Aspargos ao molho de filé",
    "ingredients": "Molho de tomate, muçarela, molho de filé, aspargos e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 21,
    "name": "Capitão Gancho",
    "translation": "Portuguesa",
    "ingredients": "Molho de tomate, muçarela, presunto, cebola, azeitonas verdes, ovos, tomate picado e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 22,
    "name": "Capitão Salazar",
    "translation": "Frango oriental",
    "ingredients": "Molho de tomate, muçarela, frango grelhado, catupiry, alho poró frito, orégano, gergelim tostado e molho tarê.",
    "category": "carne",
    "meats": [
      "frango"
    ]
  },
  {
    "id": 23,
    "name": "Capitão Storm",
    "translation": "Gorgonzola",
    "ingredients": "Molho de tomate, muçarela, gorgonzola e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 24,
    "name": "Caribe",
    "translation": "Lombo com abacaxi",
    "ingredients": "Molho de tomate, muçarela, lombo canadense, catupiry, abacaxi e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 25,
    "name": "Caverna da caveira",
    "translation": "Frango com ervilha e palmito",
    "ingredients": "Molho de tomate, muçarela, frango desfiado, ervilha, palmito, bacon picado e creme de leite.",
    "category": "carne",
    "meats": [
      "frango",
      "suino"
    ]
  },
  {
    "id": 26,
    "name": "Cheios de pulga",
    "translation": "Filé acebolado",
    "ingredients": "Molho de tomate, muçarela, filé acebolado e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 27,
    "name": "Comboio",
    "translation": "Ao pesto",
    "ingredients": "Molho de tomate, muçarela, molho pesto e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 28,
    "name": "Coração de Jones",
    "translation": "Coração de frango",
    "ingredients": "Molho de tomate, muçarela, coração de frango, farofa temperada e orégano.",
    "category": "carne",
    "meats": [
      "frango"
    ]
  },
  {
    "id": 29,
    "name": "Corais de fogo",
    "translation": "Camarão com catupiry",
    "ingredients": "Molho de tomate, muçarela, camarão, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "peixe"
    ]
  },
  {
    "id": 30,
    "name": "Davy Jones",
    "translation": "Filé ao funghi",
    "ingredients": "Molho de tomate, muçarela, iscas de filé grelhado ao molho funghi, orégano e borda recheada de cheddar.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 31,
    "name": "Dente de ouro",
    "translation": "Alho e óleo",
    "ingredients": "Molho de tomate, muçarela, alho e óleo, tempero verde, parmesão, alho granulado e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 32,
    "name": "Duque real",
    "translation": "Chester com abacaxi picante",
    "ingredients": "Molho de tomate, muçarela, chester, cream cheese, geleia de abacaxi com pimenta e orégano.",
    "category": "carne",
    "meats": [
      "frango"
    ]
  },
  {
    "id": 33,
    "name": "El Diablo",
    "translation": "Calabresa picante",
    "ingredients": "Molho de tomate, muçarela, calabresa fina picante, molho de pimenta e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 34,
    "name": "Esqueleto",
    "translation": "Vegetariana completa",
    "ingredients": "Molho de tomate, muçarela, brócolis, palmito, milho, catupiry e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 35,
    "name": "Estibordo",
    "translation": "Tomate seco",
    "ingredients": "Molho de tomate, muçarela, tomate seco, catupiry e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 36,
    "name": "Fuerte Ventura",
    "translation": "Filé ao alho e óleo",
    "ingredients": "Molho de tomate, muçarela, filé ao alho e óleo, alho granulado, tomate picado, orégano e tempero verde.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 37,
    "name": "Galeão",
    "translation": "Champignon",
    "ingredients": "Molho de tomate, muçarela, champignon e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 38,
    "name": "Guardião do baú",
    "translation": "Brócolis com catupiry",
    "ingredients": "Molho de tomate, muçarela, brócolis, catupiry e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 39,
    "name": "Holandês voador",
    "translation": "Lombo com catupiry",
    "ingredients": "Molho de tomate, muçarela, lombo canadense e catupiry.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 40,
    "name": "Jack Sparrow",
    "translation": "Filé com batata frita",
    "ingredients": "Molho de tomate, muçarela, filé, batata frita, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 41,
    "name": "Krakatoa",
    "translation": "Bacon com milho e cheddar",
    "ingredients": "Molho de tomate, muçarela, bacon picado, milho, cheddar e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 42,
    "name": "Kraken",
    "translation": "Costela acebolada",
    "ingredients": "Molho de tomate, muçarela, costela assada, cebola e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 43,
    "name": "Mafiosa",
    "translation": "Calabresa com brócolis e pimentão",
    "ingredients": "Molho de tomate, muçarela, brócolis, calabresa em lascas, pimentão, cebola, pimenta em pó e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 44,
    "name": "Mapa do tesouro",
    "translation": "Calabresa com batata palha",
    "ingredients": "Molho de tomate, muçarela, calabresa em lascas, orégano e batata palha.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 45,
    "name": "Marquês",
    "translation": "Palmito",
    "ingredients": "Molho de tomate, muçarela, palmito e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 46,
    "name": "Marquesa",
    "translation": "Calabresa com milho",
    "ingredients": "Molho de tomate, muçarela, calabresa em lascas, milho, tomate picado, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 47,
    "name": "Martinique",
    "translation": "Milho com catupiry",
    "ingredients": "Molho de tomate, muçarela, milho, catupiry e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 48,
    "name": "Moedas de bronze",
    "translation": "Calabresa",
    "ingredients": "Molho de tomate, muçarela, calabresa e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 49,
    "name": "Monstro marinho",
    "translation": "Salmão com maracujá",
    "ingredients": "Molho de tomate, muçarela, salmão assado, cream cheese, molho de maracujá e orégano.",
    "category": "carne",
    "meats": [
      "peixe"
    ]
  },
  {
    "id": 50,
    "name": "Montserrat",
    "translation": "Camarão ao alho e óleo",
    "ingredients": "Molho de tomate, muçarela, camarão ao alho e óleo, cebola, pimentão, gotas de tabasco, salsa e orégano.",
    "category": "carne",
    "meats": [
      "peixe"
    ]
  },
  {
    "id": 51,
    "name": "Náufrago",
    "translation": "Frango com cheddar e batata",
    "ingredients": "Molho de tomate, muçarela, frango desfiado, batata frita, cheddar, temper cheese de ervas finas e orégano.",
    "category": "carne",
    "meats": [
      "frango"
    ]
  },
  {
    "id": 52,
    "name": "Olho de vidro",
    "translation": "Cebola na manteiga",
    "ingredients": "Molho de tomate, muçarela, cebola na manteiga e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 53,
    "name": "Papadoro",
    "translation": "Bacon ao alho e óleo",
    "ingredients": "Molho de tomate, muçarela, bacon picado, tomate picado, alho e óleo, salsa e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 54,
    "name": "Parola",
    "translation": "Palmito, champignon e aspargos",
    "ingredients": "Molho de tomate, muçarela, palmito, champignon, aspargos e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 55,
    "name": "Perna de pau",
    "translation": "Gorgonzola com pera",
    "ingredients": "Molho de tomate, muçarela, molho gorgonzola, pera e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 56,
    "name": "Piratas do Caribe",
    "translation": "Salmão com mirtilo",
    "ingredients": "Molho de tomate, muçarela, salmão assado, cream cheese, geleia de mirtilo, gergelim e orégano.",
    "category": "carne",
    "meats": [
      "peixe"
    ]
  },
  {
    "id": 57,
    "name": "Pizza do Navio",
    "translation": "Marguerita gourmet",
    "ingredients": "Molho de tomate, muçarela, borda de catupiry, queijo coalho, molho pesto, manjericão, tomate cereja e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 58,
    "name": "Pizza do Porto",
    "translation": "Brie com figo",
    "ingredients": "Creme de leite, muçarela, queijo brie, figo, geleia de mirtilo e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 59,
    "name": "Port Royale",
    "translation": "Linguiça com batata e ovos",
    "ingredients": "Molho de tomate, muçarela, linguiça italiana, batata frita, ovos, temper cheese de ervas finas e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 60,
    "name": "Porto dos piratas",
    "translation": "Brie com maçã e nozes",
    "ingredients": "Muçarela, creme de leite, lascas de maçã, queijo brie, damasco picado, geleia de damasco, nozes, mel e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 61,
    "name": "Possuído vs Sinistro",
    "translation": "Presunto com muçarela",
    "ingredients": "Molho de tomate, muçarela, presunto e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 62,
    "name": "Puerto cabello",
    "translation": "Carbonara",
    "ingredients": "Molho de tomate, creme de leite, ovos, parmesão, bacon, salsa e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 63,
    "name": "Pulguentos",
    "translation": "Filé com pimentão",
    "ingredients": "Molho de tomate, muçarela, filé, pimentão e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 64,
    "name": "Quatro caravelas",
    "translation": "Quatro queijos",
    "ingredients": "Molho de tomate, muçarela, parmesão, provolone, catupiry e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 65,
    "name": "San Martin",
    "translation": "Costela ao mel e mostarda",
    "ingredients": "Molho de tomate, muçarela, iscas de costela ao molho de mostarda e mel e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 66,
    "name": "Serpente marinha",
    "translation": "Salmão com tomate",
    "ingredients": "Molho de tomate, muçarela, salmão assado, tomate italiano picado, tempero verde, parmesão e orégano.",
    "category": "carne",
    "meats": [
      "peixe"
    ]
  },
  {
    "id": 67,
    "name": "Sete mares",
    "translation": "Sete queijos",
    "ingredients": "Molho de tomate, muçarela, parmesão, provolone, gorgonzola, catupiry, temper cheese de ervas finas e cheddar.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 68,
    "name": "Medalhão Pirata",
    "translation": "Calabresa com cebola roxa e azeitona",
    "ingredients": "Molho de tomate, muçarela, calabresa, cebola roxa, azeitonas e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 69,
    "name": "Terra a vista",
    "translation": "Filé com queijo coalho",
    "ingredients": "Molho de tomate, muçarela, filé, queijo coalho, tomilho e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 70,
    "name": "Tesouro pirata",
    "translation": "Filé",
    "ingredients": "Molho de tomate, muçarela, filé e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 71,
    "name": "Timão dourado",
    "translation": "Muçarela",
    "ingredients": "Molho de tomate, muçarela e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 72,
    "name": "Tortuga",
    "translation": "Frango com catupiry",
    "ingredients": "Molho de tomate, muçarela, frango desfiado, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "frango"
    ]
  },
  {
    "id": 73,
    "name": "Timoneiro",
    "translation": "Frango com milho e ovos",
    "ingredients": "Molho de tomate, muçarela, frango desfiado, milho, catupiry, ovos e orégano.",
    "category": "carne",
    "meats": [
      "frango"
    ]
  },
  {
    "id": 74,
    "name": "Tubarões me mordam",
    "translation": "Atum",
    "ingredients": "Molho de tomate, muçarela, atum, cebola roxa, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "peixe"
    ]
  },
  {
    "id": 75,
    "name": "Vento nas velas",
    "translation": "Milho com champignon",
    "ingredients": "Molho de tomate, muçarela, milho e champignon refogados na manteiga, catupiry e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 76,
    "name": "Meduza do mar",
    "translation": "Marguerita",
    "ingredients": "Molho de tomate, muçarela, tomate cereja, manjericão e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 77,
    "name": "Mais uma garrafa de rum",
    "translation": "Bacon com quatro queijos",
    "ingredients": "Molho de tomate, muçarela, bacon picado, parmesão, provolone, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 78,
    "name": "Pirata Nórdico",
    "translation": "Lombo com milho",
    "ingredients": "Molho de tomate, muçarela, lombo canadense, creme de leite, milho e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 79,
    "name": "Coração de Duqueza",
    "translation": "Coração de frango com milho",
    "ingredients": "Muçarela, molho de tomate, molho de coração, milho, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "frango"
    ]
  },
  {
    "id": 80,
    "name": "Código pirata",
    "translation": "Salame italiano",
    "ingredients": "Molho de tomate, muçarela, salame italiano, tomate, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 81,
    "name": "Skim Pirata",
    "translation": "Salmão oriental",
    "ingredients": "Cream cheese, salmão, alho poró frito, molho tarê, gergelim, tempero verde e orégano.",
    "category": "carne",
    "meats": [
      "peixe"
    ]
  },
  {
    "id": 82,
    "name": "Ilha do Codeiro",
    "translation": "Cordeiro ao barbecue",
    "ingredients": "Molho de tomate, muçarela, cordeiro, salsa, barbecue e orégano.",
    "category": "carne",
    "meats": [
      "ovino"
    ]
  },
  {
    "id": 83,
    "name": "Bucaneiros",
    "translation": "Bacon com brócolis",
    "ingredients": "Molho de tomate, muçarela, tiras de bacon, brócolis, catupiry e orégano.",
    "category": "carne",
    "meats": [
      "suino"
    ]
  },
  {
    "id": 84,
    "name": "Tentáculos",
    "translation": "Shimeji",
    "ingredients": "Molho de tomate, muçarela, shimeji salteado, salsa e orégano.",
    "category": "veg",
    "meats": []
  },
  {
    "id": 85,
    "name": "Costela do Corsário",
    "translation": "Costela ao barbecue",
    "ingredients": "Muçarela, costela, temper cheese, molho barbecue, crispe de cebola e orégano.",
    "category": "carne",
    "meats": [
      "bovino"
    ]
  },
  {
    "id": 86,
    "name": "A deriva",
    "translation": "Nutella com uva",
    "ingredients": "Ganache de leite condensado, uva, leite em pó e nutella.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 87,
    "name": "Areias brancas",
    "translation": "Chocolate branco com nozes e sorvete",
    "ingredients": "Ganache de leite condensado, leite em pó, chocolate branco, calda de caramelo, sorvete e nozes caramelizadas.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 88,
    "name": "Avançar marujos",
    "translation": "Chocolate preto com amendoim e licor",
    "ingredients": "Ganache preto, chocolate preto, amendoim, catuaba e amarula.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 89,
    "name": "Bala de garrucha",
    "translation": "Doce de leite com Bis e MM's (branco)",
    "ingredients": "Doce de leite, chocolate branco, bis e mm's.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 90,
    "name": "Bússola de ouro",
    "translation": "Cappuccino com chocolate branco",
    "ingredients": "Doce de leite, ganache de cappuccino, chocolate branco e gotas de chocolate.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 91,
    "name": "Black Jack",
    "translation": "Chocolate preto",
    "ingredients": "Ganache preto e chocolate preto granulado.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 92,
    "name": "Black Sam",
    "translation": "Beijinho com chocolate preto",
    "ingredients": "Ganache de beijinho, coco e chocolate preto.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 93,
    "name": "Brinco de pérola",
    "translation": "Salada de frutas com leite condensado",
    "ingredients": "Muçarela, ganache de leite condensado, pêssegos, figos, abacaxi, cereja e canela em pó.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 94,
    "name": "Camafeu",
    "translation": "Doce de leite com nozes",
    "ingredients": "Doce de leite, chocolate branco, nozes e leite condensado.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 95,
    "name": "Canhão",
    "translation": "Brigadeiro com morango",
    "ingredients": "Creme de brigadeiro, bombom ouro branco e morangos.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 96,
    "name": "Capitão Kid",
    "translation": "Beijinho com chocolate branco",
    "ingredients": "Ganache de beijinho, coco e chocolate branco.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 97,
    "name": "Caveira de prata",
    "translation": "Doce de leite com chocolate branco",
    "ingredients": "Doce de leite e chocolate branco.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 98,
    "name": "Cálico e Anne",
    "translation": "Romeu e Julieta",
    "ingredients": "Muçarela, leite condensado, chocolate branco e goiabada em tiras.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 99,
    "name": "Convés",
    "translation": "Chocolate preto com amarula",
    "ingredients": "Ganache preto, gotas de chocolate e licor amarula.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 100,
    "name": "Corsário",
    "translation": "Mousse de maracujá",
    "ingredients": "Mousse de maracujá, merengue e coulis de maracujá.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 101,
    "name": "Dos deuses",
    "translation": "Banana com doce de leite e coco",
    "ingredients": "Doce de leite, banana laminada, merengue, caramelo e coco queimado.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 102,
    "name": "Espada pirata",
    "translation": "Banana com chocolate branco",
    "ingredients": "Muçarela, ganache de leite condensado, banana picada e chocolate branco.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 103,
    "name": "Içar velas",
    "translation": "Doce de leite com Bis e MM's (preto)",
    "ingredients": "Doce de leite, chocolate preto, bis e mm's.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 104,
    "name": "Ilha do tesouro",
    "translation": "Frutas vermelhas com merengue",
    "ingredients": "Ganache de morango, geleia de frutas vermelhas, merengue e coulis de frutas vermelhas.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 105,
    "name": "Lágrimas de sereia",
    "translation": "Morango com chocolate branco",
    "ingredients": "Doce de leite, chocolate branco, morangos, creme de leite e flocos de arroz.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 106,
    "name": "Luneta do capitão",
    "translation": "Banana com chocolate preto",
    "ingredients": "Muçarela, ganache de leite condensado, banana picada e chocolate preto.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 107,
    "name": "Madagascar",
    "translation": "Abacaxi com canela",
    "ingredients": "Ganache de leite condensado, abacaxi, chocolate branco, creme de leite e canela em pó.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 108,
    "name": "Navio fantasma",
    "translation": "Banana com chocolate branco e canela",
    "ingredients": "Ganache de leite condensado, banana picada, chocolate branco, muçarela e canela em pó.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 109,
    "name": "Nozes do Mar",
    "translation": "Nozes com chantilly",
    "ingredients": "Massa doce, ganache de nozes, chantilly e nozes.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 110,
    "name": "Olhos de Ruby",
    "translation": "Morango com leite condensado",
    "ingredients": "Chocolate branco, leite condensado, morangos, leite em pó, creme de leite e muçarela.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 111,
    "name": "Pérola Negra",
    "translation": "Doce de leite com chocolate preto",
    "ingredients": "Doce de leite e chocolate preto.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 112,
    "name": "Pólvora",
    "translation": "Doce de leite com coco queimado",
    "ingredients": "Massa doce, doce de leite e coco queimado.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 113,
    "name": "Petit Gateau",
    "translation": "Petit gateau com ovomaltine",
    "ingredients": "Ganache preto, chocolate 50% cacau, ovomaltine, sorvete de creme e cobertura de chocolate.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 114,
    "name": "Relíquias de ouro",
    "translation": "Morango com Stikadinho",
    "ingredients": "Ganache de morango, chocolate preto, stikadinho e leite em pó.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 115,
    "name": "Rosa do Oceano",
    "translation": "Morango com brigadeiro branco",
    "ingredients": "Massa doce, leite condensado, chocolate branco forneável, ganache de morango e creme de brigadeiro.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 116,
    "name": "Rosa dos ventos",
    "translation": "Paçoca",
    "ingredients": "Ganache de leite condensado, paçoca de amendoim e amendoim.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 117,
    "name": "Tapa-olho",
    "translation": "Morango com merengue",
    "ingredients": "Ganache de leite condensado, morangos e merengue.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 118,
    "name": "Tesouro do Porto",
    "translation": "Doce de leite com chocolate branco em massa salgada",
    "ingredients": "Massa salgada, doce de leite, chocolate branco e muçarela.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 119,
    "name": "Tesouro perdido",
    "translation": "Morango com chocolate preto",
    "ingredients": "Doce de leite, chocolate preto, morangos e creme de leite.",
    "category": "doce",
    "meats": []
  },
  {
    "id": 120,
    "name": "Vingança da rainha",
    "translation": "Beijinho",
    "ingredients": "Beijinho tostado.",
    "category": "doce",
    "meats": []
  }
];
