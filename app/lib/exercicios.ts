// Biblioteca de exercícios com vídeo (57 vídeos livres, licença CC0 / domínio público).
// Fonte dos vídeos: github.com/namnq/workout-free-videos. Os nomes abaixo estão em português.
//
// Os vídeos são carregados de um CDN gratuito (jsDelivr), numa versão fixa.
// Para usar arquivos próprios, defina NEXT_PUBLIC_VIDEO_BASE (por exemplo /videos/exercicios).
export const VIDEO_BASE =
  process.env.NEXT_PUBLIC_VIDEO_BASE ??
  "https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video";

export const urlVideo = (slug: string) => `${VIDEO_BASE}/${slug}.mp4`;

export type GrupoExercicio =
  | "Peito" | "Costas" | "Ombros" | "Braços" | "Pernas" | "Glúteos" | "Abdômen" | "Mobilidade";

export type ExercicioBiblioteca = { slug: string; nome: string; grupo: GrupoExercicio };

export const GRUPOS = ["Todos", "Peito", "Costas", "Ombros", "Braços", "Pernas", "Glúteos", "Abdômen", "Mobilidade"];

const LISTA: [string, string, GrupoExercicio][] = [
  ["dumbbell-bench-press", "Supino reto com halteres", "Peito"],
  ["incline-bench-press", "Supino inclinado com barra", "Peito"],
  ["exercise-ball-dumbbell-bench-press", "Supino com halteres na bola suíça", "Peito"],
  ["chest-dip", "Paralelas (foco no peito)", "Peito"],
  ["military-press", "Desenvolvimento com barra em pé", "Ombros"],
  ["dumbbell-lateral-raise", "Elevação lateral com halteres", "Ombros"],
  ["bent-over-low-pulley-rear-delt-fly", "Crucifixo inverso no cabo", "Ombros"],
  ["barbell-shrug", "Encolhimento com barra", "Ombros"],
  ["dumbbell-shrug", "Encolhimento com halteres", "Ombros"],
  ["barbell-upright-row", "Remada alta com barra", "Ombros"],
  ["close-grip-bench-press", "Supino fechado (tríceps)", "Braços"],
  ["ez-bar-skullcrusher", "Tríceps testa com barra W", "Braços"],
  ["weighted-tricep-dips", "Mergulho de tríceps com carga", "Braços"],
  ["standing-barbell-curl", "Rosca direta com barra", "Braços"],
  ["incline-dumbbell-curl", "Rosca inclinada com halteres", "Braços"],
  ["dumbbell-hammer-preacher-curl", "Rosca martelo no banco Scott", "Braços"],
  ["seated-barbell-wrist-curl", "Rosca de punho sentado", "Braços"],
  ["reverse-grip-barbell-curl", "Rosca inversa com barra W", "Braços"],
  ["plate-pinch-carry", "Caminhada com pegada em pinça (anilha)", "Braços"],
  ["seated-cable-row", "Remada sentada no cabo", "Costas"],
  ["machine-t-bar-row", "Remada cavalinho com apoio no peito", "Costas"],
  ["bent-over-row", "Remada curvada com barra", "Costas"],
  ["lat-pull-down", "Puxada frontal", "Costas"],
  ["wide-grip-pull-up", "Barra fixa pegada aberta", "Costas"],
  ["straight-arm-lat-pull-down", "Pulldown com braços estendidos", "Costas"],
  ["superman", "Superman (lombar)", "Costas"],
  ["sit-up", "Abdominal completo (sit-up)", "Abdômen"],
  ["lying-floor-leg-raise", "Elevação de pernas deitado", "Abdômen"],
  ["weighted-crunch", "Abdominal com anilha", "Abdômen"],
  ["tall-kneeling-cable-lift", "Lift no cabo ajoelhado", "Abdômen"],
  ["tall-kneeling-cable-chop", "Chop no cabo ajoelhado", "Abdômen"],
  ["split-stance-cable-lift", "Lift no cabo em base dividida", "Abdômen"],
  ["barbell-hip-thrust", "Elevação pélvica com barra", "Glúteos"],
  ["hyperextension", "Extensão lombar no banco", "Glúteos"],
  ["good-mornings", "Bom dia com barra", "Glúteos"],
  ["barbell-back-squat", "Agachamento livre com barra", "Pernas"],
  ["leg-press", "Leg press", "Pernas"],
  ["machine-hack-squat", "Agachamento hack na máquina", "Pernas"],
  ["exercise-ball-wall-squat", "Agachamento na parede com bola", "Pernas"],
  ["stiff-leg-deadlift", "Stiff com barra", "Pernas"],
  ["seated-leg-curl", "Mesa flexora sentado", "Pernas"],
  ["exercise-ball-leg-curl", "Flexão de pernas na bola", "Pernas"],
  ["nordic-hamstring-curl", "Flexão nórdica de posterior", "Pernas"],
  ["standing-machine-calf-raise", "Panturrilha em pé na máquina", "Pernas"],
  ["seated-calf-raise", "Panturrilha sentado", "Pernas"],
  ["45-degree-leg-press-calf-raise", "Panturrilha no leg press", "Pernas"],
  ["hip-adduction-machine", "Cadeira adutora", "Pernas"],
  ["alternating-lateral-lunge-with-overhead-reach", "Afundo lateral alternado com alcance", "Pernas"],
  ["cable-hip-abduction", "Abdução de quadril no cabo", "Pernas"],
  ["deep-squat-prying", "Agachamento profundo com abertura", "Mobilidade"],
  ["cradle-walk", "Caminhada abraçando o joelho (cradle walk)", "Mobilidade"],
  ["fire-hydrant-circles", "Círculos de quadril (fire hydrant)", "Mobilidade"],
  ["kneeling-posterior-hip-capsule-mobilization", "Mobilização do quadril ajoelhado", "Mobilidade"],
  ["it-band-foam-rolling", "Liberação da lateral da coxa com rolo", "Mobilidade"],
  ["plantar-fascia-lacrosse-ball", "Liberação da sola do pé com bola", "Mobilidade"],
  ["palmar-fascia-lacrosse-ball", "Liberação da palma da mão com bola", "Mobilidade"],
  ["neck-tiger-tail", "Liberação do pescoço com rolo", "Mobilidade"],
];

export const BIBLIOTECA: ExercicioBiblioteca[] = LISTA.map(([slug, nome, grupo]) => ({ slug, nome, grupo }));

// Compara textos sem acento e sem diferença de maiúsculas.
export const normalizar = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
