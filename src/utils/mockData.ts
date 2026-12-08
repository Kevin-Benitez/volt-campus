import { 
  Subject, 
  Exam, 
  Task, 
  Exercise, 
  FrequentError, 
  AppSettings, 
  User, 
  AppSectionConfig 
} from '../types';

export const INITIAL_SETTINGS: AppSettings = {
  studentName: 'Kevin Benitez',
  career: 'Ingeniería Electrónica',
  maxDailyStudyHours: 4.0,
  pomodoroWorkMin: 25,
  pomodoroShortBreakMin: 5,
  pomodoroLongBreakMin: 15,
  audioEnabled: true,
  theme: 'light'
};

export const INITIAL_USERS: User[] = [
  {
    id: 'user-admin',
    name: 'Prof. Administrador',
    email: 'admin@ingenieria.edu',
    role: 'admin',
    career: 'Dirección de Carrera - Electrónica',
    avatarColor: '#4f46e5', // indigo
    status: 'active',
    enrolledSubjectIds: [],
    permissions: {
      canCreateSubjects: true,
      canEditSyllabus: true,
      canAddExercises: true,
      canLogErrors: true,
      canUseStudyMode: true,
      canExportBackup: true
    },
    createdAt: '2026-03-01'
  }
];

export const INITIAL_SECTIONS: AppSectionConfig[] = [
  {
    id: 'my-day',
    title: 'Mi Día',
    description: 'Resumen visual diario con prioridades y horarios de cursada',
    iconName: 'Sun',
    isEnabledForStudents: true
  },
  {
    id: 'subjects',
    title: 'Materias',
    description: 'Espacios por asignatura con programa, apuntes y recursos',
    iconName: 'BookOpen',
    isEnabledForStudents: true
  },
  {
    id: 'calendar',
    title: 'Calendario Inteligente',
    description: 'Planificación en vistas de Día, Semana y Mes con auto-distribución',
    iconName: 'Calendar',
    isEnabledForStudents: true
  },
  {
    id: 'exams',
    title: 'Parciales',
    description: 'Preparación de exámenes, metas de nota y temas a reforzar',
    iconName: 'Target',
    isEnabledForStudents: true
  },
  {
    id: 'study-mode',
    title: 'Modo Estudio',
    description: 'Pomodoro, cronómetro y medición de comprensión',
    iconName: 'Timer',
    isEnabledForStudents: true,
    requiredPermission: 'canUseStudyMode'
  },
  {
    id: 'exercises',
    title: 'Banco de Ejercicios',
    description: 'Seguimiento de problemas por grado de autonomía',
    iconName: 'FileSpreadsheet',
    isEnabledForStudents: true
  },
  {
    id: 'frequent-errors',
    title: 'Errores Frecuentes',
    description: 'Bitácora de causas y reglas para evitar equivocaciones',
    iconName: 'AlertTriangle',
    isEnabledForStudents: true
  },
  {
    id: 'stats',
    title: 'Evolución',
    description: 'Estadísticas de tiempo, resolución y diagnóstico preventivo',
    iconName: 'BarChart3',
    isEnabledForStudents: true
  },
  {
    id: 'custom-lab-circuitos',
    title: 'Laboratorio de Circuitos (Cátedra)',
    description: 'Sección creada por el Administrador con guías y simulaciones oficiales',
    iconName: 'Cpu',
    isEnabledForStudents: true,
    isCustom: true,
    customContent: `### 🔌 Guías Oficiales y Simuladores Recomendados
Estimados alumnos, aquí encontrarán el acceso directo al simulador interactivo de laboratorio para los TPs de Teoría de Circuitos y Dispositivos Electrónicos:
- **Simulador Falstad Online**: [https://www.falstad.com/circuit/](https://www.falstad.com/circuit/)
- **Normas de seguridad en el laboratorio**: Uso obligatorio de calzado de goma y verificación de tensión de riel con multímetro antes de conectar fuentes de alimentación.
- **Entrega de Informes**: Todos los gráficos de osciloscopio deben incluir escala de voltios/división y base de tiempo.`
  }
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'informatica-ii',
    name: 'Informática II',
    code: 'IF-202',
    color: '#10b981', // green
    iconName: 'Cpu',
    difficulty: 3,
    schedules: [],
    syllabus: [],
    notes: [],
    resources: []
  },
  
  {
    id: 'fisica-2',
    name: 'Física II',
    code: 'FI-202',
    color: '#f59e0b', // yellow
    iconName: 'Atom',
    difficulty: 4,
    schedules: [],
    syllabus: [],
    notes: [],
    resources: []
  },
  {
    id: 'dispositivos-electronicos',
    name: 'Dispositivos Electrónicos',
    code: 'DE-203',
    color: '#8b5cf6',
    iconName: 'Cpu',
    difficulty: 4,
    schedules: [],
    syllabus: [],
    notes: [],
    resources: []
  },
  {
    id: 'analisis-numerico',
    name: 'Análisis Numérico',
    code: 'AN-204',
    color: '#06b6d4',
    iconName: 'FunctionSquare',
    difficulty: 4,
    schedules: [],
    syllabus: [],
    notes: [],
    resources: []
  },
  {
    id: 'ingles-2',
    name: 'Inglés II',
    code: 'IN-205',
    color: '#ec4899',
    iconName: 'Languages',
    difficulty: 2,
    schedules: [],
    syllabus: [],
    notes: [],
    resources: []
  },
  {
    id: 'probabilidad-estadistica',
    name: 'Probabilidad y Estadística',
    code: 'PE-206',
    color: '#ef4444',
    iconName: 'BarChart3',
    difficulty: 4,
    schedules: [],
    syllabus: [],
    notes: [],
    resources: []
  },
  {
    id: 'analisis-matematico-2',
    name: 'Análisis Matemático II',
    code: 'AM-202',
    color: '#3b82f6', // blue
    iconName: 'FunctionSquare',
    teacher: 'Ing. Carlos Rossi',
    difficulty: 5,
    currentGrade: 8,
    schedules: [
      { day: 'lunes', startTime: '08:30', endTime: '12:30', type: 'teoria', classroom: 'Aula Magna 3' },
      { day: 'miercoles', startTime: '08:30', endTime: '11:30', type: 'practica', classroom: 'Aula 215' }
    ],
    syllabus: [
      {
        id: 'am2-u1',
        number: 1,
        title: 'Funciones de Varias Variables',
        topics: [
          { id: 'am2-t1', unitId: 'am2-u1', title: 'Límites dobles y continuidad', mastery: 'understood', needsReinforcement: false, estimatedHours: 2.5 },
          { id: 'am2-t2', unitId: 'am2-u1', title: 'Derivadas parciales y plano tangente', mastery: 'mastered', needsReinforcement: false, estimatedHours: 2.0 },
          { id: 'am2-t3', unitId: 'am2-u1', title: 'Diferenciabilidad y Regla de la Cadena multivariable', mastery: 'studying', needsReinforcement: true, estimatedHours: 3.0 }
        ]
      },
      {
        id: 'am2-u2',
        number: 2,
        title: 'Integrales Múltiples',
        topics: [
          { id: 'am2-t4', unitId: 'am2-u2', title: 'Integrales dobles en coordenadas cartesianas', mastery: 'understood', needsReinforcement: false, estimatedHours: 3.0 },
          { id: 'am2-t5', unitId: 'am2-u2', title: 'Cambio de variables a coordenadas polares y jacobiano', mastery: 'studying', needsReinforcement: true, estimatedHours: 3.5 },
          { id: 'am2-t6', unitId: 'am2-u2', title: 'Integrales triples (cilíndricas y esféricas)', mastery: 'not_seen', needsReinforcement: false, estimatedHours: 4.0 }
        ]
      },
      {
        id: 'am2-u3',
        number: 3,
        title: 'Cálculo Vectorial y Teoremas Integrales',
        topics: [
          { id: 'am2-t7', unitId: 'am2-u3', title: 'Campos vectoriales y funciones potencial', mastery: 'studying', needsReinforcement: false, estimatedHours: 2.5 },
          { id: 'am2-t8', unitId: 'am2-u3', title: 'Teorema de Green en el plano', mastery: 'not_seen', needsReinforcement: true, estimatedHours: 3.5 },
          { id: 'am2-t9', unitId: 'am2-u3', title: 'Teorema de Stokes y de Gauss (Divergencia)', mastery: 'not_seen', needsReinforcement: true, estimatedHours: 4.0 }
        ]
      }
    ],
    notes: [
      {
        id: 'am2-n1',
        title: 'Guía rápida: Jacobiano en transformaciones',
        content: `Jacobiano de la Transformación
Para pasar de (x, y) a (r, θ):
x = r * cos(θ)
y = r * sin(θ)
El determinante del jacobiano J(r, θ) = r.
Por lo tanto: dx dy = r dr dθ.
¡No olvidar nunca multiplicar por r al integrar en polares!`,
        tags: ['Polares', 'Jacobiano', 'Tips'],
        updatedAt: '2026-11-20'
      }
    ],
    resources: [
      { id: 'am2-r1', title: 'Calculadora 3D GeoGebra de Superficies', url: 'https://www.geogebra.org/3d', type: 'simulator', description: 'Visualizar hiperboloides y paraboloides' },
      { id: 'am2-r2', title: 'Cálculo Multivariable - James Stewart 8va Edición', url: 'https://archive.org', type: 'book', description: 'Capítulos 14, 15 y 16' }
    ]
  },
  {
    id: 'fisica-2',
    name: 'Física II (Electromagnetismo)',
    code: 'FIS-201',
    color: '#8b5cf6', // purple
    iconName: 'Zap',
    teacher: 'Dra. Elena Gómez',
    difficulty: 5,
    currentGrade: 7.5,
    schedules: [
      { day: 'martes', startTime: '14:00', endTime: '18:00', type: 'teoria', classroom: 'Laboratorio de Física B' },
      { day: 'jueves', startTime: '16:00', endTime: '19:00', type: 'laboratorio', classroom: 'Lab Instrumental' }
    ],
    syllabus: [
      {
        id: 'fis2-u1',
        number: 1,
        title: 'Electrostática y Campo Eléctrico',
        topics: [
          { id: 'fis2-t1', unitId: 'fis2-u1', title: 'Ley de Coulomb y principio de superposición', mastery: 'mastered', needsReinforcement: false, estimatedHours: 2.0 },
          { id: 'fis2-t2', unitId: 'fis2-u1', title: 'Ley de Gauss para campo eléctrico y flujo', mastery: 'understood', needsReinforcement: false, estimatedHours: 3.0 },
          { id: 'fis2-t3', unitId: 'fis2-u1', title: 'Potencial eléctrico y gradiente de potencial', mastery: 'understood', needsReinforcement: true, estimatedHours: 2.5 }
        ]
      },
      {
        id: 'fis2-u2',
        number: 2,
        title: 'Capacitancia y Dieléctricos',
        topics: [
          { id: 'fis2-t4', unitId: 'fis2-u2', title: 'Cálculo de capacitancia en geometrías clásicas', mastery: 'mastered', needsReinforcement: false, estimatedHours: 2.0 },
          { id: 'fis2-t5', unitId: 'fis2-u2', title: 'Energía almacenada en campo electrostático', mastery: 'understood', needsReinforcement: false, estimatedHours: 2.0 },
          { id: 'fis2-t6', unitId: 'fis2-u2', title: 'Dieléctricos y polarización molecular', mastery: 'studying', needsReinforcement: true, estimatedHours: 2.5 }
        ]
      },
      {
        id: 'fis2-u3',
        number: 3,
        title: 'Magnetostática e Inducción Electromagnética',
        topics: [
          { id: 'fis2-t7', unitId: 'fis2-u3', title: 'Fuerza de Lorentz y Ley de Biot-Savart', mastery: 'studying', needsReinforcement: true, estimatedHours: 3.5 },
          { id: 'fis2-t8', unitId: 'fis2-u3', title: 'Ley de Ampère y solenoides', mastery: 'not_seen', needsReinforcement: false, estimatedHours: 3.0 },
          { id: 'fis2-t9', unitId: 'fis2-u3', title: 'Ley de Faraday-Lenz y fem inducida', mastery: 'not_seen', needsReinforcement: true, estimatedHours: 4.0 }
        ]
      }
    ],
    notes: [
      {
        id: 'fis2-n1',
        title: 'Ley de Gauss: Elección de superficie gaussiana',
        content: `Claves para Ley de Gauss:
1. Simetría esférica -> Superficie gaussiana: esfera concéntrica de radio r.
2. Simetría cilíndrica -> Superficie cilíndrica de radio r y longitud L.
3. Plano infinito cargado -> Pastillero cilíndrico perpendicular al plano.`,
        tags: ['Electrostática', 'Gauss', 'Examen'],
        updatedAt: '2026-11-18'
      }
    ],
    resources: [
      { id: 'fis2-r1', title: 'PhET Simulación: Cargas y Campos', url: 'https://phet.colorado.edu/es/simulations/charges-and-fields', type: 'simulator', description: 'Simulador visual interactivo de líneas de campo' },
      { id: 'fis2-r2', title: 'Física Universitaria Sears-Zemansky Vol 2', url: 'https://archive.org', type: 'book', description: 'Capítulos 21 a 29' }
    ]
  },
  {
    id: 'teoria-circuitos-1',
    name: 'Teoría de Circuitos I',
    code: 'TC-203',
    color: '#059669', // emerald
    iconName: 'Cpu',
    teacher: 'Ing. Marcos Benítez',
    difficulty: 4,
    currentGrade: 8.5,
    schedules: [
      { day: 'miercoles', startTime: '18:00', endTime: '22:00', type: 'teoria', classroom: 'Laboratorio de Electrónica 1' },
      { day: 'viernes', startTime: '14:00', endTime: '18:00', type: 'practica', classroom: 'Lab Instrumental' }
    ],
    syllabus: [
      {
        id: 'tc1-u1',
        number: 1,
        title: 'Leyes Fundamentales y Circuitos Resistivos',
        topics: [
          { id: 'tc1-t1', unitId: 'tc1-u1', title: 'Leyes de Kirchhoff (LKC y LKV)', mastery: 'mastered', needsReinforcement: false, estimatedHours: 2.0 },
          { id: 'tc1-t2', unitId: 'tc1-u1', title: 'Método de Corrientes de Malla y Tensiones de Nodo', mastery: 'mastered', needsReinforcement: false, estimatedHours: 3.0 },
          { id: 'tc1-t3', unitId: 'tc1-u1', title: 'Teoremas de Thévenin, Norton y Máxima Transferencia', mastery: 'understood', needsReinforcement: true, estimatedHours: 3.0 }
        ]
      },
      {
        id: 'tc1-u2',
        number: 2,
        title: 'Régimen Transitorio de 1er y 2do Orden',
        topics: [
          { id: 'tc1-t4', unitId: 'tc1-u2', title: 'Circuitos RC y RL de primer orden con fuentes continuas', mastery: 'understood', needsReinforcement: false, estimatedHours: 3.5 },
          { id: 'tc1-t5', unitId: 'tc1-u2', title: 'Circuitos RLC de segundo orden: amortiguado, crítico y subamortiguado', mastery: 'studying', needsReinforcement: true, estimatedHours: 4.0 }
        ]
      },
      {
        id: 'tc1-u3',
        number: 3,
        title: 'Régimen Senoidal Permanente y Fasores',
        topics: [
          { id: 'tc1-t6', unitId: 'tc1-u3', title: 'Representación fasorial e impedancia compleja', mastery: 'studying', needsReinforcement: false, estimatedHours: 3.0 },
          { id: 'tc1-t7', unitId: 'tc1-u3', title: 'Potencia instantánea, activa, reactiva y aparente', mastery: 'not_seen', needsReinforcement: true, estimatedHours: 3.5 }
        ]
      }
    ],
    notes: [
      {
        id: 'tc1-n1',
        title: 'Resumen de Thévenin paso a paso',
        content: `Pasos para el Equivalente de Thévenin:
1. Desconectar la carga RL entre terminales A y B.
2. Calcular Vth: Tensión a circuito abierto entre A y B.
3. Para Rth: Apagar fuentes independientes (V -> Corto, I -> Abierto).
4. Si hay fuentes DEPENDIENTES: colocar fuente de prueba de 1V o 1A y calcular Rth = Vtest / Itest.`,
        tags: ['Thévenin', 'Norton', 'Circuitos'],
        updatedAt: '2026-11-21'
      }
    ],
    resources: [
      { id: 'tc1-r1', title: 'Simulador Falstad Circuit Simulator', url: 'https://www.falstad.com/circuit/', type: 'simulator', description: 'Simulador online interactivo en tiempo real' },
      { id: 'tc1-r2', title: 'Fundamentos de Circuitos Eléctricos - Sadiku', url: 'https://archive.org', type: 'book', description: 'La biblia de circuitos I y II' }
    ]
  },
  {
    id: 'quimica-general',
    name: 'Química General',
    code: 'QCA-101',
    color: '#db2777', // pink
    iconName: 'FlaskConical',
    teacher: 'Lic. Mariana Fontana',
    difficulty: 3,
    currentGrade: 9,
    schedules: [
      { day: 'martes', startTime: '08:30', endTime: '12:30', type: 'teoria', classroom: 'Aula de Química 104' }
    ],
    syllabus: [
      {
        id: 'qca-u1',
        number: 1,
        title: 'Estructura Atómica y Enlace Químico',
        topics: [
          { id: 'qca-t1', unitId: 'qca-u1', title: 'Configuración electrónica y tabla periódica', mastery: 'mastered', needsReinforcement: false, estimatedHours: 1.5 },
          { id: 'qca-t2', unitId: 'qca-u1', title: 'Enlace iónico, covalente y metálico (materiales conductores y semiconductores)', mastery: 'understood', needsReinforcement: false, estimatedHours: 2.0 }
        ]
      },
      {
        id: 'qca-u2',
        number: 2,
        title: 'Electroquímica y Celdas Galvánicas',
        topics: [
          { id: 'qca-t3', unitId: 'qca-u2', title: 'Reacciones redox y potenciales estándar', mastery: 'understood', needsReinforcement: false, estimatedHours: 2.5 },
          { id: 'qca-t4', unitId: 'qca-u2', title: 'Ecuación de Nernst y baterías (Li-Ion, plomo-ácido)', mastery: 'studying', needsReinforcement: true, estimatedHours: 3.0 }
        ]
      }
    ],
    notes: [],
    resources: [
      { id: 'qca-r1', title: 'Ptable - Tabla Periódica Interactiva', url: 'https://ptable.com', type: 'link', description: 'Propiedades, orbitales e isotopos' }
    ]
  },
  {
    id: 'algebra-lineal',
    name: 'Álgebra y Geometría Analítica',
    code: 'ALG-102',
    color: '#d97706', // amber
    iconName: 'Grid',
    teacher: 'Prof. Roberto Vignale',
    difficulty: 4,
    currentGrade: 7.0,
    schedules: [
      { day: 'jueves', startTime: '08:30', endTime: '12:30', type: 'teoria', classroom: 'Aula 302' }
    ],
    syllabus: [
      {
        id: 'alg-u1',
        number: 1,
        title: 'Espacios Vectoriales y Transformaciones Lineales',
        topics: [
          { id: 'alg-t1', unitId: 'alg-u1', title: 'Base, dimensión y subespacios', mastery: 'understood', needsReinforcement: false, estimatedHours: 2.5 },
          { id: 'alg-t2', unitId: 'alg-u1', title: 'Matriz asociada a una transformación lineal', mastery: 'studying', needsReinforcement: true, estimatedHours: 3.0 }
        ]
      },
      {
        id: 'alg-u2',
        number: 2,
        title: 'Autovalores, Autovectores y Diagonalización',
        topics: [
          { id: 'alg-t3', unitId: 'alg-u2', title: 'Polinomio característico y multiplicidades', mastery: 'studying', needsReinforcement: true, estimatedHours: 3.5 },
          { id: 'alg-t4', unitId: 'alg-u2', title: 'Diagonalización de matrices simétricas y formas cuadráticas', mastery: 'not_seen', needsReinforcement: true, estimatedHours: 3.5 }
        ]
      }
    ],
    notes: [],
    resources: [
      { id: 'alg-r1', title: '3Blue1Brown - Esencia del Álgebra Lineal', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab', type: 'video', description: 'La mejor visualización geométrica del mundo' }
    ]
  },
  {
    id: 'informatica-programacion',
    name: 'Informática (C/C++ y Algoritmos)',
    code: 'INF-105',
    color: '#0891b2', // cyan
    iconName: 'Terminal',
    teacher: 'Ing. Lucas Ferrero',
    difficulty: 3,
    currentGrade: 9.5,
    schedules: [
      { day: 'viernes', startTime: '08:30', endTime: '12:30', type: 'laboratorio', classroom: 'Lab de Computación 2' }
    ],
    syllabus: [
      {
        id: 'inf-u1',
        number: 1,
        title: 'Punteros y Gestión Dinámica de Memoria',
        topics: [
          { id: 'inf-t1', unitId: 'inf-u1', title: 'Aritmética de punteros y paso por referencia', mastery: 'mastered', needsReinforcement: false, estimatedHours: 2.0 },
          { id: 'inf-t2', unitId: 'inf-u1', title: 'Malloc/free y new/delete en microcontroladores', mastery: 'understood', needsReinforcement: false, estimatedHours: 2.5 }
        ]
      },
      {
        id: 'inf-u2',
        number: 2,
        title: 'Estructuras de Datos y Operaciones a nivel de Bits',
        topics: [
          { id: 'inf-t3', unitId: 'inf-u2', title: 'Máscaras de bits (AND, OR, XOR, shifts) para registros de hardware', mastery: 'mastered', needsReinforcement: false, estimatedHours: 2.0 },
          { id: 'inf-t4', unitId: 'inf-u2', title: 'Listas enlazadas y máquinas de estados finitos (FSM)', mastery: 'understood', needsReinforcement: true, estimatedHours: 3.0 }
        ]
      }
    ],
    notes: [],
    resources: []
  },
  {
    id: 'ingenieria-sociedad',
    name: 'Ingeniería y Sociedad',
    code: 'SOC-101',
    color: '#ca8a04', // yellow
    iconName: 'BookOpen',
    teacher: 'Dra. Patricia Méndez',
    difficulty: 2,
    currentGrade: 8.0,
    schedules: [
      { day: 'sabado', startTime: '09:00', endTime: '12:00', type: 'teoria', classroom: 'Aula Virtual' }
    ],
    syllabus: [
      {
        id: 'soc-u1',
        number: 1,
        title: 'Desarrollo Tecnológico y Medio Ambiente',
        topics: [
          { id: 'soc-t1', unitId: 'soc-u1', title: 'Ética profesional y legislación en ingeniería electrónica', mastery: 'mastered', needsReinforcement: false, estimatedHours: 1.5 },
          { id: 'soc-t2', unitId: 'soc-u1', title: 'Gestión de residuos de aparatos eléctricos y electrónicos (RAEE)', mastery: 'understood', needsReinforcement: false, estimatedHours: 2.0 }
        ]
      }
    ],
    notes: [],
    resources: []
  }
];

