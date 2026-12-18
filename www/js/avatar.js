// ===== Personagem desenhado em SVG (estilo cartoon, cabeça grande) =====
export const SKINS = ['#ffe0c7', '#f6c9a0', '#e8b07f', '#c98b5e', '#a26a42', '#7a4a2c', '#5a3520'];
export const HAIR_COLORS = ['#2b1a12', '#5a3418', '#8a5a2b', '#d9a441', '#f2d27a', '#b8441e', '#9aa0a8', '#f5f5f5', '#e85d9a', '#4a7bff', '#7a4dff', '#2bc46f'];
export const EYE_COLORS = ['#3b2414', '#6b4423', '#2a6b3c', '#2a5bab', '#6a6f78', '#111111'];
export const HAIRS = [
  { id: 'curto', name: 'Curto' }, { id: 'espetado', name: 'Espetado' }, { id: 'lateral', name: 'De lado' },
  { id: 'longo', name: 'Longo' }, { id: 'rabo', name: 'Rabo de cavalo' }, { id: 'coque', name: 'Coque' },
  { id: 'cacheado', name: 'Cacheado' }, { id: 'black', name: 'Black power' }, { id: 'moicano', name: 'Moicano' }, { id: 'anime', name: 'Anime' }, { id: 'franja', name: 'Franjinha' },
  { id: 'topete', name: 'Topete' }, { id: 'raspado', name: 'Raspadinho' }, { id: 'samurai', name: 'Samurai' }, { id: 'rasta', name: 'Dreads' },
  { id: 'ondulado', name: 'Ondulado' }, { id: 'chanel', name: 'Chanel' }, { id: 'chiquinhas', name: 'Chiquinhas' }, { id: 'tranca', name: 'Trança' },
  { id: 'careca', name: 'Careca' },
];

// Roupas e acessórios. slot: top | bottom | shoes | head | face | neck
// top: sleeve short|long|none, kind camiseta|camisa|moletom|terno|vestido|jaqueta|regata
export const BEARDS = [
  { id: null, name: 'Nenhuma' }, { id: 'bigode', name: 'Bigode' }, { id: 'bigodao', name: 'Bigodão' }, { id: 'fino', name: 'Bigode fino' },
  { id: 'cavanhaque', name: 'Cavanhaque' }, { id: 'barbicha', name: 'Barbicha' }, { id: 'curta', name: 'Barba curta' },
  { id: 'cheia', name: 'Barba cheia' }, { id: 'lenhador', name: 'Barba de lenhador' }, { id: 'costeletas', name: 'Costeletas' },
];
export const CLOTHES = [
  // Partes de cima
  { id: 't_branca', slot: 'top', name: 'Camiseta Branca', kind: 'camiseta', sleeve: 'short', c: '#f4f4f4', cost: 0, style: 0 },
  { id: 't_azul', slot: 'top', name: 'Camiseta Azul', kind: 'camiseta', sleeve: 'short', c: '#4da3ff', cost: 40, style: 1 },
  { id: 't_listrada', slot: 'top', name: 'Camiseta Listrada', kind: 'camiseta', sleeve: 'short', c: '#ff6b6b', c2: '#ffffff', stripes: true, cost: 90, style: 2 },
  { id: 't_regata', slot: 'top', name: 'Regata Esportiva', kind: 'regata', sleeve: 'none', c: '#2bc46f', cost: 70, style: 1 },
  { id: 't_moletom', slot: 'top', name: 'Moletom Roxo', kind: 'moletom', sleeve: 'long', c: '#8f6bff', cost: 250, style: 4 },
  { id: 't_xadrez', slot: 'top', name: 'Camisa Xadrez', kind: 'camisa', sleeve: 'long', c: '#c0392b', c2: '#2c3e50', stripes: true, cost: 400, style: 5 },
  { id: 't_social', slot: 'top', name: 'Camisa Social', kind: 'camisa', sleeve: 'long', c: '#e8f1ff', cost: 900, style: 8 },
  { id: 't_jaqueta', slot: 'top', name: 'Jaqueta de Couro', kind: 'jaqueta', sleeve: 'long', c: '#2a2a2a', c2: '#f4f4f4', cost: 3500, style: 14 },
  { id: 't_vestido', slot: 'top', name: 'Vestido Floral', kind: 'vestido', sleeve: 'short', c: '#ff8fb8', cost: 1800, style: 12 },
  { id: 't_terno', slot: 'top', name: 'Terno Executivo', kind: 'terno', sleeve: 'long', c: '#2c3e66', c2: '#ffffff', tie: '#c0392b', cost: 12000, style: 30 },
  { id: 't_gala', slot: 'top', name: 'Vestido de Gala', kind: 'vestido', sleeve: 'none', c: '#b0124a', cost: 45000, style: 60, shine: true },
  { id: 't_smoking', slot: 'top', name: 'Smoking de Grife', kind: 'terno', sleeve: 'long', c: '#111111', c2: '#ffffff', tie: '#111111', bow: true, cost: 90000, style: 90 },
  { id: 't_dourado', slot: 'top', name: 'Blazer Dourado', kind: 'terno', sleeve: 'long', c: '#d4a017', c2: '#fff3c4', tie: '#6b3d00', cost: 1.5e6, style: 300, shine: true },
  { id: 't_diamante', slot: 'top', name: 'Vestido de Diamantes', kind: 'vestido', sleeve: 'none', c: '#bfefff', cost: 8e6, style: 800, shine: true },
  // Partes de baixo
  { id: 'b_jeans', slot: 'bottom', name: 'Calça Jeans', kind: 'calca', c: '#3b5998', cost: 0, style: 0 },
  { id: 'b_short', slot: 'bottom', name: 'Bermuda', kind: 'short', c: '#c9a46b', cost: 50, style: 1 },
  { id: 'b_moletom', slot: 'bottom', name: 'Calça de Moletom', kind: 'calca', c: '#555b6e', cost: 120, style: 2 },
  { id: 'b_saia', slot: 'bottom', name: 'Saia Rodada', kind: 'saia', c: '#ffc93c', cost: 300, style: 4 },
  { id: 'b_social', slot: 'bottom', name: 'Calça Social', kind: 'calca', c: '#2b2b38', cost: 800, style: 8 },
  { id: 'b_branca', slot: 'bottom', name: 'Calça Branca de Linho', kind: 'calca', c: '#f1ece2', cost: 6000, style: 20 },
  { id: 'b_saiacouro', slot: 'bottom', name: 'Saia de Couro', kind: 'saia', c: '#1d1d1d', cost: 9000, style: 24 },
  // Calçados
  { id: 's_tenis', slot: 'shoes', name: 'Tênis Simples', c: '#ffffff', cost: 0, style: 0 },
  { id: 's_chinelo', slot: 'shoes', name: 'Chinelo', c: '#2bc46f', cost: 20, style: 0 },
  { id: 's_botas', slot: 'shoes', name: 'Botas', c: '#6b3d1e', cost: 500, style: 4 },
  { id: 's_social', slot: 'shoes', name: 'Sapato Social', c: '#1a1a1a', cost: 1500, style: 8 },
  { id: 's_salto', slot: 'shoes', name: 'Salto Alto Vermelho', c: '#d0103a', cost: 4000, style: 14 },
  { id: 's_ouro', slot: 'shoes', name: 'Tênis de Ouro', c: '#ffc93c', cost: 300000, style: 120, shine: true },
  // Cabeça
  { id: 'h_bone', slot: 'head', name: 'Boné', kind: 'bone', c: '#ff5d73', cost: 60, style: 1 },
  { id: 'h_gorro', slot: 'head', name: 'Gorro', kind: 'gorro', c: '#4da3ff', cost: 90, style: 2 },
  { id: 'h_laco', slot: 'head', name: 'Laço', kind: 'laco', c: '#ff5d9a', cost: 80, style: 2 },
  { id: 'h_chapeu', slot: 'head', name: 'Chapéu Panamá', kind: 'chapeu', c: '#efe0b9', cost: 2500, style: 12 },
  { id: 'h_cartola', slot: 'head', name: 'Cartola', kind: 'cartola', c: '#151515', cost: 20000, style: 35 },
  { id: 'h_tiara', slot: 'head', name: 'Tiara de Brilhantes', kind: 'tiara', c: '#cfe9ff', cost: 250000, style: 100, shine: true },
  { id: 'h_coroa', slot: 'head', name: 'Coroa de Ouro', kind: 'coroa', c: '#ffc93c', cost: 5e7, style: 1500, shine: true },
  // Rosto
  { id: 'f_oculos', slot: 'face', name: 'Óculos de Grau', kind: 'grau', c: '#222222', cost: 150, style: 2 },
  { id: 'f_sol', slot: 'face', name: 'Óculos de Sol', kind: 'sol', c: '#111111', cost: 400, style: 5 },
  { id: 'f_grife', slot: 'face', name: 'Óculos de Grife', kind: 'sol', c: '#7a2bff', cost: 15000, style: 25 },
  { id: 'f_barba', slot: 'face', name: 'Barba Bem Feita', kind: 'barba', c: null, cost: 100, style: 2 },
  // Pescoço
  { id: 'n_corrente', slot: 'neck', name: 'Correntinha', kind: 'corrente', c: '#c0c0c0', cost: 300, style: 3 },
  { id: 'n_colar', slot: 'neck', name: 'Colar de Pérolas', kind: 'perolas', c: '#fffaf0', cost: 7000, style: 18 },
  { id: 'n_ouro', slot: 'neck', name: 'Cordão de Ouro', kind: 'corrente', c: '#ffc93c', cost: 60000, style: 50, shine: true },
  { id: 'n_diamante', slot: 'neck', name: 'Colar de Diamante', kind: 'pingente', c: '#bfefff', cost: 2e6, style: 400, shine: true },
  // ---- Mais roupas comuns ----
  { id: 't_preta', slot: 'top', name: 'Camiseta Preta', kind: 'camiseta', sleeve: 'short', c: '#262626', cost: 40, style: 1 },
  { id: 't_amarela', slot: 'top', name: 'Camiseta Amarela', kind: 'camiseta', sleeve: 'short', c: '#ffd23c', cost: 40, style: 1 },
  { id: 't_rosa', slot: 'top', name: 'Camiseta Rosa', kind: 'camiseta', sleeve: 'short', c: '#ff8fbf', cost: 40, style: 1 },
  { id: 't_futebol', slot: 'top', name: 'Camisa de Futebol', kind: 'camiseta', sleeve: 'short', c: '#ffd23c', c2: '#2bc46f', stripes: true, cost: 150, style: 3 },
  { id: 't_polo', slot: 'top', name: 'Camisa Polo', kind: 'camisa', sleeve: 'short', c: '#2bc46f', cost: 180, style: 3 },
  { id: 't_moletomcinza', slot: 'top', name: 'Moletom Cinza', kind: 'moletom', sleeve: 'long', c: '#9aa0a8', cost: 220, style: 3 },
  { id: 't_moletomverm', slot: 'top', name: 'Moletom Vermelho', kind: 'moletom', sleeve: 'long', c: '#e8384f', cost: 220, style: 3 },
  { id: 't_jeans', slot: 'top', name: 'Jaqueta Jeans', kind: 'jaqueta', sleeve: 'long', c: '#4a74b8', c2: '#ffffff', cost: 900, style: 8 },
  { id: 't_vestidoazul', slot: 'top', name: 'Vestido Azul', kind: 'vestido', sleeve: 'short', c: '#4da3ff', cost: 1200, style: 10 },
  { id: 't_vestidoverde', slot: 'top', name: 'Vestido Verde', kind: 'vestido', sleeve: 'none', c: '#2bc46f', cost: 1500, style: 11 },
  { id: 't_ternocinza', slot: 'top', name: 'Terno Cinza', kind: 'terno', sleeve: 'long', c: '#7d8594', c2: '#ffffff', tie: '#2c3e66', cost: 9000, style: 26 },
  { id: 't_ternobranco', slot: 'top', name: 'Terno Branco', kind: 'terno', sleeve: 'long', c: '#f4f1ea', c2: '#ffffff', tie: '#d4a017', cost: 25000, style: 40 },
  { id: 'b_jeanspreto', slot: 'bottom', name: 'Jeans Preto', kind: 'calca', c: '#2a2a33', cost: 80, style: 2 },
  { id: 'b_cargo', slot: 'bottom', name: 'Calça Cargo', kind: 'calca', c: '#6b7a4b', cost: 150, style: 3 },
  { id: 'b_saiajeans', slot: 'bottom', name: 'Saia Jeans', kind: 'saia', c: '#4a74b8', cost: 120, style: 3 },
  { id: 'b_saiarosa', slot: 'bottom', name: 'Saia Rosa', kind: 'saia', c: '#ff8fbf', cost: 150, style: 3 },
  { id: 'b_shortpreto', slot: 'bottom', name: 'Short Preto', kind: 'short', c: '#262626', cost: 60, style: 1 },
  { id: 's_vermelho', slot: 'shoes', name: 'Tênis Vermelho', c: '#e8384f', cost: 150, style: 2 },
  { id: 's_preto', slot: 'shoes', name: 'Tênis Preto', c: '#262626', cost: 150, style: 2 },
  { id: 's_neon', slot: 'shoes', name: 'Tênis de Corrida Neon', c: '#b6ff3c', cost: 600, style: 5 },
  { id: 's_sapatilha', slot: 'shoes', name: 'Sapatilha', c: '#ffb3cf', cost: 250, style: 3 },
  { id: 'h_bonepreto', slot: 'head', name: 'Boné Preto', kind: 'bone', c: '#262626', cost: 60, style: 1 },
  { id: 'h_cowboy', slot: 'head', name: 'Chapéu de Cowboy', kind: 'cowboy', c: '#8a5a2b', cost: 1200, style: 8 },
  { id: 'f_redondo', slot: 'face', name: 'Óculos Redondo', kind: 'grau', c: '#b8860b', cost: 300, style: 3 },
  { id: 'f_coracao', slot: 'face', name: 'Óculos de Coração', kind: 'coracao', c: '#ff4f8f', cost: 500, style: 5 },
  { id: 'f_bigode', slot: 'face', name: 'Bigodão', kind: 'bigode', c: null, cost: 100, style: 2 },
  { id: 'n_cachecol', slot: 'neck', name: 'Cachecol', kind: 'cachecol', c: '#e8384f', cost: 200, style: 3 },
  { id: 'n_gravata', slot: 'neck', name: 'Gravata Borboleta', kind: 'borboleta', c: '#b0124a', cost: 400, style: 4 },
  // ---- Luxo ----
  { id: 't_seda', slot: 'top', name: 'Terno de Seda Italiana', kind: 'terno', sleeve: 'long', c: '#5a1a4a', c2: '#fff3fb', tie: '#ffc93c', cost: 400000, style: 160, shine: true },
  { id: 't_altacostura', slot: 'top', name: 'Vestido de Alta-Costura', kind: 'vestido', sleeve: 'none', c: '#111111', cost: 600000, style: 200, shine: true },
  { id: 'b_couro', slot: 'bottom', name: 'Calça de Couro de Grife', kind: 'calca', c: '#1a1a1a', cost: 120000, style: 60 },
  { id: 's_diamante', slot: 'shoes', name: 'Sapato de Diamante', c: '#d6f6ff', cost: 3e7, style: 900, shine: true },
  { id: 'f_ouro', slot: 'face', name: 'Óculos de Ouro', kind: 'sol', c: '#c99a00', cost: 900000, style: 260 },
  // ---- Costas ----
  { id: 'k_mochila', slot: 'back', name: 'Mochila', kind: 'mochila', c: '#4da3ff', cost: 120, style: 2 },
  { id: 'k_violao', slot: 'back', name: 'Violão nas Costas', kind: 'violao', c: '#c27a3a', cost: 900, style: 6 },
  { id: 'k_prancha', slot: 'back', name: 'Prancha de Surfe', kind: 'prancha', c: '#ff8a3c', cost: 1500, style: 8 },
  { id: 'k_capavermelha', slot: 'back', name: 'Capa de Herói', kind: 'capa', c: '#e8263f', cost: 3000, style: 12 },
  { id: 'k_capapreta', slot: 'back', name: 'Capa Sombria', kind: 'capa', c: '#1d1030', c2: '#b0124a', cost: 6000, style: 16 },
  { id: 'k_espada', slot: 'back', name: 'Espada nas Costas', kind: 'espada', c: '#cfd6e0', cost: 4000, style: 14 },
  { id: 'k_katana', slot: 'back', name: 'Katana', kind: 'katana', c: '#e9eef5', cost: 8000, style: 20 },
  { id: 'k_asasanjo', slot: 'back', name: 'Asas de Anjo', kind: 'asas', c: '#ffffff', cost: 15000, style: 30 },
  { id: 'k_asasmorcego', slot: 'back', name: 'Asas de Morcego', kind: 'morcego', c: '#3a1d4a', cost: 15000, style: 30 },
  { id: 'k_asasfada', slot: 'back', name: 'Asas de Fada', kind: 'fada', c: '#9be7ff', cost: 20000, style: 34 },
  { id: 'k_rabo', slot: 'back', name: 'Rabo de Dinossauro', kind: 'rabo', c: '#5bc85b', cost: 5000, style: 12 },
  { id: 'k_jetpack', slot: 'back', name: 'Mochila a Jato', kind: 'jetpack', c: '#9aa0a8', cost: 250000, style: 120 },
  { id: 'k_capareal', slot: 'back', name: 'Manto Real', kind: 'capa', c: '#7a1fbf', c2: '#ffc93c', cost: 2e7, style: 700, shine: true },
  // ---- Fantasias (peças) ----
  { id: 't_ninja', slot: 'top', name: 'Roupa de Ninja', kind: 'ninja', sleeve: 'long', c: '#25253a', c2: '#e8384f', cost: 2500, style: 14, fant: 1 },
  { id: 'b_ninja', slot: 'bottom', name: 'Calça de Ninja', kind: 'calca', c: '#25253a', cost: 800, style: 4, fant: 1 },
  { id: 'h_bandana', slot: 'head', name: 'Faixa Ninja', kind: 'faixa', c: '#9aa0a8', cost: 600, style: 4, fant: 1 },
  { id: 'f_mascninja', slot: 'face', name: 'Máscara Ninja', kind: 'mascninja', c: '#25253a', cost: 600, style: 4, fant: 1 },
  { id: 't_samurai', slot: 'top', name: 'Kimono de Samurai', kind: 'kimono', sleeve: 'long', c: '#2c3e66', c2: '#e8384f', cost: 6000, style: 22, fant: 1 },
  { id: 'b_hakama', slot: 'bottom', name: 'Hakama', kind: 'largo', c: '#1d1d2a', cost: 2500, style: 8, fant: 1 },
  { id: 't_colegial', slot: 'top', name: 'Uniforme Escolar de Anime', kind: 'marinheiro', sleeve: 'short', c: '#ffffff', c2: '#2c3e8a', tie: '#e8384f', cost: 1800, style: 12, fant: 1 },
  { id: 'b_pregas', slot: 'bottom', name: 'Saia de Pregas Azul', kind: 'saia', c: '#2c3e8a', cost: 500, style: 4, fant: 1 },
  { id: 't_heroi', slot: 'top', name: 'Uniforme de Super-Herói', kind: 'heroi', sleeve: 'long', c: '#2a6bff', c2: '#ffd23c', cost: 5000, style: 20, fant: 1 },
  { id: 'b_heroi', slot: 'bottom', name: 'Calça de Herói', kind: 'calca', c: '#2a6bff', cost: 1500, style: 5, fant: 1 },
  { id: 'f_mascara', slot: 'face', name: 'Máscara de Herói', kind: 'mascara', c: '#e8263f', cost: 1000, style: 5, fant: 1 },
  { id: 't_pirata', slot: 'top', name: 'Roupa de Pirata', kind: 'pirata', sleeve: 'long', c: '#f4efe2', c2: '#7a3a1a', cost: 3000, style: 14, fant: 1 },
  { id: 'h_tricornio', slot: 'head', name: 'Chapéu de Pirata', kind: 'tricornio', c: '#1d1d1d', cost: 1800, style: 8, fant: 1 },
  { id: 'f_tapaolho', slot: 'face', name: 'Tapa-olho', kind: 'tapaolho', c: '#111', cost: 300, style: 3, fant: 1 },
  { id: 't_astronauta', slot: 'top', name: 'Traje de Astronauta', kind: 'astronauta', sleeve: 'long', c: '#f2f4f8', c2: '#ff8a3c', cost: 40000, style: 45, fant: 1 },
  { id: 'b_astronauta', slot: 'bottom', name: 'Calça Espacial', kind: 'calca', c: '#e6e9f0', cost: 10000, style: 15, fant: 1 },
  { id: 'h_capacete', slot: 'head', name: 'Capacete Espacial', kind: 'capacete', c: '#bfe6ff', cost: 25000, style: 30, fant: 1 },
  { id: 't_princesa', slot: 'top', name: 'Vestido de Princesa', kind: 'princesa', sleeve: 'short', c: '#ff9ccf', c2: '#ffd23c', cost: 12000, style: 35, fant: 1 },
  { id: 't_cavaleiro', slot: 'top', name: 'Armadura de Cavaleiro', kind: 'armadura', sleeve: 'long', c: '#b8c0cc', c2: '#e8384f', cost: 30000, style: 40, fant: 1 },
  { id: 'b_armadura', slot: 'bottom', name: 'Pernas de Armadura', kind: 'calca', c: '#9aa3b0', cost: 10000, style: 12, fant: 1 },
  { id: 'h_elmo', slot: 'head', name: 'Elmo de Cavaleiro', kind: 'elmo', c: '#b8c0cc', cost: 15000, style: 20, fant: 1 },
  { id: 't_mago', slot: 'top', name: 'Túnica de Mago', kind: 'mago', sleeve: 'long', c: '#3b2a8f', c2: '#ffd23c', cost: 8000, style: 28, fant: 1 },
  { id: 'h_mago', slot: 'head', name: 'Chapéu de Mago', kind: 'magochapeu', c: '#3b2a8f', c2: '#ffd23c', cost: 4000, style: 14, fant: 1 },
  { id: 't_vampiro', slot: 'top', name: 'Traje de Vampiro', kind: 'terno', sleeve: 'long', c: '#141018', c2: '#b0124a', tie: '#b0124a', bow: true, cost: 7000, style: 24, fant: 1 },
  { id: 't_robo', slot: 'top', name: 'Corpo de Robô', kind: 'robo', sleeve: 'long', c: '#9aa3b0', c2: '#4dd2ff', cost: 20000, style: 34, fant: 1 },
  { id: 'b_robo', slot: 'bottom', name: 'Pernas de Robô', kind: 'calca', c: '#7d8594', cost: 8000, style: 10, fant: 1 },
  { id: 'h_antena', slot: 'head', name: 'Antena de Robô', kind: 'antena', c: '#ff5d73', cost: 3000, style: 6, fant: 1 },
  { id: 't_dino', slot: 'top', name: 'Macacão de Dinossauro', kind: 'dino', sleeve: 'long', c: '#5bc85b', c2: '#d8f5b0', cost: 4000, style: 16, fant: 1 },
  { id: 'b_dino', slot: 'bottom', name: 'Pernas de Dinossauro', kind: 'calca', c: '#5bc85b', cost: 1500, style: 4, fant: 1 },
  { id: 'h_dino', slot: 'head', name: 'Capuz de Dinossauro', kind: 'dinocapuz', c: '#5bc85b', cost: 2500, style: 8, fant: 1 },
  { id: 't_anjo', slot: 'top', name: 'Túnica de Anjo', kind: 'vestido', sleeve: 'none', c: '#ffffff', cost: 5000, style: 18, fant: 1 },
  { id: 'h_aureola', slot: 'head', name: 'Auréola', kind: 'aureola', c: '#ffd23c', cost: 8000, style: 20, fant: 1 },
  { id: 'h_chifres', slot: 'head', name: 'Chifrinhos', kind: 'chifres', c: '#e8263f', cost: 3000, style: 10, fant: 1 },
  { id: 't_diabinho', slot: 'top', name: 'Roupa de Diabinho', kind: 'camiseta', sleeve: 'long', c: '#c81d3a', cost: 3000, style: 10, fant: 1 },
  { id: 't_palhaco', slot: 'top', name: 'Roupa de Palhaço', kind: 'palhaco', sleeve: 'long', c: '#ffd23c', c2: '#e8384f', cost: 2500, style: 12, fant: 1 },
  { id: 'f_nariz', slot: 'face', name: 'Nariz de Palhaço', kind: 'nariz', c: '#e8263f', cost: 100, style: 2, fant: 1 },
  { id: 'h_gato', slot: 'head', name: 'Orelhas de Gatinho', kind: 'gato', c: '#2a2a2a', cost: 500, style: 5, fant: 1 },
  { id: 'h_coelho', slot: 'head', name: 'Orelhas de Coelho', kind: 'coelho', c: '#ffffff', cost: 500, style: 5, fant: 1 },
  { id: 'h_viking', slot: 'head', name: 'Capacete Viking', kind: 'viking', c: '#9aa3b0', cost: 6000, style: 16, fant: 1 },
];
// Fantasias completas (vestem tudo de uma vez)
export const SETS = [
  { id: 'ninja', name: 'Ninja', icon: '🥷', pieces: { top: 't_ninja', bottom: 'b_ninja', head: 'h_bandana', face: 'f_mascninja', back: 'k_katana', shoes: 's_preto' } },
  { id: 'samurai', name: 'Samurai', icon: '⚔️', pieces: { top: 't_samurai', bottom: 'b_hakama', back: 'k_katana', head: null, face: null } },
  { id: 'colegial', name: 'Estudante de Anime', icon: '🎒', pieces: { top: 't_colegial', bottom: 'b_pregas', back: 'k_mochila', shoes: 's_social' } },
  { id: 'heroi', name: 'Super-Herói', icon: '🦸', pieces: { top: 't_heroi', bottom: 'b_heroi', face: 'f_mascara', back: 'k_capavermelha', shoes: 's_vermelho', head: null } },
  { id: 'pirata', name: 'Pirata', icon: '🏴‍☠️', pieces: { top: 't_pirata', bottom: 'b_jeanspreto', head: 'h_tricornio', face: 'f_tapaolho', shoes: 's_botas', back: 'k_espada' } },
  { id: 'astronauta', name: 'Astronauta', icon: '👩‍🚀', pieces: { top: 't_astronauta', bottom: 'b_astronauta', head: 'h_capacete', back: 'k_jetpack', face: null } },
  { id: 'princesa', name: 'Princesa', icon: '👸', pieces: { top: 't_princesa', head: 'h_tiara', shoes: 's_sapatilha', neck: 'n_colar', back: null } },
  { id: 'cavaleiro', name: 'Cavaleiro', icon: '🛡️', pieces: { top: 't_cavaleiro', bottom: 'b_armadura', head: 'h_elmo', back: 'k_espada', shoes: 's_botas' } },
  { id: 'mago', name: 'Mago', icon: '🧙', pieces: { top: 't_mago', head: 'h_mago', back: null, face: null } },
  { id: 'vampiro', name: 'Vampiro', icon: '🧛', pieces: { top: 't_vampiro', bottom: 'b_social', back: 'k_capapreta', shoes: 's_social', head: null } },
  { id: 'robo', name: 'Robô', icon: '🤖', pieces: { top: 't_robo', bottom: 'b_robo', head: 'h_antena', face: null, back: null } },
  { id: 'dino', name: 'Dinossauro', icon: '🦖', pieces: { top: 't_dino', bottom: 'b_dino', head: 'h_dino', back: 'k_rabo', face: null } },
  { id: 'anjo', name: 'Anjo', icon: '😇', pieces: { top: 't_anjo', head: 'h_aureola', back: 'k_asasanjo', shoes: 's_sapatilha' } },
  { id: 'diabinho', name: 'Diabinho', icon: '😈', pieces: { top: 't_diabinho', bottom: 'b_jeanspreto', head: 'h_chifres', back: 'k_asasmorcego' } },
  { id: 'palhaco', name: 'Palhaço', icon: '🤡', pieces: { top: 't_palhaco', bottom: 'b_moletom', face: 'f_nariz', shoes: 's_vermelho', head: null } },
  { id: 'viking', name: 'Viking', icon: '🪓', pieces: { top: 't_jaqueta', bottom: 'b_cargo', head: 'h_viking', face: 'f_barba', back: 'k_espada', shoes: 's_botas' } },
];
export const CLOTH = Object.fromEntries(CLOTHES.map((c) => [c.id, c]));
export const SLOTS = [
  { id: 'sets', name: 'Fantasias', icon: '🎭' },
  { id: 'top', name: 'Roupas', icon: '👕' }, { id: 'bottom', name: 'Calças e saias', icon: '👖' }, { id: 'shoes', name: 'Calçados', icon: '👟' },
  { id: 'head', name: 'Cabeça', icon: '🧢' }, { id: 'face', name: 'Rosto', icon: '🕶️' }, { id: 'back', name: 'Costas', icon: '🎒' }, { id: 'neck', name: 'Pescoço', icon: '📿' },
];

