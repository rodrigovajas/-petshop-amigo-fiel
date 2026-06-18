/* =====================================================================
   SCRIPT.JS - PetShop Amigo Fiel
   Fase 2 - Funções JavaScript para tornar o site dinâmico:
     1. Relógio em tempo real + indicador "Aberto/Fechado"
     2. Máscaras de campos (CPF e telefone) no formulário de cadastro
     3. Validação extra do formulário antes do envio
     4. Resumo dinâmico do agendamento (serviço + forma + data/hora)
     5. Travar data mínima do calendário de agendamento (não deixar
        agendar em datas passadas)
     6. Destacar o link da página atual no menu (acessibilidade/UX)
   Todas as funções abaixo só são executadas depois que o HTML
   terminar de carregar (evento DOMContentLoaded), garantindo que os
   elementos já existam na página antes de serem manipulados.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* =================================================================
     1. RELÓGIO EM TEMPO REAL + STATUS DA LOJA (ABERTO/FECHADO)
     Esta função usa o objeto Date do JavaScript para mostrar a hora
     atual do visitante e, com base no horário de funcionamento
     informado no README/contato (Seg-Sex 08h-18h, Sáb 08h-14h),
     informa automaticamente se a loja está aberta ou fechada.
  ================================================================= */
  function atualizarRelogioEStatus() {
    const elementoRelogio = document.getElementById('relogio');
    const elementoStatus = document.getElementById('status-loja');

    // Se os elementos não existirem na página atual, não faz nada
    if (!elementoRelogio || !elementoStatus) return;

    const agora = new Date();

    // Formata a hora no padrão HH:MM:SS (24h), usando o fuso do navegador
    const horaFormatada = agora.toLocaleTimeString('pt-BR', { hour12: false });
    elementoRelogio.textContent = horaFormatada;

    const diaSemana = agora.getDay();     // 0 = domingo ... 6 = sábado
    const horaAtual = agora.getHours();
    const minutoAtual = agora.getMinutes();
    const minutosDesdeMeiaNoite = horaAtual * 60 + minutoAtual;

    let aberto = false;

    if (diaSemana >= 1 && diaSemana <= 5) {
      // Segunda (1) a sexta (5): 08h00 às 18h00
      aberto = minutosDesdeMeiaNoite >= (8 * 60) && minutosDesdeMeiaNoite < (18 * 60);
    } else if (diaSemana === 6) {
      // Sábado: 08h00 às 14h00
      aberto = minutosDesdeMeiaNoite >= (8 * 60) && minutosDesdeMeiaNoite < (14 * 60);
    } else {
      // Domingo: fechado
      aberto = false;
    }

    if (aberto) {
      elementoStatus.textContent = 'Estamos ABERTOS agora';
      elementoStatus.classList.remove('fechado');
      elementoStatus.classList.add('aberto');
    } else {
      elementoStatus.textContent = 'Estamos FECHADOS agora';
      elementoStatus.classList.remove('aberto');
      elementoStatus.classList.add('fechado');
    }
  }

  // Atualiza imediatamente ao carregar a página...
  atualizarRelogioEStatus();
  // ...e depois a cada 1 segundo, para o relógio "andar" sozinho.
  setInterval(atualizarRelogioEStatus, 1000);


  /* =================================================================
     2. SAUDAÇÃO DINÂMICA CONFORME O HORÁRIO DO DIA
     Exemplo simples de função temporal: troca a mensagem de
     boas-vindas na página inicial de acordo com o período do dia.
  ================================================================= */
  function exibirSaudacao() {
    const elementoSaudacao = document.getElementById('saudacao-dinamica');
    if (!elementoSaudacao) return;

    const hora = new Date().getHours();
    let saudacao;

    if (hora >= 5 && hora < 12) {
      saudacao = 'Bom dia';
    } else if (hora >= 12 && hora < 18) {
      saudacao = 'Boa tarde';
    } else {
      saudacao = 'Boa noite';
    }

    elementoSaudacao.textContent = saudacao + '! Bem-vindo ao PetShop Amigo Fiel.';
  }
  exibirSaudacao();


  /* =================================================================
     3. DESTACAR O LINK DA PÁGINA ATUAL NO MENU DE NAVEGAÇÃO
     Ajuda tanto na usabilidade (usuário sabe em que página está)
     quanto na acessibilidade (atributo aria-current usado por
     leitores de tela).
  ================================================================= */
  function marcarPaginaAtiva() {
    const paginaAtual = window.location.pathname.split('/').pop() || 'index.html';
    const linksMenu = document.querySelectorAll('.navbar-nav .nav-link');

    linksMenu.forEach(function (link) {
      const hrefLink = link.getAttribute('href');
      if (hrefLink === paginaAtual) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }
  marcarPaginaAtiva();


  /* =================================================================
     4. MÁSCARAS DE CAMPOS DO FORMULÁRIO DE CADASTRO (CPF e TELEFONE)
     As máscaras melhoram a experiência de preenchimento e ajudam a
     padronizar o dado digitado pelo cliente.
  ================================================================= */
  function aplicarMascaraCPF(campo) {
    let valor = campo.value.replace(/\D/g, '').slice(0, 11); // só números, máx. 11
    if (valor.length > 9) {
      valor = valor.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
    } else if (valor.length > 6) {
      valor = valor.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
    } else if (valor.length > 3) {
      valor = valor.replace(/(\d{3})(\d{1,3})/, '$1.$2');
    }
    campo.value = valor;
  }

  function aplicarMascaraTelefone(campo) {
    let valor = campo.value.replace(/\D/g, '').slice(0, 11); // só números, máx. 11
    if (valor.length > 10) {
      valor = valor.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    } else if (valor.length > 6) {
      valor = valor.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    } else if (valor.length > 2) {
      valor = valor.replace(/(\d{2})(\d{0,5})/, '($1) $2');
    } else if (valor.length > 0) {
      valor = valor.replace(/(\d{0,2})/, '($1');
    }
    campo.value = valor;
  }

  const campoCPF = document.getElementById('cpf');
  if (campoCPF) {
    campoCPF.addEventListener('input', function () {
      aplicarMascaraCPF(campoCPF);
    });
  }

  const campoTelefone = document.getElementById('telefone');
  if (campoTelefone) {
    campoTelefone.addEventListener('input', function () {
      aplicarMascaraTelefone(campoTelefone);
    });
  }


  /* =================================================================
     5. CALENDÁRIO DE AGENDAMENTO: IMPEDIR DATA PASSADA
     Define dinamicamente o atributo "min" do campo de data como o
     dia de hoje, evitando que o cliente agende banho/tosa em uma
     data que já passou.
  ================================================================= */
  const campoDataAgendamento = document.getElementById('data-agendamento');
  if (campoDataAgendamento) {
    const hoje = new Date();
    const anoAtual = hoje.getFullYear();
    const mesAtual = String(hoje.getMonth() + 1).padStart(2, '0');
    const diaAtual = String(hoje.getDate()).padStart(2, '0');
    campoDataAgendamento.setAttribute('min', anoAtual + '-' + mesAtual + '-' + diaAtual);
  }


  /* =================================================================
     6. MOSTRAR/ESCONDER CAMPO DE ENDEREÇO PARA TELE-BUSCA
     Se o cliente escolher "Tele-busca" como forma de agendamento, o
     campo de endereço de busca se torna obrigatório e visível. Se
     escolher "Entrega no local", o campo é escondido.
  ================================================================= */
  const opcoesFormaAgendamento = document.querySelectorAll('input[name="forma-agendamento"]');
  const blocoEnderecoBusca = document.getElementById('bloco-endereco-busca');
  const campoEnderecoBusca = document.getElementById('endereco-busca');

  function atualizarVisibilidadeEndereco() {
    if (!blocoEnderecoBusca || !campoEnderecoBusca) return;

    const opcaoSelecionada = document.querySelector('input[name="forma-agendamento"]:checked');
    if (opcaoSelecionada && opcaoSelecionada.value === 'telebusca') {
      blocoEnderecoBusca.classList.remove('d-none');
      campoEnderecoBusca.setAttribute('required', 'required');
    } else {
      blocoEnderecoBusca.classList.add('d-none');
      campoEnderecoBusca.removeAttribute('required');
      campoEnderecoBusca.value = '';
    }
  }

  opcoesFormaAgendamento.forEach(function (opcao) {
    opcao.addEventListener('change', atualizarVisibilidadeEndereco);
  });
  atualizarVisibilidadeEndereco(); // garante o estado correto ao carregar a página


  /* =================================================================
     7. RESUMO DINÂMICO DO AGENDAMENTO
     Conforme o cliente preenche o serviço, a forma de agendamento e
     a data/hora, um resumo é atualizado em tempo real na tela,
     dando um retorno visual imediato (feedback) sobre o que foi
     escolhido até o momento.
  ================================================================= */
  const resumoAgendamento = document.getElementById('resumo-agendamento');

  function atualizarResumoAgendamento() {
    if (!resumoAgendamento) return;

    const servicoSelecionado = document.querySelector('input[name="servico"]:checked');
    const formaSelecionada = document.querySelector('input[name="forma-agendamento"]:checked');
    const dataSelecionada = campoDataAgendamento ? campoDataAgendamento.value : '';
    const horaSelecionada = document.getElementById('hora-agendamento')
      ? document.getElementById('hora-agendamento').value
      : '';

    const textoServico = servicoSelecionado ? servicoSelecionado.value : 'não selecionado';
    const textoForma = formaSelecionada
      ? (formaSelecionada.value === 'telebusca' ? 'Tele-busca (buscamos seu pet)' : 'Entrega no local pelo tutor')
      : 'não selecionada';

    let textoData = 'não selecionada';
    if (dataSelecionada) {
      const partesData = dataSelecionada.split('-'); // formato AAAA-MM-DD
      textoData = partesData[2] + '/' + partesData[1] + '/' + partesData[0];
    }

    const textoHora = horaSelecionada || 'não selecionado';

    resumoAgendamento.innerHTML =
      '<strong>Resumo do seu agendamento:</strong><br>' +
      'Serviço: ' + textoServico + '<br>' +
      'Forma: ' + textoForma + '<br>' +
      'Data: ' + textoData + ' &nbsp;&nbsp; Horário: ' + textoHora;
  }

  // Escuta mudanças em todos os campos relevantes do agendamento
  document.querySelectorAll('input[name="servico"], input[name="forma-agendamento"]')
    .forEach(function (campo) {
      campo.addEventListener('change', atualizarResumoAgendamento);
    });

  if (campoDataAgendamento) {
    campoDataAgendamento.addEventListener('change', atualizarResumoAgendamento);
  }

  const campoHoraAgendamento = document.getElementById('hora-agendamento');
  if (campoHoraAgendamento) {
    campoHoraAgendamento.addEventListener('change', atualizarResumoAgendamento);
  }

  atualizarResumoAgendamento(); // mostra o resumo inicial (tudo "não selecionado")


  /* =================================================================
     8. VALIDAÇÃO DO FORMULÁRIO ANTES DO ENVIO
     Mesmo usando atributos HTML5 (required, pattern, type="email"
     etc.), adicionamos uma verificação extra em JavaScript para dar
     uma mensagem amigável e impedir o envio caso algo esteja errado,
     usando as classes de validação do Bootstrap.
  ================================================================= */
  const formularioCadastro = document.getElementById('form-cadastro');

  if (formularioCadastro) {
    formularioCadastro.addEventListener('submit', function (evento) {
      let formularioValido = true;

      // Validação nativa do HTML5 (required, type, pattern, min, max...)
      if (!formularioCadastro.checkValidity()) {
        formularioValido = false;
      }

      // Verifica se ao menos um serviço foi marcado
      const servicoMarcado = document.querySelector('input[name="servico"]:checked');
      if (!servicoMarcado) {
        formularioValido = false;
      }

      // Verifica se a forma de agendamento foi marcada
      const formaMarcada = document.querySelector('input[name="forma-agendamento"]:checked');
      if (!formaMarcada) {
        formularioValido = false;
      }

      if (!formularioValido) {
        evento.preventDefault();
        evento.stopPropagation();
      }

      // Adiciona as classes de validação visual do Bootstrap
      formularioCadastro.classList.add('was-validated');

      if (formularioValido) {
        evento.preventDefault(); // como não há servidor real, apenas simulamos o envio
        const mensagemSucesso = document.getElementById('mensagem-sucesso-cadastro');
        if (mensagemSucesso) {
          mensagemSucesso.classList.remove('d-none');
          mensagemSucesso.focus(); // leva o foco para a mensagem, ajudando leitores de tela
          formularioCadastro.reset();
          formularioCadastro.classList.remove('was-validated');
          atualizarVisibilidadeEndereco();
          atualizarResumoAgendamento();
        }
      }
    });
  }

});