export const INITIAL_EXAMS: Exam[] = [];

export const DEMO_EXAMS: Exam[] = [
  {
    id: 'exam-tc1-p2',
    subjectId: 'teoria-circuitos-1',
    title: '2° Parcial: Transitorios RLC y Régimen Fasorial',
    type: 'parcial',
    date: '2026-12-04',
    time: '18:00',
    classroom: 'Aula Magna Central',
    unitsIncluded: ['Régimen Transitorio de 1er y 2do Orden', 'Régimen Senoidal Permanente y Fasores'],
    targetGrade: 9,
    preparationNotes: 'Prestar atención al signo de las condiciones iniciales en bobinas i_L(0-) y capacitores v_C(0-).'
  },
  {
    id: 'exam-fis2-p2',
    subjectId: 'fisica-2',
    title: '2° Parcial: Magnetismo e Inducción de Faraday',
    type: 'parcial',
    date: '2026-12-08',
    time: '14:00',
    classroom: 'Anfiteatro F-1',
    unitsIncluded: ['Magnetostática e Inducción Electromagnética'],
    targetGrade: 8,
    preparationNotes: 'Repasar regla de la mano derecha para producto vectorial y ley de Lenz.'
  },
  {
    id: 'exam-am2-p2',
    subjectId: 'analisis-matematico-2',
    title: '2° Parcial: Integrales Múltiples y Teoremas Integrales',
    type: 'parcial',
    date: '2026-12-15',
    time: '08:30',
    classroom: 'Aula 215',
    unitsIncluded: ['Integrales Múltiples', 'Cálculo Vectorial y Teoremas Integrales'],
    targetGrade: 9,
    preparationNotes: 'Dominar Teorema de Stokes y Gauss. Practicar cambios de variables con jacobiano.'
  },
  {
    id: 'exam-inf-tp',
    subjectId: 'informatica-programacion',
    title: 'Entrega Final TP: Máquina de Estados para Semáforo en C++',
    type: 'tp',
    date: '2026-11-28',
    time: '23:59',
    classroom: 'Campus Virtual',
    unitsIncluded: ['Estructuras de Datos y Operaciones a nivel de Bits'],
    targetGrade: 10,
    preparationNotes: 'Verificar que no haya fugas de memoria con Valgrind y documentar el diagrama de estados.'
  }
];