export function defaultLook(sex = 'm') {
  return {
    sex, skin: 1, hair: sex === 'f' ? 'longo' : 'curto', hairColor: 1, eyes: 0,
    top: 't_branca', bottom: 'b_jeans', shoes: 's_tenis', head: null, face: null, neck: null, back: null,
  };
}

const mix = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const ch = (s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t); return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1); };
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
};

function hairBack(id, c) {
  switch (id) {
    case 'longo': return `<path d="M46,92 C40,30 160,30 154,92 L162,190 C134,204 66,204 38,190 Z" fill="${c}"/>`;
    case 'rabo': return `<ellipse cx="156" cy="118" rx="15" ry="36" fill="${c}" transform="rotate(-18 156 118)"/><circle cx="149" cy="80" r="9" fill="${shade(c, 0.8)}"/>`;
    case 'coque': return `<circle cx="100" cy="38" r="22" fill="${c}"/>`;
    case 'black': return `<circle cx="100" cy="80" r="70" fill="${c}"/>`;
    case 'franja': return `<path d="M44,96 C38,34 162,34 156,96 L158,150 C140,158 120,150 120,150 L80,150 C80,150 60,158 42,150 Z" fill="${c}"/>`;
    case 'anime': return `<path d="M40,120 L30,90 L44,92 L36,60 L54,70 L58,40 L150,40 L146,70 L164,60 L156,92 L170,90 L160,120 Z" fill="${c}"/>`;
    case 'chiquinhas': return `<ellipse cx="34" cy="122" rx="15" ry="32" fill="${c}" transform="rotate(14 34 122)"/><ellipse cx="166" cy="122" rx="15" ry="32" fill="${c}" transform="rotate(-14 166 122)"/><circle cx="46" cy="92" r="6" fill="#ff5d9a"/><circle cx="154" cy="92" r="6" fill="#ff5d9a"/>`;
    case 'tranca': return [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${150 + i * 2}" cy="${112 + i * 18}" rx="${12 - i}" ry="11" fill="${i % 2 ? shade(c, 0.85) : c}"/>`).join('') + `<circle cx="162" cy="222" r="5" fill="#ff5d9a"/>`;
    case 'rasta': return [44, 56, 68, 132, 144, 156].map((x, i) => `<rect x="${x - 6}" y="70" width="12" height="${110 + (i % 3) * 14}" rx="6" fill="${i % 2 ? shade(c, 0.85) : c}"/>`).join('');
    case 'ondulado': return `<path d="M46,92 C40,30 160,30 154,92 Q166,120 154,146 Q166,172 150,196 Q100,210 50,196 Q34,172 46,146 Q34,120 46,92 Z" fill="${c}"/>`;
    case 'chanel': return `<path d="M44,96 C38,34 162,34 156,96 L158,140 Q150,150 138,142 L62,142 Q50,150 42,140 Z" fill="${c}"/>`;
    case 'samurai': return `<circle cx="100" cy="36" r="13" fill="${c}"/><rect x="92" y="44" width="16" height="6" rx="2" fill="#e8384f"/>`;
    case 'cacheado': return [[52, 70], [148, 70], [44, 100], [156, 100], [48, 128], [152, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="${c}"/>`).join('');
    default: return '';
  }
}
function hairFront(id, c) {
  const cap = `M47,98 C42,18 158,18 153,98 C146,72 120,62 100,64 C80,62 54,72 47,98 Z`;
  switch (id) {
    case 'curto': return `<path d="${cap}" fill="${c}"/>`;
    case 'espetado': return `<path d="M47,96 L46,58 L62,50 L68,30 L86,40 L100,22 L114,40 L132,30 L138,50 L154,58 L153,96 C146,72 120,64 100,66 C80,64 54,72 47,96 Z" fill="${c}"/>`;
    case 'lateral': return `<path d="M47,100 C40,16 160,14 153,96 C150,80 140,66 120,62 C110,76 80,84 56,82 C52,88 49,94 47,100 Z" fill="${c}"/>`;
    case 'longo': return `<path d="M47,104 C40,18 160,18 153,104 C148,80 132,64 110,62 C96,76 70,80 52,78 C50,86 48,94 47,104 Z" fill="${c}"/>`;
    case 'rabo': case 'coque': return `<path d="M47,96 C42,18 158,18 153,96 C146,70 120,58 100,58 C80,58 54,70 47,96 Z" fill="${c}"/>`;
    case 'cacheado': return `<path d="${cap}" fill="${c}"/>` + [[60, 52], [80, 42], [100, 38], [120, 42], [140, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${c}"/>`).join('');
    case 'black': return `<path d="M50,94 C48,60 152,60 150,94 C140,74 60,74 50,94 Z" fill="${c}"/>`;
    case 'franja': return `<path d="M47,100 C42,14 158,14 153,100 L153,84 L47,84 Z" fill="${c}"/><path d="M50,86 C50,60 150,60 150,86 L150,88 L50,88 Z" fill="${c}"/>`;
    case 'anime': return `<path d="M46,100 L38,72 L54,66 L50,40 L72,48 L78,22 L94,40 L104,12 L114,40 L132,24 L134,48 L156,40 L146,64 L162,72 L154,100 C146,76 124,66 100,74 C80,64 56,74 46,100 Z" fill="${c}"/>`;
    case 'topete': return `<path d="M47,96 C42,50 58,30 88,24 C118,16 152,26 152,48 C142,42 124,42 112,50 C136,46 156,66 153,96 C146,72 120,64 100,66 C80,64 54,72 47,96 Z" fill="${c}"/>`;
    case 'raspado': return `<path d="M48,92 C46,22 154,22 152,92 C146,64 54,64 48,92 Z" fill="${c}" opacity=".8"/>`;
    case 'samurai': return `<path d="M48,92 C46,24 154,24 152,92 C146,66 54,66 48,92 Z" fill="${c}"/>`;
    case 'rasta': return `<path d="M47,96 C42,18 158,18 153,96 C146,72 120,62 100,64 C80,62 54,72 47,96 Z" fill="${c}"/>` + [60, 76, 92, 108, 124, 140].map((x) => `<circle cx="${x}" cy="${54 + Math.abs(100 - x) / 5}" r="8" fill="${shade(c, 0.9)}"/>`).join('');
    case 'ondulado': return `<path d="M47,102 C40,16 160,16 153,102 C150,82 138,66 116,62 C106,74 88,80 70,78 C60,86 52,94 47,102 Z" fill="${c}"/>`;
    case 'chanel': return `<path d="M47,100 C42,16 158,16 153,100 C150,80 140,68 124,64 C112,76 80,80 58,78 C52,86 48,94 47,100 Z" fill="${c}"/>`;
    case 'chiquinhas': case 'tranca': return `<path d="M47,96 C42,18 158,18 153,96 C146,70 120,60 100,62 C80,60 54,70 47,96 Z" fill="${c}"/><path d="M100,48 L100,64" stroke="${shade(c, 0.75)}" stroke-width="3"/>`;
    case 'moicano': return `<path d="M86,70 C84,40 90,22 100,18 C110,22 116,40 114,70 C108,64 92,64 86,70 Z" fill="${c}"/>`;
    default: return '';
  }
}
function headwear(it) {
  if (!it) return '';
  const c = it.c;
  switch (it.kind) {
    case 'bone': return `<path d="M48,80 C48,36 152,36 152,80 Z" fill="${c}"/><path d="M48,80 L18,86 C20,78 34,74 52,74 Z" fill="${shade(c, 0.8)}"/><circle cx="100" cy="40" r="5" fill="${shade(c, 0.7)}"/>`;
    case 'gorro': return `<path d="M46,84 C44,30 156,30 154,84 Z" fill="${c}"/><rect x="42" y="76" width="116" height="16" rx="8" fill="${shade(c, 0.8)}"/><circle cx="100" cy="30" r="12" fill="#fff"/>`;
    case 'laco': return `<path d="M122,50 L104,40 L106,62 Z M122,50 L140,40 L138,62 Z" fill="${c}"/><circle cx="122" cy="51" r="6" fill="${shade(c, 0.8)}"/>`;
    case 'chapeu': return `<ellipse cx="100" cy="60" rx="78" ry="13" fill="${c}"/><path d="M62,60 C62,22 138,22 138,60 Z" fill="${c}"/><rect x="63" y="46" width="74" height="9" fill="#3a2a1a"/>`;
    case 'cartola': return `<ellipse cx="100" cy="56" rx="64" ry="11" fill="${c}"/><rect x="70" y="-6" width="60" height="62" rx="6" fill="${c}"/><rect x="70" y="38" width="60" height="9" fill="#b0124a"/>`;
    case 'tiara': return `<path d="M58,62 Q100,40 142,62" stroke="#d9e8f5" stroke-width="5" fill="none"/>${[70, 85, 100, 115, 130].map((x, i) => `<path d="M${x},${55 - (i === 2 ? 14 : 8)} l5,9 l-5,4 l-5,-4 Z" fill="${c}" stroke="#fff" stroke-width="1"/>`).join('')}`;
    case 'cowboy': return `<ellipse cx="100" cy="58" rx="80" ry="14" fill="${c}"/><path d="M28,56 Q40,40 60,52 M172,56 Q160,40 140,52" stroke="${c}" stroke-width="10" fill="none"/><path d="M62,58 C60,18 140,18 138,58 Z" fill="${c}"/><path d="M100,24 L100,46" stroke="${shade(c, 0.75)}" stroke-width="4"/><rect x="63" y="44" width="74" height="7" fill="#3a2a1a"/>`;
    case 'faixa': return `<path d="M48,70 Q100,52 152,70 L152,84 Q100,66 48,84 Z" fill="#2a2a33"/><rect x="88" y="62" width="24" height="16" rx="3" fill="${c}"/><path d="M93,70 h14" stroke="#555" stroke-width="2"/><path d="M152,74 l22,10 l-6,6 Z M152,78 l18,20 l-8,3 Z" fill="#2a2a33"/>`;
    case 'tricornio': return `<path d="M30,66 Q100,30 170,66 Q150,76 100,58 Q50,76 30,66 Z" fill="${c}"/><path d="M56,62 C56,20 144,20 144,62 Z" fill="${c}"/><circle cx="100" cy="44" r="7" fill="#fff"/><path d="M95,50 h10" stroke="#fff" stroke-width="3"/><path d="M30,66 Q100,30 170,66" stroke="#ffd23c" stroke-width="3" fill="none"/>`;
    case 'capacete': return `<circle cx="100" cy="96" r="70" fill="${c}" opacity=".28"/><circle cx="100" cy="96" r="70" fill="none" stroke="#f2f4f8" stroke-width="7"/><path d="M60,52 q20,-16 44,-14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/><rect x="60" y="160" width="80" height="12" rx="6" fill="#f2f4f8"/>`;
    case 'elmo': return `<path d="M44,110 C40,30 160,30 156,110 L156,150 L44,150 Z" fill="${c}" stroke="${shade(c, 0.7)}" stroke-width="3"/><rect x="60" y="92" width="80" height="12" rx="4" fill="#2a2a33"/><path d="M100,40 L100,150" stroke="${shade(c, 0.75)}" stroke-width="4"/>${[118, 128, 138].map((y) => `<path d="M70,${y} h60" stroke="${shade(c, 0.8)}" stroke-width="2"/>`).join('')}<path d="M100,40 C110,20 130,14 140,20 C126,24 116,32 108,44 Z" fill="#e8384f"/>`;
    case 'magochapeu': return `<ellipse cx="100" cy="58" rx="72" ry="13" fill="${c}"/><path d="M58,58 L118,-20 L142,58 Z" fill="${c}"/><path d="M118,-20 L128,-8" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M96,24 l3,6 l6,1 l-5,4 l1,6 l-5,-3 l-5,3 l1,-6 l-5,-4 l6,-1 Z" fill="${it.c2}"/><circle cx="120" cy="44" r="4" fill="${it.c2}"/>`;
    case 'antena': return `<path d="M100,46 L100,14" stroke="#7d8594" stroke-width="5"/><circle cx="100" cy="12" r="9" fill="${c}"/><rect x="40" y="94" width="14" height="22" rx="4" fill="#7d8594"/><rect x="146" y="94" width="14" height="22" rx="4" fill="#7d8594"/>`;
    case 'dinocapuz': return `<path d="M38,120 C30,30 170,30 162,120 L162,160 L148,160 C150,120 146,74 100,72 C54,74 50,120 52,160 L38,160 Z" fill="${c}"/>${[[70, 40], [100, 30], [130, 40]].map(([x, y]) => `<path d="M${x - 10},${y + 10} L${x},${y - 12} L${x + 10},${y + 10} Z" fill="#ffd23c"/>`).join('')}<circle cx="74" cy="60" r="7" fill="#fff"/><circle cx="126" cy="60" r="7" fill="#fff"/><circle cx="74" cy="60" r="3.5" fill="#222"/><circle cx="126" cy="60" r="3.5" fill="#222"/>`;
    case 'aureola': return `<ellipse cx="100" cy="28" rx="34" ry="9" fill="none" stroke="${c}" stroke-width="6"/><ellipse cx="100" cy="28" rx="34" ry="9" fill="none" stroke="#fff6b0" stroke-width="2"/>`;
    case 'chifres': return `<path d="M62,60 Q54,36 66,24 Q68,42 78,52 Z M138,60 Q146,36 134,24 Q132,42 122,52 Z" fill="${c}"/>`;
    case 'gato': return `<path d="M54,64 L58,26 L84,50 Z M146,64 L142,26 L116,50 Z" fill="${c}"/><path d="M60,56 L62,36 L76,50 Z M140,56 L138,36 L124,50 Z" fill="#ff9ccf"/>`;
    case 'coelho': return `<ellipse cx="80" cy="20" rx="12" ry="34" fill="${c}" stroke="#e6e6e6" stroke-width="2" transform="rotate(-10 80 20)"/><ellipse cx="120" cy="20" rx="12" ry="34" fill="${c}" stroke="#e6e6e6" stroke-width="2" transform="rotate(10 120 20)"/><ellipse cx="80" cy="22" rx="6" ry="24" fill="#ffc2dc" transform="rotate(-10 80 22)"/><ellipse cx="120" cy="22" rx="6" ry="24" fill="#ffc2dc" transform="rotate(10 120 22)"/>`;
    case 'viking': return `<path d="M46,84 C44,30 156,30 154,84 Z" fill="${c}" stroke="${shade(c, 0.7)}" stroke-width="3"/><rect x="44" y="76" width="112" height="12" rx="4" fill="#8a5a2b"/><path d="M48,64 C30,58 22,40 26,22 C34,38 44,44 56,48 Z M152,64 C170,58 178,40 174,22 C166,38 156,44 144,48 Z" fill="#f4efe2" stroke="#cfc6b0" stroke-width="2"/>`;
    case 'coroa': return `<path d="M60,62 L60,26 L78,44 L100,16 L122,44 L140,26 L140,62 Z" fill="${c}" stroke="#c98a00" stroke-width="3"/><circle cx="100" cy="46" r="6" fill="#ff3b6b"/><circle cx="76" cy="52" r="4" fill="#4da3ff"/><circle cx="124" cy="52" r="4" fill="#2bc46f"/>`;
  }
  return '';
}
function faceAcc(it, skin) {
  if (!it) return '';
  switch (it.kind) {
    case 'grau': return `<g fill="none" stroke="${it.c}" stroke-width="3.5"><circle cx="80" cy="100" r="14"/><circle cx="120" cy="100" r="14"/><path d="M94,100 L106,100"/></g>`;
    case 'sol': return `<g><path d="M62,92 h34 v8 c0,12 -6,16 -17,16 c-11,0 -17,-4 -17,-16 Z M104,92 h34 v8 c0,12 -6,16 -17,16 c-11,0 -17,-4 -17,-16 Z" fill="${it.c}"/><path d="M96,96 h8" stroke="${it.c}" stroke-width="4"/><path d="M68,97 l8,0" stroke="#ffffff66" stroke-width="3"/></g>`;
    case 'coracao': return `<g fill="${it.c}"><path d="M80,116 C62,104 62,88 72,88 C77,88 80,92 80,95 C80,92 83,88 88,88 C98,88 98,104 80,116 Z"/><path d="M120,116 C102,104 102,88 112,88 C117,88 120,92 120,95 C120,92 123,88 128,88 C138,88 138,104 120,116 Z"/></g><path d="M96,98 h8" stroke="${it.c}" stroke-width="4"/>`;
    case 'bigode': return `<path d="M100,114 C92,108 76,110 70,120 C80,118 90,122 100,118 C110,122 120,118 130,120 C124,110 108,108 100,114 Z" fill="#3a2414"/>`;
    case 'mascninja': return `<path d="M50,108 C54,150 146,150 150,108 Z" fill="${it.c}"/>`;
    case 'mascara': return `<path d="M58,92 C70,84 90,86 100,94 C110,86 130,84 142,92 L140,108 C128,114 112,110 100,104 C88,110 72,114 60,108 Z" fill="${it.c}"/><ellipse cx="80" cy="99" rx="8" ry="6" fill="#fff"/><ellipse cx="120" cy="99" rx="8" ry="6" fill="#fff"/><circle cx="80" cy="99" r="3.5" fill="#222"/><circle cx="120" cy="99" r="3.5" fill="#222"/>`;
    case 'venda': return `<path d="M46,88 Q100,80 154,88 L154,110 Q100,102 46,110 Z" fill="${it.c}"/><path d="M154,92 l14,6 l-12,6 Z" fill="${it.c}"/>`;
    case 'marcas': return `<path d="M64,112 l12,2 M64,118 l12,1 M124,114 l12,-2 M124,119 l12,-1 M94,70 l6,-6 l6,6" stroke="${it.c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'seta': return `<path d="M100,40 L100,74 M90,62 L100,76 L110,62" stroke="${it.c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'losango': return `<path d="M100,62 l5,7 l-5,7 l-5,-7 Z" fill="${it.c}"/>`;
    case 'tapaolho': return `<path d="M50,80 L150,112" stroke="#111" stroke-width="3"/><ellipse cx="120" cy="101" rx="13" ry="12" fill="${it.c}"/>`;
    case 'nariz': return `<circle cx="100" cy="112" r="10" fill="${it.c}"/><circle cx="97" cy="108" r="3" fill="#fff" opacity=".7"/>`;
    case 'barba': return `<path d="M56,108 C60,146 140,146 144,108 C136,128 118,134 100,134 C82,134 64,128 56,108 Z" fill="${shade(SKINS[skin] ? '#3a2414' : '#3a2414', 1)}" opacity=".85"/>`;
  }
  return '';
}
function beardSVG(id, c) {
  const col = shade(c, 0.95);
  const must = {
    bigode: `<path d="M100,116 C92,111 80,112 76,120 C86,119 94,121 100,119 C106,121 114,119 124,120 C120,112 108,111 100,116 Z" fill="${col}"/>`,
    bigodao: `<path d="M100,116 C88,108 72,112 66,120 C64,112 56,112 57,119 C62,129 82,126 100,120 C118,126 138,129 143,119 C144,112 136,112 134,120 C128,112 112,108 100,116 Z" fill="${col}"/>`,
    fino: `<path d="M82,118 Q100,111 118,118" stroke="${col}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  };
  const under = {
    curta: `<path d="M52,104 C54,152 146,152 148,104 C140,128 120,140 100,140 C80,140 60,128 52,104 Z" fill="${col}" opacity=".45"/>`,
    cheia: `<path d="M50,100 C50,164 150,164 150,100 C142,124 124,132 100,132 C76,132 58,124 50,100 Z" fill="${col}"/>`,
    lenhador: `<path d="M48,98 C42,184 158,184 152,98 C144,126 124,134 100,134 C76,134 56,126 48,98 Z" fill="${col}"/>`,
    cavanhaque: `<path d="M88,134 Q100,160 112,134 Q100,140 88,134 Z" fill="${col}"/>`,
    barbicha: `<path d="M94,140 Q100,158 106,140 Z" fill="${col}"/>`,
    costeletas: `<path d="M50,90 h9 v34 h-9 Z M141,90 h9 v34 h-9 Z" fill="${col}"/>`,
  };
  const withMust = { cheia: 'bigode', lenhador: 'bigodao', cavanhaque: 'bigode' };
  return { under: under[id] || '', over: must[id] || must[withMust[id]] || '' };
}
function auraSVG(c, id) {
  return `<defs><radialGradient id="${id}au" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset=".7" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="100" cy="150" rx="98" ry="140" fill="url(#${id}au)"><animate attributeName="opacity" values=".75;1;.75" dur="2.2s" repeatCount="indefinite"/></ellipse>
  <path d="M40,250 Q30,180 52,120 Q46,170 62,200 Q60,130 84,70 Q82,140 100,170 Q100,90 118,50 Q116,130 136,170 Q142,110 158,90 Q150,160 150,210 Q166,170 168,140 Q174,200 160,252 Z" fill="${c}" opacity=".35"><animate attributeName="opacity" values=".2;.45;.2" dur="1.6s" repeatCount="indefinite"/></path>`;
}
function backAcc(it) {
  if (!it) return '';
  const c = it.c;
  switch (it.kind) {
    case 'mochila': return `<rect x="58" y="146" width="84" height="66" rx="16" fill="${shade(c, 0.85)}"/>`;
    case 'violao': return `<g transform="rotate(-35 100 180)"><ellipse cx="100" cy="226" rx="30" ry="34" fill="${c}"/><ellipse cx="100" cy="192" rx="22" ry="24" fill="${c}"/><rect x="94" y="90" width="12" height="100" fill="#5a3418"/><rect x="90" y="80" width="20" height="16" rx="3" fill="#3a2414"/></g>`;
    case 'prancha': return `<ellipse cx="100" cy="160" rx="26" ry="118" fill="${c}" transform="rotate(20 100 160)"/><path d="M100,48 L100,272" stroke="#fff" stroke-width="5" transform="rotate(20 100 160)"/>`;
    case 'capa': return `<path d="M68,144 L132,144 L166,266 Q100,280 34,266 Z" fill="${c}"/>${it.c2 ? `<path d="M68,144 L132,144 L150,200 Q100,206 50,200 Z" fill="${it.c2}" opacity=".35"/>` : ''}${it.shine ? '<path d="M36,262 Q100,276 164,262" stroke="#ffd23c" stroke-width="6" fill="none"/>' : ''}`;
    case 'espada': return `<g transform="rotate(35 100 160)"><rect x="95" y="60" width="10" height="150" rx="2" fill="${c}"/><rect x="80" y="196" width="40" height="8" rx="3" fill="#8a5a2b"/><rect x="95" y="204" width="10" height="26" fill="#5a3418"/><circle cx="100" cy="234" r="6" fill="#ffd23c"/></g>`;
    case 'katana': return `<g transform="rotate(-35 100 160)"><path d="M96,56 Q104,120 100,206 L94,206 Q98,120 90,58 Z" fill="${c}"/><rect x="86" y="204" width="20" height="5" fill="#ffd23c"/><rect x="92" y="208" width="8" height="32" fill="#1d1d2a"/></g>`;
    case 'asas': return `<path d="M70,164 C30,120 2,140 8,170 C14,196 40,206 70,190 Z M130,164 C170,120 198,140 192,170 C186,196 160,206 130,190 Z" fill="${c}" stroke="#dfe6f0" stroke-width="3"/><path d="M60,170 C40,160 24,164 18,176 M140,170 C160,160 176,164 182,176" stroke="#dfe6f0" stroke-width="3" fill="none"/>`;
    case 'morcego': return `<path d="M72,160 L18,128 L28,158 L8,166 L30,178 L22,198 L72,186 Z M128,160 L182,128 L172,158 L192,166 L170,178 L178,198 L128,186 Z" fill="${c}"/>`;
    case 'fada': return `<ellipse cx="46" cy="150" rx="34" ry="22" fill="${c}" opacity=".7" transform="rotate(-25 46 150)"/><ellipse cx="154" cy="150" rx="34" ry="22" fill="${c}" opacity=".7" transform="rotate(25 154 150)"/><ellipse cx="52" cy="196" rx="24" ry="15" fill="${c}" opacity=".7" transform="rotate(20 52 196)"/><ellipse cx="148" cy="196" rx="24" ry="15" fill="${c}" opacity=".7" transform="rotate(-20 148 196)"/>`;
    case 'rabo': return `<path d="M120,200 C150,210 176,236 196,260 C170,256 140,240 112,226 Z" fill="${c}"/>${[[148, 214], [166, 230], [182, 246]].map(([x, y]) => `<path d="M${x - 6},${y + 4} L${x},${y - 10} L${x + 6},${y + 4} Z" fill="#ffd23c"/>`).join('')}`;
    case 'jetpack': return `<rect x="58" y="140" width="30" height="64" rx="12" fill="${c}"/><rect x="112" y="140" width="30" height="64" rx="12" fill="${c}"/><path d="M62,206 l11,26 l11,-26 Z M116,206 l11,26 l11,-26 Z" fill="#ff8a3c"/><path d="M67,206 l6,14 l6,-14 Z M121,206 l6,14 l6,-14 Z" fill="#ffd23c"/>`;
  }
  return '';
}
function neckAcc(it) {
  if (!it) return '';
  switch (it.kind) {
    case 'corrente': return `<path d="M82,152 Q100,176 118,152" stroke="${it.c}" stroke-width="4" fill="none"/>`;
    case 'cachecol': return `<path d="M76,140 Q100,156 124,140 L126,152 Q100,168 74,152 Z" fill="${it.c}"/><rect x="108" y="150" width="14" height="34" rx="4" fill="${it.c}"/><path d="M108,176 h14" stroke="#fff" stroke-width="3"/>`;
    case 'borboleta': return `<path d="M88,146 l12,6 l12,-6 l0,14 l-12,-6 l-12,6 Z" fill="${it.c}"/><circle cx="100" cy="153" r="4" fill="${shade(it.c, 0.8)}"/>`;
    case 'perolas': return [0, 1, 2, 3, 4, 5, 6].map((i) => { const t = i / 6; const x = 80 + 40 * t; const y = 152 + Math.sin(t * Math.PI) * 20; return `<circle cx="${x}" cy="${y}" r="4.5" fill="${it.c}" stroke="#e6dccb"/>`; }).join('');
    case 'pingente': return `<path d="M82,152 Q100,172 118,152" stroke="#e6eef5" stroke-width="3" fill="none"/><path d="M100,166 l9,9 l-9,12 l-9,-12 Z" fill="${it.c}" stroke="#fff" stroke-width="2"/>`;
  }
  return '';
}

// Desenha o personagem. opts: { size, pose }
// Peça pode ser um id do catálogo ou um objeto (usado pelas skins lendárias)
const piece = (v, def) => (v && typeof v === 'object' ? v : CLOTH[v] || (def ? CLOTH[def] : null));
const colorOf = (v, list, def) => (typeof v === 'string' && v[0] === '#' ? v : list[v] || list[def]);
export function avatarSVG(look, opts = {}) {
  let L = { ...defaultLook(), ...(look || {}) };
  const leg = L.lend ? LEGEND[L.lend] : null;
  if (leg) L = { ...L, head: null, face: null, neck: null, back: null, beard: null, ...leg.look, ...leg.pieces, aura: leg.aura };
  const skin = colorOf(L.skin, SKINS, 1);
  const hair = colorOf(L.hairColor, HAIR_COLORS, 0);
  const eye = colorOf(L.eyes, EYE_COLORS, 0);
  const top = piece(L.top, 't_branca');
  const bot = piece(L.bottom, 'b_jeans');
  const shoe = piece(L.shoes, 's_tenis');
  const dress = ['vestido', 'princesa', 'mago'].includes(top.kind);
  const f = L.sex === 'f';
  const tc = top.kind === 'semcamisa' ? skin : top.c, td = shade(tc, 0.82);
  const id = 'a' + Math.random().toString(36).slice(2, 7);

  // pernas
  let legs = '';
  const legSkin = `<rect x="76" y="212" width="20" height="54" rx="9" fill="${skin}"/><rect x="104" y="212" width="20" height="54" rx="9" fill="${skin}"/>`;
  if (dress) legs = legSkin;
  else if (bot.kind === 'calca') legs = `<rect x="74" y="206" width="24" height="62" rx="10" fill="${bot.c}"/><rect x="102" y="206" width="24" height="62" rx="10" fill="${bot.c}"/>`;
  else if (bot.kind === 'short') legs = legSkin + `<path d="M70,204 h60 v30 h-28 l-2,-12 l-2,12 h-28 Z" fill="${bot.c}"/>`;
  else if (bot.kind === 'largo') legs = `<path d="M70,204 h60 l8,64 h-34 l-4,-40 l-4,40 h-34 Z" fill="${bot.c}"/>`;
  else if (bot.kind === 'saia') legs = legSkin + `<path d="M72,202 h56 l14,40 h-84 Z" fill="${bot.c}"/>`;
  const oneShoe = (cx) => `<path d="M${cx - 17},272 Q${cx - 18},261 ${cx - 6},261 L${cx + 8},262 Q${cx + 18},264 ${cx + 18},272 Z" fill="${shoe.c}" stroke="${shade(shoe.c, 0.72)}" stroke-width="1.6"/><rect x="${cx - 18}" y="270" width="36" height="5" rx="2.5" fill="${shade(shoe.c, 0.6)}"/><path d="M${cx - 9},264 q6,-3 12,0" stroke="#ffffff88" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const shoes = oneShoe(84) + oneShoe(116);

  // braços
  const hand = (x, d) => `<path d="M${x - 8},208 Q${x - 9},222 ${x},225 Q${x + 9},222 ${x + 8},208 Z" fill="${skin}"/><ellipse cx="${x - 7 * d}" cy="214" rx="3.2" ry="5.5" transform="rotate(${-25 * d} ${x - 7 * d} 214)" fill="${shade(skin, 0.95)}"/><path d="M${x - 3},219 v4 M${x + 1},220 v4 M${x + 5 * d},218 v4" stroke="${shade(skin, 0.78)}" stroke-width="1" stroke-linecap="round"/>`;
  const armColor = top.sleeve === 'long' ? tc : skin;
  const sleeveCap = top.sleeve === 'short' ? `<rect x="46" y="150" width="22" height="24" rx="10" fill="${tc}"/><rect x="132" y="150" width="22" height="24" rx="10" fill="${tc}"/>` : '';
  const armL = 'M47,158 Q46,148 58,147 Q68,148 68,158 L64,212 Q57,216 50,212 Z', armR = 'M153,158 Q154,148 142,147 Q132,148 132,158 L136,212 Q143,216 150,212 Z';
  const arms = `<path d="${armL}" fill="${armColor}"/><path d="${armR}" fill="${armColor}"/>${sleeveCap}${hand(57, -1)}${hand(143, 1)}`;

  // tronco
  let torso;
  if (top.kind === 'mago') torso = `<path d="M66,146 C66,140 134,140 134,146 L150,268 C120,276 80,276 50,268 Z" fill="${tc}"/>${[[80, 190], [118, 214], [92, 244], [124, 254], [76, 226]].map(([x, y]) => `<path d="M${x},${y - 6} l2,4 l5,1 l-4,3 l1,5 l-4,-3 l-4,3 l1,-5 l-4,-3 l5,-1 Z" fill="${top.c2}"/>`).join('')}`;
  else if (dress) torso = `<path d="M66,146 C66,140 134,140 134,146 L136,196 L156,252 C130,262 70,262 44,252 L64,196 Z" fill="${tc}"/><path d="M64,196 h72" stroke="${td}" stroke-width="5"/>${top.kind === 'princesa' ? `<path d="M46,250 C70,262 130,262 154,250" stroke="${top.c2}" stroke-width="6" fill="none"/><circle cx="58" cy="152" r="15" fill="${tc}"/><circle cx="142" cy="152" r="15" fill="${tc}"/><path d="M84,150 Q100,164 116,150" stroke="${top.c2}" stroke-width="4" fill="none"/>` : ''}`;
  else torso = `<path d="M62,150 Q62,142 72,141 L128,141 Q138,142 138,150 L133,192 Q131,200 132,206 Q132,214 122,214 L78,214 Q68,214 68,206 Q69,200 67,192 Z" fill="${tc}"/>`;
  let detail = '';
  if (top.stripes) detail += `<g clip-path="url(#${id}t)">${[156, 172, 188, 204].map((y) => `<rect x="60" y="${y}" width="80" height="7" fill="${top.c2}" opacity=".9"/>`).join('')}</g>`;
  if (top.kind === 'camisa') detail += `<path d="M86,142 L100,160 L114,142" fill="${shade(tc, 0.9)}" stroke="${td}" stroke-width="2"/>${[168, 182, 196].map((y) => `<circle cx="100" cy="${y}" r="2.5" fill="${td}"/>`).join('')}`;
  if (top.kind === 'moletom') detail += `<path d="M78,190 h44 v16 h-44 Z" fill="${td}" rx="6"/><path d="M90,146 l2,18 M110,146 l-2,18" stroke="#fff" stroke-width="3"/>`;
  if (top.kind === 'terno' || top.kind === 'jaqueta') {
    const shirt = top.c2 || '#fff';
    detail += `<path d="M86,142 L100,176 L114,142 Z" fill="${shirt}"/>`;
    if (top.bow) detail += `<path d="M90,150 l10,5 l10,-5 l0,10 l-10,-5 l-10,5 Z" fill="${top.tie}"/>`;
    else if (top.tie) detail += `<path d="M96,148 h8 l3,6 l-5,24 l-2,3 l-2,-3 l-5,-24 Z" fill="${top.tie}"/>`;
    detail += `<path d="M86,142 L100,176 L92,214 M114,142 L100,176 L108,214" stroke="${td}" stroke-width="3" fill="none"/>`;
  }
  const c2 = top.c2 || '#fff';
  if (top.kind === 'ninja') detail += `<path d="M64,150 L100,180 L136,150 M100,180 L100,212" stroke="${shade(tc, 1.4)}" stroke-width="3" fill="none"/><rect x="62" y="192" width="76" height="10" fill="${c2}"/>`;
  if (top.kind === 'kimono') detail += `<path d="M80,142 L112,200 M120,142 L100,176" stroke="${c2}" stroke-width="5" fill="none"/><rect x="62" y="186" width="76" height="16" fill="${c2}"/><rect x="62" y="192" width="76" height="4" fill="${shade(c2, 0.7)}"/>`;
  if (top.kind === 'marinheiro') detail += `<path d="M64,146 L100,176 L136,146 L136,160 L100,186 L64,160 Z" fill="${c2}"/><path d="M90,176 l10,6 l10,-6 l-4,14 l-6,-5 l-6,5 Z" fill="${top.tie}"/><path d="M68,152 L100,178 L132,152" stroke="#fff" stroke-width="2" fill="none"/>`;
  if (top.kind === 'heroi') detail += `<circle cx="100" cy="170" r="15" fill="${c2}"/><path d="M100,159 l3.5,7 l7.5,1 l-5.5,5 l1.5,7.5 l-7,-3.5 l-7,3.5 l1.5,-7.5 l-5.5,-5 l7.5,-1 Z" fill="${tc}"/><rect x="62" y="198" width="76" height="9" fill="${c2}"/>`;
  if (top.kind === 'pirata') detail += `<path d="M64,150 L88,150 L84,214 L64,214 Z M136,150 L112,150 L116,214 L136,214 Z" fill="${c2}"/><rect x="62" y="196" width="76" height="9" fill="#2a1a10"/><rect x="94" y="195" width="12" height="11" fill="#ffd23c"/><path d="M90,144 L100,162 L110,144" stroke="#d8cfba" stroke-width="3" fill="none"/>`;
  if (top.kind === 'astronauta') detail += `<rect x="80" y="164" width="40" height="28" rx="5" fill="#d7dce6"/><circle cx="90" cy="174" r="4" fill="#ff5d73"/><circle cx="102" cy="174" r="4" fill="#2bc46f"/><circle cx="112" cy="174" r="4" fill="#4da3ff"/><rect x="86" y="182" width="28" height="5" rx="2" fill="${c2}"/><rect x="66" y="150" width="14" height="10" fill="${c2}"/>`;
  if (top.kind === 'armadura') detail += `<path d="M66,170 h68 M66,190 h68" stroke="${shade(tc, 0.75)}" stroke-width="3"/><circle cx="57" cy="154" r="15" fill="${shade(tc, 1.1)}" stroke="${shade(tc, 0.7)}" stroke-width="3"/><circle cx="143" cy="154" r="15" fill="${shade(tc, 1.1)}" stroke="${shade(tc, 0.7)}" stroke-width="3"/><path d="M100,150 l12,8 v14 c0,10 -6,16 -12,20 c-6,-4 -12,-10 -12,-20 v-14 Z" fill="${c2}"/>`;
  if (top.kind === 'robo') detail += `<rect x="78" y="156" width="44" height="40" rx="4" fill="${shade(tc, 0.85)}"/><circle cx="90" cy="168" r="5" fill="${c2}"/><circle cx="110" cy="168" r="5" fill="#ffd23c"/><rect x="86" y="180" width="28" height="8" rx="2" fill="#2a2a33"/><path d="M88,184 h4 M96,184 h4 M104,184 h4" stroke="${c2}" stroke-width="3"/>`;
  if (top.kind === 'dino') detail += `<ellipse cx="100" cy="182" rx="22" ry="28" fill="${c2}"/><path d="M90,166 h20 M88,180 h24 M90,194 h20" stroke="${shade(c2, 0.85)}" stroke-width="2"/>`;
  if (top.kind === 'palhaco') detail += `<g clip-path="url(#${id}t)">${[[76, 160], [116, 166], [92, 186], [124, 196], [72, 200], [106, 208]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c2}"/>`).join('')}</g><path d="M70,146 q8,10 15,0 q8,10 15,0 q8,10 15,0 q8,10 15,0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (top.kind === 'semcamisa') detail += `<path d="M78,166 q22,10 44,0 M100,170 v40 M84,186 h12 M104,186 h12 M86,200 h10 M104,200 h10" stroke="${shade(skin, 0.78)}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  if (top.kind === 'regata') detail += `<path d="M76,142 v-4 M124,142 v-4" stroke="${tc}" stroke-width="8"/>`;
  const shine = top.shine ? `<path d="M74,158 l6,-6 M122,196 l6,-6" stroke="#ffffffcc" stroke-width="4" stroke-linecap="round"/>` : '';

  // rosto (mais realista: olhos com íris, pálpebras, nariz, lábios e sobrancelhas desenhadas)
  const lid = shade(skin, 0.7), lipC = f ? '#c9485f' : mix(skin, '#b8505a', 0.38);
  const eyeShape = (cx) => `M${cx - 12},100 Q${cx - 2},88 ${cx + 12},99 Q${cx + 1},108 ${cx - 12},100 Z`;
  const oneEye = (cx, k) => `<clipPath id="${id}e${k}"><path d="${eyeShape(cx)}"/></clipPath>
    <path d="${eyeShape(cx)}" fill="#fbfbf8"/>
    <g clip-path="url(#${id}e${k})"><circle cx="${cx}" cy="99" r="7" fill="url(#${id}ir)"/><circle cx="${cx}" cy="99" r="7" fill="none" stroke="${shade(eye, 0.45)}" stroke-width="1"/><circle cx="${cx}" cy="99" r="3.2" fill="#0b0b0b"/><path d="M${cx - 13},92 Q${cx},86 ${cx + 13},92 L${cx + 13},97 Q${cx},92 ${cx - 13},97 Z" fill="#0002"/></g>
    <circle cx="${cx + 2.4}" cy="96.4" r="1.9" fill="#fff"/><circle cx="${cx - 2.6}" cy="101.5" r=".9" fill="#ffffffcc"/>
    <path d="M${cx - 12.5},100 Q${cx - 2},87 ${cx + 12.5},98.5" fill="none" stroke="#2b1a12" stroke-width="${f ? 2.6 : 2}" stroke-linecap="round"/>
    <path d="M${cx - 10},91 Q${cx},84 ${cx + 11},90" fill="none" stroke="${lid}" stroke-width="1.2" opacity=".55" stroke-linecap="round"/>
    <path d="M${cx - 8},104.5 Q${cx},107.5 ${cx + 9},103" fill="none" stroke="${lid}" stroke-width="1" opacity=".5" stroke-linecap="round"/>`;
  const lashes = f ? `<path d="M67.5,99 l-4,-3 M70,95 l-3,-4 M74,92.5 l-1.5,-4.5 M132.5,98 l4,-3 M130,94 l3,-4 M126,91.5 l1.5,-4.5" stroke="#2b1a12" stroke-width="1.8" stroke-linecap="round"/>` : '';
  const bc = shade(hair, 0.85);
  const brows = `<path d="M67,84 Q76,76 92,80 Q92,83.5 89,83 Q78,81 69,86.5 Z" fill="${bc}"/><path d="M133,84 Q124,76 108,80 Q108,83.5 111,83 Q122,81 131,86.5 Z" fill="${bc}"/>`;
  const eyes = oneEye(80, 'l') + oneEye(120, 'r');
  const nose = `<path d="M101,102 Q103,111 106,115 Q103,118.5 99,117.5" fill="none" stroke="${shade(skin, 0.74)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M94.5,117 q2,1.6 4,.6 M105.5,117 q-2,1.6 -4,.6" stroke="${shade(skin, 0.68)}" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M99,104 q-1.2,6 -.4,9" stroke="#ffffff55" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const mouth = `<path d="M87,124.5 Q93,121 100,123 Q107,121 113,124.5 Q100,127.5 87,124.5 Z" fill="${shade(lipC, 0.9)}"/>
    <path d="M88,125 Q100,137 112,125 Q100,128 88,125 Z" fill="${lipC}"/><path d="M95,130 q5,2 10,0" stroke="#ffffff66" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M86.5,124.5 Q100,129 113.5,124.5" stroke="${shade(lipC, 0.55)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const blush = `<ellipse cx="69" cy="117" rx="8" ry="5" fill="url(#${id}bl)" opacity=".7"/><ellipse cx="131" cy="117" rx="8" ry="5" fill="url(#${id}bl)" opacity=".7"/><path d="M62,112 Q66,128 76,136 M138,112 Q134,128 124,136" stroke="${shade(skin, 0.8)}" stroke-width="2.4" fill="none" opacity=".35" stroke-linecap="round"/>`;
  const ears = `<ellipse cx="56" cy="104" rx="7" ry="10" fill="${shade(skin, 0.96)}"/><ellipse cx="144" cy="104" rx="7" ry="10" fill="${shade(skin, 0.96)}"/><path d="M54,98 q-3,6 1,12 M146,98 q3,6 -1,12" stroke="${shade(skin, 0.75)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const earrings = '';
  const faceShape = 'M55,96 C55,60 74,46 100,46 C126,46 145,60 145,96 C145,116 141,130 132,141 C123,151 112,157 100,157 C88,157 77,151 68,141 C59,130 55,116 55,96 Z';

  const headIt = piece(L.head);
  const beard = beardSVG(L.beard, hair);
  const hideFrontHair = headIt && ['bone', 'gorro', 'cartola', 'elmo', 'viking', 'dinocapuz', 'faixa'].includes(headIt.kind) && L.hair !== 'black';
  const hideBackHair = headIt && ['elmo', 'dinocapuz'].includes(headIt.kind);
  const size = opts.size || 160;
  // camadas de volume: luz à esquerda/no alto, sombra à direita/embaixo, recortadas no formato de cada peça
  const vol = (shapes, k, g, x, y, w, h) => (shapes ? `<clipPath id="${id}${k}">${shapes.replace(/ (fill|stroke|stroke-width|opacity)="[^"]*"/g, '')}</clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}${g})" clip-path="url(#${id}${k})"/>` : '');
  const hb = hideBackHair ? '' : hairBack(L.hair, hair);
  const hf = hideFrontHair ? '' : hairFront(L.hair, hair);
  const strands = hf && L.hair !== 'careca' ? `<g clip-path="url(#${id}hf)" fill="none" stroke="${shade(hair, 1.35)}" stroke-width="1.6" stroke-linecap="round" opacity=".55"><path d="M62,70 Q80,52 104,50"/><path d="M78,74 Q96,58 122,56"/><path d="M110,58 Q132,62 146,80"/></g><g clip-path="url(#${id}hf)" fill="none" stroke="${shade(hair, 0.7)}" stroke-width="1.2" opacity=".5"><path d="M56,84 Q70,66 92,62"/><path d="M120,64 Q138,70 148,90"/></g>` : '';
  return `<svg class="avatar${L.hand === 'umanel' ? ' invis' : ''}" viewBox="0 2 200 280" width="${size * 200 / 280}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="${id}t"><path d="M62,150 Q62,142 72,141 L128,141 Q138,142 138,150 L133,192 Q131,200 132,206 Q132,214 122,214 L78,214 Q68,214 68,206 Q69,200 67,192 Z"/></clipPath>
      <linearGradient id="${id}v" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>
      <linearGradient id="${id}vv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      <linearGradient id="${id}hs" x1="0" x2=".4" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <radialGradient id="${id}sk" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="${shade(skin, 1.06)}"/><stop offset=".55" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin, 0.84)}"/></radialGradient>
      <radialGradient id="${id}ir" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="${shade(eye, 1.9)}"/><stop offset=".5" stop-color="${eye}"/><stop offset="1" stop-color="${shade(eye, 0.55)}"/></radialGradient>
      <radialGradient id="${id}bl"><stop offset="0" stop-color="#ff7a7a" stop-opacity=".38"/><stop offset="1" stop-color="#ff7a7a" stop-opacity="0"/></radialGradient>
    </defs>
    ${L.aura ? auraSVG(L.aura, id) : ''}
    <ellipse cx="100" cy="273" rx="50" ry="7" fill="#0003"/>
    <g transform="${['longo', 'franja', 'anime', 'tranca', 'ondulado', 'rasta', 'rabo'].includes(L.hair) ? 'translate(100 31) scale(.6 .82) translate(-100 -46)' : 'translate(100 98) scale(.6) translate(-100 -157)'}">${hb}${vol(hb, 'hb', 'hs', 20, 20, 160, 210)}</g>
    <g transform="translate(0 106) scale(1 1.23) translate(0 -140)">
    ${backAcc(piece(L.back))}
    ${legs}${vol(legs, 'lg', 'v', 60, 200, 80, 72)}<path d="M86,226 q-2,14 1,30 M114,226 q2,14 -1,30" stroke="#0000001a" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${shoes}${arms}${vol(arms.replace(/<path[^>]*stroke-linecap[^>]*\/>/g, ''), 'ar', 'v', 40, 146, 120, 84)}
    ${torso}${detail}${vol(torso, 'to', 'v', 40, 136, 120, 140)}${vol(torso, 'tv', 'vv', 40, 136, 120, 140)}
    <path d="M78,176 q8,6 6,18 M122,172 q-6,8 -3,20" stroke="#0000001c" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${shine}${neckAcc(piece(L.neck))}
    </g>
    <path d="M92,86 L108,86 L109,104 Q100,110 91,104 Z" fill="${shade(skin, 0.9)}"/><path d="M92,88 Q100,99 108,88 V86 H92Z" fill="#0000002e"/>
    <g transform="translate(100 98) scale(.6) translate(-100 -157)">
    ${ears}<path d="${faceShape}" fill="url(#${id}sk)"/>
    <path d="M60,130 Q100,160 140,130 Q124,152 100,152 Q76,152 60,130Z" fill="#00000012"/>
    ${blush}${brows}${eyes}${lashes}${nose}${beard.under}${mouth}${beard.over}${earrings}
    ${hf}${vol(hf, 'hf', 'hs', 30, 10, 140, 110)}${strands}
    ${faceAcc(piece(L.face), L.skin)}
    ${headwear(headIt)}
    </g>
    ${L.hand && HAND_ITEMS[L.hand] ? HAND_ITEMS[L.hand](skin, id) : ''}
  </svg>`;
}

// ===== Karambit arco-íris (desenho em caixa 100x100, reaproveitado na mão e na vitrine) =====
const KR = {
  ring: 'M63,16 a9,9 0 1,0 18,0 a9,9 0 1,0 -18,0 Z M66.5,16 a5.5,5.5 0 1,0 11,0 a5.5,5.5 0 1,0 -11,0 Z',
  blade: 'M47,59 L64,63 Q67,84 45,93 Q28,99 5,98 Q25,92 35,82 Q45,72 47,59 Z',
  handle: 'M62,22 L77,25 Q76,40 67,55 L62,63 L47,58 Q50,51 49,47 q-4,-3 0,-6 q2,-3 2,-6 q-4,-3 0,-6 q2,-3 2,-6 Q55,26 62,22 Z',
};
export function karambitG(id, glow = true) {
  return `<defs>
    <linearGradient id="${id}kb" gradientUnits="userSpaceOnUse" x1="64" y1="60" x2="8" y2="99"><stop offset="0" stop-color="#4dffb0"/><stop offset=".14" stop-color="#34e0ff"/><stop offset=".32" stop-color="#ff4fd8"/><stop offset=".5" stop-color="#d54dff"/><stop offset=".68" stop-color="#3a7bff"/><stop offset=".84" stop-color="#34e0ff"/><stop offset="1" stop-color="#ffd23c"/></linearGradient>
    <linearGradient id="${id}ke" gradientUnits="userSpaceOnUse" x1="47" y1="60" x2="6" y2="98"><stop offset="0" stop-color="#ffd23c"/><stop offset=".3" stop-color="#4dffb0"/><stop offset=".6" stop-color="#ff4fd8"/><stop offset="1" stop-color="#34e0ff"/></linearGradient>
    <linearGradient id="${id}kr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34e0ff"/><stop offset=".35" stop-color="#3a7bff"/><stop offset=".65" stop-color="#ff4fd8"/><stop offset="1" stop-color="#ffd23c"/></linearGradient>
    <linearGradient id="${id}ks" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}kz"><stop offset="0" stop-color="#ff8af0" stop-opacity=".55"/><stop offset=".5" stop-color="#6ab8ff" stop-opacity=".3"/><stop offset="1" stop-color="#4dffb0" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}kc"><path d="${KR.blade}"/><path d="${KR.ring}" clip-rule="evenodd"/></clipPath></defs>
  ${glow ? `<circle cx="40" cy="62" r="42" fill="url(#${id}kz)"><animate attributeName="opacity" values=".55;1;.55" dur="2.4s" repeatCount="indefinite"/></circle>` : ''}
  <path d="${KR.ring}" fill="url(#${id}kr)" fill-rule="evenodd" stroke="#2a2a40" stroke-width=".8"/>
  <path d="${KR.blade}" fill="url(#${id}kb)" stroke="#3a2a60" stroke-width=".8"/>
  <path d="M8,97.5 Q25,92 35,82 Q44,73 47,61" stroke="url(#${id}ke)" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M61,67 Q60,84 40,91" stroke="#ffffffb0" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <g clip-path="url(#${id}kc)"><g><rect x="-14" y="-10" width="14" height="130" fill="url(#${id}ks)" transform="rotate(28 0 50)"/>
    <animateTransform attributeName="transform" type="translate" values="-20 0;125 0;125 0" keyTimes="0;.35;1" dur="3.2s" repeatCount="indefinite"/></g></g>
  <path d="${KR.handle}" fill="#16161b" stroke="#000" stroke-width="1"/>
  <path d="M66,30 l7,1.5 M65,36 l7,1.5 M63,42 l7,1.5 M61,48 l6,1.5" stroke="#3a3a46" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M47,58 L62,63 L60,67 L46,62 Z" fill="#26262e" stroke="#000" stroke-width=".8"/>
  <path d="M58,26 Q54,36 53,44" stroke="#ffffff22" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}

// ===== Itens exclusivos que o personagem segura na mão =====
// Mão direita do boneco (lado direito de quem olha) fica em (143, ~199) no desenho final.
export const HAND_ITEMS = {
  // Karambit arco-íris: dedo no anel, lâmina curvada para fora
  karambit: (skin, id) => `<g class="handitem">
    <g transform="translate(193 169) scale(-.75 .75)">${karambitG(id + 'h')}</g>
    <path d="M136,196 Q136,190 142,190 L151,190 Q155,191 155,196 L155,206 Q154,211 149,211 L142,211 Q136,211 136,206 Z" fill="${skin}"/>
    <path d="M138,197 h14 M138,201.5 h14 M138,206 h13" stroke="${shade(skin, 0.72)}" stroke-width="1.2" stroke-linecap="round"/>
  </g>`,
  // Martelo do deus do trovão: cabo de couro, cabeça de metal com runas e faíscas
  mjolnir: (skin, id) => `<g class="handitem">
    <defs><linearGradient id="${id}mj" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9edf3"/><stop offset=".5" stop-color="#9aa3b2"/><stop offset="1" stop-color="#5d6472"/></linearGradient>
      <radialGradient id="${id}mz"><stop offset="0" stop-color="#bfe9ff" stop-opacity=".85"/><stop offset="1" stop-color="#4da3ff" stop-opacity="0"/></radialGradient></defs>
    <circle cx="146" cy="236" r="34" fill="url(#${id}mz)"/>
    <path d="M141,186 q5,-8 10,0" stroke="#3d2210" stroke-width="2.5" fill="none"/>
    <rect x="142" y="188" width="8" height="46" rx="3" fill="#6b3f1d"/>
    ${[212, 220, 228].map((y) => `<path d="M142,${y} l8,4" stroke="#3d2210" stroke-width="2"/>`).join('')}
    <rect x="124" y="232" width="44" height="26" rx="4" fill="url(#${id}mj)" stroke="#4a505c" stroke-width="2"/>
    <rect x="120" y="230" width="7" height="30" rx="2.5" fill="#7c8492" stroke="#4a505c" stroke-width="1.6"/><rect x="165" y="230" width="7" height="30" rx="2.5" fill="#7c8492" stroke="#4a505c" stroke-width="1.6"/>
    <path d="M136,238 l3,6 l-3,6 M146,237 v15 M142,241 h8 M156,238 l-3,6 l3,6" stroke="#3a7bd5" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M128,226 l5,-8 l-1.5,6 l6,-1.5 l-7,9" fill="#ffe27a" stroke="#ffb300" stroke-width=".8"/><path d="M166,224 l-2,-9 l3,5 l3,-6 l1,10" fill="#ffe27a" stroke="#ffb300" stroke-width=".8"/>
    <path d="M137,191 Q137,186 142,186 L151,186 Q155,187 155,192 L155,204 Q155,209 150,209 L142,209 Q137,209 137,204 Z" fill="${skin}"/>
    <path d="M139,193 h14 M139,198 h14 M139,203 h14" stroke="${shade(skin, 0.72)}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M152,188 Q158,194 153,203" stroke="${shade(skin, 0.88)}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M152,188 Q158,194 153,203" stroke="${shade(skin, 0.7)}" stroke-width="1" fill="none" opacity=".6"/>
  </g>`,
  // Espada viva coberta de escamas, enrolada em faixas, apoiada no ombro (cabo na mão)
  samehada: (skin, id) => { const X0 = 152, Y0 = 72; return `<g class="handitem">
    <defs><linearGradient id="${id}sh" x1="0" x2="1"><stop offset="0" stop-color="#5a8fb0"/><stop offset=".5" stop-color="#3d6a8a"/><stop offset="1" stop-color="#25465e"/></linearGradient></defs>
    <path d="M148,180 L146,74 Q160,58 176,70 L178,100 Q170,108 172,120 L170,182 Z" fill="url(#${id}sh)" stroke="#1d3446" stroke-width="2"/>
    ${Array.from({ length: 9 }, (_, r) => Array.from({ length: 3 }, (_, c) => `<path d="M${X0 + c * 7 + (r % 2) * 3.5},${Y0 + r * 8} q3.5,6 7,0" fill="none" stroke="#9fd0e8" stroke-width="1.6"/>`).join('')).join('')}
    <path d="M147,96 L176,90 M147,124 L172,118 M148,152 L171,146" stroke="#e9e2cf" stroke-width="5" opacity=".9"/>
    <path d="M147,96 L176,90 M147,124 L172,118 M148,152 L171,146" stroke="#c9bfa6" stroke-width="1" fill="none"/>
    <rect x="150" y="180" width="17" height="10" rx="3" fill="#2a2a33"/>
    <rect x="154" y="188" width="9" height="26" rx="3" fill="#3a2a5a"/><path d="M154,194 l9,4 M154,202 l9,4" stroke="#7a5ac8" stroke-width="1.6"/>
    <circle cx="158.5" cy="216" r="5" fill="#d9d0bf" stroke="#8a826f" stroke-width="1.4"/><circle cx="157" cy="215" r="1" fill="#333"/><circle cx="160" cy="215" r="1" fill="#333"/>
    <path d="M144,195 Q144,189 150,189 L159,189 Q163,190 163,195 L163,207 Q162,212 157,212 L150,212 Q144,212 144,207 Z" fill="${skin}"/>
    <path d="M146,196 h14 M146,201 h14 M146,206 h13" stroke="${shade(skin, 0.72)}" stroke-width="1.2" stroke-linecap="round"/>
  </g>`; },
  // Anel dourado no dedo, com brilho e inscrição élfica acesa
  umanel: (skin, id) => `<g class="handitem">
    <defs><radialGradient id="${id}rz"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffb300" stop-opacity="0"/></radialGradient></defs>
    <circle cx="148" cy="202" r="20" fill="url(#${id}rz)"><animate attributeName="opacity" values=".5;1;.5" dur="2.2s" repeatCount="indefinite"/></circle>
    <path d="M136,196 Q136,190 142,190 L151,190 Q155,191 155,196 L155,206 Q154,211 149,211 L142,211 Q136,211 136,206 Z" fill="${skin}"/>
    <path d="M138,197 h14 M138,201.5 h14 M138,206 h13" stroke="${shade(skin, 0.72)}" stroke-width="1.2" stroke-linecap="round"/>
    <rect x="137" y="199" width="18" height="4.5" rx="2.2" fill="#f2c230" stroke="#a87a00" stroke-width=".8"/>
    <path d="M139,201.2 h14" stroke="#ff7a1a" stroke-width=".8" stroke-dasharray="1.5 1"/>
    <path d="M160,188 l2,-5 l2,5 l5,2 l-5,2 l-2,5 l-2,-5 l-5,-2 Z" fill="#fff6c9"><animate attributeName="opacity" values="0;1;0" dur="1.8s" repeatCount="indefinite"/></path>
  </g>`,
  // Caderno preto segurado ao lado do corpo, com a capa virada para quem olha
  deathnote: (skin, id) => `<g class="handitem">
    <defs><radialGradient id="${id}dz"><stop offset="0" stop-color="#b46bff" stop-opacity=".55"/><stop offset="1" stop-color="#6a1bff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}dc" x1="0" x2="1"><stop offset="0" stop-color="#2b2b33"/><stop offset=".5" stop-color="#121216"/><stop offset="1" stop-color="#050507"/></linearGradient></defs>
    <circle cx="150" cy="214" r="30" fill="url(#${id}dz)"/>
    <g transform="rotate(8 150 214)">
      <rect x="133" y="190" width="36" height="48" rx="2.5" fill="url(#${id}dc)" stroke="#3a3a46" stroke-width="1.2"/>
      <rect x="167" y="192" width="3" height="44" rx="1" fill="#e9e4d4"/>
      <path d="M133,190 v48" stroke="#000" stroke-width="2.5"/>
      <text x="151" y="210" font-size="6.2" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" text-anchor="middle" fill="#f2f2f2" letter-spacing=".3">DEATH</text>
      <text x="151" y="218" font-size="6.2" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" text-anchor="middle" fill="#f2f2f2" letter-spacing=".3">NOTE</text>
      <path d="M140,224 h22" stroke="#ffffff44" stroke-width=".8"/>
    </g>
    <path d="M136,196 Q136,190 142,190 L150,190 Q154,191 154,196 L154,206 Q153,210 148,210 L141,210 Q136,210 136,205 Z" fill="${skin}"/>
    <path d="M138,197 h14 M138,201.5 h14 M138,206 h13" stroke="${shade(skin, 0.72)}" stroke-width="1.2" stroke-linecap="round"/>
  </g>`,
};

// Supercarro (vista lateral) vermelho e preto
export const ferrariSVG = (cls = '') => `<svg class="${cls}" viewBox="0 0 220 90" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="frb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a3d"/><stop offset=".55" stop-color="#d0101e"/><stop offset="1" stop-color="#7a0610"/></linearGradient>
    <linearGradient id="frg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd6ff"/><stop offset=".5" stop-color="#2b3a55"/><stop offset="1" stop-color="#0d1320"/></linearGradient>
    <radialGradient id="frw"><stop offset="0" stop-color="#d9dde3"/><stop offset=".45" stop-color="#7d838d"/><stop offset=".55" stop-color="#1a1a1e"/><stop offset="1" stop-color="#050505"/></radialGradient></defs>
  <ellipse cx="110" cy="80" rx="100" ry="6" fill="#0005"/>
  <path d="M8,62 Q6,50 22,46 L58,40 Q78,22 112,20 Q140,19 160,32 L196,40 Q214,44 214,58 L212,66 Q200,70 186,68 L44,70 Q20,70 8,62 Z" fill="url(#frb)" stroke="#4a0308" stroke-width="1.5"/>
  <path d="M66,40 Q84,26 112,25 Q136,25 152,36 L148,42 L70,44 Z" fill="url(#frg)" stroke="#111" stroke-width="1.5"/>
  <path d="M108,26 L104,43" stroke="#111" stroke-width="3"/>
  <path d="M12,58 Q60,54 120,54 Q180,54 212,56 L212,62 Q160,60 110,60 Q60,61 10,63 Z" fill="#111"/>
  <path d="M152,36 L196,42 Q206,44 208,50 L176,48 Z" fill="#111"/>
  <path d="M22,48 Q60,44 100,46" stroke="#ff8a7a" stroke-width="2" fill="none" opacity=".8"/>
  <path d="M160,46 h20" stroke="#111" stroke-width="3"/>
  <rect x="200" y="46" width="12" height="5" rx="2" fill="#ffe9a0"/><rect x="6" y="52" width="8" height="5" rx="2" fill="#ff2a2a"/>
  <path d="M190,30 L212,30 L210,36 L192,38 Z" fill="#111"/>
  <g transform="translate(52 66)"><circle r="17" fill="url(#frw)"/><circle r="6" fill="#d0101e"/><path d="M0,-14 L0,14 M-14,0 L14,0 M-10,-10 L10,10 M10,-10 L-10,10" stroke="#c9ccd2" stroke-width="2"/></g>
  <g transform="translate(170 66)"><circle r="17" fill="url(#frw)"/><circle r="6" fill="#d0101e"/><path d="M0,-14 L0,14 M-14,0 L14,0 M-10,-10 L10,10 M10,-10 L-10,10" stroke="#c9ccd2" stroke-width="2"/></g>
</svg>`;
// Moto hiper esportiva (vista lateral, frente para a direita): carenagem preta de carbono, tanque cromado, quadro treliça verde
export const h2rSVG = (cls = '', id = 'h2') => `<svg class="${cls}" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#c9d2dc"/><stop offset=".6" stop-color="#6d7783"/><stop offset="1" stop-color="#e7edf3"/></linearGradient>
    <linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3d44"/><stop offset=".5" stop-color="#15171b"/><stop offset="1" stop-color="#050506"/></linearGradient>
    <pattern id="${id}k" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#16181c"/><rect width="2" height="2" fill="#23262c"/><rect x="2" y="2" width="2" height="2" fill="#23262c"/></pattern>
    <radialGradient id="${id}d"><stop offset="0" stop-color="#eef2f6"/><stop offset=".7" stop-color="#9aa3ad"/><stop offset="1" stop-color="#5b636d"/></radialGradient></defs>
  <ellipse cx="102" cy="111" rx="92" ry="5" fill="#0005"/>
  ${[[44, 88], [158, 88]].map(([x, y], i) => `<g transform="translate(${x} ${y})">
    <circle r="22" fill="#0b0b0d"/><circle r="17.5" fill="#1c1e22"/><circle r="16" fill="none" stroke="#6fe01f" stroke-width="1.6"/>
    ${i ? `<circle r="11" fill="url(#${id}d)" stroke="#5b636d" stroke-width=".8"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${(8 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(8 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="1.1" fill="#5b636d"/>`).join('')}` : ''}
    ${[0, 72, 144, 216, 288].map((a) => `<path d="M0,0 L${(15 * Math.cos(a * Math.PI / 180)).toFixed(1)},${(15 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#2c2f35" stroke-width="3.2" stroke-linecap="round"/>`).join('')}
    <circle r="3.5" fill="#9aa3ad"/>${i ? '<rect x="3" y="-12" width="8" height="6" rx="2" fill="#b80c18"/>' : ''}</g>`).join('')}
  <path d="M44,88 L92,76 L96,84 L48,94 Z" fill="#2a2d33" stroke="#000" stroke-width="1"/>
  <path d="M146,46 L160,88" stroke="#c9a227" stroke-width="5.5" stroke-linecap="round"/><path d="M144,46 L158,86" stroke="#e8d27a" stroke-width="1.5"/>
  <path d="M86,58 L124,56 L120,90 L90,92 Z" fill="#2a2d33" stroke="#000" stroke-width="1"/>
  <path d="M90,66 h30 M90,74 h30 M90,82 h29" stroke="#3d4148" stroke-width="2"/>
  <path d="M84,54 L96,78 L106,54 L116,76 L126,56 M84,54 L126,54" stroke="#6fe01f" stroke-width="3" fill="none" stroke-linejoin="round"/>
  <circle cx="108" cy="66" r="7" fill="url(#${id}t)" stroke="#4a525c" stroke-width="1"/><circle cx="108" cy="66" r="2.6" fill="#2a2d33"/>
  <path d="M66,82 L96,90 L94,96 L64,88 Z" fill="url(#${id}t)" stroke="#4a525c" stroke-width=".8"/><ellipse cx="65" cy="85" rx="2" ry="3.4" fill="#222"/>
  <path d="M20,44 L40,42 Q60,44 80,48 L86,56 L58,60 Q36,56 20,44 Z" fill="url(#${id}k)" stroke="#000" stroke-width="1.2"/>
  <path d="M26,46 Q52,48 80,52" stroke="#6fe01f" stroke-width="1.6" fill="none"/>
  <path d="M58,48 Q70,42 86,44 L88,50 L62,52 Z" fill="#101114" stroke="#000"/>
  <path d="M84,44 Q96,32 120,34 Q132,36 136,44 L130,54 L86,54 Z" fill="url(#${id}t)" stroke="#4a525c" stroke-width="1.2"/>
  <path d="M92,40 Q106,34 124,37" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".9"/>
  <path d="M128,40 Q148,32 166,44 Q178,52 186,60 L170,64 Q156,66 148,70 L140,86 Q126,92 112,90 L116,74 L128,60 Z" fill="url(#${id}c)" stroke="#000" stroke-width="1.2"/>
  <path d="M130,40 Q138,27 151,30 L157,39 Q145,37 134,43 Z" fill="#2b3a55" stroke="#000" stroke-width="1" opacity=".92"/>
  <path d="M172,58 L186,60 L172,62.5 Z" fill="#cfe9ff"/>
  <path d="M148,52 L166,50 L161,56 Z M146,59 L162,57 L158,63 Z" fill="#0a0a0c" stroke="#4a4d55" stroke-width=".8"/>
  <path d="M134,46 Q156,44 178,56" stroke="#6fe01f" stroke-width="1.8" fill="none"/>
  <path d="M120,86 Q132,80 138,72" stroke="#6fe01f" stroke-width="1.4" fill="none" opacity=".8"/>
