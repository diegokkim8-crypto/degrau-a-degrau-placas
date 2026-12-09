// =====================================================================
// DESAFIO DEGRAU A DEGRAU · VERSÃO PLACAS
// Dados do projeto Firebase (cole aqui o firebaseConfig do console).
// =====================================================================
window.DDG = {
  firebase: {
    apiKey: "COLE_AQUI",
    authDomain: "SEU-PROJETO.firebaseapp.com",
    projectId: "SEU-PROJETO",
    storageBucket: "SEU-PROJETO.appspot.com",
    messagingSenderId: "COLE_AQUI",
    appId: "COLE_AQUI"
  },
  // Degraus de cada andar (o 1º andar tem 12; do 2º ao 6º, 10)
  degraus: { 1: 12, 2: 10, 3: 10, 4: 10, 5: 10, 6: 10 },
  minEntreAndaresSeg: 5,     // tempo mínimo entre check-ins em andares diferentes
  intervaloMesmoAndarMin: 30, // intervalo no mesmo andar
  fuso: "America/Sao_Paulo"
};