export const INITIAL_TASKS: Task[] = [];

export const DEMO_TASKS: Task[] = [
  {
    id: 'task-1',
    subjectId: 'informatica-programacion',
    title: 'Terminar diagrama de transición de estados y código de la FSM',
    description: 'Completar funciones de cambio de estado y prueba de temporizadores para el TP en C++',
    dueDate: '2026-11-28',
    estimatedHours: 2.0,
    completed: false,
    type: 'homework'
  },
  {
    id: 'task-2',
    subjectId: 'teoria-circuitos-1',
    title: 'Resolver 4 ejercicios de circuito RLC serie subamortiguado',
    description: 'Encontrar v_C(t) e i(t) aplicando raíces complejas conjugadas s1, s2',
    dueDate: '2026-11-27',
    estimatedHours: 2.5,
    completed: false,
    type: 'exercise',
    topicId: 'tc1-t5'
  },
  {
    id: 'task-3',
    subjectId: 'analisis-matematico-2',
    title: 'Revisar teoría de Teorema de Green y practicar 2 ejercicios',
    description: 'Verificar la relación entre la integral de línea en curva cerrada y la integral doble del rotor escalar',
    dueDate: '2026-11-29',
    estimatedHours: 2.0,
    completed: false,
    type: 'study',
    topicId: 'am2-t8'
  },
  {
    id: 'task-4',
    subjectId: 'fisica-2',
    title: 'Guía 7: Calcular campo magnético B con Ley de Biot-Savart en espira circular',
    description: 'Ejercicios 3, 5 y 8 de la guía de electromagnetismo',
    dueDate: '2026-11-30',
    estimatedHours: 1.5,
    completed: false,
    type: 'exercise',
    topicId: 'fis2-t7'
  },
  {
    id: 'task-5',
    subjectId: 'algebra-lineal',
    title: 'Calcular autovalores y autovectores de matriz 3x3 simétrica',
    description: 'Resolver ejercicio tipo parcial de diagonalización ortogonal',
    dueDate: '2026-12-02',
    estimatedHours: 1.5,
    completed: true,
    type: 'exercise',
    topicId: 'alg-t3'
  }
];