</svg>`;
export const VEHICLE_SVG = { ferrari: () => ferrariSVG(), h2r: () => h2rSVG() };
// ===== Arte dos itens exclusivos (para vitrines e cartões) =====
export const EXCL_ART = {
  h2r: () => `<svg class="exclart" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="xhz"><stop offset="0" stop-color="#9dff5c" stop-opacity=".6"/><stop offset="1" stop-color="#3fae00" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#xhz)"/><g transform="translate(2 24) scale(.48)">${h2rSVG('', 'xh').replace(/<\/?svg[^>]*>/g, '')}</g><path class="xzap" d="M14,26 l5,-8 l-1,6 l5,-1 l-6,9 Z" fill="#9dff5c"/><path class="xzap z2" d="M84,24 l-4,-8 l5,5 l2,-6 l1,10 Z" fill="#9dff5c"/></svg>`,
  karambit: () => `<svg class="exclart" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${karambitG('xk')}
    <path class="xzap" d="M84,40 l2,-6 l2,6 l6,2 l-6,2 l-2,6 l-2,-6 l-6,-2 Z" fill="#fff"/><path class="xzap z2" d="M14,60 l1.5,-4 l1.5,4 l4,1.5 l-4,1.5 l-1.5,4 l-1.5,-4 l-4,-1.5 Z" fill="#ffe6ff"/>
  </svg>`,
  umanel: () => `<svg class="exclart" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="xrz"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".8"/><stop offset="1" stop-color="#ff9a1a" stop-opacity="0"/></radialGradient>
      <linearGradient id="xrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#f2c230"/><stop offset=".7" stop-color="#c48a00"/><stop offset="1" stop-color="#7a5200"/></linearGradient></defs>
    <circle cx="50" cy="50" r="46" fill="url(#xrz)"/>
    <ellipse cx="50" cy="54" rx="30" ry="22" fill="none" stroke="url(#xrg)" stroke-width="11"/>
    <ellipse cx="50" cy="54" rx="30" ry="22" fill="none" stroke="#ff6a1a" stroke-width="1.4" stroke-dasharray="3 2.5" opacity=".9"><animate attributeName="opacity" values=".3;1;.3" dur="2s" repeatCount="indefinite"/></ellipse>
    <path d="M26,46 Q50,30 74,46" stroke="#fff8d8" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"/>
    <path class="xzap" d="M80,22 l2,-6 l2,6 l6,2 l-6,2 l-2,6 l-2,-6 l-6,-2 Z" fill="#fff6c9"/><path class="xzap z2" d="M16,78 l1.5,-4 l1.5,4 l4,1.5 l-4,1.5 l-1.5,4 l-1.5,-4 l-4,-1.5 Z" fill="#fff6c9"/>
  </svg>`,
  ferrari: () => `<svg class="exclart" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="xfz"><stop offset="0" stop-color="#ff6b5b" stop-opacity=".6"/><stop offset="1" stop-color="#d0101e" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#xfz)"/><g transform="translate(2 30) scale(.436)">${ferrariSVG().replace(/<\/?svg[^>]*>/g, '')}</g><path class="xzap" d="M18,24 l5,-8 l-1,6 l5,-1 l-6,9 Z" fill="#ffd23c"/><path class="xzap z2" d="M82,26 l-4,-8 l5,5 l2,-6 l1,10 Z" fill="#ffd23c"/></svg>`,
  samehada: () => `<svg class="exclart" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="xsz"><stop offset="0" stop-color="#7fe0ff" stop-opacity=".7"/><stop offset="1" stop-color="#2a8fe0" stop-opacity="0"/></radialGradient>
      <linearGradient id="xsh" x1="0" x2="1"><stop offset="0" stop-color="#6aa3c4"/><stop offset=".5" stop-color="#3d6a8a"/><stop offset="1" stop-color="#25465e"/></linearGradient></defs>
    <circle cx="50" cy="50" r="46" fill="url(#xsz)"/>
    <g transform="rotate(35 50 50)">
      <path d="M41,74 L39,14 Q50,4 62,12 L63,32 Q57,38 59,46 L58,74 Z" fill="url(#xsh)" stroke="#1d3446" stroke-width="2"/>
      ${Array.from({ length: 7 }, (_, r) => Array.from({ length: 3 }, (_, c) => `<path d="M${41 + c * 7 + (r % 2) * 3},${16 + r * 8} q3.5,5 7,0" fill="none" stroke="#a9dcf0" stroke-width="1.5"/>`).join('')).join('')}
      <path d="M40,30 L62,26 M40,50 L60,46" stroke="#e9e2cf" stroke-width="4.5"/>
      <rect x="43" y="74" width="13" height="7" rx="2" fill="#2a2a33"/><rect x="46" y="80" width="7" height="14" rx="2" fill="#3a2a5a"/>
      <circle cx="49.5" cy="96" r="4" fill="#d9d0bf" stroke="#8a826f"/>
    </g>
    <path class="xzap" d="M14,30 q4,-8 8,0 q-4,6 -8,0 Z" fill="#7fe0ff"/><path class="xzap z2" d="M82,70 q4,-8 8,0 q-4,6 -8,0 Z" fill="#7fe0ff"/>
  </svg>`,
  deathnote: () => `<svg class="exclart" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="xdz"><stop offset="0" stop-color="#b46bff" stop-opacity=".7"/><stop offset="1" stop-color="#6a1bff" stop-opacity="0"/></radialGradient>
      <linearGradient id="xdc" x1="0" x2="1"><stop offset="0" stop-color="#34343e"/><stop offset=".5" stop-color="#15151a"/><stop offset="1" stop-color="#050507"/></linearGradient></defs>
    <circle cx="50" cy="50" r="46" fill="url(#xdz)"/>
    <g transform="rotate(-8 50 50)">
      <rect x="26" y="16" width="50" height="68" rx="3" fill="url(#xdc)" stroke="#4a4a58" stroke-width="1.5"/>
      <rect x="74" y="18" width="4" height="64" rx="1" fill="#ece6d4"/>
      <path d="M26,16 v68" stroke="#000" stroke-width="4"/>
      <text x="52" y="45" font-size="10" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" text-anchor="middle" fill="#f4f4f4" letter-spacing=".5">DEATH</text>
      <text x="52" y="58" font-size="10" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" text-anchor="middle" fill="#f4f4f4" letter-spacing=".5">NOTE</text>
      <path d="M34,66 h34" stroke="#ffffff40" stroke-width="1"/>
      <path d="M32,22 h30" stroke="#ffffff30" stroke-width="2" stroke-linecap="round"/>
    </g>
    <path class="xzap" d="M80,22 q4,-8 10,-6 q-6,2 -6,8 Z" fill="#c9a6ff"/>
    <path class="xzap z2" d="M14,74 q-6,-4 -4,-10 q2,6 8,6 Z" fill="#c9a6ff"/>
  </svg>`,
  mjolnir: () => `<svg class="exclart" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="xmj" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f5f9"/><stop offset=".5" stop-color="#9aa3b2"/><stop offset="1" stop-color="#5d6472"/></linearGradient>
      <radialGradient id="xmz"><stop offset="0" stop-color="#bfe9ff" stop-opacity=".9"/><stop offset="1" stop-color="#4da3ff" stop-opacity="0"/></radialGradient></defs>
    <circle cx="50" cy="44" r="44" fill="url(#xmz)"/>
    <g transform="translate(50 54) rotate(-30) scale(.78) translate(-50 -52)">
      <rect x="45" y="40" width="10" height="50" rx="3" fill="#6b3f1d"/>
      ${[52, 60, 68, 76, 84].map((y) => `<path d="M45,${y} l10,5" stroke="#3d2210" stroke-width="2.4"/>`).join('')}
      <circle cx="50" cy="92" r="4.5" fill="#8a929f" stroke="#4a505c" stroke-width="1.6"/>
      <rect x="22" y="14" width="56" height="30" rx="5" fill="url(#xmj)" stroke="#4a505c" stroke-width="2.2"/>
      <rect x="18" y="12" width="8" height="34" rx="3" fill="#7c8492" stroke="#4a505c" stroke-width="1.8"/><rect x="74" y="12" width="8" height="34" rx="3" fill="#7c8492" stroke="#4a505c" stroke-width="1.8"/>
      <path d="M36,21 l4,8 l-4,8 M50,20 v18 M45,25 h10 M64,21 l-4,8 l4,8" stroke="#3a7bd5" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M28,18 h44" stroke="#ffffff99" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <path class="xzap" d="M16,30 l8,-12 l-2,9 l9,-3 l-11,15 Z" fill="#ffe27a" stroke="#ffb300" stroke-width="1"/>
    <path class="xzap z2" d="M84,58 l-4,-13 l5,7 l4,-9 l2,15 Z" fill="#ffe27a" stroke="#ffb300" stroke-width="1"/>
  </svg>`,
};

