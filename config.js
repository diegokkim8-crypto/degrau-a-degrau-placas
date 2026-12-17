// =====================================================================
// DESAFIO DEGRAU A DEGRAU · VERSÃO PLACAS
// Dados do projeto Firebase (cole aqui o firebaseConfig do console).
// =====================================================================
window.DDG = {
  firebase: {
    apiKey: "AIzaSyDQi8T1g-Qell183zOcTL6ZeNtughw1doc",
    authDomain: "degrau-placas.firebaseapp.com",
    projectId: "degrau-placas",
    storageBucket: "degrau-placas.firebasestorage.app",
    messagingSenderId: "69359379052",
    appId: "1:69359379052:web:545823ae78da51e3b76e49"
  },
  // Degraus de cada andar (o 1º andar tem 12; do 2º ao 5º, 10)
  degraus: { 1: 12, 2: 10, 3: 10, 4: 10, 5: 10 },
  andares: 5,
  minEntreAndaresSeg: 5,     // tempo mínimo entre check-ins em andares diferentes
  intervaloMesmoAndarMin: 60, // intervalo no mesmo andar (o painel pode mudar em Ajustes)
  fuso: "America/Sao_Paulo"
};