export const INITIAL_EXERCISES: Exercise[] = [];

export const DEMO_EXERCISES: Exercise[] = [
  {
    id: 'ex-1',
    subjectId: 'teoria-circuitos-1',
    topicTitle: 'Régimen Transitorio RLC',
    code: 'Guía 5 - Ej. 14',
    title: 'Circuito RLC paralelo con conmutador en t=0',
    statement: 'Un circuito RLC paralelo tiene R = 200 Ω, L = 50 mH y C = 0.5 µF. Si la tensión inicial del capacitor es v(0-) = 12 V y la corriente de la bobina es i_L(0-) = 0 A, hallar v(t) para t >= 0 y clasificar el tipo de amortiguamiento.',
    difficulty: 'hard',
    status: 'attempted',
    timesSolved: 1,
    solutionNotes: 'Calcular alfa = 1/(2*R*C) y omega_0 = 1/sqrt(L*C). Como alfa < omega_0 es subamortiguado con frecuencia oscilatoria amortiguada wd = sqrt(w0^2 - alfa^2).',
    createdAt: '2026-11-19'
  },
  {
    id: 'ex-2',
    subjectId: 'teoria-circuitos-1',
    topicTitle: 'Teorema de Thévenin',
    code: 'Guía 3 - Ej. 8',
    title: 'Equivalente de Thévenin con fuente controlada de tensión',
    statement: 'Determinar el circuito equivalente de Thévenin visto desde los terminales a-b para un puente con una fuente dependiente de tensión 2*Vx.',
    difficulty: 'medium',
    status: 'solved_alone',
    timesSolved: 2,
    solutionNotes: 'No se puede apagar la fuente dependiente para hallar Rth. Conectar generador de prueba de 1A y calcular Vab.',
    createdAt: '2026-11-15',
    lastSolvedAt: '2026-11-21'
  },
  {
    id: 'ex-3',
    subjectId: 'analisis-matematico-2',
    topicTitle: 'Integrales Dobles',
    code: 'Práctica 4 - Ej. 6c',
    title: 'Integral doble con cambio de variables a polares',
    statement: 'Calcular el volumen del cuerpo limitado superiormente por el paraboloide z = 9 - x^2 - y^2 y el plano z = 0.',
    difficulty: 'medium',
    status: 'mastered_multiple',
    timesSolved: 3,
    solutionNotes: 'Dominio de integración: circunferencia x^2+y^2 <= 9 (radio R=3). Integral de 0 a 2pi de dθ por integral de 0 a 3 de (9 - r^2)*r dr. Resultado: 81*pi/2.',
    createdAt: '2026-11-10',
    lastSolvedAt: '2026-11-22'
  },
  {
    id: 'ex-4',
    subjectId: 'fisica-2',
    topicTitle: 'Fuerza de Lorentz y Campo B',
    code: 'Guía 6 - Ej. 11',
    title: 'Espectrómetro de masas y trayectoria circular de iones',
    statement: 'Un ion cargado q entra con velocidad v perpendicular a un campo B uniforme de 0.8 T. Describir el radio de la trayectoria helicoidal y el período del ciclotrón.',
    difficulty: 'easy',
    status: 'solved_alone',
    timesSolved: 1,
    createdAt: '2026-11-18',
    lastSolvedAt: '2026-11-20'
  },
  {
    id: 'ex-5',
    subjectId: 'analisis-matematico-2',
    topicTitle: 'Teorema de Green',
    code: 'Práctica 6 - Ej. 4',
    title: 'Cálculo del trabajo a lo largo de una curva cerrada con Green',
    statement: 'Calcular la circulación del campo F(x,y) = (y^3, -x^3) a lo largo de la elipse x^2/4 + y^2/9 = 1 orientada positivamente.',
    difficulty: 'hard',
    status: 'with_help',
    timesSolved: 1,
    solutionNotes: 'Aplicar Teorema de Green: rot(F) = dQ/dx - dP/dy = -3x^2 - 3y^2. Cambiar a elípticas x = 2*r*cos(t), y = 3*r*sin(t) con Jacobiano = 6*r.',
    createdAt: '2026-11-21'
  },
  {
    id: 'ex-6',
    subjectId: 'fisica-2',
    topicTitle: 'Ley de Faraday-Lenz',
    code: 'Guía 8 - Ej. 3',
    title: 'Barra conductora deslizante en riel con campo magnético uniforme',
    statement: 'Una barra de longitud L = 25 cm y masa m se desliza sin fricción sobre rieles conductores en presencia de un campo B perpendicular de 1.2 T. La barra tiene resistencia R. Hallar la velocidad límite alcanzada.',
    difficulty: 'hard',
    status: 'unsolved',
    timesSolved: 0,
    createdAt: '2026-11-22'
  }
];

