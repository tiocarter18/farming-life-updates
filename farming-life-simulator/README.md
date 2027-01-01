# Farming Life Simulator — Carter Interactive
Versão 0.18.0 • Protótipo web em português

## Jogar
Abra a versão independente Farming-Life-Simulator.html no Chrome ou Edge atualizado, em um dispositivo que suporte WebGL 2. Também é possível jogar após publicar o projeto na Vercel.

### Controles
- Toque/clique em um dos quatro talhões para selecionar.
- Plante milho ou soja, aguarde a maturação e clique em Colher.
- Venda milho, soja, leite e ovos no Mercado.
- Compre animais e tratores nos respectivos menus. Um trator principal percorre os talhões; os adicionais ficam estacionados.
- Arraste a paisagem para mover a câmera; use a roda do mouse, gesto de pinça ou os botões +/− para zoom.
- No PC, WASD ou setas movem a câmera.
- As plantações levam 45–60 segundos para crescer; animais produzem a cada 30 segundos.
- O estoque comporta 500 unidades. Venda produtos para liberar espaço.
- O progresso é salvo automaticamente no armazenamento local do navegador. Navegação privada e limpeza do armazenamento podem apagar o progresso.

## Publicar na Vercel
1. Extraia o ZIP.
2. Crie um repositório no GitHub, por exemplo farming-life-simulator.
3. Envie os arquivos e a pasta src do projeto ao repositório (incluindo package.json, package-lock.json, index.html e vercel.json).
4. Na Vercel, escolha Add New → Project e importe o novo repositório.
5. Use o preset Vite. O build é npm run build e a pasta de saída é dist.
6. Clique em Deploy. Não é necessário configurar variáveis de ambiente.

## Executar no PC
Instale Node.js 20.19+ ou 22.12+.
```
npm ci
npm run dev
```
Abra o endereço que o Vite mostrar. Para produção: npm run build.

## Atualizador Android (v0.8)

- Em Configurações → Atualizações do jogo, toque em Configurar servidor Vercel e cole o endereço HTTPS de produção do projeto de atualizações publicado. A versão é consultada em latest.json.
- Verifica ao abrir o jogo e periodicamente; o Android agenda consultas em segundo plano aproximadamente a cada hora, sujeito à bateria, rede, permissões e políticas de segundo plano. Notificação do sistema apenas se permitida. O aviso no jogo funciona mesmo sem permissão de notificações.
- Baixa o APK no app, confere SHA-256, nome do pacote, versão superior e assinatura digital compatível. Exige confirmação no instalador Android. O jogo não instala silenciosamente, e a primeira atualização pode exigir autorização de instalação desta fonte.
- O servidor deve estar online, com HTTPS e acesso público ao manifesto e APK. URLs de download devem ser do mesmo endereço de origem. A publicação inicial v0.8 não dispara um aviso de nova versão para usuários já na v0.8; futuras versões precisam ser publicadas no servidor.
- Recurso exclusivo do APK Android. A versão web informa que o instalador automático não está disponível.
- Validação: compilação do wrapper nativo, teste de URL/HTTPS/hash, interface de atualização simulada, verificação de integridade do pacote, manifesto e assinatura. A notificação, o download real e a instalação ainda devem ser testados no Android, após publicar o servidor.

## Gráficos e animais (v0.7)

- Modelos articulados e mais detalhados de vacas de pelagem malhada e marrom, com cabeça, olhos, focinho, orelhas, patas, cauda, úbere e chifres em uma variante. Galinhas com penas, asas, cauda, crista, bico e pernas. Caminhada, balanço de cauda, pastagem e bicadas animadas.
- Texturas fotográficas originais de capim, pelagem, penas e solo, reflexos ambientais, plantas com folhas mais naturais, vegetação em instâncias, lago com ondulações, telhas, detalhes de casas e novos tratores com cabine e pneus modelados.
- No menu Animais, toque em Ver vacas ou Ver galinhas para aproximar a câmera; o zoom máximo aumentou.
- Mantém a logo, áudio, abertura e progresso das versões anteriores. Os modelos são 3D procedurais detalhados, não digitalizações fotorealistas.
- Testes de geometria/animacão com Three.js e renderizador simulado, fluxo de compra, redimensionamento/plantio e persistência aprovados; desempenho e aparência física no Android ainda necessitam teste visual real.

## Abertura aprimorada (v0.6)

