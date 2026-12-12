# Sigillum 2.0

Abra **SIGILLUM-2.0.html** no navegador para jogar offline. No início, escolha um nome real ou fictício e uma caneta. A caneta propõe o material e as cores. O painel de aparência permite ajustá-los antes de entrar e em cada altar, separadamente.

- **Altar de sigilos** mantém a geração, o desenho, a gnose, as destruições e a exportação de PNG.
- **Altar ritual** começa com um pano de septagrama e acessórios para compor a mesa.
- **Altar de divinação** começa com cinco cartas aleatórias viradas para baixo. Depois de revelar uma carta, use **Ver carta de perto**.
- **Altar de poções** disponibiliza caldeirão, colher e frascos. Experimente misturas, arraste um frasco sobre a poção e edite seu rótulo com texto, desenho ou runas.

Na categoria **Oferendas**, toque na cornucópia para derramar duas frutas e duas moedas avulsas. Peças podem ser movidas e encaixadas nos pratos. Arraste moedas ao saco e use as ações do saco para tirar uma ou esvaziá-lo. Toque numa moeda para jogar cara ou coroa. O pão tem quatro porções e o cálice recebe vinho ou poção. **Provar poção** gasta um gole e dispara o efeito da mistura.

**Compartilhar poção** envia o arquivo pela opção de compartilhamento do aparelho, quando disponível. Nos demais casos, baixa um `.pocao.json` para você enviar. Quem receber pode usar **Importar poção** em qualquer altar. O arquivo guarda apenas o tipo de frasco, a mistura, os goles restantes e o rótulo.

**PNG da mesa** fotografa a cena em 1920 × 1080. Selecione uma peça para baixar um PNG com fundo transparente, ou abra **Ver detalhes**. Os rótulos e os sigilos em andamento também têm ampliação de até 5×. As oferendas animais têm uma opção visual de gore estilizado, desligada ao abrir o jogo ou ao importar um save.

Clique no caderno para mudar o título, escolher a capa e escrever anotações. Clique na lixeira para descartar o objeto selecionado ou arraste-o até ela. **Desfazer último descarte** devolve o objeto. A opção de restaurar a montagem fica dentro de **Aparência do altar**.

**Salvar altares** baixa um JSON com o perfil, a montagem dos quatro altares, as anotações, as poções e os rótulos. **Carregar save** importa esse arquivo e reabre o último altar visitado. A intenção privada, o desenho em andamento e o relógio da gnose pertencem à sessão. Para guardar um sigilo finalizado, use a exportação em PNG. Cada vela mantém seu horário de início no save.

O **Campo de treino** inclui um boneco em seis materiais, um painel de traçado e 100 feitiços nomeados. A seção **Equipáveis e presenças** personaliza varinha e cajado. O **Grimório** cataloga 179 presenças possíveis, descobre nomes nas inscrições e nos textos, e pode ser baixado com as anotações e o nome do magista. Use **Desfazer fusão** se quiser recuperar os textos após a convergência. A versão completa do guia está em **Guia-Sigillum-2.0.pdf**.

As velas podem ser apagadas e reacendidas. O sacrifício virtual libera uma essência de luz. **Revivare** e a mistura virtual de sálvia com sementes de romã recuperam a oferenda. Dentro da lupa, rótulos são renderizados novamente em alta resolução.

Na **Ala Dracônica**, adote um ovo de guardião ou leve-o do inventário para o berçário. Cada ovo tem afinidades próprias e a ficha dá uma pista. Quando nascer, a carta PNG pode ser baixada no pátio. Para mandar uma ordem, digite **Nome: ordem**. Só o dono dá ordens, a partir do nível 25. Use o comedouro para deixar frutas ou animais virtuais vivos disponíveis. Adultos de linhagens compatíveis podem gerar ovos híbridos.

**Teste pronto.** Abra o jogo, clique em Carregar save e escolha **Agente-Sol-Sigillum-2.0.json**. Ele inclui as 14 espécies ancestrais no nível 100, o grimório completo, materiais e poções de teste. O manual inclui o apêndice com as condições de cada ovo.

**Cartas e saves.** Compartilhe a carta como PNG original de arquivo. A revisão e a identidade bloqueiam duplicatas conhecidas pelo mesmo navegador. O jogo offline não dispõe de um registro global entre aparelhos. Em caso de mudança de navegador ou de limpeza de dados, guarde também seu save JSON. O autosave e o aviso de saída dependem do suporte do navegador. Intenções e desenhos de sigilos não entram nos saves.

Para instalar no site, copie **aleteia/sigilo/ritual/** deste pacote para o mesmo caminho no projeto. O jogo usa `ritual/index.html` e a galeria usa `ritual/efeitos.html`. A pasta `assets` acompanha esses arquivos. **PREVIA-EFEITOS.html** abre a galeria sem servidor.