export const INITIAL_FREQUENT_ERRORS: FrequentError[] = [];

export const DEMO_FREQUENT_ERRORS: FrequentError[] = [
  {
    id: 'err-1',
    subjectId: 'teoria-circuitos-1',
    topic: 'Condiciones iniciales en bobinas y capacitores',
    title: 'Olvido de la continuidad de estado en t=0-',
    description: 'Confundir v_C(0-) con v_C(0+) o suponer que la corriente en una resistencia no puede cambiar instantáneamente.',
    whyItHappened: 'Pensar que todas las variables del circuito deben ser continuas, cuando solo la tensión del capacitor y la corriente del inductor tienen memoria física continua.',
    howToSolve: 'Regla de oro: v_C(0+) = v_C(0-) y i_L(0+) = i_L(0-). Las corrientes en resistencias y tensiones en inductores SÍ pueden pegar saltos abruptos en t=0+.',
    keyFormulas: 'i_L(0+) = i_L(0-)  |  v_C(0+) = v_C(0-)',
    severity: 'critical',
    createdAt: '2026-11-17'
  },
  {
    id: 'err-2',
    subjectId: 'analisis-matematico-2',
    topic: 'Cambio de variables a coordenadas polares',
    title: 'Olvido del Jacobiano (factor r) en la integral doble',
    description: 'Escribir dx dy = dr dθ en vez de r dr dθ, arruinando todo el resultado del cálculo numérico.',
    whyItHappened: 'Hacer el cambio de límites mecánicamente sin escribir el diferencial de área dA completo.',
    howToSolve: 'Escribir SIEMPRE explícitamente en el margen del examen: dA = r * dr * dθ antes de reemplazar los integrandos.',
    keyFormulas: '∬ f(x,y) dx dy = ∬ f(r cos θ, r sin θ) · r · dr dθ',
    severity: 'critical',
    createdAt: '2026-11-14'
  },
  {
    id: 'err-3',
    subjectId: 'fisica-2',
    topic: 'Ley de Lenz y sentido de corriente inducida',
    title: 'Inversión del sentido de la corriente inducida',
    description: 'Asumir que el campo magnético inducido B_ind siempre apunta en el mismo sentido que el campo exterior B_ext.',
    whyItHappened: 'No evaluar si el flujo magnético está AUMENTANDO o DISMINUYENDO con el tiempo.',
    howToSolve: 'Si el flujo magnético aumenta: B_ind se OPONE al campo exterior. Si el flujo magnético disminuye: B_ind REFUERZA al campo exterior para mantener el flujo.',
    keyFormulas: 'ε = - dΦ_B / dt',
    severity: 'medium',
    createdAt: '2026-11-18'
  },
  {
    id: 'err-4',
    subjectId: 'algebra-lineal',
    topic: 'Diagonalización de matrices',
    title: 'Confundir multiplicidad geométrica con algebraica',
    description: 'Suponer que una matriz es diagonalizable solo porque tiene autovalores reales, sin verificar la dimensión de los autoespacios asociados.',
    whyItHappened: 'Olvidar que si un autovalor es múltiple (raíz doble del polinomio característico), deben hallarse 2 autovectores linealmente independientes.',
    howToSolve: 'Para cada autovalor λ_i con multiplicidad algebraica m_i, verificar que dim(Ker(A - λ_i * I)) == m_i.',
    keyFormulas: 'dim(S_λ) = n - rango(A - λ I)',
    severity: 'medium',
    createdAt: '2026-11-12'
  }
];