- 18 segundos; trilha instrumental original sincronizada à abertura, com gradação e finalização suaves. A música para ao pular ou terminar a cena. Se o dispositivo bloquear autoplay, toque em Ativar som.
- Textura de solo de aparência fotográfica, panorama rural ao amanhecer, reflexos na lataria, vidros de cabine, detalhes de pneus e máquinas, soja com vagens e folhas, poeira suave e composição cinematográfica.
- A cena continua sendo uma animação 3D renderizada em tempo real, não um vídeo filmado nem um render fotorealista garantido. Texturas e música estão incorporadas ao APK, offline.
- Verificados: geometria e cronologia com renderizador simulado, lógica de sincronização da trilha com contexto de áudio simulado, arquivos de mídia decodificáveis, compilação e assinatura digital. Teste visual/auditivo em aparelho real ainda necessário.

## Abertura cinematográfica (v0.5)

- Emblema futurista Carter Inc. (imagem da marca do proprietário) ao iniciar.
- Cutscene 3D de aproximadamente 15 segundos, com plantio de soja por trator e plantadeira, transição de temporada, colheita pela colheitadeira e trator com carreta. Câmera animada, poeira e retirada progressiva da lavoura.
- Abertura automática, independente do mapa e do progresso salvo. Use Pular abertura para jogar imediatamente. Toque em Ativar som para permitir o áudio no navegador/WebView. A logo e os recursos anteriores permanecem inalterados.
- Teste de geometria e sequência com renderizador simulado, compilação e assinatura do APK verificados; renderização e áudio em aparelho Android precisam de teste real.

## Construção e edição do mapa (v0.4)

- Selecione Construir, depois Casa (R$ 4.500) ou Galpão (R$ 7.000). Toque no terreno para escolher o local; a marca verde indica uma área válida. Confirme para comprar.
- No mesmo modo, toque num talhão, casa ou galpão e use +/− em Largura e Comprimento. Use Mover no mapa para reposicionar.
- Talhões devem estar vazios para redimensionar/mover; colha antes. Custo das sementes e produção variam conforme a área. Redimensionamento e movimentação são gratuitos.
- Construções não podem ocupar estradas, campos existentes, cercados, lago, árvores ou outras construções. O limite de construção é de 20 imóveis. Casas e galpões (inclusive os dois originais) são editáveis; silos, cercados e galinheiro são elementos fixos. O galpão não altera a capacidade do armazém nesta versão.
- O salvamento anterior é migrado automaticamente para o novo formato.
- Validação: lógica de migração, dimensões, geometria Three.js com renderizador simulado, movimentação, área inválida, compra, cancelamento, custo de plantio e persistência verificados. Teste visual em Android real ainda necessário.

## Identidade visual (v0.3)

Nova arte original com trator, paisagem brasileira e monograma FL, aplicada ao ícone, favicon e tela de abertura.

## Som (v0.2)

- Áudio ambiente rural, motor diesel durante o trabalho, mugidos e cacarejos periódicos, efeitos de plantio, colheita, venda e seleção.
- Toque na tela para liberar a reprodução. Use o botão de alto-falante ou o controle de volume em Configurações. O áudio é empacotado no aplicativo, sem internet.

## Escopo desta versão
Jogo original em 3D procedural com Three.js: cenário rural brasileiro, modelos de baixa/média complexidade, iluminação, sombras e texturas. Não inclui modelos fotorealistas de máquinas, multiplayer, login, servidor ou salvamento em nuvem. O dia/noite avança enquanto o jogo está ativo; plantações e produção animal consideram o tempo transcorrido. O progresso de cada navegador é independente.

Validação: compilação de produção OK; lógica de plantio, crescimento, colheita, venda, animais, compras e salvamento testada com geometria real Three.js e renderizador simulado. Renderização real e desempenho em celulares ainda precisam de teste em navegador WebGL 2, pois o Chromium do ambiente de desenvolvimento não pôde ser iniciado.

## Novidades v0.9
- Efeito sonoro original de clique em botões, inclusive menus dinâmicos, controles da câmera e atualizador. Respeita volume e mudo.

## Novidades v0.10
- Tomate, batata, trigo, cenoura e beterraba: sementes, crescimento, colheita, estoque e venda.
- Trabalhadores 3D animados nos talhões, com caminhada e ferramentas. São uma representação visual; não há salários nem contratação nesta versão.
- Migração dos estoques existentes sem substituir o progresso.

## Novidades v0.11
- Até 16 funcionários: contratar/dispensar, salário diário e crescimento mais rápido.
- Caminhões graneleiros, colheitadeira e plantadeira com efeitos na economia.
- Compra de talhões até 8; dimensões e salvamento mantidos.
- Chuva dinâmica, irrigação paga, umidade e efeitos de crescimento.
- Porcos, cavalos e ovelhas com produção e venda.
- Veículos têm movimento automático; não existe direção manual.

