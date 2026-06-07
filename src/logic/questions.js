export const questions = [
  // --- GEOGRAFÍA & PAÍSES ---
  { text: "¿Cuál es el río más largo del mundo?", options: ["Nilo", "Amazonas", "Misisipi"], correct: 1 },
  { text: "¿En qué país se encuentra la torre de Pisa?", options: ["Francia", "Italia", "España"], correct: 1 },
  { text: "¿Cuál es el país más poblado del mundo?", options: ["India", "China", "Estados Unidos"], correct: 0 }, // actualizado
  { text: "¿Qué océano es el más grande del mundo?", options: ["Atlántico", "Índico", "Pacífico"], correct: 2 },
  { text: "¿Cuál es la capital de Japón?", options: ["Kioto", "Osaka", "Tokio"], correct: 2 },
  { text: "¿Qué país tiene forma de bota?", options: ["Grecia", "Italia", "Chile"], correct: 1 },

  // --- CIENCIA & NATURALEZA ---
  { text: "¿Cuál es el planeta más grande del Sistema Solar?", options: ["Saturno", "Júpiter", "Neptuno"], correct: 1 },
  { text: "¿Qué tipo de animal es la ballena azul?", options: ["Pez", "Mamífero", "Anfibio"], correct: 1 },
  { text: "¿Cuál es el elemento químico del agua?", options: ["CO2", "H2O", "NaCl"], correct: 1 },
  { text: "¿Qué gas absorben las plantas para hacer la fotosíntesis?", options: ["Oxígeno", "Dióxido de carbono", "Nitrógeno"], correct: 1 },
  { text: "¿Cuántos huesos tiene el cuerpo humano adulto?", options: ["206", "300", "150"], correct: 0 },
  { text: "¿Cuál es el metal más caro del mundo?", options: ["Oro", "Platino", "Rodio"], correct: 2 },

  // --- HISTORIA & ARTE ---
  { text: "¿Quién pintó la Mona Lisa?", options: ["Leonardo da Vinci", "Pablo Picasso", "Vincent van Gogh"], correct: 0 },
  { text: "¿En qué año se descubrió América?", options: ["1492", "1588", "1776"], correct: 0 },
  { text: "¿Quién fue el primer presidente de los Estados Unidos?", options: ["Abraham Lincoln", "George Washington", "Thomas Jefferson"], correct: 1 },
  { text: "¿Qué civilización construyó las pirámides de Guiza?", options: ["Los Mayas", "Los Romanos", "Los Egipcios"], correct: 2 },
  { text: "¿Cuál era la moneda de España antes del Euro?", options: ["Peseta", "Escudo", "Franco"], correct: 0 },

  // --- MATEMÁTICAS & LÓGICA ---
  { text: "¿Cuánto es 9 x 9?", options: ["72", "81", "90"], correct: 1 },
  { text: "¿Cuál es la raíz cuadrada de 144?", options: ["12", "14", "16"], correct: 0 },
  { text: "Si un triángulo tiene tres lados iguales, ¿cómo se llama?", options: ["Isósceles", "Escaleno", "Equilátero"], correct: 2 },
  { text: "¿Cuántos minutos tiene un día completo?", options: ["1200", "1440", "1800"], correct: 1 },

  // --- POP CULTURE & CINE & DEPORTES ---
  { text: "¿Qué país ganó el Mundial de Fútbol de Qatar 2022?", options: ["Francia", "Brasil", "Argentina"], correct: 2 },
  { text: "¿Quién es el mago más famoso del cine y la literatura reciente?", options: ["Harry Potter", "Gandalf", "Merlín"], correct: 0 },
  { text: "¿Cuál es el superhéroe cuya identidad secreta es Bruce Wayne?", options: ["Superman", "Batman", "Spider-Man"], correct: 1 },
  { text: "¿Cuántos jugadores tiene un equipo de baloncesto en la cancha?", options: ["5", "6", "7"], correct: 0 },
  { text: "¿A qué banda pertenece la famosa canción 'Bohemian Rhapsody'?", options: ["The Beatles", "Led Zeppelin", "Queen"], correct: 2 },
  { text: "¿En qué deporte se utiliza una raqueta y un gallito (volante)?", options: ["Tenis", "Bádminton", "Ping-pong"], correct: 1 },
  { text: "¿Qué red social utiliza un pájaro azul originalmente en su logo histórico?", options: ["Facebook", "Twitter / X", "Instagram"], correct: 1 }
];
// 🧠 FUNCIÓN PARA OBTENER UNA PREGUNTA ALEATORIA SIN REPETIR SEGUIDO
let lastIndices = []; // Guarda las últimas preguntas hechas para no repetir

export function getRandomQuestion() {
  if (questions.length === 0) return null;

  let randomIndex;
  let attempts = 0;

  // Intentamos buscar una pregunta que no haya salido recientemente
  do {
    randomIndex = Math.floor(Math.random() * questions.length);
    attempts++;
  } while (lastIndices.includes(randomIndex) && attempts < 10);

  // Guardar el historial de las últimas 5 preguntas para evitar repetición inmediata
  lastIndices.push(randomIndex);
  if (lastIndices.length > 5) {
    lastIndices.shift(); 
  }

  return questions[randomIndex];
}