// Visual aleatório (para parceiros)
export function randomLook(sex) {
  const r = (a) => a[Math.floor(Math.random() * a.length)];
  const tops = CLOTHES.filter((c) => c.slot === 'top' && c.cost < 5000 && (sex === 'f' || c.kind !== 'vestido'));
  const bots = CLOTHES.filter((c) => c.slot === 'bottom' && c.cost < 5000 && (sex === 'f' || c.kind !== 'saia'));
  return {
    sex, skin: Math.floor(Math.random() * SKINS.length),
    hair: r(sex === 'f' ? ['longo', 'rabo', 'coque', 'cacheado', 'black', 'lateral'] : ['curto', 'espetado', 'lateral', 'cacheado', 'black', 'moicano', 'careca']),
    hairColor: Math.floor(Math.random() * 7), eyes: Math.floor(Math.random() * EYE_COLORS.length),
    top: r(tops).id, bottom: r(bots).id, shoes: r(['s_tenis', 's_botas', 's_social', sex === 'f' ? 's_salto' : 's_chinelo']),
    head: Math.random() < 0.2 ? r(['h_bone', 'h_laco', 'h_chapeu']) : null, face: Math.random() < 0.25 ? r(['f_oculos', 'f_sol']) : null, neck: null,
  };
}

// ===== Skins lendárias (inspiradas em arquétipos de anime; nomes e visuais próprios) =====
const P = (kind, c, x = {}) => ({ kind, c, ...x });
export const LEGENDS = [
  // ---- Masculinas ----
  { id: 'l_imperador', sex: 'm', name: 'Imperador dos Mares', bonus: 0.18, aura: null,
    look: { sex: 'm', hair: 'careca', hairColor: '#f2f2f2', beard: 'bigodao', skin: 2 }, pieces: { top: P('regata', '#d9c7a3', { sleeve: 'none' }), bottom: P('calca', '#3a3a46'), shoes: P(null, '#2a1a10'), head: P('faixa', '#1d2b5a'), back: P('capa', '#f2efe6', { c2: '#c9b98f' }) } },
  { id: 'l_capitao', sex: 'm', name: 'Capitão da Tropa de Elite', bonus: 0.15, aura: null,
    look: { sex: 'm', hair: 'lateral', hairColor: '#141414', skin: 0, eyes: 4 }, pieces: { top: P('jaqueta', '#6b4a2b', { sleeve: 'long', c2: '#f4f4f4' }), bottom: P('calca', '#e8e2d4'), shoes: P(null, '#3a2414'), neck: P('cachecol', '#f4f4f4'), back: P('capa', '#2f5a3a') } },
  { id: 'l_lorde', sex: 'm', name: 'Lorde Eterno dos Seis Caminhos', bonus: 0.2, aura: '#8f6bff',
    look: { sex: 'm', hair: 'longo', hairColor: '#e9e9f0', skin: 1, eyes: 5 }, pieces: { top: P('mago', '#f2f0f7', { sleeve: 'long', c2: '#2a2a3a' }), shoes: P(null, '#2a2a3a'), head: P('chifres', '#d9d6e6'), face: P('losango', '#c81d3a') } },
  { id: 'l_sol', sex: 'm', name: 'Avatar da Raposa Solar', bonus: 0.2, aura: '#ffb300',
    look: { sex: 'm', hair: 'espetado', hairColor: '#ffd23c', skin: 1, eyes: 3 }, pieces: { top: P('mago', '#ffb300', { sleeve: 'long', c2: '#2a1a00' }), shoes: P(null, '#2a1a00'), face: P('marcas', '#2a1a00') } },
  { id: 'l_infinito', sex: 'm', name: 'Feiticeiro do Infinito', bonus: 0.2, aura: '#4dd2ff',
    look: { sex: 'm', hair: 'espetado', hairColor: '#f5f7ff', skin: 0, eyes: 3 }, pieces: { top: P('marinheiro', '#1d2238', { sleeve: 'long', c2: '#1d2238', tie: '#1d2238' }), bottom: P('calca', '#1d2238'), shoes: P(null, '#111') , face: P('venda', '#151515') } },
  { id: 'l_maldito', sex: 'm', name: 'Rei Maldito de Quatro Olhos', bonus: 0.2, aura: '#c81d3a',
    look: { sex: 'm', hair: 'espetado', hairColor: '#ff8fbf', skin: 1, eyes: 5 }, pieces: { top: P('kimono', '#f4f1ea', { sleeve: 'long', c2: '#1d1d1d' }), bottom: P('largo', '#1d1d1d'), shoes: P(null, '#1d1d1d'), face: P('marcas', '#1d1d1d') } },
  { id: 'l_fusao', sex: 'm', name: 'Guerreiro da Fusão Suprema', bonus: 0.2, aura: '#b026ff',
    look: { sex: 'm', hair: 'anime', hairColor: '#7a1fbf', skin: 1, eyes: 5 }, pieces: { top: P('jaqueta', '#1d1d24', { sleeve: 'none', c2: '#ffffff' }), bottom: P('largo', '#f2f2f2'), shoes: P(null, '#c81d3a'), neck: P('pingente', '#ffd23c') } },
  { id: 'l_selvagem', sex: 'm', name: 'Guerreiro Selvagem da Floresta', bonus: 0.12, aura: null,
    look: { sex: 'm', hair: 'longo', hairColor: '#1d2b5a', skin: 1, eyes: 2 }, pieces: { top: P('semcamisa', '#000', { sleeve: 'none' }), bottom: P('largo', '#5d6b8a'), shoes: P(null, '#c9b98f'), back: P('katana', '#9aa3b0') } },
  { id: 'l_aguas', sex: 'm', name: 'Espadachim das Águas Calmas', bonus: 0.15, aura: '#4da3ff',
    look: { sex: 'm', hair: 'rabo', hairColor: '#141414', skin: 1, eyes: 3 }, pieces: { top: P('kimono', '#1d2238', { sleeve: 'long', c2: '#8e1b3e' }), bottom: P('largo', '#1d2238'), shoes: P(null, '#f4f1ea'), back: P('katana', '#4da3ff') } },
  { id: 'l_careca', sex: 'm', name: 'Herói Careca Imbatível', bonus: 0.2, aura: '#ffd23c',
    look: { sex: 'm', hair: 'careca', hairColor: '#000', skin: 0, eyes: 5 }, pieces: { top: P('heroi', '#ffd23c', { sleeve: 'long', c2: '#ffd23c' }), bottom: P('calca', '#ffd23c'), shoes: P(null, '#c81d3a'), back: P('capa', '#ffffff') } },
  { id: 'l_simbolo', sex: 'm', name: 'Herói Número Um', bonus: 0.18, aura: '#4da3ff',
    look: { sex: 'm', hair: 'espetado', hairColor: '#ffd23c', skin: 1, eyes: 3 }, pieces: { top: P('heroi', '#2a6bff', { sleeve: 'long', c2: '#e8263f' }), bottom: P('calca', '#2a6bff'), shoes: P(null, '#e8263f') } },
  { id: 'l_patriarca', sex: 'm', name: 'Patriarca de Outro Planeta', bonus: 0.18, aura: null,
    look: { sex: 'm', hair: 'curto', hairColor: '#141414', beard: 'bigode', skin: 1, eyes: 0 }, pieces: { top: P('heroi', '#f4f4f4', { sleeve: 'long', c2: '#c81d3a' }), bottom: P('calca', '#f4f4f4'), shoes: P(null, '#c81d3a'), back: P('capa', '#c81d3a') } },
  { id: 'l_grimorio', sex: 'm', name: 'Guerreiro do Grimório Sombrio', bonus: 0.18, aura: '#4a1d6a',
    look: { sex: 'm', hair: 'espetado', hairColor: '#cfd2d8', skin: 1, eyes: 5 }, pieces: { top: P('regata', '#151515', { sleeve: 'none' }), bottom: P('largo', '#151515'), shoes: P(null, '#151515'), head: P('chifres', '#151515'), face: P('marcas', '#151515'), back: P('espada', '#2a2a33') } },
  { id: 'l_tempo', sex: 'm', name: 'Imperador do Tempo', bonus: 0.2, aura: '#9be7ff',
    look: { sex: 'm', hair: 'cacheado', hairColor: '#d8d2c4', skin: 0, eyes: 1 }, pieces: { top: P('mago', '#f4f4f4', { sleeve: 'long', c2: '#d4a017' }), shoes: P(null, '#3a2414'), neck: P('pingente', '#ffd23c') } },
  { id: 'l_juventude', sex: 'm', name: 'Mestre da Juventude Ardente', bonus: 0.2, aura: '#ff3b3b',
    look: { sex: 'm', hair: 'franja', hairColor: '#141414', skin: 3, eyes: 5 }, pieces: { top: P('camiseta', '#2f8a3a', { sleeve: 'long' }), bottom: P('calca', '#2f8a3a'), shoes: P(null, '#e8a07a'), neck: P('cachecol', '#e8384f') } },
  { id: 'l_floresta', sex: 'm', name: 'Sábio da Floresta Eterna', bonus: 0.2, aura: '#2bc46f',
    look: { sex: 'm', hair: 'longo', hairColor: '#141414', skin: 2, eyes: 0 }, pieces: { top: P('armadura', '#a8322a', { sleeve: 'long', c2: '#1d1d1d' }), bottom: P('largo', '#1d1d24'), shoes: P(null, '#1d1d24'), face: P('marcas', '#c81d3a') } },
  { id: 'l_lampejo', sex: 'm', name: 'Lampejo Dourado', bonus: 0.18, aura: '#ffe27a',
    look: { sex: 'm', hair: 'espetado', hairColor: '#ffd23c', skin: 0, eyes: 3 }, pieces: { top: P('jaqueta', '#5a7a3a', { sleeve: 'long', c2: '#1d2b5a' }), bottom: P('calca', '#1d2b5a'), shoes: P(null, '#1d2b5a'), back: P('capa', '#f4f4f4', { c2: '#e8384f' }) } },
  { id: 'l_leao', sex: 'm', name: 'Leão do Meio-Dia', bonus: 0.2, aura: '#ff9a1f',
    look: { sex: 'm', hair: 'topete', hairColor: '#b8641e', beard: 'bigode', skin: 1, eyes: 0 }, pieces: { top: P('semcamisa', '#000', { sleeve: 'none' }), bottom: P('largo', '#f4f1ea'), shoes: P(null, '#3a2414'), back: P('capa', '#f4f1ea', { c2: '#d4a017', shine: true }) } },
  { id: 'l_ira', sex: 'm', name: 'Dragão da Ira', bonus: 0.2, aura: '#5a2a8a',
    look: { sex: 'm', hair: 'espetado', hairColor: '#f2d27a', skin: 0, eyes: 2 }, pieces: { top: P('jaqueta', '#151515', { sleeve: 'none', c2: '#f4f4f4', tie: '#2bc46f' }), bottom: P('calca', '#1d1d24'), shoes: P(null, '#3a2414'), face: P('marcas', '#151515'), back: P('espada', '#9aa3b0') } },
  { id: 'l_tres_laminas', sex: 'm', name: 'Espadachim de Três Lâminas', bonus: 0.18, aura: null,
    look: { sex: 'm', hair: 'curto', hairColor: '#3a9a4a', skin: 2, eyes: 5 }, pieces: { top: P('kimono', '#2f7a4a', { sleeve: 'long', c2: '#151515' }), bottom: P('largo', '#151515'), shoes: P(null, '#151515'), neck: P('cachecol', '#151515'), back: P('katana', '#e9eef5') } },
  { id: 'l_ar', sex: 'm', name: 'Último Mestre do Ar', bonus: 0.18, aura: '#9be7ff',
    look: { sex: 'm', hair: 'careca', hairColor: '#000', skin: 1, eyes: 1 }, pieces: { top: P('kimono', '#ff8a1f', { sleeve: 'long', c2: '#ffd23c' }), bottom: P('largo', '#ffd23c'), shoes: P(null, '#8a5a2b'), face: P('seta', '#2a74d1') } },
  // ---- Femininas ----
  { id: 'l_princesa', sex: 'f', name: 'Princesa Chifruda Pilota', bonus: 0.18, aura: '#ff4f8f',
    look: { sex: 'f', hair: 'longo', hairColor: '#ff8fbf', skin: 0, eyes: 2 }, pieces: { top: P('heroi', '#e8263f', { sleeve: 'long', c2: '#ffffff' }), bottom: P('calca', '#e8263f'), shoes: P(null, '#ffffff'), head: P('chifres', '#c81d3a') } },
  { id: 'l_oni', sex: 'f', name: 'Oni Desperta', bonus: 0.18, aura: '#ff6bb5',
    look: { sex: 'f', hair: 'longo', hairColor: '#1d1010', skin: 0, eyes: 2 }, pieces: { top: P('kimono', '#ff8fbf', { sleeve: 'long', c2: '#3a1d1d' }), bottom: P('largo', '#3a1d1d'), shoes: P(null, '#c9b98f'), head: P('chifres', '#ffb3cf'), face: P('marcas', '#c81d3a') } },
  { id: 'l_soldado', sex: 'f', name: 'Soldado Implacável', bonus: 0.15, aura: null,
    look: { sex: 'f', hair: 'chanel', hairColor: '#141414', skin: 1, eyes: 4 }, pieces: { top: P('jaqueta', '#6b4a2b', { sleeve: 'long', c2: '#f4f4f4' }), bottom: P('calca', '#e8e2d4'), shoes: P(null, '#3a2414'), neck: P('cachecol', '#c81d3a'), back: P('capa', '#2f5a3a') } },
  { id: 'l_elfa', sex: 'f', name: 'Elfa do Vento', bonus: 0.12, aura: '#7dffb5',
    look: { sex: 'f', hair: 'rabo', hairColor: '#b6e8c9', skin: 0, eyes: 2 }, pieces: { top: P('mago', '#f4f4f4', { sleeve: 'long', c2: '#2bc46f' }), shoes: P(null, '#6b4a2b') } },
  { id: 'l_maga', sex: 'f', name: 'Maga de Tranças Azuis', bonus: 0.12, aura: '#4da3ff',
    look: { sex: 'f', hair: 'tranca', hairColor: '#2a6bff', skin: 0, eyes: 3 }, pieces: { top: P('mago', '#1d2b5a', { sleeve: 'long', c2: '#ffffff' }), shoes: P(null, '#3a2414'), head: P('magochapeu', '#1d2b5a', { c2: '#ffffff' }) } },
  { id: 'l_ruiva', sex: 'f', name: 'Espadachim Ruiva Furiosa', bonus: 0.15, aura: '#ff5d3c',
    look: { sex: 'f', hair: 'longo', hairColor: '#d4381e', skin: 0, eyes: 2 }, pieces: { top: P('jaqueta', '#c81d3a', { sleeve: 'long', c2: '#f4f4f4' }), bottom: P('saia', '#f4f4f4'), shoes: P(null, '#3a2414'), back: P('espada', '#cfd6e0') } },
  { id: 'l_felina', sex: 'f', name: 'Rainha Felina Espadachim', bonus: 0.15, aura: null,
    look: { sex: 'f', hair: 'longo', hairColor: '#3a2414', skin: 5, eyes: 0 }, pieces: { top: P('regata', '#1d1d1d', { sleeve: 'none' }), bottom: P('calca', '#4a3a2a'), shoes: P(null, '#1d1d1d'), head: P('gato', '#3a2414'), back: P('espada', '#cfd6e0') } },
  { id: 'l_curandeira', sex: 'f', name: 'Curandeira Lendária', bonus: 0.18, aura: '#2bc46f',
    look: { sex: 'f', hair: 'chiquinhas', hairColor: '#f2d27a', skin: 0, eyes: 1 }, pieces: { top: P('jaqueta', '#2f7a4a', { sleeve: 'long', c2: '#9aa0a8' }), bottom: P('calca', '#3a3a46'), shoes: P(null, '#1d1d1d'), face: P('losango', '#8f6bff') } },
  { id: 'l_idol', sex: 'f', name: 'Idol Gótica', bonus: 0.12, aura: null,
    look: { sex: 'f', hair: 'chiquinhas', hairColor: '#ffe27a', skin: 0, eyes: 0 }, pieces: { top: P('vestido', '#151515', { sleeve: 'none' }), shoes: P(null, '#151515'), neck: P('corrente', '#cfd6e0'), head: P('laco', '#151515') } },
  { id: 'l_atomica', sex: 'f', name: 'Heroína Atômica', bonus: 0.18, aura: '#ff6bb5',
    look: { sex: 'f', hair: 'chanel', hairColor: '#d4381e', skin: 0, eyes: 3 }, pieces: { top: P('heroi', '#ff6bb5', { sleeve: 'long', c2: '#ffffff' }), bottom: P('calca', '#ff6bb5'), shoes: P(null, '#ffffff') } },
  { id: 'l_navegadora', sex: 'f', name: 'Navegadora dos Sete Mares', bonus: 0.12, aura: null,
    look: { sex: 'f', hair: 'longo', hairColor: '#ff8a3c', skin: 1, eyes: 1 }, pieces: { top: P('camiseta', '#4da3ff', { sleeve: 'none', c2: '#ffffff', stripes: true }), bottom: P('short', '#1d2b5a'), shoes: P(null, '#ffc93c'), neck: P('corrente', '#ffc93c') } },
  { id: 'l_borboleta', sex: 'f', name: 'Espadachim Borboleta', bonus: 0.15, aura: '#b98cff',
    look: { sex: 'f', hair: 'coque', hairColor: '#3a1d4a', skin: 0, eyes: 2 }, pieces: { top: P('kimono', '#151515', { sleeve: 'long', c2: '#c9a9ff' }), bottom: P('largo', '#151515'), shoes: P(null, '#f4f1ea'), head: P('laco', '#b98cff'), back: P('katana', '#c9a9ff') } },
  { id: 'l_amor', sex: 'f', name: 'Espadachim do Amor', bonus: 0.15, aura: '#ff8fbf',
    look: { sex: 'f', hair: 'tranca', hairColor: '#ff8fbf', skin: 0, eyes: 2 }, pieces: { top: P('kimono', '#151515', { sleeve: 'long', c2: '#ff8fbf' }), bottom: P('saia', '#151515'), shoes: P(null, '#f4f1ea'), back: P('katana', '#ff8fbf') } },
];
export const LEGEND = Object.fromEntries(LEGENDS.map((x) => [x.id, x]));
export const LEGEND_COST = 1e6;