## Novidades v0.12
- Abertura original 3D em 18 segundos: trator verde e amarelo com identificação John Deere, semeadura, colheita e carregamento, caminhão estilo Scania 6x4 com carreta graneleira e transporte da safra. Câmera em movimento, iluminação, sombras, partículas de poeira e grãos. Mantém a trilha original e o logo Carter INC. Não utiliza recursos de Farming Simulator 22.

## Novidades v0.13
- Mapa de 420 × 420 m de jogo, estradas estendidas, lagos, bosques e até 12 talhões e 36 construções.
- Catálogo de 10 construções, inclusive armazém, silos, garagem, oficina, estábulo, serraria, torre de água e moinho. Armazéns e silos ampliam o estoque; serraria melhora o preço da madeira; torre reduz custo de irrigação.
- Gestão florestal: seleção de árvores de cultivo, animação de corte, toras armazenadas, venda no mercado e persistência do corte.

## Novidades v0.14
- Vila ao norte do mapa, com ruas iluminadas à noite, janelas acesas e pedestres animados. Botão de câmera "Visitar cidade".
- Armazém inicial de 2.000 unidades; cada armazém construído adiciona 600 e cada silo, 400.
- Construir → Estradas: terra (R$ 35/m) ou concreto (R$ 70/m), segmentos de 8 a 64 m, rotacionáveis; interseções permitidas, obstáculos protegidos e salvamento local.
- Calendário interno acelerado com estações do Hemisfério Sul e clima simulado de Rondônia; chuva, nublado, tempo firme, temperatura e vegetação sazonal.

## Novidades v0.15
- Construir → Selecionar objeto (ou toque no mapa) → Mover no mapa. Grátis, com prévia e verificação de espaço. Casas urbanas, construções rurais, talhões mesmo plantados, árvores visíveis e estradas originais ou compradas podem mudar de lugar. Os depósitos e cercados técnicos fixos ficam como referência do mapa.
- O relógio, calendário e duração do clima podem mudar entre 0,5×, 1×, 2×, 5× e 10×. O crescimento das plantações e produção animal continuam no ritmo normal. Preferência salva.
- Chuva com partículas em todo o mapa, camada de detalhe próxima à câmera, respingos e superfícies úmidas; botões redesenhados.
- Pedestres e iluminação acompanham as estradas. Veículos continuam utilizando os trajetos operacionais predefinidos.

## Novidades v0.16 — Realistic Graphics
- Câmera isométrica com interpolação de posição, zoom, rotação e inclinação; girar com botão direito ou gesto de dois dedos. V alterna primeira pessoa.
- Primeira pessoa: joystick, arrastar para olhar, corrida e salto; WASD/setas, Shift e Espaço no PC; colisão horizontal com árvores, casas, estruturas e área externa. Não é possível entrar em interiores.
- Qualidade baixa, média, alta e ultra, além de sensibilidade da câmera salvas localmente.
- Texturas fotográficas existentes com relevo aprimorado, folhas com veios, vento por shader, céu com nuvens procedurais e luz variável, reflexos ambientais na água e poças, ondulações, detalhes adicionais nos veículos. Reflexos ambientais são aproximados (não ray tracing).

## Novidades v0.17 — Nature & Clouds
- Árvores com troncos afunilados, textura de casca em relevo, galhos, copas irregulares e folhas individuais adicionais em Alta/Ultra. Pinheiros com cinco camadas trabalhadas. IDs, posições, corte e inventário anteriores preservados.
- Vegetação ajustável por qualidade: 2.300 tufos (Baixa), 4.400 (Média), 6.600 (Alta) e até 24.000 (Ultra) no mapa; Ultra também adiciona até 4.800 plantas de folhas largas e 3.600 tufos locais próximos à câmera. As áreas construídas, estradas e plantios permanecem desobstruídos.
- Nuvens procedurais multicamadas animadas, com sombreamento direcional, detalhes de borda e coloração de acordo com sol, chuva e horário; níveis gráficos controlam a complexidade. Efeito aproximado de volume, não ray tracing.

## Novidades v0.18 — Performance Update
- Configurações → Desempenho e FPS: metas de 30, 60, 90 e 120 FPS, otimização adaptativa ligada por padrão e contador de FPS opcional.
- Resolução dinâmica e redução temporária de níveis gráficos quando a taxa de quadros ficar abaixo da meta. A preferência de qualidade original permanece salva. FPS depende do dispositivo e da frequência da tela.
- Vegetação em setores com descarte por frustum; simplificação das copas distantes, redução de galhos e folhas extras à distância. Visão geral do mapa reduz a densidade fora da escala de visualização.
- Sombras atualizadas em frequência adaptada à qualidade; chuva com quantidade de partículas ajustável; redução da frequência das animações distantes. Os salvamentos e a mecânica permanecem compatíveis.
